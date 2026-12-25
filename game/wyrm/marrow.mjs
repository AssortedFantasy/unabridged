// Shared anatomy, private hoard and deed ledger. No time advances in the
// valley except by the winter action. One hour outside can cover a century.
export const ages=['Hatchling','Yearling','Dragon','Whitehorn','Ancient']
export const rank=f=>ages[f.age]
export const clamp=(x,top=5,bottom=0)=>Math.min(top,Math.max(bottom,x))
export const count=o=>Object.keys(o).length
export const metals=['crowns','ivory','lenses']
export const countries=['Dun Spear','Walking Wood','Glacier Fleet']
export const mouths=['Furnace','Rime','Thunder']
export const names=['Tallow','Brine','Ram']
export const winds=['Swift','Broad','Hooked']
export const horns=['Saw','Spoon','Tine']
export const epithets=['of the Saw','of the Spoon','of Three Points']
export const name=f=>names[f.breath]+' '+epithets[f.horn]
export const price=a=>a.map((v,i)=>v?v+' '+metals[i]:'').filter(Boolean).join(', ')
export const need=(f,a)=>a.some((v,i)=>v>f.gold[i])?'Need '+price(a)+'.':''
export function pay(f,a){a.forEach((v,i)=>f.gold[i]-=v)}
export function give(f,a){a.forEach((v,i)=>f.gold[i]+=v)}
export const pile=f=>f.gold.reduce((a,b)=>a+b,0)+f.stone
export const stores=f=>'Hoard · '+f.gold.map((v,i)=>v+' '+metals[i]).join(' / ')+' + '+f.stone+' built in.'
export function tale(c,key,title){
  if(c.f.tales[key])return false
  c.f.tales[key]=title
  c.log('On the wall of your den you scratch a picture. '+title+'.')
  return true
}
export const growth=[[1,0],[4,4],[8,10],[13,18]]
export function progress(f){
  if(f.age===4)return 'Ancient · '+count(f.tales)+' carvings · hoard '+pile(f)+'.'
  const [t,g]=growth[f.age]
  return ages[f.age+1]+' at next sleep with '+count(f.tales)+'/'+t+' carvings and '+pile(f)+'/'+g+' hoard.'
}
export function ready(f){
  return f.age<4&&count(f.tales)>=growth[f.age][0]&&pile(f)>=growth[f.age][1]
}
export const blood=f=>8+2*f.age+(f.horn===1?2:0)+(f.build.armour?3:0)+(f.hatch==='shell'?2:0)
export const lungs=f=>5+(f.wing===1?2:0)+(f.build.pipe?2:0)+(f.hatch==='lung'?2:0)
export const allied=f=>Object.keys(f.houses).filter(k=>f.houses[k]===2)
export const loyal=f=>f.villages.filter(v=>v.status==='friend').length
export const has=(c,k)=>!!c.state.bag[k]
export function go(c,add,id,place,label,hint='',blocked=''){
  add(id,label,{hours:0,group:'Flight paths',hint,disabled:blocked},()=>{
    c.move(place)
    c.log(c.place(place).name+'. '+({
      wyrmDen:'Your forefeet know the way from the lip to the little patch of sunlight at the back.',
      wyrmSky:'For an instant the river reflects the entire length of you.',
      wyrmBench:'There are whiskers hanging from the roof that have been growing for nine thousand years.',
      wyrmLow:'No smoke from the chimneys. You can feel a thousand little eyes on you.',
      wyrmGold:'You walk very carefully, one forefoot at a time.',
      wyrmStar:'A cold sharp place where the stars are close enough to hear.',
      wyrmRoot:'You fold your wings twice. At every bend you can hear the stone giving under the weight of the earth.',
    }[place]||'A fold opens in the landscape.'))
  })
}
export const init=()=>({
  stage:0,breath:0,wing:0,horn:0,age:0,year:0,season:0,gold:[0,0,0],stone:0,
  tales:{},build:{},root:{},shrines:{},houses:{},kin:{},siblings:{},stories:{},songs:{},
  villages:countries.map(()=>({size:3,fear:0,status:'wild',tax:0,ward:false,year:-1})),
  marks:[],war:{},loot:{},eggs:[],cubs:[],generation:1,visits:0,crossings:{},outflow:[],funnel:0
})
