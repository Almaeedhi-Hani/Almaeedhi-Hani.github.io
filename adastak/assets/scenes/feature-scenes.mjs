/**
 * Four independent, reusable 12–19-second visual stories.
 *
 * Staging: sprites face right in their native frames; mirror only when the
 * person actually looks left. A running actor ends on precisely the starting
 * mark and the planted pose of the next beat. Keep character scale, ground
 * plane, camera axis and QR location consistent. A stationary pose never slides.
 */
export const featureScenes = [
  {
    id: 'interrupt',
    title: 'المصور مشغول… والضيف مستعجل',
    description: 'يلاحق الضيف المصور ويقاطعه ليسأله عن صوره، ثم يجدها بنفسه دون تعطيل التصوير.',
    beats: [
      {
        duration: 2.4,
        caption: 'المصور يصوّر لحظة مهمة…',
        // Camera on the right of the couple, looking towards them (left).
        actors: [
          {asset:'photo',identity:'couple',frame:8,x:17,size:1.14,flip:true,z:1},
          {asset:'photo',identity:'photographer',frame:10,x:43,size:1.04,flip:true,z:2},
          {asset:'blue',identity:'blue',frame:0,x:90,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'flash',x:35,y:52}]
      },
      {
        duration: 2.3,
        caption: 'لكن ضيفنا عنده سؤال عاجل!',
        actors: [
          {asset:'photo',identity:'couple',frame:8,x:17,size:1.14,flip:true,z:1},
          {asset:'photo',identity:'photographer',frame:10,x:43,size:1.04,flip:true,z:2},
          {asset:'blue',identity:'blue',frame:[4,5,6,7],idleFrame:1,x:[90,63],size:1.02,motion:'run',z:3}
        ],
        props: [{kind:'question',x:81,y:25,label:'صوري؟'}]
      },
      {
        duration: 2.6,
        caption: '«ممكن ترسل لي صوري الحين؟»',
        // Photographer has lowered the camera and turned to the guest.
        actors: [
          {asset:'photo',identity:'couple',frame:9,x:17,size:1.14,flip:true,z:1},
          {asset:'photo',identity:'photographer',frame:11,x:43,size:1.04,z:2},
          {asset:'blue',identity:'blue',frame:1,x:63,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'question',x:67,y:25,label:'صوري الحين!'}]
      },
      {
        duration: 2.4,
        caption: 'ابتسامة وإشارة: امسح الرمز وخلّني أصوّر!',
        // Use the separate pointing and listening poses on their existing
        // marks. The composite tap sprite clips the photographer and changes
        // the characters' size. The guest turns towards the sign next.
        actors: [
          {asset:'photo',identity:'couple',frame:9,x:17,size:1.14,flip:true,z:1},
          {asset:'delivery',identity:'photographer',frame:6,x:43,size:1.04,z:2},
          {asset:'blue',identity:'blue',frame:2,x:63,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'qr',x:84,y:48,label:'QR'}]
      },
      {
        duration: 2.7,
        caption: 'مسحة للرمز والتقاط سيلفي… والباقي على عدستك.',
        actors: [
          {asset:'photo',identity:'couple',frame:8,x:17,size:1.14,flip:true,z:1},
          {asset:'photo',identity:'photographer',frame:10,x:43,size:1.04,flip:true,z:2},
          {asset:'blue',identity:'blue',frame:9,poses:[[0,9],[1.35,8]],x:63,size:1.02,z:3}
        ],
        props: [{kind:'qr',x:84,y:48,label:'QR'},{kind:'flash',x:35,y:52}]
      },
      {
        duration: 3.2,
        caption: 'الضيف يجد صوره المطابقة، والمصور يكمل شغله.',
        actors: [
          {asset:'photo',identity:'couple',frame:8,x:17,size:1.14,flip:true,z:1},
          {asset:'photo',identity:'photographer',frame:10,x:43,size:1.04,flip:true,z:2},
          {asset:'blue',identity:'blue',frame:8,x:63,size:1.02,z:3}
        ],
        props: [{kind:'photos',x:87,y:43,label:'صوري فقط'},{kind:'spark',x:77,y:45}]
      }
    ]
  },
  {
    id: 'crowd',
    title: 'كل الضيوف يبغون صورهم!',
    description: 'يتجمع الضيوف حول المصور. برمز واحد للمناسبة تتوزع الطلبات ويبحث كل واحد عن صوره بنفسه.',
    beats: [
      {
        duration: 2.2,
        caption: 'انتهت اللقطة… والكل ينتظر صوره.',
        actors: [
          {asset:'blue',identity:'blue',frame:0,x:10,size:.98,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,flip:true,z:2},
          {asset:'delivery',identity:'white-near',frame:0,x:83,size:.94,flip:true,z:1},
          {asset:'delivery',identity:'white-far',frame:1,x:97,size:.85,flip:true,z:1}
        ],
        props: []
      },
      {
        duration: 2.3,
        caption: 'ضيفنا الأزرق أول الواصلين!',
        actors: [
          {asset:'blue',identity:'blue',frame:[4,5,6,7],idleFrame:1,x:[10,27],size:.98,motion:'run',z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,flip:true,z:2},
          {asset:'photo',identity:'white-near',frame:[4,5,6,7],idleFrame:0,x:[83,70],size:.94,motion:'run',z:2},
          {asset:'photo',identity:'white-far',frame:[4,5,6,7],idleFrame:1,x:[97,88],size:.85,motion:'run',z:1}
        ],
        props: [{kind:'question',x:22,y:25,label:'صوري؟'}]
      },
      {
        duration: 2.6,
        caption: '«وأنا؟» «وصوري؟» ثلاثة طلبات في نفس اللحظة.',
        actors: [
          {asset:'blue',identity:'blue',frame:1,poses:[[0,1],[1.25,3]],x:27,size:.98,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,flip:true,z:2},
          {asset:'delivery',identity:'white-near',frame:0,poses:[[0,0],[.65,2]],x:70,size:.94,flip:true,z:2},
          {asset:'delivery',identity:'white-far',frame:1,poses:[[0,1],[1.3,2]],x:88,size:.85,flip:true,z:1}
        ],
        props: [
          {kind:'question',x:21,y:26,label:'أنا أول!'},
          {kind:'question',x:76,y:25,label:'وأنا؟'}
        ]
      },
      {
        duration: 2.5,
        caption: 'الجواب واحد للجميع: QR المناسبة.',
        // The camera stays in the photographer's hands; his free hand points
        // to the fixed sign. Guests follow that cue, rather than all facing right.
        actors: [
          {asset:'blue',identity:'blue',frame:2,x:27,size:.98,z:3},
          {asset:'delivery',identity:'photographer',frame:6,x:46,size:1.02,z:2},
          {asset:'delivery',identity:'white-near',frame:1,x:70,size:.94,flip:true,z:2},
          {asset:'delivery',identity:'white-far',frame:1,x:88,size:.85,flip:true,z:1}
        ],
        props: [{kind:'qr',x:59,y:46,label:'رمز واحد'}]
      },
      {
        duration: 3.0,
        caption: 'كل ضيف يمسح الرمز بجواله… والازدحام يخف.',
        // Keep the sign and camera stationary while all guests scan; they
        // disperse only after this, from the marks on which they are standing.
        actors: [
          {asset:'blue',identity:'blue',frame:9,poses:[[0,9],[1.55,8]],x:27,size:.98,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,z:2},
          {asset:'delivery',identity:'white-near',frame:9,poses:[[0,9],[1.75,10]],x:70,size:.94,flip:true,z:2},
          {asset:'delivery',identity:'white-far',frame:9,poses:[[0,9],[2.05,10]],x:88,size:.85,flip:true,z:1}
        ],
        props: [{kind:'qr',x:59,y:46,label:'رمز واحد'}]
      },
      {
        duration: 2.0,
        caption: 'الكل أخذ طريقه، وما عاد يحتاج يلاحق المصور.',
        actors: [
          {asset:'blue',identity:'blue',frame:[4,5,6,7],idleFrame:8,x:[27,13],size:.98,motion:'run',z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,z:2},
          {asset:'delivery',identity:'white-near',frame:11,x:70,size:.94,flip:true,z:2},
          {asset:'photo',identity:'white-far',frame:[4,5,6,7],idleFrame:0,x:[88,112],size:.85,motion:'run',z:1}
        ],
        props: [{kind:'qr',x:59,y:46,label:'رمز واحد'}]
      },
      {
        duration: 2.8,
        caption: 'صورهم في جوالاتهم، والمصور صار فاضي يبدع.',
        actors: [
          {asset:'blue',identity:'blue',frame:8,x:13,size:.98,flip:true,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:46,size:1.02,z:2},
          {asset:'delivery',identity:'white-near',frame:11,x:70,size:.94,flip:true,z:2}
        ],
        props: [
          {kind:'photos',x:29,y:39,label:'صوري فقط'},
          {kind:'question',x:79,y:24,label:'وصلت صوري!'},
          {kind:'spark',x:53,y:39}
        ]
      }
    ]
  },
  {
    id: 'group-privacy',
    title: 'رمز واحد… ومعرض خاص لكل ضيف',
    description: 'من صورة جماعية واحدة إلى معارض شخصية، يبحث كل ضيف بالرمز نفسه وسيلفي خاص به.',
    beats: [
      {
        duration: 2.3,
        caption: 'كلهم في صورة جماعية واحدة.',
        actors: [
          {asset:'photo',identity:'photographer',frame:10,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'group',frame:8,x:51,size:1.34,z:1},
          {asset:'blue',identity:'blue',frame:0,x:75,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'flash',x:29,y:48}]
      },
      {
        duration: 2.4,
        caption: 'بعد اللقطة: «يعني أشوف صور الكل؟»',
        // A deliberate cut after the picture: the white guest stands on the
        // previous group's mark; the blue guest and photographer do not jump.
        actors: [
          {asset:'photo',identity:'photographer',frame:11,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'white',frame:0,x:51,size:1.01,flip:true,z:1},
          {asset:'blue',identity:'blue',frame:3,x:75,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'question',x:77,y:25,label:'صور الجميع؟'}]
      },
      {
        duration: 2.5,
        caption: 'لا. نفس رمز المناسبة للجميع.',
        actors: [
          {asset:'delivery',identity:'photographer',frame:6,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'white',frame:9,x:51,size:1.01,z:1},
          {asset:'blue',identity:'blue',frame:9,x:75,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'qr',x:63,y:48,label:'نفس الرمز'}]
      },
      {
        duration: 2.8,
        caption: 'وكل ضيف يلتقط سيلفي لنفسه.',
        actors: [
          {asset:'photo',identity:'photographer',frame:11,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'white',frame:10,x:51,size:1.01,z:1},
          {asset:'blue',identity:'blue',frame:8,x:75,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'qr',x:63,y:48,label:'نفس الرمز'}]
      },
      {
        duration: 2.5,
        caption: 'عدستك يطابق الوجه مع الصور المرفوعة.',
        actors: [
          {asset:'photo',identity:'photographer',frame:11,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'white',frame:1,x:51,size:1.01,z:1},
          {asset:'blue',identity:'blue',frame:2,x:75,size:1.02,flip:true,z:3}
        ],
        props: [{kind:'question',x:61,y:25,label:'مطابقة الوجه'},{kind:'spark',x:38,y:36},{kind:'spark',x:85,y:36}]
      },
      {
        duration: 3.5,
        caption: 'نفس الرمز، لكن كل ضيف يرى صوره المطابقة فقط!',
        actors: [
          {asset:'photo',identity:'photographer',frame:11,x:18,size:1.02,z:2},
          {asset:'delivery',identity:'white',frame:11,x:51,size:1.01,z:1},
          {asset:'blue',identity:'blue',frame:8,x:75,size:1.02,flip:true,z:3}
        ],
        // The renderer's photos prop currently uses blue thumbnails. Show it
        // only for the blue guest. The other guest gets a distinct text bubble
        // and his own held phone, never the blue guest's photos.
        props: [
          {kind:'question',x:42,y:24,label:'معرضي الخاص'},
          {kind:'photos',x:93,y:43,label:'صوري فقط'},
          {kind:'spark',x:59,y:40}
        ]
      }
    ]
  },
  {
    id: 'last-minute',
    title: 'مستعجل قبل ما تطلع؟',
    description: 'في نهاية المناسبة، يهرول الضيف بحثًا عن المصور، ثم يحتفظ برابط معرضه بدل انتظار إرسال الصور.',
    beats: [
      {
        duration: 2.2,
        caption: 'المناسبة تخلص… والضيوف بدأوا يطلعون.',
        actors: [
          {asset:'blue',identity:'blue',frame:2,x:13,size:1.04,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:72,size:1.03,flip:true,z:2},
          {asset:'photo',identity:'white',frame:[4,5,6,7],idleFrame:0,x:[85,112],size:.87,motion:'run',z:1}
        ],
        props: []
      },
      {
        duration: 2.0,
        caption: 'فجأة تذكّر ضيفنا: «نسيت صوري!»',
        actors: [
          {asset:'blue',identity:'blue',frame:2,poses:[[0,2],[.45,3]],x:13,size:1.04,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:72,size:1.03,flip:true,z:2}
        ],
        props: [{kind:'question',x:16,y:24,label:'صوري!'}]
      },
      {
        duration: 2.5,
        caption: 'اندفاعة أخيرة نحو المصور!',
        // Only the guest races; the photographer waits with his camera.
        actors: [
          {asset:'blue',identity:'blue',frame:[4,5,6,7],idleFrame:1,x:[13,47],size:1.04,motion:'run',z:3},
          {asset:'photo',identity:'photographer',frame:11,x:72,size:1.03,flip:true,z:2}
        ],
        props: []
      },
      {
        duration: 2.4,
        caption: '«على مهلك، ما تحتاج تلحقني!»',
        actors: [
          {asset:'blue',identity:'blue',frame:1,x:47,size:1.04,z:3},
          {asset:'delivery',identity:'photographer',frame:6,x:72,size:1.03,flip:true,z:2}
        ],
        props: [{kind:'qr',x:60,y:47,label:'خذ الرمز'}]
      },
      {
        duration: 2.8,
        caption: 'يمسح الرمز، ويحتفظ برابط معرضه.',
        actors: [
          {asset:'blue',identity:'blue',frame:9,poses:[[0,9],[1.35,8],[2.45,2]],x:47,size:1.04,z:3},
          {asset:'photo',identity:'photographer',frame:11,x:72,size:1.03,flip:true,z:2}
        ],
        props: [{kind:'qr',x:60,y:47,label:'خذ الرمز'}]
      },
      {
        duration: 3.3,
        caption: 'يرجع لصوره لاحقًا… بدون انتظار أو ملاحقة.',
        // A clear later-time payoff. The guest stays on his established mark.
        actors: [
          {asset:'blue',identity:'blue',frame:2,poses:[[0,2],[1.2,8]],x:47,size:1.04,z:3}
        ],
        props: [{kind:'photos',x:71,y:42,label:'معرضي الخاص'},{kind:'spark',x:60,y:38}]
      }
    ]
  }
];
