'use strict';
// Preview-only simulation; does not request browser permissions, subscribe, or contact a server.
const ridePush=(()=>{
 const on=document.querySelector('#push-on'),off=document.querySelector('#push-off'),test=document.querySelector('#push-test'),status=document.querySelector('#push-status'),badge=document.querySelector('#push-badge'),panel=document.querySelector('#push-panel');
 let enabled=false;
 if(location.hash==='#push-panel')panel.open=true;
 const render=()=>{
  on.hidden=enabled;off.hidden=!enabled;test.hidden=!enabled;on.disabled=false;
  badge.textContent=enabled?'محاكاة مفعّلة':'تجريبي';badge.dataset.state=enabled?'on':'off';
 };
 const say=text=>status.textContent=text;
 on.addEventListener('click',()=>{enabled=true;render();say('تفعّلت محاكاة الإشعارات في العرض فقط. لا يتم إرسال إشعارات حقيقية.');});
 off.addEventListener('click',()=>{enabled=false;render();say('توقفت محاكاة الإشعارات.');});
 test.addEventListener('click',()=>say('نجحت محاكاة تنبيه الرحلة. لا يوجد اتصال بخدمة خارجية.'));
 render();say('عرض تفاعلي للإشعارات دون طلب صلاحيات أو بيانات شخصية.');
 return {notify:()=>{if(enabled)say('وصل تنبيه تجريبي بشأن رحلة في هذه الجلسة.');}};
})();
