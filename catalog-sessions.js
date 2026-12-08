import {decodeCatalog} from './catalog-transport.js';
// A loaded session is always complete. Pending/failed sessions never masquerade as empty catalogs.
export function createSessionCatalog(wire,fetchResource=fetch){
 const decoded=decodeCatalog(wire),manifest=decoded.sessionCatalog;
 if(!manifest)return {catalog:decoded,has:()=>true,ensure:async()=>decoded,sessionIDs:()=>[]};
 if(manifest.version!==1||!manifest.parts||!manifest.parts['@requests']||decoded.measures.length)throw Error('Invalid session bootstrap');
 const {sessionCatalog,...catalog}=decoded,loaded=new Set(),pending=new Map();
 const ids=Object.keys(manifest.parts);if(ids.some(id=>id!=='@requests'&&!/^20\d{2}GS$/.test(id)))throw Error('Invalid session identity');
 for(const [id,part]of Object.entries(manifest.parts)){
  if(!Number.isInteger(part.bytes)||part.bytes<0||!/^[a-f0-9]{64}$/.test(part.sha256)||part.file!=='catalog-sessions/'+(id==='@requests'?'requests':id)+'-'+part.sha256+'.json')throw Error('Invalid session descriptor');
  if(id==='@requests'){if(part.kind!=='requests'||!Array.isArray(part.keys)||part.keys.some(k=>!['requests2027','requestArchive2027','sourceObservedRequests2027','requestObservations2027'].includes(k)))throw Error('Invalid request descriptor')}
  else{if(part.kind!=='measures'||!Number.isInteger(part.count)||part.count<0||!Array.isArray(part.ranges)||part.ranges.some(r=>!Array.isArray(r)||r.length!==2||!Number.isInteger(r[0])||r[0]<0||!Number.isInteger(r[1])||r[1]<=0)||part.ranges.reduce((n,r)=>n+r[1],0)!==part.count)throw Error('Invalid measure descriptor');part.positions=part.ranges.flatMap(([start,count])=>Array.from({length:count},(_,i)=>start+i))}
 }
 const positions=ids.filter(id=>id!=='@requests').flatMap(id=>manifest.parts[id].positions);if(new Set(positions).size!==positions.length)throw Error('Duplicate record positions');

 const records=new Map();
 async function ensure(id){
  if(!manifest.parts[id]||loaded.has(id))return catalog;
  if(pending.has(id))return pending.get(id);
  const operation=(async()=>{const part=manifest.parts[id],response=await fetchResource('./data/'+part.file);if(!response.ok)throw Error('Saved session unavailable');const bytes=new Uint8Array(await response.arrayBuffer());
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');if(bytes.length!==part.bytes||hash!==part.sha256)throw Error('Saved session integrity mismatch');
   const rows=decodeCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
   if(id==='@requests'){if(!rows||Array.isArray(rows)||Object.keys(rows).length!==part.keys.length||part.keys.some(k=>!Array.isArray(rows[k])||rows[k].some(r=>!r.trackingID)||new Set(rows[k].map(r=>r.trackingID)).size!==rows[k].length))throw Error('Invalid request records');Object.assign(catalog,rows)}
   else{if(!Array.isArray(rows)||rows.length!==part.count||rows.some(r=>r.sessionID!==id)||new Set(rows.map(r=>r.billNumber)).size!==rows.length)throw Error('Invalid session records');records.set(id,rows);catalog.measures=[...records].flatMap(([key,items])=>items.map((row,i)=>({row,position:manifest.parts[key].positions[i]}))).sort((a,b)=>a.position-b.position).map(x=>x.row)}
   loaded.add(id);return catalog;

  })();pending.set(id,operation);try{return await operation}finally{pending.delete(id)}
 }
 return {catalog,has:id=>!manifest.parts[id]||loaded.has(id),ensure,sessionIDs:()=>ids,filterOptions:manifest.filterOptions,analysisRetrievedAt:manifest.analysisRetrievedAt};
}
