const begin=['go:green','go:market','go:quay','go:coast','go:rim','go:gospelHouse','gospel:start']
const g=str=>str.split(' ').map(a=>a.startsWith('@')?'go:gospel'+a.slice(1):'gospel:'+a)
const bowl=[begin,g('@Lip kissnet @Steps kissboard buildbowl kissboard @Lip kissnet @House kisscock @Lip kisssail openwound kissnet launch')]
const both=[bowl,g('in in cling in takehare cling float latch look gnaw gnaw gnaw gnaw gnaw gnaw gnaw @House knock')]
const finish=route=>[both,g(route),{id:'gospel:write',answer:'The sea ran out of spoons.'}]
export const tests=[
  {name:'the first boat',steps:[bowl,g('in in cling in takehare gnaw gnaw gnaw gnaw gnaw gnaw')],check:c=>c.done('gospel:hare')&&c.at==='gospelLip'},
  {name:'after the knives',steps:finish('pass2 pass1 pass5 pass0 pass2 pass3'),check:c=>c.f.witness&&c.has('gospelCup')&&c.f.line==='The sea ran out of spoons.'},
  {name:'become enough',steps:finish('pass0 pass2 pass5 pass2 pass5 undo pass4'),check:c=>c.done('gospel:body')&&c.has('gospelSkin')},
  {name:'leave the sand warm',steps:finish('pass0 pass2 pass5 pass2 pass5'),check:c=>c.done('gospel:last')&&c.has('gospelKnife')},
  {name:'travel together',steps:finish('pass2 again pass2 pass5'),check:c=>c.done('gospel:pair')&&c.has('gospelBell')},
  {name:'two seats',steps:[begin,g('kisscock @Steps kissstring kissoven kissboard buildskin kissstring @Lip kisssail openwound kissnet launch in in takelet gnaw pressboot gnaw gnaw takeib gnaw takepin gnaw')],check:c=>c.f.saved.length===3},
  {name:'give the cat your bread',steps:[bowl,g('line @Steps pack @Lip launch in takecat gnaw gnaw gnaw')],check:c=>c.done('gospel:cat')&&!c.f.packed},
  {name:'four voices',steps:[begin,g('hearbell kissbell kissbread kissbread kisscock @Steps kissstring @House kisscock @Lip kisssurf opensong')],check:c=>c.f.gate==='song'},
  {name:'loaf and kiss',steps:[begin,g('@Steps kissoven @House kissbread melt kissbread @Lip kisssurf @House kissbell @Lip kisssail openkiss')],check:c=>c.f.gate==='kiss'&&c.f.prayer==='whole'},
  {name:'over the edge',steps:[bowl,g('in in cling in takehare cling in')],check:c=>!c.f.trip&&!c.f.saved.length&&c.at==='gospelLip'},
]

