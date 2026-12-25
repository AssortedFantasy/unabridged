// Positions 0..8 are the nine actual rooms. 9..12 run clockwise outside.
// An edge is both a route and a physical opening. Even the beasts have to
// deal with what is in it. Every state here belongs to this one incident.
import {sites,tile,active,hasAny,tags,staffed,adj,rooms} from '../deeds/base.mjs'
import {people,staff} from '../deeds/people.mjs'
import {weather} from '../weather/climate.mjs'
import {connections} from '../deeds/routes.mjs'

export const arena='siegeNight'
export const outside=[9,10,11,12]
export const compass=['N','E','S','W']
export const label=i=>i<9?tile(i):compass[i-9]
export const name=(g,i)=>label(i)+' '+g.map[i].name
export const zero={hours:0}
export const clamp=(n,a,b)=>Math.min(b,Math.max(n,a))
export const seq=(n,fn)=>Array.from({length:n},(_,k)=>fn(k))
export const either=(e,i)=>e.a===i?e.b:e.a
export const here=(g,i)=>g.doors.filter(e=>e.a===i||e.b===i)
export const door=(g,i,j)=>g.doors.find(e=>e.a===i&&e.b===j||e.a===j&&e.b===i)
export const gap=(g,i,j)=>!door(g,i,j)?.hp
export const residents=(g,i)=>g.folk.filter(x=>x.at===i&&!x.dead&&!x.out)
export const alive=g=>g.folk.filter(x=>!x.dead&&!x.out)
export const teeth=(g,i)=>g.pack.filter(x=>x.at===i)
// Anyone can pass a staggered beast. Exploiting the shorter opening after
// a bite takes someone at the gate to lead the household through.
export const gateBlocked=g=>teeth(g,g.escape).some(b=>!b.stun&&!(b.wait&&g.at===g.escape&&!g.escaped&&g.life>0))
export const wild=g=>g.pack.filter(x=>x.at>=0)
export const inner=i=>i>=0 && i<9
export const step=(g,i)=>here(g,i).map(e=>either(e,i))
export const presence=(g,i)=>i===g.at||residents(g,i).length
export const entry=(g,i)=>here(g,i).find(e=>e.front)
export const timer=n=>Math.floor(n/10)+':'+String(6*(n%10)).padStart(2,'0')
export const held=(c,k)=>!!c.state.bag[k]
export const say=(g,line)=>{g.events.push(line);if(g.events.length>12)g.events.shift()}
export const noise=(g,i,n)=>{g.map[i].noise=Math.max(g.map[i].noise,n)}
export const estate=c=>c.state.flags.deeds
export const building=c=>estate(c)?.houses[estate(c).at]
export const activeJob=c=>c.at===arena && !!c.f.game
export const titleOf=i=>i<0?'owner':i>=12?staff[i-12][0]:people[i][0]
export const traits=g=>g.skills

// A path includes its first move and the total effort to the destination.
// Cost is supplied by each traveller. One may pass a door that costs another
// traveller several turns, or cross a room the other cannot enter.
export function routes(g,start,cost) {
  const seen=[],path={[start]:{weight:0,via:start}}
  const queue=[start]
  while(queue.length) {
    const i=queue.shift()
    if(seen[i]) continue
    seen[i]=true
    for(const e of here(g,i)) {
      const j=either(e,i)
      if(seen[j]) continue
      const score=path[i].weight+cost(e,j,i)
      if(!Number.isFinite(score)||path[j]?.weight<=score) continue
      path[j]={weight:score,via:i===start?j:path[i].via}
      queue.push(j)
    }
    queue.sort((x,y)=>path[x].weight-path[y].weight || x-y)
  }
  return path
}
export const audible=(g,i)=>i===g.at||step(g,g.at).includes(i)||g.skills.sight>=3||g.map[i].noise>=4||g.map[i].fire>=2||residents(g,i).some(p=>p.hp>0)
export const bearing=(g,i)=>i<9?label(i):['north','east','south','west'][i-9]
export const frontiers=[
  ['north ditch','brick yard','the lane','apple shed'],
  ['coal beach','cart track','the towpath','net racks'],
  ['back stairs','rail yard','the tram stop','horse yard'],
  ['snow bank','the cut','cart road','lower steps'],
  ['the pans','water steps','the colonnade','a stone yard']
]
const risks=['wind','water','noise','cold','dry']

function place(i,name,kind,grade,props={}) {
  return {i,name,kind,grade,noise:0,fire:0,smoke:0,air:0,water:0,light:0,spare:0,chairs:0,
    rag:0,aid:0,hide:0,hot:0,scent:0,shards:0,damage:0,marked:0,snare:0,block:0,...props}
}
function addRoom(c,g,h,i,r) {
  const k=r.kind
  const furnishing=t=>r.things.some(id=>hasAny(c,id,t))
  const ok=active(r)
  const grade=ok?Math.max(1,r.grade-Math.floor(r.wear/2)):0
  const m=place(i,r.nickname||rooms[k][0].toLowerCase(),k,grade)
  m.weak=!ok
  m.fuel=(hasAny(c,r.material,'wood cloth fiber reed textile')?3:1)+r.things.length
  m.rag=Number(k==='bed')+Number(furnishing('cloth wool bedding curtain textile rug'))
  m.chairs=Number(['common','class','shop','stove','hall'].includes(k))+Number(furnishing('furnishing tool art'))
  m.hide=Number(['stable','shop','plot'].includes(k))+Number(furnishing('curtain bedding tapestry cloth'))
  m.spare=Number(k==='bench'&&ok)*2+Number(furnishing('tool metal'))
  m.aid=Number(furnishing('medicine'))+Number(k==='sick'&&ok)*3
  m.water=Number(ok)*(k==='cistern'?8:k==='bath'?3:k==='stove'?1:0)
  m.hot=Number(k==='stove'&&ok)
  m.light=Number(m.hot||furnishing('lamp candle'))
  m.loot=Number(furnishing('glass ceramic'))+Number(k==='shop')
  m.soft=Number(furnishing('rug tapestry'))
  m.bell=Number(k==='class'||k==='stove'||furnishing('metal'))
  m.clean=Number(ok && k==='sick')
  g.map[i]=m
}

function join(g,a,b,kind,hp,locked=false) {
  g.doors.push({a,b,kind,hp,max:hp,front:b>=9||a>=9,bolted:locked,braced:false,trap:0,seal:0,busted:false})
}
function openings(i) {
  const sides=[]
  if(i<3) sides.push(9)
  if(i%3===2) sides.push(10)
  if(i>=6) sides.push(11)
  if(i%3===0) sides.push(12)
  return sides
}
function layout(c,g,h) {
  const risk=risks.indexOf(sites[h.at][3])
  outside.forEach(i=>{
    const m=place(i,frontiers[risk][i-9],'outside',0)
    if(i===9&&risk===1) m.water=9
    if(i===12&&risk===0) m.hide=1
    g.map[i]=m
  })
  const cut=c.rand(4)
  for(let k=0;k<4;k++) {
    if(k===cut) continue
    join(g,outside[k],outside[(k+1)%4],'path',0)
  }
  const edge=[]
  h.plan.forEach((r,i)=>{
    if(!r) return
    addRoom(c,g,h,i,r)
    const m=g.map[i]
    for(const j of adj(i)) if(j<i&&g.map[j]) {
      join(g,i,j,'door',0)
    }
    for(const side of openings(i)) edge.push([i,side])
  })
  // There is always a second approach. At the little house this is the
  // back window, even when the bedroom stands in the middle of the plot.
  const breach=c.pick(edge.filter(([i])=>i!==7).length?edge.filter(([i])=>i!==7):[[4,9]])
  if(!g.map[breach[0]]) breach[0]=7
  if(!edge.some(([i,d])=>i===breach[0]&&d===breach[1])) edge.push(breach)
  for(const [i,side] of edge) {
    const m=g.map[i],hall=i===7
    const leak=breach[0]===i&&breach[1]===side
    if(!leak&&!hall&&c.rand(4)===0) continue
    const hp=m.kind==='plot'||m.weak?0:hall?4+m.grade:leak?m.grade:1+m.grade+c.rand(2)
    join(g,i,side,hall?'gate':m.kind==='plot'?'gap':'window',hp)
  }
  let refuge
  for(const v of connections(h)) {
    if(!g.map[v.a]||!g.map[v.b]) continue
    let e=door(g,v.a,v.b)
    if(v.type==='panel'&&e) Object.assign(e,{kind:'partition',hp:5,max:5,seal:1})
    if(v.type==='arch'&&!e) join(g,v.a,v.b,'gallery',0)
    if(v.type==='landing') {
      if(!e) {
        join(g,v.a,v.b,'landing',3)
        e=door(g,v.a,v.b)
      }
      e.kind='landing'
      e.trap=2
      if(v.refuge) refuge=v.b
    }
    if(v.type==='shutter'&&e) {e.hp+=6;e.max+=6}
    if(v.type==='conduit') {
      const a=g.map[v.a],b=g.map[v.b]
      if(a.water||b.water) {
        a.water=Math.max(2,a.water); b.water=Math.max(2,b.water)
      }
    }
  }
  const available=outside.filter(i=>here(g,i).some(e=>inner(e.a)||inner(e.b)))
  g.escape=refuge??c.pick(available)
  g.cut=[outside[cut],outside[(cut+1)%4]]
  g.at=g.map[4]?4:7
  if(g.map[g.at].kind!=='bed') g.at=g.map.find(m=>m?.kind==='bed')?.i??7
  g.exitName=c.pick(['stone bakehouse','iron stair','carrier’s van','smithy','lamp room'])
  g.lane=available
}
export const crewJobs=[
 'joiner','porter','mender','mender','runner','teacher','runner','smith','gardener','nurse','caller','joiner',
 'joiner','smith','mender','cook','teacher','nurse','caller','fighter'
]
const skills={
  joiner:'Mends a neighbouring damaged barrier while holding.',
  porter:'Can carry another adult to safety.',
  mender:'Stops bleeding nearby, even when out of dressings.',
  runner:'Takes two clear steps when making for shelter.',
  teacher:'Leads a frightened neighbour by the hand.',
  smith:'Stuns a beast on contact while holding.',
  gardener:'Detects the first body through a door and calls it out.',
  nurse:'Treats one wound in the same room each beat.',
  caller:'Calls for help on reaching cover, cutting a minute off the wait.',
  cook:'Can put out a fire in the same room once.',
  fighter:'Strikes back when cornered.'
}
export const jobHint=k=>skills[k]
function resident(g,id,at,trust,base,display) {
  const job=id===-1?'caller':crewJobs[id]
  const name=display||titleOf(id)
  const hp=Math.max(2,base+Number(['porter','fighter','smith'].includes(job)))
  g.folk.push({id,name,job,hp,max:hp,at,trust,order:trust>=1?'hold':'hide',dead:false,out:false,
    bleed:0,down:0,scared:0,cooling:0,done:false,hidden:false,shield:0})
}
function inside(c,h,g) {
  const f=estate(c)
  for(const p of h.staff) {
    if(!staffed(h,p)) continue
    const prefs=['hall','bench','bed','stove','class','sick','shop','hall']
    const i=g.map.find(n=>n?.kind===prefs[p])?.i??7
    resident(g,12+p,i,1+Number(f.staffXP[p]>=4),4)
  }
  h.plan.forEach((r,i)=>{
    if(!r?.lease) return
    const l=r.lease
    resident(g,l.who,i,clamp(f.opinion[l.who]-l.anger+Number(l.work),-2,4),4-l.hurt)
  })
  if(!g.folk.length) resident(g,-1,7,0,3,c.pick(['Kit the carter','Henny from next door','The milkman','Old Bess','The cooper']))
}
export const breeds=[
  {name:'gaunt',hp:4,bite:2,force:1,desc:'Follows sound. Hears a jar better than a heartbeat.'},
  {name:'ram',hp:7,bite:3,force:3,desc:'Head down. Breaks through in heavy blows. Pauses between.'},
  {name:'slink',hp:3,bite:2,force:1,desc:'Runs twice in the open. Shies from light.'},
  {name:'finder',hp:5,bite:2,force:1,desc:'Follows the wounded. Hiding won’t save someone bleeding.'},
  {name:'coalback',hp:5,bite:2,force:2,desc:'Sheds embers under a roof. Fire does not slow it.'},
  {name:'dam',hp:8,bite:3,force:2,desc:'Old and slow. Calls strays when it tastes blood.'}
]
export function spawn(g,type,at,due) {
  const b=breeds[type],id=g.pack.length
  g.pack.push({id,type,name:b.name+' '+(id+1),hp:b.hp,at:-1,from:at,due,stun:0,
    blood:0,wait:0,called:0,seen:false,last:at,spent:0})
}
function approach(c,g,h) {
  const m=g.map.filter(r=>r&&inner(r.i))
  const number=3+c.rand(3)+Number(m.length>=6)+Number(g.folk.length>=4)
  const start=c.pick(g.lane)
  const rarity=c.rand(6)
  for(let k=0;k<number;k++) {
    const type=k===0?c.pick([0,0,2,3]):k===1?rarity:c.rand(breeds.length)
    const side=k===0?start:k===1&&g.lane.length>1?c.pick(g.lane.filter(n=>n!==start)):c.pick(outside)
    const when=k===0?1:k===1?4+c.rand(3):6+2*k+c.rand(7)
    spawn(g,type,side,when)
  }
  g.pack[0].seen=true
  if(g.skills.sight>=2||g.skills.wild>=3) g.pack[1].seen=true
}
const outsideSkill={
  smith:['fire:smith','Worked a smithy. Brace without spare wood once.'],
  pilot:['sail:pilot','Reads the wind. Smoke warning.'],
  guard:['lists:guard','Trained the watch. They come sooner.'],
  champion:['lists:champion','Won the cup. Extra force in close quarters.'],
  hunter:['hunt:first','Knows the signs. Recognises the entire pack.'],
  student:['words:graduate','Knows a word that carries through a wall.'],
  pack:['pack:kin','Understands the hunt. One convincing false call.'],
  thief:['heist:returned0','Knows how to pass a latch quietly.'],
  nurse:['deeds:ward','Kept an infirmary. Extra dressing.'],
  lifter:['mask:express','Paced the service lift. No penalty for carrying a neighbour.'],
  river:['lists:boats','Has carried people out of worse.'],
  ally:['inn:safe','A local crew knows the alarm.'],
  tinker:['deeds:builder','Builder. Better makeshift barriers.'],
  rope:['crag:first','Knows how to haul a person through a window.'],
  stage:['stage:company','Can throw a voice.'],
  fighter:['host:peace','Served at the king’s muster. Extra strength and reach.'],
  sentry:['host:ward','The winter guard will defend one opening. Post them from inside a room.'],
  signs:['host:recall','Nel taught the household to pass orders in silence.'],
  guild:['guild:chair1','The company can find your door.']
}
export const trades=c=>Object.keys(outsideSkill).filter(k=>c.done(outsideSkill[k][0]))
export const backgrounds=c=>trades(c).map(k=>outsideSkill[k][1])
export function make(c,h) {
  const climate=weather(c,h.at)
  const g={home:h.at,map:Array(13).fill(null),doors:[],folk:[],pack:[],at:7,turn:0,
    weather:climate.kind,wet:climate.wet,wind:climate.wind,direction:climate.direction,
    skills:{},past:trades(c),events:[],last:[],focus:0,menu:'',page:0,mode:'',
    carried:null,wounds:0,bleed:0,hidden:false,shock:0,breath:5,brace:0,guard:0,spotted:0,
    echo:false,patch:false,blade:false,alarm:false,first:false,retreat:false,doorstep:0,
    stock:Math.min(4,h.stock),food:Math.min(4,h.food),repairs:Math.min(3,h.maint),kit:Math.min(3,h.medicine),used:{food:0,stock:0,medicine:0,maint:0},
    done:false,stopped:0,escaped:false,fled:false,saved:0,panic:0,notes:[],rescue:0}
  for(const k of ['blade','craft','heart','guile','lore','wild']) g.skills[k]=c.rank(k)
  for(const k of ['might','guard','vigor','speed','focus','sight','fire','stealth','spirit','haul','speech','warmth','rain']) g.skills[k]=c.trait(k)
  g.life=Math.min(20,Math.max(5,Math.ceil(c.hp/2)))+Number(g.past.includes('fighter'))
  g.max=g.life
  g.lung=5+Math.min(3,Math.floor(g.skills.wild/3)+Number(g.skills.speed>0))
  g.breath=g.lung
  if(g.past.includes('nurse')) g.kit++
  g.dressing=g.past.includes('nurse')
  layout(c,g,h);inside(c,h,g);approach(c,g,h)
  const local=estate(c).rep
  g.neighbours=clamp(Math.floor(local/3)+Number(h.projects.includes('road'))+Number(h.strife<2),-3,5)
  g.limit=38+c.rand(12)+Number(climate.storm)*4-g.neighbours-Number(g.past.includes('guard'))*4
  g.shouts=0
  return g
}
