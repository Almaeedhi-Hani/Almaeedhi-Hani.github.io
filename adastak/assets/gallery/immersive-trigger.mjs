// Same-origin, lazy-mounted tour. Parent's approved media and presentation
// settings are the sole inputs: no guest/event files or remote URLs.
export function ImmersiveGalleryTrigger({r,V,items,site,name}){
 const [open,setOpen]=V.useState(false),dialog=V.useRef(null),frame=V.useRef(null),trigger=V.useRef(null),y=V.useRef(0);
 const getConfig=()=>{const cs=getComputedStyle(document.documentElement);const colors={};for(const key of ['text','accent','accent-strong','bg','surface','dim'])colors[key]=cs.getPropertyValue('--'+key).trim();return {type:'adastak-gallery-init',items,name,theme:document.documentElement.dataset.theme||site?.theme||'mint',colors,floor:site?.galleryFloor||'cement',allowFloorPreview:site?.slug==='sara'&&!site?.editorDraft}};
 const sendConfig=()=>frame.current?.contentWindow?.postMessage(getConfig(),location.origin);
 V.useEffect(()=>{if(!open)return;const d=dialog.current;const previous=document.documentElement.style.overflow,bodyPrevious=document.body.style.overflow;
  const receive=e=>{if(e.origin!==location.origin||e.source!==frame.current?.contentWindow)return;if(e.data?.type==='adastak-gallery-ready')sendConfig();if(e.data?.type==='adastak-gallery-close')setOpen(false)};
  const exit=e=>{if(e.detail===frame.current)setOpen(false)};document.addEventListener('adastak-gallery-exit',exit);
  window.addEventListener('message',receive);
  document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';if(d&&!d.open)d.showModal();
  return ()=>{window.removeEventListener('message',receive);document.removeEventListener('adastak-gallery-exit',exit);if(d?.open)d.close();document.documentElement.style.overflow=previous;document.body.style.overflow=bodyPrevious;window.scrollTo({top:y.current,behavior:'instant'});trigger.current?.focus({preventScroll:true})};
 },[open]);
 if(!items.length)return null;
 return r.jsxs(r.Fragment,{children:[
  r.jsxs('button',{type:'button',ref:trigger,className:'adastak-immersive-launch',onClick:()=>{y.current=window.scrollY;setOpen(true)},'aria-label':'جولة في المعرض ثلاثي الأبعاد',children:[r.jsx('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.5','aria-hidden':true,children:r.jsx('path',{d:'M3.5 6.5 12 3l8.5 3.5v11L12 21l-8.5-3.5v-11ZM3.5 6.5 12 10l8.5-3.5M12 10v11M7 12l2.5 1'})}),r.jsx('span',{children:'جولة في المعرض'})]}),
  open&&r.jsx('dialog',{ref:dialog,className:'adastak-immersive-overlay','aria-label':'معرض '+name,onCancel:e=>{e.preventDefault();setOpen(false)},children:r.jsx('iframe',{ref:frame,src:'/adastak/assets/gallery/immersive/index.html?v=149',title:'جولة في معرض '+name,onLoad:sendConfig,allow:'fullscreen',allowFullScreen:true})})
 ]});
}
