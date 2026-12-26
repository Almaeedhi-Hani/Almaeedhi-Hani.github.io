// Only the two owner-approved scenes ever reach the public footer.
// The independent Scene Lab remains available for the remaining prototypes.
import {featureSceneMarkup} from "./footer-feature.mjs?v=113";
import {weddingScenes} from "../scenes/wedding-scenes.mjs?v=118";
import {loadAssets,renderScene,resizeCanvas,sceneDuration} from "../scenes/scene-engine.mjs?v=129";
import {installFooterPull} from "./footer-pull.mjs?v=119";

export const approvedFooterSceneMarkup=featureSceneMarkup+
 '<canvas class="footer-wedding-canvas" width="620" height="240" aria-hidden="true"></canvas>';
export const APPROVED_SCENES=Object.freeze(["feature","wedding"]);
const STORAGE_KEY="adastak.approvedFooterScene.next";
export function chooseApprovedScene(storage,ready=true){
 let wanted="wedding";
 try{const saved=storage?.getItem(STORAGE_KEY);if(APPROVED_SCENES.includes(saved))wanted=saved;}catch{}
 const selected=wanted==="wedding"&&!ready?"feature":wanted;
 try{storage?.setItem(STORAGE_KEY,selected==="wedding"?"feature":"wedding");}catch{}
 return selected;
}
export function installApprovedFooterScenes(element){
 if(!element)return()=>{};
 let canvas=element.querySelector(".footer-wedding-canvas");
 const refreshCanvas=()=>{const current=element.querySelector(".footer-wedding-canvas");if(current!==canvas){canvas=current;if(canvas)dpr=resizeCanvas(canvas);}return canvas;};
 const wedding=weddingScenes.find(s=>s.id==="wrong-wedding-room");
 let disposed=false,images=null,dpr=1,raf=0,start=null,selected=null;
 element.dataset.approvedScene="feature";
 // Preload only the four independent wedding assets, not all prototypes.
 if(canvas&&wedding)loadAssets(["blue","blueRun","fall","women"]).then(result=>{if(!disposed)images=result;}).catch(()=>{});
 const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;start=null;};
 const draw=ts=>{
  if(disposed||!refreshCanvas()||!images||!wedding)return;
  if(start===null)start=ts;
  const elapsed=((ts-start)/1000)%sceneDuration(wedding);
  renderScene(canvas,images,wedding,elapsed,document.documentElement.dataset.theme==="dark",dpr,{transparentBackdrop:true});
  raf=requestAnimationFrame(draw);
 };
 const onReveal=()=>{
  // Choose once for each actual visit (never on a React redraw or during a scene).
  if(!selected){let storage;try{storage=window.localStorage}catch{}selected=chooseApprovedScene(storage,!!images);}
  element.dataset.approvedScene=selected;
  if(selected==="wedding"&&images&&refreshCanvas()){
   stop();dpr=resizeCanvas(canvas);
   renderScene(canvas,images,wedding,0,document.documentElement.dataset.theme==="dark",dpr,{transparentBackdrop:true});
   if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)raf=requestAnimationFrame(draw);
  }
 };
 const cleanup=installFooterPull(element,{onReveal,onHide:stop});
 return()=>{disposed=true;stop();cleanup();};
}
