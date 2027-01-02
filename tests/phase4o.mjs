import {sessionFixture,interceptSession} from './fixtures/session-transition.mjs';
import {savedRequestEvents,showRequestWindow} from './fixtures/request-activity.mjs';
const events=await savedRequestEvents();
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const saved=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8'));
const partial=saved.requestPublication;
assert.ok(partial);assert.equal(partial.officialTotal,partial.verifiedTotal+partial.withheld.length);
for(const item of partial.withheld){
 const rows=saved.requestArchive2027.filter(r=>r.trackingID===item.trackingID);
 assert.equal(rows.length,item.retained?1:0);
 if(item.retained){assert.equal(item.kind,'title-conflict');assert.equal(rows[0].verificationState,'stale-retained');assert.equal(rows[0].currentlyListed,false)}
 assert.ok(!saved.requests2027.some(r=>r.trackingID===item.trackingID));
}
const browser=await chromium.launch(process.env.CI?{headless:true}:{channel:'msedge',headless:true});
const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
try {
 for(const width of [320,1280])for(const mode of ['normal','text','zoom']){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto(base+'#requests');await page.locator('.bill-row').first().waitFor();
  assert.ok((await page.locator('#count-info').textContent()).includes(`${(saved.requestObservationCoverage||partial).withheld.length} awaiting status verification`));
  if(partial.status==='partial')assert.ok((await page.locator('#count-info').textContent()).includes(`${partial.officialTotal} source requests · ${partial.verifiedTotal} statuses verified`));
  for(const item of partial.withheld){await page.locator('#search').fill(item.trackingID);if(item.kind==='title-conflict'){assert.equal(await page.locator('.bill-row').count(),0);continue}assert.equal(await page.locator('.bill-row').count(),1);assert.match(await page.locator('.bill-row').innerText(),/Official status not confirmed/)}
  await page.locator('#search').fill('');
  if(mode==='text')await page.evaluate(()=>{const es=[...document.querySelectorAll('body *')],sizes=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>e.style.fontSize=sizes[i]*2+'px')});
  if(mode==='zoom')await page.evaluate(()=>document.documentElement.style.zoom='2');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.evaluate(axe);assert.deepEqual((await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>v.id),[]);
  await page.goto(base+'#activity');await showRequestWindow(page,events);await page.locator('.activity-row').first().waitFor();
  await page.locator('.activity-info > summary').click();
  if(partial.status==='partial')assert.ok((await page.locator('#activity-scope').innerText()).includes(`${partial.withheld.length} awaiting status verification`));
  for(const item of partial.withheld)assert.equal(saved.sourceObservedRequests2027.some(r=>r.trackingID===item.trackingID),item.kind!=='title-conflict');
  const recent=await page.locator('.activity-row h2 a').first().getAttribute('href');await page.locator('.activity-row h2 a').first().focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.request-heading'));
  assert.equal(new URL(page.url()).hash,recent);assert.equal(await page.getByRole('heading',{name:'Request unavailable',exact:true}).count(),0);
  for(const item of partial.withheld.filter(x=>x.retained)){
   await page.goto(base+'#request/'+item.trackingID);
   await page.locator('.request-heading').waitFor();
   assert.match(await page.locator('main').innerText(),/Previous record only.*pending verification/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id)),[]);
  }
  await page.close();
 }
 // Exercise both states even after all official discrepancies reconcile.
 const pair=await browser.newPage();
 const snapshot=sessionFixture(saved,0,200);
 const [held,verified]=snapshot.requests2027;
 Object.assign(held,{currentlyListed:false,verificationState:'stale-retained',lastSeenAt:'2026-12-01T18:00:00Z'});
 snapshot.requests2027=snapshot.requests2027.slice(1);
 snapshot.requestObservationCoverage=null;
 snapshot.requestPublication={status:'partial',officialTotal:200,verifiedTotal:199,
  withheld:[{trackingID:held.trackingID,kind:'title-conflict',retained:true}]};
 await interceptSession(pair,snapshot);
 await pair.goto(base+'#requests');
 await pair.locator('.bill-row').first().waitFor();
 await pair.locator('.export-menu>summary').click();
 const download=pair.waitForEvent('download');
 await pair.getByRole('button',{name:'Export CSV',exact:true}).click();
 const csv=await readFile(await (await download).path(),'utf8');
 assert.ok(!csv.includes(held.trackingID));
 for(const r of snapshot.requests2027)assert.ok(csv.includes(r.trackingID),r.trackingID);
 await pair.locator('#search').fill(held.trackingID);
 assert.equal(await pair.locator('.bill-row').count(),0);
 for(const row of [verified,held]){
  await pair.goto(base+'#request/'+row.trackingID);
  await pair.waitForFunction(id=>document.querySelector('.tracking-id')?.textContent===id,row.trackingID);
  const note=await pair.locator('.note').innerText();
  if(row===verified)assert.equal(note,'Official status: '+verified.officialStatus);
  else{
   assert.match(note,/^Previous record only\. Official titles disagree\. Current title and status are pending verification\. Last verified /);
   assert.doesNotMatch(note,/Official status:|In Process/);
   await pair.locator('.request-source-trigger').click();
   assert.ok((await pair.locator('.request-sources').innerText()).includes('Previously verified status: '+held.officialStatus));
  }
 }
 await pair.close();
 console.log('Partial publication: counts, verified-subset exclusion, qualified source observations, Activity/detail navigation, keyboard, 320/1280px, enlarged text, 200% zoom and axe passed.');
} finally {await browser.close()}
