import {copyHTML,copyNode} from './personal-copy.mjs?v=139';
// Per-site template preview state, isolated from the main Adastak theme.
export function readTemplate(site) {
  if (!site) return "classic";
  if (!site.profileAction) return site.template === "editorial" ? "editorial" : "classic";
  const query = new URLSearchParams(location.search).get("template");
  if (query === "1" || query === "2") return query === "2" ? "editorial" : "classic";
  try { return localStorage.getItem("adastak-template:" + site.slug) === "editorial" ? "editorial" : "classic"; }
  catch { return "classic"; }
}
export function defaultPersonalTheme(template) { return template === "editorial" ? "orange" : "mint"; }
export function readTheme(site, template) {
  const fallback = site ? defaultPersonalTheme(template) : "white";
  if (site && !site.profileAction) return ["white","orange","mint","dark"].includes(site.theme) ? site.theme : fallback;
  try {
    const value = localStorage.getItem(site ? "adastak-theme:" + site.slug + ":" + template : "adastak-theme");
    return ["white","orange","mint","dark"].includes(value) ? value : fallback;
  } catch { return fallback; }
}
export function saveTheme(site, template, theme) {
  if (site && !site.profileAction) return;
  try { localStorage.setItem(site ? "adastak-theme:" + site.slug + ":" + template : "adastak-theme", theme); } catch {}
}
export function saveTemplate(site, template) {
  if (!site || !site.profileAction) return;
  try { localStorage.setItem("adastak-template:" + site.slug,template); } catch {}
  const url = new URL(location.href);
  url.searchParams.set("template", template === "editorial" ? "2" : "1");
  history.replaceState(null,"",url);
}
export const editorialThemes = [
  {id:"white",label:"اللون البنفسجي الفاتح",dot:"#bda4d6"},
  {id:"orange",label:"اللون الذهبي",dot:"#ffa300"},
  {id:"mint",label:"اللون الأخضر",dot:"#70a999"},
  {id:"dark",label:"الثيم الداكن",dot:"#23201b"}
];

// Personalise the existing approved phone/story illustration without changing
// their markup, geometry, media, animation or the original homepage.
// Profile names are untrusted member data; escape before inserting into the
// old static illustration HTML. Image URLs are restricted to site media routes.
const escape = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
export function validPersonalMedia(value,fallback) {
  // Paths produced by the authenticated site editor are same-origin.
  const path=String(value||"");
  return /^\/(?:api\/member\/site-editor\/media\/)?(?:personal-media|site-media|personal-site-media|portfolio)\/[a-zA-Z0-9/_-]+\.(?:jpg|jpeg|png|webp)$/i.test(path) ? path : fallback;
}
const female=site=>site.gender==="female"||(!site.gender&&site.slug==="sara");
export function personalOpeningMarkup(html,site) {
  if (!site) return html
    .replace("<h1>احجز موعدك الآن.<br>وراسل المصوّر.</h1>","<h1>موقعك الخاص.<br>لأعمالك وقصصك.</h1>")
    .replace("اختر مصوّرك، وشاهد أعماله وباقاته.<br>ثم راسله مباشرة عبر واتساب.","أنشئ موقعك، واعرض أعمالك وباقاتك.<br>وشارك رابطك الخاص مع عملائك.")
    .replace('<a href="#findPhotographer" class="opening-primary">راسل مصوّرك</a>','<a href="/?view=join" class="opening-primary">أنشئ موقعك الآن</a>')
    .replace("<strong>احجز موعدك الآن.</strong><small>تواصل مع المصور مباشرة.</small>","<strong>موقعك باسمك.</strong><small>اعرض أعمالك وشارك رابطك.</small>")
    .replace("<strong>مناسبتك تبدأ برسالة.</strong><small>اختر المصور المناسب لك.</small>","<strong>من أول رسالة إلى الحجز.</strong><small>عملاؤك يتواصلون معك مباشرة.</small>");
  const f=female(site),name=escape(site.name),avatar=validPersonalMedia(site.avatarUrl,site.demo?"/adastak/assets/photographer-crouch-CqxeVO1d.webp":"/adastak/assets/adastak-logo.png");
  let output=html.replace("<h1>احجز موعدك الآن.<br>وراسل المصوّر.</h1>",'<h1 class="pyramid-headline"><span>لحظاتك</span> <span>تستحق أن تُروى</span> <span>بعدسة تحفظ أجمل تفاصيلها</span></h1>')
    .replace("اختر مصوّرك، وشاهد أعماله وباقاته.<br>ثم راسله مباشرة عبر واتساب.",'<span class="pyramid-line">اكتشف أعمالي</span> <span class="pyramid-line">واختر الباقة المناسبة لمناسبتك.</span>')
    .replace("#findPhotographer","#personal-request")
    .replace("راسل مصوّرك","احجز موعدك")
    .replace("<b>المصوّر</b>",()=>"<b>"+name+"</b>")
    .replace('src="/adastak/assets/photographer-crouch-CqxeVO1d.webp" alt="" class="opening-chat-avatar"','src="'+escape(avatar)+'" alt="" class="opening-chat-avatar"')
    .replace("هل أنت متاح للتصوير؟",f?"هل أنتِ متاحة للتصوير؟":"هل أنت متاح للتصوير؟")
    .replace("نعم متاح.",f?"نعم متاحة.":"نعم متاح.")
    .replace("تواصل مع المصور مباشرة.",f?"تواصل مع المصورة مباشرة.":"تواصل مع المصور مباشرة.")
    .replace("اختر المصور المناسب لك.","اختر الباقة المناسبة لك.");
  // Only personal copy is customizable. System mockup timestamps/controls stay fixed.
  output=output.replace(/(<h1 class="pyramid-headline">)([\s\S]*?)(<\/h1>)/,(m,a,b,c)=>a+copyHTML(site,'classic.title',b,'العنوان الرئيسي',true)+c)
    .replace(/(<div class="opening-head">[\s\S]*?<p>)([\s\S]*?)(<\/p>)/,(m,a,b,c)=>a+copyHTML(site,'classic.intro',b,'وصف المقدمة',true)+c)
    .replace(/(<a href="#personal-request" class="opening-primary">)([^<]*)(<\/a>)/,(m,a,b,c)=>site.editorDraft?'<span class="opening-primary site-edit-cta">'+copyHTML(site,'classic.cta',b,'نص زر الحجز')+'</span>':a+copyHTML(site,'classic.cta',b,'نص زر الحجز')+c);
  for(const [side,key] of [['right','Right'],['left','Left']]){
    const pattern=new RegExp('(<div class="opening-note opening-note-'+side+'">[\\s\\S]*?<strong>)([^<]*)(</strong><small>)([^<]*)(</small>)');
    output=output.replace(pattern,(m,a,b,c,d,e)=>a+copyHTML(site,'classic.note'+key+'Title',b,'عنوان البطاقة')+c+copyHTML(site,'classic.note'+key+'Body',d,'وصف البطاقة')+e);
  }
  let chatIndex=0;
  output=output.replace(/(data-chat-message><p>)([^<]*)(<\/p>)/g,(m,a,b,c)=>a+copyHTML(site,'classic.chat'+(chatIndex++),b,'رسالة المحادثة')+c);
  return output;
}
export function personalStoryMarkup(html,site) {
  if (!site) return html;
  let output=html.replace("عدستك للمصورين","خدمة صور المناسبات")
    .replace("صوّر. ونحن نرتّب الصور.",'<span class="pyramid-line">مناسبتك</span> <span class="pyramid-line">وصورها مرتبة دائمًا</span>')
    .replace("ارفع صور المناسبة دفعة واحدة، ودع عدستك تفهرس الوجوه داخل الصور.",'<span class="pyramid-line">تُرفع الصور إلى عدستك</span> <span class="pyramid-line">لتصبح جاهزة للبحث والتسليم.</span>')
    .replace("QR للجميع، وصور خاصة لكل ضيف.",'<span class="pyramid-line">QR للجميع</span> <span class="pyramid-line">وصور خاصة لكل ضيف.</span>')
    .replace("لكل ضيف، صوره.",'<span class="pyramid-line">سيلفي واحد</span> <span class="pyramid-line">وصور خاصة بكل ضيف.</span>')
    .replaceAll('href="/adastak/events.html" class="story-skip">انتقل إلى مناسباتي','href="#personal-request" class="story-skip">استفسر عن الخدمة');
  return output;
}

// Native portfolio-specific content and original assets; not the reference
// site's images, logo, source code or educational-service content.
export function editorialHero(r,site) {
  const oldTitle=site.copy?.['editorial.title'];
  const [lead,...rest]=oldTitle?oldTitle.split('\n'):['لحظات تستحق','أن تبقى معك'];
  const tail=rest.join('\n');
  const titleLead=copyNode(r,site,"editorial.titleLead",lead,"السطر الأول من العنوان",value=>r.jsx("mark",{children:value}));
  const titleTail=copyNode(r,site,"editorial.titleTail",tail,"السطر الثاني من العنوان");
  return r.jsxs("section",{className:"editorial-hero","aria-label":"تصوير المناسبات",children:[
    r.jsx("div",{className:"editorial-hero-pattern","aria-hidden":true,children:Array.from({length:6},(_,i)=>r.jsx("span",{children:"تصوير  •  لحظات  •  تفاصيل"},i))}),
    r.jsx("div",{className:"editorial-hero-image",children:r.jsx("img",{src:validPersonalMedia(site.coverUrl,site.demo?"/adastak/assets/female-reception-Dy-fn3ym.jpg":"/adastak/assets/lens-BPhMoIeN.webp"),alt:site.coverUrl?"غلاف المصور":"غلاف توضيحي للتصوير",loading:"eager"})}),
    r.jsxs("div",{className:"editorial-hero-panel",children:[
      r.jsx("p",{className:"editorial-eyebrow",children:copyNode(r,site,"editorial.eyebrow","تصوير المناسبات باهتمام بكل التفاصيل","النص التعريفي")}),
      r.jsxs("h1",{children:[titleLead,(tail||site.copy?.["editorial.titleTail"]||site.editorDraft)?r.jsx("br",{}):null,titleTail]}),
      r.jsx("p",{className:"editorial-intro",children:copyNode(r,site,"editorial.intro",site.name+" — تصفّح أعمالي وباقاتي واحجز موعد مناسبتك.","وصف المقدمة")}),
      site.editorDraft?r.jsx("div",{className:"editorial-cta-edit",children:copyNode(r,site,"editorial.cta","احجز موعدك الآن","نص زر الحجز",value=>r.jsx("span",{className:"editorial-primary",children:value}))}):r.jsx("a",{href:"#personal-request",className:"editorial-primary",children:copyNode(r,site,"editorial.cta","احجز موعدك الآن","نص زر الحجز")})
    ]})
  ]})
}
const steps = [
  {icon:"M3 5h18v14H3z M3 15l5-5 4 4 3-3 6 6 M16 8h.1",name:"شاهد أعمالي",body:"تصفّح معرض التصوير لاختيار الأسلوب الأقرب لك."},
  {icon:"M4 5h16v14H4z M8 3v4 M16 3v4 M4 9h16 M8 13h3 M8 16h6",name:"اختر الباقة",body:"تعرّف على تفاصيل التصوير المتاحة قبل التواصل."},
  {icon:"M4 5h16v12H9l-5 4z M8 10h8 M8 13h5",name:"تواصل معي",body:"حدّد المناسبة والتاريخ والمدة وأرسل تفاصيل طلبك."},
  {icon:"M3 7h5l2-3h4l2 3h5v13H3z M12 10a4 4 0 1 0 0 8a4 4 0 0 0 0-8",name:"استمتع بمناسبتك",body:"اسأل عن خيار تسليم صور الضيوف بطريقة عدستك."}
];
export function editorialSteps(r,site){
  return r.jsxs("section",{className:"editorial-steps",children:[
    r.jsx("h2",{children:copyNode(r,site,"editorial.stepsTitle","من أول رسالة إلى أجمل ذكرى","عنوان الخطوات")}),
    r.jsx("div",{className:"editorial-step-grid",children:steps.map((step,i)=>r.jsxs("article",{className:"editorial-step",children:[
      r.jsx("span",{className:"editorial-step-icon",children:r.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.45,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true,children:r.jsx("path",{d:step.icon})})}),
      r.jsx("span",{className:"editorial-step-number","aria-hidden":true,children:i+1}),
      r.jsx("h3",{children:copyNode(r,site,"editorial.step"+i+"Title",step.name,"عنوان البطاقة")}),
      r.jsx("p",{children:copyNode(r,site,"editorial.step"+i+"Body",step.body,"شرح البطاقة")})
    ]},step.name))})
  ]});
}
