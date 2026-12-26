export const p=s=>s.split(' ').map(i=>i.includes(':')?i:'planet:'+i)
export const start=p('go:green go:market go:pass go:high go:frost go:planetTower wake age age age')
export const fire=p('visit0 outEast rise sky east age sky east age sky east age visit0 coal rise')
export const sea=p('visit2 sink0 sweep2 sweep3 sweep4 sweep4 sweep3 sweep2 egg rise')
export const ice=p('sea from1 to2 age age age visit3 bore12 return rise')
export const mail=p('visit1 post pick runE pick runE runE hand pick runE hand pick runE runE hand runE hand runW finish saddle rise')
export const table=[start,sea,mail,p('table ask')]
export const hop=id=>['planet:cast'+id,...['114','340','0464','1246'][id].split('').map(n=>'planet:jet'+n)]
const seam=(id,path)=>['planet:pattern'+id,...path.map(n=>'planet:sew'+n)]
export const coat=[table,hop(0),seam(0,[1,2,3,7,6,5,4,8,9,10,11])]
export const mill=[hop(2),p('turn0W turn0W turn1E turn2E start home')]
export const friend=[hop(1),p('prism home skin sea from1 to0 age sea from1 to3 age table line1 graduate home')]
export const dog=[hop(3),p('hess jet5 jet6 jet6 whistle4 jet3 jet6')]
// Through the real cellar aboard the Small Mercy. Seed 1, sleeping loft.
const across=['go:green','go:woods','go:fell','go:sky','go:voidArch','void:cook','void:cross','void:almanac','void:board','void:keel',
  ...['332P+312/2+203P/33','510P/+323P/+342/242P/222','422P+512/3+503P/343P','242P+121/402P+030P/020/44','243/2+033P/013P+221P/113P/400P'].map((s,i)=>[
    'void:storm'+i,...[...s].map(n=>'void:'+(({P:'pipeparley','/':'passWatch','+':'patch'})[n]||'play'+n))
  ]),
  p('void:upKeel void:land void:back go:sky go:high go:frost go:planetTower wake age age age'),
  p('boarders room0 bed1 room1 bed1 room2 bed0 room3 bed1 room4 bed0 boardUp age age age'),
  p('sky east age sky east age sky east age age age land from0 to1 age land from1 to2 age land from2 to3 age'),
  p('boarders weathercock tile bed1 boardUp'),sea,
  p('off go:frost go:high go:sky go:voidArch void:cross void:board void:keel void:notes'),
  p('void:note2 void:storm0 void:relieve')]
export const tests=[
  {name:'a walking seed carries the funeral across the world',steps:[
    p('go:green go:woods go:fell go:sky go:voidArch void:cook void:cross void:board void:plotQuince void:run void:land go:voidStalk void:drive0 void:right void:right void:down void:up void:right void:right'),
    p('go:voidPith void:board void:lift go:high go:frost go:planetTower wake age age age'),ice,
    p('street street10 pin preserve0 age visit0 outWest rise stay street street03 visit0 grass')
  ],check:c=>c.f.urn==='grass'&&c.done('planet:grave')&&c.done('planet:neighbours')&&!c.has('voidSpore')},
  {name:'four front doors on one landing',steps:[start,ice,p('street street10 pin preserve0 age street street05 pin preserve5 age street street54 pin preserve4 age street street43 age')],check:c=>c.done('planet:neighbours')&&c.f.life[3].every(v=>v===3)&&c.f.bone[0]===7},
  {name:'a passenger in a drainpipe',steps:[start,ice,p('street street10 pin preserve0 age visit0 outWest rise stay street street05')],check:c=>c.f.fire.pos===5&&c.f.fire.fuel===1},
  {name:'the sea speaks for the first time under the ice',steps:[start.slice(0,-3),p('sky gas land from2 to0 age land from4 to3 age age age visit3 bore32 return rise visit2')],check:c=>c.at==='planetWeb'&&c.f.life[3][2]===3&&c.f.heard.includes(2)},
  {name:'the weather comes home',seed:1,steps:across,check:c=>c.done('planet:guesthouse')&&c.has('planetPendulum')&&c.state.flags.void.keel.letter==='knot'&&c.f.westerly},
  {name:'in the solar laundry',steps:[coat,seam(1,[4,8,12,13,9,10,14,15,11,7,3,2,1]),seam(2,[2,7,8,3,4,9,14,19,18,13,12,17,16,15,10,5]),seam(3,[1,0,5,10,11,16,15,20,21,22,17,18,23,24,19,14,9,4,3,8,7,12])],check:c=>c.has('planetSail')&&c.done('planet:tailor')},
  {name:'stars learn too',steps:[coat,p('home'),friend,p('tap againWorld sky jump2 age off go:frost walk go:red walk go:frost go:planetTower summer breakfast')],check:c=>c.done('planet:holiday')&&c.f.sun===2&&c.has('planetCuff')},
  {name:'the noon shift',steps:[coat,p('home'),mill,p('mill table line2 turn2E use home skin age')],check:c=>c.f.mill[0]===3&&c.f.mill[1]===2&&c.f.mill[2]===2},
  {name:'grand tour',steps:[coat,p('home'),mill,friend,dog,p('dog againWorld age age scent fetch12')],check:c=>c.done('planet:map')&&c.f.life[1][2]===3},
  {name:'collars',steps:[table,hop(3),p('hess jet5 whistle0 jet1 whistle5 jet4 jet6 jet6 whistle4 jet7 whistle3 jet3 jet5 jet2')],check:c=>c.has('planetCollar')},
  {name:'voices',steps:[start],check:c=>c.f.heard.length===4&&c.done('planet:chorus')},
  {name:'a flame in the hand',steps:[start,fire],check:c=>c.f.urn==='coal'&&c.f.sun===3},
  {name:'private thought',steps:[start,sea],check:c=>c.has('planetThought')&&c.f.best===6},
  {name:'palimpsest',steps:[start,ice,p('pin preserve1 age')],check:c=>c.f.life[1][2]===3&&c.f.witness==='return'},
  {name:'four deliveries',steps:[start,mail],check:c=>c.has('planetPost')&&c.f.record===4}
]
