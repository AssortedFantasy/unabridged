const g=(...xs)=>xs.map(x=>'go:'+x)
export const w=(...xs)=>xs.map(x=>'coven:'+x)
export const start=[g('green','woods','fen','covenPool'),w('name')]
const pin='wear:covenPin'
const join=[start,w('join'),pin],found=[start,{id:'coven:found',answer:'Twelve Quills'},pin]
export const tests=[
  {name:'apron string',steps:[join,g('fen','woods'),'remove:covenPin',g('fen'),pin,g('woods')],check:c=>!c.f.leaps&&c.hour===15&&c.f.pointer===1},
  {name:'a beaver in the rain',steps:[found,g('fen')],check:c=>c.f.circle==='Twelve Quills'&&c.rank('craft')===3},
  {name:'third hand',steps:[found,w('round','edit0','flip','modelknife','back','finish'),g('fen'),'wear:knife'],check:c=>c.rank('blade')===1&&c.f.hand.item==='knife'},
  {name:'lesson on each bell',steps:[found,w('round','edit0','off','back','edit2','off','back','finish'),g('fen'),'herb','herb'],check:c=>c.f.pointer===1&&c.f.casts===2&&c.state.xp.wild===8},
  {name:'the goose learns a job',steps:[join,w('round','listen','finish'),g('fen'),'herb',g('covenPool'),w('round','edit2','signal','whenprint','back','finish'),g('fen'),'herb'],check:c=>c.has('herb',7)&&c.f.milk===1},
  {name:'two roosts',steps:[g('green','market'),'buy:wood','buy:wood',g('green','woods','fen','covenPool'),w('name','join'),pin,g('fen'),w('open','nest','fold'),g('woods'),w('open','nest','flyfen'),'rest','rest','rest',w('open','callwoods','callfen')],check:c=>c.has('wood')&&c.has('herb')&&!c.f.tides}
]
