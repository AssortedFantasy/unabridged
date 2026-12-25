// Most artificial obstructions can be defeated in more than one way or
// simply tunneled around. The edge index is undirected. Closing a sluice
// blocks the fields and the armies; a pedestrian can still step through.
import {atlas,here,tier,title,code,ages} from './atlas.mjs'
import {on} from './goods.mjs'
export const steps=[-4,1,4,-1,-16,16]
export const dirs=['North','East','South','West','Up','Down']
export const edge=(a,b)=>a<b?a+'_'+b:b+'_'+a
export const around=atlas.map((_,n)=>steps.map((d,i)=>{
  const m=n+d
  return m<0 || m>=80 || i<4 && tier(m)!==tier(n) || i%2 && i<4 && Math.floor(m/4)!==Math.floor(n/4)?-1:m
}))
export const direction=(a,b)=>dirs[steps.indexOf(b-a)]
const roads={}
for(const path of [
  // Lines. Main casualty road remains walkable from the postern.
  [0,1,2,6,5,9,13,12,8,4,0],[8,9,10],[13,14],[3,7,11,10],
  // The victory way and cavalry gate.
  [16,17,18,22,21,20,16],[20,24,28,29,25,26,22],[31,27,23,19],[30,29],
  // The road on the water.
  [44,40,36,37,33,34,38,42,41,45,44],[32,33],[34,35,39],[42,46,47,43],
  // Antler roads.
  [48,49,50,54,53,57,56,52,48],[56,60,61,62,58,57],[51,55,59,63,62],
  // The old world. There is intentionally no complete road here.
  [64,65,69,73,72,76],[66,67,71,70,74],[68,69],[75,79,78,77],
  // Stairs
  [4,20],[31,47],[24,40],[32,48],[41,57],[15,31],[63,79]
]) for(let i=1;i<path.length;i++)roads[edge(path[i-1],path[i])]='open'
for(const [kind,pairs] of Object.entries({
  hinge:[[1,5],[2,3],[6,7],[10,14],[14,15],[18,19],[22,23],[26,27],[30,31],[33,37],[35,39],[40,41],[47,63],[54,55],[69,70]],
  briar:[[5,6],[9,10],[10,11],[17,21],[37,41],[48,52],[49,53],[50,51],[52,53],[61,62],[62,78],[65,66]],
  glass:[[7,11],[15,31],[21,37],[25,29],[34,35],[36,40],[41,42],[45,46],[51,55],[58,74],[68,72],[74,78]],
  gap:[[11,15],[13,29],[19,35],[23,27],[31,47],[38,39],[42,43],[43,47],[50,66],[58,59],[67,71],[73,77]],
  seal:[[3,19],[5,21],[21,25],[27,43],[29,45],[39,55],[44,60],[48,64],[55,71],[57,73],[60,76],[66,70],[70,71],[72,73],[74,75],[77,78]],
  open:[[16,32],[37,53],[43,59],[76,77]]
})) for(const [a,b] of pairs) {
  if(!around[a].includes(b))throw Error('Bad edge '+a+' '+b)
  roads[edge(a,b)]=kind
}
export function type(f,a,b) {
  const key=edge(a,b)
  return f.breaches[key]?'open':(roads[key]|| (tier(a)===tier(b)?'stone':'shaft'))
}
export function pass(f,a,b) {
  const key=edge(a,b)
  return !f.dams[key] && (type(f,a,b)==='open'||type(f,a,b)==='gap')
}
export function hardness(a,b) {
  return (tier(a)===tier(b)?4:8)+Math.max(tier(a),tier(b))+(a+b)%3
}
export const depth=(f,a,b)=>Math.max(1,hardness(a,b)-(f.dug[edge(a,b)]||0))
export const locks={
  hinge:'Bronze gate',briar:'Root screen',glass:'Black glass',seal:'Kings’ seal',gap:'Gap',stone:'Masonry',shaft:'Solid floor',open:'Open'
}
export const hearths=[0,20,44,53,64]
export const lifts=[12,28,44,60,76]
export const sources={
  water:[6,34,43,46,58],
  fire:[2,23,52,55,60,77],
  ice:[7,35,39,58,66],
  gas:[11,22,50,69,75],
  volt:[27,32,71],
  sun:[0,9,30,42,51,64,68]
}
const reaches={water:3,fire:2,ice:2,gas:2,volt:6,sun:3}
export const label={water:'water',fire:'flame',ice:'frost',gas:'fumes',volt:'charge',sun:'daylight'}
export const keys=Object.keys(sources)
export const outlet=(f,k,n)=>f.taps[k+n]??sources[k].includes(n)
export function toggle(f,k,n,value) {
  f.taps[k+n]=value
}
export const planted=(f,n)=>f.forts[n]?.garden
export const camp=(f,n)=>hearths.includes(n)||!!f.forts[n]?.cot
export function spread(f) {
  // Flood first. Steam and ice consume fire. Current only crosses water
  // or deliberately strung copper wire. Sunlight cannot turn corners.
  const arr=atlas.map(()=>({}))
  for(const k of keys) {
    const queue=[]
    for(let n=0;n<80;n++)if(outlet(f,k,n))queue.push([n,reaches[k],-1])
    const seen={}
    for(let i=0;i<queue.length;i++) {
      const [n,r,src]=queue[i],id=k==='sun'?n+'_'+src:n
      if(seen[id]>=r)continue
      seen[id]=r
      const cell=arr[n]
      cell[k]=true
      if(!r || k==='fire'&&cell.water || k==='ice'&&cell.fire)continue
      for(const [d,m] of around[n].entries()) {
        if(m===-1)continue
        const wire=f.wires[edge(n,m)]
        if(!pass(f,n,m) && !(k==='volt' && wire))continue
        if(k==='water' && d===4 || (k==='fire'||k==='gas')&&d===5)continue
        if(k==='volt'&&!wire&&!arr[m].water)continue
        if(k==='sun'&&src!==-1 && src!==d)continue
        queue.push([m,r-1,d])
      }
    }
  }
  for(const [n,x] of arr.entries()) {
    if(x.fire&&x.water)x.steam=true
    if(x.fire&&(x.water||x.ice))x.fire=false
    if(x.ice&&x.steam)x.ice=false
    if(x.gas&&(x.water||x.fire))x.gas=false
    if(camp(f,n))x.shelter=true
  }
  return arr
}
export const stateText=x=>[x.water&&'water',x.steam&&'steam',x.fire&&'fire',x.gas&&'fumes',x.ice&&'ice',x.volt&&'live',x.sun&&'sun',x.shelter&&'refuge'].filter(Boolean).join(' · ')||'dry'
export function hazards(c,n,x) {
  if(x.shelter)return []
  const excess=(v,k)=>Math.max(0,v-c.trait(k))
  const water=x.water&&!x.ice&&!on(c,'Jacket')&&!c.wears('ctBoats')&&!c.f.forts[n]?.walk
  const list=[
    ['rushing water',water?excess(3,'sail'):0],
    ['fire',x.fire&&!on(c,'Stalk')?excess(5,'fire'):0],
    ['steam',x.steam?Math.max(0,3-c.trait('rain')-c.trait('fire')):0],
    ['frost',x.ice&&!on(c,'Jacket')?excess(3,'warmth'):0],
    ['fumes',x.gas&&!c.f.forts[n]?.filter?Math.max(0,3-Math.floor(c.rank('wild')/2)-Number(c.wears('ctMask'))*2):0],
    ['discharge',x.volt&&!on(c,'Lid')?Math.max(0,(x.water?7:4)-c.trait('focus')):0],
    ['starfall',tier(n)===4&&!x.sun&&!on(c,'Heel')?Math.max(0,4-c.trait('spirit')-Number(c.f.sky)):0]
  ]
  return list.filter(([,v])=>v>0)
}
export const damage=threats=>threats.reduce((sum,[,v])=>sum+v,0)
export const harm=(c,n)=>Math.max(0,n-Math.max(0,Math.min(5,c.trait('guard'))))
export function chart(c,field) {
  const n=here(c),f=c.f,z=tier(n)
  const map=[ages[z][0]+' · '+ages[z][1],ages[z][2]]
  const seen=i=>f.seen.includes(i)||f.survey.includes(i)||on(c,'Throat')
  for(let y=0;y<4;y++) {
    const row=[]
    for(let x=0;x<4;x++) {
      const i=z*16+4*y+x
      if(!seen(i))row.push(code(i)+' ?')
      else row.push((n===i?'→ ':'')+title(i)+(field[i].shelter?' †':'')+(f.scored.includes(i)?'':' *'))
    }
    map.push(row.join(' / '))
  }
  map.push('→ here · † refuge · * unsearched. Other levels surveyed · '+ages.map((a,k)=>f.seen.filter(m=>tier(m)===k).length+'/16').join(' · '))
  return map.join('\n\n')
}
// Logistics takes the walkable graph, never a line through walls. Dams,
// live currents and hazards can break supply lines without blocking players.
export function stops(f,a,b,dest,x,kind) {
  const k=type(f,a,b),key=edge(a,b),blocks=[]
  if(!pass(f,a,b))blocks.push(f.dams[key]?'raise sluice':'break '+locks[k].toLowerCase())
  if(!x.shelter) {
    if(x.fire)blocks.push('quench fire')
    if(x.volt)blocks.push('cut current')
    if(x.gas&&!f.forts[b]?.filter)blocks.push('filter fumes')
  }
  if(k==='gap'&&!f.bridges[key])blocks.push('build bridge')
  if(kind==='barge'&&!x.water&&b!==dest&&!f.forts[b]?.walk)blocks.push('flood or lay path')
  return blocks
}
// A shared weighted search for a source, a footpath or the fewest works to
// unblock a convoy. Importantly, the returned road is advice, never a jump.
// A predicate lets the survey stop at the least costly unsearched room.
export function plan(a,b,score) {
  const q=[a],distance={[a]:0},prev={}
  while(q.length) {
    q.sort((u,v)=>distance[v]-distance[u])
    const n=q.pop()
    if(typeof b==='function'?b(n):n===b) {
      const route=[n]
      for(let i=n;i!==a;)route.unshift(i=prev[i])
      return route
    }
    for(const m of around[n]) if(m>=0) {
      const cost=distance[n]+score(n,m)
      if(cost>=(distance[m]??Infinity))continue
      prev[m]=n
      distance[m]=cost
      if(!q.includes(m))q.push(m)
    }
  }
  return null
}
export const path=(f,a,b,field,kind)=>plan(a,b,(n,m)=>stops(f,n,m,b,field[m],kind).length?Infinity:1)
export function repair(f,a,b,field,kind) {
  const blocking=(n,m)=>stops(f,n,m,b,field[m],kind)
  const route=plan(a,b,(n,m)=>1+81*blocking(n,m).length)
  const work=[]
  for(let i=1;i<route.length;i++) {
    const n=route[i-1],m=route[i],jobs=blocking(n,m)
    if(jobs.length)work.push(code(n)+' → '+code(m)+' '+jobs.join(' and '))
  }
  return 'Suggested · '+route.map(code).join(' → ')+'. Work · '+work.join(' / ')+'.'
}
