// Generic monochrome social marks, drawn as lightweight vector icons.
// The Sara sample deliberately previews the marks without fictional account URLs.
const platforms = [
 {key:"instagram",label:"Instagram",svg:'<rect x="3.1" y="3.1" width="17.8" height="17.8" rx="5.3"/><circle cx="12" cy="12" r="4"/><circle cx="17.35" cy="6.65" r=".8" fill="currentColor" stroke="none"/>'},
 {key:"snapchat",label:"Snapchat",svg:'<path d="M12 3.6c-3 0-4.9 2.1-4.9 5.1l.1 2.6-2.1.9c-.8.4-.5 1.2.3 1.5l1.5.5c-.8 1.7-2 2.7-3.7 3.2l2.6.6.8 1.7c2.3-.2 2.9 1.2 5.4 1.2s3.1-1.4 5.4-1.2l.8-1.7 2.6-.6c-1.7-.5-2.9-1.5-3.7-3.2l1.5-.5c.8-.3 1.1-1.1.3-1.5l-2.1-.9.1-2.6c0-3-1.9-5.1-4.9-5.1z"/>'},
 {key:"tiktok",label:"TikTok",svg:'<path d="M14 3.4v11.5a4.3 4.3 0 1 1-4.3-4.3h1.2m3.1-7.2c.6 3.7 2.8 5.4 6.3 5.7"/>'},
 {key:"youtube",label:"YouTube",svg:'<rect x="2.8" y="5.3" width="18.4" height="13.4" rx="4.1"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>'}
];
const domains={instagram:["instagram.com","www.instagram.com","m.instagram.com"],snapchat:["snapchat.com","www.snapchat.com","t.snapchat.com"],tiktok:["tiktok.com","www.tiktok.com","m.tiktok.com","vm.tiktok.com","vt.tiktok.com"],youtube:["youtube.com","www.youtube.com","m.youtube.com","youtu.be"]};
export function safeSocialUrl(key,raw){
 if(typeof raw!=="string"||!raw.trim()||!domains[key])return "";
 try{const url=new URL(raw);const host=url.hostname.toLowerCase();const allowed=domains[key];
  return url.protocol==="https:"&&!url.username&&!url.password&&!url.port&&allowed.includes(host)?url.href:"";
 }catch{return "";}
}
export function personalSocialIcons(r,site,{inline=false}={}){
 const preview=site?.editorDraft||(site?.slug==="sara"&&site?.profileAction==="getExamplePhotographer");
 const links=site?.socialLinks||{};
 const list=platforms.flatMap(p=>{
   const href=safeSocialUrl(p.key,links[p.key]);if(!href&&!preview)return [];
   const icon=r.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.65",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true,dangerouslySetInnerHTML:{__html:p.svg}});
   const attrs={className:"personal-social-icon social-"+p.key,"aria-label":p.label,title:href?p.label:p.label+" — نموذج للعرض فقط",children:icon};
   if(site?.editorDraft)return [r.jsx("span",{...attrs,role:"img",title:p.label},p.key)];
   return [href?r.jsx("a",{...attrs,href,target:"_blank",rel:"noopener noreferrer nofollow"},p.key):r.jsx("span",{...attrs,role:"img"},p.key)];
 });
 if(!list.length)return null;
 return r.jsx("div",{className:inline?"profile-social-row":"personal-social-row",role:"group","aria-label":preview?"حسابات التواصل الاجتماعي — نموذج تجريبي للعرض":"حسابات التواصل الاجتماعي",children:list});
}
export function demoSocialIcons(r){return personalSocialIcons(r,{slug:"sara",profileAction:"getExamplePhotographer"});}
