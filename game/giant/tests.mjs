const run=s=>s.split(' ').map(k=>k==='rest'||k==='wait'||k.includes(':')?k:'giant:'+k)
const launch=run('go:green go:market go:quay go:coast go:giantShale first build launch')
const take=[launch,run('gor2 gor1 cast bait1 drop')]
const set=[take,run('slip set')]
const tied=[set,
  run('haul5 haul2 helm2 haul4 part haul5 helm2 haul2 helm0 haul3 helm2 haul3 over'),
  run('helm2 haul2 helm0 haul6 helm0 haul3 helm0 haul5'),
  run('sweep2 sweep3 sweep3 sweep3 sweep3 sweep3 sweep3 bar in')]
export default [
  {name:'Two listens yield the three-step stride',steps:[launch,run('hear hear rise hear hear book marks guessr3 back gol2 sound cast pay4 drop slip set')],check:c=>c.f.anchor.i===6&&c.f.tracks[1].i===3&&c.f.stride===3&&c.done('giant:hook')},
  {name:'The line comes in loose',steps:[take,'giant:set'],check:c=>c.f.pricks===1&&c.f.shy===2&&!c.f.fight},
  {name:'One lost pull and a missing year',steps:[set,run('cut shore long')],check:c=>c.f.lastYear>=1&&c.f.cut===1&&c.f.ready},
  {name:'Out of water',steps:[launch,Array(36).fill('rest')],check:c=>!c.f.boat&&c.f.wrecks===1&&c.at==='giantShale'},
  {name:'Bare wreck after the glass',steps:[launch.slice(0,-1),run('plan fiteye back launch'),Array(36).fill('rest'),run('build launch'),Array(36).fill('rest'),run('long')],
    check:c=>c.f.wrecks===2&&c.f.made.includes('eye')&&c.f.fit.includes('eye')},
  {name:'Cut free even at the sill',steps:[tied,run('cut shore')],check:c=>!c.f.end&&c.f.cut===1&&c.f.clefts===1&&c.at==='giantShale'},
  {name:'Four shores of one sea',steps:[tied,run('free dry listen echo go:coast go:rim go:jade listen echo go:rim go:coast go:quay go:free go:spire go:ink listen echo go:spire go:free go:quay go:coast go:sun go:high go:frost listen echo')],
    check:c=>c.done('giant:echoes')&&c.done('giant:free')&&!c.done('giant:one')&&!c.has('giantEar')&&c.trait('focus')>=1&&c.trait('spirit')>=1},
  {name:'Stand on the rock and take its length',steps:[tied,
    run('high walk ear scars leave dry wear:giantEar')],
    check:c=>c.done('giant:one')&&c.f.measured===70&&c.wears('giantEar')&&c.at==='giantShale'},
]
