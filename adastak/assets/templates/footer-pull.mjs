// The original 3D-style character artwork is composed as a frame atlas;
// a short scene begins only when the user reveals the hidden overscroll area.
export const pullSceneMarkup=`<div class="pull-comedy-stage">
 <svg class="pull-set" viewBox="0 0 620 166" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 153H620" stroke="var(--pull-tint)" opacity=".3" stroke-width="1"/>
  <path d="M3 14Q310 62 617 14" stroke="var(--pull-tint)" stroke-opacity=".3" fill="none"/>
  <g fill="#e1b16c" opacity=".7"><circle cx="70" cy="24" r="2"/><circle cx="145" cy="33" r="2"/><circle cx="220" cy="38" r="2"/><circle cx="310" cy="40" r="2"/><circle cx="400" cy="38" r="2"/><circle cx="475" cy="33" r="2"/><circle cx="550" cy="24" r="2"/></g>
  <path d="M402 151V69Q402 31 451 31Q500 31 500 69v82" fill="none" stroke="var(--pull-tint)" stroke-width="3" opacity=".28"/>
 </svg>
 <div class="pull-actor pull-couple"><div class="pull-sprite"></div></div>
 <div class="pull-actor pull-chaser"><div class="pull-sprite"></div></div>
 <div class="pull-actor pull-photographer"><div class="pull-sprite"></div></div>
 <span class="pull-flash" aria-hidden="true"></span>
</div>`;

export const pullHintMarkup=`<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3"/><path d="M20 2v3m-1.5-1.5h3"/></svg><span>اسحب… الحفلة ما انتهت!</span>`;

export function rubberDistance(raw,cap=166){return Math.min(cap,Math.max(0,Number(raw)||0)*.76);}
// Allocate a single finger movement between the remaining page scroll and the
// elastic reveal. The same gesture can cross the bottom boundary without lifting.
export function consumeFooterTravel(remaining,raw,delta){
 remaining=Math.max(0,remaining);raw=Math.max(0,raw);
 if(delta>0){const scroll=raw>0?0:Math.min(delta,remaining);return {scroll,raw:raw+delta-scroll};}
 const retract=Math.min(raw,-delta);
 return {scroll:delta+retract,raw:raw-retract};
}
export function installFooterPull(scene,{onReveal=()=>{},onHide=()=>{}}={}){
 if (!scene) return ()=>{};
 const root=scene.parentElement,html=document.documentElement;
 if (!root) return ()=>{};
 html.classList.add("adastak-pull-enabled");
 let lastY=null,lastX=null,raw=0,active=false,manual=false,eligible=false,releaseTimer=0,wheelTimer=0;
 const cap=()=>Math.min(166,Math.round(window.innerHeight*.29));
 const remaining=()=>{const sc=document.scrollingElement||html;return Math.max(0,sc.scrollHeight-sc.clientHeight-sc.scrollTop)};
 const atBottom=()=>remaining()<=3;
 const paint=()=>{
   if(!active)onReveal();
   root.dataset.pullState="drag";
   root.style.setProperty("--pull-distance",rubberDistance(raw,cap())+"px");
   active=true;
   clearTimeout(releaseTimer);
 };
 const release=()=>{
   clearTimeout(wheelTimer);raw=0;
   if(!active)return;
   root.dataset.pullState="release";root.style.setProperty("--pull-distance","0px");
   active=false;clearTimeout(releaseTimer);
   releaseTimer=setTimeout(()=>{if(!active){delete root.dataset.pullState;root.style.removeProperty("--pull-distance");onHide()}},450);
 };
 const touchStart=e=>{
   manual=false;eligible=false;
   if(e.touches.length!==1){lastY=null;lastX=null;release();return}
   const t=e.touches[0];lastY=t.clientY;lastX=t.clientX;raw=0;
   // Only take ownership of a vertical swipe in the last part of the document.
   // This prevents WebKit from committing the entire gesture to native scroll
   // before we can smoothly continue into the custom reveal.
   eligible=remaining()<=window.innerHeight*1.5&&!e.target?.closest?.("input,textarea,select,button,a,[contenteditable],video");
 };
 const touchMove=e=>{
   if(lastY===null||e.touches.length!==1)return;
   const t=e.touches[0],y=t.clientY,dy=lastY-y,dx=lastX-t.clientX;lastY=y;lastX=t.clientX;
   if(!manual&&eligible&&e.cancelable&&dy>Math.max(1,Math.abs(dx)*1.2))manual=true;
   if(manual&&e.cancelable){
     e.preventDefault();
     const next=consumeFooterTravel(remaining(),raw,dy);
     if(next.scroll){const sc=document.scrollingElement||html;window.scrollTo({top:sc.scrollTop+next.scroll,behavior:"instant"});}
     raw=next.raw;
     if(raw>0){paint()}else if(active){release()}
     return;
   }
   // Some iOS WebViews mark a continued touchmove non-cancelable after native
   // scrolling begins. The bottom edge is still observable, so continue the
   // visual reveal rather than requiring a second gesture.
   if(!active&&(!atBottom()||dy<=0))return;
   if(e.cancelable)e.preventDefault();
   raw=Math.max(0,raw+dy);
   if(raw===0){release();return}
   paint();
 };
 const touchEnd=()=>{lastY=null;lastX=null;manual=false;eligible=false;release();};
 const wheel=e=>{
   if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   if(!active&&(!atBottom()||e.deltaY<=0))return;
   if(e.cancelable)e.preventDefault();
   raw=Math.max(0,raw+e.deltaY*(e.deltaMode===1?16:1));
   if(raw===0){release();return}
   paint();clearTimeout(wheelTimer);wheelTimer=setTimeout(release,500);
 };
 const onScroll=()=>{if(active&&!atBottom())release()};
 document.addEventListener("touchstart",touchStart,{passive:true});
 document.addEventListener("touchmove",touchMove,{passive:false});
 document.addEventListener("touchend",touchEnd,{passive:true});
 document.addEventListener("touchcancel",touchEnd,{passive:true});
 document.addEventListener("wheel",wheel,{passive:false});
 window.addEventListener("scroll",onScroll,{passive:true});
 window.addEventListener("blur",touchEnd);
 return ()=>{onHide();clearTimeout(wheelTimer);clearTimeout(releaseTimer);html.classList.remove("adastak-pull-enabled");delete root.dataset.pullState;root.style.removeProperty("--pull-distance");document.removeEventListener("touchstart",touchStart);document.removeEventListener("touchmove",touchMove);document.removeEventListener("touchend",touchEnd);document.removeEventListener("touchcancel",touchEnd);document.removeEventListener("wheel",wheel);window.removeEventListener("scroll",onScroll);window.removeEventListener("blur",touchEnd)};
}
