import {calls,keys} from './calls.mjs'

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
export const tests=[
  {name:'Eight outtakes',steps:full,check:c=>c.done('signal:complete')&&c.done('signal:street')&&c.has('signalEye')},
  {name:'Retake by hand',steps:[first,a('linepool'),a('clear'),a('cmdE'),a('cmdW'),a('erase'),a('cmdE'),a('cmdS'),a('boost'),a('air')],check:c=>c.f.saved.length===2&&c.f.outtakes.length===2}
]
