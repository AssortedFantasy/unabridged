const start=['go:green','go:market','go:quay','go:free','go:spire','go:canalBasin','canal:sign']
const a=s=>s.split(' ').map(x=>'canal:'+x)
const lap=a('load m0 sell load m1 sell load m2 sell load m3 sell')
const record=[start,a('load m0 sell p0 organ cut pump'),lap,a('organ finish play3')]
const steer=s=>[a('deep launch'),...[...s].map(x=>x==='x'?'canal:mute':x==='+'?'canal:pump':'canal:p'+x)]
const lifeline=[start,lap,steer('0110'),steer('x+01221+1230000+3211'),steer('111+12333000+12x3x0+110'),steer('0111x+233223+01111000')]
const wax=['go:green','go:woods','go:fen','go:fenLock',...'in west east out sea spring east out'.split(' ').map(x=>'fen:'+x),'go:fenRafts','fen:cut','go:fenLock','go:fen','go:woods',start]
const show=(cards)=>[...[...cards].map(k=>'fleet:fairAdd'+k),'fleet:fairShow']
const move=(stop)=>['fleet:fairRoad','fleet:fairGo'+stop,'fleet:desk','fleet:fair','fleet:fairReset']
const caravan=[start.slice(0,3),'fleet:desk','fleet:fair','fleet:fairJoin',show('ABDMKW'),move('free'),show('WDMKAB'),move('spire'),show('KWBMWD'),'fleet:exit',start.slice(5)]
export const tests=[
 {name:'travel with the show',steps:[caravan,a('yard cradle helm load p0 load p1 load rotate')],check:c=>c.f.deck.join(' ')==='flax corn ore'&&c.has('fleetBrake')&&c.f.purse===1},
 {name:'the little brake',steps:[record,a('helm'),'go:spire','go:free','go:quay','fleet:desk','fleet:fair','fleet:fairJoin','fleet:fairAddD','fleet:fairPin'],check:c=>c.state.flags.fleet.fair.pin===0},
 {name:'caulk the piston',steps:[wax,a('yard wax helm p0 pump')],check:c=>c.f.piston&&c.f.head===4&&!c.has('fenWax')},
 {name:'daylight',steps:[lifeline,a('deep notes open')],check:c=>c.done('canal:open')&&c.f.paid&&c.f.wheels.every(Boolean)},
 {name:'the sleeping pilot',steps:record,check:c=>c.done('canal:organ')&&c.has('canalCoat')&&c.f.purse>50},
 {name:'secret steps',steps:[lifeline,a('deep stair load hawker')],check:c=>c.done('canal:stair')&&c.has('canalHeron')&&c.f.found.length===3},
 {name:'wheels',steps:[start,lap,a('yard works wheels0 wheels3 helm p0 p0')],check:c=>c.f.head===2},
]


