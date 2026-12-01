import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const css=await readFile('review-release.css','utf8');
const block=css.match(/\/\* REVIEW BLACK THEME START[\s\S]*?\/\* REVIEW BLACK THEME END \*\//)?.[0];assert.ok(block);
const original=css.replace(block,'');
const axe=await readFile('node_modules/axe-core/axe.min.js','utf8');
const base=process.env.UTAHBILLS_BASE_URL||'http://127.0.0.1:4173/UtahBills/';
await mkdir('test-results/review-black',{recursive:true});
const routes=[['requests','.bill-row'],['activity','#activity-results'],['calendar','.calendar-controls'],['legislators','.legislator-row']];
const sizes=[{width:390,height:844},{width:844,height:390},{width:1280,height:900},{width:320,height:720}];
const geometry=()=>[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return [e.tagName,e.id,r.x,r.y,r.width,r.height,s.font,s.padding,s.margin,s.lineHeight]});
const colors=()=>[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e);return [e.tagName,e.id,s.color,s.backgroundColor,s.borderColor,s.boxShadow,s.outlineColor]});
const tokens=()=>Object.fromEntries(['link','selected','focus','teal','positive-bg','negative-bg','warning-bg','purple-bg'].map(k=>[k,getComputedStyle(document.documentElement).getPropertyValue('--appearance-'+k)]));
const luminance=h=>{const rgb=h.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
for(const bg of ['000000','141414','1e1e1e','292929','1b1b1b','303030'])for(const fg of ['e0e7ee','e5edf4','b2c2d0','8dcbf5'])assert.ok(ratio(fg,bg)>=4.5,`${fg}/${bg}`);
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();try{
 for(const viewport of sizes)for(const theme of ['dark','light'])for(const [route,ready] of routes){
  const p=await browser.newPage({viewport,isMobile:viewport.width<900,hasTouch:viewport.width<900});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(t=>localStorage.setItem('utahbills-appearance',t),theme);
  // Same delivered stylesheet except this isolated color block: compare before/after on identical DOM.
  await p.route('**/review-release.css',r=>r.fulfill({contentType:'text/css',body:original}));
  await p.goto(base+'review/#'+route);await p.locator(ready).first().waitFor();if(route==='activity'){await p.locator('#activity-period').selectOption('thirty');await p.locator('.activity-row').first().waitFor()}if(route==='calendar'&&!await p.locator('.month-grid').isVisible())await p.locator('#calendar-toggle').click();await p.locator('#review-settings-trigger').waitFor();await p.evaluate(()=>document.fonts.ready);
  const before=await p.evaluate(geometry),light=theme==='light'?await p.evaluate(colors):null,semantic=await p.evaluate(tokens);
  await p.addStyleTag({content:block});assert.deepEqual(await p.evaluate(geometry),before,'color changes must not alter layout or typography');assert.deepEqual(await p.evaluate(tokens),semantic,'links, selections, focus and semantic indicators preserved');
  if(theme==='light')assert.deepEqual(await p.evaluate(colors),light,'Light colors unchanged');else{
   assert.equal(await p.locator('html').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 0)');
   assert.equal(await p.locator('header').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(20, 20, 20)');
   const surface=route==='requests'?'.bill-row':route==='legislators'?'.legislator-row':route==='calendar'?'.month-grid':null;
   if(surface)assert.equal(await p.locator(surface).first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(20, 20, 20)',surface);
  }
  for(const textSize of [16,32]){await p.evaluate(s=>document.documentElement.style.fontSize=s+'px',textSize);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${engine.name()} ${route} ${viewport.width} ${theme} ${textSize} overflow`)}
  await p.evaluate(()=>document.documentElement.style.fontSize='16px');await p.evaluate(axe);assert.deepEqual((await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],`${engine.name()} ${route} ${viewport.width} ${theme}`);
  await p.locator('#review-settings-trigger').focus();await p.keyboard.press('Enter');await p.locator('#review-settings').waitFor({state:'visible'});if(theme==='dark')assert.equal(await p.locator('#review-settings').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(20, 20, 20)');await p.keyboard.press('Escape');
  if(route==='requests'){
   await p.locator('.review-news-trigger').focus();await p.keyboard.press('Enter');await p.locator('#review-news li').nth(3).waitFor();if(theme==='dark')assert.equal(await p.locator('#review-news').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(20, 20, 20)');
   await p.evaluate(()=>document.documentElement.style.fontSize='32px');assert.ok(await p.locator('#review-news').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await p.evaluate(()=>document.documentElement.style.fontSize='16px');
   assert.deepEqual((await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}}))).violations.map(v=>v.id),[]);await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#review-news').open&&document.activeElement===document.querySelector('.review-news-trigger'));assert.equal(await p.locator('.review-news-trigger').evaluate(e=>e===document.activeElement),true);
  }
  if(theme==='dark'&&[390,844,1280].includes(viewport.width))await p.screenshot({path:`test-results/review-black/${engine.name()}-${route}-${viewport.width}.png`});assert.deepEqual(errors,[]);await p.close();
 }
 // Delivered (unintercepted) Review CSS and Main stay separate.
 for(const [path,expected] of [['review/','rgb(0, 0, 0)'],['','rgb(24, 33, 43)']]){const p=await browser.newPage();await p.addInitScript(()=>localStorage.setItem('utahbills-appearance','dark'));await p.goto(base+path+'#requests');await p.locator('.bill-row').first().waitFor();assert.equal(await p.locator('html').evaluate(e=>getComputedStyle(e).backgroundColor),expected);await p.close()}
 }finally{await browser.close()}
}
console.log('Review black: Chromium/WebKit portrait, landscape, desktop, 320px, enlarged text, AA, dialogs, geometry, Light/Main and semantic-color preservation passed.');