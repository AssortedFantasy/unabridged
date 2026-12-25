// Compact service menus. Store only serializable keys and partial orders.
// Context remains the office where the player entered, never the map cursor.
import {name,centre,date,model,currentLeg,maxLoad,seats} from './land.mjs'
export const selected=c=>c.f.fleet[c.f.pick]
export const change=(c,page,text)=>{
 c.f.page=page;c.f.offset=0
 if(text)c.log(text)
}
export const menu=(c,add,id,label,page,hint,group='Dispatch',on=()=>{})=>add(id,label,{hours:0,hint,group},()=>{
 on();change(c,page,label+'.')
})
export function pager(c,add,list,each,group='More',size=7){
 const f=c.f
 const start=Math.min(f.offset,Math.floor(Math.max(0,list.length-1)/size)*size)
 list.slice(start,start+size).forEach((e,n)=>each(e,n+start))
 if(start>0)add('prev','Previous '+size,{group,hours:0},()=>{
   f.offset=Math.max(0,start-size)
   c.log('You turn back a page.')
 })
 if(start+size<list.length)add('next','Next '+Math.min(size,list.length-start-size),{group,hours:0},()=>{
   f.offset=start+size
   c.log('You turn the page.')
 })
}
export const flag=(c,v)=>v.active?(v.load?'Out · '+(v.load.delayServed?'delayed':'next stop'):v.holding?'Holding':'Loading')+' '+date(v.due)+' · '+v.left+' legs left':(v.note||'Idle')
export function vehicleLine(c,v){
 return name(v)+' · '+model(v).name+' at '+centre(c,v.at)+' · '+flag(c,v)
}
export const carText=(c,v)=>[vehicleLine(c,v),
   'Life '+v.life+'/'+model(v).life+' · Bulk '+maxLoad(c,v)+' · Seats '+seats(v)+' · '+v.times+' legs · '+(v.earned-v.spent)+' operating net.',
   v.load?'Carrying '+v.load.text+' to '+centre(c,v.load.order.to)+'. Expected '+date(v.load.expected+v.load.late)+'.':v.last[0]||''].filter(Boolean).join('\n')
export const vacant=(c,v)=>!v.active&&v.at===c.f.site
export function choose(c,add,title,keys,fn){
 for(const [i,k] of keys.entries())add('opt'+i,k,{group:title,hours:0},()=>fn(i))
}
