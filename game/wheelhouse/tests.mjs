const to=['go:green','go:market','go:quay','go:coast','go:rim','go:wheelhouseDeck']
const play=s=>s.split(' ').map(k=>'wheelhouse:'+k)
const office=play('game2 bet1 check floor game1 bet0 quit floor office shift')
const voyage=[
  play('peek seat1 land1 pin guard seat1 land1 dock shift'),
  play('guard seat1 land1 chest reverse seat1 land1 dock shift'),
  play('seat2 land1 pair reverse seat2 land1 dock shift'),
  play('guard seat2 land1 callCal reverse seat0 land1 bravo seat0 land1 whistle seat0 land0 surety seat2 land1 seat0 land1 dock match challenge')
]
export const tests=[
  {name:'The Prize',steps:[to,office,voyage,play('double pick0 load0 load0 load0 load1 load1 load1 turn1 draw load1 pick1 dock00 dock02 dock01 dock02 pick2 fold chartertrust')],
    check:c=>c.done('wheelhouse:safe')&&c.done('wheelhouse:prize')&&c.f.charter==='trust'&&c.has('wheelhouseFlag')},
  {name:'Stand in',steps:[to,office,play('sub cover1 quit post land1 chest')],check:c=>c.f.night.hold[0].id===11},
  {name:'Siege',steps:[to,play('staff lesson1 dock02 dock11')],check:c=>c.done('wheelhouse:siege')},
  {name:'Minister',steps:[to,play('game2 bet1 check')],check:c=>c.f.net===1&&c.has('coin',13)},
  {name:'Brick',steps:[to,play('staff lesson0 load0 load0 load1 turn0 load1 load1 load1')],check:c=>c.done('wheelhouse:trim')},
  {name:'Laundry',steps:[to,play('staff lesson2 cloth1')],check:c=>c.done('wheelhouse:tell')}
]


