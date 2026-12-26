import {sky,v} from '../void/routes.mjs'
export const o=s=>s.split(/\s+/).map(id=>id.includes(':')||['rest','wait'].includes(id)?id:'orbit:'+id)
export const shore=[sky,v('board plotLilt fly land shell storm lamp moult wordsh wordva wordio board lift go:fell go:woods go:green go:market go:quay')]
export const begin=[shore,o('saucer open')]
export const place=(name,desc)=>({name,desc})
export const opt=(c,add,id,label,cb,opts={})=>add(id,label,{hours:0,...opts},cb)
export const leave=(c,add,to,label,line,id='out')=>opt(c,add,id,label,()=>{
  c.move(to);c.log(line)
},{group:'Back'})
export const March=c=>c.state.flags.void||{}
export const Knife=c=>c.state.flags.tide||{}
export const visited=c=>c.done('void:contact')||c.done('void:cradle')||c.done('tide:tomorrow')||c.done('signal:life')
export const count=f=>f.houses.filter(Boolean).length
export const friends=f=>f.citizens.filter(Boolean).length
export const villages=[
 ['quay','Orr Ferry','The Rain Street','Ven','a sea looking for a dry room'],
 ['green','Brackenford Green','The Spoke Orchard','Grit','a shepherd with forty feet but no shoes'],
 ['mine','Copper Delve','The Charcoal Terrace','Morrow','a native of a cold fireplace']
]
export const siteNames=label=>villages.map((v,i)=>label(i,v)).filter(Boolean).join(' · ')
export function fund(f,n){f.fund+=n}
export function home(c,i){
  return c.f.houses[i]?'The family has a place to live at '+villages[i][1]+'.':'Still sleeping in the barge.'
}
export const label=i=>villages[i][2]
export const accounts=f=>f.fund+' in the common purse · '+count(f)+'/3 housed · '+friends(f)+'/3 citizens.'
export const known=(c,id)=>!!c.state.bag[id]
export const earned=(c,rank,trait)=>c.rank(rank)+Math.min(4,c.trait(trait))
export const cost=(f,n)=>f.fund<n?'Need '+n+' in the common purse':''
