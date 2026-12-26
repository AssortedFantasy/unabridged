const enter=['go:green','go:market','go:pass','go:high','go:bannerTent','banner:start']
const orders=s=>s.split(' ').flatMap(k=>k.startsWith('.')?
  [...k.slice(1)].map(x=>'banner:'+(x.toLowerCase()===x?'horn':'beat')+x.toUpperCase()):['banner:'+k])
const rush=[enter,orders('to1 .MSM host1 to3 .mGsS host2 to4 .MvS end to2 .vsSMS')]
const storm=[rush,orders('host1 to6 .GMGvSM')]
const truce=[enter,orders('to1 .vmGMs host1 to3 .mvSM host2 to4 .MvS end to2 .vsSMS parley')]
const wishes=[storm,orders('ropes slow swap3 fall slow fall sky1 swap3 fall sky2 slow fall slow fall')]
const wells=orders('visit3 well0 divesink divedrift divetake divesink well0 divelight divesink divetake divesink divesink well0 divelight divedrift divedrift divedrift divetake divesink divesink divesink divedrift divesink divedrift well1 divedrift divesink divetake divesink well1 divelight divedrift divesink divetake divesink divesink divesink divedrift divehook divedrift well1 divelight divedrift divedrift divedrift divedrift divesink divetake divesink divesink divesink divelight divesink')
export const tests=[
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


