'use strict';
const customStore=(()=>{
 const key='masaar-portfolio-demo-custom-v1',cities=['الرياض','الدمام','جدة','المدينة','مكة'];let requests=[];
 try{const stored=JSON.parse(localStorage.getItem(key));if(Array.isArray(stored))requests=stored;}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(requests));}catch{}};
 const by=id=>requests.find(r=>r.id===id);
 const at=(r)=>Date.parse(r.date+'T00:00:00+03:00')+r.start*60000;
 const upcoming=r=>at(r)>Date.now();
 const create=(data,tripStore)=>{
  const {from,to,date,start,qty,kind}=data;
  if(!cities.includes(from)||!cities.includes(to)||from===to||
    typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||date<tripStore.dayKey(0)||date>tripStore.dayKey(30)||
    !Number.isInteger(start)||start<0||start>=1440||!upcoming({date,start})||
    !Number.isInteger(qty)||qty<1||qty>4||!['car','seat'].includes(kind))return false;
  if(requests.some(r=>['open','offered'].includes(r.status)&&['from','to','date','start','qty','kind'].every(k=>r[k]===data[k])))return 'duplicate';
  const r={id:'r-'+crypto.randomUUID(),from,to,date,start,qty,kind,createdAt:Date.now(),status:'open',quote:null};requests.unshift(r);save();return r;
 };
 const offer=(id,fee,pickup)=>{
  const r=by(id);if(!r||r.status!=='open'||!upcoming(r)||typeof pickup!=='string'||!pickup.trim()||pickup.trim().length>65||!Number.isInteger(fee)||fee<1||fee>2500)return false;
  r.status='offered';r.quote={fee,pickup:pickup.trim()};save();return true;
 };
 const cancel=id=>{const r=by(id);if(!r||!['open','offered'].includes(r.status))return false;r.status='cancelled';save();return true;};
 const rideFor=id=>{const r=by(id);if(!r||r.status!=='offered'||!upcoming(r))return false;
  return {id:'offer-'+r.id,custom:true,from:r.from,to:r.to,date:r.date,start:r.start,cap:r.qty,kind:r.kind,fee:r.quote.fee,pickup:r.quote.pickup};};
 const book=(id,tripStore)=>{
  const t=rideFor(id),r=by(id);if(!t)return false;
  const receipt=tripStore.reserveSample(t,r.qty);if(!receipt)return false;
  r.status='booked';save();return receipt;
 };
 const isArchived=r=>r.status==='cancelled'||!upcoming(r);
 return {all:()=>requests,by,upcoming,isArchived,create,offer,cancel,rideFor,book};
})();
if(typeof module!=='undefined')module.exports=customStore;
