import {createElement,Newspaper} from 'lucide';
import {references} from './review-news-links.js';

export function installNews(){
 const main=document.querySelector('main'), nav=document.querySelector('header nav');
 const link=document.createElement('a'),icon=createElement(Newspaper);
 icon.classList.add('phone-nav-icon');
 icon.setAttribute('aria-hidden','true');
 link.href='#news';
 link.append(icon,Object.assign(document.createElement('span'),{textContent:'News'}));
 nav.append(link);
 const footer=document.createElement('a');
 footer.href='#news';
 footer.textContent='Legislative News';
 document.querySelector('footer nav').append(footer);

 async function load(host,key){
  host.innerHTML='<p role="status">Loading news…</p>';
  try{
   const {renderNews}=await import('./review-news-page.js');
   await renderNews(host,key);
  }catch{
   host.innerHTML='<p role="alert">News is unavailable. Legislative records are unaffected.</p><button class="news-retry">Retry</button>';
   host.querySelector('button').onclick=()=>load(host,key);
  }
 }
 // Reconcile only completed route renders, including async historical details.
 function sync(){
  const hash=location.hash;
  if(hash==='#news' && main.querySelector('h1') && !main.querySelector('#review-news')){
   document.title='Legislative News · UtahBug';
   main.innerHTML='<h1>Legislative News</h1><div id="review-news"></div>';
   load(main.lastElementChild);
  }
  const bill=hash.match(/^#bill\/(?:(\d{4})\/)?([HS]B\d{4})(?:\/history)?$/);
  if(!bill)return;
  const key=(bill[1]||'2026')+'/'+bill[2];
  const article=main.querySelector('.bill-detail');
  if(!article || article.querySelector('.related-news') || !Object.values(references).some(ids=>ids.includes(key)))return;
  const section=document.createElement('details');
  section.className='major-detail related-news';
  section.innerHTML='<summary><h2>Related News</h2></summary><div></div>';
  section.ontoggle=()=>{
   if(section.open && !section.lastElementChild.childElementCount)load(section.lastElementChild,key);
  };
  article.append(section);
 }
 new MutationObserver(sync).observe(main,{childList:true});
 sync();
}
