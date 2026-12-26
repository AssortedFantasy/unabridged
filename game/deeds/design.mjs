import {adj,arr,sites,current,rooms,cell,label,active,count,fittings,vacant,residents,staffed,
  tile,title,tags,hasAny,nav,link,pages,free,clamp,owned,mark} from './base.mjs'
import {service as near,landing,clearLines,reachable} from './routes.mjs'

export const supplies={
  frame:['Wood or bamboo','wood timber hardwood softwood bamboo',2],
  stone:['Stone or brick','stone rock brick slate limestone marble basalt granite block',3],
  metal:['Metal or ore','metal ore iron steel bronze alloy copper',3],
  mat:['Canvas or thatch','textile cloth canvas reed fiber',1],
  finish:['Glass or glazed tile','glass tile ceramic gem crystal',2]
}
const consumables=['frame','stone','metal','mat','finish']
const hard=['frame','stone','metal']
const bonds={
  hall:hard,bed:consumables,stove:['stone','metal'],cistern:['stone','metal','finish'],
  bath:['frame','stone','finish'],bench:hard,shop:consumables,plot:['frame','mat','stone'],
  class:consumables,stable:['frame','stone','mat'],common:consumables,sick:['frame','mat','finish']
}
export function classify(c,k,which=consumables) {
  return which.find(group=>hasAny(c,k,supplies[group][1]))
}
const validItem=(c,k)=>!c.wears(k) && k!=='key' && k!=='coin'
export const decorate='furnishing rug bedding cushion curtain tapestry art luxury garment plant flower tool book paper wool textile cloth glass ceramic medicine tea lamp instrument idol weapon blade'
const grade=(c,k,key)=>Math.min(5,supplies[key][2]+Number(hasAny(c,k,'hardwood granite marble steel silk slate brick tile canvas'))+Number(c.rank('craft')>=4 || owned(c,'maskLevel')))
const filter=(c,group)=>Object.keys(c.state.bag).filter(k=>validItem(c,k)&&hasAny(c,k,supplies[group][1]))
const roomName=(h,i)=>tile(i)+' · '+(h.plan[i].nickname?h.plan[i].nickname+' · ':'')+label(h.plan[i])
const publicFront=i=>i>=6
const sky=i=>i<=2 || i%3!==1
const corner=(c,r)=>fittings(c,r,'art luxury tapestry flower plant ceramic glass')
export function comfort(c,h,i) {
  const r=h.plan[i]
  if(!active(r)) return {n:0,list:['Closed for repairs']}
  const list=[]
  let value=1
  function add(ok,n,label){if(ok){value+=n;list.push(label+' '+(n>0?'+':'')+n)}}
  const hazard=sites[h.at][3]
  add(r.grade>=3,1,'solid walls')
  add(i<3||landing(h,i),1,'morning light')
  add(fittings(c,r,'cloth textile wool bedding cushion'),1,'soft furnishings')
  add(fittings(c,r,'bedding'),1,'proper bedding')
  add(corner(c,r),1,'decoration')
  add(corner(c,h.plan[7]),1,'welcoming hall')
  add(near(h,i,'stove'),hazard==='cold'?2:1,'kitchen wall')
  add(near(h,i,'bath')||near(h,i,'common'),1,'amenity')
  add(staffed(h,2),1,'housekeeper')
  add(h.projects.includes('garden'),1,'allotments')
  add(r.wear>=2,-1,'disrepair')
  add(residents(h).length>=3&&!count(h,'common'),-1,'crowded')
  const loud=near(h,i,'bench')||near(h,i,'stable')||hazard==='noise'&&publicFront(i)
  add(loud&&!fittings(c,r,'rug curtain tapestry'),-2,'noise')
  add(hazard==='cold'&&!near(h,i,'stove')&&!fittings(c,r,'wool bedding'),-1,'cold')
  return {n:clamp(value,0,12),list}
}
export function features(c,h,i) {
  const r=h.plan[i],k=r.kind
  if(!active(r)) return 'Closed. Repair before the next rent day.'
  if(k==='bed') {
    const {n,list}=comfort(c,h,i)
    return 'Comfort '+n+' · base 1'+(list.length?' · '+list.join(', '):'')
  }
  const level=effects(c,h)
  return ({
    hall:corner(c,r)?'Welcoming · +1 comfort for all beds.':'Add art, glass, a plant or a luxury for +1 comfort in all beds.',
    stove:'Heat reaches beds sharing a wall. '+(near(h,i,'plot')?'Fresh garden supply.':'A garden next door adds a meal.'),
    cistern:'Water reaches the whole site. Baths and gardens beside this room get extra supply.',
    bath:near(h,i,'cistern')?'Enough water to sell baths to the neighbours.':'Build an adjoining cistern to sell baths.',
    bench:'Total workshop output: '+level.stock+' per week. Tools or the smith add more.',
    shop:'Shops can move '+level.sales+' goods per week. '+(publicFront(i)||landing(h,i)?'Street access.':'Off the lane.'),
    plot:'Weekly food for the estate: '+level.food+'. Grow a garden by a cistern for extra meals.',
    class:'Teaching strength '+level.study+'. Fit books or paper. A paid tutor adds two.',
    stable:publicFront(i)||landing(h,i)?'Street access. Takes overnight traffic.':'No access to the lane for teams.',
    common:'A gathering place. Crowding penalties cease. Good for supper and a public meeting.',
    sick:'Care strength '+level.care+'. Combine with a wash room for better results.'
  })[k]
}
export function effects(c,h) {
  const s=sites[h.at]
  let stock=0,food=0,study=0,care=0,sales=0,trade=0,protection=0
  if(c.f.finished===2)food++ // Number five's shared kitchen also supplies future addresses.
  h.plan.forEach((r,i)=>{
    if(!active(r)) return
    switch(r.kind) {
      case 'bench':stock+=1+Number(fittings(c,r,'tool metal'))+Number(near(h,i,'shop'));break
      case 'stove':food+=1+Number(near(h,i,'plot'));break
      case 'plot':food+=1+Number(near(h,i,'cistern'))+Number(fittings(c,r,'flower plant'));break
      case 'shop':sales+=1+Number(publicFront(i)||landing(h,i))+Number(fittings(c,r,'luxury art'));break
      case 'stable':trade+=publicFront(i)||landing(h,i)?s[2]+1:0;break
      case 'class':study+=1+Number(fittings(c,r,'paper book'));break
      case 'sick':care+=1+Number(fittings(c,r,'medicine'))+Number(near(h,i,'bath'));break
      case 'bath':trade+=near(h,i,'cistern')?s[2]:0;care++;break
      case 'cistern':protection+=Number(s[3]==='dry'||s[3]==='water')*2;break
    }
  })
  if(staffed(h,0)) protection++
  if(staffed(h,1) && stock) stock+=2
  if(staffed(h,3)) food+=3
  if(staffed(h,4) && study) study+=2
  if(staffed(h,5)) care+=2
  if(staffed(h,6) && sales) sales+=2
  if(h.projects.includes('drain')) protection+=2
  if(h.projects.includes('road') && sales) sales++
  return {stock,food,study,care,sales,trade,protection}
}
// Check at opening and again after wages, when a worker can stand down.
export function venueIssue(h,e,key=h.venue) {
  if(key==='inn'&&(!count(h,'stove')||!vacant(h).length))return 'Kitchen and spare bed required'
  if(key==='hospital'&&e.care<2)return 'Need 2 care'
  if(key==='college'&&e.study<2)return 'Need 2 teaching'
  return ''
}
function planText(h) {
  return 'Back · A / B / C\n'+arr(3,y=>arr(3,x=>{
    const i=y*3+x,r=h.plan[i]
    return tile(i)+' '+(r?(active(r)?'':'!')+label(r)+(r.lease?'*':''):'—')
  }).join('   /   ')).join('\n')+'\nLane · B3 is the door. * let · ! shut'
}
export function planScene(c) {
  if(c.f.menu==='salvage') return 'Use the old mill’s salvage pile for basic materials. A long day also puts coin in your purse.'
  const f=c.f,h=current(c),r=h.plan[f.room],loc=tile(f.room)
  if(f.menu==='layout') return planText(h)+'\nChoose a room or an empty plot next to a room. Walls carry heat and sound horizontally and vertically.'
  if(f.menu==='purpose') return loc+' · Choose what to build. Materials make up the walls and stay there. You can recover furniture when you rebuild.'
  if(f.menu==='supply') return loc+' · '+rooms[f.kind][0]+'. Choose a family of materials. Each build uses one piece. Craft 4 or the glass level adds 1 strength.'
  if(f.menu==='material') return loc+' · '+rooms[f.kind][0]+' · '+supplies[f.filter][0]+'. Only loose materials appear. Remove worn gear first. High strength resists wear.'
  if(f.menu==='fit') return loc+' · Place up to two items. Furniture stays here until you take it back. Worn gear must come off first.'
  if(!r) return planText(h)
  return roomName(h,f.room)+' · '+title(c,r.material)+' · strength '+r.grade+' · wear '+r.wear+'/4\n'+
    (r.things.map(k=>title(c,k)).join(' and ')||'Unfurnished')+'\n'+features(c,h,f.room)
}
function reclaim(c,r) {
  for(const k of r.things) c.give(k)
  if(r.things.length) c.log('You stack the furnishings in the lane and take them back into your keeping.')
}
function build(c,k,grade) {
  const f=c.f,h=current(c),i=f.room
  if(h.plan[i]) reclaim(c,h.plan[i])
  h.plan[i]=cell(f.kind,k,grade)
  f.industry++; c.xp('craft',2)
  c.log('You set a line from an old nail at the door. By the time you take it down the '+label(h.plan[i]).toLowerCase()+' stands square on the plot.')
  if(h.plan.every(Boolean) && mark(c,'built','Closed the last gap on a nine-room plot')) {
    c.give('deedsRule');c.log('The joiners present a folding rule. There is a short length of brass at either end where it takes the wear.')
  }
  if(new Set(h.plan.filter(Boolean).map(x=>x.material)).size>=5) mark(c,'mix','Built with five different materials')
  nav(f,'tile')
}
function design(c,add) {
  const f=c.f,h=current(c),i=f.room
  if(f.menu==='purpose') {
    Object.entries(rooms).forEach(([kind,[name,text]],n)=>{
      if((kind==='hall')!==(i===7)) return
      add('plan'+kind,name,{...free,group:n<=6?'Living rooms':'Work and public rooms',hint:text,
        disabled:current(c).miss>=2?'Missed two instalments. Pay the mortgage.':current(c).landlord?.arrears>=6?'Deal with head rent arrears.':kind==='plot'&&!sky(i)?'A garden needs an outside edge':''},()=>nav(f,'supply',{kind}))
    })
  } else if(f.menu==='supply') {
    for(const family of bonds[f.kind]) {
      const items=filter(c,family)
      add('use'+family,supplies[family][0],{...free,group:'Choose a material',
        hint:'Base strength '+supplies[family][2]+'. '+items.length+' suitable kinds held.',disabled:items.length?'':'No loose pieces'},()=>nav(f,'material',{filter:family}))
    }
    link(c,add,'salvage','Find salvaged materials','salvage','Work for wood, ore or cloth.','Out of stock')
  } else {
    pages(c,add,filter(c,f.filter),k=>{
      const g=grade(c,k,f.filter)
      add('build'+k,'Build with '+title(c,k),{cost:{[k]:1},hours:Math.max(2,8-c.rank('craft')-Number(staffed(h,0))*2),
        hint:'Strength '+g+'.'+(h.plan[i]?' Replace the existing walls. Keep all furnishings.':''),group:'Raise walls'},()=>build(c,k,g))
    })
  }
}
function furnish(c,add) {
  const h=current(c),f=c.f,r=h.plan[f.room]
  const supply=Object.keys(c.state.bag).filter(k=>validItem(c,k)&&hasAny(c,k,decorate))
  pages(c,add,supply,k=>{
    const sample={...r,things:[...r.things,k]}
    const margin=r.kind==='bed'?' Comfort after: '+comfort(c,{...h,plan:h.plan.map(v=>v===r?sample:v)},f.room).n+'.':''
    add('fit'+k,'Install '+title(c,k),{cost:{[k]:1},group:'Furnishings',hint:tags(c,k).filter(t=>decorate.split(' ').includes(t)).join(', ')+'.'+margin},()=>{
      r.things.push(k); c.log('You make a place for the '+title(c,k).toLowerCase()+'.')
      if(count(h,'bed') && h.plan.some((v,i)=>v?.kind==='bed'&&comfort(c,h,i).n>=7)) mark(c,'comfort','Made a bedroom worth coming home to')
      nav(f,'tile')
    })
  })
  if(!supply.length) add('none','No loose furnishings',{disabled:'Bring cloth, a tool, art, a plant or a household textile.'},()=>{})
}
export function salvage(c,add) {
  for(const [k,hours] of [['wood',3],['ore',4],['cloth',5]]) add('rescue'+k,'Reclaim '+title(c,k).toLowerCase(),{
    group:'Day work',hours,hint:'Take one piece home.'},()=>{
    c.give(k); c.xp('craft',1)
    c.log(({wood:'A nail bent into the grain costs you a good half hour.',ore:'You sort the old mill ballast and pick out a lump of ironstone.',cloth:'You wash and cut the sound part from a torn blind.'})[k])
  })
  add('labour','Haul rubble all day',{group:'Day work',hours:8,hint:'Four coin to your purse.'},()=>{
    c.give('coin',4);c.log('The forewoman checks your barrow for a false bottom. She pays you on the nail.')
  })
}
export function plan(c,add) {
  const f=c.f,h=current(c),i=f.room,r=h.plan[i]
  if(f.menu==='layout') {
    h.plan.forEach((v,n)=>{
      const ok=adj(n).some(k=>h.plan[k])
      add('tile'+n,v?roomName(h,n):tile(n)+' · Build',{...free,group:n<3?'Back':n<6?'Middle':'Lane',
        hint:v?'Strength '+v.grade+' · wear '+v.wear+'/4'+(v.lease?' · occupied':''):'Choose a new room.',
        disabled:!v&&!ok?'Build next to an existing room':''},()=>nav(f,v?'tile':'purpose',{room:n}))
    })
    return
  }
  if(['purpose','supply','material'].includes(f.menu)) return design(c,add)
  if(f.menu==='fit') return furnish(c,add)
  if(r.wear>0) {
    add('patch','Patch the walls',{cost:{wood:1},hours:3,group:'Upkeep',hint:'Remove all wear.'},()=>{
      r.wear=0; c.xp('craft',1); c.log('You clean out the rot, lay a piece of sound timber and pin it in.')
    })
    add('labourFix','Work off the repair bill',{hours:9,group:'Upkeep',hint:'Spend a day for the builder to clear all wear.'},()=>{
      r.wear=0; c.log('Your palms blister. The building is sound.')
    })
  }
  if(r.things.length<2) link(c,add,'fit','Place furnishings','fit','Use loose items in your pack.','Interior')
  link(c,add,'routes','Alter doors, services and exits','routes','Name a room, add a gallery, run pipes or build an outside landing.','Interior')
  r.things.forEach((k,n)=>add('take'+n,'Take back '+title(c,k)+' ('+(n+1)+')',{group:'Interior'},()=>{
    r.things.splice(n,1); c.give(k); c.log('You carry it outside. A clean mark is left against the wall.')
  }))
  if(r.lease) link(c,add,'contact','Call on the tenant','tenant','Discuss the tenancy.','Residents',{who:r.lease.who})
  else {
    if(r.kind==='bed' && active(r)) link(c,add,'offer','Offer this room','applicants','Meet prospective tenants.','Residents')
    link(c,add,'alter','Replace this room','purpose','Existing walls are lost when you build. Furniture comes back to you.','Construction')
    if(i!==7) add('knock','Take down the walls',{hours:4,group:'Construction',hint:'Leaves an empty plot. Recovers furniture only.',
      disabled:reachable(h,i)?'':'Would cut off another room'},()=>{
      reclaim(c,r); clearLines(h,i); h.plan[i]=null; nav(f,'layout'); c.log('For a little while the sky hangs in a room in which it was never welcome.')
    })
  }
}
