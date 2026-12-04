import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {chromium,webkit} from 'playwright';
const data=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),bills=data.measures.filter(b=>b.sessionID==='2027GS'),requests=data.requestArchive2027.filter(r=>r.introducedBill),base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
assert.equal(bills.length,data.coverage['2027'].imported);assert.equal(new Set(bills.map(b=>b.trackingID)).size,bills.length);
for(const r of requests){const matches=bills.filter(b=>b.trackingID===r.trackingID&&b.billNumber===r.introducedBill);assert.equal(matches.length,1);assert.equal(data.requests2027.some(x=>x.trackingID===r.trackingID),false)}
for(const engine of [chromium,webkit]){const browser=await engine.launch({headless:true});try{for(const scope of ['', 'review/']){
 const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('utahbills-results-per-page','25');Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}})});
 await p.goto(base+scope+'#bills/2027');await p.locator('#session').waitFor();
 if(!bills.length){await p.locator('.empty-index').waitFor();assert.match(await p.locator('.empty-index').innerText(),/No introduced 2027/)}else{
  await p.locator('.bill-row').first().waitFor();assert.equal(await p.locator('.bill-row').count(),Math.min(25,bills.length));
  await p.locator('.unified-copy>summary').click();await p.locator('.copy-titles').click();await p.waitForFunction(()=>typeof window.copied==='string');const copied=await p.evaluate(()=>window.copied);for(const b of bills)assert.ok(copied.includes(b.shortTitle));
  await p.locator('.unified-copy>summary').click();const download=p.waitForEvent('download');await p.getByRole('button',{name:'Export CSV',exact:true}).click();const csv=await readFile(await(await download).path(),'utf8');for(const b of bills)assert.ok(csv.includes(b.billNumber));
  for(const r of requests){await p.goto(base+scope+'#request/'+r.trackingID);await p.waitForFunction(t=>document.querySelector('main h1')?.textContent===t,r.shortTitle);const link=p.locator('main a[href="#bill/2027/'+r.introducedBill+'"]').first();await link.waitFor();await link.click();await p.locator('.archive-metadata').waitFor();const bill=bills.find(b=>b.trackingID===r.trackingID);await p.waitForFunction(t=>document.querySelector('main h1')?.textContent===t,bill.shortTitle);assert.ok(p.url().includes('/'+scope+'#bill/2027/'+bill.billNumber))}
 }
 assert.deepEqual(errors,[]);await p.close();console.log(engine.name(),scope||'Main',bills.length+' actual numbered measures, '+requests.length+' exact converted routes, complete Copy/CSV passed');
}}finally{await browser.close()}}
