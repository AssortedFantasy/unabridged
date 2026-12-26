// A through performance listens to successful scheduled loads/unloads.
// The company clock never launches a line or holds up the next booking.
import {name,centre,model,zone} from './land.mjs'
const pairs={A:'W',W:'A',B:'K',K:'B',D:'M',M:'D'}
const asText=row=>[...row].join(' ')||'empty'
export function draw(row,pin,orders,reverse,plates){
  const state=[...row],trace=[]
  let hits=0,paid=0
  for(const order of orders.split(' ')){
    const right=order.startsWith('-')!==reverse,wish=order.replace('-','')
    let at=0,used=[]
    for(let n=0;n<state.length;n++){
      const i=right?state.length-1-n:n
      if(state[i]!==wish[at])continue
      used.push(i+1)
      if(pin!==i)state[i]=plates[state[i]]||pairs[state[i]]
      at++
    }
    const good=at===wish.length
    if(good)paid++
    hits+=at
    trace.push((right?'← ':'→ ')+wish+' · '+(used.join(',')||'—')+(good?' ✓':' · needs '+wish.slice(at))+' · leaves '+asText(state.join('')))
  }
  return {hits,paid,all:paid===trace.length,trace,row:state.join('')}
}
export const itinerary=()=>({stops:[],index:0,live:false,row:'',hits:0,rewind:0})
const request=to=>({market:'AB',quay:'-WD',green:'KM',coast:'MAW',free:'-KB',spire:'-BD',court:'DWA',fen:'-MD',ruin:'-KW'}[to]||['KA','-AW','BKM','DM','-DK'][zone.findIndex(z=>z.ids.includes(to))])
const legText=(c,l)=>name(c.f.fleet[l.id])+' → '+centre(c,l.to)
const match=(v,l,k)=>k?.id===v.id&&k.from===l.from&&k.to===l.to
const next=t=>t.stops[t.index]
const restart=(t,i)=>t.rewind===i+1
function reports(c){
  const r=c.f.fair,t=c.f.through
  let row=r.row
  return t.stops.map((l,i)=>{
    const q=draw(restart(t,i)?r.row:row,r.pin,request(l.to),r.reverse,c.f.magic.plates)
    row=q.row
    return (t.live?(i<t.index?'Done · ':i===t.index?'Next · ':''):'')+legText(c,l)+(restart(t,i)?' · rewind':'')+' · '+q.trace[0]
  })
}
export function tourNote(c){
  const r=c.f.fair,t=c.f.through
  return t.live?(r.hook>=0?'Playing on ':'Awaiting ')+legText(c,next(t))+' · '+t.index+'/'+t.stops.length+'.':''
}
export function tourScene(c){
  const r=c.f.fair,t=c.f.through
  const top='Moving pictures · opening row '+asText(r.row)+(r.pin>=0?' · brake '+(r.pin+1):'')+(r.reverse?' · doors swapped':'')
  if(!t.live&&c.f.site!==r.at)return 'The vans are at '+centre(c,r.at)+'. Visit their carrier office to book a new show.'
  return [top,'A apple ↔ W wolf · B boxers ↔ K kiss · D drums ↔ M moon',...reports(c),t.live?tourNote(c):
     'Choose 2–5 connecting legs already saved in Vehicles. Ordinary services still need authorisation. The little scenes play between stops. Each audience inherits the previous row. Earn 2 company coin per complete request plus 3 per leg for a perfect run. A change of vehicle adds 4 more at the end of a perfect run.',
     t.live?'Already departed without the show? Give that leg another run. If a service changes, you can cancel between legs.':
     'Edit scenes at the local show. The row stays set when you book. No trailer space needed.'].filter(Boolean).join('\n')
}
export function tourActions(c,add){
  const f=c.f,r=f.fair,t=c.f.through
  add('fairBack','Back to the vans',{hours:0},()=>{f.page='fair'})
  if(!t.live&&f.site!==r.at)return
  if(t.live){
    add('fairCancel','Release the remaining bookings',{hours:0,disabled:r.hook>=0?'Wait for the show to arrive.':'',hint:'Lose the final bonus. Leave the vans at the last stop.'},()=>{
      c.f.through=itinerary();c.log('Bea runs down the blind at the luggage hatch.')
    })
    return
  }
  const k=t.stops.length,at=t.stops.at(-1)?.to||r.at
  if(k<5){
    const seen=new Set()
    for(const v of f.fleet)for(const l of v.line){
      const key=v.id+'_'+l.to
      if(l.from!==at||seen.has(key))continue
      seen.add(key)
      add('tourLeg'+key,name(v)+' → '+centre(c,l.to)+' · '+request(l.to).replace('-','← '),{
        hours:0,group:'From '+centre(c,at),hint:model(v).name+' · Append one performance.'},()=>{
          t.stops.push({id:v.id,from:at,to:l.to})
          c.log('Bea chalks '+centre(c,l.to)+' on the side.')
        })
    }
    if(!seen.size)add('fairRoutes','Open Vehicles and timetables',{hours:0,hint:'Save a leg from '+centre(c,at)+'. Your through bill will wait.'},()=>{f.page='fleet';f.offset=0})
  }
  if(k){
    add('fairShort','Remove the last booking',{hours:0},()=>{t.stops.pop();if(t.rewind>t.stops.length)t.rewind=0;c.log('One chalk mark comes off.')})
    if(k>1&&(c.done('canal:organ')||r.printed)){
      add('fairWind','Rewind · '+(t.rewind===k?'off':'before leg '+Math.max(2,t.rewind+1)),{hours:0,hint:'Start that leg with the original row. The brake still holds.'},()=>{
        t.rewind=t.rewind===k?0:Math.max(2,t.rewind+1)
        c.log(t.rewind?'Bea sets the drum to start again.':'The drum runs straight through.')
      })
    }
  }
  if(k>1)add('fairBook','Book the through show',{hours:0,disabled:!r.row?'Set scenes at the local show first.':t.stops.some(s=>!f.fleet[s.id].line.some(l=>match(f.fleet[s.id],l,s)))?'The timetable changed. Remove missing legs first.':'',
    hint:'Takes the next matching departures. Run the services yourself.'},()=>{
      t.live=true;t.row=r.row;r.night=false
      c.log('At every turn a square foot of canvas rolls open. From inside you can see the road. From outside, a world six inches high. '+tourNote(c))
    })
}
export function hitch(f,v,l){
  const r=f.fair,t=f.through
  if(t.live&&r.hook<0&&r.at===l.from&&match(v,l,next(t)))r.hook=v.id
}
export function arrival(c,v,l){
  const f=c.f,r=f.fair,t=c.f.through
  if(r.hook!==v.id||r.at!==l.from)return {fee:0,note:''}
  r.hook=-1;r.at=l.to;r.rail++;r.night=false
  if(!t.live){
    c.f.through=itinerary()
    return {fee:0,note:' · Six Wagons unloaded'}
  }
  const q=draw(restart(t,t.index)?r.row:t.row,r.pin,request(l.to),r.reverse,f.magic.plates)
  t.index++;t.row=q.row;t.hits+=q.paid
  let fee=q.paid*2
  if(!next(t)){
    const perfect=t.hits===t.index
    if(perfect){
      const exchange=new Set(t.stops.map(x=>x.id)).size>1
      fee+=t.index*3+(exchange?4:0)
      if(c.mark('pictures','Played a perfect through show on the carriers')){
        c.give('fleetReel');c.xp('craft',2)
        c.log('Out on the road a boy runs alongside from one scene to the next. At the end he is given a little paper horse. Bea hands you the reel on which the other five are still running.')
      }
      if(exchange&&c.mark('transfer','Played the same bill on two different vehicles')){
        c.give('fleetPass',3);c.log('The houses change midway through a scene. The dancers never miss a step. Three coach chits for the connection.')
      }
    }
    c.log('Through show complete · '+t.hits+'/'+t.index+' audiences satisfied. Last performance and bonus '+fee+' company coin. The vans are at '+centre(c,r.at)+'.')
    c.f.through=itinerary()
  }
  return {fee,note:' · show '+q.trace[0]+' (+'+fee+')'}
}
