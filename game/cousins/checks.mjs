const play=(...acts)=>acts.map(a=>'cousins:'+a)
const start=['go:green','go:market','go:quay','go:coast','go:rim','go:cousinsHulk','cousins:join']
const sisters=play('visit0','help','home','deck1','visit4','help','home','table','seat4','deck0','seat0','seat1','soup','rows','visit0','secret','rows','visit4','secret','rows')
export const tests=[
  {name:'interpreter',steps:[start,sisters,play('table','deck2','seat8','deck1','seat4','deck0','seat1','seat0','soup','deck1','visit4','future2')],check:c=>c.f.settled[0]===1&&c.f.career[4]===2},
  {name:'scandal',steps:[start,sisters,play('tell4')],check:c=>c.f.settled[0]===3&&c.f.trust[4]===0},
  {name:'acorns and spare fish',steps:[start,play('deck1','visit7','help','seat7','deck0','seat2','toast','deck1','visit7','future1','seat7','seat6','soup')],check:c=>c.has('fish',2)&&c.f.career[7]===1}
]
