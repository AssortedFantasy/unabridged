const trail=s=>s.split(' ').map(k=>'taiga:'+k)
const start='green market pass high frost taigaHouse'.split(' ').map(k=>'go:'+k)
const north=trail('lead march13 march10 march7 march4 march1 march15 march15 march15')
const south=trail('lead march1 march4 march7 march10 march13 march16 march16 march16')
const run=trail('listen home school swim13 leap10 swim7 leap4 eddy leap1 swim15')
const shaft=s=>['taiga:split',...[...s].map(k=>'taiga:tap'+k)]
const sleeper=[start,north,run,'taiga:walk2',shaft('NNNNEEWW'),shaft('SSSSWWWNWNNN'),shaft('NNNNESSSSEE'),trail('walk5 walk8 walk7 walk10 listenOld')]
export const tests=[
  {name:'Four where three set out',steps:[start,north,trail('listen'),south],check:c=>c.done('taiga:round')&&c.has('taigaCall')&&c.f.lens},
  {name:'Salmon in the woods',steps:[start,north,run],check:c=>c.done('taiga:run')&&c.has('taigaLens')},
  {name:'Move a river, leave a road, come home',steps:[start,trail('stores walk12 cone walk9 works gate2 road bank home lead march12 march9')],check:c=>c.f.logs.includes(9)&&c.f.gate[9]===1&&c.has('taigaCone')},
  {name:'A boat older than the river',steps:[sleeper,trail('send rowing')],check:c=>c.at==='taigaHorn'&&c.done('taiga:back')&&c.f.perfect===3},
  {name:'Turn a river aside to find the handprint',steps:[sleeper,trail('walk7 walk4 works gate0 bank walk7 post walk10 stay')],check:c=>c.done('taiga:here')&&c.f.pool.includes(7)},
  {name:'Verd takes the long way home',steps:[start,north,trail('ridecart lead march2 march5 march8 march11 march14 march13 march16 march16 march16 map key4 gate0 bank')],check:c=>c.done('taiga:cart')&&c.f.gate[4]===-1},
  {name:'A bell in the bog',steps:[start,trail('melt melt melt melt'),north,trail('listen lead march2 march5 march8 march11 march14 march16 march16 march16 school swim13 spawn leap10 spawn release home school leap14 swim11 spawn release home bells walk13 hang walk10 hang walk11 hang home ring')],check:c=>c.done('taiga:bears')&&c.f.redds.length===3&&c.has('taigaWax',3)},
]

