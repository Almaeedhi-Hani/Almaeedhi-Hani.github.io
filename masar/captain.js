'use strict';
const driver=$('#captain-form'), fields=driver.elements, editor=$('#captain-editor');
let editing=null, pending=null;
for(const key of ['origin','destination'])fields[key].replaceChildren(...cities.map(c=>new Option(c,c)));
const captainIcons={
 route:'M19 12H5m6 6-6-6 6-6',
 date:'M5 5h14v15H5zM8 3v4m8-4v4M5 9h14',
 time:'M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
 pin:'M12 21s6-5 6-11a6 6 0 0 0-12 0c0 6 6 11 6 11Zm2-11a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 user:'M5 20v-2c0-3 3-5 7-5s7 2 7 5v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'
};
const captainIcon=n=>`<svg class="ct-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${captainIcons[n]}"/></svg>`;
const captainMoney=n=>`${new Intl.NumberFormat('en-SA',{maximumFractionDigits:0}).format(n)} ر.س`;
const captainDay=d=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(d+'T00:00:00Z'));
const captainPast=t=>t.status==='cancelled'||t.status==='completed'||(t.status!=='started'&&t.date<rideStore.dayKey(0));
function captainPill(t){
 const statuses={started:['جارية الآن','live'],completed:['مكتملة','off'],cancelled:['ملغاة','off']};
 const [title,kind]=statuses[t.status]??(captainPast(t)?['انتهى الموعد','off']:t.status==='closed'?['الحجز مغلق','closed']:rideStore.free(t)?['الحجز مفتوح','open']:['مكتملة الحجز','closed']);
 return `<span class="ct-pill ct-pill-${kind}">${title}</span>`;
}
function captainCard(t){
 const id=esc(t.id), started=t.status==='started', manage=rideStore.manageable(t)&&!captainPast(t), roster=rideStore.active(t);
 const used=rideStore.used(t), full=roster.some(b=>b.kind==='car'), occupied=full?t.cap:used, left=rideStore.free(t);
 const seatLabel=`${used} من ${t.cap} محجوزة${manage&&!left?' · مكتملة الحجز':manage&&t.status==='open'&&left<=2?' · المتاح '+left:''}`;
 return `<article class="ct-card${started?' ct-live':''}">
 <div class="ct-row"><h4>${esc(t.from)} <span class="sr-only">إلى</span>${captainIcon('route')} ${esc(t.to)}</h4>${captainPill(t)}</div>
 <div class="ct-meta"><span>${captainIcon('date')}${captainDay(t.date)}</span><span>${captainIcon('time')}<bdi>${time(t.start)}</bdi></span><span>${captainIcon('pin')}${esc(t.pickup||'نقطة تجمع محددة')}</span></div>
 <div class="ct-row ct-seats"><span>المقاعد</span><span>${full?'السيارة محجوزة بالكامل':seatLabel}</span></div>
 <div class="ct-bar" aria-hidden="true">${Array.from({length:t.cap},(_,i)=>`<span${i<occupied?' class="ct-filled"':''}></span>`).join('')}</div>
 ${t.kind!=='car'?`<div class="ct-price ct-row"><span>سعر المقعد</span><strong>${captainMoney(t.fee)}</strong></div>`:''}
 ${roster.length?`<p class="ct-subtitle">الحجوزات · ${roster.length}</p><ul class="captain-roster ct-roster" aria-label="الركاب">${roster.map(b=>{const name=rideStore.riderName(t,b);return `<li><div class="ct-row"><span class="ct-rider">${captainIcon('user')}${esc(name)}</span>${manage?`<button type="button" class="roster-cancel" data-task="cancel-rider" data-book="${esc(b.id)}" data-id="${id}" aria-label="إلغاء حجز ${esc(name)}">×</button>`:''}</div><div class="ct-row ct-bill"><span>${b.qty===1?'1 راكب':b.qty+' ركاب'}</span><span>الإجمالي <b>${captainMoney(b.total)}</b></span></div></li>`;}).join('')}</ul>`:''}
 ${started?`<div class="ct-actions"><button class="action" data-task="complete" data-id="${id}" type="button">إنهاء الرحلة</button></div>`:manage?`<div class="ct-actions"><button class="action" data-task="depart" data-id="${id}" type="button">بدء الرحلة</button><button class="detail" data-task="toggle" data-id="${id}" type="button">${t.status==='open'?'أقفل الحجز':'افتح الحجز'}</button></div><div class="ct-links">${!t.sample?`<button class="ct-edit" data-task="edit" data-id="${id}" type="button">تعديل الرحلة</button>`:''}<button class="ct-cancel" data-task="cancel" data-id="${id}" type="button">إلغاء الرحلة بالكامل</button></div>`:''}
 </article>`;
}
function renderCaptain(){
 const trips=rideStore.all(), current=trips.filter(t=>!captainPast(t)).sort((a,b)=>Number(b.status==='started')-Number(a.status==='started')), past=trips.filter(captainPast);
 const open=current.filter(t=>t.status==='open'&&rideStore.remaining(t)>0);
 $('#captain-metrics').innerHTML=[[open.length,'رحلات مفتوحة'],[current.reduce((a,t)=>a+rideStore.active(t).length,0),'حجوزات'],[open.reduce((a,t)=>a+rideStore.free(t),0),'مقاعد متاحة']].map(([n,l])=>`<div><strong>${n}</strong><span>${l}</span></div>`).join('');
 $('#captain-trips').innerHTML=`<h3 class="ct-section">الرحلات الحالية · ${current.length}</h3>`+(current.length?current.map(captainCard).join(''):`<div class="ct-card ct-empty"><p>لا توجد رحلات حالية. انشر رحلة جديدة لتبدأ استقبال الحجوزات.</p><button class="detail" data-task="sample" type="button">عبّئ مثال الرياض والدمام</button></div>`)+(past.length?`<h3 class="ct-section">السابقة · ${past.length}</h3><div class="ct-history">${past.map(t=>`<div class="ct-row ct-past"><div><strong>${esc(t.from)} <span class="sr-only">إلى</span>${captainIcon('route')} ${esc(t.to)}</strong><p>${captainDay(t.date)} · <bdi>${time(t.start)}</bdi>${t.pickup?' · '+esc(t.pickup):''}${t.kind!=='car'?' · '+captainMoney(t.fee):''}</p></div>${captainPill(t)}</div>`).join('')}</div>`:'');
}
function mode(captain){
 $('#rider-view').hidden=captain;$('#captain-view').hidden=!captain;
 $('#rider-mode').setAttribute('aria-pressed',String(!captain));$('#captain-mode').setAttribute('aria-pressed',String(captain));
 if(captain){renderCaptain();if(typeof renderCustom==='function')renderCustom();$('#captain-title').focus({preventScroll:true});}else render();
 window.scrollTo(0,0);
}

function editTrip(t=null,sample=false){
 editing=t?.id??null;driver.reset();editor.hidden=false;
 fields.origin.value=t?.from??'الرياض';fields.destination.value=t?.to??'الدمام';
 fields.day.value=t?([0,1,2].find(d=>rideStore.dayKey(d)===t.date)??1):1;
 fields.departure.value=t?time(t.start):'18:30';fields.pickup.value=t?.pickup??(sample?'محطة قطار الرياض':'');
 fields.capacity.value=t?.cap??3;fields.fee.value=t&&t.kind!=='car'?t.fee:95;fields.fullFare.value=t?.kind==='car'?t.fee:t?.fullFee??399;
 const held=t?rideStore.active(t):[];
 for(const k of ['origin','destination'])fields[k].disabled=held.length>0;
 fields.fee.disabled=held.some(b=>b.kind==='seat');fields.fullFare.disabled=held.some(b=>b.kind==='car');
 $('#trip-edit-title').textContent=t?'تعديل الرحلة':'أضف رحلة';$('#captain-error').textContent='';
 $('#trip-edit-title').focus();
}
function review(title,body,button,callback,compact=false){
 $('#captain-dialog-title').textContent=title;$('#captain-dialog-text').textContent=body;$('#captain-dialog-confirm').textContent=button;pending=callback;$('#captain-dialog').classList.toggle('captain-confirm-compact',compact);$('#captain-dialog').showModal();
}
$('#captain-dialog-confirm').addEventListener('click',()=>{const action=pending;pending=null;$('#captain-dialog').close();action?.();});
$('#captain-dialog').addEventListener('close',()=>{pending=null;});
driver.addEventListener('submit',e=>{
 e.preventDefault();const [h,m]=fields.departure.value.split(':').map(Number);
 const x={from:fields.origin.value,to:fields.destination.value,date:rideStore.dayKey(+fields.day.value),start:h*60+m,pickup:fields.pickup.value.trim(),kind:'both',cap:+fields.capacity.value,fee:+fields.fee.value,fullFee:+fields.fullFare.value};
 const id=editing, old=rideStore.by(id);
 if(x.from===x.to||!x.pickup||old&&x.cap<rideStore.used(old)){$('#captain-error').textContent=x.from===x.to?'اختر مدينة وصول مختلفة.':!x.pickup?'اكتب نقطة التجمع.':'لا تقلل السعة عن عدد المقاعد المحجوزة.';return;}
 $('#captain-error').textContent='';
 review(id?'راجع التعديل':'راجع رحلتك قبل النشر',x.from+' إلى '+x.to+' · '+rideStore.formatDay(x.date)+'، '+time(x.start)+'\nنقطة التجمع: '+x.pickup+'\n'+x.cap+' مقاعد · '+money(x.fee)+' للمقعد · '+money(x.fullFee)+' للسيارة كاملة'+(old?.bookings.length?'\nيتحدث تنبيه الراكب داخل هذا المتصفح عند تغيير تفاصيل الانطلاق.':''),id?'احفظ التعديل':'انشر الرحلة',()=>{
  const changed=old?.bookings.length&&['date','start','pickup'].some(k=>old[k]!==x[k]);
  const t=rideStore.upsert(x,id);if(!t){$('#captain-error').textContent='تعذّر الحفظ. راجع التفاصيل وحاول مرة ثانية.';return;}
  if(changed)ridePush.notify();
  editor.hidden=true;renderCaptain();$('#captain-status').textContent=id?'انحفظ تعديل الرحلة.':'نُشرت رحلتك في المعاينة. تقدر تشوفها في واجهة الراكب.';
  $('#captain-status').scrollIntoView({block:'nearest'});
 });
});
$('#captain-mode').addEventListener('click',()=>mode(true));$('#rider-mode').addEventListener('click',()=>mode(false));
$('#start-trip').addEventListener('click',()=>editTrip());$('#close-editor').addEventListener('click',()=>{editor.hidden=true;$('#start-trip').focus();});

$('#captain-trips').addEventListener('click',e=>{
 const b=e.target.closest('[data-task]');if(!b)return;
 const a=b.dataset.task,t=rideStore.by(b.dataset.id);
 if(a==='sample'){editTrip(null,true);return;}if(!t)return;
 if(a==='complete'){
  if(!rideStore.status(t.id,'completed'))return;
  renderCaptain();$('#captain-status').textContent='انتهت الرحلة وانتقلت إلى السابقة.';return;
 }
 if(!rideStore.manageable(t)||t.date<rideStore.dayKey(0))return;
 if(a==='cancel-rider'){
  const booking=rideStore.active(t).find(x=>x.id===b.dataset.book);
  if(!booking)return;
  const name=rideStore.riderName(t,booking);
  review('إلغاء حجز '+name+'؟','سيُلغى حجز '+name+' ويُزال من قائمة الركاب. بقية الحجوزات ما تتغيّر.','موافق',()=>{
   if(!rideStore.cancelByCaptain(t.id,booking.id))return;
   renderCaptain();$('#captain-status').textContent='أُلغي حجز '+name+' فقط.';ridePush.notify();
  },true);return;
 }
 if(a==='depart'){
  if(!rideStore.status(t.id,'started'))return;
  if(editing===t.id)editor.hidden=true;
  renderCaptain();$('#captain-status').textContent='بدأت الرحلة وأُغلق الحجز.';return;
 }
 if(a==='edit'&&!t.sample){editTrip(t);return;}
 if(a==='toggle'){rideStore.status(t.id,t.status==='open'?'closed':'open');renderCaptain();$('#captain-status').textContent=t.status==='closed'?'قُفل الحجز. الحجوزات الموجودة باقية.':'فُتح الحجز من جديد.';return;}
 if(a==='cancel')review('إلغاء الرحلة بالكامل',t.from+' إلى '+t.to+' · لن تظهر هذه الرحلة في البحث. يظهر تنبيه للحاجزين في المعاينة.','أكد الإلغاء',()=>{rideStore.status(t.id,'cancelled');if(t.bookings.length)ridePush.notify();if(editing===t.id)editor.hidden=true;renderCaptain();$('#captain-status').textContent='أُلغيت الرحلة التجريبية.';});
});
$('#see-as-rider').addEventListener('click',()=>{
 const t=rideStore.all().find(r=>r.status==='open'&&rideStore.remaining(r)>0&&rideStore.free(r)&&[0,1,2].some(n=>rideStore.dayKey(n)===r.date));if(!t){mode(false);return;}
 $('#from').value=t.from;$('#to').value=t.to;$('#qty').value='1';$('#when').value=[0,1,2].find(n=>rideStore.dayKey(n)===t.date);
 state.filter='all';mode(false);submit(true);
});
