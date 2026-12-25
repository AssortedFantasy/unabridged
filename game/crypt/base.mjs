import {here,tier,title,code,id} from './atlas.mjs'
import {on,wake,worn} from './goods.mjs'
import {spread,hazards,damage,harm,camp} from './stone.mjs'

export const base=()=>({
  seen:[],survey:[],scored:[],found:[],awake:[],entry:0,visits:0,turn:0,light:16,hood:false,
  pressure:0,coat:true,heal:true,cool:0,quiet:false,panel:'',dir:-1,page:0,
  breaches:{},dams:{},taps:{},bridges:{},wires:{},dug:{},forts:{},sky:false,
  read:[],camped:[],lift:[],buried:[],losses:0,
  target:-1,zone:0,row:-1,compass:false
})
export const join=(a,fallback='none')=>a.filter(Boolean).join(' · ')||fallback
export const yes=(a,x)=>a.includes(x)
export function put(a,x) {
  if(!a.includes(x)) {a.push(x);return true}
  return false
}
export const section=(add,group)=>(id,label,hint,effect,opts={})=>add(id,label,{group,hint,...opts},effect)
export const issue=(c,group,add)=>(key,label,hint,effect,cost={},hours=1,disabled='')=>add(key,label,{group,hours,hint,cost,disabled},effect)
export const mood=(c,k)=>c.rank(k)+Math.floor(c.trait(({craft:'dig',heart:'speech',lore:'focus',guile:'stealth',blade:'might',wild:'sight'})[k])/2)
export function page(c,p='',line='I shake the dust off my hands.') {
  c.f.panel=p
  c.f.page=0
  if(!p)c.f.dir=-1
  c.log(line)
}
export function menu(c,add,p,key,label,hint,line) {
  add(key,label,{group:'Expedition',hours:0,hint},()=>page(c,p,line))
}
export function fort(f,n) {
  return f.forts[n]??={}
}
export function pressure(c,n) {
  const f=c.f
  const old=f.pressure
  f.pressure=Math.max(0,Math.min(12,old+n))
  if(f.pressure>=8 && old<8)c.log('The sound has caught up with me. At eight Dread the hunters are stronger. At twelve I risk a blow each step. Rest at a refuge.')
}
export function extinguish(c) {
  const f=c.f
  f.pressure=0;f.heal=true;f.cool=0;f.quiet=false
  f.light=Math.max(f.light,12)
  c.heal(c.maxHp)
}
export function hit(c,n,reason) {
  if(n<=0)return false
  wake(c,'fall')
  const actual=harm(c,n)
  if(actual>=c.hp && on(c,'Jack') && c.f.coat) {
    c.f.coat=false
    if(c.hp<5)c.heal(5-c.hp)
    if(c.hp>5)c.hurt(c.hp-5+Math.min(5,Math.max(0,c.trait('guard'))))
    c.log('The wet linen comes down over my eyes. When I pull it away I am still here. The coat has torn down to the waist. Five health remain.')
    return false
  }
  if(actual)c.hurt(n)
  c.log(reason+' · '+(actual?'lost '+actual+' health.':'the armor held.'))
  return !c.hp
}
export function dark(c,x) {
  return !x.sun && !x.shelter && (c.f.hood || !c.f.light)
}
export function preview(c,n,x) {
  const dangers=hazards(c,n,x)
  if(!x.shelter && !c.f.quiet) {
    if(dark(c,x) && c.trait('sight')<4 && !on(c,'Shade'))dangers.push(['dark',2])
    if(c.f.pressure===12)dangers.push(['Dread',4])
  }
  return {dangers,total:c.f.quiet?0:harm(c,damage(dangers))}
}
export function riskText(c,n,x) {
  const {dangers,total}=preview(c,n,x)
  if(c.f.quiet)return 'Protected step'
  return dangers.length?join(dangers.map(([k])=>k))+' · '+total+' damage':'Safe step'
}
export function arrive(c,n) {
  const f=c.f
  if(put(f.seen,n)) {
    c.xp('lore')
    if(f.seen.length===80) {
      c.mark('every','Walked the whole country of the first grave')
      c.give('coin',60)
      c.log('A last pencil stroke. No unmeasured chamber left. The survey money weighs down my coat.')
    }
  }
  f.panel='';f.dir=-1;f.page=0
}
// A step is local, not elapsed hours. Use on committed traversal, never on
// opening a menu. Effects that alter channels must pass the new field.
export function stride(c,n,field,noise=0) {
  const f=c.f,x=field[n],first=!f.seen.includes(n)
  const {dangers}=preview(c,n,x)
  if(c.at!==id(n))c.move(id(n))
  arrive(c,n)
  const isDark=dark(c,x)
  if(x.water)wake(c,'wet')
  if(x.fire)wake(c,'hot')
  if(x.ice)wake(c,'cold')
  if(x.volt)wake(c,'shock')
  if(tier(n)===4)wake(c,'sky')
  if(isDark)wake(c,'dark')
  if(!x.shelter&&!x.sun&&!f.hood&&f.light&&!on(c,'Shade'))f.light--
  if(isDark && on(c,'Wick'))f.light=Math.min(24,f.light+1)
  f.turn++
  if(f.cool)f.cool--
  if(x.shelter)pressure(c,-2)
  else pressure(c,noise+Number(isDark && c.trait('sight')<4)+Number(tier(n)===4 && !x.sun))
  if(first&&tier(n)>0)c.log('Fresh chalk on the wall · '+title(n)+'.')
  if(f.quiet) {
    c.log('My feet come down on the other side of danger.')
    f.quiet=false
  } else if(dangers.length) hit(c,damage(dangers),join(dangers.map(([k])=>k)))
}
export function enter(c,n) {
  const f=c.f
  f.entry=n===44?44:0
  f.visits++
  f.coat=true;f.heal=true;f.cool=0;f.quiet=false;f.hood=false
  f.light=Math.max(16,f.light)
  f.pressure=0
  f.encounter=null
  arrive(c,n)
  if(f.visits===1) {
    c.give('ctOil',2)
    c.log('I pay the old man at the door nothing. He makes me a present of lamp fat and a piece of advice. “When you want to come up, touch your tongue to the blue cord. We used to tie the men on at the ankle but the way the dead here pull, there were accidents.”')
  }
}
export function retreat(c) {
  const f=c.f
  f.panel='';f.dir=-1;f.encounter=null;f.quiet=false
  c.move(f.entry===44?'under':'ruin')
  c.log('I put the cord between my teeth. A rush of air, a second of falling upwards. An old man on the surface lets go of a crank and rubs the life back into his arms.')
}
export function bury(c,n) {
  put(c.f.buried,n)
  pressure(c,-3)
  wake(c,'mercy')
  c.xp('heart',2)
}
export function reaches(c,targets) {
  return targets.map(n=>code(n)).join(' / ')
}
