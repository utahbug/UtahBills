import {copyResults} from './fixtures/copy-results.mjs';
import {showSavedActivity} from './fixtures/activity-navigation.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const index=JSON.parse(await readFile('dist/data/activity/index.json','utf8')),allSaved=[];
for(const p of index.sessions['2027'].pages)allSaved.push(...JSON.parse(await readFile('dist/data/activity/'+p.file,'utf8')));
const browser=await chromium.launch(process.env.CI?{headless:true}:{channel:'msedge',headless:true}),page=await browser.newPage(),errors=[];
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const ready=()=>page.waitForFunction(()=>document.querySelector('#activity-count')&&!document.querySelector('#activity-count').textContent.includes('Loading'));
await mkdir('test-results/phase4g',{recursive:true});
// Check the original title exactly, then model normal HTML whitespace only for rendered text.
async function assertRequestTitle(link, sourceTitle){
 assert.equal(await link.textContent(),sourceTitle,'Request title must retain the exact source text');
 const visible=sourceTitle.replace(/[ \t\n\r]+/g,' ').replace(/^ | $/g,'');
 assert.equal(await link.innerText(),visible,'Visible request title must match the source wording');
}
try{
 // Install before CSV schedules object-URL cleanup; do not replace live timers mid-test.
 await page.clock.setFixedTime(new Date('2027-01-03T18:00:00Z'));
 await page.addInitScript(()=>{localStorage.setItem('utahbills-results-per-page','25');Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})});
 await page.goto(base+'#activity');await showSavedActivity(page);await ready();
 // Fixed January 3 Mountain clock: Last 30 days starts December 5; Prior ends December 4.
 // Compare against the selected dated window, never all saved history or undated/future rows.
 const period=await page.locator('#activity-period').inputValue();
 assert.ok(['prior','thirty'].includes(period));
 const saved=allSaved.filter(e=>e.date&&(period==='prior'?e.date<'2026-12-05':e.date>='2026-12-05'&&e.date<='2027-01-03'));
 assert.deepEqual(await page.locator('.activity-row h2 a').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),saved.slice(0,25).map(e=>e.history));
 assert.equal(await page.locator('.activity-row').count(),Math.min(25,saved.length));
 if(saved.length){assert.equal(await page.locator('.activity-row h2 a').first().getAttribute('href'),saved[0].history);await copyResults(page);await page.waitForFunction(()=>!document.querySelector('.copy-results')?.disabled);assert.ok((await page.evaluate(()=>window.copied)).includes(saved[0].history));await page.locator('.export-menu>summary').click();const download=page.waitForEvent('download',{timeout:15000});await page.getByRole('button',{name:'Export CSV',exact:true}).click();assert.ok((await readFile(await(await download).path(),'utf8')).includes(saved[0].dateLabel));await page.locator('.activity-row h2 a').first().click();await page.locator('h1').waitFor();assert.equal(await page.getByRole('heading',{name:/Request unavailable|Measure unavailable/}).count(),0);assert.equal(new URL(page.url()).hash,saved[0].history);await page.goBack();await ready()}
 // Phase 4I: real request headings and verified metadata, accessible filter names.
 assert.equal(await page.getByRole('combobox',{name:'Activity date range',exact:true}).count(),1);
 assert.equal(await page.getByRole('combobox',{name:'Activity category',exact:true}).count(),1);
 for(let i=0;i<Math.min(25,saved.length);i++){
  const event=saved[i],row=page.locator('.activity-row').nth(i);
  if(event.category==='requests'){
   await assertRequestTitle(row.locator('h2 a'),event.title);
   assert.equal(await row.locator('.activity-tracking').innerText(),event.trackingID);
   assert.match(await row.locator('.activity-metadata').innerText(),new RegExp('Bill number: '+(event.introducedBill||'Not assigned')));
   assert.equal(await row.getByRole('link',{name:'Official record',exact:true}).getAttribute('href'),event.url);
  }
 }
 await page.goto(base+'#requests');const official=page.getByRole('link',{name:'Official 2027 Bill Search',exact:true});await official.waitFor();
 assert.equal(await official.getAttribute('href'),'https://le.utah.gov/bills/billSearch.jsp?sess=2027GS&disp=all&sub=all');assert.equal(await official.getAttribute('target'),'_blank');assert.equal(await official.locator('svg').count(),1);
 await page.goto(base+'#activity');await showSavedActivity(page);await ready();
 // Isolated browser fixtures are never written to production data.
 const events=Array.from({length:130},(_,i)=>({id:'fixture-'+i,session:'2027',bill:i===128?'HJR0001':'TEST '+i,trackingID:i<100||i===128?'FIXTUREID'+i:undefined,introducedBill:i===0?'HJR0001':null,title:'Fixture activity',category:i<100?'requests':i<128?'documents':i===128?'introduced':'actions',kind:i<100?'Request title change observed':i<128?'Substitute document':i===128?'Introduced legislation first observed':'Recorded legislative action',text:'Fixture previous → revised '+i,body:'',date:i<100?'2027-01-03':i<128?'2026-12-30':i===128?'2026-12-29':null,dateLabel:'Retrieval observation date; official change/publication date unknown',retrievedAt:'2027-01-03T18:00:00Z',history:'#request/DXYQRODBBU',url:'https://le.utah.gov/Session/2027/bills/static/HB0001.html'}));
 events[0].title='Wildfire Economic Impact Mitigation Funding ';
 events[1].title='  Fixture  activity: Phase II  ';
 const fixture={sessions:{'2027':{count:130,undated:1,checkedAt:'2027-01-03T18:00:00Z',pages:[{file:'fixture-0.json',first:'2027-01-03',last:'2027-01-03'},{file:'fixture-1.json',first:'2026-12-30',last:'2026-12-29'}]}},requestCoverage:index.requestCoverage};
 for (const [i,p] of fixture.sessions['2027'].pages.entries()){const rows=i===0?events.slice(0,100):events.slice(100);p.count=rows.length;p.groups=Object.values(rows.reduce((a,e)=>{const k=e.date+'|'+e.category;a[k]??={date:e.date,category:e.category,count:0};a[k].count++;return a},{}))}
 await page.route('**/data/activity/index.json',r=>r.fulfill({json:fixture}));await page.route('**/data/activity/fixture-*.json',r=>r.fulfill({json:r.request().url().includes('fixture-0')?events.slice(0,100):events.slice(100)}));
 await page.reload();await showSavedActivity(page);await ready();
 const headings=page.locator('.activity-row h2 a');
 await assertRequestTitle(headings.first(),events[0].title);
 await assertRequestTitle(headings.nth(1),events[1].title);
 assert.equal(await headings.nth(1).innerText(),'Fixture activity: Phase II');
 await assert.rejects(assertRequestTitle(headings.nth(1),'  Fixture  activity: Phase I  '),{code:'ERR_ASSERTION'});
 const assigned=page.locator('.activity-row').first().locator('.activity-metadata a[href="#bill/2027/HJR0001"]');assert.equal(await assigned.innerText(),'HJR0001');
 assert.match(await page.locator('.activity-row').nth(1).locator('.activity-metadata').innerText(),/Bill number: Not assigned/);
 await page.locator('#activity-category').selectOption('documents');await ready();assert.equal(await page.locator('.activity-row').count(),25);assert.match(await page.locator('#activity-count').innerText(),/28 recorded events/);
 await page.locator('#activity-next').click();await ready();assert.equal(await page.locator('.activity-row').count(),3);assert.match(await page.locator('#activity-count').innerText(),/28 recorded events/);await copyResults(page);await page.waitForFunction(()=>!document.querySelector('.copy-results')?.disabled);assert.equal((await page.evaluate(()=>window.copied)).split('\n\n').length,28);
 await page.locator('#activity-period').selectOption('five');await ready();assert.equal(await page.locator('.activity-row').count(),25);await page.locator('#activity-category').selectOption('introduced');await ready();assert.equal(await page.locator('.activity-row').count(),0);assert.match(await page.locator('.activity-empty').innerText(),/No updates recorded for this period/);assert.match(await page.locator('.activity-info').textContent(),/does not mean no legislative work/);
 await showSavedActivity(page);await ready();assert.equal(await page.locator('.activity-row').count(),1);assert.match(await page.locator('.activity-row h2').innerText(),/^HJR0001/);assert.equal(await page.locator('.activity-tracking').innerText(),'FIXTUREID128');await page.locator('#activity-category').selectOption('actions');await ready();await page.locator('.activity-info summary').click();await page.locator('#activity-undated').click();await ready();assert.equal(await page.locator('.activity-row').count(),1);assert.match(await page.locator('.activity-row').last().innerText(),/Date unavailable/);
 await page.locator('#activity-category').selectOption('requests');await page.locator('#activity-period').selectOption('today');await ready();assert.equal(await page.locator('.activity-row').count(),25);await page.locator('#activity-period').selectOption('yesterday');await ready();assert.equal(await page.locator('.activity-row').count(),0);
 await showSavedActivity(page);await ready();await page.locator('#activity-category').focus();await page.keyboard.press('Home');await page.keyboard.press('Enter');await ready();assert.equal(await page.locator('#activity-category').inputValue(),'all');
 for(const width of [320,375,390,430,600,768,1280])for(const mode of ['normal','text','zoom']){
  await page.setViewportSize({width,height:900});await page.reload();await showSavedActivity(page);await ready();
  if(mode==='text')await page.evaluate(()=>{const es=[...document.querySelectorAll('body *')],sizes=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>e.style.fontSize=sizes[i]*2+'px')});if(mode==='zoom')await page.evaluate(()=>document.documentElement.style.zoom=2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${mode}`);
  for(const select of await page.locator('.activity-controls select').all())assert.ok((await select.boundingBox()).height>=44);
  assert.equal(await page.locator('.activity-metadata').evaluateAll(es=>es.some(e=>e.scrollWidth>e.clientWidth+1)),false,'metadata overflow');
  assert.equal(await page.locator('.activity-metadata-item').evaluateAll(es=>es.some(e=>e.textContent.trim()==='|')),false,'no standalone separator nodes');
  assert.ok(await page.locator('.activity-metadata-item + .activity-metadata-item').first().evaluate(e=>getComputedStyle(e,'::before').content.includes('\u00a0')),'separator bound to following text');
  await page.evaluate(axe);assert.deepEqual((await page.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>v.id),[]);
  if(mode==='normal'&&[390,1280].includes(width))await page.screenshot({path:`test-results/phase4g/activity-${width}.png`});
 }
 // Empty index remains usable, with no invented events.
 fixture.sessions['2027']={count:0,undated:0,checkedAt:'2027-01-03',pages:[]};await page.reload();await ready();assert.equal(await page.locator('.activity-row').count(),0);assert.equal(await page.locator('.activity-empty a[href="#requests"]').count(),1);
 assert.deepEqual(errors,[]);console.log('Phase 4G: real observations, category/date/page boundaries, undated/empty states, source/detail links, Copy, keyboard, seven widths and Phase 4I title/metadata/filter/search-link refinements, doubled text, CSS zoom and axe passed.');
}finally{await browser.close()}
