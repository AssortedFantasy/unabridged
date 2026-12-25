// Shared with form. Signature precedence is intentional: a red silk scarf
// takes its skin from its silk and its marrow from its dye. Normalized tags
// are always read through c.items. Keep first-edition hand written assays.
import {signsOf,signs,draws,glass,saltId} from './signs.mjs'

// Colour, processing and scent alter marrow before any structural sign.
// Each row runs from the most specific to the most common. Index 0..5 on
// the wheel, -1 for an absent modifier. This is also the order for the vat.
const tint=[
  ['green','seed','sap','honey','medicine','moss','sugar','food','root','nut'],
  ['red','pink','poison','spice','abrasive','bait','meat','flint','tannin','tooth'],
  ['orange','yellow','fire','hot','sulfur','fuel','charcoal','oil','coal'],
  ['blue','wind','waterproof','pollen','scent','feather','wing','light','tea'],
  ['white','purple','spirit','magic','silver','ink','dye','crystal','jewel','art','luxury','pigment','gem'],
  ['black','brown','gray','salt','stone','wax','bark','leather','shell','fur','resin']
]
const skins=[
  [0,'root herb vegetable wood fungus seed fruit honey nut berry flower leaf lichen moss grain sap seaweed'],
  [1,'meat fish tooth poison horn spice flint abrasive bait insect sulfur sharp'],
  [2,'oil fuel coal charcoal wax lead copper tin brass gold resin bronze'],
  [3,'feather pollen silk wool felt linen hemp cotton yarn thread fiber reed rope rubber scent textile cloth canvas'],
  [4,'glass crystal ink silver quartz dye gem jewel tea paper medicine powder pigment art extract'],
  [5,'bone salt shell obsidian granite stone basalt ceramic mineral ore iron steel metal rock leather hide scale fur'],
  [0,'hardwood softwood food stick bark plant'],
  [5,'marble clay limestone slate sand gravel chalk gypsum mortar brick tile block alloy'],
  [3,'cord garment furnishing bedding rug']
].map(([i,list])=>[i,list.split(' ')])
const rare=['precious','gem','gold','silver','magic','silk','poison','jewel','spirit','glass','obsidian']
const rich=['alloy','essential','medicine','quartz','honey','steel','resin','crystal','sulfur','extract','dye','luxury']
const barred=['key','currency','quest','deed','book','relic','mount','animalfriend']
const intersects=(tags,list)=>list.some(k=>tags.includes(k))
export function material(c,id){
  const x=c.item(id),tags=x.tags
  if(c.wears(id)||intersects(tags,barred)||x.slot==='mount')return false
  return Object.hasOwn(signsOf,id)||!!skins.find(([,ks])=>intersects(tags,ks))
}
export function assay(c,id){
  if(Object.hasOwn(signsOf,id))return signsOf[id]
  const pure=signs.findIndex((s,i)=>id===saltId(i)||id==='form'+s)
  if(pure!==-1)return [pure,pure]
  const x=c.item(id),tags=x.tags
  const a=skins.find(([,ks])=>intersects(tags,ks))?.[0]??5
  let b=tint.findIndex(ks=>intersects(tags,ks))
  if(b<0)b=[1,3,0,4,2,5][a]
  return [a,b,...(intersects(tags,rare)?[signs[b]]:[])]
}
export function grade(c,id){
  const x=c.item(id),tags=x.tags
  if(assay(c,id)[2]||intersects(tags,rare))return 3
  return intersects(tags,rich)||x.value>=5?2:1
}
export function extended(c,id){return !Object.hasOwn(signsOf,id)}
export const selected=(c,id)=>material(c,id)&&(!extended(c,id)||!id.startsWith('brew'))
export const external=c=>Object.keys(c.state.bag).filter(k=>extended(c,k)&&selected(c,k))
export const raw=c=>Object.keys(c.state.bag).filter(k=>material(c,k))
export const lore=c=>c.rank('lore')+Math.max(0,c.trait('sight'))+Math.max(0,c.trait('assay'))
export const hand=c=>c.rank('craft')+Math.max(0,c.trait('focus'))+Math.max(0,c.trait('assay'))
export const tact=c=>c.rank('heart')+Math.max(0,c.trait('speech'))
export const canSee=(c,id)=>c.f.known[id]||lore(c)>=2+2*grade(c,id)
export const danger=(c,id)=>c.item(id).slot||extended(c,id)||assay(c,id)[2]||id==='knife'
export function stock(c,id){return c.item(id).name+' ×'+c.count(id)}
export function props(products){
  const upgrades={
    brewDross:{tags:'powder mineral gray abrasive material',value:1},
    brewMoth:{tags:'insect silk white bait',value:4},
    brewOil:{tags:'oil magic extract scent',value:6},
    brewStar:{tags:'salt magic mineral crystal',value:8},
    brewFolio:{slot:'back',tags:'book paper magic',traits:{assay:4,lore:2,focus:1}},
    brewMap:{slot:'tool',tags:'book paper',traits:{wild:1,heart:1,sight:2}},
    brewSeed:{tags:'quest seed gold'}
  }
  const samples=['wood root sap fuel','bone tooth bait','insect fuel red','feather white','glass lens crystal','shell mineral black']
  for(let i=0;i<6;i++){
    upgrades[draws[i]]={tags:samples[i]+' reagent',value:1}
    upgrades[saltId(i)]={tags:'salt magic reagent powder mineral '+['green','red','yellow','blue','white','black'][i],value:4}
    const [slot,traits]=[
      ['back',{haul:2,craft:1}],['tool',{blade:1,focus:1}],['charm',{warmth:3,fire:1}],
      ['feet',{speed:2,stealth:1}],['head',{sight:2,assay:2}],['offhand',{rain:2,guard:1}]
    ][i]
    upgrades[glass[i][1]]={slot,traits,tags:'glass crystal magic tool',value:9}
  }
  for(const [id,x]of Object.entries(products)){
    if(!upgrades[id])upgrades[id]={tags:x.desc.startsWith('Set at ')?'sulfur magic reagent powder':x.desc.includes(' use')?'potion magic extract':'magic reagent extract',value:6}
  }
  return upgrades
}

