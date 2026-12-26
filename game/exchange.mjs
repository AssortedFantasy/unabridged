// The Twelve Yards. Public entry points are the port keys in exchange/goods.
// c.state.flags.exchange?.towns?.[port] exposes stock[itemId], health (0–8)
// and need (household groups) for optional crossovers. Read only. towns is
// empty until first visit. Ships, shifts and contracts run on absolute hours.
// Hooks exchange:first, owner, six, trade, line, order, partner, toll, aid,
// charter, merchant0/1/2. NPC trade uses its own calendar, never global RNG.
import {items,ports,portName,join,short} from './exchange/goods.mjs'
import {open,forward,merchantState,logbook,space,put,due} from './exchange/world.mjs'
import {operate,projects,projectText,shop,shopText,dispatch,dispatchText,train,trainText} from './exchange/works.mjs'
import {mainText,browse,browseText,list,listText,detail,detailText,compare,comparisonText,order,shipText,district,districtText,warehouse,warehouseText} from './exchange/dealing.mjs'
import {accounts,accountsText,merchant,merchantText,orders,ordersText,relief,reliefText,concessions,roadsText} from './exchange/houses.mjs'
import {tests} from './exchange/replays.mjs'
import {clearing} from './exchange/clock.mjs'

const desk='exDesk'
const pages={
  home:[menu,mainText],browse:[browse,browseText],list:[list,listText],quote:[detail,detailText],compare:[compare,comparisonText],
  ship:[order,shipText],dispatch:[dispatch,dispatchText],train:[train,trainText],shop:[shop,shopText],
  works:[projects,projectText],warehouse:[warehouse,warehouseText],accounts:[accounts,accountsText],
  district:[district,districtText],roads:[concessions,roadsText],orders:[orders,ordersText],merchant:[merchant,merchantText],relief:[relief,reliefText]
}
const choices=[
  ['browse','Goods and prices','Trade, craft, buy a workplace or send freight.'],
  ['district','Districts and departures','See incoming loads, weather and the effects of your travels. Ride to another yard.'],
  ['orders','Contracts and merchants','Take a delivery order, meet the trading houses and invest.'],
  ['warehouse','Private warehouses','Collect goods held here and check your stores elsewhere.'],
  ['accounts','Company purse','Deposit, withdraw, work for a wage or read recent transactions.'],
  ['works','Workplaces','Inspect shifts or pause the company. Start a workplace through Goods and prices.'],
  ['dispatch','Freight services','Manage regular routes and see private consignments in transit.'],
  ['roads','Road concessions','Build and pave toll roads.'],
  ['relief','Relief and charters','Address shortages, improve public services or charter the company.']
]
function menu(c,add){
  const f=c.f
  choices.forEach(([key,label,hint],i)=>add(key,label,{group:i<4?'Trading floor':'Counting house',hint,hours:0},()=>{
    f.page=key; c.log(label+'. '+hint)
  }))
}
function actions(c,add){
  const f=c.f
  if(ports.includes(c.at)){
    add('enter','Open the wholesale exchange',{hours:0,group:'The Twelve Yards',hint:f.open?'Read prices and manage the company.':'Starts daily wholesale trade across twelve districts. No cost or change to ordinary shops.'},()=>{
      f.port=c.at
      if(!f.open)open(c)
      f.page='home';c.move(desk)
      c.log('A small brass weight rolls down a trough and falls into your palm. The number stamped on it is your account at all twelve yards.')
    })
    return
  }
  if(c.at!==desk)return
  pages[f.page][0](c,add)
  const group='Exchange'
  if(f.page!=='home')add('home','Return to the trading floor',{group,hours:0},()=>{
    f.page='home'; c.log('You take your place at the rail.')
  })
  if(['home','train','works','shop','accounts','dispatch','district','quote'].includes(f.page))add('clear','Wait for midnight clearing',{group,scheduled:true,hours:24-c.time,hint:'All yards produce, private shifts run, households buy, then trading houses ship. Timed orders keep counting down.'},()=>{
    c.log('The clerk lights three lamps for the night shift. The windows frost over with breath.')
  })
  add('exit','Leave at '+c.place(f.port).name,{group,hours:0,hint:'Company operations continue outside. Pause spending under Workplaces.'},()=>{
    c.move(f.port);c.log('You exchange your brass weight for a hat check and go out to the street.')
  })
}
// Only explicit commercial activities can also alter public stock in our
// book. Ordinary shops retain their own quantities, timing and prices.
function after(c,a,old){
  const f=c.f
  if(!f.open)return
  let p,key,n
  if(a.id==='tower:emergency'){
    p='sun';key='bread';n=6
    const t=f.towns.sun
    t.need=t.need.filter(group=>group!=='food')
    t.health=Math.min(8,t.health+2)
  }
  else if(a.id==='road:discharge'){p='high';key=['exWool','exBrick','rope','salt'][old.flags.road.bill.i];n=3}
  else if(a.id==='tower:freight'){p='sun';key='exBrick';n=6}
  else if(a.id==='tower:import'){p='sun';key='exBrick';n=-5}
  else if(a.id==='nomad:arrive'){
    const i=old.flags.nomad.option.i
    p='steppe';key=['exHide','exFelt','exMilk'][i];n=[2,2,3][i]
  }
  else if(a.id==='nomad:swap'){p='steppe';key='exWool';n=3}
  else if(a.id==='nomad:cloth'){p='steppe';key='cloth';n=1}
  else if(a.id==='nomad:mare'){p='steppe';key='exHide';n=-1}
  else if(/^road:(buy|sell)[0-3]$/.test(a.id)){
    p='high';key=['exWool','exBrick','rope','salt'][Number(a.id.at(-1))];n=a.id.startsWith('road:buy')?-1:1
  }
  if(n){
    const change=n>0?Math.min(n,space(f,p,key)):-Math.min(-n,f.towns[p].stock[key]||0)
    if(change)put(f,p,key,change)
  }
}
export default {
  id:'exchange',needs:['tower','nomad'],title:'The Twelve Yards',items,tests,
  guide:{at:'market',text:'Trade through twelve connected markets, hire a workshop, operate a freight line or keep a town fed through a shortage.'},
  places:{[desk]:{name:'The wholesale exchange',links:[],desc:c=>{
    const f=c.f
    return join([portName(f.port),'Company '+f.balance+' coin','Next clearing in '+(24-c.time)+'h'])
  }}},
  init:()=>({
    open:false,port:'market',page:'home',cat:0,item:'bread',n:1,dest:'',towns:{},day:0,offset:0,effects:{},
    loads:[],logs:[],lanes:{},links:{},trains:[],merchants:merchantState(),arc:[0,0,0],partner:0,selected:0,
    freeze:false,deals:0,sold:0,sales:{},balance:0,revenue:0,expense:0,landed:0,wages:0,relief:0,
    lastOrder:-1,filled:0,ticket:null,flags:{},charter:'',full:false
  }),
  actions,after,
  scene(c){if(c.at===desk)return pages[c.f.page][1](c)},
  tick(c,from,to){
    const f=c.f
    if(!f.open)return
    clearing(c,from,to,{advance:(start,end)=>forward(c,start,end,operate)})
    if(f.ticket&&f.ticket.until<to){
      logbook(f,'Order expired at '+portName(f.ticket.p)+'.')
      c.log('Your shipping order at '+portName(f.ticket.p)+' expires. The 2 coin bond is lost.');f.ticket=null
    }
  },
  journal(c){
    const f=c.f
    if(!f.open)return
    if(f.ticket)return 'Deliver '+Object.entries(f.ticket.goods).map(([k,n])=>n+' '+short(k)).join(', ')+' to '+portName(f.ticket.p)+' by '+due(f.ticket.until)+'.'
    if(f.balance||f.trains.length||f.freeze)return 'Company purse '+f.balance+' coin. '+(f.freeze?'Shifts and scheduled freight paused.':'Visit any wholesale exchange to inspect accounts.')
  }
}
