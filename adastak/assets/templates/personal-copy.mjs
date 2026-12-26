// Shared, bounded copy customization for the two personal-site templates.
// The defaults stay in the template. Overrides are plain text, never HTML.
export const copyKeys = Object.freeze([
 'classic.title','classic.intro','classic.cta','classic.noteRightTitle','classic.noteRightBody','classic.noteLeftTitle','classic.noteLeftBody',
 'editorial.eyebrow','editorial.title','editorial.titleLead','editorial.titleTail','editorial.intro','editorial.cta','editorial.stepsTitle',
 ...Array.from({length:4},(_,i)=>['editorial.step'+i+'Title','editorial.step'+i+'Body']).flat(),
 ...Array.from({length:3},(_,i)=>['story.label'+i,'story.title'+i,'story.body'+i,'story.cta'+i]).flat(),
 'gallery.photos','gallery.videos','gallery.title','packages.title','packages.intro','request.title','request.intro',
 ...Array.from({length:7},(_,i)=>'classic.chat'+i)
]);
const valid=new Set(copyKeys);
export const copyLimit=key=>key.includes('Title')||/\.title|\.label|\.cta|\.eyebrow|gallery\./.test(key)?140:350;
export function sanitizeCopy(value,fail){
 const out={};if(value==null)return out;
 if(typeof value!=='object'||Array.isArray(value)||Object.keys(value).length>copyKeys.length){if(fail)fail('نصوص الموقع غير صالحة');return out}
 for(const [key,raw] of Object.entries(value)){
  if(!valid.has(key)||typeof raw!=='string'||raw.length>copyLimit(key)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202e\u2066-\u2069<>]/u.test(raw)){if(fail)fail('نص غير صالح: '+key);continue;}
  if(raw.trim())out[key]=raw.trim();
 }return out;
}
export function copyValue(site,key){return site?.copy?.[key]||''}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const path='m14 5 5 5M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20Z';
export function copyHTML(site,key,defaultHtml,label,lines=false){
 const custom=copyValue(site,key);let html=custom?custom.split('\n').map(t=>lines?'<span class="pyramid-line">'+esc(t)+'</span>':esc(t)).join(lines?' ':'<br>'):defaultHtml;
 if(!site?.editorDraft)return html;
 return '<span class="site-inline-text site-copy-text" data-inline-field="copy.'+key+'" data-inline-label="'+esc(label)+'"><span class="site-inline-value">'+html+'</span><button type="button" class="site-pencil" aria-label="تعديل '+esc(label)+'" data-inline-pencil="copy.'+key+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg></button></span>';
}
export function copyNode(r,site,key,defaultNode,label,decorate=x=>x){
 const custom=copyValue(site,key),value=custom?custom.split('\n').map((line,i)=>r.jsxs('span',{className:'site-copy-line',children:[i>0&&r.jsx('br',{}),line]},i)):defaultNode;
 if(!site?.editorDraft)return decorate(value);
 return r.jsxs('span',{className:'site-inline-text site-copy-text','data-inline-field':'copy.'+key,'data-inline-label':label,children:[
  r.jsx('span',{className:'site-inline-value',children:decorate(value)}),
  r.jsx('button',{type:'button',className:'site-pencil','data-inline-pencil':'copy.'+key,'aria-label':'تعديل '+label,title:'تعديل '+label,children:r.jsx('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,children:r.jsx('path',{d:path})})})
 ]});
}
