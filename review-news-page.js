import {newsItems,outlets} from './review-news-model.js';
import {references} from './review-news-links.js';

const proposals={
 'utah-changes':'Environmental assessments for data centers',
 'dispatch-municipality-20261120':'Repeal of preliminary municipality provisions',
 'ksl-digital-plates-51647172':'Digital license plates',
 'dispatch-data-centers-20261118':'Data center development limits',
 'dispatch-nuclear-20261119':'Nuclear waste storage'
};
const el=(name,text)=>Object.assign(document.createElement(name),{textContent:text});
export async function renderNews(host,key){
 if(!document.querySelector('link[href="./review-news.css"]')){
  document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'./review-news.css'}));
 }
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch('./review-news.json',{credentials:'omit',signal:controller.signal});
  if(!response.ok)throw Error('News unavailable');
  const snapshot=await response.json(),items=newsItems(snapshot);
  // Reject mixed cached revisions before displaying any bill references.
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(snapshot)));
  if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!==NEWS_REVISION)throw Error('Unreviewed snapshot');
  const list=el('ul','');
  list.className='news-list';
  for(const item of items){
   const ids=references[item.id]||[];
   if(key&&!ids.includes(key))continue;
   const row=el('li',''),meta=el('div',''),label=outlets[item.outlet].name;
   const time=el('time',new Date(item.publishedDate+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',day:'numeric',timeZone:'UTC'}));
   time.dateTime=item.publishedDate;
   meta.append(time,' · '+label+(item.author===label?'':' · '+item.author));
   const article=el('a',item.headline);
   article.href=item.url;
   article.rel='noopener noreferrer';
   row.append(meta,article);
   if(!key && proposals[item.id])row.append(el('p','Reported proposal · '+proposals[item.id]+' · No confirmed bill link'));
   if(!key && ['renters','campus'].includes(item.id))row.append(el('p','2027 match under review'));
   if(ids.length){
    const matches=el('div',key?'Verified reference to this 2026 measure':'Verified references · 2026 ');
    if(!key)for(const id of ids){
     const a=el('a',id.slice(5).replace(/^([HS]B)0*/,'$1 '));
     a.href='#bill/'+id;
     matches.append(a,' ');
    }
    row.append(matches);
   }
   list.append(row);
  }
  if(key&&!list.children.length)throw Error('Reference missing');
  host.replaceChildren();
  if(!key)host.append(el('p','Selected coverage through '+items[0].publishedDate+'. Daily updates are not enabled. A verified reference confirms the bill identity only. See the official record for status.'));
  host.append(list);
 }finally{clearTimeout(timer)}
}
