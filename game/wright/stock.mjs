import {raw as samples} from '../stone/ground.mjs'
// Shared tags are the stock catalogue. Order here distinguishes raw ore
// from metal, shaped timber from bast fibres and whole cloth from yarn.
// Stock numbers: mass, strength, spring, hardness, weather skin, clarity.
// Stock is read once at design time so an optional source absent in a
// focused replay cannot alter the performance of an existing machine.
const stock={
  rubber: [2,4,9,1,9,2], leather:[2,5,7,2,6,2], fur:[1,3,6,1,4,2],
  antler: [3,6,5,6,6,5], bone:[3,5,3,6,5,4], pearl:[3,4,1,5,8,8],shell:[2,3,1,5,8,5],
  steel:[6,9,5,9,5,6], bronze:[6,7,3,6,8,7], brass:[5,6,3,5,7,7],
  lead:[9,3,1,2,8,2], copper:[6,5,4,4,8,6], tin:[5,3,2,2,7,4],
  gold:[9,3,2,2,9,7], silver:[6,5,4,4,8,8], alloy:[6,7,4,7,7,6],
  metal:[6,7,3,7,4,5], ore:[5,4,1,5,5,2],
  quartz:[4,4,1,7,8,9], glass:[3,3,1,6,9,9], gem:[3,5,1,8,9,9],
  crystal:[3,4,1,6,7,8], obsidian:[4,3,1,7,9,6],
  granite:[6,7,1,7,8,3], basalt:[6,7,1,7,8,2], slate:[4,4,1,5,8,3],
  marble:[5,4,1,4,6,6], flint:[4,4,1,7,8,4], stone:[5,5,1,5,6,3],
  rock:[5,5,1,5,6,3], clay:[4,4,1,4,6,3], ceramic:[3,4,1,6,9,5],
  brick:[4,5,1,4,4,3], tile:[3,3,1,5,8,5], mineral:[4,3,1,4,4,4],
  hardwood:[3,6,4,4,4,4], softwood:[2,4,5,2,5,3], wood:[2,5,4,3,3,3],
  reed:[1,3,7,2,6,3], bark:[1,3,5,2,6,2], cork:[1,3,6,1,8,2],
  silk:[1,5,8,1,5,8], wool:[1,3,7,1,4,2], felt:[1,3,6,1,6,2],
  hemp:[2,6,5,1,6,3], canvas:[2,5,5,1,5,3], linen:[1,4,5,1,3,4],
  cotton:[1,3,6,1,2,4], rope:[2,5,6,1,4,3], fiber:[1,3,5,1,3,3],
  yarn:[1,4,6,1,3,3], cloth:[1,4,5,1,4,3], textile:[1,4,5,1,3,3],
  feather:[1,2,8,1,5,4], paper:[1,2,4,1,1,4], moss:[1,2,6,1,2,2],
  seaweed:[1,3,6,1,7,2], wax:[2,2,3,1,9,4], resin:[2,4,2,3,9,6]
}
// Grain direction, common defects and the form of the delivered lot.
const grain={
 floraOak:[1,1,-1,1,1,0],floraElm:[0,1,1,0,0,0],floraAsh:[0,0,3,0,0,0],
 floraWillow:[-1,-1,4,-2,1,0],floraBirch:[-1,0,1,0,-1,1],floraAlder:[0,0,0,-1,4,0],
 floraBox:[0,0,-1,2,0,3],floraHolly:[0,0,0,1,0,2],floraRowan:[0,-1,2,0,1,2],
 floraLarch:[0,2,0,0,2,0],floraHazel:[-1,-1,3,-1,0,0],floraPoplar:[-1,-2,1,-1,0,0],
 floraHornbeam:[1,1,-1,2,0,0],floraBlackthorn:[0,1,1,1,0,0],floraPine:[0,0,0,0,1,0],
 stoneCorundum:[0,1,0,3,0,-2],stoneGrit:[0,1,0,1,0,-1],stoneMagnetite:[1,1,0,1,0,4],
 stonePyrite:[1,-1,0,0,-2,-2],stoneShale:[-1,-2,0,-2,1,0],stoneOpal:[0,-1,0,-2,-1,0]
}
const weave={bolt:[0,1,0,0,1,0],ply:[0,2,-1,0,1,0],warp:[0,1,-1,0,0,0],twill:[0,1,1,0,0,0],basket:[1,1,0,0,1,0],satin:[0,-1,1,0,0,1],felt:[0,0,1,0,2,0],waterproof:[0,0,0,0,3,0]}
export function sample(c,id){
  const item=c.items[id]
  if(!item||item.slot&&id!=='rope'||['coin','key'].includes(id)||item.tags.some(k=>['tailored','garment','currency'].includes(k)))return
  const key=Object.keys(stock).find(k=>item.tags.includes(k))
  if(!key)return
  const nums=stock[key].map((v,j)=>{
    for(const tag of item.tags)if(weave[tag])v+=weave[tag][j]
    return Math.max(1,Math.min(9,v+(grain[id]?.[j]||0)))
  })
  if(samples[id]){
    nums[0]=Math.min(9,1+samples[id].mass+Math.max(0,nums[0]-4))
    nums[3]=samples[id].hard
  }
  return {id,key,name:item.name,n:nums}
}
export function supplies(c){
  const bag=Object.keys(c.state.bag).sort()
  return [...new Set([...bag,'wood','cloth','rope','ore','iron','gem'])].map(id=>sample(c,id)).filter(Boolean)
}
export const finishes={
  plain:['Plain',{},[0,0,0,0,0,0],'Off the saw or loom.'],
  light:['Pierced',{},[-2,-2,2,0,0,0],'Cut windows for a lighter, more flexible part.'],
  packed:['Bound',{rope:1},[1,3,-1,0,0,0],'Wind under tension for strength.'],
  oil:['Oil bath',{oil:1},[0,0,1,0,4,0],'Keep out water and soften chatter.'],
  face:['Faced',{iron:1},[2,1,-1,5,2,0],'Rivet on a hard working surface.'],
  quiet:['Lagged',{cloth:1},[1,0,2,0,1,-1],'Muffle rattles and slow cooling.'],
  lap:['Lapped',{salt:1},[0,0,0,0,0,3],'Rub the bearing surfaces true.'],
  fit:['Scarfed',{wood:1},[1,2,1,1,0,0],'Cut two long sloping joints and glue in a spine.'],
  lightwell:['Jewelled',{gem:1},[0,1,0,1,2,5],'Run on a very small, very clear bearing. Carries its own glint of daylight.'],
  memory:['Echo cast',{wrEcho:1},[0,0,2,0,1,4],'Set in a mould of yesterday. Repeats a lost stroke.']
}
export const sizes=['small','standard','broad']
export const blanks=(mat,form,size=1,finish='plain')=>({mat,form,size,finish})
export const keyOf=p=>[p.form,p.mat.id,p.size,p.finish].join('/')
export const goods=p=>{
  const bill={...finishes[p.finish][1]},id=p.mat.id
  bill[id]=(bill[id]||0)+(p.size===2?2:1)
  return bill
}
export function fitted(p){
  const [m,s,b,h,w,t]=p.mat.n.map((v,i)=>Math.max(1,v+finishes[p.finish][2][i]))
  return {m:p.size===2?2*m:p.size===0?Math.ceil(m/2):m,s:Math.max(1,s+2*(p.size-1)),b,h,w,t}
}
export const numbers=({m,s,b,h,w,t})=>'mass '+m+', strength '+s+', spring '+b+', hardness '+h+', skin '+w+', clarity '+t
export function basket(c,bill){
  return Object.entries(bill).map(([id,n])=>n+' '+c.item(id).name).join(', ')||'no new stock'
}
export function allowance(c,bill){
  return Object.entries(bill).map(([id,n])=>[id,n-c.count(id)]).filter(([,n])=>n>0)
}
export function rawBill(parts){
  const bill={}
  for(const p of parts)if(p)for(const [id,n] of Object.entries(goods(p)))bill[id]=(bill[id]||0)+n
  return bill
}
export function quote(f,parts){
  const bin={},left=[]
  for(const p of parts)if(p){
    const k=keyOf(p)
    if((bin[k]||0)<(f.box[k]?.n||0))bin[k]=(bin[k]||0)+1
    else left.push(p)
  }
  return {bin,left,bill:rawBill(left)}
}
export function stow(f,p){
  const rec=f.box[keyOf(p)]??={p:structuredClone(p),n:0}
  rec.n++
}
export function draw(f,key,n=1){
  const rec=f.box[key]
  if(rec.n===n)delete f.box[key]
  else rec.n-=n
}

