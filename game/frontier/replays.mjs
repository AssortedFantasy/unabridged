const f=text=>text.split(' ').map(x=>'frontier:'+x)
const frost=['go:green','go:market','go:pass','go:high','go:frost','frontier:enter']
const steppe=['go:green','go:vine','go:steppe','frontier:enter']
const red=['go:green','go:woods','go:fell','go:red','frontier:enter']
const canal=[frost,f('ground stake field works water flowD2 source field goD2 works water flowC3 field goC3 works water flowB4 field goB4 works water flowA5 field roll roll roll roll')]
const union=[
  'path:past','path:pastcourt','wear:pathRing','go:green','go:market','buy:salt','buy:salt','buy:wood','go:green','go:vine','go:steppe','frontier:enter',
  f('ground stake gather field train bringsalt stocksalt stocksalt train bringcane stockwood train buytools letters letters field works bridge roadI4 field goI4 ground settle gather field works sites makehostel field works roadI3 field goI3 ground settle gather field assembly crownparish field works sites makechapel field works roadI2 field goI2 ground settle gather roll'),
  f('train bringgrain stockbread stockbread train labour labour field diplomacy meet1 gift sponsor listen treat league diplomacy meet2 gift sponsor listen treat league field roll'),
  f('train letters letters field diplomacy meet3 gift sponsor treat league diplomacy meet4 gift sponsor listen listen treat league field assembly finishconcord')
]
export const tests=[
  {name:'War voids a water licence even before muster',steps:[red,f('ground stake field goB5 works water licence flowA5 field diplomacy meet4 war truce field works water licence shutter')],check:c=>c.f.turn===0&&c.f.waterRights.length===1&&c.f.cuts[c.f.i].shut&&c.f.bag.silver===0},
  {name:'Four seals',steps:union,check:c=>c.has('frontSeal')&&c.done('frontier:concord')},
  {name:'The winter ember',steps:[steppe,f('ground stake evidencefire field works roadI4 field goI4 ground settle evidencefire field works roadI3 field goI3 ground settle evidencefire field assembly claims inquest1 enactwarm')],check:c=>c.f.acts.warm&&c.f.testimony.fire.length===3},
  {name:'Fire and ice',steps:[frost,f('ground stake field goF1 ground evidenceice field goG1 ground evidenceice field assembly claims inquest2 enactquiet')],check:c=>c.f.acts.quiet&&c.f.land[c.f.home].banks},
  {name:'An apprentice abroad',steps:['path:past','path:pastmill','path:traincraft','path:takejoin',steppe,
    f('ground stake field people letters invitepath field works strip sites makeyard field train practice field roll roll people guest0 swear')],
    check:c=>c.f.people[0].sworn&&c.f.people[0].key==='path'},
  {name:'Return a loan',steps:[steppe,f('ground stake field train pieces stockknife field roll train recall')],check:c=>c.has('knife')&&!c.f.land[c.f.i].display&&c.f.bag.shot>=4},
  {name:'Canal',steps:canal,check:c=>c.done('frontier:canal')&&c.has('frontChain')},
  {name:'Four doctrines',steps:[steppe,f('ground stake roll roll')],check:c=>c.f.land.some(h=>h.tunnels?.length)&&c.f.land.some(h=>h.spent)&&c.f.land.some(h=>h.flag===4&&h.site==='chapel')&&c.f.land.some(h=>h.quay)},
  {name:'Stop the flying column',steps:[steppe,f('ground stake field diplomacy meet2 tactics divert field roll')],check:c=>!c.f.land.some(h=>h.spent)},
  {name:'Foreign customer',steps:[steppe,f('ground stake field diplomacy meet3 gift tactics subscribe field roll')],check:c=>c.f.regimes[3].supplied&&c.f.bag.ore>=2},
  {name:'Powder',steps:[red,f('ground stake field train bringshot stockknife train buytools field army raisebows raisebows raisebows field goB5 war invest mantlet battery roll war mantlet battery honour')],check:c=>c.done('frontier:breach')},
  {name:'Offshore',seed:11,steps:[red,f('goA6 goA7 goA8 goA9 goB9 ground post stand field goC9 goD9 ground post'),Array(10).fill('frontier:valve')],check:c=>c.done('frontier:noon')&&c.done('frontier:oven')},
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
