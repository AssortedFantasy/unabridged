// Inland operator. Open at Orr Ferry. Public hooks fleet:first, post, river,
// district (3 staffed receiving depots), relay, road, trade, six, mutual,
// crew, aid, witness, inquiry, contraband, distiller, plus permanent charters
// common / crown / house. fleetPass is an actual coach chit. Read freight
// shed stock from c.state.flags.fleet?.yards?.[place]?.stock?.[item].
// Only exchange/local's explicit order interface may move wholesale stock.
// fleet:carousel first show, :tour three towns, :fair family reunion.
// The Six Wagons occupy f.fair.at. Single hitches unload after a leg.
// f.through binds one finite bill to scheduled loads. :pictures / :transfer
// mark a perfect run / perfect vehicle change (see fleet/tour.mjs).
import {lantern,lanternActions,lanternScene} from './fleet/lantern.mjs'
import {itinerary,tourActions,tourScene} from './fleet/tour.mjs'
import {fair,fairActions,fairScene,fairNote} from './fleet/fair.mjs'
import {boardText,boardActions} from './fleet/connections.mjs'
import {sorting,expressActions,expressScene,countOpen,expressNote} from './fleet/sorting.mjs'
import {footPost} from './fleet/hand.mjs'
import {office,stops,centre,weatherText,vehicle,warehouse,total,name,date} from './fleet/land.mjs'
import {account} from './fleet/bills.mjs'
import {clients} from './fleet/bills.mjs'
import {newStaff,staff,staffScene,available} from './fleet/staff.mjs'
import {lineActions,lineScene} from './fleet/lines.mjs'
import {yardActions,yardScene} from './fleet/yard.mjs'
import {menu,change,vehicleLine} from './fleet/ui.mjs'
import {busy,soon,tick} from './fleet/clock.mjs'
import {surety,suretyScene,suretyActions,advance} from './fleet/mutual.mjs'
import {inquiry,mission,trial,trialText} from './fleet/claim.mjs'
import {accounts,accountText,risk,riskText,hall,hallText,ride,routeText} from './fleet/office.mjs'
import {fleetItems} from './fleet/land.mjs'
import {tests} from './fleet/tests.mjs'

const views={
  fairLamp:[lanternActions,lanternScene],fairTour:[tourActions,tourScene],fair:[fairActions,fairScene],fairRoad:[fairActions,fairScene],fairCast:[fairActions,fairScene],
  board:[boardActions,boardText],express:[expressActions,expressScene],sort:[expressActions,expressScene],
  accounts:[accounts,accountText],staff:[staff,staffScene],person:[staff,staffScene],
  committee:[hall,hallText],excise:[risk,riskText],underwrite:[suretyActions,suretyScene],
  claim:[trial,trialText],ride:[ride,routeText]
}
const routes=['fleet','line','manifest','order','dest','via','times','goods','rules']
function enter(c){
 const f=c.f,at=c.at
 f.site=at;f.page='home';f.offset=0;f.assign=false;f.draft=null
 f.yards[at]??=warehouse(0)
 c.move(office)
 if(!f.started){
   f.started=true
   f.title=c.name+' & Snow'
   c.log('Edna Snow has a cart, a load of sacks under a sheet and seven coin in a black leather bag. “The old firm folded yesterday. There’s enough here for two or three starts. Shall we go into business?”')
   c.log('Try Vehicles → Red Jenny → Add a stop → Cloth Market. Add the leg, add a return, then authorise a run. The post needs no stock. Use the company purse to hire, service and trade.')
   c.mark('start','Opened a carrier office at Orr Ferry')
 }else c.log('At the '+centre(c,at)+' desk the clerk draws a line under the last entry.')
}
function leave(c){
 c.move(c.f.site)
 c.log('You go out into the street. Authorised work continues.')
}
function top(c,add){
 const f=c.f
 for(const [i,[k,label,hint]] of [
   ['fleet','Vehicles and timetables','Add stops, review loading orders, authorise runs and fit equipment.'],
   ['stores','Freight shed','Use this local warehouse, collect deliveries or check all stock.'],
   ['clients','Delivery contracts','Find trade buyers and win standing terms.'],
   ['accounts','Company purse','Separate money, work a paid shift, rename the company or silence notices.'],
   ['staff','Drivers'+(available(f)?' · '+available(f)+' requests':''),'Hire, train, hear petitions or guarantee a living wage.'],
   ['buy','Vehicles for sale','Buy or build carts and boats where you are standing.'],
   ['ride','Passenger connections','Collect chits and ride the routes you have established.'],
   ['roads','Roads and tolls','Lease and improve a public link from your current office.'],
   ['underwrite','Write insurance'+(f.under.bond?.loss?' · Claim due':''),'Back other carriers with your own company funds.'],
   ['excise','Excise and losses','Risk, investigations, indemnity and the unlicensed trade.'],
   ['claim','A short hundred',mission(c)],
   ['board','Departure board','Check incoming and outgoing connections for the next three legs.'],
   ['express','Express bags · '+countOpen(f)+' in progress','Time a relay across several services.'],
   ['fair','Bea Parr’s Six Wagons',fairNote(c)||'Take a mechanical fair from town to town.'],
   ['committee','Road committee','Incorporation, working equipment and complaints.']
 ].entries())menu(c,add,k,label,k,hint,i<4?'Operations':i<8?'Routes and staff':'Appointments',()=>{f.assign=false})
 add('manual','Read the carrier’s handbook',{group:'Dispatch',hours:0},()=>{
    c.log('The company pays only from its own purse. Orders are finite. Vehicles cross the public map one link at a time, even while you work elsewhere. Each timetable may have six legs. End at the starting stop to run a circuit.')
    c.log('Departures use current conditions. At the same hour arrivals unload first, then other vehicles collect by number. To join two services, order one to deliver private goods to a freight shed and another to collect the same goods there. Set layovers or clock slots to connect them.')
    c.log('Common freight and post earn without stock. Your own goods need a pickup and destination. Sale limits use a per-unit average. Unsold or rejected cargo stays in the destination freight shed. It may overfill. You can always take things out.')
    c.log('A driver needs 8h off with the vehicle idle to clear fatigue. Secure valuable loads with escorts. A rough road can take a wheel or part of a load. Fit a canopy for rain and insulation for winter or heat. River craft run only on listed inland cuts.')
    if(c.done('canal:fifth'))c.log('Fifth Cut open · boats can now travel directly between Lorn and Twelve Towers.')
    c.log('Boat routes · Orr from Cloth Market through Orr Ferry to Shingle Bay. Lorn branch to Red Cantons. Guild Cut through the Last Court to Stillwater. The Lettered Coast, Twelve Towers and Lantern Sea connect there. West to Candle Fen and Hartwood. East to the Rib Roads and Jade Estuary with branches to both desert and Rimhaven.')
 })
}
const due=c=>{
 const f=c.f
 return Math.min(soon(f),f.under.bond&&!f.under.bond.loss?f.under.bond.due:Infinity)
}
function banner(c){
 const f=c.f
 return f.title+' · '+centre(c,f.site)+' · '+f.cash+' company coin · '+weatherText(c,f.site)+'.'
}
export default {
 id:'fleet',tests,title:'The Common Carrier',needs:['exchange','path'],
 guide:{at:'quay',text:'Join Edna Snow at Orr Ferry, run post coaches and river craft, and connect workshops through timed freight sheds.'},
 items:fleetItems,
 places:{fleetHouse:{name:'Carrier’s office',links:[],desc:banner}},
 init:()=>({
   magic:lantern(),through:itinerary(),fair:fair(),started:false,title:'',page:'home',site:'quay',offset:0,area:0,pick:0,draft:null,revise:-1,chosen:0,person:0,part:0,assign:false,
   client:0,returnTo:'clients',category:-1,article:'bread',storePage:'stock',end:'market',logs:[],notices:true,
   yards:{quay:warehouse(1),market:warehouse(1),green:warehouse(1)},fleet:[vehicle(0,0,'quay',0)],staff:newStaff(),roads:{},
   cash:7,earned:0,spent:0,damage:0,losses:0,claims:0,claimValue:0,tolls:0,wages:0,lastLoss:null,relays:0,units:0,
   accounts:clients.map(account),express:sorting(),special:0,under:surety(),story:inquiry(),revolt:0,friends:0,charter:'',routes:[],sales:0,chits:0,riders:0,
   mail:0,aid:0,sly:0,seizures:0,heat:0,cellar:'',lastBust:-1,lastNet:0,plate:false,cap:false,horse:false,scholarship:false,
   locks:false,outman:false,reader:false,bells:false,signal:false,coverup:false,convoy:false,publicPost:false
 }),
 tick(c,from,to){
   if(!c.f.started)return
   // Company funds become available on the insurer's return, even when a
   // single rest spans several departures. A claim still needs a ruling.
   const bond=c.f.under.bond
   if(bond&&!bond.loss&&bond.due<=to){
     if(bond.due>from+1)tick(c,from,bond.due-1)
     advance(c,from,bond.due)
     from=bond.due-1
   }
   tick(c,from,to)
 },
 scene(c){
   const f=c.f
   if(c.at!==office)return
   if(f.page==='home')return [
     total(f)?'Completed '+total(f)+' legs. '+f.units+' units carried. '+f.riders+' passengers.':'First run · Vehicles → Red Jenny → Add a stop → Cloth Market. Save the post leg and add a return. No need to buy goods.',
     busy(f).length?busy(f).map(v=>vehicleLine(c,v)).join('\n'):'All vehicles stopped. The business will only spend on work you authorise.',
     expressNote(c),
     f.logs.slice(0,3).join('\n'),
     f.under.bond?.loss?'An outside claim awaits your decision.':'',
     f.revolt>=8?'The road committee asks you to hear a deputation.':''
   ].filter(Boolean).join('\n\n')
   if(f.page==='log')return f.logs.join('\n')||'No entries yet.'
   if(views[f.page])return views[f.page][1](c)
   return routes.includes(f.page)?lineScene(c):yardScene(c)
 },
 actions(c,add){
   const f=c.f
   if(c.at!==office){
     if(c.at==='quay'||f.started&&stops.includes(c.at))add('desk',f.started?'Open the carrier office':'Take over the carrier office',{hours:0,hint:f.started?'Run the network. Local stock only at this stop.':'Edna provides a cart and seven company coin. No entry fee.'},()=>enter(c))
     return
   }
   if(f.page==='home')top(c,add)
   else if(views[f.page])views[f.page][0](c,add)
   else if(routes.includes(f.page))lineActions(c,add)
   else if(f.page!=='log')yardActions(c,add)
   if(f.page==='home'||f.page==='sort')footPost(c,add)
   const group='Carrier’s office'
   if(f.page!=='home')menu(c,add,'home','Main desk','home','Return to the local office. Discard any unsaved draft.',group,()=>{f.draft=null;f.assign=false})
   if(f.page!=='log'&&f.logs.length)menu(c,add,'log','Read the dispatch book','log','Last 25 entries.',group)
   if(Number.isFinite(due(c)))add('untilNext','Wait for the next movement',{group,scheduled:true,hours:due(c)-c.hour,hint:'Next due '+date(due(c))+'.'},()=>c.log('A runner turns the small wheel on the board.'))
   if(busy(f).length)add('dayRun','Let a day pass',{hours:24,group,hint:'All authorised work advances. Other adventures also pass a day.'},()=>c.log('You watch a full day of departures.'))
   add('exit','Leave at '+centre(c,f.site),{group,hours:0},()=>leave(c))
 },
 journal(c){
   const f=c.f
   if(!f.started)return
   return [
     fairNote(c),
     busy(f).length?busy(f).length+' lines active, next movement '+date(due(c))+'.':'',
     expressNote(c),
     f.under.bond?.loss?'Decide an insurance claim.':'',
     f.story.stage>0&&f.story.stage<6?mission(c):!total(f)?'Authorise a first run at any carrier office.':''
   ].filter(Boolean).join(' ')||undefined
 }
}
