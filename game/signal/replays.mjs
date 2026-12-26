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
const phone=[full,ride('tank','box'),'go:sky','go:clock','go:brass',a('visitphone')]
export const tests=[
  {name:'Ice family',steps:[first,lock('crater'),sweep('crater'),ride('crater','pool'),'wear:signalRadio',a('visitice'),a('sound'),a('earA1'),a('earG1'),a('earA7'),a('earG7'),dig,dig,a('kin'),a('free'),a('whale')],check:c=>c.at==='sky'&&c.done('signal:family')&&c.trait('sail')>0},
  {name:'Court',steps:[sand,a('sanddrag'),a('sandFoundry'),a('sandseal'),a('sandCourt'),a('depose'),a('pension')],check:c=>c.has('ink',2)},
  {name:'Sanctuary',steps:[sand,a('sandFoundry'),a('sandCourt'),a('shelter'),a('pension')],check:c=>c.done('signal:house')},
  {name:'Full season',steps:[booth,clips('gun','cage','aisle'),a('showbird'),clips('window','sea','window','fire','aisle'),a('showfire'),clips('lens','cage','aisle'),a('showsun')],check:c=>c.done('signal:films')&&c.has('signalLantern')},
  {name:'All four cords',steps:[phone,...['callwire','joinlift','calloffice','joinlift','callpie','joinlift','callwire','joinbath','opencage','supper','escape'].map(a)],check:c=>c.done('signal:union')&&c.at==='high'},
  {name:'Eight outtakes',steps:full,check:c=>c.done('signal:complete')&&c.done('signal:street')&&c.has('signalEye')},
  {name:'Retake by hand',steps:[first,a('linepool'),a('clear'),a('cmdE'),a('cmdW'),a('erase'),a('cmdE'),a('cmdS'),a('boost'),a('air')],check:c=>c.f.saved.length===2&&c.f.outtakes.length===2}
]
