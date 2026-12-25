const walk=s=>s.split(' ').map(x=>x[0]==='@'?'go:'+x.slice(1):x.includes(':')?x:'after:'+x)
const night=walk('@green @market buy:wood buy:wood @pass @mine')
const cross=walk('@under @still cross')
const crew=[night,'ore',walk('deep:descend deep:out deep:props deep:props deep:bell deep:descend deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:out @pass @market @green @inn deep:kin @green @market @pass @mine')]
const allRooms=walk('@green @woods wood wood wood @fen herb @under @still cross @afterHall @afterCourt @afterClay kiln @afterReed mill @afterCourt @afterHall @afterRow lease supplyroof bringafterTile supplyroof bringafterTile supplyward bringherb')
export const moreTests=[
  {name:'a dead man’s pay',steps:[crew,cross,walk('@afterHall @afterCourt sol swear1 swear0 swear2 @afterHall @afterRow levy @afterHall @afterGate leave @under @mine deep:wages @pass @market @green @inn letter @green @market @pass @mine'),cross,walk('@afterHall @afterRow reply')],check:c=>c.done('after:sol') && c.done('after:answer') && c.done('deep:wages') && c.has('afterLocket')},
  {name:'a city wash house',steps:[allRooms.map(x=>x==='after:herb'?'herb':x==='after:wood'?'wood':x),Array(4).fill(walk('supplyaddBed bringwood')),walk('house0 house1 house2 house3 house4 stew stay stay place0 place1 place2 place3 place4 @afterHall rentwash @afterRow washday')],check:c=>c.done('after:street') && c.has('afterPail') && c.has('cloth',2)},
  {name:'a working disguise',steps:[walk('@green @market buy:cloth @pass @mine'),cross,walk('@afterHall @afterCourt @afterClay kiln @afterCourt @afterHall @afterHouse invite0 bench cutafterMask materialcloth make wear:afterMask @afterMarket buy4 @afterGate leave')],check:c=>c.has('afterGold') && c.wears('afterMask')},
  {name:'supply failure and return',steps:[night,cross,walk('@afterHall @afterRow lease house0'),Array(20).fill(c=>c.f.lodgers.length?'after:stay':'wait'),walk('house0')],check:c=>c.f.lodgers[0]?.years===0}
]
