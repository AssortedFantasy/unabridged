// Five dry gullies in succession, three lanes each. All movers choose from
// *previous* positions. Ground resolves before predation and then a transfer.
// step returns a new value, used identically for forecasts and live play.
import {soil,shore} from './land.mjs'
export const names=['Cow','Calf','Shears','Swarm','Eel']
export const initial=[3,2,3,2,2]
export const calls=['Herd','Bait','Wing','Post']
export const explains=[
  'Calf keeps level with its mother, even across two lanes.',
  'Shears stays put with a full belly. No hunt.',
  'Carry the swarm clear of rain, fire and jaws for a day. It can still feed.',
  'Give Tab a stone to stand on instead of a ride. Clears his last contact.',
]
export const fmt=x=>'WME'[x]
export const fresh=(f,age=0)=>({
  age,t:0,pos:age===1?[0,1,2,0,2]:age===2?[2,0,1,2,0]:[1,2,0,2,0],
  hp:initial.slice(),fed:0,visits:0,patched:[],after:f.after.slice(),record:[],prints:f.whole.slice(),
  tab:f.ready&&!f.home&&age===0?2:-1,held:-1,carrier:-1,cast:-1,menu:false
})
// At depth, a number of apparent fossils are negative casts of older beds.
// Finding the underside allows permanent switching before the next downpour.
export const lower=['flower','pool','ash','thorn','salt','pool','tar','flower','salt','pool','ash','flower','flower','salt','thorn']
export function field(r){
  const base=3*r.t
  return [0,1,2].map(x=>{
    const j=base+x
    const ground=r.after.includes(j)?lower[j]:soil(j)
    if(r.age===1&&ground==='pool')return 'tar'
    if(r.age===2&&ground==='salt')return 'ash'
    return ground
  })
}

export const carriers=r=>r.tab<0?[]:[0,1,2,4].filter(i=>r.hp[i]>0&&r.pos[i]===r.tab&&i!==r.held)
export const rider=r=>r.cast===3?-1:carriers(r).includes(r.carrier)?r.carrier:carriers(r)[0]??-1
const toward=(x,y)=>x+Math.sign(y-x)
const clip=(x,n)=>Math.min(n,Math.max(0,x))
export function step(r,rain){
  const next={...r,t:r.t+1,carrier:-1,cast:-1,menu:false,record:[...r.record,rain],patched:r.cast<0?r.patched:[...r.patched,r.cast]}
  const pos=next.pos=r.pos.slice(), hp=next.hp=r.hp.slice()
  const ground=field(r), events=[]
  const wet=x=>x===rain||ground[x]==='pool'
  const live=i=>hp[i]>0
  const eat=(i,n)=>{hp[i]=clip(hp[i]+n,initial[i])}
  const here=(a,b)=>live(a)&&live(b)&&pos[a]===pos[b]
  const note=(i,text)=>events.push(names[i]+' '+text)
  const risk=(i,n,text)=>{eat(i,-n);note(i,text)}
  const fly=[0,1,2].sort((x,y)=>{
    const score=u=>(ground[u]==='flower'&&!wet(u)?10:0)-(wet(u)?5:0)-Math.abs(u-r.pos[3])
    return score(y)-score(x)
  })
  if(live(0))pos[0]=toward(r.pos[0],rain)
  if(live(1))pos[1]=r.cast===0&&live(0)?pos[0]:toward(r.pos[1],live(0)?r.pos[0]:rain)
  if(live(2)&&r.cast!==1)pos[2]=toward(r.pos[2],live(1)?r.pos[1]:r.pos[4])
  if(live(3))pos[3]=fly[0]
  if(live(4))pos[4]=toward(r.pos[4],rain)
  for(const i of [0,1])if(live(i)){
    const g=ground[pos[i]]
    if(g==='tar')risk(i,2,'stuck in pitch')
    else if(g==='ash'&&!wet(pos[i]))risk(i,2,'burnt')
    else if(g==='thorn')risk(i,1,'scratched')
    else if(g==='salt'||g==='flower')eat(i,1)
  }
  if(live(3)){
    if(ground[pos[3]]==='flower'&&!wet(pos[3])){
      next.visits++; eat(3,1); note(3,'sets fruit')
    }else if(r.cast!==2&&(ground[pos[3]]==='ash'||wet(pos[3])))risk(3,1,'loses wings')
  }
  if(live(4)){
    if(!wet(pos[4]))risk(4,1,'stranded')
    else eat(4,1)
  }
  if(live(2)){
    const meal=r.cast===1?'bait':ground[pos[2]]==='thorn'?'grubs':null
    if(meal){note(2,'eats '+meal);next.fed++;eat(2,3)}
    else if(here(2,0))risk(2,1,'rebuffed')
    else{
      const victim=here(2,1)?1:here(2,3)&&r.cast!==2?3:here(2,4)?4:-1
      if(victim>=0){
        risk(victim,1,'bitten'); eat(2,3); next.fed++
      }else risk(2,1,'hungry')
    }
  }
  if(r.tab>=0){
    const i=rider(r)
    if(r.cast===3){next.held=-1;events.push('Tab waits on the post')}
    else if(i<0||!live(i)){next.tab=-1;events.push('Tab slips back into stone')}
    else{next.tab=pos[i];next.held=i;events.push('Tab rides '+names[i]+' to '+fmt(next.tab))}
  }
  for(const [i,h] of hp.entries())if(!h&&r.hp[i])note(i,'stops')
  return {next,events}
}

export const goal=r=>[
  !!(r.hp[0]&&r.hp[1]&&r.pos[0]===r.pos[1]),
  !!(r.hp[2]&&r.fed>=2),
  !!(r.hp[3]&&r.visits>=2),
  !!(r.hp[4]&&r.pos[4]===1)
]
export const stats=r=>names.map((n,i)=>n+' '+(r.hp[i]?(r.t===5?shore[r.pos[i]]:fmt(r.pos[i]))+r.hp[i]:'out')).join(' · ')
