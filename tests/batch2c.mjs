import {openArchive} from './fixtures/archive-navigation.mjs';
import {chromium} from 'playwright';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const data=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),axe=await readFile('node_modules/axe-core/axe.min.js','utf8'),base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const browser=await chromium.launch(process.env.CI?{headless:true}:{channel:'msedge',headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const archive=data.requestArchive2027;let serial=0;
async function visit(hash){await page.goto(base+'?batch2c='+ ++serial+'#'+hash);await page.locator('h1').waitFor()}
async function request(id){await page.evaluate(id=>location.hash='request/'+id,id);await page.waitForFunction(id=>document.querySelector('.tracking-id')?.textContent===id,id)}
async function geometry(){const boxes=await page.locator('.request-heading .back,.request-heading .eyebrow').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}}));assert.ok(boxes[0].bottom<=boxes[1].top);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)}
try{
 await visit('bills');await openArchive(page);assert.match(await page.locator('.coverage-note').innerText(),/2026 · 1,016 measures/);await page.locator('header nav a[href="#bills"]').click();await page.locator('#session').selectOption('2027');if(!data.coverage['2027'].expected){assert.match(await page.locator('.coverage-note').innerText(),/No introduced measures in the retrieved index/);assert.doesNotMatch(await page.locator('.coverage-note').innerText(),/complete|0 of 0/i)}
 await page.locator('.catalog-info summary').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.catalog-info').getAttribute('open'),'');await page.locator('.catalog-info .floating-panel:popover-open').waitFor();assert.match(await page.locator('.catalog-info').innerText(),/Scheduled daily.*Not live/);if(!data.coverage['2027'].expected)assert.match(await page.locator('.catalog-info').innerText(),/This does not confirm that none exist/);
 // Every saved request uses the same corrected template at every requested narrow width.
 const retained=new Set(data.requestPublication.withheld.filter(x=>x.retained&&x.kind==='title-conflict').map(x=>x.trackingID));
 const current=new Set(data.requests2027.map(r=>r.trackingID));
 assert.deepEqual(new Set(archive.filter(r=>r.verificationState==='stale-retained').map(r=>r.trackingID)),retained);
 const date=stamp=>new Date(stamp).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
 for(const width of [320,375,390,430]){
  await page.setViewportSize({width,height:900});
  for(const r of archive){
   await request(r.trackingID);await geometry();
   assert.equal(await page.locator('.request-sources[open]').count(),0);
   const official=page.getByRole('link',{name:/View this request in the official listing|Browse all official 2027 requests|View official introduced legislation/});
   assert.equal(await official.getAttribute('href'),r.introducedBill?data.measures.find(b=>b.sessionID==='2027GS'&&b.billNumber===r.introducedBill)?.officialUrl:r.officialRequestUrl||data.requestListing);
   assert.equal(await page.locator('main a[href$=".json"]:visible').count(),0);
   const note=await page.locator('.note').innerText();
   if(retained.has(r.trackingID)){
    assert.equal(r.currentlyListed,false);assert.ok(!current.has(r.trackingID)&&!r.introducedBill);
    assert.ok(Date.parse(r.lastSeenAt)<Date.parse(data.requestCheckedAt));
    assert.equal(note,`Previous record only. Official titles disagree. Current title and status are pending verification. Last verified ${date(r.lastSeenAt)}.`);
    assert.ok(r.officialStatus&&r.history.length&&r.statusSource.sha256);
    const evidence=await page.locator('.request-sources').textContent();
    assert.ok(evidence.includes(`Previously verified status: ${r.officialStatus} · checked ${date(r.statusCheckedAt)}`));
    assert.ok(evidence.includes(r.statusSource.sha256));
    for(const h of r.history)assert.ok(evidence.includes(h.shortTitle)&&evidence.includes(h.source.sha256));
   }else{
    assert.equal(r.verificationState,'status-verified');
    if(r.introducedBill)assert.equal(note,`Introduced as ${r.introducedBill}.`);
    else{
     assert.ok(r.currentlyListed&&current.has(r.trackingID)&&r.officialStatus);
     assert.equal(note,`Official status: ${r.officialStatus}`);
    }
   }
   if(!r.introducedBill){
    assert.doesNotMatch(await page.locator('main').innerText(),/Draft requested|drafting is underway/);
    assert.match(await page.locator('.request-documents').innerText(),/no introduced document is linked/);
   }
  }
  console.log(`All ${archive.length} request pages including ${retained.size} retained records passed at ${width}px`);
 }
 const longest=[...archive].sort((a,b)=>b.shortTitle.length-a.shortTitle.length)[0];
 if(longest)for(const width of [320,375,390,430])for(const scale of ['normal','text','zoom']){
  await page.setViewportSize({width,height:900});await visit('request/'+longest.trackingID);await page.locator('.tracking-id').waitFor({state:'attached'});await page.locator('.request-source-trigger').focus();assert.equal(await page.locator('.request-sources').getAttribute('open'),null);await page.keyboard.press('Enter');assert.equal(await page.locator('.request-sources').getAttribute('open'),'');
  if(scale==='text')await page.evaluate(()=>{const es=[...document.querySelectorAll('body,body *')],sizes=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>e.style.fontSize=sizes[i]*2+'px')});if(scale==='zoom')await page.evaluate(()=>document.documentElement.style.zoom='2');await geometry();await page.evaluate(axe);assert.deepEqual((await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
 }
 // Synthetic reconciliation is isolated to intercepted responses; no invented record is published.
 const original=archive.find(r=>r.verificationState==='status-verified');if(original){const bill={...data.measures[0],sessionID:'2027GS',billNumber:'HB0001',trackingID:original.trackingID,shortTitle:'SYNTHETIC RECONCILIATION TEST'};const linked={...original,introducedBill:'HB0001'};await page.route('**/data/catalog-bootstrap.json',r=>r.fulfill({json:{...data,measures:[...data.measures,bill],requestArchive2027:[linked],requests2027:[]}}));await page.route('**/data/measures/2027GS/HB0001.json',r=>r.fulfill({json:{...bill,versions:[],actionHistoryList:[],cosponsors:{}}}));await visit('request/'+linked.trackingID);await page.getByRole('link',{name:'HB0001',exact:true}).click();await page.getByRole('heading',{name:'Official general description'}).waitFor();await page.getByRole('link',{name:'Original drafting request and observed history'}).click();await page.locator('.request-source-trigger').waitFor();assert.match(await page.locator('.note').innerText(),/Introduced as HB0001/);}
 assert.deepEqual(errors,[]);console.log('Batch 2C: concise empty-index notices, all request templates, keyboard disclosures, mobile/enlarged/zoom/axe, and reconciled navigation passed.');
}finally{await browser.close()}
