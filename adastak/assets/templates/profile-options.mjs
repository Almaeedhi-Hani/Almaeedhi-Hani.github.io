// Public presentation of the actual saved professional settings.
// Never fabricate specialties, prices or coverage in a personal profile.
const allowed=['أعراس','ملكة','شركات','منتجات','مونتاج'];
export function profileOptionView(profile={}){
 const specialties=Array.isArray(profile.specialties)?[...new Set(profile.specialties.filter(x=>allowed.includes(x)))]:[];
 const gender=profile.gender==='female'?'مصورة':profile.gender==='male'?'مصور':'';
 const price=Number(profile.priceFrom);
 return {specialties,gender,womenSection:profile.womenSection===true,price:Number.isFinite(price)&&price>0?price:null,bookingChoices:specialties.length?specialties:['غير محدد']};
}
export function profileOptionMarkup(r,profile,editorDraft=false){
 const view=profileOptionView(profile);
 return r.jsxs('div',{className:'profile-service-options','aria-label':'خدمات المصور',children:[
  r.jsxs('div',{className:'profile-service-chips',children:[
   view.gender?r.jsx('span',{className:'profile-service-chip profile-service-kind',children:view.gender}):null,
   ...view.specialties.map(x=>r.jsx('span',{className:'profile-service-chip',children:x},x)),
   view.womenSection?r.jsx('span',{className:'profile-service-chip profile-service-women',children:'قسم نسائي'}):null,
   editorDraft&&!view.specialties.length?r.jsx('span',{className:'profile-service-empty',children:'لم تُحدد تخصصات بعد'}):null
  ]}),
  view.price!==null?r.jsxs('p',{className:'profile-service-price',children:['الأسعار تبدأ من ',r.jsx('strong',{dir:'ltr',children:view.price.toLocaleString('en-US')}),' ر.س']}):editorDraft?r.jsx('p',{className:'profile-service-price',children:'حدد السعر المبدئي'}):null
 ]});
}
