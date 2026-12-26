// Never conceal already-ready images; mark only actual pending network resources.
const tracked=new WeakMap();
function watch(img){
 if(!(img instanceof HTMLImageElement)||!img.getAttribute('src'))return;
 const src=img.currentSrc||img.src;
 if(tracked.get(img)===src)return;
 tracked.set(img,src);
 if(img.complete){img.classList.remove('adastak-image-pending');return}
 img.classList.add('adastak-image-pending');
 const done=()=>{img.classList.remove('adastak-image-pending');if(img.naturalWidth>0){img.classList.add('adastak-image-loaded');setTimeout(()=>img.classList.remove('adastak-image-loaded'),400)}img.removeEventListener('load',done);img.removeEventListener('error',done)};
 img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
}
const scan=node=>{if(node.nodeType===1){if(node.matches('img'))watch(node);node.querySelectorAll('img').forEach(watch)}};
document.querySelectorAll('img').forEach(watch);
new MutationObserver(records=>{for(const record of records){if(record.type==='attributes')watch(record.target);else for(const node of record.addedNodes)scan(node)}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
