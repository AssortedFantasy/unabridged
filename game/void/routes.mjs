import {plot} from './flight.mjs'

export const v = s => s.split(/\s+/).map(x=>x.includes(':') || ['rest','wait'].includes(x)?x:'void:'+x)
export const sky = v('go:green go:woods go:fell go:sky go:voidArch cook cross')
export const go = w => ['void:plot'+w,c=>plot(c.f.orbit,w,c.hour).delay?'void:coast':'void:fly','void:land']
export const travel = w => ['void:board','void:fill',go(w)]
export const start = w => [sky,v('board sight'),go(w)]
// Fitting positions in the shrinking hand, P/G tube orders, / next watch,
// + repairs. Use real shuffled openings, no deck or hull overrides.
const night=s=>[...s].map(n=>'void:'+(({P:'pipeparley',G:'pipeguard','/':'passWatch','+':'patch'})[n]||'play'+n))
const hatch=[sky,v('almanac board keel')]
const storm=[hatch,v('storm0')]
const tenancy=[sky,v('board plotCinder run fareBook fare2 fare3 swapFare0 heatDown upFare fill'),go('Loom'),
  v('board cabin chooseFare1 settlesundays fare8 fare9 heatUp slideice slidestove upFare fill'),go('Arch'),
  v('board cabin chooseFare4 settleopen fare0 fare1 slidestove slidestove slideice slideice upFare fareMeal fill'),go('Quince'),
  v('board cabin chooseFare0 settleyard fare6 fare7 heatDown slidestove slidestove upFare fill'),go('Lilt'),
  v('board cabin chooseFare3 settledock fare4 fare5 heatUp upFare fareSun plotCinder run cabin chooseFare2 settleink upFare fareInk')]
export const tests=[
  {name:'the landladies come home by the root',steps:[start('Loom'),v('board fareBook fare8 fare9 upFare fill'),go('Quince'),v('go:voidStalk drive2 right up right right right right level right shoes sleep root leaveBud rootpath')],check:c=>c.at==='voidPort'&&c.f.fares.delivered.length===2&&c.f.fares.bunks.every(n=>n<0)},
  {name:'a rough crossing and a free tow',steps:[sky,v('board plotCinder run fareBook fare2 fare3 upFare fill'),go('Loom'),v('board cabin fare8 upFare lift')],check:c=>!c.f.fares.bonds.length&&c.f.fares.delivered.length===2&&c.f.fares.bunks.every(n=>n<0)},
  {name:'the spare room',steps:tenancy,check:c=>c.done('void:mates')&&c.has('voidFare')&&c.has('ink')},
  {name:'warm hands',steps:[storm,night('221P+010P/000+012/241P/1'),v('upKeel plotCinder fly weatherGuests0')],check:c=>c.f.orbit==='Arch'&&c.f.currents[0]===1},
  {name:'broken wind',steps:[storm,night('443G/03+300/520/013G/11+512G/311G/233G/221G/033G/40'),v('upKeel plotCinder fly lift go:voidArch cross board weatherWind0')],check:c=>c.f.orbit==='Cinder'&&c.f.currents[0]===2},
  {name:'number six',seed:2,steps:[storm,night('033/0+030P/4+323P/532'),v('storm1'),night('412P+142P/51+303/510P/53'),v('storm4'),night('522P/+002P/232/5+000P/041P/54')],check:c=>c.done('void:otherHouse')&&c.has('voidWindow')},
  {name:'the suspended watch',steps:[storm,v('stack resumeWatch cup upKeel keel abandonKeel resumeKeel passWatch passWatch passWatch')],check:c=>!c.f.keel.run&&c.f.keel.losses===1},
  {name:'three days before alignment',steps:[sky,v('board sight plotQuince windows trim3 land')],check:c=>c.at==='voidPith'&&c.hour===96&&c.f.fuel===4},
  {name:'the backwards ephemeris',steps:[sky,v('almanac board sight'),go('Cinder'),v('board sight fit-108 fit192 fit-192 fill'),go('Black'),v('board lift')],check:c=>c.at==='sky' && c.f.solved},
  {name:'round March in a house',steps:[start('Loom'),travel('Quince'),travel('Lilt'),travel('Cinder'),travel('Arch'),v('back')],check:c=>c.f.flown.length===5&&c.at==='voidArch'},
  {name:'a very fast kettle',steps:[sky,v('board plotLilt run land')],check:c=>c.at==='voidChoir'}
]
