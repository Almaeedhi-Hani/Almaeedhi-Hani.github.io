// A local, illustrative conversation. No messages are sent or received externally.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=null,observer=null,timers=[];
function clear(){for(const t of timers)clearTimeout(t);timers=[]}
function later(fn,ms){const id=setTimeout(fn,ms);timers.push(id)}
function cycle(){
 clear();const box=current;if(!box||!box.isConnected||document.hidden)return;
 const bullets=[...box.querySelectorAll('[data-chat-message]')];
 if(reduced.matches||document.body.classList.contains("site-editor-mode")){bullets.forEach(b=>b.hidden=false);return}
 bullets.forEach(b=>b.hidden=true);box.scrollTop=0;
 const delays=[120,1600,3100,4900,7200,9000,11600];
 bullets.forEach((b,i)=>later(()=>{
  if(box!==current||!box.isConnected)return;
  b.hidden=false;box.scrollTo({top:box.scrollHeight,behavior:'smooth'});
 },delays[i]??(i+1)*1500));
 later(cycle,16000);
}
function mount(){
 const box=document.getElementById('openingChatBody');if(box===current)return;
 clear();observer?.disconnect();current=box;if(!box)return;
 if(reduced.matches||document.body.classList.contains("site-editor-mode")){box.querySelectorAll("[data-chat-message]").forEach(b=>b.hidden=false);return;}
 if('IntersectionObserver' in window){observer=new IntersectionObserver(items=>{
  if(items.some(it=>it.isIntersecting&&it.intersectionRatio>.12)){if(!timers.length)cycle()}else clear()
 },{threshold:[0,.15]});observer.observe(box)}else cycle()
}
new MutationObserver(mount).observe(document.querySelector('[data-generated-space-root]')||document.body,{subtree:true,childList:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else if(current&&current.getBoundingClientRect().bottom>0&&current.getBoundingClientRect().top<innerHeight)cycle()});
reduced.addEventListener?.('change',()=>cycle());mount();
