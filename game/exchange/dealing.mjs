import {all,regions,ports,portName,roads,short,uses,useOf,groups,category,mills,prices,join,show,change,left,scaled,has,sign} from './goods.mjs'
import {money,logbook,ship,quote,space,target,unit,capacity,put,atSea,paths,freight,due,routeName,active,season,disturbance} from './world.mjs'
import {site,investment} from './works.mjs'

export const held=(c,k)=>c.count(k)-(c.wears(k)?1:0)
const groupNames=['Buy and sell','Warehouse']
export const nameOf=c=>portName(c.f.port)
export function visit(f,k){
  f.cat=category(k);f.item=k;f.n=1;f.page='quote'
}
const onHand=(f,p,k)=>f.towns[p].stock[k]||0
function rates(f,p,k){
  const stock=onHand(f,p,k)
  return join([stock+' offered',stock?'ask '+unit(f,p,k,stock,true):'sold out',space(f,p,k)?'bid '+unit(f,p,k,stock+1,false):'full'])
}
export function local(c){
  const f=c.f,t=f.towns[f.port],r=regions[f.port]
  const demand=all.filter(k=>space(f,f.port,k)>0).sort((a,b)=>{
    const factor=k=>unit(f,f.port,k,(t.stock[k]||0)+1,false)/prices[k]
    return factor(b)-factor(a)
  })
  const cheap=all.filter(k=>t.stock[k]).sort((a,b)=>{
    const factor=k=>unit(f,f.port,k,t.stock[k],true)/prices[k]
    return factor(a)-factor(b)
  })
  return {demand,cheap}
}
export function status(f,p){
  const t=f.towns[p]
  return join([portName(p),t.health+'/8',t.need.length?'short of '+t.need.join(', '):'households supplied',t.health<2?'short shifts':''])
}
export function mainText(c){
  const f=c.f,p=f.port,t=f.towns[p]
  const [hot,,shock]=disturbance(f)
  const {cheap,demand}=local(c)
  return regions[p].text+'\n\n'+status(f,p)+' · '+season(f.day)+
    '\nLow asks · '+cheap.slice(0,3).map(k=>short(k)+' '+quote(f,p,k,1,true)).join(', ')+
    '\nHigh bids · '+demand.slice(0,3).map(k=>short(k)+' '+quote(f,p,k,1,false)).join(', ')+
    '\n'+portName(hot)+' · '+shock+
    (f.ticket?'\nYour order · '+show(f.ticket.goods)+' at '+portName(f.ticket.p)+' by '+due(f.ticket.until):'')+
    (f.freeze?'\nPrivate works and regular lines paused.':'')+
    (!f.deals?'\n\nBrowse by good to trade from your bag, arrange a shipment or start a workplace. The public yards trade at midnight. Only the money you deposit goes to your company.':'')
}
export function browseText(c){
  const f=c.f,t=f.towns[f.port],r=regions[f.port]
  return 'Buy at the ask. Sell at the bid. Larger orders take the next price for each unit. Worn gear is held back.\n\nLocal output · '+Object.keys(r.raw).concat(r.shops).map(short).join(', ')+
    '\nOrders from outside · '+r.exports.map(short).join(', ')+
    '\nPrivate store · '+(show(t.bin)||'empty')
}
export function browse(c,add){
  const f=c.f,p=f.port
  groups.forEach(([label,keys],i)=>add('list'+i,label,{group:'Price lists',hours:0,hint:keys.map(short).join(', ')},()=>{
    f.cat=i; f.page='list'; c.log('The clerk unfolds the list for '+label.toLowerCase()+'.')
  }))
  const {cheap,demand}=local(c)
  for(const k of [...new Set([...cheap.slice(0,3),...demand.slice(0,3)])])entry(c,add,k,'Strongest local prices')
}
export function listText(c){
  const f=c.f
  return groups[f.cat][0]+' · prices for the next single unit. Use a good to inspect the supply chain, trade, own a lease or hire freight.'
}
function entry(c,add,k,group){
  const f=c.f,p=f.port
  add('inspect'+k,c.item(k).name,{group,hours:0,hint:rates(f,p,k)+' · bag '+held(c,k)+' · stored '+(f.towns[p].bin[k]||0)},()=>{
    visit(f,k); c.log(c.item(k).desc)
  })
}
export function list(c,add){
  const f=c.f
  for(const k of groups[f.cat][1])entry(c,add,k,groups[f.cat][0])
  add('lists','All price lists',{hours:0},()=>{ f.page='browse'; c.log('The six lists hang on separate hooks.') })
}
const bill=k=>mills[k]?show(mills[k].inputs)+' → '+mills[k].yieldN+' '+short(k):''
const origins=k=>ports.filter(p=>regions[p].raw[k]||regions[p].shops.includes(k))
export function detailText(c){
  const f=c.f,p=f.port,k=f.item,t=f.towns[p],amount=t.stock[k]||0
  const works=all.filter(key=>mills[key]?.inputs[k])
  return c.item(k).name+' · '+rates(f,p,k)+' · buy room '+space(f,p,k)+
    '\nYour bag '+held(c,k)+(c.wears(k)?' plus 1 worn':'')+' · stored '+(t.bin[k]||0)+' · order size '+f.n+
    '\nNormal stock target '+target(f,p,k)+' · coming for sale '+atSea(f,p,k)+' · change since clearing '+sign(t.flow[k]||0)+
    '\n\nSources · '+origins(k).map(portName).join(', ')+
    (bill(k)?'\n'+bill(k):'')+(works.length?'\nFeeds · '+works.map(short).join(', '):'')+
    (useOf[k]?'\nHousehold use · '+useOf[k]:'')+(t.orders[k]?' · outside orders '+t.orders[k]:'')
}
const bins=(c,k)=>c.f.towns[c.f.port].bin[k]||0
function sizes(c,add,group){
  const f=c.f
  for(const size of [1,3,6])if(f.n!==size)add('lot'+size,'Order '+size,{group,hours:0,hint:'Select quantity for trades, warehouse and freight.'},()=>{
    f.n=size; c.log('You ask for the terms on '+size+'.')
  })
}
function trade(c,add){
  const f=c.f,k=f.item,p=f.port,n=f.n,t=f.towns[p],qty={[k]:n}
  const buy=quote(f,p,k,n,true),sell=quote(f,p,k,n,false)
  const available=onHand(f,p,k)>=n
  const canSell=held(c,k)>=n, hasBin=bins(c,k)>=n
  const bid=space(f,p,k)>=n
  const group=groupNames[0]
  sizes(c,add,group)
  const record=n=>{
    f.deals++
    if(n>0)f.sold+=n
    put(f,p,k,n)
    if(f.deals===1)c.mark('first','Traded on the wholesale floor')
  }
  add('buy',available?'Buy '+n+' for '+buy:'Buy '+n,{group,hours:1,cost:available?{coin:buy}:{},disabled:!available?'Only '+onHand(f,p,k)+' in stock':''},()=>{
    c.give(k,n);record(-n);c.log('A red cross on the tab releases '+show(qty)+' to your hands.')
  })
  add('sell',bid?'Sell '+n+' for '+sell:'Sell '+n,{group,hours:1,cost:qty,disabled:!bid?'Public store full':!canSell?'Need '+n+' unworn':''},()=>{
    c.give('coin',sell);record(n);c.log('The lot passes inspection. You pocket '+sell+' coins.')
  })
  if(canSell)add('store','Put '+n+' in store',{group:groupNames[1],cost:qty,hours:0,hint:'Reserve in the local company warehouse. No decay.'},()=>{
    change(t.bin,qty); c.log('The porter marks your private bay with a white square of chalk.')
  })
  if(hasBin){
    add('take','Take out '+n,{group:groupNames[1],hours:0,hint:'Move to your bag.'},()=>{
      change(t.bin,qty,-1);c.give(k,n); c.log('You collect '+show(qty)+' from the warehouse.')
    })
    if(bid)add('floor','Sell '+n+' from store for '+sell,{group:groupNames[1],hint:'Company receives the money.'},()=>{
      change(t.bin,qty,-1);record(n);money(f,sell,'Sold from store · '+show(qty));c.log('The sale goes into your company purse.')
    })
  }
  if(available)add('stock','Buy '+n+' for store · '+buy,{group:groupNames[1],disabled:f.balance<buy?'Fund the company purse':'',hint:'Paid by the company. Goes directly to local private storage.'},()=>{
    money(f,-buy,'Stocked '+show(qty));change(t.bin,qty);record(-n);c.log('The sample clerk ties the order to your warehouse key.')
  })
}
// Substitution is deliberate, one non-equipped item at a time. Avoid
// rewarding the destruction of unrelated unique quest keepsakes.
const alternate={wood:'wood',ore:'ore',cloth:'cloth',fish:'catch',exWool:'wool',exFlax:'fiber',exMilk:'milk',exWax:'wax',exHide:'hide',exGrape:'fruit',exWheat:'grain',exCoal:'coal',exClay:'clay',exTin:'tin',exCopper:'copper',iron:'iron',exOak:'hardwood',salt:'salt'}
function manual(c,add){
  const f=c.f,k=f.item,r=mills[k],p=f.port
  const group='Day work'
  if(!r){
    if(!regions[p].raw[k])return
    const skill=['ore','exCoal','exCopper','exTin','exClay','gem'].includes(k)?'dig':'wild'
    const expertise=skill==='dig'?c.trait('dig')+c.rank('craft'):c.rank('wild')
    const hours=Math.max(2,5-Math.floor(expertise/3))
    const n=prices[k]<=3?2:1
    add('gather','Work for '+n+' '+short(k),{group,hours,hint:'Earn a share of the harvest. Another unit goes on the public market if space allows.'},()=>{
      c.give(k,n);c.xp(skill==='dig'?'craft':'wild')
      if(space(f,p,k)>0)put(f,p,k,1)
      c.log('The weighman pushes the worker’s share across the beam. '+show({[k]:n})+' is yours.')
    })
    return
  }
  const local=regions[p].shops.includes(k)||f.towns[p].works.some(w=>w.k===k)
  const rank=c.rank('craft')
  const hours=Math.max(1,(local?3:5)-Math.floor(rank/3))
  const tools=local||rank>=4?0:2
  const make=(id,label,inputs)=>{
    const worn=Object.keys(inputs).some(g=>c.wears(g)&&held(c,g)<inputs[g])
    const cost=tools?{...inputs,coin:tools}:inputs
    add(id,label,{group,cost,hours,disabled:worn?'Set aside your equipment first':'',hint:'Make '+r.yieldN+' '+short(k)+'. '+(tools?'2 coin tool hire away from local workshops. Craft 4 waives this.':'Use the workshop tools.')},()=>{
      c.give(k,r.yieldN);c.xp('craft',2);c.log(r.text+' You take '+r.yieldN+' '+short(k)+'.')
    })
  }
  make('make','Make a batch by hand',r.inputs)
  let count=0
  for(const input of Object.keys(r.inputs)){
    if(!alternate[input])continue
    const stock=c.tagged(alternate[input]).filter(sub=>sub!==k&&!(sub in r.inputs)&&!c.items[sub].slot&&c.items[sub].value)
    for(const sub of stock){
      if(held(c,sub)<r.inputs[input]||count>=5)continue
      const inputs={...r.inputs,[sub]:r.inputs[input]}; delete inputs[input]
      make('make'+input+sub,'Use '+c.item(sub).name+' for '+short(input),inputs); count++
    }
    // A two-unit input can also come from two different stocks. Keep each
    // choice explicit so the ordinary recipe never spends a named catch.
    if(r.inputs[input]===2&&held(c,input)<2){
      const options=held(c,input)?[input,...stock]:stock
      for(let i=0;i<options.length&&count<5;i++)for(let j=i+1;j<options.length&&count<5;j++){
        const a=options[i],b=options[j],inputs={...r.inputs}
        delete inputs[input]
        inputs[a]=inputs[b]=1
        make('pair'+input+'_'+a+'_'+b,'Pair '+c.item(a).name+' with '+c.item(b).name,inputs)
        count++
      }
    }
  }
}
export function detail(c,add){
  const f=c.f
  trade(c,add)
  add('compare','Compare prices and send freight',{group:'Routes',hours:0,hint:'Compare all 12 districts. Ship goods, open an automatic line or travel.'},()=>{
    f.page='compare'; c.log('The noon sheet comes down on a length of wire.')
  })
  add('same','Other goods in this list',{group:'Routes',hours:0},()=>{f.page='list';c.log('You check the rest of the list.')})
  manual(c,add); investment(c,add)
}
export function comparisonText(c){
  const f=c.f,k=f.item,n=f.n,p=f.port
  const cost=onHand(f,p,k)>=n?'buy here for '+quote(f,p,k,n,true):'only '+onHand(f,p,k)+' for sale here'
  return n+' '+short(k)+' · '+cost+' · bag '+held(c,k)+' · stored '+bins(c,k)+
    '\nNet deducts your freight and allows for earlier loads. The counter pays today’s bid for the whole lot. Neither figure deducts purchase costs. Prices can change on the way.'
}
export function compare(c,add){
  const f=c.f,k=f.item,n=f.n,pathsBy=paths(f,f.port)
  const entries=ports.filter(p=>p!==f.port).map(p=>shipping(c,p,pathsBy[p]))
  entries.sort((a,b)=>b.net-a.net||a.path.hours-b.path.hours)
  entries.forEach(({q:p,path,ahead,take,net},i)=>{
    const room=space(f,p,k),counter=room>=n?quote(f,p,k,n,false):'room for '+room
    add('dest'+p,portName(p)+' · net '+net+' · counter '+counter,{group:i<6?'Best destinations':'Other destinations',hours:0,
      hint:rates(f,p,k)+' · '+path.hours+'h · '+ahead+' ahead for sale · sell '+take+'/'+n},()=>{
      f.dest=p;f.page='ship'; c.log('A finger runs along the map from '+nameOf(c)+' to '+portName(p)+'.')
    })
  })
  sizes(c,add,'Order size')
  add('goods','Back to this good',{hours:0},()=>{f.page='quote';c.log('The clerk reopens the stock card.')})
}
// The ranking and order ticket share one arrival estimate, including loads
// already dispatched for the same hour and the personal carriage rate.
function shipping(c,q=c.f.dest,path=paths(c.f,c.f.port)[q]){
  const f=c.f,k=f.item,n=f.n,p=f.port
  const reduction=Math.floor((c.trait('haul')+Math.min(3,c.rank('lore')))/2)+(f.charter==='fleet'?1:0)
  const amount=Math.max(1,freight(path,n)-reduction)
  const ahead=atSea(f,q,k,c.hour+path.hours)
  const take=Math.min(n,Math.max(0,space(f,q,k)-ahead))
  const net=quote(f,q,k,take,false,onHand(f,q,k)+ahead)-amount
  return {k,n,p,q,path,amount,ahead,take,net}
}
export function shipText(c){
  const f=c.f,{k,n,q,path,amount,ahead,take,net}=shipping(c)
  return n+' '+short(k)+' to '+portName(q)+' · '+amount+' coin freight · arrive '+due(c.hour+path.hours)+
    '\n'+routeName(path)+'\nDestination · '+rates(f,q,k)+' · '+(f.towns[q].bin[k]||0)+' stored there.'+
    '\nWith '+ahead+' ahead for sale at today’s prices, sell '+take+' of '+n+' · '+sign(net)+' coin after freight, before purchase costs.'+
    '\n\nAn arrival sale takes the bid then. Payment goes to company funds. Anything unsold stays in the destination warehouse.'
}
export function order(c,add){
  const f=c.f,{k,n,p,q,path,amount}=shipping(c)
  for(const origin of ['bag','warehouse'])for(const policy of ['sell','store']){
    const sachet=origin==='bag'
    const avail=sachet?held(c,k):bins(c,k)
    const cost=sachet?{[k]:n,coin:amount}:{coin:amount}
    add(origin+policy,(policy==='sell'?'Sell on arrival':'Store on arrival')+' from '+origin,{
      hours:0,group:'Freight',disabled:avail<n?'Only '+avail+' in '+origin:'',cost},()=>{
      if(!sachet)change(f.towns[p].bin,{[k]:n},-1)
      ship(f,p,q,k,n,path,c.hour,-1,policy,amount)
      f.page='dispatch';c.log('You pay the road charges. '+show({[k]:n})+' is bound for '+portName(q)+' by '+due(c.hour+path.hours)+'.')
    })
  }
  add('regular','Establish a regular line',{group:'Freight',hours:2,cost:{coin:18},disabled:f.trains.length>=6?'Six routes already registered':'',hint:'Starts paused. Configure loading, size and price. Daily rates are half ordinary freight.'},()=>{
    f.selected=f.trains.length
    f.trains.push({from:p,to:q,k,n,policy:'buy',days:0,on:false,cart:false,last:'No loads yet',min:1})
    f.page='train'; c.log('You take a desk in the yard office. A man in a leather cape asks what he is taking and where.')
  })
  add('travel','Ride to '+portName(q),{group:'Routes',cost:{coin:Math.ceil(path.hours/5)},hours:path.hours,hint:'Take your bag with you. Stored goods stay put.'},()=>{
    f.port=q;f.page='quote';c.log('The last of the carts turns in beside you at '+portName(q)+'.')
  })
  add('compare','Other destinations',{group:'Routes',hours:0},()=>{ f.page='compare'; c.log('The whole road book is laid out again.') })
}
export function warehouse(c,add){
  const f=c.f,t=f.towns[f.port]
  for(const [label,keys] of groups)for(const k of keys)if(t.bin[k]){
    add('private'+k,short(k)+' · '+t.bin[k],{group:label,hours:0},()=>{visit(f,k); c.log('You pull the delivery slip.')})
  }
  add('counter','Browse public stock',{hours:0},()=>{ f.page='browse';c.log('The porter waves you through.') })
}
export function warehouseText(c){
  const f=c.f
  const text=ports.filter(p=>Object.keys(f.towns[p].bin).length).map(p=>portName(p)+' · '+show(f.towns[p].bin))
  return 'Withdraw in person, or ship from the originating yard. Private goods keep indefinitely.\n\n'+(text.join('\n')||'No goods stored. Select a good at the counter to reserve it.')
}
export function districtText(c){
  const f=c.f,p=f.port,t=f.towns[p],effect=active(c,p),d=disturbance(f)
  const pending=f.loads.filter(l=>l.to===p)
  return status(f,p)+'\nShortfalls over the last '+t.short+' clearings. Under 2 health, extraction slows and industry runs on alternate days. After two bad days local families gather emergency supplies.'+
    '\n\nSeason and orders · '+(Object.entries(f.effects[p]||{}).filter(([,n])=>n).map(([k,n])=>sign(n)+' '+short(k)).join(', ')||'no adjustments at last clearing')+
    (p===d[0]?'\n'+d[2]:'')+effect.map(([,,delta,text])=>'\n'+text+' '+Object.entries(delta).map(([k,n])=>sign(n)+' '+short(k)).join(', ')).join('')+
    '\n\nInbound · '+(pending.map(l=>l.n+' '+short(l.key)+' from '+portName(l.from)+' ('+(l.eta-c.hour)+'h'+(l.action==='store'?', private store':'')+')').join(', ')||'none')
}
export function district(c,add){
  const f=c.f,travel=paths(f,f.port)
  for(const [i,p] of ports.entries())if(p!==f.port){
    const path=travel[p]
    add('visit'+p,status(f,p),{hours:path.hours,cost:{coin:Math.ceil(path.hours/5)},group:i<6?'Westbound departures':'Other departures',hint:'Ride the freight service · '+routeName(path)},()=>{
      f.port=p; c.log('A bell outside the yard. Last stop, '+portName(p)+'.')
    })
  }
}
