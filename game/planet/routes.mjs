export const p=s=>s.split(' ').map(i=>i.includes(':')?i:'planet:'+i)
export const start=p('go:green go:market go:pass go:high go:frost go:planetTower wake age age age')
export const fire=p('visit0 outEast rise sky east age sky east age sky east age visit0 coal rise')
export const sea=p('visit2 sink0 sweep2 sweep3 sweep4 sweep4 sweep3 sweep2 egg rise')
export const ice=p('sea from1 to2 age age age visit3 bore12 return rise')
export const mail=p('visit1 post pick runE pick runE runE hand pick runE hand pick runE runE hand runE hand runW finish saddle rise')
export const tests=[
  {name:'voices',steps:[start],check:c=>c.f.heard.length===4&&c.done('planet:chorus')},
  {name:'a flame in the hand',steps:[start,fire],check:c=>c.f.urn==='coal'&&c.f.sun===3},
  {name:'private thought',steps:[start,sea],check:c=>c.has('planetThought')&&c.f.best===6},
  {name:'palimpsest',steps:[start,ice,p('pin preserve1 age')],check:c=>c.f.life[1][2]===3&&c.f.witness==='return'},
  {name:'four deliveries',steps:[start,mail],check:c=>c.has('planetPost')&&c.f.record===4}
]
