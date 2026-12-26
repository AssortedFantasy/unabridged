const enter=['go:green','go:market','go:pass','go:high','go:bannerTent','banner:start']
const winter=[enter.slice(0,-1),'banner:winterStart']
const orders=s=>s.split(' ').flatMap(k=>k.startsWith('.')?
  [...k.slice(1)].map(x=>'banner:'+(x.toLowerCase()===x?'horn':'beat')+x.toUpperCase()):['banner:'+k])
const rush=[enter,orders('to1 .MSM host1 to3 .mGsS host2 to4 .MvS end to2 .vsSMS')]
const storm=[rush,orders('host1 to6 .GMGvSM')]
const truce=[enter,orders('to1 .vmGMs host1 to3 .mvSM host2 to4 .MvS end to2 .vsSMS parley')]
const wishes=[storm,orders('ropes slow swap3 fall slow fall sky1 swap3 fall sky2 slow fall slow fall')]
const past='accept loft flyrelay wingM wingH bird1 wingH wingH wingB bird2 wingB wingB wingB wingC wingR sendpost flymirror wingM wingH wingM wingM wingM wingM wingH wingM bird1 wingH wingM wingL wingR wingR wingL sendpost down'.split(' ').map(k=>'host:'+k)
const wells=orders('visit3 well0 divesink divedrift divetake divesink well0 divelight divesink divetake divesink divesink well0 divelight divedrift divedrift divedrift divetake divesink divesink divesink divedrift divesink divedrift well1 divedrift divesink divetake divesink well1 divelight divedrift divesink divetake divesink divesink divesink divedrift divehook divedrift well1 divelight divedrift divedrift divedrift divedrift divesink divetake divesink divesink divesink divelight divesink')
export const tests=[
  {name:'bring the fifth town to the table before dusk',steps:[winter,orders('terms0 host1 to4 .mMGsSmS end host1 to1 host0 to1 to2 .mSvSM host2 terms1 parley')],check:c=>c.done('banner:truce')&&c.has('bannerCaps')&&c.f.own[3]&&c.f.day===2},
  {name:'teach the entire war',steps:[wishes,orders('visit2 hear0 hear1 rule out school use1 test0 .mVs test1 .Mms test2 .mvSM test3 .MSsS test4 .vSs test5 .mvSM test6 .MGvMs test7 .MSMSS pack')],check:c=>c.has('bannerDesk')&&c.f.peace==='storm'&&!c.f.school},
  {name:'the crew changes drum order',steps:[wishes,orders('visit2 hear0 hear1 hear5 crew out school lesson3 test1 swapPosts beatM leave pack')],check:c=>!c.f.battle&&c.f.ruling==='crew'&&c.f.hosts[0].line[0]==='bill'},
  {name:'the three officers on the snow',steps:[winter,orders('to1 .MMggs host1 to3 .SSSSS host2 to4 .MSGs end to2 .mSvSM host1 to6 .mvSM ropes net bellows')],check:c=>c.has('bannerCaps')&&c.f.sky[0].v===0&&c.f.heat===10},
  {name:'an officer retires through an unguarded door',steps:[winter,orders('to1 .VSG')],check:c=>c.f.commanders[0]===2},
  {name:'bring the mountain to the fire',steps:[winter,orders('terms0 end')],check:c=>c.f.commanders[0]===-1&&c.f.own[1]&&c.f.spared.includes(1)},
  {name:'a bird from the glass day turns back the sky',steps:[enter.slice(0,3),'go:ruin','go:court','go:hostYard',past,'host:loft','banner:ladder',storm.flat(Infinity).slice(5),orders('ropes reflect ladder ladder')],check:c=>c.at==='bannerTent'&&c.f.angle===0&&c.f.reflected},
  {name:'an upside bird over the Redoubt',steps:[wishes,orders('visit0 listen tap0 mute0 name'),'go:high','go:pass','go:ruin','go:court','go:hostYard','host:accept','host:talk','host:bargainmill','host:takesquare','host:echo','host:loft','host:flylock','host:wingR'],check:c=>c.at==='hostLoft'},
  {name:'the woman at the top of the well',steps:[wishes,orders('visit2 hear0 hear1 rule out'),wells,orders('out visit2 hear2 hear3 off')],check:c=>c.done('banner:family')&&c.has('bannerLead')},
  {name:'free the wheel team and the chick',steps:[wishes,orders('visit1 lead step0 step2 step3 out visit0 listen tap0 mute0 name')],check:c=>c.has('bannerPair')&&c.has('bannerBird')},
  {name:'put the four towns exactly where they asked',steps:wishes,check:c=>c.done('banner:four')&&c.has('bannerCoil')},
  {name:'lift every city back to the star',steps:[storm,orders('ropes sky3 slow sky1 up fall run up fall sky3 slow sky2 up fall sky3 up fall fall fall fall')],check:c=>c.done('banner:return')},
  {name:'make tethers of the war chains',steps:[truce,orders('ropes slow swap3 fall sky2 join3 up fall run sky1 up fall join0')],check:c=>c.done('banner:hold')},
  {name:'the field armies rebuild',steps:[storm,orders('ropes fall fall fall fall repair0')],check:c=>c.f.finished&&!c.f.sky[0].damage},
  {name:'three armies and the turning sky',steps:storm,check:c=>c.done('banner:storm')&&c.has('bannerDrum')},
  {name:'leave the Regent his crown',steps:truce,check:c=>c.done('banner:truce')},
  {name:'change the column after a retreat',steps:[enter,orders('to1 beatM leave double arm raiseox rank1 raisebill done to4')],check:c=>c.f.battle.troops[0].k==='ox'},
]


