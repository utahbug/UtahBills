import assert from 'node:assert/strict';
import {readFile,access,mkdir} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {newsItems,articleURL,reportedMentions} from '../review-news-model.js';
const snapshot=JSON.parse(await readFile('review-news.json','utf8')),cases=JSON.parse(await readFile('docs/evidence/NEWS_002_CASES.json','utf8'));
const items=newsItems(snapshot);assert.equal(items.length,9);assert.equal(items[0].id,'utah-changes');assert.equal(new Set(cases.proposals.map(p=>p.topic)).size,4);assert.equal(cases.proposals.length,5);assert.deepEqual(cases.approvedAssociations,[]);
for(const proposal of cases.proposals){assert.equal(proposal.associationStatus,'unverified');assert.ok(items.some(a=>a.id===proposal.articleId));const mentions=reportedMentions(proposal.proposal,{titles:[proposal.proposal],sponsors:['Karen Kwan']});assert.deepEqual(mentions.titles,[proposal.proposal]);assert.equal(mentions.associationStatus,'unverified');assert.ok(!('recordId' in mentions));}
assert.equal(reportedMentions('2026 HB78 and 2027 HB78').associationStatus,'unverified','bill numbers require session evidence');
const dup={...snapshot.articles[0],id:'duplicate',url:snapshot.articles[0].url+'?utm_source=test#fragment'};assert.equal(newsItems({...snapshot,articles:[...snapshot.articles,dup]}).length,9);
assert.notEqual(articleURL('https://www.ksl.com/article/1?id=2','ksl'),articleURL('https://www.ksl.com/article/1?id=3','ksl'),'meaningful query preserved');
for(const url of ['javascript:alert(1)','https://utahnewsdispatch.com.evil.test/a','https://user@utahnewsdispatch.com/a','http://utahnewsdispatch.com/a'])assert.throws(()=>articleURL(url,'dispatch'));
for(const patch of [{publishedDate:'2026-02-30'},{publishedDate:'2027-01-01'},{id:null},{outlet:'unknown'},{headline:''}])assert.throws(()=>newsItems({...snapshot,articles:[{...snapshot.articles[0],...patch}]}));
assert.throws(()=>newsItems({...snapshot,articles:[snapshot.articles[0],snapshot.articles[0]]}));
assert.ok(!('candidateRequest' in newsItems({...snapshot,articles:[{...snapshot.articles[0],candidateRequest:'KGHDYMTMHB',html:'<script>bad</script>'} ]})[0]));
for(const f of ['review-news.json','review-news.css','review-news-page.js']){await access('dist/review/'+f);await assert.rejects(access('dist/'+f),{code:'ENOENT'});}
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/',axe=await readFile('node_modules/axe-core/axe.min.js','utf8');await mkdir('test-results/review-news',{recursive:true});
import {references} from '../review-news-links.js';
import {captureStartup,assertInitialBudget} from './fixtures/payload-budget.mjs';
const catalog=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8'));
const keys=Object.values(references).flat();
assert.equal(new Set(keys).size,15);
for(const [id,refs] of Object.entries(references)){
 assert.ok(items.some(i=>i.id===id));
 for(const ref of refs)assert.ok(catalog.measures.some(m=>m.sessionID.slice(0,4)+'/'+m.billNumber===ref),ref);
}
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  for(const width of [320,390,820,1280])for(const theme of ['light','dark']){
   const p=await browser.newPage({viewport:{width,height:900},isMobile:width<1000,hasTouch:width<1000});
   p.setDefaultTimeout(10000);
   const errors=[],external=[],news=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url());if(r.url().includes('review-news'))news.push(r.url())});
   await p.addInitScript(t=>localStorage.setItem('utahbills-appearance',t),theme);
   const end=captureStartup(p);
   await p.goto(base+'review/');
   await p.locator('#activity-results').waitFor();
   assertInitialBudget(await end(),'Recent');
   assert.deepEqual(news,[]);
   const trigger=p.locator('header nav a[href="#news"]');
   await trigger.focus();
   if(width===390)await trigger.tap();else await p.keyboard.press('Enter');
   await p.locator('#review-news li').nth(8).waitFor();
   assert.equal(await trigger.getAttribute('aria-current'),'page');
   assert.equal(await p.locator('#review-news li').count(),9);
   assert.equal(await p.locator('#review-news a[href^="#bill/"]').count(),15);
   assert.equal(await p.locator('#review-news li>a').first().evaluate(e=>getComputedStyle(e).display),'block');
   assert.match(await p.locator('#review-news').textContent(),/Daily updates are not enabled/);
   for(const size of [16,32]){
    await p.evaluate(s=>document.documentElement.style.fontSize=s+'px',size);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && [...document.querySelectorAll('header nav a')].every(e=>e.offsetWidth>=44&&e.offsetHeight>=44&&e.getBoundingClientRect().right<=innerWidth+1)),engine.name()+width+' '+size);
   }
   await p.evaluate(()=>document.documentElement.style.fontSize='16px');
   await p.evaluate(axe);
   const check=async()=>assert.deepEqual(await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))),[]);
   await check();
   await p.screenshot({path:'test-results/review-news/'+engine.name()+'-'+width+'-'+theme+'.png'});
   await p.locator('#review-news a[href="#bill/2026/HB0029"]').click();
   const summary=p.locator('.related-news summary');
   await summary.waitFor();
   assert.equal(await p.locator('.related-news[open]').count(),0);
   await summary.focus();await p.keyboard.press('Enter');
   await p.locator('.related-news li a').waitFor();
   await check();
   await p.goBack();await p.locator('#review-news li').first().waitFor();
   await p.goBack();await p.locator('#activity-results').waitFor();
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await p.close();
  }
  const p=await browser.newPage();p.setDefaultTimeout(10000);
  const end=captureStartup(p);
  await p.goto(base+'review/#news');
  await p.locator('#review-news li').first().waitFor();
  console.log(engine.name(),assertInitialBudget(await end(),'News'));
  for(const key of [...keys,'2027/HB0029']){
   await p.goto(base+'review/#bill/'+key);
   await p.locator('.bill-detail .heading').first().waitFor();
   if(key.startsWith('2027'))assert.equal(await p.locator('.related-news').count(),0);
   else{
    await p.locator('.related-news summary').click();
    await p.locator('.related-news li').first().waitFor();
    assert.equal(await p.locator('.related-news li').count(),1);
   }
  }
  await p.goto(base+'review/#bills');await p.locator('.bill-row').first().waitFor();
  const count=await p.locator('.bill-row').count();
  let fail=true;
  await p.route('**/review-news.json',r=>fail?r.fulfill({status:503,body:'unavailable'}):r.fulfill({json:snapshot}));
  await p.locator('header a[href="#news"]').click();await p.locator('.news-retry').waitFor();
  fail=false;await p.locator('.news-retry').click();await p.locator('#review-news li').first().waitFor();
  await p.goBack();await p.locator('.bill-row').first().waitFor();assert.equal(await p.locator('.bill-row').count(),count);
  await p.goto(base+'#bills');await p.locator('.bill-row').first().waitFor();
  assert.equal(await p.locator('#review-news,a[href="#news"]').count(),0);
  await p.close();
  const bad=await browser.newPage();
  await bad.route('**/review-news.json',r=>r.fulfill({json:{...snapshot,articles:[{...snapshot.articles[0],url:'javascript:alert(1)'}]}}));
  await bad.goto(base+'review/#news');await bad.locator('.news-retry').waitFor();
  assert.equal(await bad.locator('#review-news li').count(),0);
  await bad.close();
 }finally{await browser.close()}
}
console.log('Review news and Recent checks passed');
