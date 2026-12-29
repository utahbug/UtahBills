import {detailInfo} from './info.js';
import {readableDay,sourceDay,eventDate} from './bill-presentation.js';
import {voteExplanation,secondaryRawLinks} from './documents.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Fetch only the selected bill or legislator; never download the full session roll calls.
const cache=new Map();
const load=path=>{if(!cache.has(path))cache.set(path,fetch('./data/'+path).then(r=>{if(!r.ok)throw Error('Saved record unavailable');return r.json()}).catch(e=>{cache.delete(path);throw e}));return cache.get(path)};
const person=(v,session)=>v.legislatorId?`<a href="#legislator/${esc(v.legislatorId)}/${esc(session.slice(0,4))}">${esc(v.name)}</a>`:esc(v.name);
export function voteHeading(v){
 const committee=/committee/i.test(v.classification),chamber=/^House/.test(v.body)?'House':/^Senate/.test(v.body)?'Senate':v.body;
 return committee?chamber+' '+v.classification.toLowerCase():v.body+' — '+(v.classification==='Final passage'&&/3rd reading/i.test(v.action||'')?'Third reading':v.classification);
}
function entry(v){return `<article class="vote-record"><h3>${esc(voteHeading(v))} — ${eventDate(v.actionDate,v.session)}</h3><p class="vote-decision">${esc(v.body)} · ${esc(v.result)}${v.version?` · Version ${esc(v.version)}`:' · Version not independently established'}</p>${v.detailState==='unavailable'?'<p class="note">Detailed roll call unavailable or not reconciled with the action history. Any tally below is from the official action history; individual votes are withheld. Consult both original sources.</p>':''}<p class="vote-tally">${v.voice?'Voice vote — no individual attribution.':Object.entries(v.tally).map(([k,n])=>`${esc(k)}: ${n}`).join(' · ')}</p>${v.individuals.length?`<details class="roll-call"><summary>Individual recorded votes (${v.individuals.length})</summary><label>Find a legislator<input type="search" class="voter-search" placeholder="Name or part of name"></label><p class="voter-count" role="status">${v.individuals.length} recorded entries</p><table class="vote-table"><caption class="sr-only">${esc(voteHeading(v))}</caption><thead><tr><th scope="col">Legislator</th><th scope="col">Recorded vote</th></tr></thead><tbody>${v.individuals.map(p=>`<tr data-voter="${esc(p.name.toLowerCase())}"><td>${person(p,v.session)}</td><td>${esc(p.vote)}</td></tr>`).join('')}</tbody></table></details>`:v.voice?'':'<p>Individual records are unavailable in this imported record; only the official action-history tally is shown when supplied.</p>'}<p><a href="${esc(v.source.url)}">Official vote record</a>${v.detailState==='unavailable'?` · <a href="${esc(v.actionSource.url)}">Action-history source (JSON)</a>`:''}</p><details class="vote-source"><summary>Source details</summary><p>Original technical motion: ${esc(v.motion)}</p><p>Official action: ${esc(v.action)}. Action-history time: ${esc(v.actionDate)}. ${esc(v.sourceTimeKind)}: ${esc(v.sourceTime||'Unavailable')}. Source time zones are unspecified; these timestamps are not interchangeable.</p><p>${v.source.retrievedAt?`Retrieved ${esc(v.source.retrievedAt)}. <a href="./${esc(v.source.path)}">Preserved official record</a>.`:'Detailed source unavailable; action-history metadata retained.'} Names link only when chamber, surname and given-name initial uniquely match the historical roster, with district also checked when supplied. Unresolved names remain unlinked.</p></details></article>`}
// Overview is a projection of verified decisions, never a substitute for source evidence.
export function votingOverview(b,records){
 const votes=records.filter(v=>v.bill===b.billNumber&&v.session===b.sessionID&&v.detailState==='verified');
 const latest=rows=>rows.filter(v=>sourceDay(v.actionDate)).sort((a,c)=>a.actionDate.localeCompare(c.actionDate)).at(-1);
 const rows=[],committees=[...new Set(votes.filter(v=>['Committee recommendation','Committee substitute recommendation'].includes(v.classification)).map(v=>v.body))];
 const decision=(v,body)=>{const passed=/^passed$/i.test(v.result),failed=/^(failed|defeated)$/i.test(v.result);return {body,decision:v.classification==='Committee recommendation'?(passed?'Recommended passage':failed?'Recommendation failed':'Decision: '+v.result):v.classification==='Committee substitute recommendation'?(passed?'Recommended a substitute':'Substitute recommendation: '+v.result):v.classification==='Concurrence'?(passed?'Concurred with amendments':'Concurrence: '+v.result):/passed 3rd reading/i.test(v.action)&&passed?'Passed third reading':failed?'Recorded final-passage vote failed':'Final-passage decision: '+v.result,v}};
 for(const body of committees){const v=latest(votes.filter(v=>v.body===body&&['Committee recommendation','Committee substitute recommendation'].includes(v.classification)));if(v)rows.push(decision(v,/^House/.test(body)?'House committee':/^Senate/.test(body)?'Senate committee':body))}
 for(const body of ['House','Senate']){const v=latest(votes.filter(v=>v.body===body&&v.classification==='Final passage'));if(v)rows.push(decision(v,body));else{const actions=b.actionHistoryList||[],prefix=body[0],referred=actions.some(a=>a.actionCode===prefix+'READ1'&&/committee/i.test(a.owner||'')),filed=actions.some(a=>/FILED$/.test(a.actionCode||'')&&/file for bills not passed/i.test(a.owner||''));rows.push({body,decision:'No final-passage vote recorded',note:(referred?'Referred to a '+body+' committee; ':'')+(filed?'the bill did not complete passage. ':'')+'No qualifying verified roll call in saved coverage.'})}}
 for(const body of ['House','Senate']){const v=latest(votes.filter(v=>v.body===body&&v.classification==='Concurrence'));if(v)rows.push(decision(v,body))}
 return rows;
}
function overviewHTML(b,votes){return `<ul class="vote-overview-list">${votingOverview(b,votes).map(row=>{
 const support=row.v?(row.v.voice?'Voice vote — no individual tally.':Object.entries(row.v.tally).map(([k,n])=>`${esc(k)} ${n}`).join(' · ')||'Tally unavailable.'):(row.note.match(/^Referred to a (?:House|Senate) committee/)?.[0]||'No qualifying verified roll call in saved coverage.');
 return `<li class="vote-overview-row"><span class="vote-overview-description">${esc(row.body)} — ${esc(row.decision)}</span><span class="vote-overview-support">${support}</span></li>`
}).join('')}</ul>`}
export async function attachVotes(main,b){
 const heading=main.querySelector('#detailed-votes')?'':'<h2>Votes</h2>';const host=document.createElement('section');host.className='panel votes-section';if(!heading)host.setAttribute('aria-label','Detailed voting records');host.innerHTML=heading+'<p>Loading saved vote records…</p>';const target=main.querySelector('.vote-slot');if(target)target.append(host);else (main.querySelector('.details-grid > div')||main).append(host);
 try{const data=await load('archive-votes/'+(b.sessionID||'2026GS')+'/'+b.billNumber+'.json');if(!host.isConnected)return;const votes=data.records.filter(v=>v.bill===b.billNumber&&v.session===(b.sessionID||'2026GS')),final=votes.filter(v=>v.detailState==='verified'&&['Final passage','Committee recommendation','Committee substitute recommendation','Concurrence'].includes(v.classification));host.innerHTML=`${heading}${data.coverage.missing?`<p class="note">${data.coverage.missing} detailed vote records unavailable.</p>`:""}${final.length?`${final.map(entry).join('')}`:'<p>No verified final-passage roll call is imported for this measure.</p>'}${votes.length?`<details class="all-votes"><summary>All recorded votes · ${votes.length} recorded decisions, chronological</summary>${votes.map(entry).join('')}</details>`:'<p>Votes may still have occurred. Check the official action history.</p>'}`;
 const overview=main.querySelector('.vote-overview-content');if(overview){overview.innerHTML=overviewHTML(b,votes);host.insertAdjacentHTML('afterbegin','<p class="compact-source">Saved verified decisions; coverage may be incomplete. Passage alone is not enactment.</p>'+votingOverview(b,votes).filter(row=>!row.v).map(row=>`<p class="compact-source">${esc(row.body)}: ${esc(row.note)}</p>`).join(''))}
 const help=detailInfo('voting records',`<small>Official action-history references · ${data.coverage.verified} of ${data.coverage.expected} detailed records verified${data.coverage.missing?` · ${data.coverage.missing} unavailable`:""}. Not proof that every vote is recorded.</small><p>Committee and full-chamber votes are separate decisions.</p>${voteExplanation(true)}`);
 const section=host.closest('#detailed-votes');
 if(section)section.querySelector('summary').insertAdjacentHTML('afterend',help);
 else host.insertAdjacentHTML('beforeend',voteExplanation());
 secondaryRawLinks(host);
 host.querySelectorAll('.voter-search').forEach(input=>input.oninput=()=>{const box=input.closest('.roll-call'),q=input.value.trim().toLowerCase();let count=0;box.querySelectorAll('[data-voter]').forEach(row=>{row.hidden=!row.dataset.voter.includes(q);if(!row.hidden)count++});box.querySelector('.voter-count').textContent=`${count} matching recorded entries`});
 }catch{if(host.isConnected){host.innerHTML=heading+'<p>Saved roll calls unavailable. Use the official bill record below.</p>';const overview=main.querySelector('.vote-overview-content');if(overview)overview.innerHTML='<p>Saved voting evidence could not be loaded. No outcome is inferred. Consult the official bill record and retry.</p>'}}
}
export async function attachVotingHistory(main,id,catalog){
 const host=document.createElement('section');
 host.className='panel voting-history';
 host.innerHTML='<h2>Recorded voting history</h2>';
 main.append(host);
 const path='voting-history/'+encodeURIComponent(id);
 const full=()=>load(path+'.json');
 try{
  let data;
  try{
   data=await load(path+'.first.json');
   if(!Array.isArray(data.records)||!Number.isSafeInteger(data.total)||data.total<0||data.records.length!==Math.min(25,data.total))throw Error('Invalid voting history page');
  }catch{data=await full()}
  if(!host.isConnected)return;
  let shown=25,q='',generation=0;
  host.innerHTML='<h2>Recorded voting history</h2><p>2026 General Session · imported official action-history references. This is not this legislator’s complete voting history; missing records and unresolved identities may remain. Voice votes have no individual attribution.</p><label>Filter voting history<input class="history-search voter-search" type="search" placeholder="Bill number, title or question"></label><div class="history-results"></div>';
  const box=host.querySelector('.history-results');
  const draw=async(focusMore=false)=>{
   const ticket=++generation;
   if((q||shown>25)&&data.total>data.records.length){
    box.setAttribute('aria-busy','true');
    try{
     const complete=await full();
     if(ticket!==generation||!host.isConnected)return;
     if(!Array.isArray(complete.records)||complete.scope!==data.scope||complete.records.length!==data.total||
       JSON.stringify(complete.records.slice(0,25))!==JSON.stringify(data.records))throw Error('Voting history changed');
     data=complete;
    }catch{
     if(ticket!==generation||!host.isConnected)return;
     cache.delete(path+'.json');
     box.innerHTML='<p role="alert">Full voting history unavailable. <button type="button">Retry</button></p>';
     box.querySelector('button').onclick=()=>draw(focusMore);
     return;
    }finally{if(ticket===generation)box.removeAttribute('aria-busy')}
   }
   box.removeAttribute('aria-busy');
   const rows=data.records.filter(v=>!q||[v.bill,v.title,v.motion].join(' ').toLowerCase().includes(q));
   const total=data.total??rows.length;
   box.innerHTML=`<p role="status">${Math.min(shown,total)} of ${total} matching verified individual entries</p>${rows.slice(0,shown).map(v=>`<article class="vote"><h3><a href="#bill/${v.session==='2026GS'?'':v.session.slice(0,4)+'/'}${v.bill}">${esc(v.bill)} · ${esc(v.title)}</a></h3><p>${esc(v.actionDate.slice(0,10))} · ${esc(v.body)}<br>${esc(v.motion)}<br><strong>Recorded vote: ${esc(v.vote)}</strong> · <a href="${esc(v.sourceUrl)}">Official record</a></p></article>`).join('')||'<p>No individual votes matched this legislator in the imported records.</p>'}${shown<total?'<button class="more-votes">Show 25 more votes</button>':''}`;
   const more=host.querySelector('.more-votes');
   if(more)more.onclick=()=>{if(!box.hasAttribute('aria-busy')){shown+=25;draw(true)}};
   if(focusMore)box.querySelectorAll('.vote')[shown-25]?.querySelector('a').focus();
  };
  host.querySelector('.history-search').oninput=e=>{q=e.target.value.trim().toLowerCase();shown=25;draw()};
  await draw();
 }catch{host.innerHTML+='<p>Saved voting history unavailable.</p>'}
}
