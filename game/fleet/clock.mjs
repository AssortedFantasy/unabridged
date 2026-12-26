import {arrival,hitch} from './tour.mjs'
import {inboundTime} from './connections.mjs'
import {boardSack,landSack,awaiting} from './sorting.mjs'
import {witnessOn,witnessOff} from './claim.mjs'
// Time moves only through the engine. Resolve equal-time arrivals before
// departures, then by vehicle id. Each licence has a finite leg budget.
// No fee touches the player's own coin. No vehicle teleports to start a line.
import {transfer} from '../exchange/local.mjs'
import {date,link,name,model,driver,ground,stationBonus,warehouse,runAt,capacity,maxLoad,seats,fee,hazards,
        currentLeg,closed,tripLength,priceAt,value,total,centre,consign,worksAt} from './land.mjs'
import {clients,allowed,collectBill,contractQuote} from './bills.mjs'

export const post=(f,text,h)=>{
 f.logs.unshift(date(h)+' · '+text)
 if(f.logs.length>25)f.logs.pop()
}
const log=(f,v,h,text)=>{
 const msg=date(h)+' · '+text
 v.last.unshift(msg)
 if(v.last.length>8)v.last.pop()
 post(f,name(v)+' · '+text,h)
}
export function wallet(f,n,v=null){
 if(!Number.isSafeInteger(f.cash+n)||f.cash+n<0)throw Error('Carrier balance error')
 f.cash+=n
 if(n>=0){f.earned+=n;if(v)v.earned+=n}
 else {f.spent-=n;if(v)v.spent-=n}
}
// Track the last vehicle on each lot. A return in the same cart is not
// a relay. Older saves recorded only totals, so their stock is unmarked.
export function addStore(c,at,k,n,vehicle=null){
 const f=c.f,y=f.yards[at]??=warehouse(0)
 if(typeof y.received[k]==='number')delete y.received[k]
 if(vehicle!==null&&n>0)consign(y.received[k]??={},vehicle,n)
 if(n<0&&y.received[k]){
   const lots=y.received[k]
   let left=-n
   // Load transfers first, then the collecting vehicle's own goods.
   const sources=Object.keys(lots).map(Number).sort((a,b)=>Number(a===vehicle)-Number(b===vehicle))
   for(const id of sources){
     const len=Math.min(lots[id],left)
     consign(lots,id,-len)
     if(vehicle!==null&&vehicle!==id){
       f.relays+=len
       if(c.mark('relay','Completed a warehouse relay'))c.log('A driver finds the mark of '+name(f.fleet[id])+' still on the wrapping. '+name(f.fleet[vehicle])+' takes the next leg.')
     }
     left-=len
     if(!left)break
   }
   if(!Object.keys(lots).length)delete y.received[k]
 }
 consign(y.stock,k,n)
}
// Local chance streams do not consume another adventure’s next roll. The
// serial is advanced only by an actual crossing, never by a quote or view.
function roll(c,v,salt=0){
 let n=(c.state.seed+v.id*1517+(v.km+17)*1301+salt*937)%2147483647
 for(let i=0;i<3;i++)n=n*48271%2147483647
 return n%100
}
export const busy=f=>f.fleet.filter(t=>t.active)
export const shift=(f,v)=>v.load?v.load.order:v.line[v.index]
export const soon=f=>Math.min(...busy(f).map(v=>v.due))
export function stop(v,reason){
 v.active=false;v.left=0;v.due=0;v.note=reason
}
const yardPlatform=(f,at)=>(f.yards[at]?.platform||0)>=2
const crewBonus=(f,v)=>Number(driver(f,v).level>=2)
const repairPrice=(c,v)=>Math.max(1,model(v).repair-Number(driver(c.f,v).id===4)-worksAt(c,'forge',v.at))
export const condition=(c,v,l)=>Math.min(model(v).life,l.path.length-1+1)
export const service=(c,v,l)=>v.life<condition(c,v,l)?repairPrice(c,v):0
const customerCount=(c,l,v,h)=>{
 const f=c.f,at=l.from,w=f.yards[at],a=stationBonus(c,at)
 const seed=(Math.floor(h/6)+at.length+c.state.seed)%5
 const used=w?.last===Math.floor(h/6)?w.traffic:0
 return Math.max(0,2+Number(f.bells&&w?.rank>0)+seed+(w?.rank||0)+a+crewBonus(f,v)-used)
}
export const insCost=(kind,base)=>kind==='none'?0:kind==='club'?Math.max(1,Math.ceil(base/14)):Math.max(2,Math.ceil(base/7))
const failed=error=>({error})
function taken(c,v,l,h){
 const f=c.f,q=l.qty,at=l.from,a=f.yards[at]
 if(!c.items[l.item])return failed('This item is unavailable')
 const room=capacity(c,v,l.item)
 if(!room||q>room)return failed('Too heavy for this vehicle')
 if(l.mode==='job'&&(!clients[l.tender]||clients[l.tender].to!==l.to||!allowed(c,clients[l.tender],l.item)))return failed('Check the tender and goods')
 if(l.buy==='local'){
   const n=Math.min(q,a?.stock[l.item]||0)
   if(n===0||n<q&&!l.partial)return failed('Short at '+centre(c,at)+' · need '+q+' '+c.item(l.item).name)
   return {n,cost:0}
 }
 for(let n=q;n>0;n--){
   const x=priceAt(c,at,l.item,n,l.buy)
   const error=x.error||(l.buy==='buy'&&l.limit&&x.cost>l.limit*n?'Price over ceiling':'')
   if(!error)return {n,cost:x.cost}
   if(!l.partial)return failed(error)
 }
 return failed('No affordable stock')
}
// An estimate is made again just before loading. A private manifest selects
// each end independently. A wholesale sale rejected later goes into the shed.
export function estimate(c,v,l,h){
 if(!l||!l.path?.length||l.from===l.to)return failed('No route')
 const f=c.f,b=driver(f,v),d=l.direct??l.path.length-1,at=l.from,site=f.yards[at]
 const shop=stationBonus(c,l.to),demand=customerCount(c,l,v,h)
 let units=0,cost=0,income=0,base=0,text='',need=0,empty=false
 let market=false,mail=false
 const repair=service(c,v,l)
 if(l.mode==='post'){
   if(!seats(v))return failed('No passenger seats')
   units=Math.min(demand,seats(v))
   const fare=1+Math.min(4,Math.floor(d/2))+Number(v.type===2||v.type===6&&h%24>=18)
   mail=site?.collection!==Math.floor(h/6)
   const guarantee=mail?2+Math.min(8,d)+Number(b.id===0)+Number(c.done('letter:counters'))+Number(c.done('messenger:six')):0
   income=guarantee+units*fare+Number(!!units&&f.publicPost)
   if(f.scholarship&&units>0)income-=fare
   if(f.charter==='crown'&&units)income+=3
   text=units+' riders'+(mail?' + the post':' · ordinary bag already taken')
   need=units;base=income
 }else if(l.mode==='common'){
   const full=!!site?.waybills
   units=full?maxLoad(c,v):Math.min(maxLoad(c,v),demand*2)
   income=units?2+Math.ceil(units/3)+Math.min(8,d)+shop+Number(b.id===7):0
   text=units+' bulk of hired freight'+(full?' · guarantee used':'')
   need=full?0:Math.ceil(units/2);base=income
   if(!units&&!v.skip&&awaiting(c,l)<0)return failed('No shippers. Wait until the next six-hour change or guarantee a load.')
 }else if(l.mode==='revenue'){
   if(f.cellar==='closed'||f.charter==='crown')return failed('No excise work under these terms')
   units=Math.min(8,maxLoad(c,v))
   income=6+units+d
   text=units+' jars of untaxed spirits';need=1
   if(f.heat>=8)return failed('Excise watch. Cool the office first.')
 }else if(l.mode==='own'||l.mode==='job'){
   const x=taken(c,v,l,h)
   if(x.error&&!v.skip)return x
   if(x.error){
     text='Empty · '+x.error
     empty=true
   }else{
     units=x.n;cost=x.cost
     text=units+' '+c.item(l.item).name
     base=units*Math.min(35,value(c,l.item))
     if(l.mode==='job'){
       const deal=contractQuote(c,l.tender,l.item,units)
       income=deal.amount
       if(deal.lot)text+=' · return '+deal.lot.n+' '+c.item(deal.lot.k).name
     }
     if(l.mode==='own'&&l.sell==='sell'){
       const q=priceAt(c,l.to,l.item,units,'sell')
       if(!q.error&&-q.cost>=l.floor*units){income=-q.cost;market=true}
       else text+=' · unsold at current prices'
     }
   }
 }else text='Empty vehicle'
 const sack=awaiting(c,l)
 if(sack>=0)text+=' + express'
 const staff=Math.max(1,fee(c,v)-Number(yardPlatform(f,v.at)))+Number(b.raise)+Number(b.tired>=4)
 const premium=l.mode==='revenue'||!base?0:insCost(v.cover,base)
 const guard=l.secure?2:0
 const total=staff+premium+guard+repair+cost
 const hours=tripLength(c,v,l,h)
 const error=repair&&!v.repair?'Service due':f.cash<total?'Short '+(total-f.cash)+' company coin':''
 return {error,mail,n:units,buy:cost,income,total,staff,guard,need,premium,base,hours,repair,text,empty,market}
}
function flag(f,v,h,msg){
 stop(v,msg)
 log(f,v,h,msg)
}
function setEdge(c,v,h){
 const t=v.load,j=t.pos,l=t.order,b=l.path[j+1],a=l.path[j]
 const info=ground(c,v,a,b,h)
 t.conditions={delay:info.wait,wear:info.wear,risk:info.risk,kind:info.w.kind,
   wet:info.w.wet,hot:info.w.heat,exposed:info.exposed}
 v.due=h+info.hours
}
function load(c,v,h){
 const f=c.f,l=currentLeg(v)
 if(v.at!==l.from)return flag(f,v,h,'Wrong terminal')
 const meet=inboundTime(c,l,h)
 if(meet>h){v.due=meet;v.holding=true;return}
 v.holding=false
 const q=estimate(c,v,l,h)
 if(q.error){
    if(v.wait&&!v.delayed&&q.error!=='Service due'){
      v.due=h+6;v.delayed=true
      log(f,v,h,'Holding six hours · '+q.error)
      return
    }
    return flag(f,v,h,q.error)
 }
 if(q.n&&(l.mode==='own'||l.mode==='job')){
   if(l.buy==='local')addStore(c,l.from,l.item,-q.n,v.id)
   else{
     const x=transfer(c.state,l.from,l.item,q.n,l.buy)
     if(x.error)return flag(f,v,h,x.error)
   }
 }
 const y=f.yards[v.at]??=warehouse(0)
 if(q.mail)y.collection=Math.floor(h/6)
 if(l.mode==='common'&&y.waybills)y.waybills--
 if(q.repair)v.life=model(v).life
 if(y.last!==Math.floor(h/6)){y.last=Math.floor(h/6);y.traffic=0}
 y.traffic+=q.need
 wallet(f,-q.total,v)
 f.wages+=q.staff
 v.load={mail:q.mail,order:structuredClone(l),sent:h,expected:h+q.hours,paid:q.total,units:q.n,was:q.n,
   pos:0,fee:q.income,base:q.base,premium:q.premium,damage:0,late:0,scare:false,bad:false,
   insurance:v.cover,conditions:null,text:q.text}
 hitch(f,v,l)
 boardSack(c,v,l)
 witnessOn(c,v,l,h)
 v.delayed=false
 v.note=''
 setEdge(c,v,h)
 log(f,v,h,centre(c,l.from)+' → '+centre(c,l.to)+' · '+q.text+' · paid '+q.total)
}
function incident(c,v,h){
 const f=c.f,t=v.load,l=t.order,d=t.conditions
 const at=v.at
 if(t.bad||!t.units)return
 const {rate,wet:weatherLoss}=hazards(c,v,l,at,d)
 if(l.mode==='revenue'){
    if(roll(c,v,3)>=rate)return
    t.bad=true;t.units=0;t.fee=0
    f.heat=Math.min(10,f.heat+3)
    f.seizures++
    f.lastBust=v.id
    log(f,v,h,'Excise seized the lot at '+centre(c,at))
    return
 }
 if(roll(c,v)>=rate)return
 t.bad=true
 const count=l.mode==='post'?0:Math.max(1,Math.floor(t.units/4))
 t.units-=count
 const unit= t.base/Math.max(1,t.was)
 t.damage=Math.max(1,Math.floor(count?count*unit:t.fee/3))
 t.fee=Math.max(0,t.fee-t.damage)
 t.late+=2
 v.loss+=t.damage
 f.losses++
 f.damage+=t.damage
 f.lastLoss={at,h,id:v.id,item:['own','job'].includes(l.mode)?l.item:'',n:count,price:t.damage,settled:false,damaged:!!weatherLoss}
 log(f,v,h,(weatherLoss?'Weather damage':count?'Short delivery':'A broken trace')+' at '+centre(c,at)+' · '+count+' lost, +2h.')
}
function toll(c,v,a,b,h){
 const f=c.f,r=f.roads[link(a,b)]
 if(!r)return
 r.runs++
 if(f.charter==='house'||r.tariff==='free'||r.day===Math.floor(h/24))return
 r.day=Math.floor(h/24)
 const take=(r.tariff==='high'?4:2)+Number(r.grade>1)-Number(f.outman)
 r.income+=take;f.tolls+=take
 wallet(f,take)
 if(r.tariff==='high')f.revolt++
 else f.friends++
 log(f,v,h,'Toll farm paid '+take+' at '+centre(c,b))
}
function payClaim(c,v,h){
 const f=c.f,t=v.load
 if(!t.premium||!t.damage)return 0
 const amount=t.insurance==='club'?Math.ceil(t.damage/2):t.damage
 f.claims++;v.claims++
 f.claimValue+=amount
 log(f,v,h,'Indemnity '+amount+' coin')
 return amount
}
function unload(c,v,h){
 const f=c.f,t=v.load,l=t.order,n=t.units,r=driver(f,v)
 const sink=f.yards[l.to]??=warehouse(0)
 let income=t.fee,text=t.text
 if(l.mode==='job'&&t.was){
   const q=collectBill(c,v,l,n,h)
   income=q.amount;text=q.text
   if(q.lot){
     addStore(c,l.to,q.lot.k,q.lot.n)
     text+=' · left '+q.lot.n+' '+c.item(q.lot.k).name+' in the freight shed'
     f.backhauls=(f.backhauls||0)+1
     if(f.backhauls===5)c.mark('factor','Settled five orders in goods and coin')
   }
   f.units+=n
 }else if(l.mode==='own'&&n){
   f.units+=n
   income=0
   let yard=true
   if(l.sell==='store'||l.sell==='sell'){
     const x=priceAt(c,l.to,l.item,n,l.sell)
     if(!x.error&&(l.sell==='store'||-x.cost>=l.floor*n)){
       const sold=transfer(c.state,l.to,l.item,n,l.sell)
       if(!sold.error){
         income=-sold.cost;yard=false
         text=(l.sell==='sell'?'Sold ':'Stored at Exchange ')+n+' '+c.item(l.item).name
         if(l.sell==='sell')f.sales+=n
       }
     }
   }else if(l.sell==='give'){
     sink.relief+=n;f.aid+=n;f.friends+=n
     text='Parish received '+n+' '+c.item(l.item).name
     yard=false
     if(f.aid>=20)c.mark('aid','Delivered twenty units of parish relief')
   }
   if(yard){
     addStore(c,l.to,l.item,n,v.id)
     text='Landed '+n+' '+c.item(l.item).name+(l.sell==='local'?'':' · held at depot')
   }
 }else if(l.mode==='own')income=0
 const performance=arrival(c,v,l)
 income+=performance.fee
 if(l.mode==='post'){
    if(n&&f.magic.act>=3&&(h%24>=18||h%24<6)){income+=2;text+=' · walking house'}
    if(n&&f.fair.posters[l.to]){income++;text+=' · show premium'}
    f.riders+=n;if(t.mail){f.mail++;sink.post++}
    const relay=f.routes.find(z=>z.from===l.from&&z.to===l.to)
    if(!relay)f.routes.push({from:l.from,to:l.to,path:l.path})
    else if(l.path.length<relay.path.length)relay.path=l.path
    if(c.mark('post','Opened the first post-coach route'))c.log('A passenger taps the roof with a stick. No one knows whether this means stop or go on. By general agreement the coach goes on.')
    if(t.mail&&f.mail%3===0)f.chits++
    if(f.scholarship&&n)f.friends++
 }
 if(l.mode==='common'){
   f.units+=n
   if(n<t.was)text=n+' of '+t.was+' bulk delivered'
 }
 if(l.mode==='revenue'&&!n)text='Consignment seized'
 if(l.mode==='revenue'&&n){
   f.sly++
   f.heat=Math.min(10,f.heat+1)
   c.mark('contraband','Landed a consignment below the excise line')
 }
 if(l.mode!=='revenue'&&f.heat>0&&(t.was||t.mail||t.special!==undefined))f.heat--
 text+=performance.note
 income+=landSack(c,v,h)
 if(f.charter==='common'&&income>0){income--;f.wages++}
 const indemnity=payClaim(c,v,h)
 income+=indemnity
 const loss=f.lastLoss
 if(t.damage&&loss?.id===v.id&&loss.h>=t.sent){
   loss.settled=true
   loss.indemnity=indemnity
 }
 wallet(f,income,v)
 v.times++
 f.lastNet=income-t.paid
 r.trips++
 r.tired=r.raise||f.charter==='common'?0:Math.min(5,r.tired+1)
 if(r.trips%5===0&&r.level<3){
   r.level++
   log(f,v,h,'Driver promoted to grade '+r.level)
 }
 sink.handled++;sink.goods+=n
 if(model(v).river&&c.mark('river','Put an inland boat in service'))c.log('The crew have tied a silver button to the steering oar. The first run is in.')
 if(total(f)>=1)c.mark('first','Ran a vehicle over a complete route')
 if(f.yards[l.to].rank&&Object.values(f.yards).filter(y=>y.rank&&y.handled).length>=3)c.mark('district','Served three staffed freight sheds')
 if(f.riders>=100)c.mark('crowd','Carried a hundred passengers')
 if(f.earned-f.spent>=500)c.mark('trade','Earned five hundred net from inland transport')
 log(f,v,h,centre(c,l.to)+' · '+text+' · received '+income+' · net '+f.lastNet)
 witnessOff(c,v,h)
 v.load=null
 v.left--
 v.index++
 if(v.index===v.line.length&&closed(v))v.index=0
 if(v.left<=0||v.index>=v.line.length){
    stop(v,'At terminal');return
 }
 v.due=runAt(h,v.line[v.index])
}
function cross(c,v,h){
 const t=v.load,l=t.order
 if(t.delayServed){
   t.delayServed=false
   if(t.pos+1===l.path.length)unload(c,v,h)
   else setEdge(c,v,h)
   return
 }
 const a=v.at
 v.at=l.path[++t.pos]
 v.km++
 v.life=Math.max(0,v.life-t.conditions.wear)
 toll(c,v,a,v.at,h)
 const old=t.late
 incident(c,v,h)
 if(t.late>old){
   v.due=h+t.late-old
   t.delayServed=true
   v.late++
 }else if(t.pos+1===l.path.length)unload(c,v,h)
 else setEdge(c,v,h)
}
export function tick(c,from,to){
 const f=c.f
 if(!f.started||!f.fleet.some(v=>v.active))return
 const before=total(f)
 let count=0
 while(true){
   const v=busy(f).filter(x=>x.due<=to).sort((a,b)=>a.due-b.due||Number(!a.load)-Number(!b.load)||a.id-b.id)[0]
   if(!v)break
   const h=v.due
   if(++count>60000)throw Error('Carrier schedule failed to advance')
   if(v.load)cross(c,v,h)
   else load(c,v,h)
 }
 const n=total(f)-before
 if(n&&f.notices)c.log(n+' carrier arrival'+(n>1?'s':'')+'. Last leg '+f.lastNet+' net. Company '+f.cash+' coin.')
}
