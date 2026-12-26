const entry=['go:green','go:vine','go:free','go:spire','go:loomHouse']
const l=s=>s.split(' ').map(k=>'loom:'+k)
const cut=answer=>({id:'loom:cut',answer})
const job=(k,strip)=>['loom:job'+k,cut(strip),'loom:release']
const start=[entry,l('start addA release addB addC release mode mode1 addA release mode mode3 addC release mode mode5 addA release')]
export const tests=[
  {name:'Learn the shafts by hand',steps:start,check:c=>c.done('loom:under')&&c.count('coin')===22},
  {name:'A working set of public scales',steps:[start,job('clock','ABCA'),job('cream','+A-C'),job('plank','~ABC:A'),
    job('choir','HA HA HA HB HB HC'),job('chalk','HA ~B HC +A'),job('twin','+B~A-C:BHA'),job('all','+A+C+B+A+C+B')],
    check:c=>c.done('loom:house')&&c.has('loomShare')&&c.has('loomThumb')},
  {name:'Keep a cut through a typo',steps:[start,'loom:jobcream',cut('+A-C'),l('book save0 back clear book load0'),cut('!?'),l('trace release')],check:c=>c.f.best.cream.length===2}
]
