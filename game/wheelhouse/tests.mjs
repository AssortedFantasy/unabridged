const to=['go:green','go:market','go:quay','go:coast','go:rim','go:wheelhouseDeck']
const play=s=>s.split(' ').map(k=>'wheelhouse:'+k)
export const tests=[
  {name:'Siege',steps:[to,play('staff lesson1 dock02 dock11')],check:c=>c.done('wheelhouse:siege')},
  {name:'Minister',steps:[to,play('game2 bet1 check')],check:c=>c.f.net===1&&c.has('coin',13)},
  {name:'Brick',steps:[to,play('staff lesson0 load0 load0 load1 turn0 load1 load1 load1')],check:c=>c.done('wheelhouse:trim')},
  {name:'Laundry',steps:[to,play('staff lesson2 cloth1')],check:c=>c.done('wheelhouse:tell')}
]

