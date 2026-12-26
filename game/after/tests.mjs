const walk=s=>s.split(' ').map(x=>x[0]==='@'?'go:'+x.slice(1):x.includes(':')?x:'after:'+x)
const night=walk('@green @market buy:wood buy:wood @pass @mine')
const cross=walk('@under @still cross')
const sponsor=[walk('@green @market buy:cloth @pass @mine'),cross,walk('@afterHouse invite0 friend0 scrub @afterRow lease house0 @afterHouse sponsor00 @afterRow')]
const crew=[night,'ore',walk('deep:descend deep:out deep:props deep:props deep:bell deep:descend deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:out @pass @market @green @inn deep:kin @green @market @pass @mine')]
const allRooms=walk('@green @woods wood wood wood @fen herb @under @still cross @afterHall @afterCourt @afterClay kiln @afterReed mill @afterCourt @afterHall @afterRow lease supplyroof bringafterTile supplyroof bringafterTile supplyward bringherb')
export const moreTests=[
  {name:'A wall you can take down',steps:[sponsor,walk('place0')],check:c=>!c.f.sickroom&&c.f.placed.includes(0)&&c.f.sponsors[0].spent},
  {name:'One winter on Merel’s signature',steps:[sponsor,Array(16).fill(c=>c.f.sponsors[0].spent?'wait':'after:stay')],check:c=>c.f.sponsors[0].spent&&c.f.lodgers[0]?.cold===1},
  {name:'Burn a hand for the refuge',steps:[walk('@green @market buy:cloth @pass @mine'),cross,walk('@afterMarket buy3 @afterGate wrap leave cross @afterHall @afterRow lease supplycoal bringafterCandle')],check:c=>!c.has('afterCandle')&&c.f.woodpile===6},
  {name:'a dead man’s pay',steps:[crew,cross,walk('@afterHall @afterCourt sol swear1 swear0 swear2 @afterHall @afterRow levy @afterHall @afterGate leave @under @mine deep:wages @pass @market @green @inn letter @green @market @pass @mine'),cross,walk('@afterHall @afterRow reply')],check:c=>c.done('after:sol') && c.done('after:answer') && c.done('deep:wages') && c.has('afterLocket')},
  {name:'a city wash house',steps:[allRooms.map(x=>x==='after:herb'?'herb':x==='after:wood'?'wood':x),Array(4).fill(walk('supplyaddBed bringwood')),walk('house0 house1 house2 house3 house4 stew stay stay place0 place1 place2 place3 place4 @afterHall rentwash @afterRow washday')],check:c=>c.done('after:street') && c.has('afterPail') && c.has('cloth',2)},
  {name:'a working disguise',steps:[walk('@green @market buy:cloth @pass @mine'),cross,walk('@afterHall @afterCourt @afterClay kiln @afterCourt @afterHall @afterHouse invite0 bench cutafterMask materialcloth make wear:afterMask @afterMarket buy4 @afterGate leave')],check:c=>c.has('afterGold') && c.wears('afterMask')},
  {name:'supply failure and return',steps:[night,cross,walk('@afterHall @afterRow lease house0'),Array(20).fill(c=>c.f.lodgers.length?'after:stay':'wait'),walk('house0')],check:c=>c.f.lodgers[0]?.years===0}
]
