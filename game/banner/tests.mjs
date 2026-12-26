const enter=['go:green','go:market','go:pass','go:high','go:bannerTent','banner:start']
const orders=s=>s.split(' ').flatMap(k=>k.startsWith('.')?
  [...k.slice(1)].map(x=>'banner:'+(x.toLowerCase()===x?'horn':'beat')+x.toUpperCase()):['banner:'+k])
const rush=[enter,orders('to1 .MSM host1 to3 .mGsS host2 to4 .MvS end to2 .vsSMS')]
const storm=[rush,orders('host1 to6 .GMGvSM')]
const truce=[enter,orders('to1 .vmGMs host1 to3 .mvSM host2 to4 .MvS end to2 .vsSMS parley')]
export const tests=[
  {name:'three armies and the turning sky',steps:storm,check:c=>c.done('banner:storm')&&c.has('bannerDrum')},
  {name:'leave the Regent his crown',steps:truce,check:c=>c.done('banner:truce')},
  {name:'change the column after a retreat',steps:[enter,orders('to1 beatM leave double arm raiseox rank1 raisebill done to4')],check:c=>c.f.battle.troops[0].k==='ox'},
]
