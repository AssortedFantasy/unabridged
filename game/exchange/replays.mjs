// Real trips and real coin. New traders can always carry loads to finance
// a first lease. Keep the fixtures independent of other campaigns.
const e=s=>s.trim().split(/\s+/).map(k=>'exchange:'+k)
const start=['go:green','go:market','exchange:enter']
const finance=n=>[e('accounts'),Array(n).fill('exchange:porter'),e('home')]
const wheat=e('browse list0 inspectexWheat')
const shift=[start,finance(7),e('accounts in20 home'),wheat,e('found modestore clear clear')]
const road=[start,e('browse list0 inspectbread store home warehouse privatebread take compare destfree')]
const order=[start,e('orders post0 home district visitfree home orders')]
const long=Array(6).fill('exchange:clear')
const buyRoof=[start,finance(12),e('exit'),'buy:wood','buy:wood',e('enter browse list4 inspectexPlank')]
export const tests=[
  {name:'wholesale',steps:[start,wheat,e('lot3 buy sell exit')],check:c=>c.f.sold===3&&c.at==='market'&&!c.has('exWheat')&&c.count('coin')<12},
  {name:'daily clearing',steps:[start,long,long],check:c=>c.f.day===12&&c.f.loads.length>0&&c.f.merchants.some(m=>m.gain>0)},
  {name:'private lease',steps:shift,check:c=>c.f.towns.market.bin.exWheat===6&&c.f.wages===4},
  {name:'grist',steps:[shift,e('home warehouse privateexWheat lot3 take home exit'),'buy:wood',e('enter browse list0 inspectbread make')],check:c=>c.count('bread')===6&&c.count('exWheat')===1},
  {name:'consignment',steps:[road,e('bagstore clear clear home warehouse')],check:c=>c.f.towns.free.bin.bread===1&&c.f.landed===1},
  {name:'arrival sale',steps:[road,e('bagsell clear clear home accounts')],check:c=>c.f.balance>=1&&c.f.landed===1},
  {name:'scheduled supply',steps:[shift,'exchange:home',finance(5),e('browse list0 inspectexWheat compare destmine regular policyfeed toggle clear clear')],check:c=>c.f.towns.mine.bin.exWheat>=1&&c.f.trains[0].days>=1},
  {name:'all stop',steps:[shift,e('home works pause clear clear')],check:c=>c.f.wages===4},
  {name:'broken bond',steps:[order,'exchange:home',long],check:c=>!c.f.ticket&&c.f.logs.some(s=>s.includes('expired'))},
  {name:'partner',steps:[start,finance(11),e('orders house0 invest home'),long],check:c=>c.done('exchange:partner')&&c.f.merchants[0].paid>0},
  {name:'road works',steps:[buyRoof,e('make home roads build0')],check:c=>c.done('exchange:toll')},
  {name:'borough',steps:[start,finance(7),e('district visitbrass clear exit')],check:c=>c.at==='brass'&&c.f.day>=1},
  {name:'fresh flour',steps:[start,e('browse list0 inspectexWheat gather')],check:c=>c.has('exWheat',2)},
  {name:'work outside',steps:[shift,e('exit'),'rest','rest','rest'],check:c=>c.at==='market'&&c.f.wages===6}
]
