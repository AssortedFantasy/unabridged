// Shared rules within Smallbeer. Rooms use row-major indices, A1..E7.
// Stock is what's at the gate. Room piles move only on a watch or by hand.
export const gate = 2
export const row = i => Math.floor(i / 5) + 1
export const pos = i => 'ABCDE'[i % 5] + row(i)
export const around = i => [i - 5, i + 5, i - 1, i + 1].filter(j =>
  j >= 0 && j < 35 && (row(i) === row(j) || Math.abs(i - j) === 5))
export const near = i => [i, ...around(i)]
export const plus = (bag,k,n=1) => bag[k] = (bag[k] || 0) + n
export const addAll = (bag,lots) => {
  for (const [k,n] of Object.entries(lots)) plus(bag,k,n)
}
export const list = bag => Object.entries(bag).filter(([,n])=>n>0).map(([k,n])=>n+' '+k).join(', ')
export const need = (f,cost) => {
  const short = {}
  for (const [k,n] of Object.entries(cost)) if(n > f.stock[k]) short[k] = n - f.stock[k]
  return list(short) ? 'Need '+list(short)+' at C1' : ''
}
export const spend = (f,cost) => {
  for(const [k,n] of Object.entries(cost)) f.stock[k] -= n
}
export const initial = {
  meals:22, caps:3, ale:2, wood:8, blocks:10, ore:4, iron:3, gears:1,
  glass:0, silk:0, jewels:0, arms:1, salve:1, wares:0, pitch:0
}
export const issue = (f,cost,fn) => {
  spend(f,cost)
  fn()
}
export const records = (f,s) => {
  f.annals.unshift('Watch '+f.watch+' · '+s)
  if(f.annals.length>30) f.annals.pop()
}
export function page(add,f,id,label,hint='',group='Smallbeer',changes={}) {
  add(id,label,{hours:0,group,hint},()=>{f.page=id; Object.assign(f,changes)})
}
export function buy(c,add,id,label,group,bill,hint,fn,options={}) {
  const disabled = options.disabled || need(c.f,bill)
  const price = list(bill)
  add(id,label,{hours:1,group,hint:[price,hint].filter(Boolean).join(' · '),...options,disabled},
    ()=>issue(c.f,bill,fn))
}
export const rock = {
  b:['blue slate',{blocks:5},'An edge sharp enough to shave with. Useful for roof tiles and boards for writing on.'],
  r:['ochre',{blocks:3,ore:4},'Grains of rust in an old burrow. A trace of iron in every curl of the worm.'],
  w:['root mat',{wood:5,caps:2},'A whole coppice grows upside down here on the strength of a robin’s nest of soil.'],
  a:['spring',{blocks:3,glass:2},'Cold water tapping out of the wall like a pencil on a desk. Adds 1 water each watch, 3 on high water.'],
  m:['moon spar',{glass:3,jewels:1},'A streak of white fire. Inside it a ring of empty stools where the miners can see themselves sitting down to supper.'],
  l:['black fir',{wood:3,pitch:3},'The black substance comes away on the blade in a greasy poultice. Under it the grain of a forest.'],
  g:['ironstone',{ore:6,iron:1},'A grey stripe, speckled with light. Stand near it with nails in your mouth and they try to turn your head.'],
  s:['silk reef',{silk:4,caps:4},'White worms in a tangle of white bones. A worm bites and you have to unwind it from inside your sleeve.'],
  h:['hot throat',{iron:2,glass:3},'A red draft from inside the mountain. Drives a wheel on dry land. Burns off a bucket of water each watch.'],
  p:['opal',{jewels:3,blocks:3},'The colours of a storm over chalk downs, folded and put away for good.'],
  k:['unknown timber',{wood:3,iron:2},'Axed by a hand the size of a plough.'],
  t:['tor stone',{blocks:7,ore:2},'A cliff quarried once already by the sea. Five empty sockets for five enormous fingers.']
}
const pattern=['wrbrw','bwbga','krmgk','ashlb','gkpkh','lmkas','htktp']
export function mountain(c) {
  // Common seams vary. Source locations and the centre route are learnable.
  const strata=pattern.join('').split('')
  for(const d of [1,3,5,6]) {
    const loose=[0,1,2,3,4].map(i=>i+d*5).filter(i=>i%5!==2 && !'ahk'.includes(strata[i]))
    for(let n=loose.length-1;n>0;n--) {
      const i=loose[n], j=loose[c.rand(n+1)]
      ;[strata[i],strata[j]]=[strata[j],strata[i]]
    }
  }
  return strata.map((type,i)=>({
    type,cut:[1,2,3,7].includes(i),site:({1:'beds',2:'hall',3:'kitchen',7:'garden'})[i]||'',
    wet:0,ruin:false,closed:false,post:false,plug:false,rails:false,hook:false,
    vein:3+row(i),pile:{},order:'',strain:0,trim:'',trap:'',stocked:false
  }))
}
// name, build cost, description. Shop orders in work.mjs.
export const plans = {
  hall:['Common table',{},'A water chute protects the gate. Ten haul loads and two beds.'],
  beds:['Family rooms',{blocks:2,wood:2},'Four beds. Twice the comfort of sleeping at the table. Keep away from noise.'],
  kitchen:['Pastry bench',{blocks:2,wood:1},'Cook caps into meals or brew ale. More trays by a hot throat or forge.'],
  garden:['Parasol beds',{blocks:2},'Grow edible mushrooms. Damp rooms, springs and neighbours with gardens help.'],
  grove:['Cablewood lot',{blocks:1,wood:2},'Grow beams or tap pitch. Loves water. A grove beside a bed holds back noise.'],
  mill:['Silk house',{wood:2,blocks:1},'Feed caps to worms or boil salve. A native silk reef spins free.'],
  hospice:['Bath ward',{glass:1,blocks:2},'Dress two wounds each watch, no staff. Water helps.'],
  pit:['Cutting face',{wood:2},'Work the remaining seam or quarry common blocks indefinitely. Loud.'],
  kiln:['Forge',{blocks:3,ore:2},'Smelt bars and glass. Heat saves fuel. Loud.'],
  shop:['Turning shop',{blocks:2,iron:1},'Assemble gears and arms. Loud.'],
  studio:['Fine bench',{glass:1,wood:2},'Make ornaments for trade, with a premium on natural spar or opal.'],
  library:['Design house',{glass:2,wood:2},'Teach new workers and earn drawings for inventions.'],
  store:['Goods yard',{blocks:2,wood:1},'Neighbours ship directly to stock. Adds four haul loads.'],
  motor:['Tide wheel',{iron:2,wood:2},'Steam or water in this room powers machines here and along connected rails.'],
  pump:['Screw pump',{gears:1,wood:2},'Drains one here and all adjacent each watch, three with power. Works under water.'],
  keep:['Fighting step',{blocks:4,iron:1},'Houses two. Extra defence in reach, better guard training.'],
  pub:['Public house',{wood:3,glass:1},'A table for kin to patch things up. Lifts spirits with ale. Draws extra visitors.'],
  court:['Echo gallery',{blocks:5,silk:1,jewels:1},'Improves sleep nearby. Display family pieces and settle grievances.']
}
export const sections = {
  home:['beds','kitchen','garden','grove','mill','hospice'],
  industry:['pit','kiln','shop','studio','library','store'],
  works:['motor','pump','keep','pub','court']
}
export const intact = r=>r.cut&&!r.ruin&&!r.closed
export const walk = r=>intact(r)&&r.wet<3
// Only pathfinding and raids use roads. Roof span, gravity, noise,
// mining, guard range and pumps still use physical neighbours.
export const roads=(rooms,i)=>rooms[i].alley===undefined?around(i):[...around(i),rooms[i].alley]
export function route(rooms,start=gate,pass=walk) {
  const dist={[start]:0},q=[start]
  for (const i of q) for(const j of roads(rooms,i)) if(!(j in dist) && pass(rooms[j],j)) {
    dist[j]=dist[i]+1
    q.push(j)
  }
  return dist
}
export function powered(f) {
  const on=new Set()
  const belt=f.kennel?.ways?.bolt
  for(const [i,r] of f.rooms.entries()) if(intact(r)&&((r.site==='motor'&&(r.wet||r.type==='h'||r.hook))||(r.rig==='vane'&&f.wind>=2))) {
    on.add(i)
    for(const j of on){
      if(belt?.includes(j)&&belt.every(n=>intact(f.rooms[n])))for(const n of belt)on.add(n)
      for(const k of around(j))if(intact(f.rooms[k])&&f.rooms[k].rails)on.add(k)
    }
  }
  return on
}
export const active = (f,kind,dist=route(f.rooms)) => Object.keys(dist).map(Number).filter(i=>f.rooms[i].site===kind)
export const workers = f=>f.people.filter(p=>!p.away)
// The desk, new households and actual sleepers all count the same berths.
export function berths(f,dist) {
  const stations=f.line?.stations||[]
  const atGate=2+(stations.some(r=>r.case==='crypt')?2:0)+
    (f.line?.rule==='company'?stations.filter(r=>r.road>=2).length:0)
  return [...active(f,'beds',dist).flatMap(i=>[i,i,i,i]),
    ...active(f,'keep',dist).flatMap(i=>[i,i]),...Array(atGate).fill(gate)]
}
export const beds = (f,dist) => berths(f,dist).length
export const mood = (p,n)=>p.morale=Math.max(0,Math.min(10,p.morale+n))
export const hurt = (p,n=2)=>{p.hurt=Math.min(6,p.hurt+n);mood(p,-2)}
export const tide = f=>(f.watch+1)%6===0
export const height = f=>f.rooms.filter(r=>r.cut).length
export function span(f,i) {
  const r=f.rooms[i]
  if(i===gate||!intact(r)||r.post||r.site==='keep')return 0
  let load = around(i).filter(j=>intact(f.rooms[j])).length
  if(row(i)>=4)load++
  if(r.wet>=2||r.site==='pit')load++
  if(around(i).some(j=>intact(f.rooms[j])&&f.rooms[j].post))load--
  if(f.tech.arch)load--
  return Math.max(0,load-3)
}
export const frontier = (f,i,dist) => around(i).some(j=>j in dist)
export function short(f,i,dist,on) {
  const r=f.rooms[i]
  if(!r.cut) return frontier(f,i,dist)||f.survey ? rock[r.type][0] : '?'
  return [r.ruin?'rubble':r.closed?'sealed':r.site?plans[r.site][0]:'open',
    r.post?'post':'',r.wet?'~'+r.wet:'',on.has(i)?'power':'',
    r.strain?'cracks':span(f,i)?'risk':'',!(i in dist)&&walk(r)?'cut off':''].filter(Boolean).join(' ')
}
