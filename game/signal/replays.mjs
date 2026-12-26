import {calls,keys} from './calls.mjs'
import {candidates} from './ice.mjs'

const a=s=>'signal:'+s
const begin=['go:green','go:market','go:pass','go:high','go:frost','go:signalHut',a('start')]
function lock(k){
  const steps=[a('line'+k)]
  let step=false,pol=1
  for(const x of calls[k].plates){
    if((Math.abs(x)>6)!==step){step=!step;steps.push(a(step?'step':'pair'))}
    if(Math.sign(x)!==pol){pol*=-1;steps.push(a('flip'))}
    steps.push(a('fit'+(1+(Math.abs(x)-1)%6)))
  }
  return [...steps,a('lock')]
}
const sweep=k=>[{id:a('write'),answer:calls[k].trick},a('air')]
const first=[begin,lock('pool'),a('back'),lock('post'),sweep('post'),a('linepool'),sweep('pool')]
const full=[first,...keys.slice(2).map(k=>[lock(k),sweep(k)])]
const ride=(...ids)=>[a('roster'),ids.map(k=>a('ride'+k)),a('close'),'go:frost','go:high']
const dig=c=>a('hole'+candidates(c.f)[0].find(k=>!c.f.dug.includes(k)))
const clips=(...ids)=>ids.map(k=>a('clip'+k))
const booth=[first,lock('film'),sweep('film'),ride('film'),'go:pass','go:ruin','go:glass',a('visitfilm')]
const sand=[first,ride('post'),'go:pass','go:ruin','go:court','go:still','go:ink',a('visitprint'),a('walk'),a('sanddrag'),a('sandLaundry')]
const afterFirst=(...ids)=>[first,...ids.map(k=>[lock(k),sweep(k)])]
const phone=[afterFirst('tank','box'),ride('tank','box'),'go:sky','go:clock','go:brass',a('visitphone')]
const local=s=>s.split(' ').map(a)
const showPlate=local('enter expose0 expose1 expose2 slide22 expose3 slide12 expose5 slide01 expose4 slide02 slide11 expose8')
const flash=[afterFirst('film','tank','station'),showPlate]
const crossover=[first,'go:frost','go:high','go:pass','go:market','go:quay',
  ...'saucer open hold glass0 phase pourN pourE pourS decant glass1 pourN pourW decant deck out'.split(' ').map(x=>'orbit:'+x),
  'go:market','go:pass','go:high','go:frost','go:signalHut']
const ship=s=>s.split(' ').map(x=>'orbit:'+x)
const board=(m,n)=>[ride(m,n),'go:pass','go:market','go:quay','orbit:saucer']
const home=[ship('bank deck out'),'go:market','go:pass','go:high','go:frost','go:signalHut']
const boost=ship('die0 current die1 current die2 current')
const cup=(i,answer)=>['orbit:glass'+i,{id:'orbit:sequence',answer},'orbit:decant']
const wander=[
  full,showPlate,local('slide21 expose12 replysafe hut'),board('pool','post'),ship('open hold'),
  cup(0,'NES'),cup(1,'ESWNW'),cup(2,'WSESNW'),cup(3,'SSEWSEN'),cup(10,'SENSWSNESWNWSES'),
  ship('river mate1 mate3 mate10 leg0 reach1 walkpool reach2'),boost,ship('reach4 walkpost'),home,
  board('cells','crater'),ship('hold river leg0 reach0 die0 current die1 current reach2 walkcells reach5 walkcrater'),home,
  board('film','tank'),ship('hold river leg1 reach7 walktank reach9 walkfilm reach10'),boost,ship('die0 current'),home,
  board('box','station'),ship('hold river leg0 reach0 walkbox spill leg1 reach7'),boost,ship('reach9'),boost,ship('reach11 walkstation'),home,
  a('town'),keys.map(k=>a('steps'+k)),a('roadpool')
]
export const tests=[
  {name:'Linnet in two currents',steps:[crossover,'go:frost','go:high','go:pass','go:market','go:quay',ship('saucer hold glass2'),{id:'orbit:splitSequence',answer:'34wsesnw'},'orbit:decant'],check:c=>c.state.flags.orbit.brine.best[2]?.full&&c.state.flags.orbit.brine.best[2].tape==='34wsesnw'},
  {name:'Ivo holds the boiling bend still',steps:[full,board('station','film'),ship('open hold'),cup(0,'NES'),cup(1,'ESWNW'),cup(2,'WSESNW'),cup(3,'SSEWSEN'),cup(10,'SENSWSNESWNWSES'),
    ship('river mate1 mate3 mate10 leg0 reach0 die0 current die1 current reach2'),boost,ship('reach4'),boost,
    ship('leg1 reach7 voicestation die0 guardBoat die1 guardBoat die2 guardBoat')],check:c=>{
      const s=c.state.flags.orbit.brine.boat
      return s.round===1&&s.hull===s.max&&!s.still
    }},
  {name:'No solo channel yet',steps:[first,a('linepost'),{id:a('write'),answer:'S3E'}],check:c=>c.f.tape===calls.post.trick},
  {name:'Solo channel after two seas',steps:[crossover,a('linepost'),{id:a('write'),answer:'S3e'}],check:c=>c.f.tape==='S3e'},
  {name:'Eight roads from the swallowed river',steps:wander,check:c=>c.has('signalShoes')&&c.at==='coast'},
  {name:'Arrest the beam',steps:[flash,local('slide21 expose12 replysafe ward')],check:c=>c.has('herb',3)&&c.done('signal:lamp')},
  {name:'Through the middle row',steps:[flash,local('slide00 expose9 expose10 slide10 slide21 expose13 replyimage trade')],check:c=>c.has('signalPear')&&c.done('signal:photograph')},
  {name:'Baskets and moon',steps:[flash,local('slide20 expose6 expose7 slide12 expose14 slide21 expose11 slide11 slide22 expose15 replyride moon')],check:c=>c.at==='quay'&&c.has('signalWicker')},
  {name:'Between cups into the picture',steps:[crossover,local('linepost clear cmdS cmdS split cmdS split split cmdE air enter ven expose1 slide11 expose7 slide12 slide21 expose11 replysafe')],check:c=>c.at==='signalTown'&&c.done('orbit:mouths')&&c.done('signal:stay')},
  {name:'Ice family',steps:[first,lock('crater'),sweep('crater'),ride('crater','pool'),'wear:signalRadio',a('visitice'),a('sound'),a('earA1'),a('earG1'),a('earA7'),a('earG7'),dig,dig,a('kin'),a('free'),a('whale')],check:c=>c.at==='sky'&&c.done('signal:family')&&c.trait('sail')>0},
  {name:'Court',steps:[sand,a('sanddrag'),a('sandFoundry'),a('sandseal'),a('sandCourt'),a('depose'),a('pension')],check:c=>c.has('ink',2)},
  {name:'Sanctuary',steps:[sand,a('sandFoundry'),a('sandCourt'),a('shelter'),a('pension')],check:c=>c.done('signal:house')},
  {name:'Full season',steps:[booth,clips('gun','cage','aisle'),a('showbird'),clips('window','sea','window','fire','aisle'),a('showfire'),clips('lens','cage','aisle'),a('showsun')],check:c=>c.done('signal:films')&&c.has('signalLantern')},
  {name:'All four cords',steps:[phone,...['callwire','joinlift','calloffice','joinlift','callpie','joinlift','callwire','joinbath','opencage','supper','escape'].map(a)],check:c=>c.done('signal:union')&&c.at==='high'},
  {name:'Eight outtakes',steps:full,check:c=>c.done('signal:complete')&&c.done('signal:street')&&c.has('signalEye')},
  {name:'Retake by hand',steps:[first,a('linepool'),a('clear'),a('cmdE'),a('cmdW'),a('erase'),a('cmdE'),a('cmdS'),a('boost'),a('air')],check:c=>c.f.saved.length===2&&c.f.outtakes.length===2}
]
