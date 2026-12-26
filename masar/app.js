'use strict';
const $ = s => document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let activeRide=null, pendingCancel=null;
const cities=['الرياض','الدمام','جدة','المدينة','مكة'];
const data={
 'الدمام|الرياض':{fees:[89,109,399],duration:245},
 'المدينة|جدة':{fees:[85,105,379],duration:245},
 'جدة|مكة':{fees:[39,49,165],duration:85},
 'الرياض|جدة':{fees:[155,185,670],duration:540},
};
// These are existing demo routes, with direction explicit; a filter never creates a counterpart.
const demoDirections=new Set([
 'الرياض|الدمام','الدمام|الرياض','المدينة|جدة','جدة|المدينة',
 'جدة|مكة','مكة|جدة','الرياض|جدة','جدة|الرياض',
]);
const dates=['اليوم','بكرة','بعد بكرة'];
const state={from:'الرياض',to:'الدمام',day:1,qty:1,filter:'all',scope:'all'};
const money=n=>new Intl.NumberFormat('ar-SA',{maximumFractionDigits:0}).format(n)+' ر.س';
function duration(n){const h=Math.floor(n/60),m=n%60;return [h?h+' س':'',m?m+' د':''].filter(Boolean).join(' ');}
function price(t,qty){return t.fee*(t.kind==='seat'?qty:1);}
function getTrips(from,to,day){
 if(day>2||day<0)return [];
 if(!demoDirections.has(from+'|'+to))return [];
 const x=data[[from,to].sort().join('|')];if(!x)return [];
 const offsets=[420,960,1140].map((n,i)=>n+(day===0?30:day===2?i*20:0));
 return x.fees.slice(0,2).map((fee,i)=>({id:i,kind:'both',cap:[2,4][i],start:offsets[i],duration:x.duration+(i===1?15:0),fee:fee+(day===2?5:0),fullFee:x.fees[2]}));
}
function time(m){let bef=m%1440;return String(Math.floor(bef/60)).padStart(2,'0')+':'+String(bef%60).padStart(2,'0')+(m>=1440?' (+١)':'');}
const originDisplayOrder=['الرياض','المدينة','جدة','الدمام','مكة'];
function routePairs(day,scope,from,to,savedTrips){
 if(scope==='route')return [[from,to]];
 const pairs=new Map();
 const add=(a,b)=>{if(a!==b&&cities.includes(a)&&cities.includes(b))pairs.set(a+'|'+b,[a,b]);};
 for(const route of demoDirections)add(...route.split('|'));
 for(const t of savedTrips)if(!t.sample&&t.status==='open'&&t.date===day)add(t.from,t.to);
 return [...pairs.values()].filter(([,dest])=>scope!=='inbound'||dest===from);
}
function groupedTrips(trips){
 const groups=new Map();
 for(const t of trips){
  if(!groups.has(t.from))groups.set(t.from,[]);
  groups.get(t.from).push(t);
 }
 return originDisplayOrder.filter(c=>groups.has(c)).map(c=>[c,groups.get(c).sort((a,b)=>a.start-b.start)]);
}
function listing(){
 const date=rideStore.dayKey(state.day);
 return routePairs(date,state.scope,state.from,state.to,rideStore.all()).flatMap(([from,to])=>{
  const samples=getTrips(from,to,state.day).map(t=>{const id='s-'+[from,to,date,t.id].join('|'),saved=rideStore.by(id);
   return {...t,...(saved??{status:'open',bookings:[]}),kind:'both',fullFee:t.fullFee,cap:saved?.cap??t.cap,id,slot:t.id,date,from,to,pickup:'نقطة تجمع محددة'};
  }).filter(t=>rideStore.remaining(t)>0);
  return [...rideStore.visible(from,to,state.day),...samples];
 }).filter(t=>modes(t).some(k=>state.filter==='all'||k===state.filter));
}
function modes(t){return ['seat','car'].filter(k=>rideStore.allows(t,k,state.qty));}
function label(t){return t.kind==='seat'?'مقعد مشترك':t.kind==='car'?'سيارة كاملة':'مقعد أو سيارة كاملة';}
const riderDate=d=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(d+'T00:00:00Z'));
let bookingPane='current';
function bookingRoute(m){
 return `<div class="rp-route ph-booking-route">${riderTimeBlock(m.start,m.from,false)}<div class="rp-mid">${m.duration?duration(m.duration):''}<div class="rp-arrow" aria-hidden="true"></div></div>${riderTimeBlock(m.duration?m.start+m.duration:null,m.to,true)}</div>`;
}
function tripTicket(t,b){
 const past=rideStore.remaining(t)<=0, archived=rideStore.isArchived(t,b);
 const st=t.status==='cancelled'?'ألغى الكابتن الرحلة':b.status==='cancelled'?(b.cancelledBy==='captain'?'ألغى الكابتن حجزك':'ملغى'):t.status==='started'?'الرحلة جارية':t.status==='completed'?'مكتملة':past?'مضى موعد الانطلاق':({requested:'بانتظار قرار الكابتن',declined:'رفض الطلب · الحجز قائم'}[b.status]??'مؤكد');
 const tone=archived?'muted':b.status==='requested'||b.status==='declined'?'pending':'on';
 const way=!archived&&b.status==='confirmed'?rideStore.cancellation(t):'none';
 return `<article class="ph-ticket${t.custom?' ph-ticket-custom':''}"><div class="ph-ticket-row"><span>${t.custom?'طلب مخصص · ':''}${label({kind:b.kind??t.kind})}</span><span class="status-tag" data-state="${tone}">${st}</span></div>
 ${bookingRoute(t)}
 <div class="ph-ticket-meta"><span>${riderDate(t.date)}</span><span>${riderGlyph('pin')}${esc(t.pickup)}</span><span>${b.qty} ${b.qty===1?'راكب':'ركاب'}</span></div>
 <div class="ph-ticket-foot"><div><small>إجمالي الحجز</small><strong>${riderCash(b.total)}</strong></div>${way==='none'?'':`<button type="button" class="ph-cancel" data-cancel-book="${esc(b.id)}" data-cancel-trip="${esc(t.id)}" data-cancel-way="${way}">${way==='direct'?'إلغاء الحجز':'طلب إلغاء'}</button>`}</div>
 ${t.notice&&b.status!=='cancelled'?`<p class="ph-note">${esc(t.notice)}</p>`:''}</article>`;
}
function requestTicket(r){
 const archived=customStore.isArchived(r),offered=r.status==='offered'&&!archived;
 const status=r.status==='cancelled'?'طلب ملغى':archived?'انتهى موعد الطلب':offered?'وصلك عرض':'بانتظار عرض';
 const tone=archived?'muted':offered?'on':'pending';
 return `<article class="ph-ticket ph-ticket-custom"><div class="ph-ticket-row"><span>طلب مخصص · ${label(r)}</span><span class="status-tag" data-state="${tone}">${status}</span></div>
 ${bookingRoute(r)}
 <div class="ph-ticket-meta"><span>${riderDate(r.date)}</span><span>${r.qty} ${r.qty===1?'راكب':'ركاب'}</span>${offered?`<span>${riderGlyph('pin')}${esc(r.quote.pickup)}</span>`:''}</div>
 ${offered?`<div class="ph-ticket-foot"><div><small>إجمالي العرض</small><strong>${riderCash(r.quote.fee*(r.kind==='seat'?r.qty:1))}</strong></div><button type="button" class="detail" data-custom-action="book" data-request="${esc(r.id)}">راجع العرض واحجز</button></div>`:''}
 ${!archived?`<div class="ph-request-cancel"><button type="button" class="ph-cancel" data-custom-action="cancel" data-request="${esc(r.id)}">إلغاء الطلب</button></div>`:''}</article>`;
}
function renderBookings(){
 const bookings=$('#demo-bookings');
 const entries=[
  ...rideStore.all().flatMap(t=>t.bookings.map(b=>({created:b.createdAt??0,archived:rideStore.isArchived(t,b),card:tripTicket(t,b)}))),
  ...customStore.all().filter(r=>r.status!=='booked').map(r=>({created:r.createdAt??0,archived:customStore.isArchived(r),card:requestTicket(r)}))
 ].sort((a,b)=>b.created-a.created);
 const current=entries.filter(e=>!e.archived),past=entries.filter(e=>e.archived), shown=bookingPane==='past'?past:current;
 bookings.innerHTML=`<h2>حجوزاتي</h2><div class="ph-tabs" role="group" aria-label="حالة الحجوزات"><button type="button" aria-pressed="${bookingPane==='current'}" data-booking-pane="current">الحالية · ${current.length}</button><button type="button" aria-pressed="${bookingPane==='past'}" data-booking-pane="past">السابقة · ${past.length}</button></div><div class="ph-ticket-list">`+(shown.length?shown.map(e=>e.card).join(''):`<p class="ph-empty">${bookingPane==='past'?'لا توجد حجوزات سابقة بعد.':'لا توجد حجوزات حالية. ابحث عن رحلة لتبدأ.'}</p>`)+'</div>';
}
const railIndex=new Map(),reversedCities=new Set();
const localNumber=n=>new Intl.NumberFormat('en-SA').format(n);
function railMetrics(track){
 const cards=[...track.children];
 if(!cards.length)return {index:0,more:false,back:false};
 const view=track.getBoundingClientRect(),rects=cards.map(card=>card.getBoundingClientRect());
 if(!view.width)return {index:0,more:false,back:false};
 const first=rects[0],last=rects[rects.length-1],rtl=getComputedStyle(track).direction==='rtl';
 const index=rects.reduce((best,rect,i)=>Math.abs(rtl?view.right-rect.right:view.left-rect.left)<Math.abs(rtl?view.right-rects[best].right:view.left-rects[best].left)?i:best,0);
 return {index,more:rtl?last.left<view.left-3:last.right>view.right+3,back:rtl?first.right>view.right+3:first.left<view.left-3};
}
function refreshRail(track){
 const group=track.closest('.city-rail'),{index,more,back}=railMetrics(track),total=track.children.length;
 railIndex.set(group.dataset.city,index);
 const summary=group.querySelector('.rail-progress');
 summary.hidden=!more&&!back;
 group.querySelectorAll('.rp-dots span').forEach((dot,i)=>dot.classList.toggle('on',i===index));
 summary.textContent=more?'اسحب للمزيد · '+localNumber(index+1)+' من '+localNumber(total):localNumber(index+1)+' من '+localNumber(total);
}
function reverseCandidates(city,all){
 return all.filter(t=>t.to===city&&t.from!==city).sort((a,b)=>a.start-b.start);
}
function shownRails(all){
 if(state.scope==='inbound')return [{city:state.from,reversed:true,items:reverseCandidates(state.from,all)}];
 return groupedTrips(all).map(([city,original])=>{
  const reversed=state.scope==='all'&&reversedCities.has(city);
  return {city,reversed,items:reversed?reverseCandidates(city,all):original};
 });
}
function reverseButton(city,reversed=false){
 return `<button type="button" class="detail rail-reverse" data-reverse-origin="${esc(city)}" aria-pressed="${reversed}">${riderGlyph("exchange")}عكس المسار</button>`;
}
function reverseRail(city){
 if(state.scope==='route'||state.scope==='inbound'){
  state.scope=state.scope==='route'?'inbound':'route';
  railIndex.clear();
 }else{
  if(!originDisplayOrder.includes(city))return;
  if(reversedCities.has(city))reversedCities.delete(city);else reversedCities.add(city);
  railIndex.delete(city);
 }
 render();
 const targetCity=state.scope==='all'?city:state.from;
 $('#listing').querySelector?.(`[data-reverse-origin="${targetCity}"]`)?.focus({preventScroll:true});
}
const riderCardChoice=new Map();
const riderGlyphs={
 sun:'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 moon:'M20 15a8.3 8.3 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z',
 pin:'M12 21s6-5 6-11a6 6 0 0 0-12 0c0 6 6 11 6 11Zm2-11a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 exchange:'M4 8h15l-4-4m5 12H5l4 4'
};
const riderGlyph=(kind)=>`<svg class="rp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${riderGlyphs[kind]}"/></svg>`;
const riderCash=n=>new Intl.NumberFormat('en-SA',{maximumFractionDigits:0}).format(n)+' ر.س';
function riderClock(minutes){
 const h=Math.floor((minutes%1440)/60),m=minutes%60;
 return {text:(h%12||12)+':'+String(m).padStart(2,'0'),suffix:h<12?'ص':'م',day:h>=5&&h<17};
}
function riderTimeBlock(minutes,city,end){
 const clock=minutes==null?null:riderClock(minutes);
 return `<div class="rp-time${end?' rp-end':''}"><span class="rp-slot rp-sun">${clock?.day?riderGlyph('sun'):''}</span><div class="rp-clock">${clock?`<bdi dir="ltr">${clock.text}</bdi> <span>${clock.suffix}</span>`:'<span>غير محدد</span>'}</div><span class="rp-slot rp-moon">${clock&&!clock.day?riderGlyph('moon'):''}</span><small>${esc(city)}${minutes>=1440?' · اليوم التالي':''}</small></div>`;
}
function riderChoices(t){
 const saved=riderCardChoice.get(t.id);
 const options=modes(t).filter(k=>state.filter==='all'||k===state.filter);
 const max=Math.max(1,rideStore.free(t));
 const kind=options.includes(saved?.kind)?saved.kind:options[0];
 const qty=kind==='car'?Math.min(t.cap,saved?.qty??state.qty):Math.min(max,saved?.qty??state.qty);
 return {kind,qty,max,options};
}
function riderBookLabel(t,kind,qty){
 return (kind==='car'?'احجز السيارة كاملة':qty===1?'احجز مقعدًا':qty===2?'احجز مقعدين':'احجز '+qty+' مقاعد')+' · '+riderCash(rideStore.fare(t,kind)*(kind==='seat'?qty:1));
}
function riderChoiceCard(t,k,choice){
 const chosen=choice.kind===k, disabled=!choice.options.includes(k);
 return `<button class="rp-option" type="button" aria-pressed="${chosen}" ${disabled?'disabled':''} data-card-option="${k}"><small>${k==='seat'?'مقعد مشترك':'السيارة كاملة'}</small><strong>${riderCash(rideStore.fare(t,k))}</strong><span>${disabled?'غير متاحة':k==='seat'?'لكل راكب':'سعر ثابت'}</span></button>`;
}
function renderCard(t){
 const left=rideStore.free(t), h=Math.floor(t.start/60);
 const dayPart=h>=5&&h<12?'رحلة صباحية':h>=12&&h<17?'رحلة نهارية':h>=17&&h<21?'رحلة مسائية':'رحلة ليلية';
 const choice=riderChoices(t);
 const choices=['seat','car'].filter(k=>(t.kind==='both'||t.kind===k)&&(state.filter==='all'||state.filter===k));
 return `<article class="card rp-card" data-card-id="${esc(t.id)}">
 <div class="rp-top"><span class="rp-tag">${dayPart}</span><span class="rp-tag${left<=2?' rp-low':''}">${left===1?'بقي مقعد واحد':left===2?'بقي مقعدان':left+' مقاعد متاحة'}</span></div>
 <div class="rp-route">${riderTimeBlock(t.start,t.from,false)}<div class="rp-mid"><span>${t.duration?duration(t.duration):'المدة غير محددة'}</span><div class="rp-arrow" aria-hidden="true"></div></div>${riderTimeBlock(t.duration?t.start+t.duration:null,t.to,true)}</div>
 <p class="rp-pickup">${riderGlyph('pin')}${esc(t.pickup||'نقطة تجمع محددة')}</p>
 <div class="rp-opts" role="group" aria-label="نوع الحجز">${choices.map(k=>riderChoiceCard(t,k,choice)).join('')}</div>
 <div class="rp-step" data-card-stepper${choice.kind==='car'?' hidden':''}><span>عدد الركاب</span><div><button type="button" data-card-step="-1" aria-label="إنقاص عدد الركاب"${choice.qty<=1?' disabled':''}>−</button><output data-card-qty aria-live="polite">${choice.qty}</output><button type="button" data-card-step="1" aria-label="زيادة عدد الركاب"${choice.qty>=choice.max?' disabled':''}>+</button></div></div>
 <button class="rp-cta" type="button" data-trip="${esc(t.id)}">${riderBookLabel(t,choice.kind,choice.qty)}</button></article>`;
}
function updateRiderCard(node,t,choice){
 node.querySelectorAll('[data-card-option]').forEach(o=>o.setAttribute('aria-pressed',String(o.dataset.cardOption===choice.kind)));
 node.querySelector('[data-card-stepper]').hidden=choice.kind==='car';
 node.querySelector('[data-card-qty]').textContent=choice.qty;
 node.querySelector('[data-card-step="-1"]').disabled=choice.qty<=1;
 node.querySelector('[data-card-step="1"]').disabled=choice.qty>=choice.max;
 node.querySelector('[data-trip]').textContent=riderBookLabel(t,choice.kind,choice.qty);
}
function render(){
 const emptyCopy=state.qty>4?'رحلات المعاينة تستوعب حتى 4 ركاب في السيارة. جرّب عددًا أقل لعرض الرحلات.':'جرّب عدد ركاب أقل أو اعرض الرحلات من كل المدن.';
 $('#route').textContent=state.scope==='route'?state.from+' إلى '+state.to:state.scope==='inbound'?'رحلات إلى '+state.from:'الرحلات حسب مدينة الانطلاق';
 $('#browse-all').hidden=state.scope==='all';
 $('#date-line').textContent=dateDescription(state.day)+' · '+state.qty+' من الركاب';
 renderBookings();
 const trips=listing(),rails=shownRails(trips);
 $('#count').textContent=localNumber(rails.reduce((n,r)=>n+r.items.length,0))+' رحلات في المعاينة';
 for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===state.filter));
 const list=$('#listing');
 list.innerHTML=rails.length?rails.map(({city,items,reversed},i)=>`<section class="city-rail" data-city="${esc(city)}" aria-labelledby="rail-name-${i}"><header class="city-rail-head"><div><h3 id="rail-name-${i}">${reversed?'رحلات إلى ':'رحلات '}${esc(city)}</h3><span class="rail-progress" id="rail-hint-${i}" hidden></span></div>${reverseButton(city,reversed)}</header>${items.length?`<div class="city-track" tabindex="0" role="group" aria-labelledby="rail-name-${i}" aria-describedby="rail-hint-${i}">${items.map(renderCard).join('')}</div>${items.length>1?`<div class="rp-dots" aria-hidden="true">${items.map((_,j)=>`<span${j===0?' class="on"':''}></span>`).join('')}</div>`:''}`:'<p class="rail-empty">ما فيه رحلات متاحة بالاتجاه العكسي.</p>'}</section>`).join(''):`<div class="empty"><h3>ما فيه رحلة مطابقة في المعاينة</h3><p>${emptyCopy}</p>${state.scope==='route'?reverseButton(state.from):''}<button class="detail" id="reset" type="button">عرض الرحلات من كل المدن</button></div>`;
 for(const track of list.querySelectorAll('.city-track')){
  const old=railIndex.get(track.closest('.city-rail').dataset.city)||0;
  if(old>0){const target=track.children[Math.min(old,track.children.length-1)].getBoundingClientRect(),view=track.getBoundingClientRect(),rtl=getComputedStyle(track).direction==='rtl';track.scrollLeft+=rtl?target.right-view.right:target.left-view.left;}
  track.addEventListener('scroll',()=>refreshRail(track),{passive:true});
  refreshRail(track);
 }
}
function browseAll(){
 railIndex.clear();riderCardChoice.clear();reversedCities.clear();state.scope='all';$('#alert').textContent='';render();
}
const cityDraft={from:state.from,to:state.to};
const dateDescription=day=>dates[day]??riderDate(rideStore.dayKey(day));
const dayOffset=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)?Math.round((Date.parse(value+'T00:00:00Z')-Date.parse(rideStore.dayKey(0)+'T00:00:00Z'))/86400000):NaN;
function syncCityDraft(){for(const id of ['from','to'])cityDraft[id]=$('#'+id).value;}
function fillCities(){for(const id of ['from','to']){$('#'+id).replaceChildren(...cities.map(c=>new Option(c,c)));$('#'+id).value=state[id];}syncCityDraft();}
function syncHomeControls(){
 const d=$('#ph-date');d.min=rideStore.dayKey(0);
 const day=$('#when').value;
 $('#ph-date-panel').hidden=day!=='custom';
 $('#trip-form').querySelectorAll('[data-home-day]').forEach(b=>{
  b.setAttribute('aria-pressed',String(b.dataset.homeDay===day));
  if(b.dataset.homeDay==='custom')b.setAttribute('aria-expanded',String(day==='custom'));
 });
 const qty=Number($('#qty').value)||1;
 $('#ph-pax-count').textContent=qty;$('#ph-less').disabled=qty<=1;$('#ph-more').disabled=qty>=8;
}
function submit(scroll){
 const from=$('#from').value,to=$('#to').value;
 if(from===to){$('#alert').textContent='اختر مدينة وصول مختلفة عن مدينة الانطلاق.';$('#to').focus();return false;}
 const value=$('#when').value, day=value==='custom'?dayOffset($('#ph-date').value):Number(value);
 if(!Number.isInteger(day)||day<0){$('#alert').textContent='اختر تاريخ السفر من اليوم أو بعده.';$('#ph-date').focus();return false;}
 $('#alert').textContent='';railIndex.clear();riderCardChoice.clear();syncCityDraft();syncHomeControls();
 Object.assign(state,{from,to,day,qty:Number($('#qty').value)||1,scope:'route'});render();
 if(scroll)$('#results').scrollIntoView({block:'start'});return true;
}
function openRide(base,context=state,customId=null,kind=base.kind){
 const t={...base,kind,fee:rideStore.fare(base,kind)};
 activeRide={t,base,qty:context.qty,customId};
 const routeDate=context.customDate??dateDescription(context.day);
 $('#sheet-title').textContent=label(t)+' · '+context.from+' إلى '+context.to;
 $('#sheet-info').textContent=routeDate+'، '+time(t.start)+((t.captain||customId)?' · نقطة التجمع: '+t.pickup:' · '+duration(t.duration));
 $('#bill').innerHTML=`<li><span>عدد الركاب</span><b>${context.qty}</b></li><li><span>${t.kind==='seat'?'سعر المقعد':'سعر السيارة'}</span><b>${money(t.fee)}</b></li><li><span>الإجمالي التجريبي</span><b>${money(price(t,context.qty))}</b></li>`;
 $('#done').textContent='';$('#phone-error').textContent='';$('#rider-phone').value='';$('#rider-phone').removeAttribute('aria-invalid');$('#booking-confirm-form').hidden=false;$('#open-bookings').hidden=true;$('#confirm').disabled=false;$('#sheet').showModal();
}
fillCities();syncHomeControls();render();
$('#trip-form').addEventListener('submit',e=>{e.preventDefault();submit(true);});
$('#swap').addEventListener('click',()=>{[$('#from').value,$('#to').value]=[$('#to').value,$('#from').value];syncCityDraft();});
for(const id of ['from','to'])$('#'+id).addEventListener('change',()=>{
 const other=id==='from'?'to':'from';
 if($('#'+id).value===$('#'+other).value)$('#'+other).value=cityDraft[id];
 syncCityDraft();
});
$('#trip-form').addEventListener('click',e=>{
 const b=e.target.closest('[data-home-day]');
 if(!b)return;
 $('#when').value=b.dataset.homeDay;syncHomeControls();
 if(b.dataset.homeDay==='custom')$('#ph-date').focus();
});
for(const [id,delta] of [['ph-less',-1],['ph-more',1]])$('#'+id).addEventListener('click',()=>{
 const n=Number($('#qty').value)||1;
 $('#qty').value=String(Math.max(1,Math.min(8,n+delta)));syncHomeControls();
});
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;state.filter=b.dataset.filter;railIndex.clear();riderCardChoice.clear();render();});
$('#browse-all').addEventListener('click',browseAll);
window.addEventListener('resize',()=>document.querySelectorAll('.city-track').forEach(refreshRail));
$('#listing').addEventListener('click',e=>{
 const reverse=e.target.closest('[data-reverse-origin]');if(reverse){reverseRail(reverse.dataset.reverseOrigin);return;}
 const decision=e.target.closest('[data-card-option], [data-card-step]');
 if(decision){
  const node=decision.closest('[data-card-id]'), t=listing().find(item=>item.id===node?.dataset.cardId);
  if(!t||decision.disabled)return;
  const current=riderChoices(t), selected=decision.dataset.cardOption;
  if(selected&&current.options.includes(selected))riderCardChoice.set(t.id,{kind:selected,qty:current.qty});
  else if(!selected&&current.kind==='seat')riderCardChoice.set(t.id,{kind:'seat',qty:Math.max(1,Math.min(current.max,current.qty+Number(decision.dataset.cardStep)))});
  updateRiderCard(node,t,riderChoices(t));return;
 }
 const b=e.target.closest('[data-trip]');if(b){
  const t=listing().find(item=>item.id===b.dataset.trip);if(!t)return;
  const {kind,qty}=riderChoices(t);
  if(kind&&rideStore.allows(t,kind,qty))openRide(t,{...state,qty,from:t.from,to:t.to},null,kind);
  return;
 }
 if(e.target.closest('#reset')){state.qty=1;state.filter='all';$('#qty').value='1';browseAll();}
});
$('#sheet').addEventListener('close',()=>{$('#rider-phone').value='';activeRide=null;});
$('#fake-phone').addEventListener('click',()=>{$('#rider-phone').value='0500000000';$('#rider-phone').focus();});
$('#rider-phone').addEventListener('input',()=>{$('#phone-error').textContent='';$('#rider-phone').removeAttribute('aria-invalid');});
$('#open-bookings').addEventListener('click',()=>{bookingPane='current';renderBookings();$('#sheet').close();$('#demo-bookings').scrollIntoView({block:'start'});});
$('#booking-confirm-form').addEventListener('submit',e=>{
 e.preventDefault();if(!activeRide)return;const phone=$('#rider-phone');
 if(!rideStore.isPhone(phone.value)){$('#phone-error').textContent='أدخل رقم جوال سعودي بصيغة 05xxxxxxxx أو +9665xxxxxxxx قبل التأكيد.';phone.setAttribute('aria-invalid','true');phone.focus();return;}
 const {t,base,qty,customId}=activeRide;
 const ok=customId?customStore.book(customId,rideStore):t.captain?rideStore.reserve(t.id,qty,t.kind):rideStore.reserveSample(base,qty,t.kind);
 if(ok)bookingPane='current';
 $('#done').textContent=ok?'تأكد حجزك التجريبي. تقدر تديره من «حجوزاتي».':'الرحلة أو المقاعد المطلوبة لم تعد متاحة.';
 phone.value='';if(ok){$('#booking-confirm-form').hidden=true;$('#open-bookings').hidden=false;$('#open-bookings').focus();ridePush.notify();if(customId)renderCustom();}render();
});
$('#demo-bookings').addEventListener('click',e=>{
 const pane=e.target.closest('[data-booking-pane]');
 if(pane&&['current','past'].includes(pane.dataset.bookingPane)){
  bookingPane=pane.dataset.bookingPane;renderBookings();
  $('#demo-bookings').querySelector?.('[aria-pressed=true]')?.focus();return;
 }
 const b=e.target.closest('[data-cancel-book]');if(!b)return;
 pendingCancel=[b.dataset.cancelTrip,b.dataset.cancelBook,b.dataset.cancelWay];
 const direct=b.dataset.cancelWay==='direct';
 $('#cancel-booking-title').textContent=direct?'إلغاء الحجز':'طلب إلغاء للكابتن';
 $('#cancel-booking-copy').textContent=direct?'يلغى حجزك وتعود المقاعد للرحلة فورًا.':'الرحلة قريبة. يبقى حجزك قائمًا حتى يقبل الكابتن طلب الإلغاء.';
 $('#confirm-booking-cancel').textContent=direct?'أكد الإلغاء':'أرسل الطلب';
 $('#cancel-booking-dialog').showModal();
});
$('#confirm-booking-cancel').addEventListener('click',()=>{
 if(!pendingCancel)return;
 const result=rideStore.cancel(...pendingCancel);
 $('#cancel-booking-dialog').close();pendingCancel=null;render();
 $('#booking-status').textContent=result==='cancelled'?'أُلغي الحجز':result==='requested'?'أُرسل الطلب للكابتن':'تغيرت حالة الحجز. راجع الخيار الظاهر الآن.';
 if(result)ridePush.notify();
});
if(typeof module!=='undefined')module.exports={price,duration,time,getTrips,routePairs,groupedTrips,reverseCandidates};
