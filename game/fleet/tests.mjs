// No scripts bypass the company purse. Routes use real road and service IDs.
import {hazards} from './land.mjs'
const p=s=>s.trim().split(/\s+/).map(k=>k[0]==='@'?'go:'+k.slice(1):k.includes(':')?k:'fleet:'+k)
const market=p('@green @market')
const start=[market,p('@quay desk')]
const reserve=[start,p('accounts bank10 home underwrite bid3 write home fleet car0 dest tomarket times lay24 back save send1')]
const first=p('fleet car0 dest tomarket save homeward save')
const idleDays=n=>Array(n).fill(c=>c.f.fleet.some(v=>v.active)?'fleet:dayRun':'wait')
const rich=[start,first,'fleet:send16',idleDays(4)]
const newCar=(i,n)=>p('home staff person'+i+' hire buy bid'+n+' purchase')
const bill=p('stores stock goodbread in2 home')
const firstDay=[start,bill,p('fleet car0 dest tomarket modeown goods qty2 back guard save send1 dayRun')]
const postStop=p('exit @market desk')
const warehouse=[market,p('exchange:enter exchange:browse exchange:list0 exchange:inspectbread exchange:store exchange:exit @quay desk accounts bank5 home fleet car0 dest tomarket save send1 dayRun'),postStop]
const lowBudget=p('accounts bank10 wage wage home')
const charter=[rich,p('home committee cap home staff person0 grant home')]
const incorporation=[charter.slice(0,1),p('home staff person0 grant'),newCar(2,4),
  p('dest area2 tofree save homeward save send16'),idleDays(5),p('home')]
const testimony=p('claim case home exit @market @green @woods desk claim hear exit @green @market @pass @mine desk claim hear read public exit @pass @market @quay desk')
const transport=p('fleet car0 reset dest area2 tofree guard save send1 dayRun home claim')
const lay=c=>'fleet:lay'+(c.f.fleet[0].due-c.hour)
const transfer=[start,lowBudget,bill,postStop,newCar(1,0).slice(1),p('dest togreen modeown goods qty2 back guard save home fleet car0 dest tomarket modeown goods qty2 back guard save send1 untilNext home fleet car1 edit0 times'),lay,p('back save send1 dayRun')]
const arrange=row=>[...row].map(x=>'fleet:fairAdd'+x)
const walk=s=>s.split(' ').map(k=>p('fairRoad fairGo'+k+' desk fair'))
const family=(row,mode)=>[p('fairReset'),arrange(row),p('fairShow fairCast fair'+mode+' fair')]
const vans=[start,p('fair fairJoin'),arrange('ABDMKW'),p('fairShow')]
const reunion=[vans,walk('free'),family('WDMKAB','Rewrite'),walk('quay market pass ruin'),family('WMKADM','Retire'),walk('pass market green woods fen'),family('AADKMB','Rewrite'),walk('woods green market quay'),p('fairCast fairNight fairReset'),arrange('KDWMAB'),p('fairFinal')]
const through=[vans,'fleet:home',first,p('home fair fairTour tourLeg0_market tourLeg0_quay fairBook home fleet car0 send2 dayRun')]
const vanTransfer=[vans,'fleet:home',lowBudget,postStop,newCar(1,0).slice(1),p('dest togreen save home fleet car0 dest tomarket save exit @quay desk fair fairTour tourLeg0_market tourLeg1_green fairBook home fleet car0 send1 dayRun home fleet car1 send1 dayRun')]
const light=[reunion,p('fairLamp lampK showA lampW showD lampM showB project lampK showW lampW showM project lampK showD lampW showB lampM showA project lampClear fairBack home'),first,p('send2 dayRun')]
export const tests=[
 {name:'the reserved seat joins a new road',steps:[incorporation,p('roads edgemarket lease tariffhigh home committee charterhouse home ride seatmarket desk roads edgegreen lease home ride seatgreen desk ride seatquay')],
  check:c=>c.at==='quay'&&c.done('fleet:house')&&c.f.roads['market|quay'].tariff==='free'&&c.f.roads['green|market'].grade===1},
 {name:'the royal order only stops new loads',steps:[incorporation,p('fleet car0 edit0 moderevenue save send1 untilNext home committee chartercrown'),idleDays(1)],
  check:c=>c.done('fleet:crown')&&c.f.sly+c.f.seizures===1&&c.f.fleet[0].at==='market'},
 {name:'the local poster',steps:[start,p('fair fairJoin fairPrompt'),{id:'fleet:fairWrite',answer:'a b d, m k w'},p('fairShow fairReset fairRecall'),{id:'fleet:fairWrite',answer:'bad!'}],check:c=>c.f.fair.row==='ABDMKW'&&c.done('fleet:carousel')},
 {name:'the following house',steps:light,check:c=>c.done('fleet:lantern')&&c.f.logs.some(t=>t.includes('walking house'))},
 {name:'move the bill at market',steps:vanTransfer,check:c=>c.done('fleet:transfer')&&c.has('fleetPass',3)&&c.f.fair.at==='green'},
 {name:'keep the fair after cancelling',steps:[through.slice(0,-1),p('home fair fairTour tourLeg0_market tourLeg0_quay fairBook fairCancel')],check:c=>!c.f.through.live&&c.f.fair.at==='quay'},
 {name:'two shows in motion',steps:through,check:c=>c.done('fleet:pictures')&&c.has('fleetReel')&&!c.f.through.live&&c.f.fair.rail===2&&c.f.fair.at==='quay'},
 {name:'six wagons home',steps:reunion,check:c=>c.done('fleet:fair')&&c.done('fleet:tour')&&c.has('fleetMoon')&&c.has('fleetRelease')},
 {name:'a trailer for Jenny',steps:[vans,p('fairRoad fairTow0'),first,p('send2 dayRun')],check:c=>c.f.fair.at==='market'&&c.f.fair.hook===-1&&c.f.fair.rail===1&&c.f.logs.some(t=>t.includes('show premium'))},
 ...['dayRun','untilNext untilNext'].map(route=>({
    name:'A returned reserve funds the afternoon coach · '+route,steps:[reserve,p(route)],
    check:c=>c.f.cash===25&&c.f.fleet[0].load?.sent===35&&c.f.logs[1].startsWith('D2 09h · Insured load through')
 })),
 {name:'Red Jenny cannot relay to herself',steps:[start,lowBudget,bill,p('fleet car0 dest tomarket modeown goods qty2 back guard save homeward modeown goods qty2 back guard save send2 dayRun')],
   check:c=>!c.done('fleet:relay')&&!c.f.relays&&c.f.yards.quay.stock.bread===2&&c.f.yards.quay.received.bread[0]===2},
 {name:'A missing backload does not cool excise',steps:[start,lowBudget,p('fleet car0 care setskip line dest tomarket moderevenue guard save homeward modeown save send2 dayRun')],
   check:c=>c.f.fleet[0].times===2&&c.f.heat===c.f.sly+3*c.f.seizures},
 {name:'repay the insurer for recovered cargo',steps:[rich,p('home accounts draw10 home exit @market'),Array(6).fill('buy:bread'),p('desk stores stock goodbread in8 home accounts wage wage home fleet car0 care insfull line edit1 modeown times freq24 back save send16'),idleDays(9),p('home excise recover')],check:c=>c.done('fleet:salvage')&&c.f.lastLoss.closed&&c.f.lastLoss.indemnity>0&&c.f.yards.quay.stock.bread+c.f.fleet[0].claims===9},
 {name:'hold for a named feeder',steps:[transfer.slice(0,-2),'fleet:meet0',transfer.at(-1)],check:c=>c.done('fleet:relay')&&c.f.yards.green.stock.bread===2},
 {name:'the factor sends the bread back',steps:[p('path:past path:pastcell path:trainguile path:takebarter'),rich,p('home accounts draw25 home exit @market'),Array(10).fill('buy:bread'),p('@quay desk stores stock goodbread in12 home fleet car0 reset dest tomarket modejob guard save homeward save send6'),idleDays(3),p('home clients contract0 termexchange home fleet car0 edit1 modeown goods qty2 back guard save send2 dayRun')],check:c=>c.f.backhauls===1&&c.f.yards.quay.stock.bread===2},
 {name:'Orr post',steps:[start,first,p('send2 dayRun')],check:c=>c.done('fleet:post')&&c.f.fleet[0].at==='quay'&&c.f.fleet[0].times===2},
 {name:'return tickets',steps:[charter,p('ride chits ridemarket')],check:c=>c.at==='market'&&c.has('fleetCap')&&c.f.scholarship},
 {name:'the bag reaches the other counter',steps:[firstDay,postStop,p('stores take goodbread out2')],check:c=>c.has('bread',2)&&!c.f.yards.market.stock.bread},
 {name:'exactly timed freight handoff',steps:transfer,check:c=>c.done('fleet:relay')&&c.f.relays===2&&c.f.yards.green.stock.bread===2&&c.f.fleet[1].times===1},
 {name:'same mail cannot pay two coaches',steps:[start,lowBudget,first,newCar(1,0),p('dest tomarket save send1 home fleet car0 send1 untilNext')],check:c=>c.f.fleet[0].load.mail&&!c.f.fleet[1].load.mail&&c.f.fleet[1].load.fee===c.f.fleet[1].load.units},
 {name:'private exchange to private exchange',steps:[warehouse,p('fleet car0 dest area2 tofree modeown rules fromwithdraw intostore back guard save send1 dayRun')],check:c=>c.state.flags.exchange.towns.free.bin.bread===1&&!c.state.flags.exchange.towns.market.bin.bread},
 {name:'hold a rejected wholesale sale',steps:[warehouse,p('fleet car0 dest area2 tofree modeown rules frombuy intosell floor5 floor10 floor15 back guard save send1 dayRun')],check:c=>c.f.yards.free.stock.bread===1&&c.f.sales===0},
 {name:'on the river',steps:[rich,newCar(2,4),p('dest area2 tofree save homeward save send2 dayRun')],check:c=>c.done('fleet:river')&&c.f.fleet[1].at==='quay'},
 {name:'a short hundred',steps:[rich, p('home'),testimony,transport,p('liability expose letter')],check:c=>c.done('fleet:courier')&&c.has('fleetBell')},
 {name:'a clerk reads the dates',steps:[p('path:past path:pastcell path:trainguile path:takesalt'),rich,p('home'),testimony,transport,p('indict night')],check:c=>c.done('fleet:inquiry')&&c.done('fleet:shadow')},
 {name:'two separate tip lines',steps:[p('path:past path:pastcell path:trainguile path:takesalt'),rich,p('home'),testimony,transport,p('indict night home fleet car0 reset dest area0 toquay moderevenue guard save homeward moderevenue guard save send6'),idleDays(4),p('home excise private home fleet car0 edit0 guard guide')],check:c=>{
   const risk=hazards(c,c.f.fleet[0],c.f.draft,'quay',{kind:'clear'})
   return c.done('fleet:shadow')&&c.done('fleet:distiller')&&risk.reason==='seizure'&&risk.rate===4+2*c.f.heat
 }},
 {name:'road return',steps:[start,p('accounts bank10 home roads edgemarket lease tarifflow home'),first,p('send2 dayRun')],check:c=>c.done('fleet:road')&&c.f.tolls>0},
 {name:'first surety',steps:[start,p('accounts bank10 wage wage home underwrite bid3 write guide until'),c=>c.f.under.bond?'fleet:honour':'fleet:home'],check:c=>c.f.under.good===1},
 {name:'oven order',steps:[market,'buy:bread',p('@quay desk stores stock goodbread in3 home fleet car0 dest tomarket modejob guard save send1 dayRun')],check:c=>c.f.accounts[0].full===1},
 {name:'a prompt change',steps:[start,lowBudget,p('exit @free desk'),newCar(1,0).slice(1),p('dest tocourt save home fleet car0 dest area2 tofree save home express bag0 accept home fleet car0 send1 untilNext home fleet car1 edit0 times'),lay,p('back save send1 dayRun')],check:c=>c.done('fleet:connection')&&c.f.express[0].done},
 {name:'the carriers name their firm',steps:[start,'fleet:accounts',{id:'fleet:name',answer:'Swan & the two Misses Snow'}],check:c=>c.f.title==='Swan & the two Misses Snow'}
]
