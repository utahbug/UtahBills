import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {captureStartup,assertInitialBudget,assertRequiredResources,INITIAL_LIMITS} from './fixtures/payload-budget.mjs';
import {LEGACY_LIMITS,assertLegacyBudget} from './fixtures/legacy-budget.mjs';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/',report=[];
for(const key of ['raw','gzip']){const size={raw:1,gzip:1};size[key]=INITIAL_LIMITS[key]-1;assertInitialBudget([size]);size[key]++;assert.throws(()=>assertInitialBudget([size]),/payload budget/);size[key]++;assert.throws(()=>assertInitialBudget([size]),/payload budget/)}
for(const [format,limit]of Object.entries(LEGACY_LIMITS))for(const key of ['raw','gzip']){const size={raw:1,gzip:1};size[key]=limit[key]-1;assertLegacyBudget(format,size);size[key]++;assert.throws(()=>assertLegacyBudget(format,size),/explicit capacity review required/);size[key]++;assert.throws(()=>assertLegacyBudget(format,size),/explicit capacity review required/)}
let seed=0x713b;const bytes=Buffer.alloc(500000);for(let i=0;i<bytes.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;bytes[i]=seed&255}
const noise=bytes.toString('base64');
for(const engine of [chromium,webkit]){const browser=await engine.launch();try{
 for(const [surface,asset,kind]of [['','styles.css','raw'],['','styles.css','gzip'],['review/','review-typography.css','gzip']]){
  const page=await browser.newPage(),finish=captureStartup(page),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const original=await readFile('dist/'+surface+asset,'utf8'),padding=kind==='raw'?'x'.repeat(2400000):noise;
  await page.route('**/'+asset,r=>r.fulfill({contentType:'text/css',body:original+'\n/* offline negative budget fixture '+padding+' */'}));
  await page.goto(base+surface+'#bills/2027');await page.locator('#count').waitFor();const resources=await finish();assertRequiredResources(resources,base+surface,{review:!!surface});assert.deepEqual(errors,[]);
  const raw=resources.reduce((n,r)=>n+r.raw,0),gzip=resources.reduce((n,r)=>n+r.gzip,0);
  assert.ok(resources.some(r=>r.url.endsWith('/'+asset)&&r.raw>=Buffer.byteLength(original)+padding.length),'Inflated required asset must actually be fetched and measured: '+JSON.stringify({asset,original:Buffer.byteLength(original),padding:padding.length,resources}));
  if(kind==='raw'){assert.ok(raw>=INITIAL_LIMITS.raw&&gzip<INITIAL_LIMITS.gzip);assert.throws(()=>assertInitialBudget(resources),/Initial raw payload budget/)}else{assert.ok(gzip>=INITIAL_LIMITS.gzip&&raw<INITIAL_LIMITS.raw);assert.throws(()=>assertInitialBudget(resources),/Compressed-equivalent initial payload budget/)}
  report.push({engine:engine.name(),surface:surface||'Main',asset,kind,raw,gzip,rejected:true,resources});await page.close();
 }
}finally{await browser.close()}}
await writeFile('test-results/publication-budget-negative.json',JSON.stringify({limits:INITIAL_LIMITS,legacyLimits:LEGACY_LIMITS,boundaryTests:'Both initial limits and every legacy format reject equality and excess, accept one byte below',report},null,2));console.log('Both engines: oversized required Main raw/compressed and Review-only compressed assets rejected; strict initial and finite legacy boundary checks passed.',report.map(({resources,...r})=>r));
