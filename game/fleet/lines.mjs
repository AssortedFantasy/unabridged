import {connections,bound,runInfo} from './connections.mjs'
import {groups,ports,all} from '../exchange/goods.mjs'
import {inspect} from '../exchange/local.mjs'
import {zone,centre,name,date,seats,maxLoad,model,capacity,bulk,hasTag,driver,value,modes,pickUp,dropOff,leg,pathTo,
  tail,closed,currentLeg,trail,runAt,ground,weatherText,listed,cargoName,neighbours,routes,fee} from './land.mjs'
import {clients,at,allowed,clientPrice,preferred} from './bills.mjs'
import {estimate,stop,post} from './clock.mjs'
import {change,selected,menu,pager,vehicleLine,carText} from './ui.mjs'

const clockText=l=>(l.delay===1?'1h':l.delay+'h')+' layover'+(l.method==='next'?'':' · every '+l.method+'h from '+l.start+'h')
const frequency=['next','6','12','24']
const waits=[1,2,3,4,6,8,12,24]
const routePrefs={short:'Fewest links',fast:'Fast roads',safe:'Avoid rough ground'}
const card=(c,l)=>centre(c,l.from)+' → '+centre(c,l.to)+' · '+cargoName(c,l)
const origin=l=>pickUp[l.buy]
const sink=l=>l.mode==='job'?clients[l.tender]?.buyer||'No buyer':dropOff[l.sell]
const fallback='On refusal the goods stay at the destination freight shed.'
const movable=(c,v)=>v.line.length<6&&!v.active
const changes=(h,l)=>runAt(h,l)-h
const barred=f=>f.charter==='crown'||f.cellar==='closed'
const lineNote=(c,v)=>{
 const f=c.f
 return [
   carText(c,v),v.line.length?v.line.map((l,i)=>(i===v.index?'▶ ':'')+(i+1)+'. '+card(c,l)+' · '+clockText(l)).join('\n'):
     'Add a stop to make the first leg. The first driver can carry the post without buying any goods.',
   v.line.length&&closed(v)?'Circuit closed. Repeat to run on a timetable.':v.line.length?'End the route at '+centre(c,v.line[0].from)+' to repeat it.':'',
   v.active?'You can stop further work after the load on board. The driver can finish the current leg on money already paid.':
     currentLeg(v)?summary(c,v,currentLeg(v)):''
 ].filter(Boolean).join('\n\n')
}
function valid(c,v,l){
 if(!l.path||l.path.length<2||l.from===l.to)return 'Choose another stop.'
 if(l.mode==='revenue'&&barred(c.f))return 'Spirit loads are barred. Edit this leg and change the service.'
 if(l.mode==='post'&&!seats(v))return 'No passenger seats.'
 if(l.mode==='job'){
    const b=clients[l.tender]
    if(!b||b.to!==l.to)return 'No tender here.'
    if(!allowed(c,b,l.item))return 'Choose a matching article.'
    if(l.qty>b.n)return 'Reduce to the requested amount.'
 }
 if(['job','own'].includes(l.mode)){
    if(!c.items[l.item])return 'Choose an article.'
    if(l.qty>capacity(c,v,l.item))return 'Reduce the quantity.'
    if(l.buy!=='local'&&!listed(c,l.from,l.item))return 'Check pickup yard.'
    if(l.mode==='own'){
      if(['store','sell'].includes(l.sell)&&!listed(c,l.to,l.item))return 'Check delivery yard.'
      if(l.sell==='give'&&!hasTag(c,l.item,'grain','food','medicine','herb','cloth','wool','wood','oil','fuel'))return 'Choose food, medicine, cloth or fuel.'
    }
 }
 return ''
}
function summary(c,v,l){
 const h=runAt(c.hour,l)
 const problem=valid(c,v,l)
 if(problem)return problem
 const q=estimate(c,v,l,h)
 if(q.error&&!q.hours)return 'Due '+date(h)+'. If still unresolved at loading · '+q.error+'.'
 return 'If sent now · leaves '+date(h)+', estimated '+date(h+q.hours)+' · '+q.text+'.\n'+
   'Outlay '+q.total+' (crew '+q.staff+', cover '+q.premium+', escort '+q.guard+', upkeep '+q.repair+', stock '+q.buy+'). Receipt about '+q.income+' before losses.'+
   (q.error?' '+q.error+'.':'')
}
function legText(c){
 const f=c.f,v=selected(c),l=f.draft,b=clients[l.tender]
 const head=(f.revise<0?'Add leg':'Revise leg '+(f.revise+1))+' · '+name(v)
 const good=l.mode==='own'||l.mode==='job'
 return [
   head+' · '+trail(c,l)+' · '+routePrefs[l.fav],
   modes[l.mode]+' · '+clockText(l)+(l.secure?' · guarded':'')+'. '+(l.mode==='revenue'?'Untaxed spirits risk seizure and heat on every link.':l.mode==='common'?'Local shippers load and pay for space. No goods of yours needed.':l.mode==='post'?'Seat demand and one mail collection shared per six-hour block. Fares use the shortest link count.':''),
   good?origin(l)+' → '+sink(l)+' · '+l.qty+' '+c.item(l.item).name+' · '+bulk(c,l.item)*l.qty+'/'+maxLoad(c,v)+' bulk.'+(l.partial?' Part loads allowed.':' Full consignment only.'):'',
   l.mode==='job'&&b?b.buyer+' wants '+b.n+' units · '+b.tags.join(', ')+' · '+b.hours+'h from loading. '+(preferred(c,l.tender)?'Preferred rates.':''):'',
   l.buy==='buy'?'Wholesale ceiling '+(l.limit||'none')+' coin per unit on average.':'',
   l.sell==='sell'?'Wholesale floor '+(l.floor||'none')+' coin per unit on average. '+fallback:'',
   bound(c,l),summary(c,v,l)
 ].filter(Boolean).join('\n\n')
}
function addOrder(c,to){
 const f=c.f,v=selected(c)
 const start=tail(v)
 const p=routes(c,start,v)[to]
 f.draft=leg(v,to,p,start)
 f.revise=-1
 change(c,'order',trail(c,f.draft))
}
function start(c,v,n){
 const l=currentLeg(v)
 v.left=n
 v.active=true
 v.due=runAt(c.hour,l)
 v.note='';v.delayed=false
 const msg=name(v)+' · '+n+' legs authorised. First loading '+date(v.due)+'.'
 post(c.f,msg,c.hour)
 c.log(msg+' Only company funds and the specified stores will be used.')
}
function destinations(c,add){
 const f=c.f,v=selected(c),way=f.page==='via',from=way?f.draft.from:tail(v)
 const paths=routes(c,from,v)
 zone.forEach((z,i)=>{
   if(f.area!==i&&z.ids.some(k=>k!==from&&paths[k]))add('area'+i,z.name,{group:'Districts',hours:0},()=>{
     f.area=i
     c.log(z.ids.map(k=>centre(c,k)).join(' · '))
   })
 })
 const targets=zone[f.area].ids.filter(k=>paths[k]&&k!==from&&(!way||k!==f.draft.to))
 for(const k of targets){
   const b=at(k),p=paths[k]
   add('to'+k,centre(c,k)+' · '+(p.length-1)+' links',{hours:0,group:zone[f.area].name,
      hint:p.map(q=>centre(c,q)).join(' → ')+(b>=0?' · '+clients[b].buyer:'')},()=>{
       if(way){
          f.draft.via=k;f.draft.path=pathTo(c,v,f.draft)
          change(c,'order',trail(c,f.draft))
       }else addOrder(c,k)
   })
 }
 if(way&&f.draft.via)add('direct','Remove the intermediate stop',{group:'Route',hours:0},()=>{
    f.draft.via='';f.draft.path=pathTo(c,v,f.draft);change(c,'order',trail(c,f.draft))
 })
}
function line(c,add){
 const f=c.f,v=selected(c),group='Line'
 if(v.active){
    add('halt',v.load?'Stop after this delivery':'Cancel the remaining work',{group,hours:0},()=>{
      if(v.load)v.left=1
      else stop(v,'Cancelled')
      c.log(v.load?'The driver will leave the vehicle at '+centre(c,v.load.order.to)+'.':'The driver takes down the departure board.')
    })
    add('waitCar','Wait for '+name(v)+'’s next event',{group,scheduled:true,hours:v.due-c.hour,hint:'Other work continues.'},()=>c.log('You stay by the board.'))
 }else{
    add('rename','Paint a new vehicle name',{hours:0,group,input:{label:'Vehicle name',initial:name(v),limit:26}},answer=>{v.nick=answer||'';c.log(name(v)+' · the paint is still wet.')})
    const l=currentLeg(v),remaining=v.line.length-v.index,loop=closed(v)
    if(l){
       const error=valid(c,v,l), issue=estimate(c,v,l,runAt(c.hour,l)).error
       const plans=[[1,'Dispatch one leg']]
       if(remaining>1)plans.push([remaining,'Run to the end'])
       if(loop)for(const n of [3,8])plans.push([n*v.line.length,'Authorise '+n+' circuits'])
       for(const [n,title] of plans)add('send'+n,title,{group:'Authorise work',hours:0,disabled:error||undefined,hint:(issue?'Queue for a future connection. Will stop if unresolved at loading. '+issue+'. ':'')+'Pay from company funds. Up to '+n+' departures, using every source and sale instruction in order.'},()=>start(c,v,n))
    }
    if(movable(c,v)){
       menu(c,add,'dest','Add a stop','dest','Select any accessible public terminal.',group,()=>{
         f.area=zone.findIndex(z=>z.ids.includes(tail(v)))
         if(!zone[f.area].ids.some(k=>k!==tail(v)&&routes(c,tail(v),v)[k]))f.area=0
       })
       if(v.line.length&&!loop)add('homeward','Add return to '+centre(c,v.line[0].from),{group,hours:0},()=>addOrder(c,v.line[0].from))
    }
    if(v.line.length){
       for(const [i,l] of v.line.entries())menu(c,add,'edit'+i,'Edit '+(i+1)+' · '+cargoName(c,l),'order',card(c,l),'Legs',()=>{
          f.revise=i
          f.draft=structuredClone(l)
       })
       if(v.index<v.line.length)add('pop','Remove final leg',{group,hours:0,hint:card(c,v.line.at(-1))},()=>{
         const end=v.line.pop()
         if(v.index===v.line.length&&closed(v))v.index=0
         c.log('Removed '+card(c,end)+'.')
       })
       add('reset','Start a new line here',{group,hours:0,hint:'Discard this entire timetable. Remain at '+centre(c,v.at)+'.'},()=>{
          v.line=[];v.index=0;c.log('A new departure sheet, headed '+centre(c,v.at)+'.')
       })
       menu(c,add,'manifest','Review authorisations','manifest','See every stop, pickup and sale rule before dispatch.',group)
    }
 }
 menu(c,add,'care','Driver, fittings and insurance','care','Manage maintenance and loading rules.',group)
 if(v.last.length)add('history','Read the last eight entries',{group,hours:0},()=>c.log(v.last.join('\n')))
}
function setMode(c,m){
 const f=c.f,l=f.draft
 l.mode=m;l.buy=l.sell='local';l.qty=1
 if(m==='job'){
   l.tender=at(l.to)
   const b=clients[l.tender]
   l.item=[...Object.keys(f.yards[l.from]?.stock||{}),...all].find(k=>c.items[k]&&allowed(c,b,k))||'bread'
   l.qty=Math.min(capacity(c,selected(c),l.item),b.n)
 }else l.tender=-1
 if(m==='own')l.item='bread'
 c.log('Booking · '+modes[m]+'.')
}
function order(c,add){
 const f=c.f,l=f.draft,v=selected(c),dest=at(l.to)
 const group='Draft'
 for(const [mode,label] of Object.entries(modes)){
   if(mode===l.mode||mode==='post'&&!seats(v)||mode==='job'&&dest<0)continue
   const tip={
    own:'Choose the goods, source and delivery rule. Exchange orders move real stock.',
    common:'Earn a freight fee without buying cargo.',post:'Letters and passenger fares, even on the return journey.',
    revenue:'Paid on safe delivery. Raises heat. Cargo may be seized. Insurance will not pay.',
    empty:'Reposition at cost.',job:dest>=0?clients[dest].letter:''
   }[mode]
   add('mode'+mode,label,{hours:0,group:'Change service',hint:tip,disabled:mode==='revenue'&&barred(f)?'No new spirit runs under these terms.':''},()=>setMode(c,mode))
 }
 if(l.mode==='own'||l.mode==='job'){
   menu(c,add,'goods','Select goods and quantity','goods','Pick a warehouse or wholesale article.','Manifest',()=>{f.category=-1})
   if(l.mode==='own')menu(c,add,'rules','Pickup and delivery rules','rules','Buy, sell, move goods or donate at arrival.','Manifest')
   else menu(c,add,'rules','Contract pickup','rules','Choose shed, exchange store or wholesale purchase.','Manifest')
   if(l.mode==='job')menu(c,add,'bill','Read the terms','client','Review the buyer’s letter.','Manifest',()=>{f.client=dest;f.returnTo='order'})
 }
 add('guide','Survey each link',{hours:0,group,hint:'Read weather, wear and road risks along the draft.'},()=>c.log(runInfo(c,v,l,runAt(c.hour,l))))
 menu(c,add,'times','Set timetable','times','Set the layover and departure clock.',group)
 menu(c,add,'via','Route through another place','via','Specify an intermediate link without unloading.',group,()=>{f.area=zone.findIndex(z=>z.ids.includes(l.from))})
 add('prefer','Route search · '+routePrefs[l.fav],{group,hours:0,hint:'Cycle fewest links, fast roads, avoid rough ground.'},()=>{
    l.fav=l.fav==='short'?'fast':l.fav==='fast'?'safe':'short'
    l.path=pathTo(c,v,l)
    c.log(trail(c,l))
 })
 add('guard',l.secure?'Release the escort':'Hire an escort each trip',{group,hours:0,hint:'Pay 2 per departure. −30 road loss risk and −5 excise risk.'},()=>{
   l.secure=!l.secure
   c.log(l.secure?'Two riders to the load.':'The escort is struck off.')
 })
 add('save',f.revise<0?'Add leg to the line':'Save revised leg',{group,hours:0,hint:'No departure until you authorise work.',disabled:valid(c,v,l)},()=>{
   if(f.revise<0)v.line.push(l)
   else v.line[f.revise]=l
   f.draft=null;f.revise=-1
   change(c,'line','Order recorded · '+card(c,l))
 })
 menu(c,add,'discard','Discard the draft','line','The existing line stays unchanged.',group,()=>{f.draft=null})
}
function goods(c,add){
 const f=c.f,l=f.draft,b=clients[l.tender],v=selected(c)
 const local=Object.keys(f.yards[l.from]?.stock||{})
 const qty=Math.min(capacity(c,v,l.item),b?.n||1000)
 const choices=[...new Set([1,2,3,4,6,qty,l.qty-1,l.qty+1])].filter(x=>x>=1&&x<=qty&&x!==l.qty)
 for(const n of choices)add('qty'+n,'Load '+n,{group:'Quantity',hours:0},()=>{
    l.qty=n;c.log(n+' '+c.item(l.item).name+' ordered.')
 })
 add('partial',l.partial?'Require the exact quantity':'Allow part loads',{hours:0,group:'Quantity'},()=>{
   l.partial=!l.partial;c.log(l.partial?'Take whatever is available, up to the maximum.':'Hold until the whole lot can leave together.')
 })
 const display=(k)=>{
   const stock=f.yards[l.from]?.stock[k]||0
   const ext=c.state.flags.exchange?.towns?.[l.from]
   const quote=listed(c,l.from,k)?inspect(c.state,l.from,k,1,'buy'):null
   const hint=bulk(c,k)+' bulk each. Freight shed '+stock+'.'+(quote?' Exchange store '+(ext.bin[k]||0)+'. '+(quote.error||'Wholesale ask '+quote.cost)+'.':'')
   add('item'+k,c.item(k).name+' · '+stock+' here',{hours:0,group:'Articles',hint},()=>{
      l.item=k;l.qty=Math.min(capacity(c,v,k),b?.n||l.qty)
      if(!listed(c,l.from,k))l.buy='local'
      if(!listed(c,l.to,k)&&l.sell!=='give')l.sell='local'
      c.log(hint)
   })
 }
 const cats=[['In the shed',local],...groups]
 const entries=i=>cats[i][1].filter(k=>c.items[k]&&capacity(c,v,k)>0&&(!b||allowed(c,b,k)))
 cats.forEach(([title],i)=>{
   if(i===f.category||!entries(i).length)return
   add('category'+i,title,{group:'Catalogue',hours:0},()=>{
     f.category=i;f.offset=0
     c.log(title+' · '+entries(i).length+' articles.')
   })
 })
 const available=f.category>=0?entries(f.category):[]
 if(f.category<0)pager(c,add,entries(0),display)
 else pager(c,add,available,display)
}
function rules(c,add){
 const f=c.f,l=f.draft
 for(const [i,val] of Object.entries(pickUp))if(l.buy!==i)add('from'+i,'Collect · '+val,{group:'Load at '+centre(c,l.from),hours:0,disabled:i!=='local'&&!listed(c,l.from,l.item)?'Open the exchange at a wholesale yard. Only listed goods.':undefined},()=>{
   l.buy=i;c.log('Source · '+val+'.')
 })
 if(l.mode==='own')for(const [i,val] of Object.entries(dropOff))if(l.sell!==i)add('into'+i,'Deliver · '+val,{group:'Land at '+centre(c,l.to),hours:0,disabled:['sell','store'].includes(i)&&!listed(c,l.to,l.item)?'Open the exchange at a wholesale yard. Only listed goods.':undefined},()=>{
   l.sell=i;c.log('Destination · '+val+'. '+fallback)
 })
 function money(key,label){
   const n=l[key]
   for(const k of new Set([0,Math.max(1,n-1),n+1,n+5,value(c,l.item),value(c,l.item)*2]))if(n!==k)add(key+k,label+' · '+(k||'no limit'),{hours:0,group:label,hint:'Average per unit, including the changing market price.'},()=>{
      l[key]=k;c.log(k?label+' '+k+'.':'No limit.')
   })
 }
 if(l.buy==='buy')money('limit','Buy ceiling')
 if(l.sell==='sell')money('floor','Sell floor')
}
function times(c,add){
 connections(c,add)
 const l=c.f.draft
 for(const h of waits)if(l.delay!==h)add('lay'+h,h+'h layover',{hours:0,group:'Minimum wait at this stop'},()=>{
   l.delay=h;c.log('Earliest departure from now · '+date(runAt(c.hour,l))+'.')
 })
 for(const h of frequency)if(l.method!==h)add('freq'+h,h==='next'?'Leave as soon as ready':'Every '+h+'h',{hours:0,group:'Clock slots',hint:'Use the first slot after the minimum layover.'},()=>{
   l.method=h;l.start=0;c.log(clockText(l))
 })
 if(l.method!=='next'){
   const n=Number(l.method)
   for(const d of [-6,-1,1,6])if(Math.abs(d)<n)add('hour'+d,'Shift slot '+(d>0?'+':'')+d+'h',{group:'First slot at '+l.start+'h',hours:0},()=>{
     l.start=(l.start+d+n)%n;c.log(clockText(l))
   })
 }
}
export function lineScene(c){
 const f=c.f,v=selected(c)
 switch(f.page){
   case 'fleet':return f.fleet.map(x=>vehicleLine(c,x)).join('\n')
   case 'line':return lineNote(c,v)
   case 'manifest':return v.line.map((l,i)=>[
      (i+1)+'. '+trail(c,l),cargoName(c,l)+' · '+clockText(l)+(l.secure?' · guarded':''),bound(c,l),
      ['job','own'].includes(l.mode)?origin(l)+' → '+sink(l)+(l.partial?' · partial OK':' · full only')+(l.buy==='buy'?' · ceiling '+(l.limit||'none'):'')+(l.sell==='sell'?' · floor '+(l.floor||'none'):''):''
   ].filter(Boolean).join('\n')).join('\n\n')
   case 'dest':case 'via':return name(v)+' · '+(model(v).river?'Inland waterways only. ':'Public roads. ')+(f.page==='dest'?'Leave from '+centre(c,tail(v))+'. Add up to six legs.':'Choose a waypoint. Goods stay on board.')
   default:return legText(c)
 }
}
export function lineActions(c,add){
 const f=c.f,p=f.page
 if(p==='fleet'){
   pager(c,add,f.fleet,v=>menu(c,add,'car'+v.id,name(v)+' · '+centre(c,v.at),'line',vehicleLine(c,v),'Vehicles',()=>{f.pick=v.id}))
   menu(c,add,'new','Acquire another vehicle','buy','Delivered to this office.','Depot')
   return
 }
 if(p==='line'){line(c,add);return}
 if(p==='order'){order(c,add);return}
 if(p==='manifest'){menu(c,add,'line','Back to the timetable','line');return}
 if(p==='via'||p==='dest')destinations(c,add)
 if(p==='goods')goods(c,add)
 if(p==='rules')rules(c,add)
 if(p==='times')times(c,add)
 const back=p==='dest'?'line':'order'
 menu(c,add,'back',back==='line'?'Back to the timetable':'Back to the draft',back)
}
