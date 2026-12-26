// Real trips and real coin. New traders can always carry loads to finance
// a first lease. Keep the fixtures independent of other campaigns.
import {atSea} from './world.mjs'
import {compare,shipText} from './dealing.mjs'
const e=s=>s.trim().split(/\s+/).map(k=>'exchange:'+k)
const start=['go:green','go:market','exchange:enter']
const finance=n=>[e('accounts'),Array(n).fill('exchange:porter'),e('home')]
const wheat=e('browse list0 inspectexWheat')
const shift=[start,finance(7),e('accounts in20 home'),wheat,e('found modestore clear clear')]
const road=[start,e('browse list0 inspectbread store home warehouse privatebread take compare destfree')]
// The player's jar reaches Hartwood at h35, four hours before the Pit train's.
const jars=[start,finance(3),e('clear browse list3 inspectexJar buy compare destwoods bagsell')]
const supply=[start,finance(15),e('accounts in20 in20 home'),wheat,e('found modestore home'),wheat,e('lot3 compare destmine regular policyfeed toggle'),Array(8).fill('exchange:clear')]
const order=[start,e('orders post0 home district visitfree home orders')]
const long=Array(6).fill('exchange:clear')
const buyRoof=[start,finance(12),e('exit'),'buy:wood','buy:wood',e('enter browse list4 inspectexPlank')]
const gate=[start,wheat,e('gather exit'),'go:pass','go:high','go:sun','tower:found1']
const carriers=[start,e('exit'),'go:pass','go:roadFold','road:buy0','road:depot','road:bill','road:back','road:rideroadKilns',c=>c.at==='roadBreak'?'road:fix':'wait','road:depot','road:discharge']
const prairie=['go:green','go:vine','go:steppe','exchange:enter','exchange:exit','nomad:carry','nomad:outside']
const loom=[start,'exchange:exit','go:green','go:vine','go:steppe','exchange:enter',e('browse list2 inspectexWool gather gather gather gather same inspectexFelt make make')]
const doubleShift=[shift,e('home'),finance(6),e('exit'),'buy:wood','buy:wood',e('enter browse list4 inspectwood store store home browse list0 inspectbread found modestore clear')]
export const tests=[
  {name:'The first loaf gets the better bid',steps:[road,e('bagsell home browse list0 inspectbread compare lot3 lot1 destfree')],
    check:c=>{
      let row
      compare(c,(id,label)=>{if(id==='destfree')row=label})
      return row.includes('net 1 · counter 3')&&shipText(c).includes('+1 coin after freight')
    }},
  {name:'overtake before clearing',steps:[jars,'exchange:clear'],check:c=>c.f.balance===8},
  {name:'overtake hour by hour',steps:[jars,Array(23).fill('wait')],check:c=>c.f.balance===8},
  {name:'a private transfer does not take a public bid',steps:[road,'exchange:bagstore'],check:c=>!atSea(c.f,'free','bread')&&c.f.loads.some(l=>l.action==='store')},
  {name:'fit the last sack on a feeder line',steps:[supply,e('size size clear clear')],check:c=>c.f.towns.mine.bin.exWheat===16&&c.f.trains[0].days===6},
  {name:'feed a second shift',steps:doubleShift,check:c=>c.f.towns.market.bin.bread===4&&c.f.towns.market.works.length===2},
  {name:'charter',steps:[doubleShift,e('home'),finance(6),e('relief choosefreehold')],check:c=>c.done('exchange:charter')},
  {name:'hammer yard',steps:[buyRoof,e('make home exit'),'buy:iron','buy:iron','buy:wood',e('enter browse list5 inspectexPick make'),'wear:exPick'],check:c=>c.trait('dig')>=2},
  {name:'wheat to Babel',steps:[gate,'tower:guild','tower:useexWheat','tower:back','tower:plan','tower:lot1','tower:builddates','tower:back','tower:guild','tower:linegrain','tower:back','tower:harvest'],check:c=>c.has('exWheat',4)&&c.state.flags.tower.exported===1},
  {name:'through bill',steps:carriers,check:c=>c.state.flags.road.turns===1},
  {name:'traders in the song',steps:[prairie,'nomad:offer0','nomad:back','nomad:ride','nomad:to9','nomad:ride','nomad:to8','nomad:outside','nomad:collect','nomad:back','nomad:ride','nomad:to9','nomad:ride','nomad:to10','nomad:ride','nomad:to6','nomad:ride','nomad:to2','nomad:outside','nomad:arrive'],check:c=>c.state.flags.nomad.customers[0]===0},
  {name:'from field to cloth',steps:loom,check:c=>c.count('exFelt')===4},
  {name:'signed delivery',steps:[start,e('orders post0 home exit'),'go:green','go:vine','go:free','go:quay','go:market','go:pass','go:mine',e('enter browse list1 inspectgem gather gather gather exit'),'go:pass','go:market','go:quay','go:free',e('enter orders deliver')],check:c=>c.done('exchange:order')},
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
