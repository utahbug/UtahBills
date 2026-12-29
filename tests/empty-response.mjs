import {measuredBody,assertInitialBudget,captureStartup} from './fixtures/payload-budget.mjs';
import {EventEmitter} from 'node:events';import assert from 'node:assert/strict';
const ok={body:async()=>{throw Error('Network.getResponseBody: Missing content of resource for given requestId')},request:()=>({sizes:async()=>({responseBodySize:0})}),status:()=>204,finished:async()=>null,allHeaders:async()=>({})};
const page=Object.assign(new EventEmitter(),{waitForLoadState:async()=>{}});
const done=captureStartup(page);page.emit('response',{...ok,url:()=>'/rum'});assert.deepEqual(await done(),[{url:'/rum',raw:0,gzip:20}]);
for(const invalid of [{body:async()=>Buffer.from('a')},{body:async()=>{throw Error('missing')}},{status:()=>200,body:async()=>{throw Error('missing')}},{finished:async()=>Error('aborted')},{request:()=>({sizes:async()=>({responseBodySize:1})})},{allHeaders:async()=>({'content-length':'5'})},{request:()=>({sizes:async()=>({})})}])await assert.rejects(()=>measuredBody({...ok,...invalid}));
assert.throws(()=>assertInitialBudget([{raw:0,gzip:250000}]));assert.throws(()=>assertInitialBudget([{raw:2300000,gzip:0}]));
console.log('Verified empty 204 counted. All nine invalid cases rejected.')
