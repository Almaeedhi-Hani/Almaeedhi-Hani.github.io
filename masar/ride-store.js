'use strict';
const rideStore = (() => {
 const key='masaar-portfolio-demo-captain-v1';
 let trips=[];try{const x=JSON.parse(localStorage.getItem(key));if(Array.isArray(x))trips=x;}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(trips));}catch{}};
 const dayKey=n=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()+n*86400000));
 const formatDay=d=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(d+'T00:00:00Z'));
 const demoNames=['عبدالله','نورة','سارة','محمد'];
 const riderName=(t,b)=>demoNames.includes(b.demoName)?b.demoName:(demoNames[t.bookings.indexOf(b)%demoNames.length]??'راكب تجريبي');
 const manageable=t=>t.status==='open'||t.status==='closed';
 const cancelled=b=>b.status==='cancelled';
 const active=t=>t.bookings.filter(b=>!cancelled(b));
 const used=t=>active(t).reduce((a,b)=>a+b.qty,0);
 const newId=()=>crypto.randomUUID();
 for(const t of trips)for(const b of t.bookings){b.id??=newId();b.status??='confirmed';b.kind??=(t.kind==='car'?'car':'seat');}
 const remaining=t=>Date.parse(t.date+'T00:00:00+03:00')+t.start*60000-Date.now();
 const isArchived=(t,b)=>(t.status==='cancelled'||t.status==='completed')||b.status==='cancelled'||t.status!=='started'&&remaining(t)<=0;
 const cancellation=t=>!manageable(t)||remaining(t)<=0?'none':remaining(t)>=7200000?'direct':'request';
 const isPhone=v=>/^(?:05|\+9665|009665)[0-9]{8}$/.test(v.trim().replace(/[\s-]/g,'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)));
 const free=t=>active(t).some(b=>b.kind==='car')?0:t.cap-used(t);
 const allows=(t,kind,qty)=>t.status==='open'&&remaining(t)>0&&Number.isInteger(qty)&&qty>=1&&qty<=t.cap&&(t.kind===kind||t.kind==='both')&&(kind==='car'?!active(t).length:free(t)>=qty);
 const fare=(t,kind)=>kind==='car'&&t.kind==='both'?t.fullFee:t.fee;
 const by=id=>trips.find(t=>t.id===id);
 const reserve=(id,qty,kind)=>{
  const t=by(id);if(!t)return false;
  kind??=t.kind==='car'?'car':'seat';
  if(!['seat','car'].includes(kind)||!allows(t,kind,qty))return false;
  const demoName=demoNames.find(n=>!active(t).some(b=>riderName(t,b)===n));
  const b={id:newId(),demoName,kind,qty,createdAt:Date.now(),total:fare(t,kind)*(kind==='seat'?qty:1),status:'confirmed'};t.bookings.push(b);save();return b;
 };
 const reserveSample=(input,qty,kind)=>{
  const old=by(input.id);
  if(!old)trips.push({...input,status:'open',sample:true,bookings:[],notice:''});
  if(old?.kind==='seat'&&input.kind==='both'){old.kind='both';old.fullFee=input.fullFee;}
  return reserve(input.id,qty,kind);
 };
 const cancel=(id,book,expected)=>{
  const t=by(id),b=t?.bookings.find(x=>x.id===book);
  if(!b||t.status==='cancelled'||b.status!=='confirmed'||cancellation(t)!==expected||expected==='none')return false;
  b.status=expected==='direct'?'cancelled':'requested';save();return b.status;
 };
 const decide=(id,book,allow)=>{
  const t=by(id),b=t?.bookings.find(x=>x.id===book);
  if(!b||!manageable(t)||b.status!=='requested'||typeof allow!=='boolean')return false;
  b.status=allow?'cancelled':'declined';save();return true;
 };
 const cancelByCaptain=(id,book)=>{
  const t=by(id),b=t?.bookings.find(x=>x.id===book);
  if(!b||!manageable(t)||cancelled(b))return false;
  b.status='cancelled';b.cancelledBy='captain';save();return true;
 };
 const upsert=(input,id)=>{
  const old=by(id);
  if(input.from===input.to||!input.pickup||!Number.isInteger(input.fee)||input.fee<1||input.fee>2500||!Number.isInteger(input.cap)||input.cap<1||input.cap>4||!Number.isInteger(input.start)||input.start<0||input.start>=1440||(!['seat','car','both'].includes(input.kind)||(input.kind==='both'&&(!Number.isInteger(input.fullFee)||input.fullFee<1||input.fullFee>2500)))||![0,1,2].some(n=>dayKey(n)===input.date))return false;
  if(id&&(!old||!manageable(old)))return false;
  if(old&&active(old).length){
   if(input.cap<used(old)||['from','to'].some(k=>old[k]!==input[k]))return false;
   for(const b of active(old)){
    if(input.kind!==b.kind&&input.kind!=='both'||fare(old,b.kind)!==fare(input,b.kind))return false;
   }
  }
  if(old){if(active(old).length&&['date','start','pickup'].some(k=>old[k]!==input[k]))old.notice='الكابتن عدّل وقت الرحلة أو نقطة التجمع. راجع التفاصيل الجديدة.';Object.assign(old,input);}
  else trips.unshift({...input,id:'c-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),status:'open',bookings:[],notice:''});
  save();return old||trips[0];
 };
 const status=(id,next)=>{
  const t=by(id);if(!t)return false;
  if(next==='completed'){
   if(t.status!=='started')return false;
   t.status='completed';t.completedAt=Date.now();save();return true;
  }
  if(!manageable(t)||!['open','closed','cancelled','started'].includes(next))return false;
  if(next==='started'&&t.date<dayKey(0))return false;
  t.status=next;if(next==='started')t.startedAt=Date.now();if(next==='cancelled'&&active(t).length)t.notice='ألغى الكابتن هذه الرحلة. لا يوجد أي دفع في المعاينة.';save();return true;
 };
 const visible=(from,to,day)=>trips.filter(t=>!t.sample&&t.status==='open'&&remaining(t)>0&&t.from===from&&t.to===to&&t.date===dayKey(day)&&free(t)>0).map(t=>({...t,captain:true}));
 return {all:()=>trips,by,dayKey,formatDay,used,active,free,allows,fare,reserve,reserveSample,upsert,status,visible,remaining,isArchived,cancellation,cancel,decide,cancelByCaptain,manageable,riderName,isPhone};
})();
if(typeof module!=='undefined')module.exports=rideStore;
