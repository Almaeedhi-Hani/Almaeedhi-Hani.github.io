// Isolated deterministic sprite stage. The same scene data can later be mounted
// in the hidden footer without touching the page's scrolling or event system.
import {actorMotion,propFlight} from "./scene-motion.mjs?v=116";
export const W=620,H=240;
export const assets={
 blue:"/adastak/assets/templates/art/blue-comedy-atlas.webp?v=114",
 blueRun:"/adastak/assets/templates/art/blue-run-atlas.webp?v=116",
 fall:"/adastak/assets/templates/art/blue-fall-atlas.webp?v=117",
 photo:"/adastak/assets/templates/art/event-comedy-atlas.webp?v=109",
 delivery:"/adastak/assets/templates/art/event-delivery-atlas.webp?v=113",
 women:"/adastak/assets/templates/art/women-comedy-atlas.webp?v=115"
};
export async function loadAssets(keys=Object.keys(assets)){
 const entries=await Promise.all(Object.entries(assets).filter(([key])=>keys.includes(key)).map(async ([key,src])=>{
   const img=new Image();img.src=src;await img.decode();return[key,img];
 }));
 return Object.fromEntries(entries);
}
export const sceneDuration=s=>s.beats.reduce((a,b)=>a+b.duration,0);
export function locateBeat(scene,time){let offset=0;for(let i=0;i<scene.beats.length;i++){const b=scene.beats[i],end=offset+b.duration;if(time<end||i===scene.beats.length-1)return{beat:b,index:i,local:Math.min(b.duration,Math.max(0,time-offset)),progress:Math.min(1,Math.max(0,(time-offset)/b.duration)),offset};offset=end;}return null;}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const smooth=t=>t*t*(3-2*t);
const pathValue=(x,t)=>Array.isArray(x)?x[0]+(x[1]-x[0])*smooth(t):x;
const rr=(ctx,x,y,w,h,r)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else{ctx.rect(x,y,w,h)}};
const font=(ctx,s,w=600)=>{ctx.font=w+" "+s+"px 'IBM Plex Sans Arabic',system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.direction="rtl"};
function txt(ctx,text,x,y,s,ink,w=600){font(ctx,s,w);ctx.fillStyle=ink;ctx.fillText(String(text),x,y);}
function line(ctx,color,width,x1,y1,x2,y2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
export function resizeCanvas(canvas){const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);return dpr;}
function paintBackdrop(ctx,dark,transparent=false){
 if(!transparent){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?"#343039":"#f7f2ea");g.addColorStop(1,dark?"#232229":"#e8e0d6");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 ctx.strokeStyle=transparent?(dark?"#ffffff24":"#0000001c"):(dark?"#82756a55":"#b6aa9557");ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(0,38);ctx.quadraticCurveTo(W/2,79,W,38);ctx.stroke();
 for(let i=0;i<9;i++){let x=44+i*66,y=40+25*Math.sin(Math.PI*x/W);ctx.beginPath();ctx.fillStyle=dark?"#ddba73":"#c5a66b";ctx.arc(x,y,2.3,0,7);ctx.fill();}
 const floor=ctx.createLinearGradient(0,211,0,H);floor.addColorStop(0,transparent?(dark?"#ffffff0c":"#0000000b"):(dark?"#8b7a5b30":"#b2a18c36"));floor.addColorStop(1,"#00000000");ctx.fillStyle=floor;ctx.fillRect(0,211,W,29);line(ctx,transparent?(dark?"#ffffff20":"#00000020"):(dark?"#80786c55":"#c2b6a2"),1,0,211,W,211);
}
function drawSprite(ctx,images,a,t,duration){
 const pose=actorMotion(a,t,duration,W),frame=clamp(Math.round(pose.frame),0,11);
 const img=images[a.asset==="blue"&&pose.active&&images.blueRun?"blueRun":(pose.asset??a.asset)];if(!img)return;
 const width=img.width/4,height=img.height/3,x=W*pose.x/100,base=212+pose.y,size=142*(a.size??1);
 const shadow=ctx.createRadialGradient(x,base+1,2,x,base+1,size*.28);shadow.addColorStop(0,"#18151b30");shadow.addColorStop(1,"#18151b00");ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(x,base+1,size*.28,6,0,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.translate(x,base);if(pose.rotation)ctx.rotate(pose.rotation);if(pose.flip)ctx.scale(-1,1);
 ctx.drawImage(img,(frame%4)*width,Math.floor(frame/4)*height,width,height,-size/2,-size,size,size);ctx.restore();
}
function drawQR(ctx,x,y,dark,label){ctx.save();ctx.translate(x,y);ctx.fillStyle=dark?"#928d80":"#a29b8f";ctx.fillRect(-2,0,4,56);rr(ctx,-14,54,28,5,2);ctx.fill();rr(ctx,-26,-53,52,58,7);ctx.fillStyle="#fffdf8";ctx.fill();ctx.strokeStyle="#bdb7a9";ctx.lineWidth=1;ctx.stroke();font(ctx,8,700);ctx.fillStyle="#26262a";ctx.fillText(label||"صورك هنا",0,-45,46);ctx.fillStyle="#292931";for(let r=0;r<11;r++)for(let c=0;c<11;c++){let corner=(r<4&&c<4)||(r<4&&c>6)||(r>6&&c<4);let v=corner?((r%7===0||r%7===3||c%7===0||c%7===3)||((r%7===1||r%7===2)&&(c%7===1||c%7===2))):((r*7+c*11+r*c)%5<2);if(v)ctx.fillRect(c*2.9-16,r*2.9-37,2.9,2.9)}txt(ctx,"QR",0,0,9,"#26262a");ctx.restore();}
function drawPhone(ctx,x,y,images,dark,label,photos=false){ctx.save();ctx.translate(x,y);rr(ctx,-29,-47,58,92,9);ctx.fillStyle="#272932";ctx.fill();rr(ctx,-25,-43,50,84,6);ctx.fillStyle="#fffdf7";ctx.fill();if(photos){for(let i=0;i<4;i++){const im=images.blue;const xx=-21+(i%2)*21,yy=-28+Math.floor(i/2)*23;rr(ctx,xx,yy,19,21,3);ctx.fillStyle="#dce8f0";ctx.fill();if(im)ctx.drawImage(im,(i%4)*180,0,180,180,xx,yy,19,21);}txt(ctx,label||"صورك فقط ✓",0,29,9,"#257548",700);}else{ctx.strokeStyle="#3978bb";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-9,13,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,-12,4,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,3,7,Math.PI,0);ctx.stroke();txt(ctx,label||"سيلفي",0,24,10,"#28282c",700);}ctx.restore();}
function drawProp(ctx,images,pr,t,p,dark){const x=W*pathValue(pr.x??50,p)/100,rawY=H*pathValue(pr.y??64,p)/100,y=pr.kind==="qr"?clamp(rawY,90,153):pr.kind==="phone"||pr.kind==="photos"?clamp(rawY,84,176):pr.kind==="question"?clamp(rawY,55,185):rawY,ink=dark?"#fff5e6":"#23232a";switch(pr.kind){
 case"flying-sprite":{const im=images[pr.asset],f=propFlight(pr,t);if(!im||!f.visible)break;const w=im.width/4,h=im.height/3,frame=pr.frame||0,sz=pr.size||48;ctx.save();ctx.translate(W*f.x/100,H*f.y/100-f.lift);ctx.rotate(f.landed?0:f.rotation);ctx.drawImage(im,(frame%4)*w,Math.floor(frame/4)*h,w,h,-sz/2,-sz/2,sz,sz);ctx.restore();break;}
 case"landed-sprite":{const im=images[pr.asset];if(!im)break;const w=im.width/4,h=im.height/3,f=pr.frame||0,sz=pr.size||42;ctx.drawImage(im,(f%4)*w,Math.floor(f/4)*h,w,h,x-sz/2,y-sz/2,sz,sz);break;}
 case"qr":drawQR(ctx,x,y,dark,pr.label);break;
 case"phone":drawPhone(ctx,x,y,images,dark,pr.label,false);break;
 case"photos":drawPhone(ctx,x,y,images,dark,pr.label,true);break;
 case"flash":{let a=Math.max(0,1-t/.65);let g=ctx.createRadialGradient(x,y,0,x,y,30);g.addColorStop(0,"#fff9d8"+Math.round(a*200).toString(16).padStart(2,"0"));g.addColorStop(1,"#fff9d800");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,30,0,7);ctx.fill();break;}
 case"question":{let b=1+.07*Math.sin(t*5);ctx.save();ctx.translate(x,y);ctx.scale(b,b);const label=pr.label||"؟",wide=label.length>2,fs=wide?12:19;font(ctx,fs,700);const w=wide?Math.min(126,ctx.measureText(label).width+16):30;rr(ctx,-w/2,-15,w,30,13);ctx.fillStyle=dark?"#494450":"#fffdf8";ctx.fill();txt(ctx,label,0,0,fs,ink,700);ctx.restore();break;}
 case"spark":{let pulse=.4+.6*Math.abs(Math.sin(t*5));ctx.save();ctx.globalAlpha=pulse;ctx.strokeStyle="#e4ac32";ctx.lineWidth=2;for(let i=0;i<4;i++){let a=i*Math.PI/2;line(ctx,"#e4ac32",2,x+4*Math.cos(a),y+4*Math.sin(a),x+11*Math.cos(a),y+11*Math.sin(a));}ctx.restore();break;}
 case"dust":{for(let i=0;i<5;i++){let a=(t*1.5+i*.19)%1;ctx.globalAlpha=(1-a)*.28;ctx.fillStyle="#a69b8b";ctx.beginPath();ctx.arc(x-18*a+i*3,y-7*a,3+4*a,0,7);ctx.fill();}ctx.globalAlpha=1;break;}
 default:break;
 }}
export function renderScene(canvas,images,scene,time,dark=false,dpr=1,options={}){
 const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);paintBackdrop(ctx,dark,options.transparentBackdrop===true);
 const found=locateBeat(scene,time);if(!found)return;const {beat,local,progress}=found;
 for(const pr of beat.props||[])if(["qr","dust"].includes(pr.kind))drawProp(ctx,images,pr,local,progress,dark);
 for(const a of [...(beat.actors||[])].sort((a,b)=>(a.z??0)-(b.z??0)))drawSprite(ctx,images,a,local,beat.duration);
 for(const pr of beat.props||[])if(!["qr","dust"].includes(pr.kind))drawProp(ctx,images,pr,local,progress,dark);
 if(beat.caption){font(ctx,17,700);const w=Math.min(W-30,ctx.measureText(beat.caption).width+32);rr(ctx,(W-w)/2,9,w,30,15);ctx.fillStyle=dark?"#44404be8":"#fffdf8ed";ctx.fill();font(ctx,17,700);ctx.fillStyle=dark?"#f9f4e9":"#25242a";ctx.fillText(beat.caption,W/2,24,W-50);}
}
