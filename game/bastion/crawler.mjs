// The procession car. Centre + facing defines an oriented, rigid line
// of three wards. Fire projects from each ward, even across the other two.
import {wards,works} from './wall.mjs'
export const at=p=>'ABCDE'[p%5]+(1+Math.floor(p/5))
const col=p=>p%5,row=p=>Math.floor(p/5)
export const dist=(p,q)=>Math.abs(col(p)-col(q))+Math.abs(row(p)-row(q))
const dirs=[-5,1,5,-1]
export const faces=['north','east','south','west']
export const names=['Prison','Boathouse','College','Furnace','Mirror','Lantern','Anchor','Azure','Crown']
export const weapons={
  bow:'2 to the first fort straight ahead.',
  sling:'1 to all forts exactly 2 or 3 steps away. Count sideways, never diagonally.',
  pot:'4 to every fort one step away.',
  mill:'3 to the first fort on each side. Looks left and right of the car.',
  kite:'1 to every fort on the same row or column.',
  choir:'Heal 1 on every live ward. From a lake, heal 2 instead.',
}
export const battles=[
  [[0,6,0],[4,6,1]],
  [[1,7,2],[3,7,3],[10,5,4],[14,5,5]],
  [[5,8,6],[9,8,7],[2,12,8]]
]
export function make(f){
  return {pos:22,face:0,left:2,turn:1,life:[6,6,6],sworn:0,braced:-1,
    hold:[false,false,false],used:[],passenger:false,
    forts:battles[f.chapter].map(([p,h,id])=>({p,h,id,aim:[]}))}
}
const live=b=>b.forts.filter(t=>t.h>0)
export function cells(b){
  const right=dirs[(b.face+1)%4]
  return [b.pos-right,b.pos,b.pos+right]
}
export function move(b,d){
  const leap=d<4?dirs[d]:0
  if(leap&&dist(b.pos,b.pos+leap)!==1)return null
  const m={pos:b.pos+leap,face:(b.face+(d<4?0:d===4?3:1))%4}
  const land=cells(m)
  if(land.some(p=>p<0||p>=25||dist(m.pos,p)>1||live(b).some(t=>t.p===p)))return null
  return m
}
const squares=Array.from({length:25},(_,i)=>i)
// Telegraph on the old position. Orders move the car, never the marks.
export function target(b){
  const old=cells(b)
  for(const t of live(b)){
    const ring=(b.turn+t.id)%3
    const spot=old[ring]
    const beat=(b.turn+t.id)%2
    const shape=[
      p=>beat?row(p)===row(spot):col(p)===col(spot),
      p=>dist(p,spot)<=1,
      p=>row(p)===row(spot)||col(p)===col(spot),
      p=>dist(p,spot)===0||dist(p,spot)===2,
      p=>beat?col(p)===0||col(p)===1:row(p)===3,
      p=>beat?row(p)===1:col(p)===3||col(p)===4,
      p=>col(p)===col(spot)||col(p)===(col(spot)+2)%5,
      p=>row(p)===row(spot)||row(p)===(row(spot)+2)%5,
      p=>dist(p,spot)<=1||dist(p,spot)===4,
    ][t.id]
    t.aim=squares.filter(shape)
  }
}
export function shield(b,t){
  return t.id===8&&live(b).length>1
}
const power=t=>t.id===8?3:t.id<2?2:1
export function fireAt(b,p){
  return live(b).reduce((n,t)=>n+(t.aim.includes(p)?power(t):0),0)
}
function line(b,p,d){
  const from=p
  while(true){
    const next=p+dirs[(d+4)%4]
    if(next<0||next>=25||dist(next,p)!==1)break
    p=next
    const fort=live(b).find(t=>t.p===p)
    if(fort&&p!==from)return [fort]
  }
  return []
}
function salvo(b,p,k){
  switch(k){
    case 'bow':return [2,line(b,p,b.face)]
    case 'mill':return [3,[...line(b,p,b.face+1),...line(b,p,b.face-1)]]
    case 'pot':return [4,live(b).filter(t=>dist(p,t.p)===1)]
    case 'sling':return [1,live(b).filter(t=>[2,3].includes(dist(p,t.p)))]
    case 'kite':return [1,live(b).filter(t=>row(p)===row(t.p)||col(p)===col(t.p))]
  }
}
export function resolveCar(f){
  const b=JSON.parse(JSON.stringify(f.car))
  const here=cells(b)
  const shots=b.forts.map(()=>0)
  for(const [i,p] of here.entries()){
    if(!b.life[i]||b.hold[i])continue
    const k=f.rig[i],steam=Number(f.lakes.includes(p)&&p!==b.drain)
    if(k==='choir'){
      b.life=b.life.map(v=>v?Math.min(6,v+1+steam):0)
      continue
    }
    const [n,victims]=salvo(b,p,k)
    for(const t of victims)if(!shield(b,t))shots[b.forts.indexOf(t)]+=n+steam
  }
  b.forts.forEach((t,i)=>{t.h=Math.max(0,t.h-shots[i])})
  for(const [i,p] of here.entries()){
    const heat=Number(f.lakes.includes(p)&&p!==b.drain)
    b.life[i]=Math.max(0,b.life[i]-Math.max(0,fireAt(b,p)+heat-(i===b.braced?3:0)))
  }
  if(f.chapter===1&&b.pos===7)b.passenger=true
  return b
}
function map(f){
  const b=f.car,here=cells(b)
  const labels=squares.map(p=>{
    const i=here.indexOf(p)
    const t=live(b).find(x=>x.p===p)
    const mark=i>=0?['O','M','W'][i]:t?'⚑':f.chapter===1&&p===(b.passenger?22:7)?'★':''
    const shot=fireAt(b,p)
    return at(p)+(mark||'·')+(f.lakes.includes(p)&&p!==b.drain?'~':'')+(shot||'')
  })
  return Array.from({length:5},(_,i)=>labels.slice(i*5,i*5+5).join('   ')).join('\n')
}
export function status(f){
  const b=f.car,next=resolveCar(f)
  const transition=(a,z)=>a+(a!==z?' → '+z:'')
  const car=cells(b).map((p,i)=>at(p)+' '+wards[i]+' '+transition(b.life[i],next.life[i])+' • '+
    (!b.life[i]?'wreck':works[f.rig[i]][0]+(b.hold[i]?' silent':'')+(i===b.braced?' braced':'')))
  const enemies=b.forts.map((t,i)=>t.h?at(t.p)+' '+names[t.id]+' '+transition(t.h,next.forts[i].h)+(shield(b,t)?' shielded':''):'').filter(Boolean)
  return 'Round '+b.turn+' • facing '+faces[b.face]+' • '+b.left+' moves. '+[
    'Take both forts.',
    b.passenger?'Return the centre to C5 and fire.':'Bring the centre to C2 and fire to board your passenger.',
    'Take Anchor and Azure to unshield the Crown, then take it.'
  ][f.chapter]+'\n\n'+map(f)+'\nO M W • Ovens, Minster, Mews. ⚑ forts. Numbers are incoming fire. ~ lake adds 1 to your weapon and costs 1 hull.\n\n'+
    car.join('\n')+'\n'+(enemies.join(' · ')||'All guns down.')+'\nArrows show hull after firing now. A fallen fort cannot shoot back.'
}
export function course(b,m){
  return faces[m.face]+' • '+cells(m).map((p,i)=>wards[i]+' '+at(p)+(fireAt(b,p)?' under '+fireAt(b,p):'')).join(' · ')
}
