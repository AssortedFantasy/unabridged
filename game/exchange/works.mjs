import {ports,portName,regions,roads,all,short,uses,useOf,groups,category,mills,prices,join,show,change,left,scaled,has,sign} from './goods.mjs'
import {money,logbook,ship,quote,space,target,put,atSea,arrive,paths,freight} from './world.mjs'

// Private stores live in town.bin and never decay. The automatic book has
// one balance, separate from personal coin. Every withdrawal is voluntary.
export const findShop=(f,p,k)=>f.towns[p].works.find(w=>w.k===k)
export const owned=f=>ports.flatMap(p=>f.towns[p].works.map(w=>[p,w]))
const names={closed:'Rest',store:'Workshop',sell:'Merchant',auto:'Manager',chain:'Supplier'}
const modes={
  closed:'No purchases, work or wages.',
  store:'Use only stored inputs. Keep the finished batch.',
  sell:'Use only stored inputs. Sell output locally.',
  auto:'Buy missing inputs. Sell locally if the shift makes a profit.',
  chain:'Buy missing inputs. Keep output even at a loss.'
}
export function site(p,k){
  const local=regions[p].raw[k]
  if(local)return {
    item:k,name:short(k)+' lease',yieldN:local>=5?3:2,inputs:{},text:'Your day gang sets aside the employer’s share at the side of the yard.'
  }
  return mills[k]
}
export const premium=k=>['exWagon','exClock','exTackle','exCoat','exPick'].includes(k)
export const costOf=(p,k)=>regions[p].raw[k]?10+prices[k]*2:Math.min(65,14+prices[k]*2+(regions[p].shops.includes(k)?0:5))
function wage(f,k){
  return 2+Number(premium(k))+(f.charter==='mutual'?1:0)
}
function result(f,p,w){
  const r=site(p,w.k),t=f.towns[p],count=1+w.level
  const n=r.yieldN*count+(w.master?(f.charter==='freehold'?2:1):0)
  const inputs=scaled(r.inputs,count)
  const orders=left(t.bin,inputs),shortage=show(orders)
  const fees=wage(f,w.k)*count
  const buy=w.mode==='auto'||w.mode==='chain'
  const sell=w.mode==='sell'||w.mode==='auto'
  const stopped=w.mode==='closed'
  const sizes=Object.keys(inputs)
  const allowed=sizes.every(k=>spaceFor(t,k,orders[k]))
  const cost=fees+sizes.reduce((sum,k)=>sum+quote(f,p,k,orders[k],true),0)
  const saleN=sell?Math.min(n,space(f,p,w.k)):0
  const proceeds=quote(f,p,w.k,saleN,false)
  const margin=proceeds-cost
  const reason=stopped?'Resting':!buy&&shortage?'Store '+shortage:!allowed?'Market short of '+show(left(t.stock,orders)):
    cost>f.balance?'Fund '+(cost-f.balance)+' more coins':w.mode==='auto'&&margin<=0?'No cash profit':
    !sell&&(t.bin[w.k]||0)>=w.limit?'Stock limit met':sell&&saleN===0?'No room in the yard':''
  return {reason,n,orders,inputs,fees,cost,saleN,proceeds,margin}
}
const spaceFor=(t,k,n)=>!n||t.stock[k]>=n
export function operate(c,h){
  const f=c.f
  if(f.freeze)return
  for(const [p,w] of owned(f)){
    if(w.mode==='closed')continue
    const x=result(f,p,w),t=f.towns[p]
    const issue=x.reason
    w.last=issue||('Made '+x.n+', sold '+x.saleN+' · '+sign(x.margin)+' coin')
    if(issue)continue
    for(const [k,q] of Object.entries(x.orders))if(q)put(f,p,k,-q)
    change(t.bin,x.orders)
    change(t.bin,x.inputs,-1)
    change(t.bin,{[w.k]:x.n-x.saleN})
    if(x.saleN)put(f,p,w.k,x.saleN)
    money(f,-x.cost); money(f,x.proceeds)
    logbook(f,portName(p)+' · '+short(w.k)+' · '+w.last)
    w.output+=x.n;w.net+=x.margin;w.days++;f.wages+=x.fees
    if(f.charter==='mutual')t.health=Math.min(8,t.health+1)
    if(w.days===10)c.mark('trade','Kept a workplace open for ten shifts')
  }
  // Scheduled trains load after all shifts, in roster order. A train may
  // carry a loss-making feeder leg to support downstream manufacturing.
  for(const job of f.trains){
    if(!job.on)continue
    const r=rail(f,job,h)
    if(r.issue){job.last=r.issue;continue}
    const {from,to,k,n,policy}=job
    if(policy==='buy')put(f,from,k,-n)
    else change(f.towns[from].bin,{[k]:n},-1)
    money(f,-r.cost,'Load '+n+' '+short(k)+' at '+portName(from))
    ship(f,from,to,k,n,r.path,h,-1,policy==='feed'?'store':'sell',r.cost)
    job.days++; job.last='Loaded '+n+' · '+r.cost+' spent'
    if(job.days>=5)c.mark('line','Kept a regular freight service')
  }
}
export function rail(f,j,departure){
  const {from,to,k,n,policy}=j, t=f.towns[from],path=paths(f,from)[to]
  const buy=policy==='buy',carriage=Math.max(1,Math.ceil(freight(path,n)/(j.cart?3:2)))
  const cost=carriage+(buy?quote(f,from,k,n,true):0)
  const ahead=atSea(f,to,k,departure+path.hours)
  const base=(f.towns[to].stock[k]||0)+ahead
  const offer=quote(f,to,k,Math.min(n,Math.max(0,space(f,to,k)-ahead)),false,base)
  const stored=(f.towns[to].bin[k]||0)+f.loads.reduce((s,l)=>s+(l.to===to&&l.key===k&&l.action==='store'?l.n:0),0)
  const issue=buy&&(t.stock[k]||0)<n?'Not enough for sale':!buy&&(t.bin[k]||0)<n?'Private stock low':
    cost>f.balance?'Needs '+cost+' working capital':policy==='feed'&&stored+n>16?'Destination at '+stored+'/16 including transfers. '+(stored>=16?'Use or withdraw stock there first.':'Reduce the load to '+(16-stored)+' or less.'):
      policy!=='feed'&&offer-cost<j.min?'Margin below '+j.min:''
  return {cost,offer,carriage,path,issue}
}
export function investment(c,add){
  const f=c.f,p=f.port,k=f.item,r=site(p,k)
  if(!r)return
  const owner=findShop(f,p,k)
  const group='Workplace'
  if(owner){
    add('office','Inspect '+r.name,{hours:0,group},()=>{f.page='shop';c.log('The foreman opens the day book to the page with your name on it.')})
    return
  }
  const fee=costOf(p,k)
  add('found','Buy '+r.name+' · '+fee,{group,cost:{coin:fee},hint:'Start closed. A shift makes '+r.yieldN+' '+short(k)+' for '+wage(f,k)+' wages'+(show(r.inputs)?' and '+show(r.inputs):'')+'.'},()=>{
    f.towns[p].works.push({k,level:0,mode:'closed',limit:12,output:0,net:0,days:0,last:'New workplace',master:false})
    f.page='shop'; c.mark('owner','Opened a workplace on the exchange')
    c.log(regions[p].raw[k]?'For your fee you have the right to open a second working alongside the common land. The neighbours insist on walking the boundary with you.':'The foreman takes you round the back to see where the privy drains. “Everybody looks at the roof,” she says. “The last one nearly lost the whole row.”')
  })
}
function managed(c){
  const f=c.f
  return findShop(f,f.port,f.item)
}
export function shopText(c){
  const f=c.f,p=f.port,k=f.item,w=managed(c),x=result(f,p,w), r=site(p,k)
  return r.name+' · '+names[w.mode]+' · '+(1+w.level)+' crew'+(w.level?'s':'')+
    '\nShift · '+(show(x.inputs)||'No inputs')+' and '+x.fees+' wages → '+x.n+' '+short(k)+
    '\nCurrent terms · '+(x.reason||('pay '+x.cost+', sell '+x.saleN+' for '+x.proceeds))+
    '\nPrivate store · '+(show(f.towns[p].bin)||'empty')+
    '\nLast · '+w.last+'\nTotal · '+w.days+' shifts, '+w.output+' made, '+sign(w.net)+' coin. Stored inputs count as paid for.'
}
export function shop(c,add){
  const f=c.f,w=managed(c),p=f.port,k=f.item
  const group='Shift instructions'
  for(const [key,label] of Object.entries(names))if(w.mode!==key){
    add('mode'+key,label,{group,hours:0,hint:modes[key]+' At midnight, using company funds.'},()=>{
      w.mode=key; c.log(modes[key])
    })
  }
  if(['chain','store'].includes(w.mode))add('limit','Stop at '+(w.limit===12?36:12)+' stored',{group,hours:0,hint:'Current production limit · '+w.limit+'. A final batch may overrun.'},()=>{
    w.limit=w.limit===12?36:12; c.log('The storekeeper draws a new chalk line on the wall.')
  })
  const improvements='Works'
  if(w.level<2)add('improve','Hire another crew',{group:improvements,cost:{coin:12+w.level*10,exPlank:2,exNail:1},hours:3,hint:'Run one extra batch each shift. Also pay another wage and supply the extra inputs.'},()=>{
    w.level++;c.xp('craft',2); c.log('You knock through the partition into the yard next door. The workmen start with a shelf for their cups.')
  })
  if(!w.master){
    const skill=c.rank('craft')>=4||c.rank('heart')>=5||w.days>=5
    add('master','Set up an apprenticeship',{group:improvements,disabled:!skill?'Craft 4, heart 5 or 5 shifts':'',cost:{coin:18,ink:1},hint:'An extra unit every shift, or two with a free workshop charter.'},()=>{
      w.master=true; c.xp('heart',2); c.log('Every worker gets a fortnight teaching the new hand. By the end the young woman knows three ways to do each job and has made a useful change to two of them.')
    })
  }
  if(f.towns[p].works[0]!==w)add('priority','Work first here',{group:improvements,hours:0,hint:'Run before the other local workplaces. Helps feed later shifts.'},()=>{
    const a=f.towns[p].works;a.splice(a.indexOf(w),1);a.unshift(w)
    c.log('Your order goes at the head of the roster.')
  })
  add('buyinputs','View output and store goods',{group:improvements,hours:0},()=>{ f.page='quote'; c.log('You step out into the yard.') })
  for(const input of Object.keys(site(p,k).inputs))add('source'+input,'Source '+short(input),{group:'Inputs',hours:0,hint:'View prices and store, buy or manufacture this input.'},()=>{
    f.item=input; f.cat=category(input); f.page='quote';c.log('You ask who supplies the '+short(input)+'.')
  })
}
export function projectText(c){
  const f=c.f
  return (f.freeze?'All your shifts and regular freight lines are paused.':'Work and loading start at midnight, in district and roster order. Empty funds stop a shift. Paid freight continues in transit.')+
    '\n\n'+(owned(f).map(([p,w])=>join([portName(p),short(w.k),names[w.mode],w.last])).join('\n')||'Pick any product at the counter to start a workshop. Buy a lease where a raw material is produced.')+
    '\n\nRevenue '+f.revenue+' · spent '+f.expense+' · including wages '+f.wages+'. Deposits and personal trades are excluded.'
}
export function projects(c,add){
  const f=c.f
  const sites=owned(f)
  add('pause',f.freeze?'Resume the company':'Pause automatic spending',{group:'Company',hours:0,hint:'Halts all owned shifts and regular freight routes. Goods in transit still arrive.'},()=>{
    f.freeze=!f.freeze;c.log(f.freeze?'The day books go into a locked cupboard.':'The clerks find their pens where they left them.')
  })
  function inspect(p,w){
    f.port=p; f.item=w.k; f.page='shop'; f.cat=category(w.k)
    c.log('You turn to '+portName(p)+' in the company ledger.')
  }
  for(const w of f.towns[f.port].works){
    add('look'+w.k,site(f.port,w.k).name,{group:'Local works',hours:0,hint:w.last},()=>inspect(f.port,w))
  }
  if(!sites.length)return
  // Remote inspections use signed letters. They never teleport the player.
  for(const [p,w] of sites)if(p!==f.port&&w.mode!=='closed')add('shut'+p+w.k,'Rest '+short(w.k)+' in '+portName(p),{group:'Orders by post',hours:0,hint:'Visit to resume this workplace.'},()=>{
    w.mode='closed';c.log('The notice leaves by the next post. No more shifts will run there.')
  })
}
export const policies={buy:'Buy and resell',feed:'Transfer stock',sell:'Sell from store'}
export const formatRoute=j=>join([portName(j.from)+' to '+portName(j.to),j.n+' '+short(j.k),policies[j.policy]])
export function dispatchText(c){
  const f=c.f
  return 'Standing orders load after shifts. Each service uses a separate vehicle and the common purse. Resale tests quotes before departure. Prices can change on the way.'+
    '\n\n'+(f.trains.map(j=>formatRoute(j)+' · '+(j.on?j.last:'paused')+' · '+j.days+' runs').join('\n')||'To start, choose a good and then Send freight. Choose a destination and establish a line.')+
    '\n\n'+(f.loads.filter(l=>l.who<0).map(l=>l.n+' '+short(l.key)+' to '+portName(l.to)+' · '+(l.eta-c.hour)+'h').join('\n')||'No private cargo in transit.')
}
export function dispatch(c,add){
  const f=c.f
  f.trains.forEach((job,i)=>add('route'+i,formatRoute(job),{group:'Standing orders',hours:0,hint:job.last},()=>{
    f.selected=i; f.page='train'; c.log('You turn to the route sheet.')
  }))
}
export function trainText(c){
  const f=c.f,j=f.trains[f.selected],r=rail(f,j,24*(f.day+1))
  return formatRoute(j)+' · '+(j.on?'running':'paused')+' · '+j.days+' consignments\n'+
    r.path.hours+'h by road · '+r.carriage+' freight · '+r.cost+' total cost'+
    (j.policy==='feed'?' · store up to 16':' · predicted bid '+r.offer+' · minimum margin '+j.min)+
    '\n'+(r.issue||'Ready for the next midnight.')+' Last · '+j.last
}
export function train(c,add){
  const f=c.f,j=f.trains[f.selected],group='Standing order'
  add('toggle',j.on?'Pause service':'Start service',{group,hours:0,hint:'Runs every midnight when funded and eligible.'},()=>{
    j.on=!j.on; c.log(j.on?'The driver gets a signed release for the wagons.':'The wheels are chocked.')
  })
  for(const k of Object.keys(policies))if(k!==j.policy)add('policy'+k,policies[k],{group,hours:0,hint:{
    sell:'Take goods from private origin stores and sell at destination.',buy:'Buy public stock at origin and resell.',feed:'Private store to private store. Pay freight even without profit.'
  }[k]},()=>{
    j.policy=k; c.log('You enter the new instructions. '+policies[k]+'.')
  })
  add('size','Load '+(j.n===6?1:j.n===3?6:3)+' per run',{group,hours:0},()=>{
    j.n=j.n===6?1:j.n===3?6:3; c.log('The porter chalks the new load size on the bar.')
  })
  if(j.policy!=='feed')add('margin','Set margin to '+(j.min===1?5:j.min===5?12:1),{group,hours:0,hint:'Minimum predicted profit after loading and carriage. Stored goods count as paid.'},()=>{
    j.min=j.min===1?5:j.min===5?12:1; c.log('The clerk adjusts your bidding limit.')
  })
  if(!j.cart)add('cart','Add a freight cart',{group,cost:{exWagon:1},hint:'Pay a third of ordinary freight instead of half. Committed to this route.'},()=>{
    j.cart=true;c.log('They paint the names of the two yards on the tailboard.')
  })
  if(!j.on)add('retire','Sell this line for 8 coins',{group,hint:'Permanently retire the route and its equipment. Any loads already paid for still arrive.'},()=>{
    f.trains.splice(f.selected,1); f.page='dispatch'; c.give('coin',8); c.log('The next owner takes receipt of the old lists complete with the names of every driver.')
  })
}
