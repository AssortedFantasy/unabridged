const play=(...acts)=>acts.map(a=>'cousins:'+a)
const start=['go:green','go:market','go:quay','go:coast','go:rim','go:cousinsHulk','cousins:join']
const sisters=play('visit0','help','home','deck1','visit4','help','home','table','seat4','deck0','seat0','seat1','soup','rows','visit0','secret','rows','visit4','secret','rows')
const office=[start,play('table','seat0','seat3','keep','soup','table','soup','office')]
const cast=job=>[office,play('hire'+job,'choose0','choose3','begin')]
const lesson=play('listen','listen','listen',...[0,1,2,3,4,5].flatMap(i=>['floor'+i,'room'+i]),'prove','proof','hearing')
const crossing=play('load1','load4','load3','cross','cross','sing','load0','load2','load5','cross')
const mothers=[cast('wedding'),play('act0g1','contract','sailaway','hirewindow','begin'),lesson,play('hiremove','begin'),
  play('load1','load4','load3','cross','cross','load0','load2','load5','cross','bury','home','table','clear','seat1','deck1','seat6','seat4','deck2','seat10','seat9','spoon2','soup','table','soup',
  'table','clear','seat9','deck0','seat3','soup','mother','bunk0','assign1','dorm1','assign6','tuck','bunk1','dorm0','assign3','dorm2','assign9','tuck','bunk2','assign10','dorm1','assign4','tuck')]
export const tests=[
  {name:'Mother',steps:[mothers,play('launch','home','out','return')],check:c=>c.at==='cousinsHulk'&&c.has('cousinsCoat')},
  {name:'mariners',steps:[cast('wedding'),play('act0g1','contract','sailaway','mailwedding','reply')],check:c=>c.has('cousinsSilk')},
  {name:'laugh',steps:[cast('wedding'),play('act0g1','act3g2','act0g1','act3g2','laugh')],check:c=>c.f.clients.wedding==='laugh'},
  {name:'class',steps:[cast('window'),lesson,play('mailwindow','reply')],check:c=>c.has('ink',3)},
  {name:'funeral',steps:[cast('move'),crossing,play('climb','mailmove','reply')],check:c=>c.has('cousinsHat')},
  {name:'interpreter',steps:[start,sisters,play('table','deck2','seat8','deck1','seat4','deck0','seat1','seat0','soup','deck1','visit4','future2')],check:c=>c.f.settled[0]===1&&c.f.career[4]===2},
  {name:'scandal',steps:[start,sisters,play('tell4')],check:c=>c.f.settled[0]===3&&c.f.trust[4]===0},
  {name:'acorns and spare fish',steps:[start,play('deck1','visit7','help','seat7','deck0','seat2','toast','deck1','visit7','future1','seat7','seat6','soup')],check:c=>c.has('fish',2)&&c.f.career[7]===1}
]
