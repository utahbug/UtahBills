import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {sessionFixture,interceptSession} from './fixtures/session-transition.mjs';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const saved=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),fixture=sessionFixture(saved,0,1000);
// The legacy fixture letter generator wraps case after 676 records. Use unique ten-letter uppercase identities for this growth test.
fixture.requestArchive2027.forEach((r,i)=>{r.trackingID='ZZZZZZZ'+String.fromCharCode(65+Math.floor(i/676),65+Math.floor(i/26)%26,65+i%26)});
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await interceptSession(page,fixture);
  await page.addInitScript(()=>{localStorage.setItem('utahbills-results-per-page','25');Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})});
  await page.goto(base+'#requests');await page.locator('.bill-row').first().waitFor();
  assert.match(await page.locator('#count').innerText(),/^1000 requests$/);
  assert.equal(await page.locator('.bill-row').count(),25);
  await page.locator('.unified-copy>summary').click();await page.locator('.copy-titles').click();
  await page.waitForFunction(()=>typeof window.copied==='string');
  const copied=await page.evaluate(()=>window.copied);
  for(const request of fixture.requests2027)assert.ok(copied.includes(request.shortTitle),request.trackingID);
  await page.locator('.unified-copy>summary').click();const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export CSV',exact:true}).click();
  const csv=await readFile(await(await download).path(),'utf8');
  for(const request of fixture.requests2027)assert.ok(csv.includes(request.trackingID),request.trackingID);
  const last=fixture.requests2027.at(-1);await page.locator('#search').fill(last.trackingID);
  assert.equal(await page.locator('.bill-row').count(),1);
  assert.equal(await page.locator('.bill-row h2 a').getAttribute('href'),'#request/'+last.trackingID);
  await page.locator('.record-bookmark').click();await page.locator('.saved-filter').click();
  assert.equal(await page.locator('.bill-row').count(),1);
  await page.locator('.bill-row h2 a').click();await page.waitForFunction(title=>document.querySelector('main h1')?.textContent===title,last.shortTitle);
  assert.equal(await page.locator('main h1').innerText(),last.shortTitle);
  await page.reload();await page.waitForFunction(title=>document.querySelector('main h1')?.textContent===title,last.shortTitle);assert.equal(await page.locator('main h1').innerText(),last.shortTitle);
  assert.deepEqual(errors,[]);console.log(engine.name()+': packed 1000-request catalog, full Copy/CSV, exact-ID search, bookmark, navigation/reload passed');
 }finally{await browser.close()}
}
