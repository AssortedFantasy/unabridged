const begin=['go:green','go:market','go:quay','go:coast','go:rim','go:gospelHouse','gospel:start']
const g=str=>str.split(' ').map(a=>a.startsWith('@')?'go:gospel'+a.slice(1):'gospel:'+a)
const bowl=[begin,g('@Lip kissnet @Steps kissboard buildbowl kissboard @Lip kissnet @House kisscock @Lip kisssail openwound kissnet launch')]
const both=[bowl,g('in in cling in takehare cling float latch look gnaw gnaw gnaw gnaw gnaw gnaw gnaw @House knock')]
const finish=route=>[both,g(route),{id:'gospel:write',answer:'The sea ran out of spoons.'}]
const letHome=[begin,g('kisscock @Steps kissstring kissoven kissboard buildskin kissstring @Lip kisssail openwound kissnet launch in in takelet gnaw pressboot gnaw gnaw takeib gnaw takepin gnaw')]
const pocket=[letHome,g('@Steps booth hear0 think hear1 think hear2 think stepout')]
const fromLip=['go:gospelHouse','go:rim','go:coast','go:quay','go:market','go:pass','go:ruin','go:glass','go:shNave','go:shFaces','go:shLaundry','shrine:drop']
const sermon=[finish('pass2 pass5'),'go:rim','go:coast','go:quay','go:market','go:pass','go:ruin','go:glass','go:shNave','go:shChapter',
  'shrine:draft',...Array(3).fill('shrine:writesupper'),'shrine:sign','go:shNave','go:glass','go:ruin','go:pass','go:market','buy:bread','buy:fish']
export const tests=[
  {name:'The blue dress in the fanlight',steps:[begin,g('hearbell kisscock @Steps kissstring kissoven kissboard buildskin @House kissbell kissbread kissbread kisscock kisscock @Lip kisssurf opensong kisssurf launch in vault takehare takelet out latch look out leavelet pressfish takecat out out takepin cling float @House knock tuck lick notes again notes')],check:c=>c.f.witness&&c.f.saved.length===3&&c.f.door&&c.f.notes},
  {name:'The scholars send their gifts to council',steps:[sermon,'shrine:pray','shrine:lay2','go:quay','shrine:pray','shrine:lay1','shrine:pray','shrine:servebread','shrine:pray','shrine:listtables','shrine:recall2'],check:c=>{const f=c.state.flags.shrine;return f.tables.length===1&&f.tables[0].i===1&&f.goods[1]===5&&!c.has('ink')}},
  {name:'Pin and Ib work the sheet',steps:[letHome,fromLip,'shrine:lift0','shrine:pin2','shrine:hem','shrine:tiltu'],check:c=>{const b=c.state.flags.shrine.linen.board;return !b.left&&b.used&&b.p[2]===21}},
  {name:'the news after the last day',steps:[finish('pass2 pass5'),g('@Lip launch in in takelet gnaw gnaw gnaw gnaw takepin gnaw launch in float pressboot gnaw gnaw takeib gnaw gnaw launch in float pressfish gnaw takecat gnaw gnaw gnaw mother launch in in cling in cling float gnaw gnaw gnaw gnaw gnaw gnaw gnaw')],check:c=>c.done('gospel:bet')&&c.has('gospelNews')},
  {name:'the parish of the Last Fish',steps:[sermon,'shrine:pray','shrine:lay2','go:quay','shrine:pray','shrine:lay1','shrine:pray','shrine:servebread','go:market','shrine:pray','shrine:clear'],check:c=>c.has('ink')&&c.done('shrine:founder')&&c.state.flags.shrine.accounts.own.dev===1},
  {name:'a blasphemous meal',steps:[sermon,'sell:fish','buy:fish','sell:fish','buy:fish','sell:fish','shrine:pray','shrine:ban'],check:c=>c.done('shrine:parted')&&c.has('fish',2)},
  {name:'the first boat',steps:[bowl,g('in in cling in takehare gnaw gnaw gnaw gnaw gnaw gnaw')],check:c=>c.done('gospel:hare')&&c.at==='gospelLip'},
  {name:'after the knives',steps:finish('pass2 pass1 pass5 pass0 pass2 pass3'),check:c=>c.f.witness&&c.has('gospelCup')&&c.f.line==='The sea ran out of spoons.'},
  {name:'become enough',steps:finish('pass0 pass2 pass5 pass2 pass5 undo pass4'),check:c=>c.done('gospel:body')&&c.has('gospelSkin')},
  {name:'leave the sand warm',steps:finish('pass0 pass2 pass5 pass2 pass5'),check:c=>c.done('gospel:last')&&c.has('gospelKnife')},
  {name:'travel together',steps:finish('pass2 again pass2 pass5'),check:c=>c.done('gospel:pair')&&c.has('gospelBell')},
  {name:'two seats',steps:letHome,check:c=>c.f.saved.length===3},
  {name:'seal broken',steps:[pocket,g('booth hear0 tell hear1 quiet hear2 quiet sealcell stepout')],check:c=>c.has('gospelBolt')&&!c.done('gospel:sealed')},
  {name:'God forgiven',steps:[pocket,g('mealtable mealonion mealtoast @Lip kisssail @Steps kissstring pane @House kissbell @Lip kissnet lineproof @Steps booth hear0 show hear1 show hear2 show sealmercy')],check:c=>c.has('gospelTide')&&c.done('gospel:sealed')},
  {name:'give the cat your bread',steps:[bowl,g('line @Steps pack @Lip launch in takecat gnaw gnaw gnaw')],check:c=>c.done('gospel:cat')&&!c.f.packed},
  {name:'four voices',steps:[begin,g('hearbell kissbell kissbread kissbread kisscock @Steps kissstring @House kisscock @Lip kisssurf opensong')],check:c=>c.f.gate==='song'},
  {name:'loaf and kiss',steps:[begin,g('@Steps kissoven @House kissbread melt kissbread @Lip kisssurf @House kissbell @Lip kisssail openkiss')],check:c=>c.f.gate==='kiss'&&c.f.prayer==='whole'},
  {name:'over the edge',steps:[bowl,g('in in cling in takehare cling in')],check:c=>!c.f.trip&&!c.f.saved.length&&c.at==='gospelLip'},
]

