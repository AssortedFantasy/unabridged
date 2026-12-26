const start=['go:green','go:market']
const mine=['go:pass','go:mine']
const dn='deep:down'
const turn=['deep:descend','deep:out']
const kin=['go:pass','go:market','go:green','go:inn','deep:kin']
const lift=['deep:jack','deep:lift']
const saved=[start,'buy:wood','buy:wood',mine,'ore',turn,'deep:props','deep:props','deep:bell','deep:descend',dn,lift,dn,dn,lift,dn,dn,lift,'deep:out']
const van=[saved,kin,start,mine,'deep:descend',dn,dn,'deep:east']
export const shiftTests=[
  {name:'Find Sol and send the van back down',steps:[van,'deep:vanwest','deep:dig','deep:sort','deep:storeore','deep:out','deep:descend',dn,dn,'deep:vanup','deep:hush','deep:vanup','deep:out','deep:van','deep:fetch7'],check:c=>c.done('deep:van')&&c.f.proof.includes('brake slip')&&c.f.sent===c.f.cycle&&!c.f.rooms[7].stash.ore&&c.has('ore',2)},
  {name:'Water for the timekeeper',steps:[saved,kin,start,mine,'deep:descend',c=>c.f.valves[0]?'deep:valve0':'wait',dn,c=>c.f.valves[1]===1?'wait':'deep:valve1',dn,'deep:flush','deep:east','deep:vanwater'],check:c=>c.done('deep:van')&&c.f.at===1&&c.f.strain===0},
  {name:'Change the load before surfacing',steps:[start,mine,'deep:descend','deep:dig','deep:scrape',dn,'deep:dig','deep:scrape',dn,'deep:dig','deep:sort','deep:storesalt','deep:pickore','deep:out'],check:c=>c.count('ore')===2&&c.f.rooms[7].stash.salt===4&&c.f.lamp===4},
  {name:'Hand over a partial rescue',steps:[start,'buy:wood',mine,'ore',turn,'deep:props','deep:bell','deep:descend',dn,lift,dn,dn,dn,dn,dn,'deep:out','deep:reserve','deep:shift',kin,'deep:bed1','deep:bed2'],check:c=>c.f.rescued.join()==='0'&&c.f.late.join()==='1,2'&&c.f.cycle===2},
  {name:'kennel',steps:[start,'go:quay','fish','go:market',mine,'deep:descend','deep:east','deep:tame','deep:out','deep:hound','wear:deepHound'],check:c=>c.f.recruits.length===1 && c.trait('stealth')>=1},
  {name:'reserve crew',steps:[start,mine,turn,'deep:bell','deep:descend',Array.from({length:8},()=>[dn,'deep:up']),'deep:out',kin,'deep:bed0','deep:bed1','deep:bed2'],check:c=>c.f.claims.length===3 && c.done('deep:families') && !c.done('deep:lifted')},
  {name:'two bells',steps:[saved,kin,start,mine,'deep:deposition','deep:descend',dn,dn,dn,dn,'deep:record','deep:out','deep:accord','go:pass','go:market','go:green','go:inn','deep:ena'],check:c=>c.done('deep:ena') && c.done('deep:lifted') && c.has('deepBook')},
  {name:'pit equipment',steps:[start,'buy:wood',mine,'deep:descend','deep:scrape','deep:out','deep:bench','deep:cutdeepMallet','deep:materialwood','deep:make','wear:deepMallet','deep:descend',dn,'deep:scrape','deep:out'],check:c=>c.trait('dig')===2 && c.has('deepChalk',2)},
]
