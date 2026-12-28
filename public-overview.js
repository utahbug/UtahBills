import {escapeText as esc,highlightedProvisions} from './bill-presentation.js';
import {detailInfo} from './info.js';

const fold=(name,body)=>`<details class="major-detail bill-evidence"><summary><h2>${name}</h2></summary>${body}</details>`;
const action={amend:'Amend',enact:'Add',renumamend:'Renumber and amend',repeal:'Repeal',repreenact:'Repeal and reenact'};
const kind={code:'Utah Code',rule:'rules',const:'Utah Constitution'};
const dateLabels={effdate:'Proposed effective date',retro:'Retroactive provision',contingent:'Conditional effective date',repdate:'Repeal date',guidelines:'Guideline start date'};

function timing(entries){
 return (entries||[]).map(({label,text})=>{
  const date=text.match(/^This (?:bill|resolution) takes effect on ([A-Z][a-z]+ \d{1,2}, \d{4})\.$/);
  if(date)return `<p><strong>Proposed effective date</strong> · ${esc(date[1])}</p>`;
  const title=dateLabels[label]||'Timing provision';
  return text.length>140?`<details><summary>${title} · Read full conditions</summary><p>${esc(text)}</p></details>`:
   `<p><strong>${title}</strong> · ${esc(text)}</p>`;
 }).join('');
}

function explanation(c){
 const e=c.explanation;
 const comparison=e.comparison?`<dl class="bill-delta">${e.comparison.map((v,i)=>`<div><dt>${i?'As proposed':'Before'}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:'';
 const info=`<p>Independent explanation of the introduced text. This proposal may change. The comparison uses wording in this version of the bill.</p>${e.technical?'<p>'+esc(e.technical)+'</p>':''}<p>${esc(e.sourceSection)} · <a href="${esc(c.url)}">Official XML</a></p><p>Text retrieved ${esc(c.retrievedAt.slice(0,10))}${c.confirmedAt?' · Rechecked '+esc(c.confirmedAt.slice(0,10)):''}</p><p class="source-hash">SHA-256: ${esc(c.sha256)}</p>`;
 return `<section class="description-block resident-guide"><h2>What this ${c.id.includes('R')?'resolution':'bill'} would change</h2>${detailInfo('this explanation',info)}
 <small>Independent explanation · ${esc(e.version)} as introduced</small>
 <p>${esc(e.paragraphs[0])}</p>${comparison}${e.paragraphs.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}</section>`;
}

function facts(c){
 const note=c.fiscal;
 const fiscal=note?`<p><a href="${esc(note.url)}">Official fiscal note</a> · ${note.verified?'Record matched':'Verification pending'}</p>`:'';
 const amounts=c.appropriation?`<p>${esc(c.appropriation)}</p>`:'';
 const money=(amounts||note)?fold('Funding and fiscal information',detailInfo('fiscal information','<p>An appropriation authorizes spending. A fiscal note estimates effects on revenue or costs. No appropriation does not mean no cost.</p>')+
   amounts+(note?.estimate?`<p>${esc(note.estimate)}</p>`:'')+fiscal+
   (!note?'<p>No fiscal note is linked in this snapshot.</p>':'')):'';
 const committees=c.recommendations?.length?c.recommendations.map(r=>`<p>${esc(r.note)}</p><p>Committee vote · ${esc(r.vote||'Tally not supplied')}</p>`).join(''):
  (c.committee||[]).map(r=>`<p>${esc(r.name)}</p>`).join('');
 const changes=Object.entries(c.changes||{}).map(([key,ids])=>{
  const [op,type]=key.split(' ');
  return `<p><strong>${esc(action[op]||op)} · ${esc(kind[type]||type)}</strong><br>${esc(ids.join(', '))}</p>`;
 }).join('');
 return money+(committees?fold('Committee recommendation',committees+'<small>A recommendation is separate from a floor vote.</small>'):'')+
  (changes?fold('Proposed section changes',changes):'');
}

function preview(raw){
 const bullets=raw.split(/(?=<hr><ltbullet>)/);
 const first=bullets[1]?.includes('defines terms')?3:2;
 if(raw.length<=560||bullets.length<=first+1)return highlightedProvisions(raw,{inline:true});
 return highlightedProvisions(bullets.slice(0,first+1).join(''),{inline:true})+
  '<details><summary>More official highlights</summary>'+highlightedProvisions(bullets.slice(first+1).join(''),{inline:true})+'</details>';
}

export function publicOverview(b,detail){
 const c=detail.publicContent;
 if(!c||c.session!=='2027GS'||b.sessionID!==c.session||b.billNumber!==c.id||b.trackingID!==c.trackingID)return null;
 const source=detail.versionTransparency?.groups;
 const exact=c.state==='verified'&&source?.length===1&&source[0].version===c.version&&
  source[0].fileType==='Introduced'&&source[0].text?.source.sha256===c.sha256;
 const revised=c.state==='revision'||(c.state==='verified'&&!exact);
 const account=exact&&c.explanation?.sha256===c.sha256&&c.explanation.version===c.version;
 const highlights=c.highlights?highlightedProvisions(c.highlights,{inline:true}):'';
 const description=esc(b.generalProvisions||'No description supplied in this snapshot.');
 const official=fold('Official general description',`<p>${description}</p>`);
 const fallback=`<section class="description-block"><h2>Official general description</h2><p>${description}</p></section>`;
 const headline=account?explanation(c):highlights&&!revised?
  `<section class="official-highlights"><h2>Official highlighted provisions</h2>${preview(c.highlights)}</section>`:fallback;
 const status=exact?`<p class="evidence-line">Verified official text · <a href="${esc(c.pdf||c.url)}">Introduced ${esc(c.version)} (${c.pdf?"PDF":"XML"})</a></p>`:
  `<p class="note">${revised?'Record updated. Check official versions while the changes are reviewed.':'Text verification pending. Check the official record for updates.'}</p>`;
 return {lead:headline+(exact?timing(c.timing):'')+status,
  more:((account||highlights&&!revised)?official:'')+
   ((account||revised)&&highlights?fold('Official highlighted provisions',highlights):'')+
   (!revised?facts(c):'')};
}
