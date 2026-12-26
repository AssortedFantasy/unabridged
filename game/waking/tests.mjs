import {pieces} from './pieces.mjs'
export const door=['go:green','go:market','go:pass','go:ruin','go:wakingStall']
const keys=Object.keys(pieces)
export const act=(k,d=false)=>['waking:try'+k,{id:'waking:sequence',answer:d&&pieces[k].deep||pieces[k].path},'waking:listen']
export const show=keys.map(k=>act(k)), undertones=keys.map(k=>act(k,true))
const run=(id,path)=>['waking:race'+id,...[...path].map(k=>k==='*'?'waking:trap':'waking:run'+k)]
export const saveCrowd=[run('paper','*THGBTH'),run('roof','HTB*BGHBGBBT'),run('wake','*TGTBHBBTBTGB')]
const errands=['waking:name','wear:wakingHat','wait','rest','go:ruin','go:pass','go:market','buy:wood','sell:wood','go:pass','go:ruin','go:wakingStall','waking:diary','waking:freedom']
const toNeedle='ruin pass market green woods fell sky clock veil dmHouse'.split(' ').map(s=>'go:'+s)
const score=ink=>ink.split(' ').flatMap(s=>/^[0-7/]+$/.test(s)?[...s].map(i=>i==='/'?'dream:line':'dream:note'+i):'dream:'+s)
const earSteps=answer=>['waking:tools','waking:modestep',{id:'waking:sequence',answer},'waking:strand']
export default [
  {name:'Rye is introduced once',steps:[door,show.slice(0,6)],check:c=>c.done('waking:hush')&&c.state.xp.guile===3},
  {name:'A detour through the baths',steps:[door,act('sour'),'waking:trybath','waking:HW','waking:nudge','waking:deep',
    {id:'waking:sequence',answer:'HS BN TE HN'},'waking:listen','waking:archive','waking:trybath','waking:restart','waking:BN','waking:TE','waking:listen'],
    check:c=>c.f.solved.bath===2&&c.f.verses.bath.includes('drip')},
  {name:'The ring I almost missed',steps:[door,undertones,'waking:archive','waking:tryturn','waking:restart','waking:vows',
    earSteps('TN TN TW TW'),'waking:reset',earSteps('GS GS GW GW'),'waking:reset',earSteps('HE HE HS HS')],
    check:c=>c.has('wakingChain')&&c.f.vows.length===3},
  {name:'First acts of a free knight',steps:[door,show,saveCrowd,errands,'waking:colour7'],check:c=>c.done('waking:down')&&c.trait('speed')>0&&c.f.diary[1]&&c.f.diary[6]},
  {name:'An entire audience of you',steps:[door,show,saveCrowd,errands,toNeedle,
    score('needle castbrim hallhem 1230 foldBill self 2 verse0 56404223201 / verse4 / verse1 / verse5 self 033 verse2 124524 / verse6 / verse3 / verse7 lemons'),
    'waking:readBook','waking:full','waking:archive','waking:tryturn','waking:restart','waking:reverse','waking:pause','waking:opera'],
    check:c=>c.done('dream:whole')&&c.done('waking:portrait')&&c.at==='dreamStage'&&c.f.pos[0]===20},
  {name:'Hands off the lemon',steps:[door,'waking:trysour','waking:nudge','waking:TS','waking:undo','waking:pause','waking:resume','waking:TS','waking:listen'],check:c=>c.has('wakingPip')&&c.f.habits==='00'},
  {name:'All the first impulses',steps:[door,show],check:c=>c.done('waking:gone')&&c.has('wakingGlove')},
  {name:'The other things that could be heard',steps:[door,undertones,'waking:archive','waking:tryface','waking:read','waking:restart','waking:tools','waking:modestep','waking:FN'],check:c=>c.f.pos[0]===15&&Object.keys(c.f.under).length===12&&c.has('wakingWax')},
]
