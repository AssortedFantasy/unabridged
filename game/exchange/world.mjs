import {all,ports,portName,regions,roads,groups,short,uses,useOf,mills,join,prices,change,has,scaled,show,sign} from './goods.mjs'

// positive numbers are goods offered for sale, negative numbers are new
// orders. External milestones can belong to modules not installed here.
export const ripples=[
  ['wanted:outlaw','free',{exSeal:-2,ink:-1,exBoot:-1},'Runners order new papers and walking shoes.'],
  ['wanted:haven','steppe',{exFelt:-2,exWheat:-2},'The refuge draws food and tents off the road.'],
  ['road:union','high',{exWheel:-2,exFelt:-1},'The new owners refit the mail carts.'],
  ['road:queen','steppe',{exWheel:-2,exBoot:-1,exWool:2},'Lather pays for two remount wagons every morning.'],
  ['road:canal','steppe',{exWheat:3,exBrick:-3},'The lock crews send grain back in the brick carts.'],
  ['road:wild','steppe',{exHide:-2,exMilk:3},'Drivers switch to hide harnesses for the wilder herds.'],
  ['tower:city','sun',{exBrick:-2,exWheat:-1},'A new city is buying provisions in the desert.'],
  ['tower:babel','sun',{exClay:2,exTackle:-2},'The tall tower hires every hoist within reach.'],
  ['tower:stars','sun',{exBrick:4,exClock:-1},'The upper town keeps time by imported clocks.'],
  ['tower:river','sun',{fish:5,exWheat:3,salt:-2},'The new inland sea feeds the desert.'],
  ['tower:fourth','sun',{exPaper:-3,ink:-2},'Ket prints a book in pictures.'],
  ['tower:diaspora','vine',{exWagon:-1,exFelt:-1,exBrick:2},'Forty roads carry the pieces of the stair.'],
  ['nomad:herd','steppe',{exWool:4,exHide:2},'Your drovers bring summer fleeces to market.'],
  ['nomad:seam','high',{exFelt:-2,exWax:-1},'A new market for sewing supplies opens under the world.'],
  ['nomad:peace','steppe',{exMilk:2,exGrape:2,exTar:-1},'Three hosts guarantee the safety of the grass routes.'],
  ['core:home','woods',{wood:3,exOak:1},'Rue’s crew is cutting again.'],
  ['core:post','woods',{exPaper:-2,ink:-1},'A post through the oak needs writing materials.'],
  ['deep:river','mine',{fish:2,exPlank:-2},'The tributary needs new pilings.'],
  ['deep:mill','mine',{ore:3,exCoal:-2},'The old mill reopens a deep seam.'],
  ['deep:atlas','high',{exSeal:-1,exTackle:2},'The railway hands have found a shorter way up.'],
  ['below:rescue','coast',{fish:3,salt:-2},'Fish buyers are back on the floating market.'],
  ['angle:beds','jade',{fish:4,exJar:-1},'The estuary fry beds mature.'],
  ['angle:mill','market',{bread:3,exWheat:-2},'Fluke Mill runs its second shift.'],
  ['angle:post','coast',{ink:-2,exPaper:-1},'Mouth mail is heavy this year.'],
  ['winter:spring','frost',{exWax:3,herb:2},'Beekeepers have returned to the Reach.'],
  ['winter:wood','frost',{wood:4,exPick:-1},'The two halves of the forest are one.'],
  ['winter:beam','frost',{exCure:2,exSeal:-1},'More boats are coming home through the ice.'],
  ['wheel:shops','coast',{exWheel:2,exTar:-2,iron:-1},'Rimhaven builders expand the carriage trade.'],
  ['wheel:post','free',{exWheel:-2,exPaper:-1},'The blue letter service needs spares.'],
  ['wyrm:palace','frost',{gem:-1,exBronze:-1},'The new palace needs fitting out.'],
  ['wyrm:accord','frost',{exHide:2,fish:2},'The winter compact brings meat and fish to port.'],
  ['feast:crown','market',{exWine:-2,exCheese:-2,exJar:-1},'Eight chefs compete for the best of the market.'],
  ['feast:book','market',{exPaper:-1,ink:-1},'The cooks have gone to press.'],
  ['fen:afloat','jade',{exTar:-2,rope:-2,fish:2},'A floating town trades silver fish for repairs.'],
  ['fen:compact','woods',{herb:2,exClay:2},'The living water charter protects the gathering grounds.'],
  ['colony:roads','vine',{exWheat:2,exWax:-1},'A hundred little trade roads meet in a field.'],
  ['colony:mint','free',{exCopper:-2,exBronze:-1},'The old mint is buying metal.'],
  ['hunt:cradle','woods',{exHide:-1,exMilk:-2},'Live captives need slings and feeding.'],
  ['bar:silk','free',{ink:-2,exVelvet:-2},'A new school of advocates wants robes.'],
  ['words:graduate','brass',{ink:1,exPaper:-2},'A grammar school is ordering copybooks.'],
  ['hall:sea','coast',{exOak:-2,fish:2},'A drowned holding gives up its fishing rights.']
]
const shocks=[
  ['vine',{exWheat:-6,exGrape:-5,exCure:-2},'Hail has stripped the low vines.'],
  ['jade',{fish:-6,exPlank:-4,exNail:-3},'Boats broke loose in the estuary.'],
  ['mine',{ore:-5,exCopper:-3,exTackle:-2},'A shaft has flooded below the timber line.'],
  ['woods',{wood:5,exOak:4,exPick:-2},'Windfall oak blocks the lower lanes.'],
  ['free',{exClock:-2,exWine:-4,exVelvet:-3},'An embassy arrives with forty trunks.'],
  ['high',{exCoat:-2,exCheese:-2,exCoal:-4},'The snow line has come down to the tents.'],
  ['sun',{exClay:-6,exBrick:-3,oil:-3},'The pit owners have stopped work over lamp rations.'],
  ['frost',{exCoal:-7,exTin:-3,wood:-2},'Pack ice has closed the workings.'],
  ['coast',{fish:7,exCure:3,salt:-4},'The herring are so thick a basket will take them.'],
  ['steppe',{exWool:-5,exMilk:-4,exHide:2},'Lambing losses are heavy this spring.'],
  ['brass',{exCopper:-5,exTin:-2,exClock:3},'The dock clock has been broken up for parts.'],
  ['market',{exWheat:-6,bread:-4,exBoot:-1},'Marchers on the green are buying breakfast.']
]
export const active=(c,p)=>ripples.filter(([mark,port])=>p===port&&c.done(mark))
export const season=d=>['Sowing','Long days','Harvest','Short days'][Math.floor(d/6)%4]
export function disturbance(f,d=f.day){
  const round=Math.floor((d+f.offset)/3)
  return shocks[(round*5+f.offset)%shocks.length]
}
export function alterations(c,p,d=c.f.day){
  const out={}
  const apply=obj=>{ for(const [k,n] of Object.entries(obj))out[k]=(out[k]||0)+n }
  for(const [,,obj] of active(c,p))apply(obj)
  const [at,delta]=disturbance(c.f,d)
  if(at===p)apply(delta)
  const raw=regions[p].raw
  for(const k of ['exWheat','exGrape','exFlax','exMilk','exWool','fish'])if(raw[k]){
    const seasonN=Math.floor(d/6)%4
    const n=k==='fish'?[0,2,1,-2]:k==='exMilk'||k==='exWool'?[2,1,0,-2]:[0,1,3,-2]
    apply({[k]:n[seasonN]})
  }
  return out
}
// Prices move along a marginal curve. A purchase at stock S removes unit S.
// Selling the same unit back uses S again, with the bid/ask spread against you.
const buffers=Object.fromEntries(ports.map(p=>{
  const {raw,shops,exports}=regions[p]
  return [p,Object.fromEntries(all.map(k=>[k,
    2+(raw[k]?2:0)+(exports.includes(k)?5:0)+(useOf[k]?2:0)+
      shops.reduce((n,output)=>n+(mills[output].inputs[k]||0),0)
  ]))]
}))
export function target(f,p,k){
  const t=f.towns[p]
  return buffers[p][k]+(useOf[k]&&t.need.includes(useOf[k])?5:0)+(t.orders[k]||0)+(t.health>=7&&regions[p].exports.includes(k)?2:0)
}
export const capacity=(f,p,k)=>target(f,p,k)+10+(regions[p].raw[k]||0)
export function unit(f,p,k,n,buy){
  const basis=prices[k], goal=target(f,p,k)
  const factor=Math.max(0.4,Math.min(2.6,1+(goal-n)/Math.max(5,goal)*1.25))
  const mid=Math.max(1,Math.round(basis*factor))
  const spread=1+Math.floor(mid/9)
  return buy?mid+spread:mid
}
export function quote(f,p,k,q,buy,base=f.towns[p].stock[k]||0){
  let n=0
  for(let j=0;j<q;j++)n+=unit(f,p,k,buy?base-j:base+j+1,buy)
  return n
}
export function space(f,p,k){return Math.max(0,capacity(f,p,k)-(f.towns[p].stock[k]||0))}
export function put(f,p,k,n){
  const t=f.towns[p]
  change(t.stock,{[k]:n})
  t.flow[k]=(t.flow[k]||0)+n
}
export function logbook(f,text){
  f.logs.unshift('Day '+(f.day+1)+' · '+text)
  if(f.logs.length>24)f.logs.pop()
}
export function money(f,n,note){
  if(n<0&&-n>f.balance)throw Error('Insufficient working capital')
  f.balance+=n
  if(n>0)f.revenue+=n
  else f.expense-=n
  if(note)logbook(f,sign(n)+' · '+note)
}
export function open(c){
  const f=c.f
  f.open=true; f.day=Math.floor(c.hour/24); f.offset=c.state.seed%12
  for(const [i,p] of ports.entries()){
    const {raw,shops}=regions[p]
    const stock={}
    for(const [j,k] of all.entries()){
      const base=buffers[p][k]
      let count=raw[k]?base+raw[k]+2:shops.includes(k)?base+3:Math.max(0,base-1-(i*7+j*3+f.offset)%4)
      if(p==='market'&&['bread','wood','salt','fish','iron','exWheat','cloth'].includes(k))count=base+4
      if(count)stock[k]=count
    }
    f.towns[p]={stock,bin:{},last:{},flow:{},need:[],orders:{},health:5,works:[],pledge:0,short:0,met:0,ward:'',votes:0}
  }
  logbook(f,'First opening of the books at '+portName(f.port)+'.')
}
// Passenger and freight signals use the same physical graph. All scheduled
// ETAs are locked in at dispatch. A later flood never steals a paid ticket.
function time(f,e){
  const right=f.links[e.i]
  const works=right?right.level:0
  const wet=disturbance(f)[0]
  const disruption=e.a===wet||e.b===wet
  return Math.max(3,e.hours+(disruption&&works<2?6:0)+(f.lanes[e.i]>=6?3:0)-works*2)
}
export function paths(f,origin){
  const seen=new Set(), best={[origin]:{hours:0,route:[]}}
  while(seen.size<ports.length){
    let p
    for(const q of ports)if(best[q]&&!seen.has(q)&&(!p||best[q].hours<best[p].hours))p=q
    if(!p)break
    seen.add(p)
    for(const e of roads){
      const q=e.a===p?e.b:e.b===p?e.a:''
      if(!q||seen.has(q))continue
      const hours=best[p].hours+time(f,e)
      if(!best[q]||best[q].hours>hours)best[q]={hours,route:[...best[p].route,e.i]}
    }
  }
  return best
}
export const due=h=>'day '+(Math.floor(h/24)+1)+', '+String(h%24).padStart(2,'0')+'h'
export const routeName=path=>path.route.map(i=>roads[i].label).join(' / ')
export const freight=(path,n)=>Math.max(1,Math.ceil(path.hours*n/16))
// Only arrival sales compete for public bids. A transfer between private
// warehouses never changes the quoted supply, even on the private floor.
export const atSea=(f,p,k,until=Infinity)=>f.loads.reduce((n,l)=>n+(l.to===p&&l.key===k&&l.action!=='store'&&l.eta<=until?l.n:0),0)
export function ship(f,from,to,key,n,path,hour,who,action='sell',outlay=0){
  const load={from,to,key,n,eta:hour+path.hours,who,action,outlay}
  // Faster carts overtake slower ones even when a single rest skips both
  // arrivals. Equal arrivals retain their dispatch order.
  const next=f.loads.findIndex(l=>l.eta>load.eta)
  if(next<0)f.loads.push(load)
  else f.loads.splice(next,0,load)
  for(const i of path.route){
    f.lanes[i]=(f.lanes[i]||0)+n
    if(f.links[i]&&who>=0)f.links[i].traffic+=n
  }
}
// Fixed routes and private stock clear before open bidding. No process here
// can ever take money or goods from a traveller's pockets.
export function arrive(c,h){
  const f=c.f, kept=[]
  for(const l of f.loads){
    if(l.eta>h){kept.push(l);continue}
    const {from,to,key:k,n,who,action,outlay}=l,t=f.towns[to]
    const sold=action==='store'?0:Math.min(n,space(f,to,k))
    const paid=quote(f,to,k,sold,false)
    if(sold)put(f,to,k,sold)
    if(who<0){
      if(n>sold)change(t.bin,{[k]:n-sold})
      const note=n+' '+short(k)+' at '+portName(to)
      money(f,paid,note+(sold<n?' · '+(n-sold)+' stored':''))
      f.landed+=n
      if(sold&&paid>outlay)f.sales[to]=true
      if(Object.keys(f.sales).length>=6)c.mark('six','Sold into six markets by freight')
    }else{
      const m=f.merchants[who]
      m.cash+=paid; m.gain+=paid-outlay; m.last=short(k)+' · '+portName(from)+' to '+portName(to)+' · '+sign(paid-outlay)
      if(sold<n){
        // Local merchants sell surplus to farms outside the exchange at salvage value.
        const salvage=Math.floor((n-sold)*prices[k]/3); m.cash+=salvage; m.gain+=salvage
      }
    }
  }
  f.loads=kept
}
export const firms=[
  ['Agna Pell','Grain boats',[0,1],'Her old boat heels to port. Agna sits on the high side to talk, keeps one eye on the ducks and can hear an error in a column of figures read aloud.'],
  ['Cor Tal','Pit train',[3,4],'He used to push tubs in the Delve. He still takes off his hat when a train comes out, even an empty one.'],
  ['Lev of Three Stairs','Blue bales',[2,5],'A buyer for forty weavers, with cutting shears in a case on his belt. It is hard to say anything to Lev without him edging over to look at your seams.']
]
export const merchantState=()=>firms.map(()=>({cash:160,gain:0,daily:0,last:'No receipts yet',units:0,share:false,paid:0,bail:0,friend:0}))
// At each dawn each shipping house considers one cargo at each of four
// districts. Score on the expected price after cargo already on the water.
// A low stock of food can outrank a more profitable shipment of finery.
function agents(f,h){
  for(let n=0;n<ports.length;n++){
    const p=ports[(n+f.day)%ports.length], t=f.towns[p]
    const j=(n+Math.floor(f.day/3))%3, m=f.merchants[j]
    const routes=paths(f,p)
    for(let turn=0;turn<2;turn++){
      let best,score=0
      for(const cat of firms[j][2])for(const k of groups[cat][1]){
        const count=t.stock[k]||0
        const spare=count-Math.max(1,Math.floor(target(f,p,k)/2))
        if(spare<=0)continue
        const ask=unit(f,p,k,count,true)
        for(const q of ports){
          if(q===p)continue
          const dest=f.towns[q]
          const base=(dest.stock[k]||0)+atSea(f,q,k)
          const hungry=dest.need.includes(useOf[k])
          const qty=Math.min(m.friend>=3?6:4,spare,target(f,q,k)-base)
          if(qty<=0||unit(f,q,k,base+1,false)<=ask&&!hungry)continue
          for(let size=1;size<=qty;size++){
            const cost=quote(f,p,k,size,true)+freight(routes[q],size)
            if(cost>m.cash)break
            const bid=quote(f,q,k,size,false,base)
            const value=bid-cost+(hungry?size*(f.charter==='mutual'||j===0&&f.flags.grain?5:2):0)
            if(value>score){best={q,k,size,cost};score=value}
          }
        }
      }
      if(!best)break
      const {q,k,size,cost}=best
      m.cash-=cost;m.units+=size
      put(f,p,k,-size)
      ship(f,p,q,k,size,routes[q],h,j,'sell',cost)
    }
  }
}
function working(f,p){
  const t=f.towns[p],r=regions[p],delta=alterationsFor(f,p)
  t.flow={};t.orders={}
  // A shut yard puts its hands to local subsistence. Mutual aid overcomes
  // a long embargo, but never fills the high-value lines.
  if(t.short>=2){
    const relief={food:['bread',6],fuel:['wood',5],clothing:['cloth',3],tools:['knife',2]}
    for(const group of t.need){
      const [k,n]=relief[group]
      put(f,p,k,Math.min(space(f,p,k),n))
    }
  }
  for(const [k,v] of Object.entries(delta)){
    if(v<0)t.orders[k]=Math.min(8,-v)
  }
  // Perishables above normal requirements spoil in the public yard.
  for(const k of ['exMilk','fish','exGrape']){
    const waste=Math.max(0,Math.floor(((t.stock[k]||0)-target(f,p,k))/3))
    if(waste&&!t.ice)put(f,p,k,-waste)
  }
  for(const k of new Set([...Object.keys(r.raw),...Object.keys(delta)])){
    let n=(r.raw[k]||0)+Math.max(0,delta[k]||0)
    if(t.health<=1&&n>1)n=Math.ceil(n*0.75)
    else if(t.health>=7&&n>0)n++
    if(n>0)put(f,p,k,Math.min(space(f,p,k),n))
  }
  for(const k of r.shops){
    const {inputs,yieldN}=mills[k]
    if((t.stock[k]||0)>=target(f,p,k)+4||!has(t.stock,inputs))continue
    if(t.health<=1&&f.day%2&&!uses.food.includes(k))continue
    for(const [input,n] of Object.entries(inputs))put(f,p,input,-n)
    put(f,p,k,Math.min(yieldN,space(f,p,k)))
  }
  // An external order may reduce this day's harvest, or consume old stocks.
  for(const [k,n] of Object.entries(t.orders))put(f,p,k,-Math.min(n,t.stock[k]||0))
}
const alterationsFor=(f,p)=>f.effects[p]||{}
function families(f,p){
  const t=f.towns[p]
  const was=t.health
  const missing=[]
  const diet={
    food:3+(was>=7?1:0),fuel:(season(f.day)==='Short days'||p==='frost'?3:2),
    clothing:(f.day+ports.indexOf(p))%2,tools:(f.day+ports.indexOf(p)+1)%2
  }
  for(const [need,qty] of Object.entries(diet)){
    for(let i=0;i<qty;i++){
      const rank=k=>((t.stock[k]||0)-buffers[p][k])*3-prices[k]
      let chosen
      for(const k of uses[need])if(t.stock[k]&&(!chosen||rank(k)>rank(chosen)))chosen=k
      if(!chosen){
        if((t.ward===need||need==='tools'&&t.toolAid||need==='clothing'&&t.laundry)&&i===qty-1)continue
        missing.push(need); break
      }
      put(f,p,chosen,-1)
    }
  }
  t.need=missing
  if(missing.length){
    t.health=Math.max(0,was-(missing.includes('food')?2:1))
    t.short++; t.met=0
  }else{
    t.health=Math.min(8,was+1); t.short=0; t.met++
  }
  const luxury=regions[p].exports[(f.day+ports.indexOf(p))%3]
  if(t.stock[luxury])put(f,p,luxury,-Math.min(t.stock[luxury],was>=7?2:1))
  if(was>=3&&t.health<3)logbook(f,portName(p)+' sends for '+missing.join(' and ')+'.')
  if(was<3&&t.health>=3)logbook(f,'Work resumes at '+portName(p)+'.')
}
export function clear(c,h,manage){
  const f=c.f
  f.day=Math.floor(h/24)
  f.lanes={}
  for(const [i,link] of Object.entries(f.links)){
    const share=Math.floor(link.traffic*link.level/3)
    if(share){money(f,share,roads[i].label+' tolls'); link.total+=share}
    link.traffic=0
  }
  for(const p of ports){
    const t=f.towns[p]
    t.last={...t.stock}
    f.effects[p]=alterations(c,p)
    working(f,p)
  }
  manage(c,h)
  for(const p of ports)families(f,p)
  for(const [j,m] of f.merchants.entries()){
    const day=m.gain-m.daily
    m.daily=m.gain
    if(m.share&&day>=4){
      const dividends=Math.min(Math.floor(day/4),m.cash)
      m.cash-=dividends; m.paid+=dividends
      if(dividends>0)money(f,dividends,firms[j][1]+' dividend')
    }
    if(m.cash<12&&!f.loads.some(l=>l.who===j)){
      m.cash+=45; m.bail++; logbook(f,firms[j][1]+' borrows 45 from the port.')
    }
  }
  agents(f,h)
}
export function forward(c,from,to,manage){
  if(!c.f.open)return
  for(let h=24*(Math.floor(from/24)+1);h<=to;h+=24){
    arrive(c,h)
    clear(c,h,manage)
  }
  arrive(c,to)
}
