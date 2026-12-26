// Freight depots hold actual item IDs. All inventory operations take place at
// the player's physical desk. Overflow from rejected sales can always land.
import {centre,date,model,models,driver,seats,vehicle,warehouse,sellable,tags,hasTag,weight,limit,bulk,link,neighbours,reach,
  maxLoad,rated,worksAt,weatherText,stationBonus,rough,listed,priceAt,regions,hub,name} from './land.mjs'
import {wallet,addStore,post} from './clock.mjs'
import {selected,carText,pager,change,menu,vacant} from './ui.mjs'
import {clients,preferred,show,offer} from './bills.mjs'
import {crew} from './staff.mjs'
import {transfer} from '../exchange/local.mjs'

const site=c=>c.f.site
const yard=c=>c.f.yards[site(c)]
const serviceCost=c=>Math.max(2,10-worksAt(c,'lift',site(c))*2-Number(c.rank('craft')>=3)*2)
const workRank=c=>Math.floor(c.rank('craft')+c.trait('focus')+worksAt(c,'forge',site(c)))
const stockLine=(c,x)=>Object.entries(x).filter(([,v])=>v).map(([k,n])=>c.item(k).name+' ×'+n).join(', ')||'Empty'
const goods=c=>Object.keys(c.state.bag).filter(k=>!c.wears(k)&&sellable(c,k))
const qtys=n=>[...new Set([1,3,6,n])].filter(q=>q>0&&q<=n)
const affordable=(c,n)=>c.f.cash<n?'Need '+(n-c.f.cash)+' more company coin.':undefined
const expand=(c,add)=>{
 const f=c.f,k=site(c),x=yard(c),fee=serviceCost(c)*(x.rank+1)
 if(x.rank<3)add('expand',x.rank?'Rent another floor':'Staff this freight shed',{group:'Premises',hours:3,hint:fee+' company coin. +24 bulk, increases local demand. Arrivals always land even if full.',disabled:affordable(c,fee)},()=>{
   wallet(f,-fee)
   x.rank++
   if(x.handled&&Object.values(f.yards).filter(y=>y.handled&&y.rank).length>=3)c.mark('district','Served three staffed freight sheds')
   c.log('The new hand draws a line across the floor in chalk, turns round and writes your name at right angles to it.')
 })
 if(x.rank&&x.platform<2)add('platform','Raise the loading platform',{group:'Premises',hours:3,cost:{wood:2,iron:1},hint:'Increases local demand, common freight fees and reduces handling charges at this shed.'},()=>{
   x.platform++
   c.xp('craft',2)
   c.log('Two stout posts and a ramp. A man can now push a trolley from floor to floor without unloading it.')
 })
}
function stores(c,add){
 const f=c.f,x=yard(c),at=site(c)
 expand(c,add)
 menu(c,add,'stock','Store personal goods','stock','Only unequipped trade articles.','Shed')
 menu(c,add,'take','Withdraw goods','take','Retrieve material even if a rejected sale has overfilled the shed.','Shed')
 if(c.state.flags.exchange?.towns?.[at])menu(c,add,'transfer','Move goods between stores','transfer','Shift between the wholesale company and the carrier at this terminal.','Shed')
 menu(c,add,'all','Survey all freight stores','all','See what is ready for the next connection.','Shed')
 if(c.has('fleetPaper'))add('guarantee','File a general waybill',{group:'Shed',cost:{fleetPaper:1},hours:0,hint:'Fill the next common load to capacity, regardless of local demand.'},()=>{
    x.waybills=(x.waybills||0)+1
    c.log('The first available vehicle on common work will get a full load at this stop.')
 })
}
function selectStock(c,add){
 const f=c.f,p=f.page,k=site(c)
 const x=yard(c),t=c.state.flags.exchange?.towns?.[k]
 const list=p==='stock'?goods(c):p==='take'?Object.keys(x.stock):[...new Set([...Object.keys(t?.bin||{}),...Object.keys(x.stock)])].filter(id=>listed(c,k,id))
 pager(c,add,list,id=>{
    const count=p==='stock'?c.count(id):p==='take'?x.stock[id]:(t?.bin[id]||0)+' / '+(x.stock[id]||0)
    menu(c,add,'good'+id,c.item(id).name+' · '+count,'lot',bulk(c,id)+' bulk per unit.','Goods',()=>{f.article=id;f.storePage=p})
 })
 menu(c,add,'stores','Back to this shed','stores')
}
function lot(c,add){
 const f=c.f,x=yard(c),k=f.article,p=f.storePage,at=f.site
 const t=c.state.flags.exchange?.towns?.[at],out=x.stock[k]||0,room=Math.max(0,Math.floor((limit(c,at)-weight(c,x))/bulk(c,k)))
 const input=p==='stock'?c.count(k):t?.bin[k]||0
 if(p!=='take')for(const n of qtys(Math.min(input,room)))add('in'+n,'Put in '+n,{hours:0,group:'Into freight shed',cost:p==='stock'?{[k]:n}:{},disabled:p==='stock'&&c.wears(k)?'Unequip first.':undefined},()=>{
   if(p!=='stock'){
     const q=transfer(c.state,at,k,n,'withdraw')
     if(q.error){c.log(q.error);return}
   }
   addStore(c,at,k,n)
   c.log(n+' '+c.item(k).name+' left at '+centre(c,at)+'.')
 })
 if(p!=='stock')for(const n of qtys(out))add('out'+n,'Take out '+n,{hours:0,group:p==='take'?'Into your bag':'Into the exchange',hint:p==='take'?'Collect from this freight shed.':'Move to your private wholesale store.'},()=>{
   if(p==='take')c.give(k,n)
   else{
      const q=transfer(c.state,at,k,n,'store')
      if(q.error){c.log(q.error);return}
   }
   addStore(c,at,k,-n)
   c.log(n+' '+c.item(k).name+' signed out of the freight shed.')
 })
 menu(c,add,'another','Select another article',p)
 menu(c,add,'stores','Back to this shed','stores')
}
const edges=c=>neighbours(c,c.f.site)
const edgeName=(c,k)=>{
 const f=c.f,a=f.site
 const r=f.roads[link(a,k)]
 return centre(c,k)+' · '+(r?(r.grade===1?'Graded':'Paved')+' · '+r.tariff:'Public')+(reach(a,k,c)?' · '+reach(a,k,c).name:'')
}
function roads(c,add){
 const f=c.f,a=f.site
 for(const k of edges(c))menu(c,add,'edge'+k,edgeName(c,k),'gate',weatherText(c,k),'Roads out of '+centre(c,a),()=>{f.end=k})
 if(Object.keys(f.roads).length)add('roadbook','Read the road returns',{group:'Roads',hours:0},()=>{
   c.log(Object.entries(f.roads).map(([s,r])=>s.split('|').map(k=>centre(c,k)).join(' – ')+' · '+r.tariff+' · '+r.runs+' crossings · '+r.income+' coin').join('\n'))
 })
}
function gate(c,add){
 const f=c.f,a=f.site,b=f.end,k=link(a,b),r=f.roads[k]
 const group='Road concession'
 if(!r){
   const n=Math.max(3,12-worksAt(c,'road',a)*2-Math.floor(c.rank('heart')/2)-Math.floor(c.trait('speech')))
   add('lease',(f.charter==='house'?'Extend the buyers’ road':'Lease the verge')+' for '+n+' company coin',{group,hours:4,hint:'Grade both directions. Neutralise mud and the rough-ground delay. '+(f.charter==='house'?'Extend your free passenger service.':'Open without a toll.'),disabled:affordable(c,n)},()=>{
     wallet(f,-n)
     f.roads[k]={grade:1,tariff:'free',income:0,day:-1,runs:0}
     c.mark('road','Cut a new grade across a public road')
     c.log('A pair of navvies walk down the line with a measuring rope between them. They argue about a quarter of an inch halfway along. You wait.')
     c.xp('craft')
   })
 }else{
   if(r.grade===1){
      const items=Object.keys(c.state.bag).filter(id=>!c.wears(id)&&!c.items[id].slot&&hasTag(c,id,'stone','brick','granite','gravel','slate','basalt','ore','hardwood','timber'))
      if(!items.length)add('need','Lay a hard surface',{group,disabled:'Bring ore, stone, brick or heavy wood.'},()=>{})
      for(const id of items.slice(0,6)){
       const q=hasTag(c,id,'basalt','granite','brick')||workRank(c)>=5?2:4
       add('grade'+id,'Surface with '+c.item(id).name,{group:'Hard surface',cost:{[id]:q},hours:6,hint:'Save an hour on slow vehicles.'+(f.charter==='house'?'':' +1 toll on paying days.')},()=>{
         r.grade=2;c.xp('craft',3)
         c.log('They break the surface small at the edges where bare feet will go. A test wagon on the new crown can be heard coming two fields away.')
       })
      }
   }
   if(f.charter!=='house')for(const [id,label,hint] of [
     ['free','Keep the gates open','No revenue or delay.'],
     ['low','Charge a penny toll','First company crossing each day collects 2 coin from public traffic and earns goodwill.'],
     ['high','Double the toll','First daily crossing earns 4 coin. Every crossing adds 5 risk and up to 1h. Local opposition grows.']
   ])if(id!==r.tariff)add('tariff'+id,label,{group,hours:0,hint},()=>{
      r.tariff=id
      c.log('The keeper fits the new strip of wood across the price board.')
   })
 }
 menu(c,add,'roads','Back to the road book','roads')
}
const fits=[
 ['frame','Side boards','wood timber plank hardwood bamboo reed steel metal bone',k=>({load:k('hardwood','steel','plank')?4:2,guard:Number(k('metal','steel'))})],
 ['hood','Canopy','cloth textile leather hide fur felt canvas silk wool waterproof',k=>({roof:1,winter:Number(k('felt','wool','fur')),seats:Number(k('silk','velvet','leather')),hidden:Number(k('canvas','waterproof'))})],
 ['tyre','Wheel or runner','wheel hardwood steel rubber metal iron bronze wood',k=>({wheel:1,pace:Number(k('wheel','rubber','steel')),guard:Number(k('bronze','steel'))})],
 ['locker','Lockbox','metal bronze brass iron steel glass gem crystal quartz horn shell',k=>({guard:k('steel','iron','bronze')?2:1,signal:Number(k('glass','gem','crystal','quartz')),hidden:Number(k('shell','horn','brass'))})],
 ['bench','Seat padding','fiber wool fur felt textile cloth bedding leather canvas',k=>({seats:k('bedding','wool','felt','leather')?3:2,winter:Number(k('wool','fur'))})],
 ['tuck','False floor','wood plank reed bark paper leather hide tar resin',k=>({hidden:k('resin','tar','leather')?3:2})]
]
const bonuses=p=>Object.entries(p).filter(([k,n])=>k!=='item'&&n).map(([k,n])=>'+'+n+' '+k).join(', ')
const entries=v=>Object.entries(v.pieces).map(([k,p])=>fits.find(d=>d[0]===k)[1]+' · '+p.title+' · '+bonuses({...p,title:''})).join('\n')
function install(c,add){
 const f=c.f,v=selected(c),[key,title,valid,make]=fits[f.part]
 const options=Object.keys(c.state.bag).filter(k=>k!=='coin'&&!c.items[k].slot&&hasTag(c,k,...valid.split(' ')))
 pager(c,add,options,id=>{
   const tagged=(...ks)=>hasTag(c,id,...ks)
   const p=make(tagged),n=f.reader||workRank(c)>=3||tagged('wheel','canvas','plank','bedding','steel','rubber')?1:2
   add('use'+id,c.item(id).name+' · '+bonuses(p),{cost:{[id]:n},group:title,hours:2,hint:'Replace any existing fitting here. Old parts cannot be recovered.'},()=>{
     v.pieces[key]={...p,item:id,title:c.item(id).name}
     c.xp('craft')
     change(c,'fit',title+' fitted. '+bonuses(p)+'.')
   })
 })
 menu(c,add,'fit','Back to the fittings','fit')
}
function fit(c,add){
 for(const [i,[key,title,valid]] of fits.entries()){
   if(key==='tyre'&&model(selected(c)).river)continue
   menu(c,add,'slot'+i,title,'part','Accepts '+valid.split(' ').join(', ')+'.','Workshop',()=>{c.f.part=i})
 }
 if(!c.has('fleetWheel'))add('wheel','Make a spare wheel',{group:'Joinery',hours:3,cost:{wood:2,iron:1},hint:'Tyre makes a cart faster. Can also be consumed for servicing.'},()=>{
    c.give('fleetWheel');c.xp('craft',2);c.log('You wait for the rim to contract against the smell of hot ash.')
 })
 if(!c.has('fleetOilskin'))add('tarp','Cut and dress an oilskin',{group:'Joinery',hours:2,cost:{oil:1,cloth:1}},()=>{
    c.give('fleetOilskin');c.xp('craft')
    c.log('By the time the rain comes the cut piece holds water in the palm of your hand.')
 })
 menu(c,add,'care','Back to the vehicle','care')
}
function care(c,add){
 const f=c.f,v=selected(c),onsite=vacant(c,v),r=driver(f,v)
 menu(c,add,'line','Return to timetable','line')
 if(!v.active){
   for(const [k,title,help] of [['none','Run at own risk','No extra charge.'],['club','Join the half club','Pay roughly one fourteenth of insured value. Recovers half of loss.'],['full','Insure at full rate','Pay roughly one seventh. Recovers assessed loss in full.']])if(v.cover!==k)add('ins'+k,title,{hours:0,group:'Cover',hint:help+' Excludes late penalties and excise.'},()=>{
     v.cover=k;c.log('Insurance · '+title+'.')
   })
   for(const [k,title,hint] of [
     ['repair','Automatic servicing','Use company funds when the remaining life may not cover a leg.'],
     ['wait','Second loading attempt','Wait once for six hours before stopping a blocked order.'],
     ['skip','Run short business empty','Pay the crew and go on without goods if the source cannot supply the order.']
   ])add('set'+k,(v[k]?'Turn off · ':'Turn on · ')+title,{group:'Policy',hours:0,hint},()=>{
     v[k]=!v[k]
     c.log(title+(v[k]?' on.':' off.'))
   })
   if(r.tired)add('restCrew','Give the driver a night off',{group:'Crew',hours:8,hint:'Clear fatigue, including the tired crew surcharge.'},()=>{
      r.tired=0;c.log(crew[r.id].name+' signs the rest book with a cross. The blanket goes with the bunk at each end of the run.')
   })
   menu(c,add,'staff','Assign another driver','staff','Only idle drivers may change vehicles.','Crew',()=>{f.assign=true})
   if(onsite){
      menu(c,add,'fit','Fit out this vehicle','fit','Use materials from your own bag.','Crew')
      if(v.life<model(v).life){
        for(const k of ['fleetWheel','oil','exWheel','wrWheel'])if(c.state.bag[k])add('fix'+k,'Service with '+c.item(k).name,{group:'Workshop',hours:2,cost:{[k]:1},hint:'Restore full mechanical life.'},()=>{
           v.life=model(v).life
           c.log('You check every joint before you sign the card.')
           c.xp('craft')
        })
      }
   }
 }
}
const berth=(c,t)=>!models[t].river||neighbours(c,c.f.site,true).length>0
const firstSpare=f=>f.staff.find(a=>a.hired&&!f.fleet.some(v=>v.driver===a.id))
function buy(c,add){
 const f=c.f
 models.forEach((a,k)=>menu(c,add,'bid'+k,a.name+' · '+a.price,'inspect',a.use,a.river?'Inland boats':'Road vehicles',()=>{f.chosen=k}))
 menu(c,add,'staff','Hire or review staff','staff','Each vehicle needs its own driver.','Depot',()=>{f.assign=false})
}
function inspectVehicle(c,add){
 const f=c.f,k=f.chosen,x=models[k],d=firstSpare(f)
 const need=f.fleet.length>=crew.length?'No further licences.':!berth(c,k)?'Open a desk on a river link.':!d?'Hire another driver first.':undefined
 function launch(){
   const v=vehicle(f.fleet.length,k,f.site,d.id)
   f.fleet.push(v)
   f.pick=v.id
   if(f.fleet.length===4)c.mark('four','Put four carriers under one roof')
   change(c,'line',name(v)+' is off the blocks. '+crew[d.id].name+' takes the first turn.')
 }
 const n=x.price
 add('purchase','Buy for '+n+' company coin',{group:'Acquisition',hours:1,disabled:need||affordable(c,n)},()=>{
   wallet(f,-n)
   launch()
 })
 add('build','Build at the depot',{group:'Acquisition',hours:Math.max(3,10-workRank(c)),cost:x.parts,disabled:need,hint:'Use personal stock. Craft, focus and a local forge reduce the time.'},()=>{
   c.xp('craft',3);launch()
 })
 if(k===3&&c.state.bag.exWagon)add('trade','Register a wholesale freight cart',{group:'Acquisition',cost:{exWagon:1},disabled:need},launch)
 menu(c,add,'staff','Hire staff','staff','Secure a driver first.','Depot',()=>{f.assign=false})
 menu(c,add,'buy','Other vehicles','buy')
}
function trade(c,add){
 const f=c.f,a=f.client,x=f.accounts[a]
 if(x.full>=3&&!x.terms)for(const [id,title,hint] of [
    ['quality','Certified grade','Add 1 coin per unit.'],
    ['patient','Later collections','Allow 8 additional hours.'],
    ['retail','Retail concession','Add 4 coin per full load.'],
    ...(preferred(c,a)||c.job==='barter'?[['exchange','Supply a return load',offer(c,a).label]]:[])
 ])add('term'+id,title,{group:'Choose permanent terms',hint},()=>{
   x.terms=id
   c.log('The buyer sends back a signed copy. '+hint)
 })
 menu(c,add,'back','Back',f.returnTo)
}
export function yardActions(c,add){
 const f=c.f
 switch(f.page){
   case 'stores':return stores(c,add)
   case 'stock':case 'take':case 'transfer':return selectStock(c,add)
   case 'lot':return lot(c,add)
   case 'roads':return roads(c,add)
   case 'gate':return gate(c,add)
   case 'fit':return fit(c,add)
   case 'part':return install(c,add)
   case 'care':return care(c,add)
   case 'buy':return buy(c,add)
   case 'inspect':return inspectVehicle(c,add)
   case 'client':return trade(c,add)
   case 'clients':return pager(c,add,clients,(b,n)=>menu(c,add,'contract'+n,b.buyer+' · '+centre(c,b.to),'client',b.tags.join(', ')+' · '+b.hours+'h','Consignees',()=>{f.client=n;f.returnTo='clients'}))
   case 'all':return menu(c,add,'stores','Back to local shed','stores')
 }
}
const cap=(c,k,y)=>centre(c,k)+' · '+weight(c,y)+'/'+limit(c,k)+' bulk · '+y.handled+' arrivals · '+stockLine(c,y.stock)
export function yardScene(c){
 const f=c.f,k=f.site,x=yard(c),v=selected(c)
 switch(f.page){
   case 'stores':case 'stock':case 'take':case 'transfer':
     return [cap(c,k,x),'Floors '+x.rank+'/3 · Platform '+x.platform+'/2 · General waybills '+(x.waybills||0)+'. Inbound loads can exceed capacity. Deposits cannot.',
     f.page==='transfer'?'Counts show exchange / carrier. Private stores only.':f.page==='take'?'Choose an item to collect.':f.page==='stock'?'Choose a trade article from your own bag.':''].filter(Boolean).join('\n')
   case 'lot':return [c.item(f.article).name+' · '+bulk(c,f.article)+' bulk each. You carry '+c.count(f.article)+'.',
      cap(c,k,x),...Object.entries(x.received[f.article]||{}).map(([id,n])=>n+' arrived on '+name(f.fleet[id])+'. Load on another vehicle for a relay.'),
      f.storePage==='transfer'?'Private exchange stock '+(c.state.flags.exchange?.towns?.[k]?.bin?.[f.article]||0)+'.':''].filter(Boolean).join('\n')
   case 'all':return Object.entries(f.yards).map(([k,y])=>cap(c,k,y)).join('\n')
   case 'roads':return ['These concessions apply to company traffic on an existing link. No charge for travelling on foot. A local road installation can substitute for grading.',...edges(c).map(n=>edgeName(c,n))].join('\n')
   case 'gate':return edgeName(c,f.end)+' · Works grade '+Math.max(worksAt(c,'road',k),worksAt(c,'road',f.end))+'. '+(f.charter==='house'?'No tolls under the sale deed. Ride free across connected graded roads from Passenger connections.':'Toll returns arrive with the first company crossing each day.')
   case 'care':return [carText(c,v),crew[v.driver].name+' · fatigue '+driver(f,v).tired+'/5. At 4, pay an extra coin and add 6 risk. Rest at a standstill.',
     'Insurance '+v.cover+' · Service '+(v.repair?'on':'off')+' · Retry '+(v.wait?'once':'no')+' · Empty fallback '+(v.skip?'yes':'no')+'.',
     entries(v),vacant(c,v)?'On site. You can fit or service here.':'Fittings require an idle vehicle at this office.'].filter(Boolean).join('\n\n')
   case 'fit':case 'part':return [carText(c,v),entries(v),f.page==='fit'?'One part per slot. Use local materials for different effects. Roof protects from wet, winter from heat or frost, hidden from excise. Pace, wheels and signals speed movement. Guard reduces loss risk.':
     'Materials · '+fits[f.part][2]+'. Fine components or craft + focus + forge 3 need one piece. Otherwise use two.'].filter(Boolean).join('\n')
   case 'buy':return 'Commission here at '+centre(c,k)+'. '+(firstSpare(f)?'Next driver · '+crew[firstSpare(f).id].name:'Hire a spare driver before delivery.')+' Inland boats follow the Orr and named cuts only.'
   case 'inspect':{
     const m=models[f.chosen]
     return [m.name+' · '+m.use,'Bulk '+m.bulk+' · Seats '+m.seats+' · '+m.pace+'h per link before conditions · Life '+m.life+' · Basic fee '+m.cost+' plus driver.','Parts · '+stockLine(c,m.parts)].join('\n')
   }
   case 'client':return show(c,f.client)
   case 'clients':return 'Load actual goods at another stop and choose Delivery contract on a leg to this buyer. Three timely deliveries win standing terms.'
 }
}
