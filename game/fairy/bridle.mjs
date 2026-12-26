import {beasts,signs} from './ring.mjs'
import {chases} from './chases.mjs'

export const colours=[
  'Rest at least four hours.',
  'Gain experience on a timed action.',
  'Lose health.',
  'Spend at least three coin.',
  'Walk a road of at least one hour.',
  'Earn at least three coin from a timed action.'
]
const gifts=[
  'Cross ordinary roads instantly. 1 dew each while armed.',
  'Change a loaf into supplies. 2 dew.',
  'Catch a mortal wound and rise at 7 health. 4 dew while armed.',
  'Copy your highest learned rank (at least 4) into another skill for 7 hours. 3 dew.',
  'Leap between rescued crossings. 2 dew.',
  'Sleep in a bubble. Recover full health in no time. 3 dew.'
]
const traits=[{speed:2},{wild:1,haul:1},{sight:2},{stealth:2},{spirit:2},{sail:2}]
const skills=['blade','craft','guile','heart','lore','wild']
const wearing=c=>c.f.begun&&c.wears('fairyBridle')
const signatures=['The Hare takes the road','The Hound waits for death']
export const limit=f=>f.law===0?10:7
const pair=f=>f.pairs.includes(f.k*6+f.l)
const gain=f=>(pair(f)?2:1)+(f.vow===3?2:0)
export const mastered=(f,l)=>beasts.every((_,k)=>f.pairs.includes(k*6+l))
const cost=f=>f.law===2?2:4
const spell=f=>f.law===4&&f.k===0?'Free instant roads while armed.':
  f.law===2&&f.k===2?'A mortal wound costs 2 dew while armed. Rise at 7 health.':
  f.law===5&&f.k===5?'Sleep in a bubble for 1 dew.':gifts[f.k]
export function bridle(){
  return {dew:0,k:0,l:0,pairs:[],lining:-1,armed:false,face:'',until:0,panel:''}
}
export const known=(f,k)=>!k||f.pairs.some(p=>Math.floor(p/6)===k)||f.laws[[-1,-1,2,3,1,5][k]]
const badge=(f,l)=>!l||f.pairs.some(p=>p%6===l)
export function bonuses(c){
  if(!wearing(c))return
  const f=c.f,t={...traits[f.k]}
  if(f.until>c.hour){
    const rank=Math.max(4,...skills.map(k=>c.baseRank(k)))
    if(f.law===3)for(const k of skills)t[k]=Math.max(t[k]||0,4-c.baseRank(k))
    t[f.face]=Math.max(t[f.face]||0,rank-c.baseRank(f.face))
  }
  return t
}
export function modify(c){
  if(!c.f.armed||!wearing(c))return
  const {k,dew}=c.f
  if(k===0&&(dew||c.f.law===4))return a=>{
    if(!a.id.startsWith('go:')||!a.hours)return
    a.hours=0
    a.hint+=(a.hint?' · ':'')+signatures[0]+(c.f.law===4?' (free).':' (1 dew).')
  }
}
export function after(c,a,prev){
  const f=c.f
  if(!f.begun)return
  if(prev.at!==c.at||!wearing(c))f.panel=''
  if(!wearing(c)||prev.gear.mount!=='fairyBridle')return
  if(f.armed&&f.k===0&&f.law!==4&&a.id.startsWith('go:')&&a.hint.includes(signatures[0]))f.dew--
  if(!c.hp&&f.armed&&f.k===2&&f.dew>=cost(f)){
    f.dew-=cost(f);c.heal(7)
    c.log('A wet nose in the palm of your hand. The Hound trots off with your death in its mouth. You wake at the scene, alive. (−'+cost(f)+' dew)')
    c.mark('hound','Had a black hound fetch their death away')
  }
  if(f.dew>=limit(f)||a.module==='fairy')return
  const ways=[
    ()=>a.id==='rest'&&a.hours>=4,
    ()=>a.hours&&skills.some(k=>c.state.xp[k]>prev.xp[k]),
    ()=>c.injury(prev)>0,
    ()=>a.cost.coin>=3,
    ()=>a.id.startsWith('go:')&&a.hours,
    ()=>a.hours&&c.count('coin')>=(prev.bag.coin||0)+3
  ]
  const extra=f.lining>=0&&ways[f.lining]()?1:0
  f.dew=Math.min(limit(f),f.dew+extra+(ways[f.l]()?gain(f):0))
}
export const summary=f=>beasts[f.k]+(f.armed?' armed':'')+' · '+signs[f.l]+' · '+f.dew+'/'+limit(f)+' dew'
export function bridleScene(c){
  if(!wearing(c)||!c.f.panel)return
  const f=c.f
  return summary(f)+'. '+spell(f)+'\n\nFor '+gain(f)+' dew · '+colours[f.l]+(f.lining>=0?' '+signs[f.lining]+' lining for 1 more · '+colours[f.lining]:'')+' Capture a pair together on a FREE rider for an extra drop. The Hunt itself never supplies badge dew.'+
    (f.until>c.hour?' Cat’s '+f.face+' lasts another '+(f.until-c.hour)+'h.':'')
}
export function spells(c,add){
  if(!wearing(c)||['inn','green','market','fairyRing'].includes(c.at))return
  const f=c.f
  function menu(id,label,p,hint=''){
    add(id,label,{hours:0,hint,group:'Foxglove bridle'},()=>{f.panel=p;c.log(label+'.')})
  }
  if(!f.panel){menu('bridle',summary(f),'home','Open the bridle. '+spell(f));return}
  function spend(id,label,n,hint,fn,cost={}){
    add(id,label+' · '+n+' dew',{hours:0,group:'Foxglove bridle',cost,disabled:f.dew<n?'Need '+n+' dew':'',hint},()=>{
      f.dew-=n;fn();f.panel=''
    })
  }
  if(f.panel==='home'){
    if(f.k===0||f.k===2){
      add('arm',(f.armed?'Stand down the ':'Arm the ')+beasts[f.k],{group:'Foxglove bridle',hours:0,hint:spell(f)+' Pauses when unequipped or short of dew.'},()=>{
        f.armed=!f.armed;f.panel=''
        c.log(f.armed?signatures[f.k/2]+'. The spell lasts until you stand down or change beasts.':'The '+beasts[f.k]+' stands down.')
      })
    }
    if(f.k===1)menu('pantry','Choose what the bread becomes','pantry')
    if(f.k===3)menu('copy','Choose a skill to borrow','copy')
    if(f.k===4)menu('leap','Look for crossings','leap')
    if(f.k===5)spend('float','Sleep under water',f.law===5?1:3,spell(f),()=>{
      c.heal(c.maxHp);c.log('An air bubble about the size of your skull rolls to the surface. You break through it, having had the best sleep of your life.')
    })
    menu('beasts','Change mounts','beasts','Free. Disarms automatic spells.')
    menu('badges','Change badges','badges','A different way to gather dew.')
    if(f.dew<limit(f))add('refill','Catch dew on the bridle',{group:'Foxglove bridle',hours:2,cost:{herb:1},hint:'Fill the bridle.'},()=>{
      f.dew=limit(f);c.log('A silver mouth on each green blade drinks its fill.')
    })
  }
  if(f.panel==='beasts')beasts.forEach((name,k)=>{
    const stats=Object.keys(traits[k]).map(key=>'+'+traits[k][key]+' '+key).join(' · ')
    add('beast'+k,name,{group:'Mounts',hours:0,hint:stats+'. '+spell({...f,k}),disabled:known(f,k)?'':'Land free with this mount.'},()=>{
      f.k=k;f.armed=false;f.panel='home';c.log('The leather twitches. A '+name.toLowerCase()+' steps out of a foxglove bell.')
    })
  })
  if(f.panel==='badges')signs.forEach((name,l)=>{
    add('badge'+l,name+' · +'+gain({...f,l})+' dew',{group:'Badges',hours:0,hint:colours[l],disabled:badge(f,l)?'':'Land free with this badge.'},()=>{
      f.l=l;f.panel='home';c.log('You pin on the '+name+'.')
    })
  })
  if(f.panel==='pantry'){
    for(const id of ['fish','cloth','ink','rope','iron','oil'])spend('loaf'+id,'Make '+c.item(id).name,2,'Spend one loaf.',()=>{
      c.give(id);c.log('The Doe bites through the crust. You pull out '+c.item(id).name.toLowerCase()+' with a faint smell of rye.')
    },{bread:1})
  }
  if(f.panel==='copy')for(const k of skills)spend('take'+k,'Borrow '+k,3,'Replaces any Cat spell. Takes your best learned rank, at least 4, before other bonuses. Requires the bridle.',()=>{
    f.face=k;f.until=c.hour+7;c.log('A talent for '+k+' settles over your skin like a fine pelt. Seven hours before it sheds.')
  })
  if(f.panel==='leap'){
    const stops=chases.slice(0,6).map(x=>x.at).filter((at,i)=>f.won[i]||f.law===1&&c.state.seen[at])
    if(stops.includes(c.at))for(const at of stops){
      if(at!==c.at)spend('leap'+at,'Leap to '+c.place(at).name,2,'An instant crossing.',()=>{
        c.move(at);c.log('The Stag clears a stretch of sky. A small rain of stars falls out of its antlers.')
      })
    }
    if(!stops.includes(c.at)||stops.length===1)add('none','No way through',{group:'Foxglove bridle',hours:0,disabled:'Launch and land at different rescued crossings. Yours · '+stops.map(id=>c.place(id).name).join(', ')},()=>{})
  }
  if(f.panel!=='home')menu('back','Back to the bridle','home')
  menu('shut','Put away the reins','','Keeps current spells.')
}
