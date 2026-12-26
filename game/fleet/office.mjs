import {wallet,addStore} from './clock.mjs'
import {total,name,model,driver,centre,date,link,neighbours,tags,hasTag,worksAt,trail} from './land.mjs'
import {menu,pager,change} from './ui.mjs'
import {influence,ally,grudge,fingers,study} from '../heist/ledger.mjs'
import {available} from './staff.mjs'
const amount=v=>[...new Set([1,5,10,25,50,100,v])].filter(n=>n>0&&n<=v)
export function accountText(c){
 const f=c.f
 return [
   'Personal '+c.count('coin')+' · Company '+f.cash+' · In reserve '+(f.under.bond?.amount||0)+' coin.',
   'Income '+f.earned+' · Expenses '+f.spent+' · Net '+(f.earned-f.spent)+' before transfers. Fees and wages '+f.wages+' · Toll revenue '+f.tolls+'.',
   'Legs '+total(f)+' · Units '+f.units+' · Relayed '+f.relays+' · Riders '+f.riders+' · Sold wholesale '+f.sales+' · Donated '+f.aid+'.',
   'Road losses '+f.damage+' · Insurer paid '+f.claimValue+' on '+f.claims+' claims. Certificates outstanding '+f.chits+'.',
   'Supply your own firm only with money you can spare. There is no automatic transfer from your pocket.'
 ].join('\n\n')
}
export function accounts(c,add){
 const f=c.f
 for(const n of amount(c.count('coin')))add('bank'+n,'Deposit '+n,{hours:0,group:'Into company',cost:{coin:n}},()=>{
   f.cash+=n;c.log(n+' coin turned over to the clerk.')
 })
 for(const n of amount(f.cash))add('draw'+n,'Withdraw '+n,{hours:0,group:'Into your pocket'},()=>{
   f.cash-=n;c.give('coin',n);c.log('The clerk initials your receipt for '+n+' coin.')
 })
 add('wage','Carry boxes for another firm',{group:'Casual work',hours:4,hint:'Earn 6 company coin. Haul and might improve the rate.'},()=>{
   const n=6+Math.min(4,Math.floor(c.trait('might')+c.trait('haul')))
   f.cash+=n
   c.xp('heart')
   c.log('You get a knot of cord under a fingernail. A big woman with a hairpin works it out. Your account is up '+n+' coin.')
 })
 add('notices',f.notices?'Silence arrival notices':'Announce arrivals',{group:'Company',hours:0,hint:'The company log always records activity.'},()=>{
   f.notices=!f.notices
   c.log(f.notices?'You set out the little bell on the counter.':'A piece of soft leather goes around the clapper.')
 })
 add('name','Change the sign',{group:'Company',hours:0,input:{label:'Carrier’s name',limit:36,initial:f.title}},answer=>{
   f.title=answer||'The Common Carrier'
   c.log('The sign painter sets out '+f.title+' in letters of an even height.')
 })
}
// The buyers reserve the seller a seat on every connected concession. Keep
// a paid express alongside it if that would reach the destination sooner.
function tracks(c){
 const f=c.f,from=f.site,post=f.routes.filter(a=>a.from===from)
 if(f.charter!=='house')return post
 const lanes=[],paths=new Map([[from,[from]]])
 for(const [k,path] of paths)for(const to of neighbours(c,k)){
   if(!f.roads[link(k,to)]||paths.has(to))continue
   const next=[...path,to]
   paths.set(to,next)
   lanes.push({to,path:next,free:true})
 }
 return [...lanes,...post.filter(r=>!paths.has(r.to)||Math.floor(r.path.length/2)<Math.floor(paths.get(r.to).length/2))]
}
export function routeText(c){
 const f=c.f
 return [
   'Every completed post leg establishes a one-way public connection. The local innkeepers supply a light relay. A seat costs a chit, a road voucher or 4 personal coin. Travel takes an hour for every two links, rounded up.',
   f.charter==='house'?'The buyers keep a free seat for you on every road you graded. Join roads end to end for a through ride.':'',
   tracks(c).map(r=>(r.free?'Reserved · ':'')+trail(c,r)).join('\n')||'No service from this desk. Send a post vehicle from here to a second terminal.',
   f.chits+' coach chits to collect · '+c.count('fleetPass')+' in hand.'
 ].filter(Boolean).join('\n\n')
}
export function ride(c,add){
 const f=c.f
 if(f.chits)add('chits','Collect '+f.chits+' chits',{hours:0,group:'Passenger counter'},()=>{
    c.give('fleetPass',f.chits)
    c.log('A sheaf of '+f.chits+' tickets, held together with a single red thread.')
    f.chits=0
 })
 const payment=c.has('fleetPass')?{fleetPass:1}:c.state.bag.msgSeat?{msgSeat:1}:{coin:4}
 pager(c,add,tracks(c),r=>add((r.free?'seat':'ride')+r.to,(r.free?'Free seat to ':'Ride to ')+centre(c,r.to),{hours:Math.ceil((r.path.length-1)/2),cost:r.free?{}:payment,group:'Ready relays',hint:trail(c,r)},()=>{
   c.move(r.to)
   c.log(r.free?'The guard lifts a board marked RESERVED. Underneath, your old company sign, upside down. The paint has worn off in two little ovals.':'You travel for once with no responsibility at all for the coach. A man opposite offers to tell you the trouble with its management.')
 }))
}
export function riskText(c){
 const f=c.f
 return [
    'Heat '+f.heat+'/10 · Seizures '+f.seizures+' · Contraband delivered '+f.sly+'. At 8 heat no new spirits leave.',
    f.charter==='crown'||f.cellar==='closed'?'The still is closed to you. Change existing spirit orders before the next loading. Jars already aboard finish their journey.':'Choose unlicensed spirits on a draft to take on a private distiller’s jars. They pay 6 plus one per jar and one per link. A single seizure loses the load. Heat rises by 1 on success, 3 on seizure. Other loaded services cool it by 1.',
    f.lastLoss?'Latest road claim · '+centre(c,f.lastLoss.at)+' '+date(f.lastLoss.h)+' · '+f.lastLoss.price+' assessed. '+(f.lastLoss.closed?'Closed.':f.lastLoss.h+72<=c.hour?'Recovery expired.':f.lastLoss.damaged?'Contents spoiled. Only the wheel is worth following.':f.lastLoss.item&&!f.lastLoss.settled?'Wait for settlement to recover the load.':'Unclaimed until '+date(f.lastLoss.h+72)+'.'):'No road losses on file.',
    f.signal?'Jack has taught the crews to recognise a short bottle.':'',
    f.story.run==='shadow'?'The clerk knows your coat.':'',
    f.cellar==='inside'?'The still sends you the private list.':''
 ].filter(Boolean).join('\n\n')
}
export function risk(c,add){
 const f=c.f,group='Excise'
 if(f.heat){
   add('low','Stand down for inspection',{group,hours:12,hint:'Cool by 3. Other schedules keep running.'},()=>{
     f.heat=Math.max(0,f.heat-3)
     c.log('The empty carts go through first, each followed on foot by a man with a measuring stick. The clerk adds up the measurements and asks for tea.')
   })
   if(c.job==='salt'||fingers(c)>=4||c.done('wanted:runner')||ally(c,3))add('square','Settle with the dock clerk',{group,hours:1,hint:'Pay 4 company coin for a clean slate.',disabled:f.cash<4?'Need 4 company coin.':undefined},()=>{
     wallet(f,-4);f.heat=0
     c.log(c.job==='salt'?'You drop a pinch of salt on the bill. The clerk has recognised you from the old days. He makes a great show of wiping the ink off with it.':'Renn has forwarded a letter of introduction. It is blank except for the amount folded into it.')
   })
   if(c.done('bar:law5')||c.job==='palm'||c.done('heist:trial'))add('appeal','Challenge the customs notice',{group,hours:2,hint:'Use the notice rule, a royal inquiry or a clerk’s empty pocket. −4 heat.'},()=>{
     f.heat=Math.max(0,f.heat-4)
     c.log('The bench waits for the inspector to produce the notice. It waits a very long time.')
   })
 }
 if(f.lastLoss&&f.lastLoss.h+72>c.hour&&!f.lastLoss.closed){
   const l=f.lastLoss
   if(l.item&&l.n&&!l.damaged&&l.settled){
     const local=f.site===l.at
     const search=c.job==='wolf'||c.job==='field'||c.rank('wild')>=4
     const contact=c.job==='waste'||ally(c,3)||c.done('wanted:runner')
     const cost=l.indemnity+Number(!local&&!contact)*3
     const to=centre(c,l.at)
     add('recover','Reclaim '+l.n+' '+c.item(l.item).name,{group:'Unclaimed property',hours:search||contact?1:4,
       hint:'Lands in the freight shed at '+to+'. Repay '+l.indemnity+' indemnity.'+(!local&&!contact?' A local agent costs another 3.':'')+' Forfeit the wheel.',
       disabled:f.cash<cost?'Need '+cost+' company coin.':undefined},()=>{
       wallet(f,-cost);l.closed=true
       addStore(c,l.at,l.item,l.n)
       c.log((c.job==='waste'?'You learned long ago to turn the sacking inside out before deciding who owned it. The mark is on the seam.':
         contact?'A boy walks the length of a row of carts tapping each in turn. You hear a knock from within the last.':
         search?'The wheel has sloughed dry mud all the way from the scene of the accident to a stable door.':
         local?'On the clerk’s desk is a receipt for a coat with your consignment number on the back. The clerk is still wearing the coat.':
         'The agent sends a receipt grubby with fingerprints. “If I had gone an hour later,” she writes, “you would have had to bid against yourself.”')+
         ' The recovered goods are at '+to+'.')
       c.mark('salvage','Recovered cargo at the scene of a loss')
       c.xp(contact?'guile':'wild',2)
     })
   }
   add('track','Follow the tracks to the breaker’s yard',{group:'Unclaimed property',hours:5,hint:'Up to 72 hours after a loss. Pay 2 company coin to recover a wheel and a covering note.',disabled:f.cash<2?'Need 2 company coin.':undefined},()=>{
     wallet(f,-2);l.closed=true
     c.give('fleetWheel');c.give('fleetPaper')
     c.log('A little boy is driving the wheel round the yard with a stick. Its owner agrees to part with it if you will wait for him to finish his lap.')
     c.xp('wild',2)
   })
 }
 if(f.sly>=3&&!f.cellar){
   if(f.charter!=='crown')add('private','Buy the private list',{group,hint:'Keep trading. Gain a permanent 3 point reduction in excise risk. 18 company coin.',disabled:f.cash<18?'Need 18 company coin.':undefined},()=>{
     wallet(f,-18)
     f.cellar='inside';f.coverup=true
     c.log('The list is of men who should never be met on an empty road. The distiller has entered his own name in two different hands.')
     c.mark('distiller','Earned a place at the private still')
   })
   add('inform','Give the ledger to the parish',{group,hint:'End spirit runs. The parish pays 30 company coin. Clear all heat and add 5 goodwill.'},()=>{
     f.cellar='closed';f.heat=0;f.friends+=5
     wallet(f,30)
     c.mark('dry','Closed the distiller’s line')
     c.log('When you reach the yard a man is still sitting on a full jar eating his breakfast. He gets up, finishes standing and helps the younger men roll it away.')
   })
 }
}
const goals=[
 ['Chain',c=>Object.values(c.f.yards).filter(y=>y.rank&&y.handled).length,5,'operating sheds with deliveries'],
 ['Pilotage',c=>c.f.fleet.filter(v=>model(v).river).reduce((n,v)=>n+v.times,0),8,'inland boat legs'],
 ['Confidence',c=>c.f.staff.filter(r=>r.answer==='yes').length,4,'drivers’ requests granted'],
 ['Civic work',c=>c.f.friends,15,'goodwill'],
 ['Investment',c=>c.f.earned-c.f.spent,120,'net company coin']
]
export function hallText(c){
 const f=c.f
 return [
   'Road committee · Goodwill '+f.friends+' · Opposition '+f.revolt+'. '+(f.charter?'Charter · '+f.charter+'.':'Meet any two ambitions to incorporate.'),
   goals.map(([name,fn,n,text])=>name+' · '+fn(c)+'/'+n+' '+text).join('\n'),
   'Seats free to schoolchildren, fair tolls, honoured policies and relief earn goodwill. High tolls, disputed losses and broken promises bring opposition. Every 8 unaddressed complaints brings a deputation.'
 ].join('\n\n')
}
export function hall(c,add){
 const f=c.f,group='The committee'
 if(f.revolt>=8){
   const skilled=influence(c)>=4||c.done('bar:silk')||c.job==='house'
   add('council','Hold an open hearing',{group,hours:skilled?3:8,hint:'Remove 8 opposition. Earn 2 goodwill. Public speaking shortens the hearing.'},()=>{
     f.revolt-=8;f.friends+=2
     c.log('A driver has brought his little door off its hinges to show the committee exactly where he had to nail one pane over another. The frame goes round the room.')
     c.xp('heart',2)
   })
   add('fund','Pay into the roadside fund',{group,hint:'Spend 12 company coin and clear all opposition.',disabled:f.cash<12?'Need 12 company coin.':undefined},()=>{
     wallet(f,-12);f.revolt=0
     c.log('The fund spends the first four coin on a handrail a mile from the office. You see it every time you come that way.')
   })
 }
 if(f.friends>=5&&!f.plate)add('plate','Accept the carrier’s plate',{group},()=>{
   f.plate=true;c.give('fleetPlate')
   c.log('The brass has a fine brushed finish. Under the town arms is the motto “Arrive together.” Wear it to save a coin on loading.')
 })
 if(f.mail>=5&&!f.cap)add('cap','Call on the mail coach guild',{group},()=>{
   f.cap=true;c.give('fleetCap')
   c.log('A small awkward ceremony during which every driver has to pretend to try on your new cap.')
 })
 if(f.fleet.filter(v=>v.times).length>=4&&!f.horse)add('horse','Choose a saddle mare',{group},()=>{
   f.horse=true;c.give('fleetHorse')
   c.log('You go in among the horses with your hand held palm up. The grey mare takes a good mouthful of your collar and starts leading you towards the gate.')
 })
 if(!f.charter){
   const needed=goals.filter(([,fn,n])=>fn(c)>=n).length
   for(const [id,label,hint,text] of [
     ['common','Grant the workers shares','Shorter shifts for all. No more fatigue. Give the crew a coin from every paying leg.','Every crew member signs twice, in a space marked EMPLOYEE and another marked PROPRIETOR. A woman with a milk cart comes in to ask if she can join.'],
     ['crown','Sign a royal post charter','Mail receipts +3 per occupied leg. Unlicensed spirits are barred.','The postmaster brings twelve numbered bags and a leather docket of heavier cloth for anything addressed to the king.'],
     ['house','Sell the roadside leases','Receive 90 company coin. Surrender all tolls. Keep the surfaces and ride free on every road you grade.','Your buyers replace the boards overnight. For several winters you notice people stopping to read the place where your name used to be. They keep one seat for you on every line. Ask at Passenger connections.']
   ])add('charter'+id,label,{group:'Permanent charter',hint,disabled:needed<2?'Meet two ambitions.':f.revolt>=8?'Resolve opposition.':undefined},()=>{
      f.charter=id
      if(id==='house'){
        wallet(f,90)
        for(const road of Object.values(f.roads))road.tariff='free'
      }
      if(id==='common')for(const d of f.staff)d.tired=0
      c.mark(id,label)
      c.log(text)
   })
 }
}
