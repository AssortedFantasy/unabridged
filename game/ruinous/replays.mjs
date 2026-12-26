// Begin at the inn. No test inserts a balance, title, quote or inspection.
// In particular the five seizure routes pledge property earned in play.
const r=s=>s.split(' ').map(id=>'ruinous:'+id)
const exchange=['go:green','go:market','exchange:enter']
const signed=r('door read sign')
const desk=[exchange,signed]
const enter=[desk,r('cash put main')]
const money=n=>[exchange,'exchange:accounts',Array(n).fill('exchange:porter'),'exchange:home',signed,r('cash put main')]
const order=(key,value)=>({id:'ruinous:'+key,answer:String(value)})
const danger=r('board ticker0 rumour ghost bell')
const wipe=(route,n)=>[route,signed,'ruinous:pledge',n?'ruinous:ledger'+n:[],r('pledge0 main'),danger]
const buyLease=['exchange:browse','exchange:list0','exchange:inspectexWheat','exchange:found','exchange:home']
const plant=[exchange,'exchange:accounts','exchange:porter','exchange:home',buyLease]
const millwright=['path:past','path:pastmill',exchange,'exchange:accounts',Array(6).fill('exchange:porter'),'exchange:home',buyLease,signed,r('pledge pledge0')]
const bay=[exchange,'exchange:browse','exchange:list0','exchange:inspectbread','exchange:store','exchange:home']
const road=['go:green','go:market','go:pass','go:roadFold','road:buy0','go:pass','go:market','exchange:enter']
const pasture=['go:green','go:vine','go:steppe','nomad:carry','nomad:out','exchange:enter']
const city=['go:green','go:market','go:pass','go:high','go:sun','tower:found2','tower:out','exchange:enter']
const loan=[desk,r('cash put loan main board ticker0'),order('size',3),'ruinous:long']
const mill=[money(10),r('bank purchase0 demand bell')]
const pitch=[money(7),r('board ticker1 short leave')]
const pitchPaid=c=>c.hour===72&&c.f.cash===25&&c.f.lines[1].ticks.join(',')==='55,61,64,60,75,71,68'
const chosen=(k,tree,id)=>['path:past','path:past'+k,'path:train'+tree,'path:take'+id]
export const tests=[
  {name:'A released household remembers you after default',steps:[money(10),r('bank purchase0 forgive main account closebook'),signed,danger,r('shift0 night account closebook')],check:c=>c.done('ruinous:hands')&&c.f.paid===17&&c.count('coin')===5&&!c.f.hands.length&&!c.f.debts.length&&c.f.failures===1&&!c.f.on},
  {name:'Names standing cannot defer an unsecured inspection charge',steps:[money(48),r('cash draw main'),danger],check:c=>c.f.caught===1&&c.f.failures===1&&c.count('coin')>0&&!c.f.warning},
  {name:'pitch across two wholesale clearings',steps:[pitch,'exchange:clear','exchange:clear'],check:pitchPaid},
  {name:'same pitch sale one hour at a time',steps:[pitch,Array(34).fill('wait')],check:pitchPaid},
  {name:'no signature',steps:[exchange,r('door read leave'),'exchange:clear'],check:c=>!c.f.on&&c.f.turn===0&&c.count('coin')===12},
  {name:'close clean',steps:[enter,r('account closebook'),'exchange:clear'],check:c=>!c.f.on&&c.count('coin')===12&&c.f.turn===0},
  {name:'short stop',seed:1,steps:[money(1),r('board ticker0 short'),order('take',40),'ruinous:bell'],check:c=>c.f.lines[0].owned===0&&c.f.cash>12},
  {name:'gap beyond stop',seed:1,steps:[loan,order('stop',40),'ruinous:bell'],check:c=>c.f.failures===1&&c.f.arrears>0},
  {name:'default outside',seed:1,steps:[loan,r('leave'),'exchange:exit','rest'],check:c=>c.done('ruinous:default')&&c.f.arrears>0&&c.at==='market'},
  {name:'contract paid',steps:[enter,r('cash loan pay main account closebook')],check:c=>!c.f.on&&!c.f.note&&c.count('coin')===12},
  {name:'fraud and attachment',steps:[desk,danger,'ruinous:night'],check:c=>c.f.paid===4&&c.count('coin')===2&&c.f.caught===1},
  {name:'workplace seizure',steps:wipe(plant,0),check:c=>c.done('ruinous:seized')&&c.state.flags.exchange.towns.market.works.length===0},
  {name:'warehouse seizure',steps:wipe(bay,1),check:c=>c.f.lost===1&&!c.state.flags.exchange.towns.market.bin.bread},
  {name:'caravan seizure',steps:wipe(road,2),check:c=>c.f.lost===1&&!c.state.flags.road.cargo[0]},
  {name:'herd seizure',steps:wipe(pasture,3),check:c=>c.f.lost===1&&!c.state.flags.nomad.oxen},
  {name:'grain seizure',steps:wipe(city,4),check:c=>c.f.lost===1&&!c.state.flags.tower.brick},
  {name:'workplace release',steps:[plant,signed,r('pledge pledge0 release main account closebook')],check:c=>c.state.flags.exchange.towns.market.works[0].mode==='closed'&&!c.f.on},
  {name:'millwright credit exceeds auction bid',steps:millwright,check:c=>c.f.liens[0].value===28&&c.f.liens[0].sale===11},
  {name:'buying a duplicate lease cannot cash out reputation',steps:[millwright,'ruinous:leave',buyLease,r('door pledge release main account closebook')],check:c=>c.count('coin')===19&&c.state.flags.exchange.towns.market.works.length===1},
  {name:'winter sleeper has a fifth bell before first interest',steps:[chosen('field','wild','bear'),enter,r('cash loan bell bell bell bell')],check:c=>!c.f.interest&&c.f.coupon===1&&c.f.term===5},
  {name:'debtor foreclosure',seed:2,steps:[mill,'ruinous:mill'],check:c=>c.f.taken===1&&c.state.flags.exchange.towns.free.works.length===1},
  {name:'senior charges',steps:[mill,'ruinous:selltitle'],check:c=>c.f.taken===1&&!c.f.debts.length},
  {name:'failed title',seed:3,steps:mill,check:c=>c.f.debts[0].fled},
  {name:'no instant resale',steps:[money(10),r('bank purchase0 demand')],check:c=>c.f.debts[0].hearing>c.f.turn&&!c.f.debts[0].appraisal},
  {name:'disgraced factor',steps:[chosen('cell','guile','barter'),enter,r('board ticker0 short')],check:c=>c.job==='barter'&&c.f.fees===1},
  {name:'separate inspections',steps:[chosen('court','heart','house'),enter,r('cash loan')],check:c=>c.f.rate===11},
  {name:'term roll',steps:[chosen('mill','craft','clock'),enter,r('cash loan roll')],check:c=>c.f.term===12&&c.f.cash===34},
  {name:'hostile seizure',steps:[money(118),r('table trust0 buy51 control strip raid bell bell bell')],check:c=>c.done('ruinous:strip')&&c.state.flags.exchange.towns.vine.works.length===1&&!c.f.trusts[0].stock},
  {name:'no sale at the old price after gutting the treasury',steps:[money(118),r('table trust0 buy51 control raid scrap backtrust sell51')],check:c=>c.f.cash<484&&c.f.trusts[0].price===1&&!c.f.trusts[0].stock},
  {name:'cash backed option',steps:[enter,r('board ticker0 warrants buyput bell bell bell bell')],check:c=>c.f.turn===4&&!c.f.options.length},
  {name:'short closed early',steps:[money(5),r('board ticker0 warrants writecall exercise0')],check:c=>c.f.cash<32&&!c.f.options.length},
  {name:'new conditional',steps:[money(4),r('board ticker0 bids'),order('conditionSd',41),'ruinous:bell'],check:c=>c.f.lines[0].owned===-1},
  {name:'order depth',steps:[money(65),r('cash risk12 main board ticker0'),order('size',60),'ruinous:long'],check:c=>c.f.cash===237&&c.f.lines[0].watch?.risk===75},
  {name:'split block',steps:[money(65),r('cash risk12 main board ticker0'),order('size',20),r('long long long')],check:c=>c.f.cash<=237&&c.f.lines[0].watch?.risk===75},
  {name:'physical lock',steps:[enter,r('board ticker0 stock lift1 restore')],check:c=>c.state.flags.exchange.towns.vine.bin.exWheat===1},
  {name:'borrow and replace',steps:[enter,r('board ticker0 stock locate lift1 return')],check:c=>!c.f.lines[0].borrow&&!c.f.lines[0].stack},
  {name:'one round of fraud',steps:[money(20),r('board ticker0 rumour bull bell bell')],check:c=>!c.f.dirt.length&&!c.f.lines[0].whisper}
]
