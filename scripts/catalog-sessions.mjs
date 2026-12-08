import {createHash} from 'node:crypto';
import {encodeCatalog} from '../catalog-transport.js';
export function splitCatalog(catalog){
 const parts={},files=new Map();
 const ids=[...new Set([...Object.keys(catalog.coverage||{}).filter(k=>/^20\d{2}$/.test(k)).map(k=>k+'GS'),...catalog.measures.map(b=>b.sessionID)])].sort();
 for(const id of ids){if(!/^20\d{2}GS$/.test(id))throw Error('Unsupported catalog session');const positions=catalog.measures.flatMap((b,i)=>b.sessionID===id?[i]:[]),rows=positions.map(i=>catalog.measures[i]),bytes=Buffer.from(JSON.stringify(encodeCatalog(rows))),sha256=createHash('sha256').update(bytes).digest('hex'),file='catalog-sessions/'+id+'-'+sha256+'.json';files.set(file,bytes);const ranges=[];for(const position of positions){const last=ranges.at(-1);if(last&&last[0]+last[1]===position)last[1]++;else ranges.push([position,1])}parts[id]={kind:'measures',file,sha256,bytes:bytes.length,count:rows.length,ranges}}
 const requestKeys=['requests2027','requestArchive2027','sourceObservedRequests2027','requestObservations2027'].filter(k=>k in catalog),requests=Object.fromEntries(requestKeys.map(k=>[k,catalog[k]])),requestBytes=Buffer.from(JSON.stringify(encodeCatalog(requests))),hash=createHash('sha256').update(requestBytes).digest('hex'),requestFile='catalog-sessions/requests-'+hash+'.json';files.set(requestFile,requestBytes);parts['@requests']={kind:'requests',file:requestFile,sha256:hash,bytes:requestBytes.length,keys:requestKeys};
 return {bootstrap:encodeCatalog({...catalog,...Object.fromEntries(requestKeys.map(k=>[k,[]])),measures:[],sessionCatalog:{version:1,parts,analysisRetrievedAt:catalog.measures[0]?.retrievedAt}}),files};
}
