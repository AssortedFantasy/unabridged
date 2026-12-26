// Public vocabulary within this quest. A frame is a visit, not a sleeper.
// Outcomes in f.promises apply on waking. Visits and possessions in f persist.
export const signs='RGTD'
export const names={R:'Lin',G:'Sash',T:'Bram',D:'Noon',X:'Tam'}
export const figure={R:'rain',G:'gull',T:'tooth',D:'door'}
export const laws={R:'Water rises',G:'Nothing weighs',T:'Everything is food',D:'Edges meet'}
export const broken={R:'Dry land',G:'Heavy as lead',T:'Whole again',D:'A perfect wall'}
export const object={R:'dmDrop',G:'dmWing',T:'dmIvory',D:'dmHinge'}
export const prize={
  R:'The letter that took thirty years',
  G:'The last race over the Border',
  T:'The meal at Aunt Butter’s',
  D:'The keys to Chance House',
}
export const keys=[...signs]
export const top=f=>f.nights.at(-1)
export const has=(f,key)=>f.nights.some(n=>n.law===key||n.borrowed===key||n.refrain===key)
export const outcome=(f,key)=>f.promises[key]||f.days[key]
export const count=f=>Object.keys(f.days).length
export const tones=f=>f.nights.map(n=>n.law).filter(Boolean)
export const spell=s=>laws[s]||broken[s?.toUpperCase()]||'No law'
export const unique=s=>new Set(s).size
export const letters=s=>[...s].map(k=>figure[k]).join(' · ')
export const guest=f=>keys.filter(k=>!f.nights.some(n=>n.id===k))
export const title={R:'The harbour on the ceiling',G:'Race of the blue kites',T:'Dinner with Aunt Butter',D:'The impossible inventory',X:'The fifth bed'}
export function award(c,id,result,text) {
  const f=c.f
  f.promises[id]=result
  c.log(text+'\n\n'+names[id]+' stirs in the bed at the exchange. Wake to see what has changed.')
}
export function once(c,add,group) {
  return (id,label,text,extra={},fn=()=>{})=>{
    const f=c.f
    if(f[id])return
    add(id,label,{group,hours:0,...extra},()=>{
      f[id]=true
      c.log(text)
      fn()
    })
  }
}
export function prompt(add,group) {
  return (id,label,hint,fn,extra={})=>add(id,label,{group,hint,hours:0,...extra},fn)
}
export function reveal(c,key,text,flag='') {
  c.log(text)
  if(!c.f.gifts[key]) {
    c.f.gifts[key]=true
    c.log('You have a piece of Tam’s childhood. It stays with you on waking.')
    c.xp('lore',2)
  }
  if(flag)c.f[flag]=true
}
