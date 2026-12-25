import { workers,mood,hurt,active,list,plus,addAll,buy } from './rules.mjs'
import { towns,branches,trained,account,trust,unrest,limit,chose } from './offices.mjs'
import { climateAt,length,climateText } from './road.mjs'
import { imports } from './patterns.mjs'
import { level } from './work.mjs'

export function capacity(f) {
  const L=f.line
  return 1+active(f,'store').length+branches(L).filter(r=>r.road>=3).length+
    Math.floor(trained(L).length/2)+(L.rule==='league'?2:0)
}
const service={
  staple:['Provision carts',{meals:4,wood:1},3,2,'Supply the host town. Gain trust and a local reserve.'],
  fair:['Fair goods',{wares:2},14,0,'Sell wares. Three more silver in autumn.'],
  load:['Ore train',{ore:4},8,1,'Bring back twice the stock.'],
  show:['Exhibition',{jewels:1,silk:1},10,2,'Bring back three local imports. Improves relations.'],
  guard:['Armed levy',{arms:2},18,-2,'Force a requisition without paying. Adds unrest on arrival.']
}
const profile={fast:'Express',steady:'Wagon train',cautious:'Convoy escort'}
const label=b=>service[b.type][0]+' · '+towns[b.to].name
const mission=b=>b.phase==='in'?'homebound':'outbound'
export function stoppage(L,i) {
  let j=i
  while(j>0) {
    if(L.stations[j].anger>=6)return j
    j=towns[j].parent
  }
  return 0
}
function leader(f,b) {
  return f.people.find(p=>p.id===b.hand&&p.job==='runner')
}
function incidence(c,b) {
  const f=c.f,L=f.line,r=L.stations[b.to],i=b.to
  const w=climateAt(c,i),t=towns[i],p=leader(f,b)
  const hard=w.storm?5:w.frost||w.heat||w.fog||w.wet?3:1
  const seasonal=w.season==='winter'&&['pass','steppe'].includes(t.grade)?2:
    w.season==='spring'&&t.grade==='bog'?1:0
  const help=(i===1&&w.rain&&chose(L,'common')?5:0)+(t.grade==='pass'&&chose(L,'summit')?2:0)
  const margin=hard+seasonal+(b.speed==='fast'?2:b.speed==='cautious'?-2:0)+Math.floor(r.anger/2)
    -r.road-help-(p?1+Math.floor(level(p,p.best)/2):0)-b.kit-(r.shop==='stable'?2:0)
  return {w,risk:limit(margin,0,8)}
}
function pace(b) {
  return b.speed==='fast'?2:1
}
function charges(L,i) {
  // An imperial toll is paid to the company, trade between compacts exempt.
  const r=L.stations[i]
  return r.mode==='grant'?4:r.mode==='branch'?2:0
}
export function logistics(c,i) {
  const L=c.f.line,w=climateAt(c,i)
  return 'Convoys '+L.convoys.length+'/'+capacity(c.f)+' · '+length(L,i)+' watches each way · '+climateText(w)+
    '. Company pays silver from the treasury. Costs in goods use C1. A carter assigned here still eats but does no work at home.'
}
export function dispatch(c,add) {
  const f=c.f,L=f.line,i=L.at,r=L.stations[i]
  const blocked=stoppage(L,i),reason=blocked?'Picket at '+towns[blocked].name:L.convoys.length>=capacity(f)?'Build a Goods yard or await a return':''
  const wage=L.policy==='cautious'?5:L.policy==='fast'?3:1
  for(const [type,[name,bill,base,,hint]] of Object.entries(service)) {
    if(type==='guard'&&r.mode!=='grant')continue
    buy(c,add,'send'+type,name,'Dispatch',bill,wage+' treasury. Base receipts '+base+'. '+hint,()=>{
      const b={serial:++L.serial,to:i,type,speed:L.policy,left:length(L,i),phase:'out',stuck:'',
        loss:0,hand:-1,kit:0,pay:0}
      L.convoys.push(b);L.money-=wage;L.page='fleet';L.edit=b.serial
      account(L,label(b)+' dispatched.');c.log('A boy chalks the number '+b.serial+' on the tailboard and the wagons start.')
    },{disabled:reason||(L.money<wage?'Need '+wage+' treasury':''),hours:1})
  }
  for(const [k,name] of Object.entries(profile))if(k!==L.policy)add('drive'+k,name,{hours:0,group:'Set dispatch policy',hint:k==='fast'?'Two steps, +2 risk.':k==='cautious'?'One step, −2 risk.':'One step. Lowest cost.'},()=>{
    L.policy=k;c.log('New orders for future captains. '+name+'.')
  })
}
const obstacles={
  bog:['Axle down','Axles sunk in peat. The loads are still dry.','Leaf',{wood:2}],
  pass:['Whiteout','No sign of the markers beyond the first cairn.','Box',{meals:3}],
  river:['Broken tackle','The pulley has torn away from the head of the mast.','Rope',{pitch:1}],
  steppe:['Stampede','The lead animals took off in the dark, trailing their stakes.','Bell',{ale:1}]
}
function detach(f,b,safe=true) {
  const p=leader(f,b)
  if(!p)return
  p.job='free';mood(p,safe?2:-1);if(!safe)hurt(p,1)
  if(safe&&level(p,p.best)<4)plus(p.skills,p.best,2)
}
function drop(f,b,safe) {
  detach(f,b,safe)
  f.line.convoys=f.line.convoys.filter(q=>q!==b)
}
export function fleetText(c) {
  const L=c.f.line, b=L.convoys.find(q=>q.serial===L.edit)
  if(!b)return 'No convoy selected. Assign a household captain or fit the wagons with spare parts before they set out.'
  const {w,risk}=incidence(c,b),p=leader(c.f,b),block=stoppage(L,b.to)
  return [label(b)+' · '+mission(b)+' · '+b.left+' stages left · '+profile[b.speed]+'.',
    climateText(w)+' · chance of incident '+risk+'/10 next watch. '+(p?'Captain '+p.name+'. ':'')+'Protection '+b.kit+'/4. Losses '+b.loss+'.',
    block?'Route picketed at '+towns[block].name+'. Settle the stoppage there.':'',
    b.stuck?obstacles[b.stuck][1]:''
  ].filter(Boolean).join(' ')
}
export function fleet(c,add) {
  const f=c.f,L=f.line,b=L.convoys.find(q=>q.serial===L.edit)
  for(const q of L.convoys)if(q!==b)
    add('cart'+q.serial,'№ '+q.serial+' · '+label(q),{group:'On the road',hours:0,
      hint:mission(q)+' · '+(q.stuck?obstacles[q.stuck][0]:q.left+' stages')},()=>{L.edit=q.serial})
  if(!b)return
  if(b.stuck) {
    const [name,,part,bill]=obstacles[b.stuck]
    const help=(n,text)=>{
      b.stuck='';b.kit=Math.min(4,b.kit+1);b.loss+=n
      c.log(text+' One more protection for the journey.')
    }
    buy(c,add,'assist','Send relief',name,bill,'No cargo lost.',()=>help(0,'The footsteps of the relief team are visible half a mile off.'))
    add('supply','Deliver a spare', {hours:1,group:name,cost:{['vault'+part]:1},hint:'No loss. Earn two silver.'},()=>{
      L.money+=2;help(0,'The new piece fits first time. A good sale.')
    })
    add('jettison','Eat into the cargo',{group:name,hint:'Lose four silver of the return. No stock cost.'},()=>help(1,'The team break the seals.'))
  }
  if(b.kit<4)for(const part of ['Pin','Wick','Dial'])if(c.has('vault'+part))
    add('spare'+part,'Carry '+c.item('vault'+part).name,{group:'Fittings',cost:{['vault'+part]:1},hint:'+2 protection, up to four.',hours:0},()=>{
      b.kit=Math.min(4,b.kit+2);c.log('A spare tucked into the space above the axle.')
    })
  const captain=leader(f,b)
  if(captain&&b.appointed===f.watch)
    add('standdown','Stand down '+captain.name,{group:'Convoy captain',hours:0,hint:'Return to relief before the horn. The convoy loses this captain’s protection.'},()=>{
      captain.job='free';b.hand=-1
      c.log(captain.name+' hands back the post bag and joins the relief list.')
    })
  if(!captain)for(const p of workers(f))if(!p.hurt&&p.job!=='runner')
    add('captain'+p.id,'Appoint '+p.name,{group:'Convoy captain',hours:0,hint:'Leaves current job until return. Reduces risk by '+(1+Math.floor(level(p,p.best)/2))+'.'},()=>{
      for(const old of L.convoys)if(old.hand===p.id)old.hand=-1
      b.hand=p.id;b.appointed=f.watch;p.job='runner';c.log(p.name+' asks for the post bag. There may be time to write on the way out.')
    })
  add('recallcart','Abandon this shipment',{group:'Dispatch',hours:1,hint:'Release the slot. Risk injury to the captain. No refund.'},()=>{
    drop(f,b,false);account(L,'Abandoned · '+label(b));c.log('The men walk home in pairs for warmth.')
  })
}
function unload(c,b) {
  const f=c.f,L=f.line,r=L.stations[b.to],t=towns[b.to],i=b.to
  if(!b.pay) {
    const [, ,base,friend]=service[b.type]
    const w=climateAt(c,i)
    b.pay=base+charges(L,i)+(i===2&&chose(L,'tariff')?3:0)+(i===6&&chose(L,'bills')?6:0)+
      (b.type==='fair'&&w.season==='autumn'?3:0)+(r.shop==='exchange'?4:0)
    if(b.type==='staple')r.supply++
    trust(r,friend)
    if(b.type==='guard'){unrest(r,3);L.taxes+=2}
    else if(r.mode==='grant'&&!friend)unrest(r,1)
    else if(friend)unrest(r,-2)
    b.phase='in';b.left=length(L,i)
    return label(b)+' unloading for '+b.pay+' treasury.'
  }
  const paid=Math.max(0,b.pay-4*b.loss)
  L.money+=paid
  const goods={...t.returns}
  if(b.type==='load')addAll(goods,t.returns)
  if(i===2&&chose(L,'ferry'))plus(goods,'ale',2)
  if(i===5&&chose(L,'rent'))plus(goods,'iron',2)
  if(chose(L,'hours'))plus(goods,'meals',2)
  if(chose(L,'chart'))plus(goods,'drawings')
  if(r.shop==='works')plus(goods,'gears')
  addAll(f.stock,goods)
  const count=(b.type==='show'?3:1)+(i===4&&chose(L,'markers')?2:0)
  c.give(imports[i-1],count)
  r.trips++;drop(f,b,true)
  if(L.stations.slice(1).every(x=>x.trips))c.mark('freight','Brought freight home from seven markets')
  return label(b)+' home · '+paid+' treasury, '+list(goods)+', '+count+' '+c.item(imports[i-1]).name+'.'
}
export function fleetWatch(c) {
  const f=c.f,L=f.line,notes=[]
  for(const b of [...L.convoys]) {
    if(b.stuck||stoppage(L,b.to))continue
    const {w,risk}=incidence(c,b)
    if(c.rand(10)<risk) {
      const r=L.stations[b.to]
      if(r.supply>0){r.supply--;notes.push('Expended one reserve at '+towns[b.to].name+'.')}
      else {
        b.stuck=towns[b.to].grade
        notes.push('№ '+b.serial+' · '+obstacles[b.stuck][0]+'. Send relief from Dispatches.')
        continue
      }
    }
    b.left-=pace(b)
    if(b.left<=0)notes.push(unload(c,b))
  }
  for(const s of notes)account(L,s)
  return notes
}
