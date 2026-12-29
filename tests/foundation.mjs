import {decodeCatalog} from '../catalog-transport.js';
import {openArchive} from './fixtures/archive-navigation.mjs';
import {chromium} from 'playwright';import {readFile} from 'node:fs/promises';import {captureStartup,assertInitialBudget,assertRequiredResources} from './fixtures/payload-budget.mjs';import assert from 'node:assert/strict';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/',data=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),report=JSON.parse(await readFile('dist/data/verification-report.json','utf8')),axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const browser=await chromium.launch(process.env.CI?{headless:true}:{channel:'msedge',headless:true}),page=await browser.newPage({viewport:{width:390,height:844}}),errors=[],requested=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requested.push(r.url()));
const finishStartup=captureStartup(page);
await page.addInitScript(()=>localStorage.setItem('utahbills-results-per-page','25'));
try{
 await page.goto(base+'#bills');await page.locator('.bill-row').first().waitFor();const startup=await finishStartup();assertRequiredResources(startup,base);assertInitialBudget(startup,'foundation cold bills entry');await openArchive(page);assert.equal(await page.locator('.bill-row').count(),25);assert.equal(requested.some(u=>/\/data\/(?:bills.json|archive-votes\/|voting-history\/|examples\/)/.test(u)),false,'Large detail files must not load on initial listing');
 const bootstrap=JSON.parse(await readFile('dist/data/catalog-bootstrap.json','utf8'));assert.equal(bootstrap.format,'utahbills-catalog/2','Shared metadata retains packed transport');const sessions=decodeCatalog(bootstrap).sessionCatalog;assert.ok(requested.some(u=>u.endsWith('/data/catalog-bootstrap.json')),'Initial listing must use packed session metadata');assert.ok(requested.some(u=>u.endsWith('/data/'+sessions.parts['2026GS'].file)),'Archive navigation must load its complete verified session');assert.equal(requested.some(u=>/\/data\/catalog-index(?:-v2)?\.json$/.test(u)),false,'Session runtime must not fetch the entire legacy catalog');assert.equal(requested.some(u=>u.includes('/data/catalog-ui.json')),false,'Unpacked audit catalog must not load initially');

 const start=Date.now();await page.locator('#search').fill('water');assert.ok(await page.locator('.bill-row').count()>0);assert.ok(Date.now()-start<2000,'Search responsiveness budget');
 await page.locator('#search').fill('HB0001');await page.locator('.bill-row h2 a').click();await page.locator('.archive-metadata>summary').click();await page.locator('.archive-metadata .detail-info>summary').click();assert.ok(requested.some(u=>u.includes('/archive-votes/2026GS/HB0001.json')));await page.locator('.archive-metadata details:not(.detail-info)>summary').first().click();assert.match(await page.locator('.archive-metadata').innerText(),/53F-2-301/);assert.match(await page.locator('.archive-metadata').innerText(),/HB0001.xml/);assert.match(await page.locator('.archive-metadata').innerText(),/not a verified current-law/);assert.equal(await page.locator('.archive-metadata .profile-records > li > small').first().evaluate(el=>getComputedStyle(el).display),'block','Document source metadata stays separate from its link');
 for(const width of [320,375,390,430,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 // Match the existing toolbar audit protocol for axe-core #3720: validate the
 // focused control while scrolled, then audit the full document at its top.
 const disclosure=page.locator('.archive-metadata details:not(.detail-info)>summary').first();await disclosure.focus();await disclosure.scrollIntoViewIfNeeded();
 assert.ok(await disclosure.evaluate(e=>{const r=e.getBoundingClientRect(),header=document.querySelector('header').getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=24&&r.width>=24&&r.top>=header.bottom-1&&r.bottom<=innerHeight+1&&(hit===e||e.contains(hit))}),JSON.stringify(await disclosure.evaluate(e=>({rect:e.getBoundingClientRect().toJSON(),header:document.querySelector('header').getBoundingClientRect().toJSON(),hit:document.elementFromPoint(e.getBoundingClientRect().left+e.getBoundingClientRect().width/2,e.getBoundingClientRect().top+e.getBoundingClientRect().height/2)?.outerHTML.slice(0,150)}))));
 await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>scrollY===0&&!document.querySelector('header.navigation-compact'));await page.evaluate(axe);assert.deepEqual((await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,checks:n.any.map(c=>({id:c.id,data:c.data}))}))})),[])}
 await page.setViewportSize({width:320,height:900});await page.evaluate(()=>document.documentElement.style.zoom='2');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Version metadata 200% reflow');
 const history=JSON.parse(await readFile('dist/data/voting-history/SHEPHL.json','utf8'));
 const preview=JSON.parse(await readFile('dist/data/voting-history/SHEPHL.first.json','utf8'));
 assert.deepEqual(preview,{scope:history.scope,records:history.records.slice(0,25),total:history.records.length});
 const fullCount=()=>requested.filter(u=>u.endsWith('/voting-history/SHEPHL.json')).length,beforeHistory=fullCount();
 await page.goto(base+'?foundation=profile#legislator/SHEPHL/2026');
 const input=page.locator('.history-search'),entries=page.locator('.voting-history .vote');
 await input.waitFor();assert.equal(await entries.count(),Math.min(history.records.length,25));assert.equal(fullCount(),beforeHistory);
 assert.ok((await page.locator('.history-results [role=status]').textContent()).includes(' of '+history.records.length+' matching'));
 if(history.records.length>25){
  await page.locator('.more-votes').press('Enter');await entries.nth(25).waitFor();
  assert.equal(fullCount(),beforeHistory+1);assert.equal(await entries.count(),Math.min(50,history.records.length));
  assert.equal(await entries.nth(25).locator('h3 a').evaluate(a=>document.activeElement===a),true);
  await input.fill(history.records.at(-1).bill);await entries.first().waitFor();
  assert.ok((await entries.first().textContent()).includes(history.records.at(-1).bill));
 }
 await input.fill('HB');assert.ok(await entries.count()<=25);
 if(await page.locator('.more-votes').count()){await page.locator('.more-votes').focus();await page.keyboard.press('Enter');assert.ok(await entries.count()<=50)}
 await page.goto(base+'?foundation=report#sources');await page.locator('.verification details').waitFor();assert.match(await page.locator('.verification').innerText(),/1,016 of 1,016/);assert.ok((await page.locator('.verification').innerText()).includes(report.verifiedVoteDetails.toLocaleString()));assert.match(await page.locator('.verification').innerText(),/missing or unparsed/);
 if(report.missingVoteDetails.some(v=>v.reason.includes('tally disagree'))){const conflict=report.missingVoteDetails.find(v=>v.reason.includes('tally disagree')),bill=conflict.id.split('/')[1];await page.goto(base+'?foundation=conflict#bill/'+bill);await page.locator('#detailed-votes>summary').click();await page.locator('.all-votes>summary').click();assert.ok(await page.locator('.all-votes .vote-record .note').count());assert.match(await page.locator('.all-votes .vote-record .note').first().innerText(),/individual votes are withheld/)}
 await page.goto(base+'?foundation=reader#bill/HB0011');await page.locator('#formatted-reader').waitFor({state:'attached'});assert.ok(requested.some(u=>u.includes('/examples/HB0011.json')));assert.deepEqual(errors,[]);
 console.log('Foundation: initial payload budget, on-demand votes/readers, search, version/statutory data, paginated history, verification report, mobile reflow and axe passed.');
}finally{await browser.close()}
