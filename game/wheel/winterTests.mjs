// End-to-end relief runs belong here because wheel has both dependencies.
const ids=(k,s)=>s.split(' ').map(a=>a.includes(':')||a==='rest'?a:k+':'+a)
const h=s=>ids('go',s)
const w=s=>ids('wheel',s)
const d=s=>ids('below',s)
const m=s=>ids('sail',s)
const coast=h('green market quay coast')
const yard=h('rim wheelYard')
const party=w('go:wheelTent tentcrew seatkid seatclerk go:wheelYard')
const office=w('freight loadlocate shoot run run fork0 brake run')
const delivery=w('loadoutbound shoot run brake fork1 run run')
const dock=h('quay market pass mine under belowSlip')
const west=h('under mine pass market quay coast')
const lighter=[coast,m('board casesign casesit caseassign W throw linepair linepair E casetalk land')]
const onLand=[lighter,yard,party,office,m('caseopen casesit casetalk'),h('rim coast'),dock]
const record=[onLand,d('go toLoom lock admit hot bleed open hot right bleed open strap home'),m('caseopen casesit casetalk')]
const train=d('go toLoom toDam lock admit hot bleed open right open strap home')
const lateTrain=[record,'sail:caseraise',d('fit fitlift close'),Array(8).fill('rest')]
const run=[record,'sail:caseraise',train,west,yard,delivery,h('rim coast'),m('board caseopen stores counterbuy buysailTin buysailTin shut W N W throw reeve linepair linepair E')]
const lastTow=run.flat(Infinity).slice(0,-1)
const whole=[run,m('tow board casehear casesub casebuild land'),yard,m('caseopen casehear casebuild'),h('rim coast'),dock,m('caseopen casehear casesub casebuild caseread')]
const parcels=[
  m('family2 go:under go:still visitkin go:under go:belowSlip family3 go:under go:mine visitkin go:pass go:market go:quay go:coast board'),
  m('caseopen family1 land go:quay visitkin go:coast board family0 land go:rim go:jade visitkin go:rim go:wheelYard'),
  m('caseopen family4 go:rim go:coast go:quay go:market go:pass gift0 go:market go:quay go:coast go:rim go:wheelYard'),
  m('family5 go:rim go:coast go:quay go:market go:green go:vine visitkin wear:sailScarf')
]
const wages=[lighter,dock,m('stores counterbuy buysailTackle shut'),d('hullfist go toPost toChime lock draw draw draw strap home tyne')]
export const winterTests=[
  {name:'six families',steps:[whole,parcels],check:c=>c.wears('sailScarf')&&c.done('sail:families')&&c.done('sail:kinlake')},
  {name:'wages',steps:[wages,west,yard,d('isla')],check:c=>c.done('below:isla')&&!c.has('belowPay')},
  {name:'late engine',steps:[wages,d('fee'),m('stores counterbuy buysailTackle buysailTackle buysailTackle shut'),d('go toLoom toDam toCloud lock draw draw draw strap home wear:belowHook go toLoom toCloud hook2 home')],check:c=>c.done('below:engine')&&c.has('gem',3)},
  {name:'three desks',steps:record,check:c=>c.done('sail:found')&&c.has('sailMap')&&c.has('belowChalk')},
  {name:'short rope survivors',steps:whole,check:c=>c.done('sail:full')&&c.done('sail:winterend')&&c.has('sailBrooch')},
  {name:'on the flood',steps:[lastTow,Array(38).fill('wait'),'sail:E'],check:c=>c.done('sail:full')&&c.hour===c.state.flags.sail.winter.deadline},
  {name:'bell train at the deadline',steps:[lateTrain,train],check:c=>c.done('below:stretcher')&&c.hour===c.state.flags.sail.winter.deadline},
  {name:'bell train after the flood',steps:[lateTrain,'wait',train],check:c=>!c.done('below:stretcher')&&c.hour>c.state.flags.sail.winter.deadline},
  {name:'too late for the pier',steps:[lastTow,Array(40).fill('wait'),'sail:E'],check:c=>!c.done('sail:lifeboat')&&c.state.flags.sail.winter.loss>0&&!c.state.flags.sail.towline},
  {name:'second tide',steps:[record,m('caseraise'),train,Array(10).fill('rest')],check:c=>c.done('sail:lift')&&!c.done('sail:full')&&c.state.flags.sail.winter.safe===15},
  {name:'engineering the cutting',steps:[coast,yard,party,
    w('freight loadpumps run press brake fork1 run brake wear:wheelRatchet learn methodcare loadlamps press save press fork1 run run'),
    h('rim coast'),dock,d('go toLoom')],check:c=>c.has('wheelVisor')&&c.f.method==='care'&&c.state.flags.below.watch.pressure===1},
  {name:'slow salvage',steps:[coast,m('board casesign W throw linepull linepull linepull')],check:c=>c.state.flags.sail.line===null&&c.hp===18},
  {name:'early transfer',steps:[coast,yard,m('casesign stores counterbuy buysailWrap shut casesend')],check:c=>c.state.flags.sail.winter.sent.includes('road')},
  {name:'tool belt',steps:[h('green market'),'buy:cloth','buy:salt',h('quay coast'),m('board stores countersew sewsailGloves wear:sailGloves shut land'),yard,w('learn methodcare menupick pickcork')],check:c=>c.f.race.t.wood>=11},
  {name:'pressure trip',steps:[coast,dock,d('watch jobtackle go toPost toChime lock back home')],check:c=>c.state.flags.below.job==='tackle'},
  {name:'in service',steps:[coast,yard,m('casesign'),w('menupick pickcork shoot pitTin quit out')],check:c=>c.has('sailTin')&&!c.has('sailTin',2)}
]
