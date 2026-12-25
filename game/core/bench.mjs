import {weather} from '../weather/climate.mjs'
import {trades,keys,title,skill,base,job,tool} from './goods.mjs'

export const weatherFor=(c,id,h=c.hour)=>weather(c,base(id),h)
const climate=w=>w.season+' · '+w.kind+' · '+w.temp+' °C · wind '+w.direction+' '+w.wind+'/5'
export const conditions=(c,id)=>climate(weatherFor(c,id))
export const working=(c,id)=>c.f.piece[id]
export const active=(c,id)=>working(c,id).batch
export const known=(c,id)=>working(c,id).choice
export const hasTool=(c,id)=>c.wears(tool(id))
export const rank=(c,id)=>c.rank(skill(id))
export const trained=(c,id)=>rank(c,id)>=3 || working(c,id).shifts>=2 || working(c,id).runs>0
export const stock=(id,extra={})=>({[id]:1,...extra})
export const pack=(c,pay)=>Object.entries(pay).map(([k,v])=>v+' × '+c.item(k).name).join(', ')
export function give(c,pay) {
  for (const [id,q] of Object.entries(pay)) if (q) c.give(id,q)
}
export function finish(c,id,goods,line,prime=false) {
  const b=working(c,id)
  b.runs++
  if (prime) b.prime++
  b.batch=null
  c.xp(skill(id),prime?3:2)
  give(c,goods)
  c.log(line+' You take '+pack(c,goods)+'.'+(prime?' First quality.':''))
  if (b.runs===1) {
    c.mark('work'+id,'Worked for yourself at '+title(id))
    c.log('The stall here buys your work. The Piece Yard at Cloth Market takes larger orders. You can now learn how this shop is run.')
  }
}
export function begin(c,id,value,line) {
  working(c,id).batch=value
  c.log(line)
}
// Optional materials are explicit choices. Never spend a piece of worn
// equipment in place of a basic supply. Keep the basic choice even if absent.
export function feeds(c,add,baseId,tags,limit=3,omit=[]) {
  const ids=[...new Set(tags.flatMap(t=>c.tagged(t)))]
  const pinned=baseId==='ore'?['ore','iron']:[baseId]
  const loose=ids.filter(k=>!pinned.includes(k)&&!omit.includes(k)&&!c.wears(k)&&!c.item(k).slot).sort()
  const pages=Math.max(1,Math.ceil(loose.length/limit))
  const page=(c.f.supplyPages[baseId]||0)%pages
  const slice=n=>loose.slice(n*limit,(n+1)*limit)
  if (pages>1) {
    const next=(page+1)%pages
    const names=slice(next).map(k=>c.item(k).name).join(', ')
    add('job:next'+baseId,'Other materials · '+(page+1)+'/'+pages,{group:'Materials',hours:0,hint:'Next · '+names},()=>{
      c.f.supplyPages[baseId]=next
      c.log('You unpack the next bundle. '+names+'.')
    })
  }
  return [...pinned,...slice(page)]
}
export function cancel(c,add,id,label='Set this work aside',hint='Lose the raw materials. No penalty to your standing.') {
  add('job:discard',label,{group:'Workshop',hours:0,hint},()=>{
    working(c,id).batch=null
    c.log('You clear the bench. Someone sweeps up the scraps.')
  })
}
export const shopInit=()=>Object.fromEntries(keys.map(id=>[id,{
  shifts:0,runs:0,prime:0,choice:'',batch:null,tab:'',proof:false,
}]))
export const perks={
  bake:[{heart:1,warmth:1},'Extra bread'],
  spin:[{craft:1,focus:1},'Flax tow'],
  wood:[{blade:1,might:1},'Dry shavings'],
  herb:[{lore:1,sight:1},'Rush paper'],
  fish:[{wild:1,sail:1},'A redfin perch'],
  salt:[{craft:1,rain:1},'Flower salt'],
  oil:[{guile:1,speech:1},'Press seed'],
  ore:[{blade:1,dig:1},'Clench nails'],
}
const wages={bake:'bread',spin:'coreTow',wood:'coreCurl',herb:'corePaper',fish:'corePerch',salt:'coreFlake',oil:'coreSeed',ore:'coreNail'}
export const bonus=c=>c.f.calling?perks[c.f.calling][0]:{}
export function shift(c,a) {
  const id=a.id
  if (!Object.hasOwn(trades,id)) return
  working(c,id).shifts++
  if (c.f.calling===id) {
    c.give(wages[id])
    c.log(job(id)+'’s share · '+perks[id][1]+'.')
  }
}
export const bonusText=id=>Object.entries(perks[id][0]).map(([k,v])=>'+'+v+' '+k).join(', ')+'. '+perks[id][1]+' on the ordinary shift.'
export function licensed(c,id) {
  const b=working(c,id)
  return Boolean(b.choice&&(b.prime||b.runs>=3))
}
export function takeCalling(c,id) {
  c.f.calling=id
  c.mark('calling'+id,'Declared the trade of '+job(id).toLowerCase())
  c.log('You sign the back of your own work. '+job(id)+' · '+bonusText(id))
}
export function workLine(c,id) {
  const b=working(c,id)
  return conditions(c,id)+'\n'+job(id)+' · '+b.shifts+' shifts · '+b.runs+' own batches · '+b.prime+' first quality'+(hasTool(c,id)?' · '+c.item(tool(id)).name+' in hand':'')+'.'
}
export function trading(c,add,id) {
  const b=working(c,id),k=tool(id),group='Trade counter'
  if (!c.has(k)) {
    add('job:buy','Buy '+c.item(k).name.toLowerCase(),{group,cost:{coin:12},hours:0,hint:c.item(k).desc},()=>{
      c.give(k)
      c.log('You try the balance twice before you put the money down. Equip the '+c.item(k).name.toLowerCase()+' to use it.')
    })
    add('job:make','Fit your own '+c.item(k).name.toLowerCase(),{group,cost:trades[id][8],hours:2,hint:'Use it from the Character panel.'},()=>{
      c.give(k)
      c.xp('craft',2)
      c.log('A trial fitting. A moment at the stone. When you try it a second time, your fingers fall into place.')
    })
  }
  for (const [item,price] of Object.entries(trades[id][7])) {
    if (!c.has(item)) continue
    const amount=Math.min(c.count(item),5)
    for (const n of amount>1?[1,amount]:[1]) add('job:sell'+item+n,'Sell '+n+' × '+c.item(item).name,{group:'At the gate',hours:0,
      cost:{[item]:n},hint:'Take '+price*n+' coin.'},()=>{
      c.give('coin',price*n)
      c.log('A buyer at the gate counts out '+price*n+' coin. No delivery to make, no waiting for payment.')
    })
  }
  if (b.choice && c.f.calling!==id) add('job:adopt','Declare your trade · '+job(id),{group,hours:0,
    disabled:licensed(c,id)?'':'Finish one first quality batch or three batches in all.',
    hint:bonusText(id)+' Replaces any current trade. Change or resign at the Piece Yard.'},()=>takeCalling(c,id))
}
