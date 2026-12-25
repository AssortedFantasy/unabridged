const start=['go:green','go:market']
const mine=['go:pass','go:mine']
const dn='deep:down'
const turn=['deep:descend','deep:out']
const kin=['go:pass','go:market','go:green','go:inn','deep:kin']
const lift=['deep:jack','deep:lift']
const saved=[start,'buy:wood','buy:wood',mine,'ore',turn,'deep:props','deep:props','deep:bell','deep:descend',dn,lift,dn,dn,lift,dn,dn,lift,'deep:out']
export const shiftTests=[
  {name:'kennel',steps:[start,'go:quay','fish','go:market',mine,'deep:descend','deep:east','deep:tame','deep:out','deep:hound','wear:deepHound'],check:c=>c.f.recruits.length===1 && c.trait('stealth')>=1},
  {name:'reserve crew',steps:[start,mine,turn,'deep:bell','deep:descend',Array.from({length:8},()=>[dn,'deep:up']),'deep:out',kin,'deep:bed0','deep:bed1','deep:bed2'],check:c=>c.f.claims.length===3 && c.done('deep:families') && !c.done('deep:lifted')},
  {name:'two bells',steps:[saved,kin,start,mine,'deep:deposition','deep:descend',dn,dn,dn,dn,'deep:record','deep:out','deep:accord','go:pass','go:market','go:green','go:inn','deep:ena'],check:c=>c.done('deep:ena') && c.done('deep:lifted') && c.has('deepBook')},
  {name:'pit equipment',steps:[start,'buy:wood',mine,'deep:descend','deep:scrape','deep:out','deep:bench','deep:cutdeepMallet','deep:materialwood','deep:make','wear:deepMallet','deep:descend',dn,'deep:scrape','deep:out'],check:c=>c.trait('dig')===2 && c.has('deepChalk',2)},
]
