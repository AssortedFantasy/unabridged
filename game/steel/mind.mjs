import {beasts,remains,flies} from './beasts.mjs'

// An intent is chosen once at the end of a beat and displayed before the
// player commits. Range is checked after both the blow and enemy footwork.
const make=(name,cost,move,reach,force,rules={})=>({name,cost,move,reach,force,...rules})
export const arts={
  walk:make('Advance',0,2,0,0,{recover:2}),
  breathe:make('Catch breath',0,0,0,0,{recover:5}),
  rush:make('Charge',3,3,1,1,{push:1}),
  snap:make('Snap',1,1,1,0),
  bite:make('Bite',2,1,1,0,{bleed:2}),
  slash:make('Slash',1,1,2,0),
  rake:make('Rake',2,1,1,1,{bleed:2}),
  worry:make('Hamstring',2,1,1,-1,{pin:2,bleed:2}),
  crush:make('Overhead blow',3,0,1,4,{guardBreak:3}),
  march:make('Shield march',1,2,1,-2,{block:3}),
  pole:make('Low thrust',2,1,3,0,{pin:1}),
  parry:make('Riposte',1,0,0,0,{block:4,parry:true}),
  shell:make('Shut tight',0,0,0,0,{block:7,recover:3,clean:1}),
  ram:make('Butt',2,2,1,0,{push:2}),
  lance:make('Couch lance',3,3,2,1,{guardBreak:2}),
  lash:make('Long sweep',2,0,3,0,{push:1}),
  hook:make('Drag back',2,0,4,-1,{pull:3}),
  retreat:make('Withdraw',0,-3,0,0,{recover:3,block:1}),
  flight:make('Soar',0,-3,0,0,{air:true,recover:4,block:2}),
  dive:make('Dive',3,5,1,2,{air:true,bleed:1}),
  stone:make('Throw stone',2,0,5,1,{ranged:true,min:2}),
  barb:make('Barbed shot',2,0,6,0,{ranged:true,min:2,bleed:2}),
  volley:make('Scattershot',3,-1,5,2,{ranged:true,min:2}),
  venom:make('Spit venom',2,0,3,-2,{spell:true,poison:3}),
  fog:make('Black veil',2,-1,5,-2,{spell:true,blind:2,block:2}),
  steam:make('Scald',3,0,3,1,{spell:true,fire:1,push:1}),
  brand:make('Breath of fire',3,0,4,1,{spell:true,fire:1,burn:2}),
  bolt:make('Forked bolt',3,0,6,1,{spell:true,storm:1}),
  rime:make('Hoarfrost',3,0,6,1,{spell:true,rime:true,pin:2}),
  drink:make('Drink blood',2,1,2,-1,{spell:true,drain:4}),
  curse:make('Hollow word',2,0,5,-1,{spell:true,drainMana:3,weak:2}),
  heal:make('Mend',3,0,0,0,{spell:true,heal:6}),
  shriek:make('Shriek',2,0,4,-1,{spell:true,blind:2}),
  root:make('Entangle',2,0,4,-1,{spell:true,pin:2}),
  roar:make('War cry',2,0,5,-2,{spell:true,weak:2,guardBreak:2}),
}
export const distance=b=>Math.abs(b.them-b.you)
export const dir=b=>Math.sign(b.them-b.you)
export const clamp=(n,max=6)=>Math.max(0,Math.min(n,max))
export function steps(b,a){
  if(b.foe.pin||b.foe.stun) return 0
  if(a.air&&!flies(b)) return 0
  if(a.move<0&&(!remains(b,'leg')||!remains(b,'wing'))) return 0
  let n=a.move
  if(n>0&&(!remains(b,'leg')||!remains(b,'wing'))) n=Math.max(0,n-2)
  if(n>0&&b.ground[b.them]==='mud'&&!flies(b)) n--
  return n
}
export function thwarted(b,a){
  if(b.foe.stun) return 'stunned'
  if(a.air&&!flies(b)) return 'grounded'
  if(a.spell&&(b.foe.mute||!remains(b,'spell'))) return 'silenced'
  if(a.parry&&!remains(b,'eye')) return 'blinded'
  return ''
}
export function raw(b,a){
  let n=beasts[b.id].force+a.force+b.fury+b.bonus+(b.mod==='vicious'?2:0)
  if(!remains(b,'power')&&!a.spell) n-=3
  if(a.ranged&&!remains(b,'eye')) n=Math.ceil(n/2)
  if(a.ranged&&(b.weather.fog||b.weather.wind>=4)) n-=2
  if(a.storm&&b.ground[b.you]==='pool') n+=3
  if(a.fire&&b.weather.wet) n-=2
  if(b.foe.daze) n-=3
  if(b.foe.poison) n--
  return Math.max(1,n)
}
function score(b,key){
  const a=arts[key],enemy=beasts[b.id],d=distance(b)
  if(a.cost>b.wind||thwarted(b,a)) return -100
  const end=Math.min(6,Math.max(1,d-steps(b,a)))
  const range=a.reach&&end>= (a.min||1)&&end<=a.reach
  const urgent=b.hp*2<b.max
  const style=enemy.brain
  const chased=b.last==='away'||b.last==='step'
  let s=range?10+a.force:0
  if(a.reach&&!range) s=-2
  if(key==='walk') s=d>=3?5:1
  if(key==='breathe') s=b.wind<=1?8:0
  if(a.recover&&b.wind<=2) s+=3
  if(a.heal) s=urgent&&!b.foe.burn?14:0
  if(a.block&&b.lastHit&&style==='shield') s+=4
  if(key==='shell'&&(b.foe.burn||b.foe.poison||b.foe.bleed)) s+=9
  if(a.parry&&d<3&&b.lastHit) s+=b.repeat?17:8
  if(a.move<0&&d<=2&&style==='shoot') s+=10
  if(a.move<0&&d===1&&style==='skulk') s+=8
  if(range&&a.move>1&&style==='rush') s+=3
  if(range&&a.spell&&style==='mage') s+=3
  if(range&&a.drain&&urgent) s+=6
  if(range&&a.guardBreak&&b.last==='cover') s+=7
  if(range&&a.pin&&chased) s+=7
  if(range&&a.push&&[0,6].includes(b.you)) s+=5
  if(range&&a.drainMana&&b.lastMagic) s+=5
  if(range&&a.ranged&&b.ground[b.you]==='wall') s-=4
  if(key===b.intent) s-=5
  return s
}
export function plan(b){
  const options=[...new Set([...beasts[b.id].deck,'walk','breathe','snap'])]
  let high=-Infinity,best='breathe'
  for(const [i,k] of options.entries()){
    const v=score(b,k)+((b.seed+3*i+5*b.round)%7)/2
    if(v>high){best=k;high=v}
  }
  return best
}
export function tell(b){
  const a=arts[b.intent],s=steps(b,a),block=thwarted(b,a)
  if(block) return a.name+' · '+block
  return [a.name,s>0?'advance '+s:s<0?'retreat '+(-s):'',a.reach?'hit at '+(a.min||1)+'–'+a.reach+' for '+raw(b,a):'',
    a.rime?'ices your starting space, move to dodge':'',a.parry?'counter close hits':'',a.block?'guard '+a.block:'',a.heal?'heal '+a.heal:'',
    ...['poison','bleed','burn','pin','weak','blind','drain','drainMana','pull','push','guardBreak'].filter(k=>a[k]).map(k=>({drainMana:'drain spark',guardBreak:'break cover'}[k]||k)+' '+a[k])
  ].filter(Boolean).join(', ')
}
