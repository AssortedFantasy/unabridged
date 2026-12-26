const enter=['go:green','go:market','go:quay','go:free','go:regattaSlip']
const play=str=>str.split(' ').map(s=>'regatta:'+s)
const cup=[
  enter,play('play1 2p1 1u2 3l1 1p3 3u1 1u1 3u1 1u1 3l1'),
  play('play2 1u1 2u1 3d1 1d1 2u1 1u1 2u1 1u1 2a1 1u1 2u1 1u1'),
  play('play3 1u2 2a1 1r2 2u1 3u1 2d1 1u1 1u2 3u1 1r2 2u1 1u1'),
  play('play4 1u1 2u1 1r1 2c1 1u2 1u1 2u1 1r1 2c1 1u2')
]
export default [
  {name:'Throw-in and relief shift',steps:[enter,play('rules play0 1r1 2p1 1u1 room olive seat1 usedace out play2 ask back ask quit')],check:c=>c.f.line[1]==='dace'&&c.f.wins===1&&c.f.games===2&&!c.f.match},
  {name:'Six before breakfast',steps:[cup,play('play5 2p1 3u1 1p2 1u1 2u1 1r1 2a1 1u2 room cask matel seat0 usebell seat2 useflea out')],check:c=>c.done('regatta:eye')&&c.f.wins===5&&c.has('regattaStrip')&&c.has('regattaCup')&&c.f.line.join()==='bell,crab,flea'}
]
