import {streets} from './streets.mjs'
const entry=['go:green','go:vine','go:free','go:spire','go:loomHouse']
const l=s=>s.split(' ').map(k=>'loom:'+k)
const cut=answer=>({id:'loom:cut',answer})
const job=(k,strip)=>['loom:job'+k,cut(strip),'loom:release']
const start=[entry,l('start addA release addB addC release mode mode1 addA release mode mode3 addC release mode mode5 addA release')]
const trip=(id,tape)=>['loom:street'+id,tape.split('/').map(s=>[cut(s),'loom:drop'])]
const arrival=[start,'loom:down',trip('door','C')]
export const tests=[
  {name:'All the porters’ demonstrations',steps:[start,'loom:down',streets.map(s=>trip(s.id,s.cut))],
    check:c=>c.has('loomPipe')&&c.has('loomGulls')&&c.has('loomGlass')&&Object.keys(c.f.routes).length===8},
  {name:'Eight gold pins',steps:[start,'loom:down',['B/AB','HC+C/BA/-BA','HB+B/A+C/+A','~B:A/-BC/C','HD-C/HA+A/C+B','-C/-A~B/AB','C+A/HA-A/-B','A-B/~A-B/C-A/+BA'].map((s,i)=>trip(streets[i].id,s))],
    check:c=>c.has('loomMedal')&&c.done('loom:pins')},
  {name:'Reverse interventions and falls',steps:[arrival,trip('soap','C'),l('streetbroth diagram shave0 wind addB drop up down wind')],
    check:c=>!c.f.drop.help&&!c.f.drop.cuts.length&&c.f.drop.cols.join('/')==='a1/2/1/2b'},
  {name:'Learn the shafts by hand',steps:start,check:c=>c.done('loom:under')&&c.count('coin')===22},
  {name:'A working set of public scales',steps:[start,job('clock','ABCA'),job('cream','+A-C'),job('plank','~ABC:A'),
    job('choir','HA HA HA HB HB HC'),job('chalk','HA ~B HC +A'),job('twin','+B~A-C:BHA'),job('all','+A+C+B+A+C+B')],
    check:c=>c.done('loom:house')&&c.has('loomShare')&&c.has('loomThumb')},
  {name:'Keep a cut through a typo',steps:[start,'loom:jobcream',cut('+A-C'),l('book save0 back clear book load0'),cut('!?'),l('trace release')],check:c=>c.f.best.cream.length===2}
]
