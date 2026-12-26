// Blocking notes: atlas characters face right when unmirrored; camera pose
// 10 points right. Keep the camera operator and subjects on one baseline,
// screen direction and end/start locations continuous at every beat. For a
// moving actor use a real run cycle, not static-pose gliding or size changes.
export const comedyScenes = [
  {
    id:'photobomb',
    title:'ضيف الصورة الرسمي',
    description:'الضيف بالأزرق ينتظر آخر لحظة ليدخل صورة العريس، ثم يستحوذ على كل الكادر.',
    beats:[
      // Operator aims toward the couple; blue guest watches from the right.
      {duration:2,caption:'صورة العريس… لحظة وقار',actors:[
        {asset:'photo',frame:8,x:69,size:1.22,z:1},
        {asset:'photo',frame:10,x:18,size:1},
        {asset:'blue',frame:0,x:89,size:1.04,flip:true,z:2}
      ]},
      {duration:1.8,caption:'صاحبنا لاحظ أنهم نسيوه!',actors:[
        {asset:'photo',frame:8,x:69,size:1.22,z:1},
        {asset:'photo',frame:10,x:18,size:1},
        {asset:'blue',frame:0,poses:[[0,0],[.36,3]],x:89,size:1.04,flip:true,z:2}
      ],props:[{kind:'question',x:89,y:26,label:'وأنا؟'}]},
      // Actual run: out of the background and into the camera's sightline.
      // The operator and couple do not teleport or resize.
      {duration:2.25,caption:'لحظة… أنا معكم!',actors:[
        {asset:'photo',frame:8,x:69,size:1.22,z:1},
        {asset:'photo',frame:10,x:18,size:1},
        {asset:'blue',frame:[4,5,6,7],idleFrame:0,x:[89,60],size:1.04,motion:'run',z:3}
      ],props:[{kind:'dust',x:87,y:86}]},
      // Separate shot after the runner has planted his feet. Camera is
      // actually up, and flash comes from its lens, not from the guest.
      {duration:1.75,caption:'كليك! جاء في اللحظة المناسبة',actors:[
        {asset:'photo',frame:8,poses:[[0,8],[.62,9]],x:69,size:1.22,z:1},
        {asset:'photo',frame:10,x:18,size:1},
        {asset:'blue',frame:0,x:60,size:1.04,flip:true,z:3}
      ],props:[{kind:'flash',x:24,y:46}]},
      {duration:2.15,caption:'ثانية… وقف قدّام العريس!',actors:[
        {asset:'photo',frame:9,x:69,size:1.22,z:1},
        {asset:'photo',frame:10,poses:[[0,10],[.35,11]],x:18,size:1},
        {asset:'blue',frame:0,poses:[[0,0],[.85,2]],x:60,size:1.04,flip:true,z:3}
      ],props:[{kind:'question',x:18,y:24,label:'وش صار؟'}]},
      {duration:3.2,caption:'صورة شخصية للضيف… والعريس بالخلف!',actors:[
        {asset:'photo',frame:9,x:69,size:1.22,z:1},
        {asset:'photo',frame:11,x:18,size:1},
        {asset:'blue',frame:2,poses:[[0,2],[.65,1]],x:60,size:1.04,flip:true,z:3}
      ],props:[{kind:'spark',x:38,y:27}]}
    ]
  },
  {
    id:'one-more-shot',
    title:'آخر صورة… أقسم!',
    description:'المصور يحاول إنهاء الحفلة، لكن ضيفنا يلحقه في كل اتجاه طلبًا لآخر صورة.',
    beats:[
      // Two-shot: blue on the left looks right, operator looks left.
      {duration:2.1,caption:'خلصنا التصوير… يعطيكم العافية',actors:[
        {asset:'photo',frame:11,x:55,size:1.02,flip:true},
        {asset:'blue',frame:0,x:23,size:1.04}
      ]},
      {duration:1.75,caption:'بس آخر صورة يا أستاذ!',actors:[
        {asset:'delivery',frame:6,x:55,size:1.02,flip:true},
        {asset:'blue',frame:0,poses:[[0,0],[.3,3]],x:23,size:1.04}
      ],props:[{kind:'question',x:26,y:25,label:'وحدة بس!'}]},
      // Same end/start x for both actors. Photographer turns to leave,
      // blue immediately pursues; both have a stationary pose on arrival.
      {duration:2.2,caption:'المصور: عندي موعد ثاني!',actors:[
        {asset:'photo',frame:[0,1,2,3],idleFrame:11,x:[55,88],size:1.02,motion:'run'},
        {asset:'blue',frame:[4,5,6,7],idleFrame:3,x:[23,61],size:1.04,z:2,motion:'run'}
      ],props:[{kind:'dust',x:24,y:85}]},
      // The operator ducks around BEHIND the waiting guest; only one actor
      // moves. Blue turns left to watch him go, avoiding a phantom crossing.
      {duration:2.2,caption:'المصور لفّ من وراه!',actors:[
        {asset:'photo',frame:[0,1,2,3],idleFrame:11,x:[88,18],size:1.02,z:0,motion:'run'},
        {asset:'blue',frame:2,x:61,size:1.04,flip:true,z:2}
      ],props:[{kind:'dust',x:87,y:85},{kind:'question',x:61,y:25,label:'راح وين؟'}]},
      // Now blue follows in exactly the direction the operator traveled,
      // ending with both facing each other, not both facing offstage.
      {duration:1.75,caption:'لقاه من الجهة الثانية!',actors:[
        {asset:'photo',frame:11,x:18,size:1.02},
        {asset:'blue',frame:[4,5,6,7],idleFrame:0,x:[61,47],size:1.04,z:2,motion:'run'}
      ],props:[{kind:'dust',x:59,y:85}]},
      {duration:1.65,caption:'المصور استسلم… خذ وضعيتك',actors:[
        {asset:'photo',frame:11,poses:[[0,11],[.65,10]],x:18,size:1.02},
        {asset:'blue',frame:0,x:47,size:1.04,flip:true,z:2}
      ]},
      {duration:1.8,caption:'كليك! وأخيرًا!',actors:[
        {asset:'photo',frame:10,x:18,size:1.02},
        {asset:'blue',frame:0,poses:[[0,0],[.75,1]],x:47,size:1.04,flip:true,z:2}
      ],props:[{kind:'flash',x:24,y:46},{kind:'spark',x:51,y:28}]},
      {duration:3,caption:'أخذ الصورة… وطلب آخر ثانية!',actors:[
        {asset:'photo',frame:10,poses:[[0,10],[.45,11]],x:18,size:1.02},
        {asset:'blue',frame:1,poses:[[0,1],[.75,3]],x:47,size:1.04,flip:true,z:2}
      ],props:[{kind:'question',x:47,y:25,label:'آخر وحدة!'}]}
    ]
  },
  {
    id:'the-accidental-selfie',
    title:'صورة جماعية جدًا',
    description:'الضيوف جاهزون لصورة رسمية، لكن صاحبنا بالأزرق يرفع جواله في اللحظة نفسها فيحوّلها إلى سيلفي.',
    beats:[
      // Operator left, group centre, blue guest right: a consistent axis
      // and spacing in all shots. The group never changes size.
      {duration:2.15,caption:'الكل جاهز للصورة الجماعية',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:10,x:17,size:1.02},
        {asset:'blue',frame:2,x:89,size:1.04,flip:true,z:2}
      ]},
      {duration:1.9,caption:'المصور: واحد… اثنين…',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:10,x:17,size:1.02},
        {asset:'blue',frame:2,poses:[[0,2],[.5,1]],x:89,size:1.04,flip:true,z:2}
      ]},
      // Blue takes up a place next to the group before raising the phone.
      // No slide in a held selfie pose.
      {duration:1.9,caption:'صاحبنا دخل معهم بجواله!',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:10,x:17,size:1.02},
        {asset:'blue',frame:[4,5,6,7],idleFrame:0,x:[89,79],size:1.04,z:2,motion:'run'}
      ],props:[{kind:'dust',x:91,y:85}]},
      // He turns toward the audience to extend the phone to screen-right,
      // aimed back across the group (to the left of the phone).
      {duration:1.85,caption:'ثلاثة! مين يصوّر مين؟',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:10,poses:[[0,10],[.7,11]],x:17,size:1.02},
        {asset:'blue',frame:0,poses:[[0,0],[.3,8]],x:79,size:1.04,z:2}
      ],props:[{kind:'flash',x:23,y:46}]},
      // Photographer leaves the camera position *on foot*. Blue holds the
      // selfie still, and he joins at the left side of the group.
      {duration:2.2,caption:'حتى المصور ترك مكانه ودخل معهم!',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:[0,1,2,3],idleFrame:11,x:[17,34],size:1.02,z:2,motion:'run'},
        {asset:'blue',frame:8,x:79,size:1.04,z:3}
      ]},
      {duration:1.85,caption:'كلهم صاروا داخل السيلفي!',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:11,x:34,size:1.02,z:2},
        {asset:'blue',frame:8,x:79,size:1.04,z:3}
      ],props:[{kind:'flash',x:84,y:37},{kind:'spark',x:85,y:29}]},
      {duration:3.1,caption:'المصور صار ضيفًا… والضيف صار المصور!',actors:[
        {asset:'delivery',frame:8,x:57,size:1.26,z:1},
        {asset:'photo',frame:11,x:34,size:1.02,z:2},
        {asset:'blue',frame:8,poses:[[0,8],[.65,2],[1.4,8]],x:79,size:1.04,z:3}
      ],props:[{kind:'spark',x:83,y:27}]}
    ]
  }
];
