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
const match=(n,s)=>a('supper plan'+n+' visitors '+s+' supper plan'+n+' pair helm')
const nails=[start,a('load load m0 load m1 sell load m2 m3 m0 sell'),match(4,'sell p1 load m1 p0'),
  a('pump m0 sell sell organ paper pinload pinload pinm1 pinsell pinsell pinload pinload pinpump pinm2 pinm3 pinm0 pinsell pinsell ink play8')]
const feast=[start,lap,a('pump'),match(0,'load m0 p1 m2'),match(8,'load m2 p2 pump p3'),a('p0'),match(4,'p1 load m1 p0'),a('supper feast')]
const train=[start.slice(0,3),'fleet:desk','fleet:fair','fleet:fairJoin',show('ABDMKW'),...'home fleet car0 dest tomarket save homeward save home fair fairTour tourLeg0_market tourLeg0_quay fairBook home fleet car0 send2 dayRun exit'.split(' ').map(k=>'fleet:'+k),start.slice(3)]
const joined=[lifeline,a('deep notes open pump p0 doors doorCash helm p1 p2 doors doorCash cut')]
const steamer=[joined,'go:spire','go:free','go:quay',...'desk accounts bank10 wage wage wage wage exit'.split(' ').map(k=>'fleet:'+k),'go:free','go:spire',...'desk staff person2 hire buy bid4 purchase dest tofree save send1 dayRun'.split(' ').map(k=>'fleet:'+k)]
export const tests=[
 {name:'cash out and leave two slips for the mirror press',steps:[nails,a('helm yard cash226 helm organ play1')],
  check:c=>c.f.purse===28&&c.has('coin',238)&&!c.f.deck.length},
 {name:'buy the capstan without giving away the tow',steps:[start,a('load m0 sell load m1 yard works capstanCash helm sell')],
  check:c=>c.f.capstan&&c.f.sold[2]&&c.f.purse===5},
 {name:'Fifth Cut inland packet',steps:steamer,check:c=>c.done('canal:fifth')&&c.f.port===1&&c.done('fleet:river')&&c.state.flags.fleet.fleet[1].line[0].path.join(' ')==='spire free'},
 {name:'a pilot with a pencil',steps:[start,lap,steer('0110'),a('deep launch deep allNotes')],check:c=>c.f.dive.chart.length<=16&&c.f.dive.chart[0]==='a'&&c.f.dive.hush},

 {name:'the five little horses',steps:[train,a('load m0 sell p0 organ paper pinpump pinload pinm0 pinsell pinp0 ink play3')],check:c=>c.has('fleetReel')&&c.f.purse===12&&c.done('canal:organ')},
 {name:'the samples at supper',steps:feast,check:c=>c.done('canal:supper')&&c.has('canalGloves')},
 ...[
   [1,'pump','p0 load m1 p1 m0'],
   [2,'pump','p3 load m3 m0'],
   [3,'pump load load p0','p0 m3'],
   [5,'pump p0','p0 p3 load m2 m1'],
   [6,'pump p3','p3 p0 load m1 p2 pump m3'],
   [7,'pump p3','p2 load m2 m3 m0']
 ].map(([n,prep,ride])=>({name:'partners '+n,steps:[start,lap,a(prep),match(n,ride)],check:c=>c.f.pacts.includes(n)})),
 {name:'travel with the show',steps:[caravan,a('yard cradle helm load p0 load p1 load rotate')],check:c=>c.f.deck.join(' ')==='flax corn ore'&&c.has('fleetBrake')&&c.f.purse===1},
 {name:'the little brake',steps:[record,a('helm'),'go:spire','go:free','go:quay','fleet:desk','fleet:fair','fleet:fairJoin','fleet:fairAddD','fleet:fairPin'],check:c=>c.state.flags.fleet.fair.pin===0},
 {name:'caulk the piston',steps:[wax,a('yard wax helm p0 pump')],check:c=>c.f.piston&&c.f.head===4&&!c.has('fenWax')},
 {name:'daylight',steps:[lifeline,a('deep notes open')],check:c=>c.done('canal:open')&&c.f.paid&&c.f.wheels.every(Boolean)},
 {name:'the sleeping pilot',steps:record,check:c=>c.done('canal:organ')&&c.has('canalCoat')&&c.f.purse>50},
 {name:'secret steps',steps:[lifeline,a('deep stair load hawker')],check:c=>c.done('canal:stair')&&c.has('canalHeron')&&c.f.found.length===3},
 {name:'wheels',steps:[start,lap,a('yard works wheels0 wheels3 helm p0 p0')],check:c=>c.f.head===2},
]
