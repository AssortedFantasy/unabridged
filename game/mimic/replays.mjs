const start=['go:green','go:market','go:quay','go:coast','go:rim','go:mimicBeach','mimic:foot']
const play=s=>s.split(' ').map(x=>'mimic:'+x)
const first=play('board to8 copy to7 land')
const walked=[[17,12,11],[17,12,8,7],[17,12,18,12,11,5,6,12,18,18,19],[17,11,10,6,2,3,8,12,17,16]].map(a=>['mimic:dive',...a.map(i=>'mimic:step'+i)])
const museum=s=>s.split(' ').map(x=>x.includes(':')?x:'treasure:'+x)
const open=[start,first,play('board to4 still copy still to1 copy still to4 to7 land')]
const complete=[open,play('board to8 to6 copy still to5 copy still to2 copy still to7 land board to9 parcel copy still to3 ring veil copy to7 land')]
const sleep=[open,play('night stay undo stay wake resumeNight r2m night c1m r1p r1m r2m stay night c3p r1m r2p r1p night r1p r2p c1p r2m stay night c3p r2m c1m r1m stay r3m night')]
const accomplice=museum('go:green go:market go:trHouse join clock wind tapA tapC offer clockOut go:market go:quay go:coast go:rim go:mimicBeach mimic:foot mimic:board mimic:double mimic:to8 mimic:parcel mimic:pass')
export const tests=[
  {name:'a parcel changes hands',steps:[accomplice,play('copy pause resume to7 land')],check:c=>c.f.saved[8]&&c.done('mimic:debut')&&c.f.best===3},
  {name:'a search returns the parcel to its ticketed room',steps:[accomplice,play('still still still still still')],check:c=>!c.f.run.friend.pocket.length&&!!c.f.run.stock[8]&&!c.f.run.bag.length},
  {name:'the long way home',steps:[start,first,play('hearing lift0 ride0 give3 ride3 ride3 sign1 file'),walked,play('dive heel unstep float down cut')],check:c=>c.done('mimic:church')&&c.done('mimic:road')&&c.has('mimicFlowers')},
  {name:'a studded walk',steps:[start,first,play('hearing lift0 ride0 give3 ride3 ride3 sign1 file'),walked,play('dive step17 step18 step13 step7 step3 step2 step7 step11 step6')],check:c=>c.f.studs>=4&&c.has('gem')&&c.has('ore')},
  {name:'the missing boot',steps:[start,first,play('hearing lift0 hold returnHearing ride0 give3 ride3 ride3 sign1 file board pipe cloak copy still to4 to7 land')],check:c=>c.has('mimicSpurs')&&c.f.saved[1]&&c.has('coin',15)},
  {name:'the blotter',steps:[start,first,play('hearing ride0 ride0 ride0 ride0 ride0 ride0 file board blind to5')],check:c=>c.f.run.heat===1&&!c.f.run.seen},
  {name:'two pockets',steps:[museum('go:green go:market go:trHouse join clock wind tapA tapC offer clockOut go:market go:quay go:coast go:rim go:mimicBeach mimic:foot mimic:board mimic:double mimic:to8 mimic:pocket mimic:copy mimic:to7 mimic:land go:rim go:coast go:quay go:market go:trHouse clock voyage0 tapA tapI tapG tapA tapH tapG voyage1 tapF tapA tapI tapH tapD clockOut go:market go:quay go:coast go:rim go:mimicBeach'),play('board double to4 pocket to1 pocket to4 to7 land board to4 still copy still to1 copy still to4 to7 land night brass r1p')],check:c=>c.done('mimic:debut')&&c.done('treasure:voyage0')&&c.f.night.history.at(-1).feet},
  {name:'caught',steps:[start,first,play('board to4 copy pause resume to1')],check:c=>c.f.saved[8]&&!c.f.saved[4]&&c.at==='mimicBeach'},
  {name:'invisible',steps:[complete,play('customs to8 parcel still to6 parcel still to3 veil parcel still to7 land')],check:c=>c.has('mimicClasp')&&c.has('mimicSoles')&&c.done('mimic:ghost')},
  {name:'inland',steps:[sleep,play('r2p r3m c2m r1p c1p breakfast charter stay r1p c2m c1m c3p')],check:c=>c.done('mimic:land')&&c.f.crossings===1&&c.has('mimicChain')},
  {name:'offshore',steps:[sleep,play('r2m c1p r3m c2p c3m c3m ferrybone')],check:c=>c.done('mimic:sea')&&c.at==='bone'}
]
