import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {range} from '../../activity.js';

export async function savedRequestEvents(){
 const root='dist/data/activity/';
 const index=JSON.parse(await readFile(root+'index.json','utf8'));
 const events=[];
 for(const part of index.sessions['2027'].pages){
  const rows=JSON.parse(await readFile(root+part.file,'utf8'));
  events.push(...rows.filter(e=>e.category==='requests'&&e.date));
 }
 assert.ok(events.length,'Expected dated public request activity');
 return events;
}

// Choose the observation's Mountain date window, even when newer categories dominate.
export async function showRequestWindow(page,events,target=events[0]){
 const [start,end]=range('thirty',new Date(await page.evaluate(()=>Date.now())));
 assert.ok(target.date&&target.date<=end,'Expected a dated request observation through today');
 const prior=target.date<start;
 await page.locator('#activity-period').selectOption(prior?'prior':'thirty');
 await page.locator('#activity-category').selectOption('requests');
 await page.waitForFunction(()=>!document.querySelector('#activity-count').textContent.includes('Loading'));
 return events.filter(e=>prior?e.date<start:e.date>=start&&e.date<=end);
}

export async function observedRequestRow(page,events,id){
 const target=events.find(e=>e.trackingID===id&&e.sourceObserved);
 assert.ok(target,'Missing source observation for '+id);
 assert.equal(target.history,'#request/'+id);
 const expected=await showRequestWindow(page,events,target);
 const position=expected.indexOf(target);
 assert.ok(position>=0,'Observation outside selected window for '+id);
 // Bound navigation by the saved records. Verify every visited page in source order.
 for(let offset=0;offset<=position;){
  const rows=page.locator('.activity-row');
  const count=await rows.count();
  assert.ok(count>0,'Empty request activity page for '+id);
  assert.deepEqual(await rows.locator('h2 a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
   expected.slice(offset,offset+count).map(e=>e.history));
  if(position<offset+count){
   const row=rows.nth(position-offset);
   assert.equal(await row.locator('p strong').first().innerText(),target.date);
   console.log(id,target.date,'position',position+1,await page.locator('#activity-page').innerText());
   return row;
  }
  offset+=count;
  const next=page.locator('#activity-next');
  assert.ok(await next.isVisible()&&await next.isEnabled(),'Missing next page for '+id);
  const before=await page.locator('#activity-page').textContent();
  await next.click();
  await page.waitForFunction(old=>document.querySelector('#activity-page').textContent!==old&&
   !document.querySelector('#activity-count').textContent.includes('Loading'),before);
 }
}
