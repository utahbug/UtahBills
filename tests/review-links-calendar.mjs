import {calendarGeometry,checkCalendarGeometry} from './fixtures/calendar-geometry.mjs';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';import {readFile,mkdir} from 'node:fs/promises';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/',axe=await readFile('node_modules/axe-core/axe.min.js','utf8');await mkdir('test-results/review-links-calendar',{recursive:true});
for(const engine of [chromium,webkit]){const b=await engine.launch();try{
 for(const theme of ['light','dark']){const p=await b.newPage({viewport:{width:1280,height:900},colorScheme:theme});
  for(const [route,selector] of [['requests','.bill-row h2 a'],['legislators','.legislator-row h2 a'],['activity','.activity-row h2 a'],['calendar','.event-links a'],['about','main a[href]']]){
   await p.goto(base+'review/#'+route);
   if(route==='activity'){
    // The previous range stays visible while the new event pages load.
    await p.locator('#activity-period').selectOption('thirty');
    await p.locator('#activity-count').filter({hasText:/recorded events/}).waitFor();
    assert.equal(await p.locator('#activity-period').inputValue(),'thirty');
   }
   const a=p.locator(selector).first();await a.waitFor();await p.mouse.move(0,0);await p.evaluate(()=>document.activeElement.blur());
   const href=await a.getAttribute('href'),font=await a.evaluate(e=>{const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.fontWeight]});assert.ok(font.every(Boolean),route+' must have computed font styles');assert.equal(await a.evaluate(e=>getComputedStyle(e).textDecorationLine),'none',route);
   await a.hover();assert.equal(await a.evaluate(e=>getComputedStyle(e).textDecorationLine),'underline');await p.mouse.move(0,0);await p.keyboard.press('Tab');await a.focus();assert.equal(await a.evaluate(e=>getComputedStyle(e).textDecorationLine),'underline');assert.equal(await a.evaluate(e=>getComputedStyle(e).outlineWidth),'3px');assert.equal(await a.getAttribute('href'),href);assert.deepEqual(await a.evaluate(e=>{const s=getComputedStyle(e);return [s.fontFamily,s.fontSize,s.fontWeight]}),font);
   await p.mouse.move(0,0);await p.evaluate(()=>document.activeElement.blur());await p.evaluate(axe);assert.deepEqual((await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[]);
   await p.screenshot({path:`test-results/review-links-calendar/${engine.name()}-${route}-${theme}.png`});
  }
  await p.goto(base+'review/#calendar');await p.locator('#review-key-dates').waitFor();for(const selector of ['#calendar-toggle','#review-key-dates']){const a=p.locator(selector);await p.mouse.move(0,0);await p.evaluate(()=>document.activeElement.blur());assert.equal(await a.evaluate(e=>getComputedStyle(e).textDecorationLine),'none');await a.hover();assert.equal(await a.evaluate(e=>getComputedStyle(e).textDecorationLine),'underline')}
  // Fixtures exercise every official category, without changing any saved data.
  const saved=JSON.parse(await readFile('dist/data/calendar-ui.json','utf8')),categories=['meeting','floor','session','deadline','caucus','other'];const event=saved.events.find(e=>e.category==='meeting');const fixture={...saved,events:categories.map((category,i)=>({...event,id:'layout-fixture-'+i,name:'Category layout fixture '+category,category,date:'2026-11-10',start:'2026-11-10T10:00:00-07:00'}))};
  await p.route('**/data/calendar-ui.json',r=>r.fulfill({json:fixture}));await p.reload();await p.locator('#calendar-month').selectOption('2026-11');await p.locator('#calendar-toggle').click();await p.getByRole('button',{name:'Calendar Legend',exact:true}).click();
  const style=async selector=>p.locator(selector).first().evaluate(e=>{const s=getComputedStyle(e);return Object.fromEntries(['backgroundColor','color','borderRadius','fontFamily','fontSize','fontWeight','lineHeight','padding'].map(k=>[k,s[k]]))});
  for(const category of categories){const legend=await style('.calendar-legend .calendar-key.'+category);assert.deepEqual(await style('.day-kinds .calendar-key.'+category),legend);const listing=p.locator('.calendar-event .calendar-key.'+category);if(category==='deadline'){assert.equal(await listing.count(),0);assert.ok(await p.locator('[data-event="layout-fixture-3"] .event-type svg').isVisible())}else assert.deepEqual(await style('.calendar-event .calendar-key.'+category),legend)}
  await p.evaluate(axe);assert.deepEqual((await p.evaluate(()=>axe.run(document))).violations.map(v=>v.id),[]);await p.keyboard.press('Escape');
  for(const width of [390,820,1280]){
   await p.setViewportSize({width,height:900});
   await p.evaluate(()=>document.documentElement.style.zoom=2);
   const rects=await calendarGeometry(p);
   const context={engine:engine.name(),theme};
   checkCalendarGeometry(rects,width,context);
   // Prove that two pixels of genuine overlap still fail the one-pixel tolerance.
   const overlap={...rects.key,y:rects.toggle.y+rects.toggle.height-2};
   assert.throws(()=>checkCalendarGeometry({...rects,key:overlap},width,context),/Overlapping rows/);
   await p.evaluate(()=>document.documentElement.style.zoom='');
  }
  await p.close();
 }
 const phone=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await phone.goto(base+'review/#requests');const link=phone.locator('.bill-row h2 a').first(),target=await link.getAttribute('href');await link.tap();await phone.waitForFunction(h=>location.hash===h,target);await phone.goBack();await phone.locator('.bill-row').first().waitFor();assert.equal(await phone.locator('header nav a').count(),5);await phone.close();
}finally{await b.close()}}
console.log('Review link states, retained fonts/targets/focus, touch navigation, all-category grid/legend/list styling and Light/Dark axe passed in Chromium/WebKit.');
