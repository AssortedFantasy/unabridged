// The night watch takes a small snapshot of the real galleries when the clock starts.
// A creature is 9 × disposition + room index. A hypothesis is an ordered list
// with no repeated disposition. Collapse convergent tracks after each observation.
import {code} from './common.mjs'
import {finds} from './catalogue.mjs'
import {links} from './floor.mjs'
export const cells=[0,1,2,3,4,5,6,7,8]
export const breeds=['Pup','Hare','Tide']
export const kind=n=>Math.floor(n/9), room=n=>n%9
export const tag=n=>breeds[kind(n)]+' '+code(room(n))
export const describe=group=>group.map(tag).join(' + ')
export const stepDir=(k,t)=>k===1||k===2&&t%2?-1:1
const dist=(i,j)=>Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)
export function layout(f,plain=false){
  const doors=cells.map(i=>links(f,i,plain))
  const lure=cells.map(i=>plain?0:f.rooms[i].objects.reduce((n,o)=>n+(!o.copy&&finds[o.id]?2:1),0))
  const lamps=plain?[]:cells.filter(i=>f.rooms[i].fit==='glass')
  return {doors,lure,lamps,plain}
}
export function tracks(kinds){
  const list=[]
  for(const group of kinds){
    if(group.length===1)for(const i of cells)list.push([group[0]*9+i])
    else if(group.length===3){
      for(const i of cells)for(const j of cells)if(i!==j)for(const k of cells)if(k!==i&&k!==j)list.push([i,9+j,18+k])
    }
    else for(const i of cells)for(const j of cells)if(i!==j)list.push([group[0]*9+i,group[1]*9+j])
  }
  return list
}
function walk(w,n,to){
  const i=room(n),k=kind(n)
  if(w.trick==='still'||w.trick==='stay'+k)return n
  const sign=stepDir(k,w.t)*(w.trick==='reverse'?-1:1)
  const score=j=>sign*dist(j,to)
  let best=i
  for(const j of w.doors[i]){
    if(score(j)<score(best)||score(j)===score(best)&&(w.lure[j]>w.lure[best]||w.lure[j]===w.lure[best]&&j<best))best=j
  }
  return 9*k+best
}
export function movePack(w,pack,to){return pack.map(n=>walk(w,n,to))}
function sound(w,x,to,next){
  if(to===-1)return x.map(n=>breeds[kind(n)]).join(' + ')
  const distances=x.map(n=>dist(room(n),to))
  const ring=w.struck&&!w.clear?'sum '+distances.reduce((a,b)=>a+b,0):distances.sort().join(' & ')
  const light=next.filter(n=>w.lamps.includes(room(n)))
  return ring+(light.length?' · Lit '+describe(light):'')
}
export function outcomes(w,to){
  const answers=new Map()
  for(const x of w.pool){
    const y=to===-1?x:movePack(w,x,to)
    const label=sound(w,x,to,y)
    if(!answers.has(label))answers.set(label,new Map())
    answers.get(label).set(y.join(','),y)
  }
  return answers
}
export function knock(w,to){
  const next=to===-1?w.live:movePack(w,w.live,to)
  const label=sound(w,w.live,to,next)
  const cases=outcomes(w,to).get(label)
  w.pool=Array.from(cases.values())
  w.live=next
  w.left--
  if(to!==-1){
    if(w.struck){w.struck.push(to);if(w.clear)w.broken=true;w.clear=false}
    w.t++
    if(w.trick){w.spent.push(w.trick);w.trick=''}
  }
  return label
}
export function possible(w){
  if(w.pool.length===1)return describe(w.live)
  return breeds.map((name,k)=>{
    const pcs=cells.filter(i=>w.pool.some(x=>x.includes(k*9+i)))
    return pcs.length?name+' '+pcs.map(code).join(''):''
  }).filter(Boolean).join(' · ')
}
// Intermediate stops are stamped on arrival. Last stops must coincide in time.
export function delivery(w,to){
  const live=movePack(w,w.live,to)
  const route=w.route.map((s,index)=>s.length>1&&code(room(live[index]))===s[0]?s.slice(1):s)
  const win=route.every((s,index)=>code(room(live[index]))===s)
  return {live,route,win,t:w.t+1}
}
