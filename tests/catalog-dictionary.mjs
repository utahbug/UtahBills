import assert from 'node:assert/strict';
import {encodeCatalog,decodeCatalog} from '../catalog-transport.js';
// Generic wire tests: no legislative fixtures or production data changes.
const values=[null,[],{},-17,-0.25,0,true,'unique',JSON.parse('{"__proto__":{"constructor":"value"},"unicode":"García — 水"}'),{rare:'z',common:Array(100).fill('common'),negative:[-1,-2,-0.5],nested:[{a:'common'},{a:'common'}]}];
let seed=12345;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
for(let i=0;i<100;i++)values.push({['field'+i]:Array.from({length:30},()=>[null,true,false,-(random()%100+1)/10,'text'+random()%17,{value:random()%100}][random()%6])});
for(const value of values){const snapshot=structuredClone(value),wire=encodeCatalog(value);assert.deepEqual(value,snapshot,'Encoding must not mutate input');assert.deepEqual(decodeCatalog(JSON.parse(JSON.stringify(wire))),value);assert.deepEqual(encodeCatalog(value),wire,'Deterministic bytes');assert.equal(wire.format,'utahbills-catalog/2');assert.deepEqual(decodeCatalog(encodeCatalog(value,1)),value);}
const wire=encodeCatalog({rare:'z',values:Array(100).fill('common')});assert.equal(wire.strings[0],'common','Most-used value receives shortest existing v2 reference');
assert.deepEqual(encodeCatalog(['a','a'] ,1),{format:'utahbills-catalog/1',strings:['a'],schemas:[],root:[-1,[-2,0],[-2,0]]},'Legacy encoder bytes unchanged');
console.log('Dictionary ordering: deterministic lossless v1/v2, negatives, Unicode, prototype fields and input immutability passed.');
