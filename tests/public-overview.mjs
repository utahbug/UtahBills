import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';

const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const data=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8'));
const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const bills=data.measures.filter(b=>b.sessionID==='2027GS');
const rendered=[];
const clean=s=>s.replace(/\s|<hr>|<ltbullet\d*>/gi,'').replace(/^Thisbill:/i,'');
await mkdir('test-results/content',{recursive:true});
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:900},hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(engine===chromium){
   for(const b of bills){
    const detail=JSON.parse(await readFile('dist/data/measures/2027GS/'+b.billNumber+'.json','utf8'));
    const c=detail.publicContent;
    await page.goto(base+'#bill/2027/'+b.billNumber);
    await page.getByRole('heading',{level:1,name:b.shortTitle,exact:true}).waitFor();
    const text=await page.locator('.highlighted-provisions').allTextContents();
    assert.ok(text.length,b.billNumber);
    assert.equal(clean(text.join('')),clean(c.highlights),b.billNumber+' complete highlights');
    assert.equal(await page.locator('.resident-guide').count(),Number(!!c.explanation));
    assert.ok(await page.locator('.evidence-line').isVisible());
    assert.equal(await page.locator('.major-detail[open]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,b.billNumber);
    const heading=page.locator('.bill-evidence>summary').filter({hasText:'Official highlighted provisions'});
    if(await heading.count())await heading.tap();
    const more=page.getByText('More official highlights',{exact:true});
    if(await more.count())await more.tap();
    for(const node of await page.locator('.highlighted-provisions').all())assert.ok(await node.isVisible(),b.billNumber);
    rendered.push({measure:b.billNumber,highlights:true,explanation:!!c.explanation});
   }
   await writeFile('test-results/content/rendered.json',JSON.stringify(rendered,null,2));
   console.log(rendered.length,'real detail pages verified');
  }
  for(const [id,width,scheme] of [['HB0031',390,'light'],['HB0031',820,'dark'],['HB0031',1280,'light'],['HJR005',320,'dark'],['HB0020',390,'dark'],['HB0053',820,'light'],['HCR001',390,'light'],['HB0147',390,'dark']]){
   await page.setViewportSize({width,height:920});
   await page.emulateMedia({colorScheme:scheme});
   await page.goto(base+(width===820?'review/':'')+'?check='+id+width+'#bill/2027/'+id);
   await page.locator('.evidence-line').waitFor();
   if(id==='HB0031'){
    assert.deepEqual(await page.locator('.bill-delta dd').allTextContents(),['32 days','60 days']);
    assert.match(await page.locator('main').innerText(),/May 5, 2027/);
    assert.equal(await page.locator('.evidence-line a').getAttribute('href'),'https://le.utah.gov/Session/2027/bills/introduced/HB0031.pdf');
    const info=page.locator('.resident-guide summary');
    await info.focus();await page.keyboard.press('Enter');
    assert.match(await page.locator('.resident-guide').innerText(),/81-2-302/);
    await page.keyboard.press('Space');
    await page.locator('.bill-evidence>summary').filter({hasText:'Committee recommendation'}).tap();
    assert.match(await page.locator('main').innerText(),/11 voting for/);
   }
   await page.evaluate(axe);
   for(const zoom of [1,2]){
    await page.evaluate(f=>{document.documentElement.style.zoom=f;scrollTo(0,0)},zoom);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,id+width+zoom);
    const violations=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    assert.deepEqual(violations,[],id+width+zoom);
   }
  }
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'pilot, keyboard, touch, display, zoom and accessibility passed');
 }finally{await browser.close()}
}