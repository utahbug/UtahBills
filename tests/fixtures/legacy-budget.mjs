import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
// Optional complete downloads: separate finite envelopes, NOT initial-route limits.
// Approximately twice the representative four-history maxima, rounded upward.
export const LEGACY_LIMITS=Object.freeze({plain:{raw:20000000,gzip:2000000},v1:{raw:6000000,gzip:1000000},v2:{raw:4000000,gzip:1000000}});
export function assertLegacyBudget(format,size){
 const limit=LEGACY_LIMITS[format];assert.ok(limit,'Known legacy format');
 for(const key of ['raw','gzip'])assert.ok(Number.isFinite(size[key])&&size[key]>=0&&size[key]<limit[key],`Legacy ${format} ${key} envelope: ${size[key]} / ${limit[key]}; explicit capacity review required`);
 return {raw:size.raw/limit.raw,gzip:size.gzip/limit.gzip};
}
export function legacyMeasurement(format,body){
 const size={raw:body.length,gzip:gzipSync(body).length},utilization=assertLegacyBudget(format,size),warning=Object.values(utilization).some(v=>v>=0.8);
 if(warning)console.warn(`Legacy ${format} capacity review warning: ${JSON.stringify({size,utilization})}`);
 return {format,...size,sha256:createHash('sha256').update(body).digest('hex'),limits:LEGACY_LIMITS[format],utilization,warning};
}
