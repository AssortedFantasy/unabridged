import {pieces} from './pieces.mjs'
export const door=['go:green','go:market','go:pass','go:ruin','go:wakingStall']
const keys=Object.keys(pieces)
export const act=(k,d=false)=>['waking:try'+k,{id:'waking:sequence',answer:d&&pieces[k].deep||pieces[k].path},'waking:listen']
export const show=keys.map(k=>act(k)), undertones=keys.map(k=>act(k,true))
const run=(id,path)=>['waking:race'+id,...[...path].map(k=>k==='*'?'waking:trap':'waking:run'+k)]
export const saveCrowd=[run('paper','*THGBTH'),run('roof','HTB*BGHBGBBT'),run('wake','*TGTBHBBTBTGB')]
export default [
  {name:'First acts of a free knight',steps:[door,show,saveCrowd,'waking:name','wear:wakingHat','wait','rest','go:ruin','go:pass','go:market','buy:wood','sell:wood','go:pass','go:ruin','go:wakingStall','waking:diary','waking:freedom','waking:colour7'],check:c=>c.done('waking:down')&&c.trait('speed')>0&&c.f.diary[1]&&c.f.diary[6]},
  {name:'Hands off the lemon',steps:[door,'waking:trysour','waking:nudge','waking:TS','waking:undo','waking:pause','waking:resume','waking:TS','waking:listen'],check:c=>c.has('wakingPip')&&c.f.habits==='00'},
  {name:'All the first impulses',steps:[door,show],check:c=>c.done('waking:gone')&&c.has('wakingGlove')},
  {name:'The other things that could be heard',steps:[door,undertones,'waking:archive','waking:tryface','waking:read','waking:restart','waking:tools','waking:modestep','waking:FN'],check:c=>c.f.pos[0]===15&&Object.keys(c.f.under).length===12&&c.has('wakingWax')},
]
