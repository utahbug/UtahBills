import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';

export const INITIAL_LIMITS=Object.freeze({raw:2300000,gzip:250000});
export const measureBodies=bodies=>({raw:bodies.reduce((n,b)=>n+b.length,0),gzip:bodies.reduce((n,b)=>n+gzipSync(b).length,0)});
export function assertInitialBudget(resources,label='entry route'){
 const size={raw:resources.reduce((n,r)=>n+r.raw,0),gzip:resources.reduce((n,r)=>n+r.gzip,0)};
 assert.ok(size.raw<INITIAL_LIMITS.raw,`Initial raw payload budget: ${size.raw} / ${INITIAL_LIMITS.raw} (${label})`);
 assert.ok(size.gzip<INITIAL_LIMITS.gzip,`Compressed-equivalent initial payload budget: ${size.gzip} / ${INITIAL_LIMITS.gzip} (${label})`);
 return size;
}
// Synthetic capacity is monitored independently; resource/functional errors still throw.
export function warnSyntheticBudget(resources,label='synthetic entry route',warn=console.warn){
 const size={raw:resources.reduce((n,r)=>n+r.raw,0),gzip:resources.reduce((n,r)=>n+r.gzip,0)};
 assert.ok(resources.length&&resources.every(r=>['raw','gzip'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)),'Invalid synthetic payload measurement');
 assert.ok(Object.values(size).every(Number.isSafeInteger),'Invalid synthetic payload totals');
 const exceeded=Object.keys(INITIAL_LIMITS).filter(k=>size[k]>=INITIAL_LIMITS[k]);
 const capacity={...size,limits:INITIAL_LIMITS,exceeded,headroom:Object.fromEntries(Object.keys(INITIAL_LIMITS).map(k=>[k,INITIAL_LIMITS[k]-size[k]])),reviewRequired:exceeded.length>0};
 if(capacity.reviewRequired)warn('::warning title=Synthetic startup capacity::'+JSON.stringify({label,...capacity}));
 return {...size,capacity};
}
// Attach before navigation. Count every response, including HTML and Review assets.
// A failed body read/request is a test failure, never an excluded resource.
export function captureStartup(page){
 const pending=[],failures=[];
 const response=r=>pending.push((async()=>{try{assert.ok(r.status()<400,`${r.status()} ${r.url()}`);const b=await measuredBody(r);return {url:r.url(),raw:b.length,gzip:gzipSync(b).length}}catch(error){return {error}}})());
 const failed=r=>failures.push(`${r.url()}: ${r.failure()?.errorText}`);
 page.on('response',response);page.on('requestfailed',failed);
 return async()=>{await page.waitForLoadState('networkidle');page.off('response',response);page.off('requestfailed',failed);const resources=await Promise.all(pending);assert.deepEqual(failures,[],'Startup requests must complete');for(const r of resources)if(r.error)throw r.error;assert.ok(resources.length,'Startup accounting cannot be empty');return resources};
}
export function assertRequiredResources(resources,base,{review=false}={}){
 const urls=new Set(resources.map(r=>r.url));
 for(const name of ['', 'app.js','styles.css','data/examples-ui.json','data/catalog-bootstrap.json',...(review?['review-typography.css','review-release.css','review-release.js']:[])])assert.ok(urls.has(new URL(name,base).href),`Required startup resource measured: ${name||'HTML'}`);
}

// A completed 204 has no response content. Require transport proof and
// count the empty buffer under the same gzip accounting as Chromium.
export async function measuredBody(r){
 if(r.status()!==204)return r.body();
 assert.equal(await r.finished(),null,'incomplete 204 response');
 let b;
 try{b=await r.body()}
 catch(e){
  if(!e.message.includes('Network.getResponseBody')||!e.message.includes('Missing content of resource for given requestId'))throw e;
  const size=await r.request().sizes();
  assert.equal(size.responseBodySize,0,'unexpected 204 body');
  b=Buffer.alloc(0)
 }
 assert.equal(b.length,0,'nonempty 204');
 const headers=await r.allHeaders();
 assert.ok(!headers['transfer-encoding'] && (!('content-length' in headers)||headers['content-length']==='0'),'invalid 204 framing');
 return b;
}
