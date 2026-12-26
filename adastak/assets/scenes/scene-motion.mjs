// Original footer motion: linear travel and four discrete poses every .48 s.
// Travel finishes before the reaction hold. No artificial rocking or limping.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const lerp=(a,b,t)=>a+(b-a)*t;
export function valueAt(value,t){return Array.isArray(value)?lerp(value[0],value[1],clamp(t,0,1)):value;}
export function actorMotion(a,t,duration,width=620){
 const x=a.x??50,move=Array.isArray(x)&&x[0]!==x[1],frames=Array.isArray(a.frame)?a.frame:[a.frame??0];
 const isRun=move&&a.motion==='run'&&frames.length>1;
 if(isRun){
  const distance=Math.abs(x[1]-x[0])*width/100;
  const speed=225*(a.size??1);
  const travel=Math.min(Math.max(.16,duration-.30),Math.max(.26,distance/speed));
  const start=Math.min(.12,Math.max(0,duration-travel-.12));
  const active=t>=start&&t<start+travel;
  const progress=clamp((t-start)/travel,0,1);
  const idle=a.idleFrame??(a.asset==='blue'?0:a.asset==='photo'?(frames[0]<4?11:0):frames[0]);
  // Keep character actually traveling when feet cycle; finish in a planted pose.
  const frame=active?frames[Math.floor((t-start)/.12)%frames.length]:idle;
  return {x:valueAt(x,progress),frame,active,asset:!active&&a.asset==="photo"&&frames[0]>=4?"delivery":a.asset,flip:x[1]<x[0],y:valueAt(a.y??0,progress),rotation:valueAt(a.rotation??0,progress)};
 }
 if(a.poses?.length){
  let frame=a.poses[0][1];for(const [at,f] of a.poses)if(t>=at)frame=f;
  return {x:valueAt(x,clamp(t/(a.travelTime??duration),0,1)),frame,active:false,flip:!!a.flip,y:valueAt(a.y??0,clamp(t/(a.travelTime??duration),0,1)),rotation:0};
 }
 const progress=clamp(t/duration,0,1);
 // Held poses remain still. Any intentional reposition uses a short linear shift.
 const slide=move?clamp(t/Math.min(duration,Math.max(.35,Math.abs(x[1]-x[0])*width/100/180)),0,1):progress;
 return{x:valueAt(x,slide),frame:frames[0],active:false,flip:!!a.flip,y:valueAt(a.y??0,progress),rotation:valueAt(a.rotation??0,progress)};
}
export function propFlight(prop,t){
 const start=prop.start??.12,flight=prop.flight??.42;
 if(t<start)return{visible:false};
 const p=clamp((t-start)/flight,0,1);
 return{visible:true,x:valueAt(prop.x??50,p),y:valueAt(prop.y??64,p),lift:Math.sin(Math.PI*p)*(prop.arc??25),rotation:(prop.spin??0)*p,landed:p>=1};
}
