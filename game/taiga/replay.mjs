const trail=s=>s.split(' ').map(k=>'taiga:'+k)
const start='green market pass high frost taigaHouse'.split(' ').map(k=>'go:'+k)
const north=trail('lead march13 march10 march7 march4 march1 march15 march15 march15')
const south=trail('lead march1 march4 march7 march10 march13 march16 march16 march16')
const run=trail('listen home school swim13 leap10 swim7 leap4 eddy leap1 swim15')
const shaft=s=>['taiga:split',...[...s].map(k=>'taiga:tap'+k)]
const sleeper=[start,north,run,'taiga:walk2',shaft('NNNNEEWW'),shaft('SSSSWWWNWNNN'),shaft('NNNNESSSSEE'),trail('walk5 walk8 walk7 walk10 listenOld')]
const loft=['go:frost','go:high','go:pass','go:market','go:green','go:woods','go:wildsHall']
const visitors=[start,north,trail('home'),loft,'wilds:sign','wilds:loft','wilds:attune','wilds:watchCrew','wilds:rescue6','wilds:throw15','wilds:noisefear','wilds:throw0','wilds:throw0','wilds:noisekin','wilds:throw7','wilds:noisefear','wilds:throw12','wilds:hall','go:woods',start]
const summer=[start,north,south,trail('fireCall volunteer waterLine soak13 march13 march10 march11 march8 march5 march4 march1 march15 march15 march15'),
  trail('fireCall volunteer march0 march3 march4 march7 march8 march11 march14 march13 march16 march16 march16'),
  trail('fireCall volunteer march12 march9 march6 march7 march8 march5 march2 march15 march15 march15')]
export const tests=[
  {name:'The last lookout eats breakfast',steps:summer,check:c=>c.has('taigaScope')&&c.done('taiga:watch3')&&c.f.land.includes('ash')&&!c.f.fire},
  {name:'Smoke clears, burnt roads stay gone',steps:[start,north,south,trail('stores walk13 works road bank walk16 fireCall volunteer march13 relieve')],check:c=>!c.f.logs.includes(13)&&!c.f.fire&&c.f.herd[0]===13&&c.f.land[13]==='ash'},
  {name:'Four where three set out',steps:[start,north,trail('listen'),south],check:c=>c.done('taiga:round')&&c.has('taigaCall')&&c.f.lens},
  {name:'Salmon in the woods',steps:[start,north,run],check:c=>c.done('taiga:run')&&c.has('taigaLens')},
  {name:'Two go ahead to the blue net',steps:[start,north,trail('listen home walk13 works blind bank walk10 woman home school swim13 share swim10')],check:c=>c.f.run.n===9&&c.f.run.loss===3&&c.f.net==='shared'},
  {name:'The last two stay with Ire',steps:[start,north,trail('listen home school leap13 spawn swim10 spawn share')],check:c=>!c.f.run&&c.f.net==='shared'&&c.f.redds.length===2&&!c.done('taiga:silver')},
  {name:'Move a river, leave a road, come home',steps:[start,trail('stores walk12 cone walk9 works gate2 road bank home lead march12 march9')],check:c=>c.f.logs.includes(9)&&c.f.gate[9]===1&&c.has('taigaCone')},
  {name:'A boat older than the river',steps:[sleeper,trail('send rowing')],check:c=>c.at==='taigaHorn'&&c.done('taiga:back')&&c.f.perfect===3},
  {name:'Turn a river aside to find the handprint',steps:[sleeper,trail('walk7 walk4 works gate0 bank walk7 post walk10 stay')],check:c=>c.done('taiga:here')&&c.f.pool.includes(7)},
  {name:'Verd takes the long way home',steps:[start,north,trail('ridecart lead march2 march5 march8 march11 march14 march13 march16 march16 march16 map key4 gate0 bank')],check:c=>c.done('taiga:cart')&&c.f.gate[4]===-1},
  {name:'A bell in the bog',steps:[start,trail('melt melt melt melt'),north,trail('listen lead march2 march5 march8 march11 march14 march16 march16 march16 school swim13 spawn leap10 spawn release home school leap14 swim11 spawn release home bells walk13 hang walk10 hang walk11 hang home ring')],check:c=>c.done('taiga:bears')&&c.f.redds.length===3&&c.has('taigaWax',3)},
  {name:'A voice made from three rivers',steps:[visitors,trail('shags walk13 walk10 walk7 walk4 walk1 walk15 lead march0 works gate2 bank march4 works gate0 bank march6 works gate2 bank march10 march13 march16 march16 march16'),loft,'wilds:loft','wilds:rescue1','wilds:noisescout','wilds:throw7'],check:c=>c.has('taigaSpool')&&c.done('taiga:braid')&&c.state.flags.wilds.ear.board.noise==='scout'},
]

