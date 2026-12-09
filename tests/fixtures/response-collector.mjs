import {gzipSync} from 'node:zlib';

// Own response-body promises from attachment through a drained, detached teardown.
// Rejections get a handler immediately, but are rethrown at every checkpoint.
export function collectResponseBodies(page){
 const pending=[];
 let finishing;
 const response=r=>pending.push((async()=>{const b=await r.body();return {url:r.url(),raw:b.length,gzip:gzipSync(b).length}})().then(value=>({value}),error=>({error})));
 page.on('response',response);
 async function drain(){
  let settled;
  do{settled=await Promise.all(pending)}while(settled.length!==pending.length);
  const errors=settled.filter(r=>'error' in r).map(r=>r.error);
  if(errors.length)throw new AggregateError(errors,'Response body collection failed');
  return settled.map(r=>r.value);
 }
 return {
  async snapshot(){await page.waitForLoadState('networkidle');return drain()},
  finish(){return finishing??=(async()=>{
   const errors=[];
   try{await page.waitForLoadState('networkidle')}catch(error){errors.push(error)}
   finally{page.off('response',response)}
   let resources;
   try{resources=await drain()}catch(error){errors.push(error)}
   if(errors.length)throw new AggregateError(errors,'Response collector teardown failed');
   return resources;
  })()}
 };
}

export async function withResponseCollectors(browser,run){
 const collectors=[],errors=[];
 try{await run(page=>{const collector=collectResponseBodies(page);collectors.push(collector);return collector})}catch(error){errors.push(error)}
 // Settle every collector before closing, including when a test assertion fails.
 const results=await Promise.allSettled(collectors.map(c=>c.finish()));
 for(const r of results)if(r.status==='rejected'&&!errors.includes(r.reason))errors.push(r.reason);
 try{await browser.close()}catch(error){errors.push(error)}
 if(errors.length===1)throw errors[0];
 if(errors.length)throw new AggregateError(errors,'Test and response collection failed');
}
