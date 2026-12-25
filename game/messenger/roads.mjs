// Keep the mainland service to the ordinary public graph. A story's gated
// doorway can never become a road or an address merely by receiving mail.
import {weather} from '../weather/climate.mjs'
import {stops} from '../letter/counters.mjs'
import {gazette} from './editions.mjs'
export const districts=[
  ['Brackenford',['inn','green','market','woods','fen','quay','coast','pass']],
  ['High country',['mine','ruin','high','fell','red','frost','sky','glass']],
  ['Great towns',['free','court','still','ink','spire','clock','brass','veil']],
  ['Coast and cantons',['vine','sun','under','steppe','rim','jade','bone','orchard']]
]
export const all=districts.flatMap(d=>d[1])
const hubs=new Set(all)
export const onRoad=c=>hubs.has(c.at)
export const title=(c,k)=>c.place(k).name
export const onDay=h=>'Day '+(Math.floor(h/24)+1)+' '+String(h%24).padStart(2,'0')+':00'
export const summary=(c,goods)=>Object.entries(goods||{}).map(([id,v])=>v+' '+c.item(id).name).join(', ')
export const give=(c,goods)=>{for(const [id,n] of Object.entries(goods||{}))c.give(id,n)}
export function relay(c,k) {
  const i=stops.findIndex(s=>s[0]===k)
  return c.state.flags.letter?.posts?.includes(i)||c.f.relays.includes(k)||(k==='ink'&&c.done('letter:office'))
}
const links=(c,k)=>c.place(k).links.filter(j=>hubs.has(j))
export function walks(c,k) {
  const routes=new Map([[k,[]]])
  for(const [at,path] of routes)for(const j of links(c,at))if(!routes.has(j))routes.set(j,[...path,j])
  return routes
}

// A dispatch book records a definite road at booking. Weather and relays are
// checked afresh when the carrier starts each leg. A settled leg always runs.
export function cost(c,id,h,swift) {
  if(swift||relay(c,id)||c.f.wires[id]>h||Object.entries(c.f.copies).some(([k,v])=>gazette[k].to===id&&v.mode==='public'&&v.time<=h))return 1
  const w=weather(c,id,h)
  return w.storm?4:w.wet||w.fog||w.heat?3:2
}
export function route(c,k,to,h,swift=false) {
  if(k===to)return {way:[],hours:0}
  const done=new Set(), time={[k]:h},path={[k]:[]}
  while(!done.has(to)){
    let at=null
    for(const j of Object.keys(time))if(!done.has(j)&&(!at||time[j]<time[at]))at=j
    if(!at)throw Error('Missing mainland road from '+k+' to '+to)
    done.add(at)
    for(const j of links(c,at)) {
      const next=time[at]+cost(c,j,time[at],swift)
      if(!(j in time)||next<time[j]) {
        time[j]=next
        path[j]=[...path[at],j]
      }
    }
  }
  return {way:path[to],hours:time[to]-h}
}
export const staff=[
  ['Kett','A man in an oilcloth coat. He stops at the gate to say the next three names under his breath.'],
  ['Palm','An elderly woman with a brass whistle and no front teeth. She has worked the entire length of the Orr.'],
  ['Yarrow','A loose-limbed boy with one stocking pulled up and one pushed down. He studies for the bar at night.'],
  ['Vin','She comes down from the seat of the cart backwards, with a small grey dog tucked under one arm.'],
  ['The twins','Two girls of very different heights. They have shared a wage since the October floods.'],
  ['Lettice','She carries a cycle of letters in a wicker basket lined with a dismembered banner.'],
  ['Dale','A deaf man on a yellow pony. His horse has learnt to look out for hands held up along the road.'],
  ['Nat Hare','Even after thirty years he reads aloud every name on the bag, and every time he looks delighted to find yours.']
]
export function next(c,b,h) {
  if(!b.way.length) {
    b.due=0
    b.arrived=h
  } else {
    // The shop in this town needs one hour at the counter. There is no
    // road for weather, express service or a relay house to accelerate.
    b.due=h+(b.way[0]===b.at?1:cost(c,b.way[0],h,b.swift))
    b.arrived=-1
  }
}
export function depart(c,b,src,dst,h=c.hour,swift=false) {
  const path=route(c,src,dst,h,swift)
  if(src===dst&&!canCall(b))path.way=[dst]
  Object.assign(b,{src,dst,at:src,way:path.way,start:h,swift})
  next(c,b,h)
}
export function send(c,body,src,dst,swift=false) {
  const f=c.f
  const b={...body,n:++f.number,rider:(f.number-1)%staff.length}
  depart(c,b,src,dst,c.hour,swift)
  f.mail.push(b)
  return b
}
export function reroute(c,b,to,swift=false) {
  const nextStop=b.way[0]
  if(!nextStop)return depart(c,b,b.at,to,c.hour,swift)
  // A wire catches up at the next stop, never halfway along a road.
  b.way=[nextStop,...route(c,nextStop,to,b.due,swift).way]
  b.dst=to
  b.swift=swift
}
export const canCall=b=>!['reply','order','report','again','erratum'].includes(b.kind)
export const ready=(c,b)=>canCall(b)&&!b.due&&b.at===c.at
export const atHome=c=>c.f.mail.filter(b=>ready(c,b))
export const bagTitle=(c,b)=>b.name+' · '+title(c,b.dst)
export function eta(c,b) {
  if(!b.due)return 0
  let when=b.due
  for(const k of b.way.slice(1))when+=cost(c,k,when,b.swift)
  return when-c.hour
}

// The waiting bag survives any length of absence. No repeated schedule is
// simulated for idle offices. One outbound leg can turn round only once.
export function moveMail(c,back) {
  let returned=0
  // Process bags in actual arrival order, including long rests. A dispatch
  // received at noon must not pay for another runner's relay at dawn.
  const queue=c.f.mail.filter(b=>b.due&&b.due<=c.hour)
  while(queue.length) {
    let h=Infinity
    for(const b of queue)h=Math.min(h,b.due)
    const arriving=[]
    for(let i=queue.length-1;i>=0;i--)if(queue[i].due===h)arriving.unshift(...queue.splice(i,1))
    for(const b of arriving) {
      b.at=b.way.shift()
      if(!b.way.length&&!canCall(b))back(c,b,h)
      else if(!b.way.length)next(c,b,h)
      else b.due=-1
    }
    for(const b of arriving) {
      if(b.due<0)next(c,b,h)
      if(b.due&&b.due<=c.hour)queue.push(b)
      if(!b.due&&canCall(b))returned++
    }
  }
  if(returned)c.log('Mainland post · '+returned+(returned===1?' bag is':' bags are')+' ready. Open the post book at a public stop to collect or forward.')
}
