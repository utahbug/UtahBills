import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {chromium,webkit} from 'playwright';import {encodeCatalog} from '../catalog-transport.js';import {copyResults} from './fixtures/copy-results.mjs';
const saved=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
for(const engine of [chromium,webkit]){const browser=await engine.launch({headless:true});try{for(const version of [1,2]){
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Clipboard denied fixture')}}}));
 let release;const gate=new Promise(resolve=>{release=resolve});await page.route('**/data/catalog-bootstrap.json',async r=>{await gate;await r.fulfill({json:encodeCatalog(saved,version)})});
 await page.goto(base+'#requests',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('.bill-row').count(),0,'Catalog deliberately not delivered yet');
 const copying=copyResults(page);const timer=setTimeout(release,200);try{await copying}finally{clearTimeout(timer);release()}
 await page.locator('.copy-fallback').waitFor();const copied=await page.locator('.copy-fallback').inputValue();for(const r of saved.requests2027)assert.ok(copied.includes('#request/'+r.trackingID),r.trackingID);assert.deepEqual(errors,[]);await page.close();console.log(engine.name()+': delayed v'+version+' catalog, direct copy helper waits for readiness and preserves all '+saved.requests2027.length+' request links.');
 }}finally{await browser.close()}}
