'use strict';
const $=id=>document.getElementById(id),root=document.documentElement;
const names=['صورة 1','صورة 2','صورة 3','فيديو تجريبي'];
const files=['assets/wedding-hall-BmdGoxIa.webp','assets/rings-Ca2qh0Y9.jpg','assets/rings2-DrLGud-S.jpg','assets/gallery/immersive/assets/demo.mp4'];
const poster='assets/photographer-crouch-CqxeVO1d.webp';
const items=files.map((src,i)=>({src:new URL(src,location.href).pathname,title:names[i],type:i===3?'video':'photo',poster:i===3?new URL(poster,location.href).pathname:''}));
const applyTheme=t=>{root.dataset.theme=t;document.querySelectorAll('.themes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===t)))};
document.querySelectorAll('.themes button').forEach(b=>b.onclick=()=>applyTheme(b.dataset.theme));applyTheme('mint');
let selected='';
function update(){ $('message').textContent='السلام عليكم سارة، نوع المناسبة: '+$('event').value+'\nعدد الساعات المطلوبة: '+$('hours').value+(selected?'\nالباقة: '+selected:'\nأرغب في معرفة الباقات المتاحة.');}
document.querySelectorAll('.package').forEach(b=>b.onclick=()=>{selected=selected===b.dataset.package?'':b.dataset.package;document.querySelectorAll('.package').forEach(x=>x.classList.toggle('selected',x.dataset.package===selected));update()});$('event').onchange=update;$('hours').oninput=update;update();
$('send').onclick=()=>$('notice').textContent='تمت معاينة الطلب التجريبي بنجاح. لم تُرسل أي رسالة.';
let cur=0;function show(i){cur=(i+4)%4;const isVideo=cur===3;$('detail-image').hidden=isVideo;$('detail-video').hidden=!isVideo;if(isVideo){$('detail-video').src=files[3];$('detail-video').poster=poster}else {$('detail-video').pause();$('detail-image').src=files[cur]}$('counter').textContent=(cur+1)+' / 4';if(!$('detail').open)$('detail').showModal()}
document.querySelectorAll('[data-work]').forEach(b=>b.onclick=()=>show(Number(b.dataset.work)));$('next').onclick=()=>show(cur+1);$('prev').onclick=()=>show(cur-1);$('close-detail').onclick=()=>$('detail').close();$('detail').addEventListener('close',()=>$('detail-video').pause());
function closeTour(){if($('tour').open)$('tour').close();$('frame').removeAttribute('src');document.body.style.overflow=''}
function config(){const cs=getComputedStyle(root),colors={};for(const k of ['text','accent','accent-strong','bg','surface','dim'])colors[k]=cs.getPropertyValue('--'+k).trim();$('frame').contentWindow?.postMessage({type:'adastak-gallery-init',items,name:'سارة الحربي',theme:root.dataset.theme,colors,floor:'cement',allowFloorPreview:true},location.origin)}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==$('frame').contentWindow)return;if(e.data?.type==='adastak-gallery-ready')config();if(e.data?.type==='adastak-gallery-close')closeTour()});document.addEventListener('adastak-gallery-exit',e=>{if(e.detail===$('frame'))closeTour()});$('frame').addEventListener('load',()=>{if($('tour').open)config()});
function openTour(){if(!$('tour').open){$('frame').src='assets/gallery/immersive/index.html';$('tour').showModal();document.body.style.overflow='hidden'}}$('tour-btn').onclick=openTour;$('float-tour').onclick=openTour;$('tour').addEventListener('cancel',e=>{e.preventDefault();closeTour()});
