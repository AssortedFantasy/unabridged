// A neutral crew on an actual fixture. Each attack and defence is declared
// against the forecast goal. The last pull may move it before contact.
// Calls for the play are drawn just once, so trying all five pulls and
// resuming a save never changes the referee's decision.
import {kick,resolve,odds,post,wrap,goalValue,carrier,total,label,dist} from './field.mjs'
import {prepare,refresh} from './tactics.mjs'
import {clubs,nick} from './people.mjs'

export const pulls=[1,2,0,-1,-2]
export const velocity=v=>v===0?'Brake':(v>0?'+':'−')+Math.abs(v)
export const trimNames=['Lift the rim','Level','Lower the rim']
export const stationName=(n)=>['Kitchen','Barrels','Terrace','Dairy','Stove','Small gate','Orchard','Roof'][n-1]
export const paperMap=b=>{
  const convert=n=>post(n-1)
  const holes=(b.holes||[]).map(convert)
  const gates=holes[0]!==holes[1]?holes:[]
  const tar=[...new Set((b.tar||[]).map(convert))].filter(n=>!gates.includes(n))
  return {title:b.title,holes:gates,tar,ports:[...new Set(b.fair.map(convert))].slice(0,2)}
}
export const routeText=b=>b.title+' · steam at '+b.ports.join(' and ')+(b.holes.length?' · crossing '+b.holes.join(' ↔ '):'')+(b.tar.length?' · brake at '+b.tar.join(' and '):'')
export const works=[
  {title:'Wheel rail',holes:[],tar:[],ports:[1,5]},
  {title:'Tunnel rail',holes:[3,7],tar:[1],ports:[2,6]},
  {title:'Laundry rail',holes:[4,1],tar:[6,8],ports:[2,3]}
]
export function beginHaul(c,job,idx,track,helper){
  const g=kick(c,c.f,job.teams,{law:job.law||'plain',sky:job.sky||'clear'})
  g.half=job.beats/2
  const h={g,id:idx,track,helper,steam:5,trim:0,velocity:1,at:wrap(g.ring-1),path:[],calls:[],visited:[],deliveries:[],load:0,taken:[],
    lights:0,salutes:[0,0],doors:job.doors||[],order:job.order||[],broken:0,brakes:0,boosts:0,crossings:0,streak:0,best:0,extra:helper==='tin'?1:0}
  setOrders(c,h)
  return h
}
function setOrders(c,h){
  const g=h.g
  prepare(c,g)
  h.roll=[c.rand(100),c.rand(100)]
}
export function passage(h,v){
  const {track,at}=h
  const touch=post(at+v)
  const cross=!!v&&track.holes.includes(touch)
  const p=cross?track.holes.find(n=>n!==touch):touch
  const brake=track.tar.includes(p)
  const speed=brake?0:v
  const direction=Math.sign(speed)||h.g.speed
  const station=track.ports.includes(p)
  // The brake tensions the cable even on an empty boiler. A pulley makes
  // a one-notch change free. Larger reversals need the steam up front.
  const tax=(v===0?0:Math.max(0,Math.abs(v-h.velocity)-(h.helper==='bell'?2:1)))+(h.helper==='pin'?0:Math.abs(h.trim))
  const gain=(v===0?2:v===h.velocity?1:0)+Number(station)
  return {p,touch,speed,direction,cross,brake,station,tax,gain}
}
export function viewPull(h,v){
  const q=passage(h,v),g=h.g
  const {move,cover}=g.plan
  const f={...g,ring:q.p-1,speed:q.direction,screen:h.trim*(h.helper==='dolly'?27:18)}
  const chance=odds(f,move,cover)
  const foul=chance.foul>0&&h.roll[0]<chance.foul
  const success=!foul&&h.roll[1]<chance.p
  const goal=success&&move.kind==='goal'
  const pts=goal?goalValue(f):foul?1:0
  const steam=Math.min(6,h.steam-q.tax+q.gain+Number(goal))
  return {...q,v,steam,kind:move.kind,success,goal,foul,pts,pct:chance.p,screen:f.screen,
    long:goal&&dist(f.ring,carrier(f).pos)>=3}
}
function eventName(q){
  if(q.foul)return 'foul +1'
  if(q.goal)return (q.long?'long ':'')+'goal +'+q.pts
  if(!q.success)return q.kind==='goal'?'miss':'steal'
  return q.kind
}
export function projected(h,q){
  const side=h.g.side,quiet=q.speed===0||Math.abs(q.v)===1
  const p=q.p
  const take=h.id===1&&[2,4,6].includes(p)&&!h.taken.includes(p)&&h.load<2&&quiet
  const drop=h.id===1&&h.taken.some(x=>post(x+4)===p)&&!h.deliveries.includes(p)&&quiet
  const signal=h.order?.[h.lights]===p
  const salute=q.goal||q.kind==='pass'&&q.success&&h.g.plan.move.i!==h.g.ball
  const clean=salute&&h.last!==side
  const safe=h.id!==4||!h.doors.includes(p)||Math.abs(q.speed)<2
  return {take,drop,signal,salute,clean,safe,side}
}
export function preview(h,q){
  const event=projected(h,q)
  const tags=[
    eventName(q)+' ('+q.pct+'%)',q.cross?'via '+q.touch:'',q.brake?'auto brake':'',
    !h.visited.includes(q.p)&&h.id===0?'new post':'',
    h.id===1?(event.take?'collect pie':event.drop?'serve pie':''):'',
    event.signal?'light signal':'',!event.safe?'break a door':'',
    h.id===4&&q.v===0&&h.doors.includes(q.p)&&!h.deliveries.includes(q.p)?'open door':'',
    event.clean&&h.id===3?'new voice':'',q.steam>=0?'steam → '+q.steam:''
  ]
  return tags.filter(Boolean).join(' · ')
}
export function moveWinch(c,h,q){
  const event=projected(h,q),{side}=event,g=h.g
  if(event.take){h.load++;h.taken.push(q.p)}
  if(event.drop){h.load--;h.deliveries.push(q.p)}
  if(h.id===4&&q.v===0&&h.doors.includes(q.p)&&!h.deliveries.includes(q.p))h.deliveries.push(q.p)
  if(event.signal)h.lights++
  if(event.clean){h.salutes[side]++;h.last=side}
  if(!event.safe)h.broken++
  if(!h.visited.includes(q.p))h.visited.push(q.p)
  if(q.cross)h.crossings++
  if(!q.speed)h.brakes++
  if(h.trim)h.boosts++
  if(q.success)h.streak++
  else h.streak=0
  h.best=Math.max(h.best,h.streak)
  g.ring=q.p-1;g.speed=q.direction;g.screen=q.screen
  // resolve only asks for a foul roll against a wrap.
  const dice=g.plan.cover.kind==='wrap'?[...h.roll]:[h.roll[1]]
  const text=resolve({rand:()=>dice.shift()},g,g.plan.move,g.plan.cover)
  h.path.push(q.p)
  const step=wrap(q.p-1-h.at)
  h.calls.push(step>4?step-8:step)
  h.at=q.p-1;h.velocity=q.speed;h.steam=q.steam;h.trim=0
  if(g.n<total(g)){
    refresh(g,0);refresh(g,1)
    g.ring=wrap(h.at+h.velocity)
    setOrders(c,h)
  }
  return text
}
export function playText(h){
  const g=h.g,{move,cover}=g.plan
  return [
    clubs[g.ids[0]].name+' '+g.score.join(' – ')+' '+clubs[g.ids[1]].name+' · play '+(g.n+1)+'/'+total(g)+'.',
    'Chimney at '+post(h.at)+' · speed '+velocity(h.velocity)+' · steam '+h.steam+'/6 · '+trimNames[h.trim+1]+'. '+routeText(h.track)+'.',
    clubs[g.ids[g.side]].name+' · '+nick(carrier(g).id)+' at '+post(carrier(g).pos)+'. '+label(g,move)+' against '+label(g,cover).toLowerCase()+'. Teams expect post '+post(g.ring)+'.'
  ].join('\n\n')
}
