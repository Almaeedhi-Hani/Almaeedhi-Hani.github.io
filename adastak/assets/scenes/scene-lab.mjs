import {featureScenes} from "./feature-scenes.mjs?v=120";
import {comedyScenes} from "./comedy-scenes.mjs?v=120";
import {weddingScenes} from "./wedding-scenes.mjs?v=118";
import {loadAssets,sceneDuration,renderScene,resizeCanvas} from "./scene-engine.mjs?v=117";
const scenes=[...featureScenes,...comedyScenes,...weddingScenes],$=id=>document.getElementById(id);
let index=0,elapsed=0,playing=true,prev=0,images,dpr=1,raf=0,dark=false;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let favorites=[];try{favorites=JSON.parse(localStorage.getItem("adastak.sceneChoices")||"[]");if(!Array.isArray(favorites))favorites=[];}catch{}
function draw(){if(!images)return;renderScene($("stage"),images,scenes[index],elapsed,dark,dpr);$("scrub").value=Math.round(elapsed/sceneDuration(scenes[index])*1000);$("time").textContent="0:"+String(Math.floor(elapsed)).padStart(2,"0");}
function loop(ts){if(!prev)prev=ts;if(playing){elapsed+=(ts-prev)/1000;const total=sceneDuration(scenes[index]);if(elapsed>=total)elapsed=elapsed%total;draw()}prev=ts;raf=requestAnimationFrame(loop);}
function buttons(){const list=$("scenes");list.replaceChildren(...scenes.map((s,i)=>{const b=document.createElement("button");b.type="button";b.className="scene-choice";b.setAttribute("aria-current",String(i===index));const n=document.createElement("span");n.className="scene-index";n.textContent=String(i+1).padStart(2,"0");const c=document.createElement("span"),t=document.createElement("b"),d=document.createElement("small");t.textContent=s.title;d.textContent=(i<featureScenes.length?"تسويق الميزة":"كوميديا خفيفة")+" · "+sceneDuration(s).toFixed(1)+" ث";c.append(t,d);const f=document.createElement("span");f.className="fav";f.textContent=favorites.includes(s.id)?"♥":"";b.append(n,c,f);b.addEventListener("click",()=>select(i,true));return b}));}
function selection(){const chosen=scenes.filter(s=>favorites.includes(s.id));$("chosen").textContent=chosen.length?chosen.map(s=>s.title).join(" • "):"لم تختر مشهدًا بعد.";$("pick").setAttribute("aria-pressed",String(favorites.includes(scenes[index].id)));$("pick").textContent=favorites.includes(scenes[index].id)?"♥ ضمن اختياراتك":"♡ أضف إلى الاختيارات";buttons()}
function select(i,scroll){index=i;elapsed=0;prev=0;$("number").textContent="المشهد "+String(i+1).padStart(2,"0")+" / "+String(scenes.length).padStart(2,"0");$("title").textContent=scenes[i].title;$("duration").textContent=sceneDuration(scenes[i]).toFixed(1)+" ثانية";$("description").textContent=scenes[i].description;selection();draw();if(scroll)document.querySelector(".player").scrollIntoView({behavior:reduced?'instant':'smooth',block:"start"});}
$("toggle").addEventListener("click",()=>{playing=!playing;prev=0;$("toggle").textContent=playing?"إيقاف":"تشغيل";$("toggle").setAttribute("aria-label",playing?"إيقاف المشهد":"تشغيل المشهد");});
$("restart").addEventListener("click",()=>{elapsed=0;prev=0;draw()});
$("scrub").addEventListener("input",()=>{elapsed=Number($("scrub").value)/1000*sceneDuration(scenes[index]);prev=0;draw()});
$("pick").addEventListener("click",()=>{let id=scenes[index].id;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem("adastak.sceneChoices",JSON.stringify(favorites))}catch{}selection()});
$("theme").addEventListener("click",()=>{dark=!dark;if(dark)document.documentElement.dataset.theme="dark";else delete document.documentElement.dataset.theme;draw()});
window.addEventListener("resize",()=>{dpr=resizeCanvas($("stage"));draw()});
document.addEventListener("visibilitychange",()=>{prev=0});
playing=!reduced;if(!playing){$("toggle").textContent="تشغيل";$("toggle").setAttribute("aria-label","تشغيل المشهد")}
const requested=new URLSearchParams(location.search).get("scene");
select(Math.max(0,scenes.findIndex(s=>s.id===requested)),false);
try{images=await loadAssets();dpr=resizeCanvas($("stage"));$("loading").hidden=true;$("loading").style.display="none";draw();raf=requestAnimationFrame(loop);}catch(e){$("loading").textContent="تعذر تحميل بعض الشخصيات. حدّث الصفحة للمحاولة."}
