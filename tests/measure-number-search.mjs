import assert from 'node:assert/strict';import{readFile}from'node:fs/promises';import{chromium,webkit}from'playwright';import{interceptSession}from'./fixtures/session-transition.mjs';
const saved=JSON.parse(await readFile('dist/data/catalog-ui.json')),data=structuredClone(saved),base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
const rows=[];for(const prefix of ['HB','SB','HR','SR','HJR','SJR','HCR','SCR'])for(const n of [1,10,101,1001,1016]){const id=prefix+String(n).padStart(prefix.length===2?4:3,'0');rows.push({...saved.measures[0],sessionID:'2027GS',billNumber:id,billNumberShort:prefix+' '+n,shortTitle:'SYNTHETIC '+id,trackingID:'SYNTHETIC'+id,detailed:false})}data.measures=[...saved.measures.filter(b=>b.sessionID!=='2027GS'),...rows];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const prefix of ['HB','SB','HR','SR','HJR','SJR','HCR','SCR']){
  // Independent contexts avoid WebKit's history quota during a deliberately rapid matrix.
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));await interceptSession(p,data);await p.goto(base+'#bills/2027');await p.locator('#search').waitFor();
  for(const b of rows.filter(b=>b.billNumber.match(/^[A-Z]+/)[0]===prefix)){
   const match=/^([A-Z]+)(\d+)$/.exec(b.billNumber);
   for(const q of [b.billNumber,match[1]+Number(match[2]),match[1].split('').join('.')+'. '+Number(match[2])]){
    await p.locator('#search').fill(q);await p.waitForFunction(href=>document.querySelector('.bill-row h2 a')?.getAttribute('href')===href,'#bill/2027/'+b.billNumber);assert.equal(await p.locator('.bill-row').count(),1,q);assert.equal(await p.locator('.bill-row h2 a').getAttribute('href'),'#bill/2027/'+b.billNumber);
   }
  }
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await browser.close()}
}
console.log('Chromium/WebKit: padded/unpadded and punctuated House/Senate bills and all resolution prefixes preserve internal zeroes and exact stored identifiers.');
