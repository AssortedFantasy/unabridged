const f=text=>text.split(' ').map(x=>'frontier:'+x)
const frost=['go:green','go:market','go:pass','go:high','go:frost','frontier:enter']
const steppe=['go:green','go:vine','go:steppe','frontier:enter']
const red=['go:green','go:woods','go:fell','go:red','frontier:enter']
export const tests=[
  {name:'The warning',steps:[red,f('goB4 goC4 ground post pull0 pull2')],check:c=>c.done('frontier:bells')&&c.f.land.filter(h=>h.wonder).every(h=>h.known)},
  {name:'Deep water grain',steps:[steppe,f('goH5 ground post lift02 lift01 lift21 lift02 lift10 lift12 lift02 field roll')],check:c=>c.done('frontier:boat')},
  {name:'The little sun',steps:[steppe,f('goI4 goI3 goI2 ground post'),Array(10).fill('frontier:valve'),'frontier:sun2'],check:c=>c.done('frontier:oven')&&c.f.sluice===1},
  {name:'Manoeuvres',steps:[red,f('ground stake field goB5 war invest battery roll war retreat')],check:c=>c.f.land[c.f.i].scar>=2&&!c.f.land[c.f.i].siege},
  {name:'First roll',steps:[frost,f('ground stake gather field people letters invitelocal field roll out'),'rest','frontier:enter'],
    check:c=>c.f.turn===1&&c.f.people[0].age===1&&c.done('frontier:camp')},
  {name:'Charter',steps:[steppe,f('ground stake field goI4 ground settle field goI3 ground settle field assembly crownparish')],
    check:c=>c.done('frontier:nation')},
  {name:'Witnesses',steps:[red,f('diplomacy meet4 gift diplomacy meet3 gift field survey ages survey row5 viewA5 field train bringgrain stockbread')],
    check:c=>c.f.courts[4].stage===1&&c.f.courts[3].stage===1}
]
