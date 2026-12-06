import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {showSavedActivity} from './fixtures/activity-navigation.mjs';
import {copyResults} from './fixtures/copy-results.mjs';
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const fixtureIDs=new Map();
const fixtureID=id=>{if(!fixtureIDs.has(id))fixtureIDs.set(id,'FIXTURE'+String.fromCharCode(65+Math.floor(fixtureIDs.size/26),65+fixtureIDs.size%26)+'X');return fixtureIDs.get(id)};
const event=(id,date,category='requests')=>({id,session:'2027',bill:id,trackingID:fixtureID(id),title:'Fixture '+id,category,kind:'Fixture observation',text:'Deterministic date-boundary fixture',body:'',date,dateLabel:'Fixture observation date',retrievedAt:'2027-01-03T18:00:00Z',history:'#request/'+fixtureID(id),url:'https://le.utah.gov/'});
const recent=[...Array.from({length:20},(_,i)=>event('RECENT'+i,'2026-12-05')),event('YESTERDAY','2027-01-02'),event('TODAY','2027-01-03','documents')];
const prior=Array.from({length:30},(_,i)=>event('PRIOR'+i,'2026-12-04'));
const rows=[event('FUTURE','2027-01-04'),...recent.slice().reverse(),...prior,event('UNDATED',null)];
const groups=Object.values(rows.reduce((a,e)=>{const key=e.date+'|'+e.category;a[key]??={date:e.date,category:e.category,count:0};a[key].count++;return a},{}));
const fixture={sessions:{2027:{count:54,undated:1,checkedAt:'2027-01-03T18:00:00Z',pages:[{file:'window-fixture.json',count:54,first:'2027-01-04',last:'2026-12-04',groups}]}}};
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();try{
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.clock.setFixedTime(new Date('2027-01-03T18:00:00Z'));
  await p.addInitScript(()=>{localStorage.setItem('utahbills-results-per-page','25');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.copied=s}})});
  await p.route('**/data/activity/index.json',r=>r.fulfill({json:fixture}));
  await p.route('**/data/activity/window-fixture.json',r=>r.fulfill({json:rows}));
  await p.goto(base+'#activity');await showSavedActivity(p);
  const ready=()=>p.waitForFunction(()=>document.querySelector('#activity-count')&&!document.querySelector('#activity-count').textContent.includes('Loading'));
  const links=()=>p.locator('.activity-row h2 a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
  const select=async(period,expected)=>{await p.locator('#activity-period').selectOption(period);await ready();assert.deepEqual(await links(),expected.slice(0,25).map(e=>e.history));assert.match(await p.locator('#activity-count').innerText(),new RegExp('^'+expected.length+' recorded events'))};
  assert.equal(await p.locator('#activity-period').inputValue(),'thirty');
  const current=recent.slice().reverse();await select('thirty',current);assert.equal(await p.locator('.activity-row').count(),22);
  await copyResults(p);await p.waitForFunction(()=>typeof window.copied==='string');assert.ok((await p.evaluate(()=>window.copied)).includes('Fixture RECENT0'));assert.ok(!(await p.evaluate(()=>window.copied)).includes('Fixture PRIOR'));
  await p.locator('.export-menu>summary').click();const download=p.waitForEvent('download');await p.getByRole('button',{name:'Export CSV',exact:true}).click();const csv=await readFile(await(await download).path(),'utf8');for(const e of current)assert.ok(csv.includes(e.history));for(const id of ['FUTURE','UNDATED','PRIOR0'])assert.ok(!csv.includes('#request/'+fixtureID(id)));
  await select('prior',prior);await p.locator('#activity-next').click();await ready();assert.deepEqual(await links(),prior.slice(25).map(e=>e.history));assert.equal(await p.locator('.activity-row').count(),5);
  await select('today',[current[0]]);await select('yesterday',[current[1]]);
  await select('thirty',current);await p.locator('#activity-category').selectOption('documents');await ready();assert.deepEqual(await links(),[current[0].history]);
  await p.locator('#activity-category').selectOption('all');await ready();await p.locator('.activity-info summary').click();await p.locator('#activity-undated').click();await ready();assert.deepEqual(await links(),['#request/'+fixtureID('UNDATED')]);
  await select('thirty',current);await p.evaluate(await readFile('node_modules/axe-core/axe.min.js','utf8'));assert.deepEqual((await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>v.id),[]);assert.deepEqual(errors,[]);
  console.log(engine.name()+': 22 selected / 54 total; inclusive December 5 boundary, prior 25+5, future/undated exclusion, categories, today/yesterday, exact exports and axe passed.');
 }finally{await browser.close()}
}
