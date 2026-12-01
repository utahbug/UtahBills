export const unknown={state:'unverified',label:'Text not verified',detail:'Availability could not be established from this accepted snapshot. Official links alone do not verify accessibility.'};
const hash=/^[a-f0-9]{64}$/;
export function officialSource(s){try{const u=new URL(s?.url);return safeAsset(s)&&u.protocol==='https:'&&['le.utah.gov','www.le.utah.gov'].includes(u.hostname)&&!u.username&&!u.password&&Number.isFinite(Date.parse(s.retrievedAt))}catch{return false}}
export function safeAsset(a){return !!(a&&typeof a.path==='string'&&/^data\/[A-Za-z0-9_./-]+\.(json|xml)$/.test(a.path)&&!a.path.split('/').some(p=>p==='..'||p==='.')&&hash.test(a.sha256||''))}
export function recordKey(href){const m=href?.match(/^#bill\/(?:(2026|2027)\/)?([HS](?:B|JR|CR|R)\d{3,4})$/);if(m)return `bill/${m[1]||'2026'}/${m[2]}`;return /^#request\/[A-Z0-9]+$/.test(href||'')?href.slice(1):null}
export async function classify(index,key,accessible){
 const r=index?.records?.[key];if(!r||index.schemaVersion!==1)return unknown;
 if(r.kind==='request'){
  if(!key?.startsWith('request/'))return unknown;
  if(r.unresolvedAssociation)return unknown;
  if(r.introducedKey){if(!/^bill\/2027\/[HS](?:B|JR|CR|R)\d{3,4}$/.test(r.introducedKey)||index.records[r.introducedKey]?.kind!=='measure')return unknown;return classify(index,r.introducedKey,accessible)}
  return {state:'request',label:'Request details only',detail:'No verified introduced-bill text association in this saved snapshot. A draft may exist elsewhere or remain unpublished.'};
 }
 if(r.kind!=='measure'||!/^bill\/(2026|2027)\/[HS](?:B|JR|CR|R)\d{3,4}$/.test(key||''))return unknown;
 for(const t of [...(Array.isArray(r.text)?r.text.filter(t=>t&&typeof t==='object'):[])].sort((a,b)=>Number(b.mode==='reader')-Number(a.mode==='reader'))){
  let official=false;try{const u=new URL(t.source?.url);official=u.protocol==='https:'&&['le.utah.gov','www.le.utah.gov'].includes(u.hostname)&&!u.username&&!u.password}catch{}
  if(!official||!officialSource(t.source)||!new RegExp('^'+key.split('/')[2]+'(S[0-9]+)?$').test(t.version||'')||!['reader','xml'].includes(t.mode)||!['Introduced','PubSub','Amended','Enrolled'].includes(t.fileType)||!safeAsset(t.source)||!safeAsset(t.access)||!Number.isFinite(Date.parse(t.source.retrievedAt)))continue;
  if(await accessible(t.source)&&await accessible(t.access))return {state:'text',label:'Bill text available',mode:t.mode,detail:`${t.mode==='reader'?'Formatted official text readable in UtahBills':'Preserved official XML; formatted full-text reader unavailable'}. Verified saved ${t.version} ${t.fileType} document retrieved ${t.source.retrievedAt.slice(0,10)}; not a live-link or latest-version claim.${t.retained?' Earlier verified copy retained after a later unsuccessful acquisition.':''}`};
 }
 if(r.summary===true&&officialSource(r.summarySource)&&(!r.summaryAccess||safeAsset(r.summaryAccess)&&await accessible(r.summaryAccess)))return {state:'summary',label:'Summary available',detail:'Substantive official description or highlighted provisions in the saved metadata; not an AI-assisted explanation. Full-text accessibility is not established. Official document links may still exist.'};
 return unknown;
}