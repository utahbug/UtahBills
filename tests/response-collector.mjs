import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {setImmediate as tick} from 'node:timers/promises';
import {gzipSync} from 'node:zlib';
import {collectResponseBodies,withResponseCollectors} from './fixtures/response-collector.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
const page=()=>Object.assign(new EventEmitter(),{waitForLoadState:async()=>{}});
const response=(url,body)=>({url:()=>url,body:()=>body});
const contains=(error,target)=>error===target||error.errors?.some(e=>contains(e,target));
// Old Promise.all snapshots omit a response registered while a body is pending.
{
 const p=page(),early=deferred(),late=deferred(),collector=collectResponseBodies(p);
 p.emit('response',response('early',early.promise));const snapshot=collector.snapshot();await tick();
 p.emit('response',response('late',late.promise));early.resolve(Buffer.from('early'));let done=false;snapshot.then(()=>done=true);await tick();assert.equal(done,false,'Checkpoint must await late response body');late.resolve(Buffer.from('late'));
 assert.deepEqual(await snapshot,[{url:'early',raw:5,gzip:gzipSync('early').length},{url:'late',raw:4,gzip:gzipSync('late').length}]);await collector.finish();assert.equal(p.listenerCount('response'),0);
}
// Network idle alone does not settle a body read. Closure must wait for it.
{
 const p=page(),body=deferred();let closed=false,finished=false;
 const run=withResponseCollectors({close:async()=>{closed=true}},async collect=>{const c=collect(p);p.emit('response',response('initial',Promise.resolve(Buffer.from('a'))));await c.snapshot();p.emit('response',response('later',body.promise))});run.then(()=>finished=true);await tick();assert.equal(closed,false);assert.equal(finished,false);body.resolve(Buffer.from('b'));await run;assert.equal(closed,true);assert.equal(p.listenerCount('response'),0);
}
// Rejection before a later checkpoint is handled immediately but must fail it.
{
 const p=page(),collector=collectResponseBodies(p),failure=Error('genuine body failure'),unhandled=[];
 const listener=e=>unhandled.push(e);process.on('unhandledRejection',listener);
 try{p.emit('response',response('broken',Promise.reject(failure)));await tick();assert.deepEqual(unhandled,[]);await assert.rejects(collector.snapshot(),e=>contains(e,failure));await assert.rejects(collector.finish(),e=>contains(e,failure));assert.equal(p.listenerCount('response'),0)}finally{process.off('unhandledRejection',listener)}
}
// Neither an original assertion nor cleanup/body failures may mask the other.
{
 const p=page(),primary=Error('original assertion'),bodyFailure=Error('body failed'),idleFailure=Error('idle failed');let closed=false;
 await assert.rejects(withResponseCollectors({close:async()=>{closed=true}},async collect=>{collect(p);p.emit('response',response('broken',Promise.reject(bodyFailure)));p.waitForLoadState=async()=>{throw idleFailure};throw primary}),e=>[primary,bodyFailure,idleFailure].every(x=>contains(e,x)));
 assert.equal(closed,true);assert.equal(p.listenerCount('response'),0);
}
// Explicit successful finish is idempotent after the caller closes its page.
{
 const p=page(),collector=collectResponseBodies(p);p.emit('response',response('one',Promise.resolve(Buffer.from('one'))));const results=await collector.finish();p.waitForLoadState=async()=>{throw Error('page already closed')};assert.deepEqual(await collector.finish(),results);
}
console.log('Response collector regression: late responses, delayed body reads, early rejection, original plus cleanup errors, detach and idempotent teardown passed.');
