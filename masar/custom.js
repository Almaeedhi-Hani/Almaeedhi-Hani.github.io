'use strict';
const rf=$('#custom-form'),re=rf.elements,of=$('#offer-form'),oe=of.elements;
let offering=null;
for(const name of ['origin','destination'])re[name].replaceChildren(...cities.map(x=>new Option(x,x)));
const selectCities=()=>{re.origin.value=$('#from').value;re.destination.value=$('#to').value;};
const reqMeta=r=>`<p class="muted">${rideStore.formatDay(r.date)} · <bdi>${time(r.start)}</bdi> · ${r.qty} من الركاب · ${label(r)}</p>`;
function renderCustom(){
 const waiting=customStore.all().filter(r=>r.status==='open'&&customStore.upcoming(r));
 renderBookings();
 $('#custom-request-count').textContent=waiting.length+' بانتظار عرض';
 $('#captain-requests').innerHTML=waiting.length?waiting.map(r=>`<article class="custom-item"><div class="captain-ride-head"><h3>${esc(r.from)} إلى ${esc(r.to)}</h3><span class="status-tag" data-state="pending">طلب جديد</span></div>${reqMeta(r)}<div class="captain-actions"><button class="action" type="button" data-request="${esc(r.id)}">اعرض سعرًا</button></div></article>`).join(''):'<p class="muted booking-empty">يظهر هنا طلب الراكب بعد إرساله من واجهة الراكب.</p>';
}
let customDayMode='1';
const customCities={origin:'الرياض',destination:'الدمام'};
const customTimeMinutes=()=>{const [h,m]=re.departure.value.split(':').map(Number);return h*60+m;};
const syncCustomCities=()=>{customCities.origin=re.origin.value;customCities.destination=re.destination.value;};
function paintCustomForm(){
 const qty=Number(re.qty.value)||1, minutes=customTimeMinutes(), clock=Number.isFinite(minutes)?riderClock(minutes):null;
 const dateValid=Number.isInteger(dayOffset(re.date.value))&&re.date.value>=re.date.min&&re.date.value<=re.date.max;
 $('#cr-date-panel').hidden=customDayMode!=='custom';
 for(const b of rf.querySelectorAll('[data-custom-day]')){
  b.setAttribute('aria-pressed',String(b.dataset.customDay===customDayMode));
  if(b.dataset.customDay==='custom'){
   b.setAttribute('aria-expanded',String(customDayMode==='custom'));
   b.textContent=customDayMode==='custom'&&dateValid?riderDate(re.date.value):'تاريخ آخر';
  }
 }
 rf.querySelector('[data-custom-qty="-1"]').disabled=qty<=1;
 rf.querySelector('[data-custom-qty="1"]').disabled=qty>=4;
 rf.querySelector('[data-custom-time="-1"]').disabled=minutes<=0;
 rf.querySelector('[data-custom-time="1"]').disabled=minutes>=1439;
 $('#cr-count').textContent=qty;
 $('#cr-time-text').innerHTML=clock?`<span class="rp-slot rp-sun">${clock.day?riderGlyph('sun'):''}</span><span class="rp-clock"><bdi dir="ltr">${clock.text}</bdi> <span>${clock.suffix}</span></span><span class="rp-slot rp-moon">${clock.day?'':riderGlyph('moon')}</span>`:'اختر الوقت';
 $('#cr-route').textContent=re.origin.value+' ← '+re.destination.value;
 $('#cr-summary').textContent=[dateValid?riderDate(re.date.value):'اختر التاريخ',clock?clock.text+' '+clock.suffix:'اختر الوقت',qty===1?'راكب واحد':qty===2?'راكبان':qty+' ركاب',label({kind:re.kind.value})].join(' · ');
}
$('#custom-start').addEventListener('click',()=>{
 rf.reset();selectCities();syncCustomCities();re.qty.value=String(Math.min(4,Number($('#qty').value)||1));if(state.filter==='car')re.kind.value='car';
 re.date.min=rideStore.dayKey(0);re.date.max=rideStore.dayKey(30);
 const choice=$('#when').value, picked=choice==='custom'?$('#ph-date').value:rideStore.dayKey(Number(choice)||0);
 re.date.value=Number.isInteger(dayOffset(picked))&&picked>=re.date.min&&picked<=re.date.max?picked:rideStore.dayKey(1);
 customDayMode=re.date.value===rideStore.dayKey(0)?'0':re.date.value===rideStore.dayKey(1)?'1':'custom';
 $('#custom-error').textContent='';paintCustomForm();$('#custom-dialog').showModal();
});
$('#custom-swap').addEventListener('click',()=>{
 [re.origin.value,re.destination.value]=[re.destination.value,re.origin.value];syncCustomCities();paintCustomForm();
});
rf.addEventListener('input',paintCustomForm);
rf.addEventListener('change',e=>{
 const name=e.target.name;
 if(name==='origin'||name==='destination'){
  const other=name==='origin'?'destination':'origin';
  if(re[name].value===re[other].value)re[other].value=customCities[name];
  syncCustomCities();
 }
 if(name==='date')customDayMode='custom';
 paintCustomForm();
});
rf.addEventListener('click',e=>{
 const btn=e.target.closest('[data-custom-day], [data-custom-time], [data-custom-qty]');
 if(!btn||btn.disabled)return;
 const {customDay,customTime,customQty}=btn.dataset;
 if(customDay){
  customDayMode=customDay;
  if(customDay!=='custom')re.date.value=rideStore.dayKey(Number(customDay));
  paintCustomForm();
  if(customDay==='custom'){re.date.focus();try{re.date.showPicker?.();}catch{}}
 }else if(customTime){
  const now=customTimeMinutes(), minutes=Math.max(0,Math.min(1439,(Number.isFinite(now)?now:1110)+30*Number(customTime)));
  re.departure.value=time(minutes);paintCustomForm();
 }else if(customQty){
  re.qty.value=String(Math.max(1,Math.min(4,(Number(re.qty.value)||1)+Number(customQty))));paintCustomForm();
 }
});
rf.addEventListener('submit',e=>{
 e.preventDefault();const start=customTimeMinutes();
 const r=customStore.create({from:re.origin.value,to:re.destination.value,date:re.date.value,start,qty:+re.qty.value,kind:re.kind.value},rideStore);
 if(!r||r==='duplicate'){$('#custom-error').textContent=r==='duplicate'?'عندك طلب مطابق ما زال مفتوحًا.':'اختر مدينتين مختلفتين وموعدًا قادمًا خلال ٣٠ يومًا.';return;}
 $('#custom-dialog').close();bookingPane='current';renderCustom();$('#custom-status').textContent='انرسل طلبك التجريبي إلى لوحة الكابتن.';$('#demo-bookings').scrollIntoView({block:'start'});ridePush.notify();
});
$('#captain-requests').addEventListener('click',e=>{
 const b=e.target.closest('[data-request]'),r=b&&customStore.by(b.dataset.request);if(!r||r.status!=='open')return;
 offering=r.id;of.reset();$('#offer-error').textContent='';$('#offer-context').textContent=r.from+' إلى '+r.to+' · '+rideStore.formatDay(r.date)+'، '+time(r.start)+' · '+r.qty+' من الركاب';$('#offer-fare-label').textContent=r.kind==='seat'?'سعر المقعد (ر.س)':'إجمالي السيارة (ر.س)';$('#offer-dialog').showModal();
});
of.addEventListener('submit',e=>{
 e.preventDefault();if(!customStore.offer(offering,+oe.fee.value,oe.pickup.value)){$('#offer-error').textContent='تعذّر إرسال العرض. راجع السعر ونقطة التجمع.';return;}
 $('#offer-dialog').close();renderCustom();$('#captain-status').textContent='أُرسل العرض التجريبي، ويظهر الآن في «حجوزاتي».';ridePush.notify();
});
$('#demo-bookings').addEventListener('click',e=>{
 const b=e.target.closest('[data-custom-action]');if(!b)return;
 const r=customStore.by(b.dataset.request);if(!r)return;
 if(b.dataset.customAction==='cancel'){
  review('إلغاء الطلب المخصص','سيسحب طلب '+r.from+' إلى '+r.to+' قبل الحجز.','أكد إلغاء الطلب',()=>{if(customStore.cancel(r.id)){renderCustom();$('#custom-status').textContent='أُلغي الطلب المخصص.';}});return;
 }
 const t=customStore.rideFor(r.id);
 if(t)openRide(t,{from:r.from,to:r.to,qty:r.qty,customDate:rideStore.formatDay(r.date)},r.id);
});
renderCustom();
