// Body policy. Only a signed transition installs a permanent form. Wearing
// the day face suspends physiology and traits without touching body history.
import {weather} from '../weather/climate.mjs'
import {begin,choose,freeBag,has} from './vat.mjs'

export const route=['inn','green','woods','fen','market','pass','quay','coast','mine','ruin','under','still','vine','fell','free','high','sun','sky','court','clock','rim','jade','steppe','frost','red','glass','spire','ink','bone','orchard','veil','brass']
export const waters=['quay','coast','fen','still','under','jade','rim','ink','free']
export const towns=['inn','green','market','quay','still','free','court','spire','brass','rim','jade','vine']
export const dry=['sun','red','steppe','glass','brass']
export const outdoor=k=>!['mine','under','inn','brass','bone'].includes(k)
export const outsideWeather=(c,k=c.at,h=c.hour)=>weather(c,k.startsWith('form')||k.startsWith('brew')?'fen':k,h)
export const travel=a=>a.id.startsWith('go:')
export const action=a=>a.hours>0&&!a.scheduled&&!travel(a)&&!['wait','rest'].includes(a.id)&&!a.id.startsWith('form:')
// A lower Vigor cap can trim health without an impact, e.g. shedding stone.
export const wounded=(c,p)=>c.hp<Math.min(p.hp,c.maxHp)
export const changed=(c,p)=>Object.keys(p.xp).filter(k=>c.state.xp[k]>p.xp[k])
export const hint=(a,s)=>{a.hint+=(a.hint?' · ':'')+s}
export const price=(a,s,n)=>{
  const d=Math.max(-a.hours,n)
  if(!d)return
  a.hours+=d
  hint(a,s+' '+(d>0?'+':'−')+Math.abs(d)+'h')
}
export const bounded=(n,max=10)=>Math.max(0,Math.min(n,max))
export const cash=(c,out)=>Object.entries(out).filter(([,n])=>n>0).map(([k,n])=>{c.give(k,n);return n+' '+c.item(k).name}).join(', ')
export const carry=(c,n)=>Math.min(Math.max(0,Math.floor(c.trait('haul')/2)),n)
export const payHealth=(c,n)=>{const start=c.hp;c.hurt(Math.min(n,Math.max(0,start-1)));return start-c.hp}
export const tone=t=>Object.entries(t).filter(([,n])=>n).map(([k,n])=>k+' '+(n>0?'+':'')+n).join(' · ')
export const bodyMaterials=(c,tags)=>freeBag(c).filter(k=>has(c,k,tags))
export function diet(c,add,key,label,tags,description,params,use,hours=0){
  const f=c.f
  if(f.where===key){
    choose(c,add,bodyMaterials(c,tags),'eat',label,k=>({hint:params(k)+(c.item(k).slot?' Consumes gear.':''),hours}),use)
    return true
  }
  add(key,label,{group:'Body',hours:0,hint:description},()=>{
    begin(f,key);c.log(description+' Remove equipment before using it as material.')
  })
  return false
}
export function moment(c,id,title,story){
  if(c.mark(id,title)){c.log(story);c.xp('heart',2);c.give('formLife')}
}
