// Scripts use public controls only. The runner also replays through JSON.
const v=s=>s.split(' ').map(k=>'vault:'+k)
const watch=n=>Array(n).fill('vault:watch')
const up=['go:green','go:market']
const start=[...up,'go:pass','go:mine','vault:enter']
const launch=[up,'buy:rope','buy:oil','buy:cloth','go:pass','go:mine',
  v('enter stores bringrope bringoil bringcloth desk map level2 roomC2 roomC3 dig roomC4 dig roomC5 dig roomC6 dig mend roomC7 dig mend post roomC6 roomC5 roomB5 dig mend roomC5 roomD5 dig mend roomC5 roomC4 roomC3 roomB3 dig roomA3 dig mend roomB3 roomC3 roomD3 dig roomE3 dig mend desk keel')]
export const tests=[
  {name:'First watch',steps:[start,v('map level1 roomA1 dig build home buildgrove'),v('watch leave'),'rest','vault:enter'],check:c=>c.f.watch===1&&c.f.stock.wood>=12&&c.f.stock.meals>=24},
  {name:'Pressure',steps:[start,v('map level1 roomE1 dig roomE2 dig build works buildmotor fit lip room watch watch watch cap dry')],check:c=>c.f.rooms[9].plug&&!c.f.rooms[9].wet},
  {name:'Collapse',steps:[start,v('map level2 roomC2 roomC3 dig roomC4 dig roomC5 dig roomB5 dig roomC5 roomD5 dig roomC5 watch watch clear')],check:c=>c.done('vault:rescue')&&c.f.rooms[22].post},
  {name:'The spindle',steps:[up,'buy:cloth','go:pass','go:mine',v('enter stores bringcloth desk map level2 roomC2 roomC3 dig build industry buildlibrary orders hire1'),v('production watch watch watch tech techmulch desk kin person0 toast kin watch watch person0 gift leave'),'go:pass','go:market','go:green','go:woods','vault:road'],check:c=>c.has('vaultArt0')&&c.f.tech.mulch&&c.count('bread')===3},
  {name:'Stand',steps:[start,v('war muster1 muster3 dare watch hold bolt'),c=>c.f.invader?'vault:watch':'vault:desk'],check:c=>c.done('vault:wall')},
  {name:'Barge',steps:[start,watch(2),v('port common sign desk map level2 roomC2 roomC3 dig desk port fill')],check:c=>c.f.credit===4&&c.has('coin',20)},
  {name:'Round the meadow',steps:[launch,v('launch turn0 turn0 turn0 turn1 turn0 leave rideunder ridecoast')],check:c=>c.at==='coast'&&c.done('vault:sail')&&c.f.friend},
  {name:'A dry road',steps:[launch,v('wreckC6 use desk keel anchor leave ridecoast')],check:c=>c.done('vault:road')&&c.f.grief===3}
]
