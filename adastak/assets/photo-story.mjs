// The home route may be re-rendered. Always resolve the live section,
// rather than keeping references to children that a route render may replace.
let frame=0;
function elements(){
 const story=document.getElementById('photoStory'),stage=story?.querySelector('#photoStoryStage');
 if(!story||!stage)return null;
 const header=document.querySelector('header.adastak-header');
 const top=header?.getBoundingClientRect().height||64;
 const value=Math.round(top)+'px';
 if(story.style.getPropertyValue('--story-top')!==value)story.style.setProperty('--story-top',value);
 // Match the outer scroll track to the real content height on mobile.
 // A viewport-sized stage left an empty gradient tail after the preview.
 if(window.matchMedia('(max-width:760px)').matches){
   const value=stage.offsetHeight+'px';
   if(story.style.getPropertyValue('--story-content-height')!==value)story.style.setProperty('--story-content-height',value);
 }else if(story.style.getPropertyValue('--story-content-height'))story.style.removeProperty('--story-content-height');
 return {story,stage,top,travel:Math.max(0,story.offsetHeight-stage.offsetHeight)};
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const ramp=(progress,start,end)=>smooth((progress-start)/(end-start));
function show(stage,n,progress=null){
 n=Math.max(0,Math.min(2,n));
 if(stage.dataset.step!==String(n))stage.dataset.step=String(n);
 const first=progress===null?(n>=1?1:0):ramp(progress,0,.64),second=progress===null?(n>=2?1:0):ramp(progress,.36,1);
 stage.style.setProperty('--story-color-one',first.toFixed(3));stage.style.setProperty('--story-color-two',second.toFixed(3));
 stage.style.setProperty('--story-mix-one',(first*100).toFixed(2)+'%');stage.style.setProperty('--story-mix-two',(second*100).toFixed(2)+'%');
 for(const key of ['storyPanel','storyCard']){const attr=key==='storyPanel'?'data-story-panel':'data-story-card';stage.querySelectorAll('['+attr+']').forEach(p=>{const inactive=Number(p.dataset[key])!==n;if(p.hidden!==inactive)p.hidden=inactive;if(inactive){if(p.getAttribute('aria-hidden')!=='true')p.setAttribute('aria-hidden','true')}else p.removeAttribute('aria-hidden')});}
 stage.querySelectorAll('[data-story-dot]').forEach(d=>{if(Number(d.dataset.storyDot)===n){if(d.getAttribute('aria-current')!=='step')d.setAttribute('aria-current','step')}else d.removeAttribute('aria-current')});
}
function refresh(){
 frame=0;const info=elements();if(!info)return;
 const {story,stage,top,travel}=info;
 const rect=story.getBoundingClientRect(),viewport=window.innerHeight;
 // Blend the first scene from the active theme while it enters the viewport.
 const entered=clamp((viewport-rect.top)/Math.max(1,viewport-top));
 const blended=entered*entered*(3-2*entered);
 stage.style.setProperty('--story-entry',(blended*100).toFixed(2)+'%');
 // Retain the final orange scene as the sticky panel scrolls out.
 stage.dataset.entering=blended<.58?'true':'false';
 if(travel<1)return;
 const p=clamp((top-rect.top)/travel);
 show(stage,Math.min(2,Math.floor(p*3)),p);
}
function queue(){if(!frame)frame=requestAnimationFrame(refresh)}
document.addEventListener('click',event=>{
 const dot=event.target.closest?.('#photoStory [data-story-dot]');if(!dot)return;
 const info=elements();if(!info)return;
 const {story,stage,top,travel}=info,n=Number(dot.dataset.storyDot);
 show(stage,n);if(travel>0){stage.style.setProperty('--story-entry','100%');stage.dataset.entering='false';}if(travel>0)window.scrollTo({top:Math.max(0,window.scrollY+story.getBoundingClientRect().top-top+travel*[.055,.39,.73][n]),behavior:'instant'});
},true);
window.addEventListener('scroll',queue,{passive:true,capture:true});
window.addEventListener('resize',queue,{passive:true});
new MutationObserver(queue).observe(document.querySelector('[data-generated-space-root]')||document.body,{childList:true,subtree:true});
queue();
