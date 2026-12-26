/**
 * Reusable personal-site gallery, based on the approved cinema preview.
 * Inject the host's JSX runtime and React instance; do not load another React.
 * Call from a stable wrapper component:
 *   function AdastakCinematicGallery(props) {
 *     return CinematicGallery(r, React, props);
 *   }
 *
 * items: {src:string, alt?:string, type?:'photo'|'image'|'video', poster?:string}[]
 * kind: 'mixed'|'photo'|'video'; label is the heading, name the photographer.
 */
const pad=n=>String(n).padStart(2,'0');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const videoSource=/\.(?:mp4|webm|mov|m4v|ogv)(?:[?#]|$)/i;

export function normalizeCinemaItems(items=[]){
 const used=new Set(),normalized=[];
 for(const raw of Array.isArray(items)?items:[]){
   const item=typeof raw==='string'?{src:raw}:raw;
   const src=typeof item?.src==='string'?item.src.trim():'';
   if(!src||used.has(src)||/^(?:javascript|vbscript):/i.test(src))continue;
   used.add(src);
   const type=String(item.type||'').toLowerCase();
   const video=type==='video'||type.startsWith('video/')||(!type&&videoSource.test(src));
   normalized.push({src,alt:typeof item.alt==='string'?item.alt:'',type:video?'video':'photo',...(typeof item.poster==='string'&&item.poster?{poster:item.poster}:{})});
 }
 return normalized;
}

/** A 3+2 rhythm alternates full-height images and smaller supporting details. */
export function makeCinemaSpreads(items=[]){
 const spreads=[];let offset=0;
 while(offset<items.length){
   const remaining=items.length-offset;
   const target=spreads.length%2===0?3:2;
   const count=Math.min(target,remaining);
   const layout=count===3?'trio':count===2?'pair':'solo';
   spreads.push({layout,start:offset,items:items.slice(offset,offset+count)});
   offset+=count;
 }
 return spreads;
}
export function nearestCinemaPage(edges,target){
 if(!edges.length)return 0;
 return edges.reduce((best,edge,i)=>Math.abs(edge-target)<Math.abs(edges[best]-target)?i:best,0);
}
export function cinemaDirection(key){return key==='ArrowLeft'?1:key==='ArrowRight'?-1:0;}
function motion(){return typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';}

function icon(r,type){
 const shapes={
   left:r.jsx('path',{d:'M15 5l-7 7 7 7'}),
   right:r.jsx('path',{d:'M9 5l7 7-7 7'}),
   close:r.jsx('path',{d:'M6 6l12 12M18 6L6 18'}),
   expand:r.jsx('path',{d:'M14 5h5v5M19 5l-6 6M10 19H5v-5m0 5 6-6'}),
   swipe:r.jsx('path',{d:'M4 12h16M8 8l-4 4 4 4m8-8 4 4-4 4'}),
   play:r.jsx('path',{d:'m9 6 9 6-9 6z'}),
   photo:r.jsxs('g',{children:[r.jsx('rect',{x:3,y:3,width:18,height:18,rx:3}),r.jsx('circle',{cx:8.5,cy:8.5,r:1.5}),r.jsx('path',{d:'m3 17 5-5 4 4 4-5 5 6'})]}),
   video:r.jsxs('g',{children:[r.jsx('rect',{x:3,y:4,width:18,height:16,rx:3}),r.jsx('path',{d:'m10 8 5 4-5 4z'})]})
 };
 return r.jsx('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,children:shapes[type]});
}

export function CinematicGallery(r, React, {
 items=[],kind='mixed',label='معرض الأعمال',heading=null,name='',demo=false
}={}){
 const mixed=kind!=='photo'&&kind!=='video';
 const normalized=React.useMemo(()=>normalizeCinemaItems(items),[items]);
 const photos=React.useMemo(()=>normalized.filter(i=>i.type==='photo'),[normalized]);
 const videos=React.useMemo(()=>normalized.filter(i=>i.type==='video'),[normalized]);
 const [tab,setTab]=React.useState(()=>kind==='video'||(mixed&&!photos.length&&videos.length)?'video':'photo');
 const activeTab=mixed?tab:kind;
 const displayed=activeTab==='video'?videos:photos;
 const spreads=React.useMemo(()=>makeCinemaSpreads(displayed),[displayed]);
 const [page,setPage]=React.useState(0);
 const [selected,setSelected]=React.useState(null);
 const safeSelected=selected==null?null:displayed.length?clamp(selected,0,displayed.length-1):null;
 const current=safeSelected==null?null:displayed[safeSelected];
 const track=React.useRef(null),dialog=React.useRef(null),trigger=React.useRef(null),closeButton=React.useRef(null);
 const drag=React.useRef(null),dragSuppress=React.useRef(false),suppressTimer=React.useRef(0),touch=React.useRef(null);
 const [dragging,setDragging]=React.useState(false);
 const id=React.useId();

 function nearest(){
   const el=track.current;if(!el||!el.children.length)return 0;
   const box=el.getBoundingClientRect(),css=getComputedStyle(el);
   const rtl=css.direction==='rtl';
   const padding=parseFloat(rtl?css.scrollPaddingRight:css.scrollPaddingLeft)||0;
   const target=rtl?box.right-padding:box.left+padding;
   const cards=Array.from(el.querySelectorAll('[data-pc-spread]'));
   return nearestCinemaPage(cards.map(card=>rtl?card.getBoundingClientRect().right:card.getBoundingClientRect().left),target);
 }
 function gotoPage(index,behavior=motion()){
   const el=track.current;if(!el)return;
   const cards=el.querySelectorAll('[data-pc-spread]');if(!cards.length)return;
   const n=clamp(index,0,cards.length-1),target=cards[n],box=el.getBoundingClientRect(),rect=target.getBoundingClientRect(),css=getComputedStyle(el);
   const rtl=css.direction==='rtl',padding=parseFloat(rtl?css.scrollPaddingRight:css.scrollPaddingLeft)||0;
   const delta=rtl?rect.right-(box.right-padding):rect.left-(box.left+padding);
   el.scrollBy({left:delta,behavior});
   setPage(n);
 }
 React.useEffect(()=>{
   const el=track.current;if(!el)return;
   const read=()=>setPage(nearest());
   el.addEventListener('scroll',read,{passive:true});
   let ro;try{ro=new ResizeObserver(read);ro.observe(el);}catch{}
   read();
   return()=>{el.removeEventListener('scroll',read);ro?.disconnect();};
 },[activeTab,displayed.length]);
 React.useEffect(()=>{
   setPage(0);if(track.current)track.current.scrollLeft=0;
 },[activeTab]);
 React.useEffect(()=>{
   if(selected!==null&&!displayed.length)setSelected(null);
   else if(selected!==null&&safeSelected!==selected)setSelected(safeSelected);
 },[selected,safeSelected,displayed.length]);

 function switchTab(next){
   if(next===activeTab)return;setSelected(null);setTab(next);setPage(0);
   drag.current=null;setDragging(false);clearTimeout(suppressTimer.current);dragSuppress.current=false;
 }
 function openAt(index,event){
   if(dragSuppress.current||!displayed.length)return;
   trigger.current=event?.currentTarget||document.activeElement;
   setSelected(clamp(index,0,displayed.length-1));
 }
 const isOpen=current!==null;
 React.useEffect(()=>{
   const el=dialog.current;if(!el)return;
   if(isOpen){
     if(!el.open){if(typeof el.showModal==='function')el.showModal();else el.setAttribute('open','');}
     closeButton.current?.focus({preventScroll:true});
   }else if(el.open){
     if(el.close)el.close();else el.removeAttribute('open');
   }
   // Cleanup on a route/template change stops any playing clip.
   return()=>{if(isOpen){el.querySelector('video')?.pause();if(el.open){if(el.close)el.close();else el.removeAttribute('open');}}};
 },[isOpen]);
 React.useEffect(()=>()=>{clearTimeout(suppressTimer.current);},[]);
 function close(){
   dialog.current?.querySelector('video')?.pause();setSelected(null);touch.current=null;
   const el=dialog.current;if(el?.open){if(el.close)el.close();else el.removeAttribute('open');}
   trigger.current?.focus({preventScroll:true});trigger.current=null;
 }
 function advance(direction){
   if(displayed.length<2)return;
   dialog.current?.querySelector('video')?.pause();
   setSelected(n=>((n??0)+direction+displayed.length)%displayed.length);
 }
 function lightboxKeys(event){
   if(event.key==='Escape'){event.preventDefault();close();return;}
   // Let native video controls keep their own keyboard seeking and shortcuts.
   if(event.target?.tagName==='VIDEO'||/^(INPUT|SELECT|TEXTAREA)$/.test(event.target?.tagName||''))return;
   const direction=cinemaDirection(event.key);
   if(direction){event.preventDefault();advance(direction);}
 }

 function pointerDown(event){
   if(event.pointerType!=='mouse'||event.button!==0||spreads.length<2)return;
   const el=track.current;
   drag.current={x:event.clientX,left:el.scrollLeft,id:event.pointerId,moved:false};
   dragSuppress.current=false;
 }
 function pointerMove(event){
   const d=drag.current,el=track.current;if(!el||!d||d.id!==event.pointerId)return;
   const movement=event.clientX-d.x;if(Math.abs(movement)<7&&!d.moved)return;
   if(!d.moved){d.moved=true;dragSuppress.current=true;setDragging(true);try{el.setPointerCapture(event.pointerId)}catch{}}
   event.preventDefault();el.scrollLeft=d.left-movement;
 }
 function pointerEnd(event){
   const d=drag.current,el=track.current;if(!d||d.id!==event.pointerId)return;
   drag.current=null;setDragging(false);
   if(el?.hasPointerCapture?.(event.pointerId))el.releasePointerCapture(event.pointerId);
   if(d.moved){
     gotoPage(nearest());
     // The synthetic mouse click follows pointerup; don't open a dragged tile.
     clearTimeout(suppressTimer.current);suppressTimer.current=setTimeout(()=>{dragSuppress.current=false;},120);
   }
 }
 function touchStart(event){
   if(event.target?.closest('video,button'))return;
   const first=event.changedTouches?.[0];if(first)touch.current={x:first.clientX,y:first.clientY};
 }
 function touchEnd(event){
   const start=touch.current,finish=event.changedTouches?.[0];touch.current=null;
   if(!start||!finish)return;
   const dx=finish.clientX-start.x,dy=finish.clientY-start.y;
   // On the RTL track, swiping toward the right exposes the next item on the left.
   if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.2)advance(dx>0?1:-1);
 }
 const titleFor=(item,i)=>item.alt||((item.type==='video'?'فيديو':'صورة')+' '+(i+1)+(name?' من أعمال '+name:''));

 const tile=(item,index,layout,position)=>r.jsxs('button',{
   className:'pc-tile'+(layout==='trio'?(position===0?' pc-tile--hero':' pc-tile--detail'):layout==='pair'?(position===0?' pc-tile--wide':' pc-tile--portrait'):' pc-tile--solo'),
   type:'button','aria-label':(item.type==='video'?'تشغيل ':'فتح ')+titleFor(item,index),onClick:e=>openAt(index,e),
   children:[
     item.type==='video'
       ?r.jsx('video',{src:item.src,poster:item.poster,muted:true,playsInline:true,preload:'metadata','aria-hidden':true,tabIndex:-1})
       :r.jsx('img',{src:item.src,alt:titleFor(item,index),loading:index===0?'eager':'lazy',decoding:'async',draggable:false}),
     r.jsx('span',{className:'pc-tile-expand'+(item.type==='video'?' pc-tile-play':''),'aria-hidden':true,children:icon(r,item.type==='video'?'play':'expand')})
   ]
 },item.src);

 const tabButton=(value,text,length)=>r.jsxs('button',{
   type:'button',role:'tab',id:id+'-'+value,'aria-controls':id+'-panel','aria-selected':activeTab===value,tabIndex:activeTab===value?0:-1,onClick:()=>switchTab(value),
   onKeyDown:e=>{
     const direction=cinemaDirection(e.key);
     if(!direction&&e.key!=='Home'&&e.key!=='End')return;
     e.preventDefault();const next=e.key==='Home'?'photo':e.key==='End'?'video':value==='photo'?'video':'photo';
     switchTab(next);document.getElementById(id+'-'+next)?.focus({preventScroll:true});
   },
   children:[text,r.jsx('span',{children:length})]
 });

 return r.jsxs('section',{className:'adastak-cinema',dir:'rtl','aria-label':label,children:[
   r.jsxs('div',{className:'pc-intro',children:[
     r.jsxs('div',{className:'pc-intro-title',children:[
       r.jsxs('div',{className:'pc-overline',children:[name||'عدستك',r.jsx('span',{children:'·'}),demo?'مجموعة تجريبية':'مختارات من أعمالي']}),
       r.jsxs('h2',{children:[heading??label,r.jsx('span',{'aria-hidden':true,children:'.'})]})
     ]}),
     r.jsx('p',{children:'من اللحظات الكبيرة إلى أصغر التفاصيل.'})
   ]}),
   r.jsxs('div',{className:'pc-top',children:[
     mixed?r.jsxs('div',{className:'pc-tabs',role:'tablist','aria-label':'نوع المعرض',children:[tabButton('photo','الصور',photos.length),tabButton('video','الفيديو',videos.length)]}):r.jsx('span',{className:'pc-count-label',children:(activeTab==='video'?'الفيديوهات':'الصور')+' · '+displayed.length}),
     spreads.length>1?r.jsxs('span',{className:'pc-gesture',children:['اسحب لاستكشاف المعرض',icon(r,'swipe')]}):null
   ]}),
   r.jsx('div',{id:id+'-panel',...(mixed?{role:'tabpanel','aria-labelledby':id+'-'+activeTab}:{}),className:'pc-panel',children:displayed.length
     ?r.jsxs(r.Fragment,{children:[
       r.jsx('div',{
         className:'pc-track'+(spreads.length===1?' pc-track--single':'')+(dragging?' pc-track--dragging':''),ref:track,dir:'rtl',tabIndex:0,
         'aria-label':(activeTab==='video'?'فيديوهات':'صور')+' قابلة للسحب أفقيًا',
         onKeyDown:e=>{if(e.target!==e.currentTarget)return;const d=cinemaDirection(e.key);if(d){e.preventDefault();gotoPage(page+d);}},
         onPointerDown:pointerDown,onPointerMove:pointerMove,onPointerUp:pointerEnd,onPointerCancel:pointerEnd,
         onPointerLeave:e=>{if(drag.current&&!drag.current.moved)pointerEnd(e);},
         onClickCapture:e=>{if(dragSuppress.current&&e.detail>0){e.preventDefault();e.stopPropagation();}},
         children:spreads.map((spread,i)=>r.jsx('div',{
           className:'pc-spread pc-spread--'+spread.layout+(i%2===0&&i>0?' pc-spread--reverse':''),'data-pc-spread':i,role:'group','aria-label':'مجموعة '+(i+1),
           children:spread.items.map((item,j)=>tile(item,spread.start+j,spread.layout,j))
         },spread.items[0].src))
       }),
       r.jsxs('div',{className:'pc-bottom',children:[
         spreads.length>1?r.jsx('div',{className:'pc-progress','aria-label':'موضع المعرض',children:spreads.map((spread,i)=>r.jsx('button',{
           type:'button','aria-label':'المجموعة '+(i+1),'aria-current':page===i?'true':undefined,onClick:()=>gotoPage(i)
         },spread.items[0].src))}):null,
         r.jsx('span',{className:'pc-counter',dir:'ltr','aria-live':'polite',children:pad(Math.min(page,spreads.length-1)+1)+' / '+pad(spreads.length)}),
         r.jsxs('button',{className:'pc-all',type:'button',onClick:e=>openAt(0,e),children:[activeTab==='video'?'شاهد الفيديو بكامل الشاشة':'عرض الصور بكامل الشاشة',icon(r,'expand')]})
       ]})
     ]})
     :r.jsxs('div',{className:'pc-empty',children:[
       icon(r,activeTab==='video'?'video':'photo'),
       r.jsx('h3',{children:activeTab==='video'?'الفيديوهات':'معرض الصور'}),
       r.jsx('p',{children:activeTab==='video'?'لا توجد فيديوهات مضافة حتى الآن.':'لم تُضف أعمال للعرض بعد.'})
     ]})
   }),
   r.jsx('dialog',{
     ref:dialog,className:'pc-dialog',dir:'rtl','aria-label':activeTab==='video'?'عرض الفيديو':'عرض الصورة',
     onCancel:e=>{e.preventDefault();close();},
     onClose:()=>{if(selected!==null){setSelected(null);trigger.current?.focus({preventScroll:true});trigger.current=null;}},
     onKeyDown:lightboxKeys,
     children:current?r.jsxs(r.Fragment,{children:[
       r.jsxs('div',{className:'pc-viewer-bar',children:[
         r.jsxs('div',{children:[r.jsx('span',{children:name||label}),r.jsx('small',{dir:'ltr','aria-live':'polite',children:pad(safeSelected+1)+' / '+pad(displayed.length)})]}),
         r.jsx('button',{ref:closeButton,type:'button',className:'pc-viewer-close','aria-label':'إغلاق العرض',onClick:close,children:icon(r,'close')})
       ]}),
       r.jsxs('div',{
         className:'pc-viewer-stage',dir:'ltr',onTouchStart:touchStart,onTouchEnd:touchEnd,onTouchCancel:()=>{touch.current=null},
         children:[
           r.jsx('button',{className:'pc-viewer-nav pc-viewer-next',type:'button',hidden:displayed.length<2,'aria-label':'التالي',onClick:()=>advance(1),children:icon(r,'left')}),
           r.jsx('div',{className:'pc-viewer-media',children:current.type==='video'
             ?r.jsx('video',{src:current.src,poster:current.poster,controls:true,playsInline:true,preload:'metadata','aria-label':titleFor(current,safeSelected)},current.src)
             :r.jsx('img',{src:current.src,alt:titleFor(current,safeSelected),draggable:false},current.src)}),
           r.jsx('button',{className:'pc-viewer-nav pc-viewer-prev',type:'button',hidden:displayed.length<2,'aria-label':'السابق',onClick:()=>advance(-1),children:icon(r,'right')})
         ]
       }),
       displayed.length>1?r.jsx('div',{className:'pc-thumbnails','aria-label':'اختيار العمل',children:displayed.map((item,i)=>r.jsx('button',{
         type:'button','aria-label':titleFor(item,i),'aria-current':safeSelected===i?'true':undefined,onClick:()=>{dialog.current?.querySelector('video')?.pause();setSelected(i);},
         children:item.type==='video'?(item.poster?r.jsx('img',{src:item.poster,alt:'',loading:'lazy'}):r.jsxs('span',{className:'pc-video-thumb',children:[icon(r,'play'),pad(i+1)]})):r.jsx('img',{src:item.src,alt:'',loading:'lazy',draggable:false})
       },item.src))}):null
     ]}):null
   })
 ]});
}
