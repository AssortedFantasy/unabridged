import {holds} from './holds.mjs'
export const start=['go:green','go:market','go:pass','go:high','go:descentCrane']
export const play=(...xs)=>xs.flatMap(x=>typeof x==='string'?'descent:'+x:x)
export const save=(i,wax=true)=>play('enter'+i,...holds[i][wax?'gold':'route'])
export const full=holds.map((_,i)=>save(i))
export const tests=[
  {name:'all passengers, seals and wings',steps:[start,full],check:c=>c.done('descent:wings')&&c.done('descent:clear')&&c.has('descentGlass')},
  {name:'return to the instant',steps:[start,save(0,false),play('repeat','enter0','hook','hook0','s','out','repeat','enter0','undo','release','help','again',...holds[0].gold)],check:c=>c.f.proofs.length===1&&c.f.wings.length===1}
]

