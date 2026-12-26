// A silent, fictional slapstick vignette. Keep the blue guest's identity,
// preserve the women's private space, and use exaggerated prop flight/reactions.
export const weddingScenes=[{
 id:'wrong-wedding-room', title:'هذا مو قسمك يا بطل!', description:'صاحب الثوب الأزرق يدخل قسم النساء بكل ثقة ويستعد للتصوير، لكن المصورة تكتشفه وتطرده في مطاردة كرتونية مضحكة.',
 beats:[
 {duration:2.5,caption:'يوم تصوير العروس وصاحباتها…',actors:[
  {asset:'women',frame:0,x:21,size:1.17},{asset:'women',frame:8,x:65,size:1.42},{asset:'blue',frame:0,x:98,size:.65,z:0}
 ],props:[{kind:'flash',x:29,y:44}]},
 {duration:2.3,caption:'صاحبنا دخل بكل ثقة!',actors:[
  {asset:'women',frame:1,x:21,size:1.17},{asset:'women',frame:8,x:68,size:1.36},{asset:'blue',frame:[4,5,6,7],x:[99,52],size:1.1,flip:true,motion:'run',z:3}
 ],props:[{kind:'dust',x:91,y:84}]},
 {duration:2.7,caption:'لحظة… خليني أظبط الشماغ!',actors:[
  {asset:'women',frame:2,x:21,size:1.17},{asset:'women',frame:9,x:76,size:1.32},{asset:'fall',identity:'blue',frame:0,x:52,size:1.1,z:3}
 ],props:[{kind:'question',x:25,y:25,label:'؟'},{kind:'spark',x:56,y:31}]},
 {duration:2.3,caption:'المصورة: إيش دخلك هنا؟ اطلع!',actors:[
  {asset:'women',frame:3,x:25,size:1.23},{asset:'women',frame:9,x:77,size:1.32},{asset:'blue',frame:3,x:52,size:1.1,z:3,flip:true}
 ],props:[{kind:'question',x:50,y:28,label:'أنا؟'}]},
 {duration:1.9,caption:'الظاهر ما فهم الإشارة…',actors:[
  {asset:'women',frame:2,poses:[[0,2],[.07,4],[.16,3],[.50,6]],x:23,size:1.15},{asset:'women',frame:9,x:80,size:1.24},{asset:'fall',identity:'blue',frame:1,poses:[[0,1],[.25,2],[.48,3],[.75,4]],x:[52,67],travelTime:.75,size:1.13,z:3}
 ],props:[{kind:'flying-sprite',asset:'women',frame:10,x:[30,63],y:[47,84],arc:38,spin:3.1,size:44,start:.16,flight:.42},{kind:'spark',x:70,y:49}]},
 {duration:2.3,caption:'طاح من الخرعة… والوسادة لحقته!',actors:[
  {asset:'women',frame:6,poses:[[0,6],[.07,5],[.16,3],[.52,6]],x:25,size:1.17},{asset:'women',frame:9,x:82,size:1.25},{asset:'fall',identity:'blue',frame:4,poses:[[0,4],[1.05,5],[1.65,6],[2.08,7]],x:67,size:1.13,z:3}
 ],props:[{kind:'landed-sprite',asset:'women',frame:10,x:63,y:84,size:44},{kind:'flying-sprite',asset:'women',frame:11,x:[33,72],y:[48,84],arc:39,spin:-3.1,size:48,start:.16,flight:.45},{kind:'dust',x:74,y:86}]},
 {duration:2.1,caption:'قام يشرد… ولا حتى قال مع السلامة!',actors:[
  {asset:'women',frame:6,x:25,size:1.17},{asset:'women',frame:9,x:66,size:1.3},{asset:'blue',frame:[4,5,6,7],x:[67,112],size:1.13,motion:'run',z:3}
 ],props:[{kind:'dust',x:76,y:85},{kind:'landed-sprite',asset:'women',frame:10,x:63,y:84,size:44},{kind:'landed-sprite',asset:'women',frame:11,x:72,y:84,size:48}]},
 {duration:2.6,caption:'رجع يطل من الباب… وندم! 😂',actors:[
  {asset:'women',frame:7,x:23,size:1.18},{asset:'women',frame:8,x:63,size:1.37},{asset:'fall',identity:'blue',frame:9,x:[108,94],size:.8,z:1}
 ],props:[{kind:'question',x:91,y:48,label:'آسف!'}]}
 ]
}];
