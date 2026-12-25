// The back of the plan is for alterations. Rows record actual endpoints,
// not a global house upgrade. Older houses have only their original doors.
import {adj,current,tile,active,mark,link,nav,free} from './base.mjs'
export const sides=['north','east','south','west']
export const connections=h=>h.lines||[]
export const linked=(h,a,b)=>connections(h).find(v=>v.a===a&&v.b===b||v.a===b&&v.b===a)
export const endpoint=i=>i<9?tile(i):sides[i-9]
export const description=v=>endpoint(v.a)+'–'+endpoint(v.b)+' '+blueprints[v.type][0]
const blueprints={
  panel:['padded partition',{cloth:1,wood:1},
    'Block noise and heat across a shared wall. A substantial door holds back smoke and beasts, but needs opening.'],
  arch:['covered gallery',{wood:2,rope:1},
    'Connect distant rooms. Share services, heat, noise and access as though they adjoined. The gallery is open.'],
  conduit:['service pipe',{iron:1},
    'Carry water, goods and heat but no footsteps. No new passage. Connects a workshop to a shop, a kitchen to a bed or a cistern to a bath.'],
  landing:['outside landing',{wood:1,rope:1},
    'A bed gets daylight. A shop or stable gets street access. Opens a latched exit to this side, with a rope line ready. One landing can designate your refuge.'],
  shutter:['iron shutters',{iron:1,wood:1},
    'Choose a side of the building. Stronger shutters resist storms and the first attack. No new entrance.']
}
export function service(h,i,kind) {
  const physical=['stable','bench'].includes(kind)
  return h.plan.some((r,j)=>{
    if(j===i||!active(r)||r.kind!==kind) return false
    const line=linked(h,i,j)
    if(!line)return adj(i).includes(j)
    return line.type==='arch'||(line.type==='conduit'&&!physical)
  })
}
export const landing=(h,i)=>connections(h).some(v=>v.a===i&&v.type==='landing')
export const protectedSide=(h,i)=>connections(h).some(v=>v.a===i&&v.type==='shutter')
export function reachable(h,removed,deletedLine) {
  const seen=new Set([7]),todo=[7]
  for(const i of todo) {
    const linked=connections(h).filter(v=>v!==deletedLine&&v.type==='arch'&&(v.a===i||v.b===i))
    const access=adj(i).concat(linked.map(v=>v.a===i?v.b:v.a))
    for(const n of access) if(n!==removed&&h.plan[n]&&!seen.has(n)) {
      seen.add(n);todo.push(n)
    }
  }
  return h.plan.every((r,k)=>!r||k===removed||seen.has(k))
}
export function clearLines(h,i) {
  h.lines=connections(h).filter(v=>v.a!==i&&v.b!==i)
}
function available(i,j) {
  if(j>=9) return ['landing','shutter']
  return adj(i).includes(j)?['panel','conduit']:['arch','conduit']
}
export function routeScene(c) {
  const f=c.f,h=current(c),i=f.room
  return 'Alterations from '+tile(i)+' · '+(h.plan[i].nickname||'unnamed')+'\n'+
    (connections(h).map(v=>description(v)+(v.refuge?' · refuge':'')).join('\n')||'Original plan. All adjoining rooms share a doorway.')+
    '\nChoose a second room or the outside. Each pair of endpoints takes one alteration. Walls retain alterations on replacement. Demolition removes them.'
}
export function routes(c,add) {
  const f=c.f,h=current(c),i=f.room
  if(f.menu==='routes') {
    const original=h.plan[i].nickname||''
    add('rename','Name this room',{...free,group:'Household',input:{initial:original,limit:28},hint:'Leave blank to remove the name.'},text=>{
      const name=text.replace(/\s+/g,' ').trim()
      h.plan[i].nickname=name
      c.log(name?'You write “'+name+'” on the plan.':'You rub out the old name.')
    })
    for(let j=0;j<13;j++) {
      if(j===i||j<9&&!h.plan[j]) continue
      const line=linked(h,i,j)
      link(c,add,'connect'+j,'To '+endpoint(j)+(line?' · '+blueprints[line.type][0]:''),'connection',
        available(i,j).map(k=>blueprints[k][0]).join(' or '),j<9?'Across the house':'Outside',{other:j})
    }
    return
  }
  const j=f.other,line=linked(h,i,j)
  const isolated=line?.type==='arch'&&!reachable(h,-1,line)?'The only way into a room. Build another route first.':''
  if(line?.type==='landing'&&!line.refuge) add('refuge','Agree on a meeting place',{group:'Escape route',hint:'Neighbours will hold a refuge on the '+endpoint(j)+' side in a siege. Replaces any earlier arrangement.'},()=>{
    for(const r of h.lines) r.refuge=false
    line.refuge=true
    c.log('You walk them round and point out the place twice. They make you say the directions back to them.')
  })
  if(line) add('undo','Remove the '+blueprints[line.type][0],{group:'Alterations',disabled:isolated,hint:'No materials recovered. Restore the original arrangement.',hours:2},()=>{
    h.lines.splice(h.lines.indexOf(line),1)
    c.log('The work leaves a mark where the plaster has dried round it.');nav(f,'routes')
  })
  for(const type of available(i,j)) {
    if(line?.type===type) continue
    const [name,cost,hint]=blueprints[type]
    const badSide=type==='shutter'&&!(j===9&&i<3||j===10&&i%3===2||j===11&&i>=6||j===12&&i%3===0)
    const stop=badSide?'Choose an outside wall touching that room':
      h.miss>=2||h.landlord?.arrears>=6?'Settle the charge first':''
    add(type,'Fit '+name,{group:'Alterations',cost,hours:Math.max(2,6-c.rank('craft')),hint:hint+(line?' Replaces existing work.':''),disabled:isolated||stop},()=>{
      if(line) h.lines.splice(h.lines.indexOf(line),1)
      h.lines??=[]
      const v={type,a:i,b:j}
      h.lines.push(v)
      c.log('The builder sets the last nail with a single tap. '+description(v)+'.')
      if(new Set(h.lines.map(r=>r.type)).size>=3) mark(c,'adapt','Altered a house to suit the way people live in it')
      c.xp('craft',1);nav(f,type==='landing'?'connection':'routes')
    })
  }
}
