() => {
 const Native=window.ResizeObserver,trace=[];let sequence=0;
 const state=e=>({tag:e.tagName,id:e.id,class:e.className,rect:e.getBoundingClientRect().toJSON(),style:e.getAttribute('style'),stickyHeight:document.documentElement.style.getPropertyValue('--sticky-height'),scrollY,zoom:document.documentElement.style.zoom});
 window.ResizeObserver=class extends Native{constructor(callback){const id=++sequence,source=String(callback),stack=new Error().stack;super((entries,observer)=>{const before=entries.map(e=>state(e.target));const result=callback(entries,observer);trace.push({id,source,stack,before,after:entries.map(e=>state(e.target)),time:performance.now()});if(trace.length>30)trace.shift();return result})}};
 window.addEventListener('error',e=>{if(e.message.includes('ResizeObserver'))console.log('OBSERVER_EVIDENCE '+JSON.stringify({message:e.message,url:location.hash,trace}))});
}