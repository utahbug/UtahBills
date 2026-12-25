import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';

const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const data=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8'));
const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const cases=['bill/2026/HB0001','bill/2026/HB0154'];
for(const kind of [/^[HS]B/,/^[HS][CJ]?R/]){
 const b=data.measures.find(m=>m.sessionID==='2027GS'&&kind.test(m.billNumber));
 if(b)cases.push('bill/2027/'+b.billNumber);
}
const request=data.requestArchive2027.find(r=>r.introducedBill)||data.requests2027[0];
if(request)cases.push('request/'+request.trackingID);

async function toggle(page,summary,touch){
 const box=await summary.boundingBox();
 assert.ok(box&&box.height>=43.9&&box.width>=43.9,'Control must be visible and touch sized');
 if(touch)await summary.tap();
 else{
  await summary.focus();
  await page.keyboard.press('Enter');
  assert.ok(await summary.evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle!=='none'));
 }
}
async function check(page,context){
 await page.evaluate(()=>scrollTo(0,0));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,context);
 const violations=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
 assert.deepEqual(violations,[],context);
}
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  for(const width of [390,820,1280])for(const colorScheme of ['light','dark']){
   const touch=width<1000;
   const page=await browser.newPage({viewport:{width,height:900},hasTouch:touch,colorScheme,reducedMotion:'reduce'});
   page.setDefaultTimeout(10000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   for(const route of cases){
    const label=[engine.name(),width,colorScheme,route].join(' ');
    console.log(label);
    await page.goto(base+'?detail='+width+'#'+route);
    // Adjacent hash routes share controls. Wait for the specific record before measuring it.
    const record=route.startsWith('request')?request:data.measures.find(m=>route==='bill/'+m.sessionID.slice(0,4)+'/'+m.billNumber);
    await page.getByRole('heading',{name:record.shortTitle,level:1,exact:true}).waitFor();
    await page.evaluate(axe);
    if(route.startsWith('request')){
     await toggle(page,page.locator('.request-info>summary'),touch);
     assert.match(await page.locator('.request-info').innerText(),/not an introduced bill/);
     if(request.introducedBill)assert.match(await page.locator('.request-info').innerText(),/tracking identifier/);
     await check(page,label);
     continue;
    }
    await page.locator('#detailed-votes .detail-info').waitFor({state:'attached'});
    assert.ok(await page.getByRole('heading',{name:'Official general description',exact:true}).isVisible());
    assert.ok(await page.locator('.bill-current-status').isVisible());
    const sections=page.locator('.bill-detail > .major-detail');
    assert.equal(await page.locator('.bill-detail > .major-detail[open]').count(),0);
    const names=await sections.locator(':scope > summary h2').allTextContents();
    for(const title of ['Votes','Key actions','Supporting records'])assert.ok(names.includes(title));
    if(await page.locator('.basic-detail').count()){
     for(const title of ['Versions and amendments','Version records and statutory references'])assert.ok(names.includes(title));
     if(record.generalProvisions){
      const description=page.locator('.description-block:not(.resident-guide)>p,.bill-evidence:has(>summary>h2:text-is("Official general description"))>p');
      assert.equal(await description.textContent(),record.generalProvisions);
     }
    }
    await check(page,label);
    for(const section of await sections.all()){
     await toggle(page,section.locator(':scope>summary'),touch);
     assert.equal(await section.getAttribute('open'),'');
    }
    for(const comparison of await page.locator('.published-comparison,.version-comparison').all()){
     await toggle(page,comparison.locator(':scope>summary'),touch);
    }
    for(const control of await page.locator('.bill-detail .detail-info>summary').all()){
     assert.match(await control.getAttribute('aria-label'),/^Info about /);
     await toggle(page,control,touch);
     assert.ok(await control.locator('..').locator(':scope>div').isVisible());
    }
    await check(page,label+' expanded');
    await toggle(page,page.locator('#detailed-votes>summary'),touch);
    assert.equal(await page.locator('.votes-section').isVisible(),false);
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
}
console.log('Detail disclosures passed in Chromium and WebKit with keyboard, touch, both themes and axe.');
