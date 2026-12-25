import {countries,beasts} from './beasts.mjs'
import {stock} from './arms.mjs'

// Five guild census categories per range. Pressures use the same snapshot so
// winter doesn't depend on iteration order. Each animal takes a turn as food.
export const diets=[[3],[0],[0,1],[2],[2,3]]
export const roles=['grazer','digger','hunter','thief','crown']
export const density=['absent','scarce','settled','abundant','swarming']
export const count=(f,id)=>f.stocks[id]??2
export const seen=f=>Object.keys(f.records).length
export const danger=(f,id)=>Math.max(0,count(f,id)-2)+Number(f.veteran)
export function census(f,land) {
  const pack=countries[land].pack
  return pack.map((id,i)=>beasts[id].name+' '+count(f,id)).join(' · ')
}
const clamp=n=>Math.min(4,Math.max(0,n))
export function change(f,id,n) {f.stocks[id]=clamp(count(f,id)+n)}
export function forecast(f,land) {
  const {pack}=countries[land]
  return pack.map((id,i)=>{
    const foods=diets[i].map(j=>count(f,pack[j]))
    const enemies=pack.filter((k,j)=>diets[j].includes(i))
    const high=enemies.some(k=>count(f,k)>=3), quiet=enemies.length>0&&enemies.every(k=>count(f,k)<2)
    let shift=Number(foods.some(n=>n>=3)||quiet)-Number(high||foods.every(n=>n<=1))
    if(!count(f,id))shift=0
    if(f.rangers?.[land]===id)shift=Math.sign(2-count(f,id))
    return clamp(count(f,id)+shift)
  })
}
export function tend(c,add,land) {
  const f=c.f,pack=countries[land].pack, projection=forecast(f,land)
  for(const [i,id] of pack.entries()){
    const {name}=beasts[id],n=count(f,id)
    const hint='Eats '+diets[i].map(j=>beasts[pack[j]].name).join(' and ')+'. Next census '+projection[i]+'/4.'
    if(n<3)add('raise'+id,(n?'Feed ':'Reintroduce ')+name,{group:'Nursery',cost:n?{bread:1}:{huntMilk:1},hours:3,
      hint:hint+' Add one stock.'},()=>{
      change(f,id,1);c.xp('wild');c.log(n?'You fill the troughs above the snow line. A trail of little prints runs home.':'The wardens trade you a litter on the far side of the watershed. You have to carry them under your shirt.')
    })
    if(n>2)add('thin'+id,'Drive out '+name,{group:'Wardens',hours:3,cost:{oil:1},hint:hint+' Reduce stock by one. Collect blacklick.'},()=>{
      change(f,id,-1);c.give('huntSalt');c.xp('wild');c.log('The smoky torches follow the herd to the border. You scoop up the salt left gleaming in their tracks.')
    })
    if(f.rangers[land]!==id)add('watch'+id,'Watch '+name,{group:'Assign one keeper',hours:1,
      cost:f.pact==='common'?{}:{coin:2},hint:hint+' Replace assignment. Draw this stock towards 2 at each census.'},()=>{
      if(f.pact==='court'&&!n)change(f,id,1)
      f.rangers[land]=id;c.log('The keeper winds a watch of quite astonishing size. “Bottle feeds. Every two hours.”')
    })
  }
}
export function season(c) {
  const f=c.f
  f.season++
  const report=[]
  for(const {pack,name,id,need} of Object.values(countries)){
    if(seen(f)<need&&!pack.some(k=>Object.hasOwn(f.stocks,k)))continue
    const forecasted=forecast(f,id)
    const delta=[]
    for(const [j,k] of pack.entries()) {
      const n=forecasted[j]
      if(n!==count(f,k))delta.push(beasts[k].name+' '+count(f,k)+' → '+n)
      f.stocks[k]=n
    }
    if(delta.length)report.push(name+' — '+delta.join(', '))
  }
  c.log('The tally sticks come in from the wardens. '+(report.length?report.join('. ')+'.':'All stocks steady.'))
}
export function settlement(c,add,done) {
  const f=c.f,h=f.h,b=beasts[h.id],mat=stock[b.slot],land=countries[b.home]
  const keep=h.parts.filter(Boolean).length
  const option=(key,label,hint,fn,cost={})=>add(key,label,{hours:2,group:h.live?'Sleeping in the cradle':'The butcher’s cloth',hint,cost},()=>{
    fn();done(c,key)
  })
  const name=c.item(mat).name
  if(h.live){
    option('free','Tag and release',b.release.split('.')[0]+'. '+name+' and cradle milk. No stock change.',()=>{
      c.give(mat);c.give('huntMilk');c.log(b.release)
    })
    option('breed','Send a pair to the nursery','Gain 2 cradle milk. Raise local stock by one.',()=>{
      change(f,b.id,1);c.give('huntMilk',2)
      c.log('It wakes with a panic in its eyes that passes as soon as it sees the other one. Together they knock down the fence before the gate swings open.')
    })
    option('drive','Walk it to the border','Reduce stock by one. Gain 2 blacklick and 3 coin.',()=>{
      change(f,b.id,-1);c.give('huntSalt',2);c.give('coin',3)
      c.log('You walk in shifts through the standing stones. A farmer gives you some money for supper. The beast goes on alone.')
    })
  }else{
    option('butcher','Take the forge share',name+' ×'+(1+keep)+'. Each unbroken part adds one.',()=>{
      c.give(mat,1+keep)
      c.log(keep===2?'A perfect specimen. Ulla turns the pieces in the sunlight and writes a great round O against your name.':'Ulla trims off the broken bits and buries them where she grows roses.')
    })
    option('render','Render the fat','Take 3 oil and 2 salt. Broken parts yield '+(2-keep)+' '+name+'.',()=>{
      c.give('oil',3);c.give('salt',2);c.give(mat,2-keep)
      c.log('There is enough left in the pan to fry six old onions. The smell follows you for a mile.')
    })
    for(const j of diets[b.slot]){
      const prey=land.pack[j]
      option('return'+prey,'Restore '+beasts[prey].name,'Use the remains as bait to attract two of its old prey. Take 1 blacklick.',()=>{
        change(f,prey,2);c.give('huntSalt')
        c.log('They come first to smell their old enemy and then because they cannot believe it.')
      })
    }
  }
}


