// Arrivals always win a tie at the event queue. A promise to wait applies
// only to a physical inbound vehicle already moving, never a queued order.
// This permits circular networks without two stationary crews waiting forever.
import {centre,date,name,model,tripLength,currentLeg,runAt,closed,trail,cargoName,driver,ground,reach,weatherText} from './land.mjs'
import {change,menu,pager,selected} from './ui.mjs'
export function inboundTime(c,l,h){
 const feeder=c.f.fleet[l.connect]
 if(!feeder?.load||feeder.load.order.to!==l.from)return h
 // Use the next real crossing as a lower bound. Check progress again
 // there, so an early arrival can catch an earlier than expected connection.
 return Math.max(h,feeder.due)
}
export function observed(c,v){
 if(!v.load)return null
 const t=v.load,l=t.order
 let h=v.due
 const first=t.pos+(t.delayServed?0:1)
 for(let i=first;i<l.path.length-1;i++)h+=ground(c,v,l.path[i],l.path[i+1],h).hours
 return h
}
const marker=(c,v)=>v.load?'on the road · '+date(observed(c,v)):v.active?'queued for '+date(v.due):'idle'
export function connections(c,add){
 const f=c.f,l=f.draft,v=selected(c)
 for(const feeder of f.fleet){
   if(feeder.id===v.id||!feeder.line.some(m=>m.to===l.from)||l.connect===feeder.id)continue
   add('meet'+feeder.id,'Hold for '+name(feeder),{hours:0,group:'Connection at '+centre(c,l.from),hint:'If this vehicle is already coming here at loading, wait for it to unload. Otherwise keep this timetable.'},()=>{
     l.connect=feeder.id
     c.log(name(feeder)+' is '+marker(c,feeder)+'. Only a moving connection can hold a departure.')
   })
 }
 if(l.connect>=0)add('forget','Release the connection',{hours:0,group:'Connections'},()=>{
   l.connect=-1
   c.log('The driver may set out even if the incoming vehicle hasn’t arrived.')
 })
}
export const bound=(c,l)=>l.connect>=0?'Hold at loading if '+name(c.f.fleet[l.connect])+' is already on the way to '+centre(c,l.from)+'.':''
function rows(c){
 const f=c.f,all=[]
 for(const v of f.fleet){
   if(!v.active)continue
   let i=v.index,t=v.due
   for(let n=0;n<Math.min(3,v.left);n++){
     const l=v.line[i]
     if(!l)break
     let depart,arrive
     if(!n&&v.load){depart=v.load.sent;arrive=observed(c,v)}
     else{
       depart=n?runAt(t,l):t
       if(l.connect>=0){
          const ahead=f.fleet[l.connect]
          if(ahead?.load?.order.to===l.from)depart=Math.max(depart,observed(c,ahead))
       }
       arrive=depart+tripLength(c,v,l,depart)
     }
     all.push({depart,arrive,text:name(v)+' · '+date(depart)+' '+centre(c,l.from)+' → '+date(arrive)+' '+centre(c,l.to)+' · '+cargoName(c,l)})
     t=arrive;i++
     if(i>=v.line.length&&closed(v))i=0
   }
 }
 return all.sort((a,b)=>a.depart-b.depart)
}
export function boardText(c){
 const list=rows(c)
 return ['Next three legs per active vehicle · '+list.length+' booked. Times use current weather forecasts. Stock shortages, losses or crew changes can delay an arrival.',
    list.slice(c.f.offset,c.f.offset+8).map(r=>r.text).join('\n')||
      (list.length?'The board has changed. Turn back a page.':'No work booked. Authorise a run from a vehicle’s timetable.'),
   'At the same hour all arrivals unload before any departures. On a draft, use Set timetable to hold for a moving feeder. A queued or idle vehicle cannot delay another one.'].join('\n\n')
}
export function boardActions(c,add){
 const f=c.f,list=rows(c)
 if(f.offset>0)add('prev','Previous departures',{hours:0},()=>{f.offset=Math.max(0,f.offset-8);c.log('The clerk lifts the roller.')})
 if(f.offset+8<list.length)add('next','Later departures',{hours:0},()=>{f.offset+=8;c.log('The clerk drops the roller.')})
 menu(c,add,'fleet','Review vehicles','fleet')
}
export const runInfo=(c,v,l,h)=>{
 const vehicle={...v,load:{order:l}}
 const rows=[]
 for(let i=1;i<l.path.length;i++){
    const a=l.path[i-1],b=l.path[i]
    const e=ground(c,vehicle,a,b,h)
    const line=model(v).river?reach(a,b)?.name:'road'
    const risk=Math.max(0,e.risk+Number(driver(c.f,v).tired>=4)*6-Number(l.secure)*30-Number(c.f.convoy)*4-Number(c.f.outman)*2)
    rows.push(date(h)+' · '+centre(c,b)+' · '+line+' · '+e.w.kind+' · '+e.hours+'h · '+e.wear+' wear · '+risk+'% base incident')
    h+=e.hours
 }
 return rows.join('\n')+'\nDelicate cargo adds 15 points in heat or wet without the right hood. Spirits use separate excise rates.'
}
