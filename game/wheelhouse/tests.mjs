const to=['go:green','go:market','go:quay','go:coast','go:rim','go:wheelhouseDeck']
const play=s=>s.split(' ').map(k=>'wheelhouse:'+k)
const office=play('game2 bet1 check floor game1 bet0 quit floor office shift')
const voyage=[
  play('peek seat1 land1 pin guard seat1 land1 dock shift'),
  play('guard seat1 land1 chest reverse seat1 land1 dock shift'),
  play('seat2 land1 pair reverse seat2 land1 dock shift'),
  play('guard seat2 land1 callCal reverse seat0 land1 bravo seat0 land1 whistle seat0 land0 surety seat2 land1 seat0 land1 dock match challenge')
]
const fish=['go:rim','go:wheelYard','go:wheelNets','wheel:loftfish','wheel:castorchard']
const orchard='netrun mateshoot tagFish nettow matetack tagFish netsave matesave tagFish netsave matetow tagFish netbrake matetow tagFish'.split(' ').map(k=>'wheel:'+k)
const counter=['go:wheelYard','go:rim','go:wheelhouseDeck']
const cork=['go:rim','go:wheelYard','wheel:menupick','wheel:pickcork']
const comeback=['wheel:press','wheel:save','wheel:shoot','wheel:run','wheel:brake']
const smoke='castsmoke netshoot matepress tagFish netrun materun tagFish netsave matetack tagFish nettow matestop tagFish netshoot materun tagFish netbrake materun tagFish'.split(' ').map(k=>'wheel:'+k)
const berth=[
  to,play('odds booknet term0 term4 write1'),fish,orchard,
  counter,play('odds booknet term3 term5 write1'),fish.slice(0,3),'wheel:castorchard',orchard.map((x,i)=>[2,5,11].includes(i)?'wheel:boxFish':x),
  counter,play('odds booknet term2 term6 write1'),fish.slice(0,3),smoke,
  'wheel:netLoft','wheel:loftmates',{id:'wheel:private',answer:'Tressa'},'wheel:netLoft','wheel:loftfish','wheel:castorchard'
]
const shade=[berth.slice(0,9),counter]
const crossFish=[shade,play('odds booknet term0 write3'),fish.slice(0,3),'wheel:castorchard',
  orchard.slice(0,9),'wheelhouse:cross',orchard.slice(9,12)]
export const tests=[
  {name:'Catch Bette',steps:[to,play('odds bookrace term0 term1 write5'),cork,comeback],
    check:c=>c.state.flags.wheel.lastHeat.gap===0&&c.f.bookNet===25&&c.f.rulings.includes('race1')},
  {name:'Two black flags',steps:[shade,play('odds bookrace term1 write5'),cork,comeback.slice(0,3),'wheelhouse:cross',comeback.slice(3)],
    check:c=>c.f.bookNet===37&&c.f.rulings.includes('race1')&&c.state.flags.wheel.lastHeat.crossed},
  {name:'Let Don through',steps:[crossFish,'wheel:netsave','wheel:matebrake','wheel:tagFish'],
    check:c=>c.f.bookNet===25&&c.state.flags.wheel.lastCatch.crossed},
  {name:'Caught everything except the crossing',steps:[crossFish,orchard.slice(12)],
    check:c=>c.f.bookNet===4&&!c.f.slip&&!c.state.flags.wheel.lastCatch.crossed},
  {name:'Appeals',steps:[to,play('hall prove0 load0 load0 load0 load1 load1 load1 turn1 draw load1 prove1 dock00 dock10 dock12 dock01 prove2 push')],check:c=>c.done('wheelhouse:bench')&&c.has('wheelhouseGavel')},
  {name:'Clerk',steps:[to,play('game2 bet1 check floor hall study2 pinFile again push shelf hallExit game2 bet0 push')],check:c=>c.f.files[2].locked&&c.f.files[2].deal.mine===8},
  {name:'Two boats',steps:berth,check:c=>c.done('wheelhouse:sponsor')&&c.has('wheelhouseShade')&&c.state.flags.wheel.net.moniker==='Tressa'},
  {name:'Fish ticket',steps:[to,play('odds booknet term0 term4 write3'),fish,orchard],check:c=>!c.f.slip&&c.f.bookNet===12&&c.f.rulings.length===2},
  {name:'Forfeit',steps:[to,play('odds booknet write1'),fish,'wheel:cutNet'],check:c=>!c.f.slip&&c.f.bookNet===-1},
  {name:'Racing ticket',steps:[to,play('odds bookrace term3 write3'),'go:rim','go:wheelYard','go:wheelTent','wheel:tentcrew','wheel:seatkid','wheel:seatclerk','go:wheelYard','wheel:menupick','wheel:pickcork','wheel:press','wheel:run','wheel:shoot','wheel:run','wheel:brake'],check:c=>!c.f.slip&&c.f.bookNet===6},
  {name:'The Prize',steps:[to,office,voyage,play('double pick0 load0 load0 load0 load1 load1 load1 turn1 draw load1 pick1 dock00 dock02 dock01 dock02 pick2 fold chartertrust')],
    check:c=>c.done('wheelhouse:safe')&&c.done('wheelhouse:prize')&&c.f.charter==='trust'&&c.has('wheelhouseFlag')},
  {name:'Stand in',steps:[to,office,play('sub cover1 quit post land1 chest')],check:c=>c.f.night.hold[0].id===11},
  {name:'Siege',steps:[to,play('staff lesson1 dock02 dock11')],check:c=>c.done('wheelhouse:siege')},
  {name:'Minister',steps:[to,play('game2 bet1 check')],check:c=>c.f.net===1&&c.has('coin',13)},
  {name:'Brick',steps:[to,play('staff lesson0 load0 load0 load1 turn0 load1 load1 load1')],check:c=>c.done('wheelhouse:trim')},
  {name:'Laundry',steps:[to,play('staff lesson2 cloth1')],check:c=>c.done('wheelhouse:tell')}
]
