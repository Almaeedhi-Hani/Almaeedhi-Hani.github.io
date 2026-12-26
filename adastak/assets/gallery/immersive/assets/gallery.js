// Only the already-authorized parent profile can configure this embedded tour.
const config=await new Promise(resolve=>{const receive=e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='adastak-gallery-init')return;window.removeEventListener('message',receive);resolve(e.data)};window.addEventListener('message',receive);parent.postMessage({type:'adastak-gallery-ready'},location.origin)});
const safeMedia=raw=>{try{const u=new URL(raw,location.origin);if(u.origin!==location.origin||u.search||u.hash)return '';return /^\/(?:api\/member\/site-editor\/media\/)?portfolio\/\d+\/[a-f0-9]{40}\.(?:jpg|png|webp|mp4|webm)$/i.test(u.pathname)||/^\/adastak\/assets\/[a-zA-Z0-9_/-]+\.(?:jpg|png|webp|mp4|webm)$/i.test(u.pathname)?u.pathname:''}catch{return ''}};
const works=(Array.isArray(config.items)?config.items:[]).slice(0,40).map((w,i)=>({src:safeMedia(w.src),poster:safeMedia(w.poster),title:String(w.title||'عمل '+(i+1)).slice(0,70),category:w.type==='video'?'فيديو':'أعمال التصوير',type:w.type==='video'?'video':'photo',description:'من معرض أعمال '+String(config.name||'المصور').slice(0,80)})).filter(w=>w.src);
if(!works.length){document.getElementById('loading').textContent='لم تُضف أعمال للمعرض بعد.';throw new Error('empty gallery')}
const theme=['mint','white','orange','dark'].includes(config.theme)?config.theme:'mint';
document.documentElement.dataset.theme=theme;
const palettes={
 mint:{frame:'#264f45',bg:'#edf2f3',floor:'#c5d4d2',wall:['#d6e3e6','#f1f5f4','#f9faf8','#dfe9eb'],mobile:['#eaf0ef','#f6f8f7','#f1f6f4','#eaf1ef'],label:'#34564a',ceil:'#f2f6f3',tint:'#ffffff'},
 white:{frame:'#4f6740',bg:'#f5f3ed',floor:'#d4d2ca',wall:['#e2e2d8','#f4f3ed','#faf9f5','#e8e8dc'],mobile:['#efefe7','#f8f7f3','#f2f2e9','#ecece1'],label:'#454d3d',ceil:'#f7f7f2',tint:'#ffffff'},
 orange:{frame:'#995d2b',bg:'#f5e9dc',floor:'#ddc5aa',wall:['#eadbca','#f9f4ed','#fff9f2','#e8d9c8'],mobile:['#f5eadd','#fffaf4','#faf1e5','#f2e4d4'],label:'#744821',ceil:'#fbf3ea',tint:'#fff6ea'},
 dark:{frame:'#c8b3d3',bg:'#1e1e1e',floor:'#49474a',wall:['#353337','#29282b','#303034','#3f3c41'],mobile:['#333135','#2a292b','#303034','#424044'],label:'#f7f6f2',ceil:'#262527',tint:'#818681'}
};
const palette={...palettes[theme]};const validColor=c=>typeof c==='string'&&/^#[a-fA-F0-9]{6}$/.test(c);if(validColor(config.colors?.['accent-strong']))palette.frame=config.colors['accent-strong'];if(validColor(config.colors?.text)){palette.label=config.colors.text;document.documentElement.style.setProperty('--ink',config.colors.text)}if(validColor(config.colors?.accent))document.documentElement.style.setProperty('--accent',config.colors.accent);document.documentElement.style.setProperty('--frame',palette.frame);
document.getElementById('gallery-owner').textContent=String(config.name||'المصور')+' · عدستك';
function exitTour(){try{parent.document.dispatchEvent(new parent.CustomEvent('adastak-gallery-exit',{detail:window.frameElement}))}catch{}parent.postMessage({type:'adastak-gallery-close'},location.origin)}
document.getElementById('close-tour').addEventListener('click',exitTour);
if(!config.allowFloorPreview)document.getElementById('floor-select').hidden=true;
const $=id=>document.getElementById(id);const scene=$('scene'), fallback=$('fallback'), host=$('webgl'), rows=$('fallback-frames');
const preferReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2, total=works.length, STEP=TAU/32; const wrap=(n,m)=>((n%m)+m)%m;
const path=w=>w.type==='video'?(w.poster||'assets/video-cover.jpg'):w.src;
let target=.05, angle=target, focusIndex=0, lastTime=0, renderer3=null, activeMode='loading', selection=null, fallbackFocus=0;
let lastDirection=0, dragging=null, frameEls=[];
const floorColors={mint:{marble:'#e8e4d7',wood:'#c9b08c',inlay:'#9cbbb3'},white:{marble:'#ede9dd',wood:'#d0bba0',inlay:'#b6b0a0'},orange:{marble:'#ebddca',wood:'#cea67f',inlay:'#c19c75'},dark:{marble:'#655f67',wood:'#675546',inlay:'#77717b'}}[theme];
const floorThemes={marble:{base:floorColors.marble,asset:theme+'-marble.jpg'},cement:{base:palette.floor,asset:theme+'-cement.jpg'},wood:{base:floorColors.wood,asset:theme+'-wood.jpg'}};
const root=document.documentElement, style=root.style;
const cssColors={ink:config.colors?.text||palette.label,accent:config.colors?.accent||palette.frame,muted:config.colors?.dim||palette.label,surface:config.colors?.surface||(theme==='dark'?'#292929':'#fffaf4'),bg:config.colors?.bg||palette.bg,line:palette.frame,veil:theme==='dark'?'#19171dcc':theme==='orange'?'#62401fb3':theme==='white'?'#4d4a43a8':'#193d32a8',wall:palette.mobile[0],inlay:floorColors.inlay};
for(const [k,v] of Object.entries(cssColors))style.setProperty('--'+k,v);
for(const [k,opt] of Object.entries(floorThemes)){const file=k==='wood'?theme+'-wood-flat.jpg':opt.asset;style.setProperty('--'+k+'-photo','url("/adastak/assets/gallery/immersive/assets/floors/'+file+'")');}
$('fallback').querySelector('#floor stop').setAttribute('stop-color',palette.floor);
$('fallback').querySelector('#floor stop[offset]').setAttribute('stop-color',palette.mobile[3]);
for(const [id,colors] of [['outer',palette.wall],['inner',palette.mobile]])document.querySelectorAll('#'+id+' stop').forEach((el,i)=>el.setAttribute('stop-color',colors[i]));
$('fallback').querySelector('.space>rect').setAttribute('fill',palette.ceil);
$('fallback').querySelector('.floor-inlays').setAttribute('stroke',floorColors.inlay);
$('fallback').querySelector('#marble-floor image').setAttribute('href','assets/floors/'+floorThemes.marble.asset);
$('fallback').querySelector('#wood-floor image').setAttribute('href','assets/floors/'+theme+'-wood-flat.jpg');
let currentFloor=Object.prototype.hasOwnProperty.call(floorThemes,config.floor)?config.floor:'cement';
function setFloor(key){if(!Object.prototype.hasOwnProperty.call(floorThemes,key))return;currentFloor=key;document.documentElement.dataset.floor=key;style.setProperty('--floor-base',floorThemes[key].base);style.setProperty('--floor-photo','var(--'+key+'-photo)');for(const b of document.querySelectorAll('[data-floor-option]'))b.setAttribute('aria-pressed',String(b.dataset.floorOption===key));if(renderer3)renderer3.setFloor(key)}
function closeFloorMenu(){ $('floor-menu').hidden=true;$('floor-select').setAttribute('aria-expanded','false');}
$('floor-select').onclick=()=>{const open=$('floor-menu').hidden;$('floor-menu').hidden=!open;$('floor-select').setAttribute('aria-expanded',String(open));};
for(const b of document.querySelectorAll('[data-floor-option]'))b.onclick=()=>{setFloor(b.dataset.floorOption);closeFloorMenu()};
document.addEventListener('click',e=>{if(!e.target.closest('.top-actions'))closeFloorMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFloorMenu()});
setFloor(currentFloor);

const nearMobile=()=>innerWidth<800||innerHeight>innerWidth;
function currentIndex(){return wrap(Math.round((target-.05)/STEP),total)}
function updateCounter(){ $('counter').textContent=String(currentIndex()+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'); }
function step(dir){clearFocus();target+=STEP*dir;lastDirection=dir;updateCounter();}
function selectedRect(){if(!selection)return null;if(renderer3)return renderer3.rect(selection);const el=frameEls.find(e=>selection.key==='fallback-'+e.dataset.slot);return el?.querySelector('figure')?.getBoundingClientRect()||null;}
function showWork(i,{jumpToTop=false}={}){const opening=!$('details').open,origin=opening?selectedRect():null;focusIndex=wrap(i,total);const w=works[focusIndex],im=$('detail-image'),vid=$('detail-video');for(const a of im.getAnimations())a.cancel();vid.pause();vid.removeAttribute('src');vid.load();const isVideo=w.type==='video';im.hidden=isVideo;vid.hidden=!isVideo;if(isVideo){vid.poster=path(w);vid.src=w.src;}else {im.src=path(w);im.alt=w.title;}$('detail-title').textContent=w.title;$('detail-category').textContent=w.category;$('detail-description').textContent=w.description;
  const related=$('related-grid');related.replaceChildren();for(let n=1;n<=3;n++){const k=wrap(focusIndex+n,total),b=document.createElement('button'),img=new Image(),label=document.createElement('span');img.src=path(works[k]);if(works[k].type==='video')b.classList.add('video-tile');img.alt=works[k].title;label.textContent=works[k].title;b.append(img,label);b.onclick=()=>showWork(k,{jumpToTop:true});related.append(b)}
  if($('list').open)closeLayer('list');if(opening){openLayer('details');$('details').focus({preventScroll:true});$('details').scrollTop=0;const text=$('details').querySelector('.detail-text');const related=$('details').querySelector('.related');
    if(!preferReduced){text.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:420,delay:250,fill:'both',easing:'ease-out'});related.animate([{opacity:0},{opacity:1}],{duration:450,delay:350,fill:'both'});
      if(!isVideo&&origin&&origin.width>0){requestAnimationFrame(()=>{const end=im.getBoundingClientRect();if(end.width>0&&end.height>0)im.animate([{transform:'translate('+(origin.left-end.left)+'px,'+(origin.top-end.top)+'px) scale('+(origin.width/end.width)+','+(origin.height/end.height)+')'},{transform:'none'}],{duration:400,easing:'cubic-bezier(.22,.78,.26,1)'})})}
    }
  }else if(jumpToTop){$('details').scrollTop=0;}}

function openLayer(id){const d=$(id);d.setAttribute('open','');$('gallery-shade').hidden=false;$('experience').inert=true;d.querySelector('.close')?.focus({preventScroll:true});}
function closeLayer(id){const d=$(id);if(!d.open)return;d.removeAttribute('open');if(id==='details'){const v=$('detail-video');v.pause();v.removeAttribute('src');v.load()}if(!$('list').open&&!$('details').open){$('gallery-shade').hidden=true;$('experience').inert=false;}}
function showList(){clearFocus();if(!$('list').open)openLayer('list');}
const hint=document.querySelector('.hint');
function focusWork(hit){selection=hit;focusIndex=hit.index;scene.classList.add('focused');hint.innerHTML='اضغط على اللوحة لعرض الصورة<br>أو اضغط خارجها للعودة';if(renderer3)renderer3.focus(hit);}
function clearFocus(){if(!selection)return;selection=null;scene.classList.remove('focused');hint.innerHTML='اسحب يمينًا أو يسارًا للتجوّل<br>اضغط على صورة لمشاهدتها';if(renderer3)renderer3.back();}
function handlePick(hit){if(selection){if(!hit){clearFocus();return}if(hit.key===selection.key){showWork(hit.index);return}}if(hit)focusWork(hit);}

$('right').onclick=()=>step(1);$('left').onclick=()=>step(-1);$('all').onclick=showList;$('browse').onclick=showList;
$('detail-prev').onclick=()=>showWork(focusIndex-1);$('detail-next').onclick=()=>showWork(focusIndex+1);
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',e=>{e.stopPropagation();closeLayer(b.dataset.close)});
$('gallery-shade').addEventListener('click',()=>{if($('details').open)closeLayer('details');else if($('list').open)closeLayer('list')});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('details').open){e.preventDefault();closeLayer('details')}else if($('list').open){e.preventDefault();closeLayer('list')}});
// The standalone gallery is a fixed-scale experience. Single-touch vertical
// scrolling remains available on the detail/list pages and dragging on the scene.
const cancelZoom=e=>{if(e.cancelable)e.preventDefault();};
for(const eventName of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(eventName,cancelZoom,{passive:false,capture:true});
for(const eventName of ['touchstart','touchmove'])document.addEventListener(eventName,e=>{if(e.touches.length>1)cancelZoom(e)},{passive:false,capture:true});
document.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){cancelZoom(e);e.stopPropagation()}},{passive:false,capture:true});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0','Add','Subtract'].includes(e.key))cancelZoom(e)},{capture:true});


for(let i=0;i<total;i++){let b=document.createElement('button');b.innerHTML='<img loading="lazy" alt=""><span></span>';b.querySelector('img').src=path(works[i]);if(works[i].type==='video')b.classList.add('video-tile');b.querySelector('span').textContent=works[i].title;b.onclick=()=>showWork(i);$('grid').append(b)}
function initFallback(){
  // Render an independent, low-cost spatial approximation for browsers without WebGL.
  for(let j=0;j<8;j++){const el=document.createElement('div');el.className='frame';el.innerHTML='<figure><div class="placeholder">◉</div><img alt=""><figcaption></figcaption></figure><small><span></span><strong></strong></small>';el.dataset.slot=j;rows.append(el);frameEls.push(el);}
}
const slots=[
  {x:.06,y:.486,w:.142,h:.19,skew:8,k:0},
  {x:.245,y:.475,w:.101,h:.15,skew:6,k:1},
  {x:.405,y:.467,w:.072,h:.12,skew:4,k:2},
  {x:.54,y:.462,w:.058,h:.10,skew:2,k:3},
  {x:.65,y:.463,w:.05,h:.092,skew:0,k:4},
  {x:.735,y:.465,w:.043,h:.087,skew:-2,k:5},
  {x:.855,y:.458,w:.066,h:.12,skew:-10,k:6},
  {x:.967,y:.46,w:.17,h:.29,skew:-15,k:7}
];
function drawFallback(){const p=angle/STEP,base=Math.floor(p),frac=p-base,mobile=nearMobile();
  frameEls.forEach((el,j)=>{let slot=slots[j],next=slots[Math.min(j+1,7)],idx=wrap(base+slot.k,total),w=works[idx];if(el.dataset.index!==String(idx)||el.dataset.mediaSrc!==path(w)){const im=el.querySelector('img');im.classList.remove('ready');im.onload=()=>im.classList.add('ready');im.src=path(w);if(im.complete&&im.naturalWidth)im.classList.add('ready');el.querySelector('figcaption').textContent=w.title;el.querySelector('small span').textContent=w.category;el.querySelector('small strong').textContent=w.title;el.dataset.index=idx;el.dataset.mediaSrc=path(w);el.classList.toggle('video-frame',w.type==='video');}
    const t=frac*.65;let xx=slot.x+(next.x-slot.x)*t,yy=slot.y+(next.y-slot.y)*t;
    let ww=slot.w*(1-t)+next.w*t,hh=slot.h*(1-t)+next.h*t;
    if(!mobile){ww*=.7;hh*=1.08;}
    if(j===7) {ww*=1.18;hh*=1.14;}
    let z=j===7?10:8-j,skew=slot.skew,op=1;if(selection?.key==='fallback-'+j){const k=fallbackFocus;xx+=(.5-xx)*k;yy+=(.36-yy)*k;const fh=mobile?.36:.43,fw=Math.min(mobile?.49:.29,fh*innerHeight*.705/innerWidth);ww+=(fw-ww)*k;hh+=(fh-hh)*k;skew*=1-k;z=30;}else if(selection)op=1-.5*fallbackFocus;
    el.classList.toggle('is-selected',selection?.key==='fallback-'+j);el.style.left=(xx*100)+'%';el.style.top=(yy*100)+'%';el.style.width=(ww*100)+'%';el.style.height=(hh*100)+'%';el.style.transform='translate(-50%,-50%) skewY('+skew+'deg)';el.style.zIndex=String(z);el.style.opacity=String(op);});
}
function activateFallback(){if(!frameEls.length)initFallback();fallback.hidden=false;activeMode='fallback';document.documentElement.dataset.renderer='fallback';$('loading').hidden=true;drawFallback();}
function activateWebGL(){fallback.hidden=true;activeMode='webgl';document.documentElement.dataset.renderer='webgl';$('loading').hidden=true;}

function pickFallback(x,y){let ordered=[...frameEls].sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex));for(const e of ordered){const r=e.querySelector('figure').getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return {index:Number(e.dataset.index),key:'fallback-'+e.dataset.slot}}return null;}
function pick(x,y){return renderer3?renderer3.pick(x,y):pickFallback(x,y)}
scene.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;dragging={x:e.clientX,y:e.clientY,start:target,moved:false};try{scene.setPointerCapture(e.pointerId)}catch{}});
scene.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;if(Math.hypot(dx,dy)>6&&!dragging.moved){dragging.moved=true;clearFocus();}if(dragging.moved){scene.classList.add('dragging');target=dragging.start-dx*(nearMobile()?0.0048:.0028);updateCounter();}});
scene.addEventListener('pointerup',e=>{if(!dragging)return;if(!dragging.moved){let i=pick(e.clientX,e.clientY);handlePick(i)}dragging=null;scene.classList.remove('dragging');});
scene.addEventListener('pointercancel',()=>{dragging=null;scene.classList.remove('dragging')});
scene.addEventListener('wheel',e=>{e.preventDefault();clearFocus();target+= (Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*.0015;updateCounter()},{passive:false});
document.addEventListener('keydown',e=>{if($('details').open||$('list').open)return;if(e.key==='Escape'){clearFocus();return}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
function animate(t){const dt=Math.min((t-(lastTime||t))/1000,.066);lastTime=t;angle+= (target-angle)*(preferReduced?1:1-Math.exp(-dt*7));fallbackFocus+=((selection?1:0)-fallbackFocus)*(preferReduced?1:1-Math.exp(-dt*7));if(renderer3)renderer3.draw(angle);else if(activeMode==='fallback')drawFallback();requestAnimationFrame(animate)}
requestAnimationFrame(animate);
async function enable3D(){
  try{
    const canvas=document.createElement('canvas');
    // Do not leave a blank stage when graphics acceleration is unavailable.
    const probe=canvas.getContext('webgl2')||canvas.getContext('webgl');if(!probe){activateFallback();return;}probe.getExtension('WEBGL_lose_context')?.loseContext();
    const T=await import('./three.module.js');
    const render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
    render.setPixelRatio(Math.min(devicePixelRatio,1.7));render.outputColorSpace=T.SRGBColorSpace;host.append(render.domElement);
    const world=new T.Scene();world.background=new T.Color(palette.bg);world.fog=new T.Fog(palette.bg,18,46);
    const camera=new T.PerspectiveCamera(58,1,.03,100);
    const outer=16,inner=10.1,height=6.2,pathRadius=13.1,panelWidth=1.36,panelHeight=1.93,panelY=2.15;
    const basic=(color,opt={})=>new T.MeshBasicMaterial({color,...opt});
    const gradient=(colors)=>{const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);for(const [p,col] of colors)gr.addColorStop(p,col);g.fillStyle=gr;g.fillRect(0,0,4,256);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;};
    const wallVariants=[];
    function wall(radius,side,colors){const desktop=gradient(colors),mobile={};for(const [k,opt] of Object.entries(floorThemes))mobile[k]=gradient([[0,palette.mobile[0]],[.25,palette.mobile[1]],[.76,palette.mobile[2]],[.94,palette.mobile[3]],[.944,opt.base],[1,opt.base]]);const material=new T.MeshBasicMaterial({map:nearMobile()?mobile[currentFloor]:desktop,side});const mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,height,128,1,true),material);mesh.position.y=height/2;world.add(mesh);wallVariants.push({material,desktop,mobile});}
    wall(outer,T.BackSide,[[0,palette.wall[0]],[.25,palette.wall[1]],[.62,palette.wall[2]],[1,palette.wall[3]]]);wall(inner,T.FrontSide,[[0,palette.wall[0]],[.35,palette.wall[1]],[.72,palette.wall[2]],[1,palette.wall[3]]]);
    const floorMaterials={};const loader=new T.TextureLoader();
    for(const [key,opt] of Object.entries(floorThemes)){const mat=basic(opt.base,{side:T.DoubleSide});floorMaterials[key]=mat;loader.load('assets/floors/'+opt.asset,tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,render.capabilities.getMaxAnisotropy());mat.map=tex;mat.color.set('#ffffff');mat.needsUpdate=true;});}
    const floor=new T.Mesh(new T.RingGeometry(inner,outer,160),floorMaterials[currentFloor]);floor.rotation.x=-Math.PI/2;world.add(floor);const floorStrips=[];
    // Fine, continuous inlays follow the curvature of the floor rather than reading as a grid.
    for(const radius of [inner+.70,inner+.84,outer-.84,outer-.70]){
      const strip=new T.Mesh(new T.RingGeometry(radius-.018,radius+.018,160),basic(floorColors.inlay,{side:T.DoubleSide}));strip.rotation.x=-Math.PI/2;strip.position.y=.006;strip.visible=currentFloor==='cement';world.add(strip);floorStrips.push(strip);
    }
    const ceiling=new T.Mesh(new T.RingGeometry(inner,outer,128),basic(palette.ceil,{side:T.DoubleSide}));ceiling.rotation.x=-Math.PI/2;ceiling.position.y=height;world.add(ceiling);
    const textures=works.map(w=>{const cv=document.createElement('canvas');cv.width=480;cv.height=680;const ctx=cv.getContext('2d');const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,render.capabilities.getMaxAnisotropy());function paint(image){ctx.fillStyle=palette.frame;ctx.fillRect(0,0,480,680);if(image){const s=Math.max(480/image.width,680/image.height);ctx.drawImage(image,(480-image.width*s)/2,(680-image.height*s)/2,image.width*s,image.height*s);}else{ctx.font='bold 110px Arial';ctx.fillStyle='#f2f7ef';ctx.textAlign='center';ctx.fillText('◉',240,330)}const gr=ctx.createLinearGradient(0,410,0,680);gr.addColorStop(0,'transparent');gr.addColorStop(1,'#0f2b24');ctx.fillStyle=gr;ctx.fillRect(0,410,480,270);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.direction='rtl';ctx.font='bold 46px Arial';ctx.fillText(w.title,240,590,430);ctx.font='30px Arial';ctx.fillText(w.category,240,635,420);if(w.type==='video'){ctx.fillStyle='#0007';ctx.beginPath();ctx.arc(240,330,46,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(228,306);ctx.lineTo(228,354);ctx.lineTo(267,330);ctx.closePath();ctx.fill()}tex.needsUpdate=true}paint(null);const img=new Image();img.onload=()=>paint(img);img.src=path(w);w.onPoster=()=>{img.src=path(w)};return tex;});
    const labels=works.map(w=>{const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle=palette.label;ctx.font='500 40px Arial';ctx.fillText(w.category,256,65,496);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex});
    const mobileLabels=works.map(w=>{const cv=document.createElement('canvas');cv.width=512;cv.height=160;const ctx=cv.getContext('2d');ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle=palette.label;ctx.font='500 34px Arial';ctx.fillText(w.category,256,53,476);ctx.fillStyle=palette.label;ctx.font='bold 40px Arial';ctx.fillText(w.title,256,112,476);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex});
    // A single lightweight translucent shimmer texture, reused behind the mobile frames.
    const haloCanvas=document.createElement('canvas');haloCanvas.width=384;haloCanvas.height=512;
    const hc=haloCanvas.getContext('2d'),glow=hc.createRadialGradient(192,256,55,192,256,250);
    glow.addColorStop(0,'rgba(255,255,255,0)');glow.addColorStop(.64,'rgba(218,237,226,.20)');glow.addColorStop(1,'rgba(255,255,255,0)');
    hc.fillStyle=glow;hc.fillRect(0,0,384,512);
    let seed=9361;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const shine=['#a4d4bf','#cbdc9f','#eed5a7','#8bbec9','#e4b4bf','#f8f0cf','#b3c4dd'];
    for(let i=0;i<1800;i++){const x=rnd()*384,y=rnd()*512,nx=(x-192)/192,ny=(y-256)/256,border=Math.max(Math.abs(nx)/.64,Math.abs(ny)/.70);if(border<.86||border>1.49)continue;hc.globalAlpha=Math.max(0,(1.49-border)/.63)*(.12+rnd()*.32);hc.fillStyle=shine[Math.floor(rnd()*shine.length)];const sz=.65+rnd()*1.45;hc.beginPath();hc.arc(x,y,sz,0,Math.PI*2);hc.fill();}
    hc.globalAlpha=1;const haloTexture=new T.CanvasTexture(haloCanvas);haloTexture.colorSpace=T.SRGBColorSpace;
    const mobileDecor=[];
    const targets=[];function frame(j,theta,r,isInner){const k=wrap(j,total),g=new T.Group();g.position.set(r*Math.cos(theta),0,r*Math.sin(theta));g.lookAt(isInner?new T.Vector3(g.position.x*2,0,g.position.z*2):new T.Vector3(0,0,0));world.add(g);
      const halo=new T.Mesh(new T.PlaneGeometry(panelWidth*1.65,panelHeight*1.45),new T.MeshBasicMaterial({map:haloTexture,transparent:true,depthWrite:false,opacity:.92}));halo.position.set(0,panelY,.012);halo.visible=nearMobile();g.add(halo);
      const backing=new T.Mesh(new T.BoxGeometry(panelWidth+.10,panelHeight+.10,.085),basic(palette.frame));backing.position.set(0,panelY,.02);g.add(backing);
      const img=new T.Mesh(new T.PlaneGeometry(panelWidth,panelHeight),new T.MeshBasicMaterial({map:textures[k]}));img.position.set(0,panelY,.067);img.userData.index=k;img.userData.theta=theta;img.userData.isInner=isInner;img.userData.key=(isInner?'inner-':'outer-')+j;g.add(img);targets.push(img);
      const label=new T.Mesh(new T.PlaneGeometry(1.18,.295),new T.MeshBasicMaterial({map:nearMobile()?mobileLabels[k]:labels[k],transparent:true,depthWrite:false}));label.position.set(0,panelY-panelHeight/2-(nearMobile()?.35:.29),.06);label.scale.y=nearMobile()?1.28:1;g.add(label);mobileDecor.push({halo,label,k});
    }
    for(let j=0;j<32;j++)frame(j,j*TAU/32,outer-.04,false);
    for(let j=0;j<24;j++)frame(j+4,(j+.35)*TAU/24,inner+.04,true);
    function resize(){render.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=nearMobile()?73:56;camera.updateProjectionMatrix();const mobile=nearMobile();for(const w of wallVariants){w.material.map=mobile?w.mobile[currentFloor]:w.desktop;w.material.needsUpdate=true;}for(const {halo,label,k} of mobileDecor){halo.visible=mobile;label.material.map=mobile?mobileLabels[k]:labels[k];label.material.needsUpdate=true;label.position.y=panelY-panelHeight/2-(mobile?.35:.29);label.scale.y=mobile?1.28:1;}}
    resize();addEventListener('resize',resize);
    const ray=new T.Raycaster(), pointer=new T.Vector2();
    const walk=(a)=>({a,r:pathRadius,y:1.78,yaw:Math.atan(nearMobile()?-.52:-.42),pitch:-.06});
    let pose=walk(angle),glide=null,focused=false;
    const shortAngle=(from,to)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from));
    const ease=(t,n)=>1-Math.pow(1-t,n);
    function go(to,duration=950){const start={...pose};to={...to,a:shortAngle(start.a,to.a),yaw:shortAngle(start.yaw,to.yaw)};glide={start,to,t0:performance.now(),duration:preferReduced?0:duration};}
    function drawPose(p){const px=p.r*Math.cos(p.a),pz=p.r*Math.sin(p.a);camera.position.set(px,p.y,pz);const direction=new T.Vector3(-Math.sin(p.a)*Math.cos(p.yaw)+Math.cos(p.a)*Math.sin(p.yaw),p.pitch,Math.cos(p.a)*Math.cos(p.yaw)+Math.sin(p.a)*Math.sin(p.yaw));camera.lookAt(camera.position.clone().add(direction));render.render(world,camera);}
    renderer3={
      setFloor(k){floor.material=floorMaterials[k];for(const strip of floorStrips)strip.visible=k==='cement';for(const w of wallVariants){w.material.map=nearMobile()?w.mobile[k]:w.desktop;w.material.needsUpdate=true;}},
      draw(a){if(glide){let t=glide.duration?Math.min((performance.now()-glide.t0)/glide.duration,1):1,e=ease(t,3);let q={};for(const k of ['a','r','y','yaw','pitch'])q[k]=glide.start[k]+(glide.to[k]-glide.start[k])*(k==='a'?ease(t,4):k==='yaw'?ease(t,2):e);pose=q;if(t>=1)glide=null;}else if(!focused)pose=walk(a);drawPose(pose)},
      pick(x,y){pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(targets,false)[0];if(!hit)return null;return {index:hit.object.userData.index,key:hit.object.userData.key,theta:hit.object.userData.theta,isInner:hit.object.userData.isInner}},
      rect(hit){const m=targets.find(o=>o.userData.key===hit.key);if(!m)return null;const pts=[];for(const x of [-panelWidth/2,panelWidth/2])for(const y of [-panelHeight/2,panelHeight/2]){const v=new T.Vector3(x,y,0);m.localToWorld(v);v.project(camera);pts.push([(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]);}const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys);return {left,top,width:Math.max(...xs)-left,height:Math.max(...ys)-top}},
      focus(hit){focused=true;const distance=nearMobile()?4.45:3.8;go({a:hit.theta,r:hit.isInner?inner+distance:outer-distance,y:panelY-(nearMobile()?.68:.38),yaw:hit.isInner?-Math.PI/2:Math.PI/2,pitch:0});},
      back(){focused=false;target=pose.a;angle=pose.a;updateCounter();go(walk(target),850);}
    };
    render.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer3=null;host.replaceChildren();clearFocus();activateFallback()});
    renderer3.draw(angle);activateWebGL();
  }catch(e){renderer3=null;host.replaceChildren();activateFallback();console.info('Using the compatible gallery view.')}
}
document.documentElement.dataset.renderer='loading';enable3D();
async function loadPosters(){for(const w of works.filter(w=>w.type==='video'&&!w.poster).slice(0,30)){await new Promise(done=>{const v=document.createElement('video');let settled=false;v.muted=true;v.playsInline=true;v.preload='metadata';const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);try{v.pause();v.removeAttribute('src');v.load()}catch{}done()};const capture=()=>{try{if(v.videoWidth&&v.readyState>=2){const c=document.createElement('canvas');c.width=360;c.height=Math.round(360*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);w.poster=c.toDataURL('image/jpeg',.78);w.onPoster?.();const idx=works.indexOf(w);const tile=$('grid').children[idx]?.querySelector('img');if(tile)tile.src=w.poster;finish()}}catch{finish()}};v.onloadedmetadata=()=>{try{v.currentTime=Math.min(.12,v.duration/4)}catch{finish()}};v.onseeked=capture;v.onloadeddata=capture;v.onerror=finish;const timer=setTimeout(finish,3500);v.src=w.src;})}}
loadPosters();
