// Each terminal has one ordinary collection every six hours, regardless
// of how many vehicles depart. Express bags have a destination and wait
// at each actual interchange until an eligible vehicle loads. No tick loop.
import {date,name,centre,driver,model,hub,stops,neighbours,worksAt} from './land.mjs'
import {menu,pager,change} from './ui.mjs'

const sack=(label,stages,time,fee,request,early,late)=>{
 const path=stages.split(' ')
 return {label,path,time,fee,request,early,late}
}
export const specials=[
 sack('The stay of sale','quay free court',12,18,
   'An order to stop the sale of a family boat. A widow at the ferry is still working the ropes. The moment someone signs for the boat she will be too late to bid.',
   'The marshal closes the sale book on a bid of seven coin. A month later the same boat carries the sacks of grain down to his own landing.',
   'The boat is being towed to a new landing. You can still make out the old name under two coats of paint.'),
 sack('The iron sample','mine pass market',14,21,
   'A broken link off the first chain forged below the mountain. The smith at the market must fit the second to the same curve before the iron cools.',
   'In the high arch of the market you find all three links on display. The join is as smooth as the new moon.',
   'The second chain has already been made. A crew of three has to break it up again with an anvil and a cold chisel.'),
 sack('Ten blue bottles','fen under still ink',24,32,
   'The glass house promises the bottles themselves will keep the water pure. The man who filled them has a wife in an isolation ward on the coast.',
   'A cold glass on the forehead, a little clean water in the cup. The doctor has put the word IMPROVING beneath six names.',
   'Flecks of black or green come up from the bottom of every bottle. At least three more houses have put up the yellow cloth.'),
 sack('The nameless issue','ink spire free quay',20,31,
   'An edition of a newspaper carrying only the names of dead men. A bill to remove them from the pension payments comes to a vote after supper.',
   'At the door of the pension office a woman makes a cross beside every name she knows. The usher fetches another pencil.',
   'No one is left in the house when the roll arrives except a reporter and a man paid to carry the benches outside.'),
 sack('Cold soil','red frost high pass',25,40,
   'Warm iron soil on its way to a boarding house high in the pass. A child there has a melon seed he has waited all winter to put in.',
   'By the time the first load of wool comes over the hill a pair of green leaves have come up in his cup.',
   'They keep a small coal fire going under the sill. The pot gets hot enough to crack before they manage to get a sprout.'),
 sack('Orders in triplicate','brass clock sun jade',28,40,
   'Three copies of an order for a man to relieve himself, a royal official whose arrival has always preceded his departure on the Meridian.',
   'The two officials shake hands. One of them falls asleep almost immediately. Someone has to stay to tell him which one he is when he wakes.',
   'The relief has gone back out on the last road. The official sits at his desk trying to write down how tired he is.'),
 sack('A mountain of wool','steppe vine green woods',25,39,
   'A right of first refusal for the workers of a blanket mill. The order is sewn in black thread along a strip of white canvas so the watch can read it without opening the pouch.',
   'The women sign for the wool at the door of the mill. Several of them are already wearing an end of it round their shoulders.',
   'The order has gone abroad. The day men stand by the gate and sort letters of discharge into four heaps by the colour of the ink.'),
 sack('The black ribbon','coast quay market pass ruin',25,44,
   'A medal for a man who died getting a cart out of a burning yard. No one can tell his mother which horse he brought with him. His brother has undertaken to find out.',
   'The little brown mare comes to the funeral with the medal between her ears. She is led by a boy with an arm in a sling.',
   'At the bottom of the churchyard a small boy holds the brown mare by the bridle. He fastens the ribbon round her neck all by himself.'),
 sack('Six turns of the key','inn green vine free spire',23,45,
   'The key to a room rented by six porters. They take turns at work and in the room, four hours at a time. A man who came home once a year took it away in his coat.',
   'The first man goes in and comes straight out again. “Someone’s put a cat in there.” He goes back in with some milk in a bowl.',
   'A carpenter has already taken the lock out. All the beds are made up for the incoming shift. Some of the men have been sleeping outside.'),
 sack('The first relief','orchard glass red fell sky clock',38,66,
   'A sealed report from a relief column. They have reached the place given in the orders. No one lives there. A cooking fire is still warm under the nearest tree.',
   'The second set of orders redirects them to the far steps in time to find a hundred people sheltering on the wrong side of a ridge.',
   'At the last turn a woman is sitting on some folded clothes. She points down into the dark and tells you where the others went.')
]
export const sorting=()=>specials.map(()=>({stage:0,deadline:0,vehicle:-1,paid:0,done:false,late:false,via:[],attempt:0}))
export const awaiting=(c,l)=>{
  if(!['common','post'].includes(l.mode))return -1
  return c.f.express.findIndex((x,i)=>x.deadline&&!x.done&&!x.hand&&x.vehicle<0&&specials[i].path[x.stage]===l.from&&specials[i].path[x.stage+1]===l.to)
}
export function boardSack(c,v,l){
 const i=awaiting(c,l)
 if(i<0)return
 const x=c.f.express[i]
 x.vehicle=v.id
 v.load.special=i
 if(!x.via.includes(v.id))x.via.push(v.id)
}
export function landSack(c,v,h){
 if(v.load.special===undefined)return 0
 return handover(c,v.load.special,h)
}
export function handover(c,i,h){
 const f=c.f,s=specials[i],x=f.express[i]
 x.vehicle=-1
 x.stage++
 if(x.stage===s.path.length-1){
    x.done=true
    x.late=h>x.deadline
    x.paid=x.late?Math.floor(s.fee/4):s.fee
    f.friends+=x.late?0:3
    c.log(s.label+' · '+(x.late?s.late:s.early)+' '+x.paid+' company coin.')
    if(!x.late){
      if(x.via.length>=2)c.mark('connection','Connected a through bag across different vehicles')
      if(f.express.filter(b=>b.done&&!b.late).length>=5)c.mark('express','Delivered five express bags on time')
    }
    return x.paid
 }
 if(f.notices)c.log(s.label+' is waiting at '+centre(c,s.path[x.stage])+' for the connection to '+centre(c,s.path[x.stage+1])+'.')
 return 0
}
export const countOpen=f=>f.express.filter(b=>b.deadline&&!b.done).length
const progress=(c,i)=>{
 const x=c.f.express[i],s=specials[i]
 return x.done?(x.returned?'returned to guard':x.late?'late':'delivered')+' · '+x.paid+' coin':
   x.deadline?(x.hand?'Carry to the office at '+centre(c,s.path[x.stage+1]):x.vehicle>=0?'Aboard '+name(c.f.fleet[x.vehicle]):centre(c,s.path[x.stage])+' → '+centre(c,s.path[x.stage+1]))+' by '+date(x.deadline)+(x.deadline<c.hour?' · '+(c.hour-x.deadline)+'h late':''):
   allowance(c,s)+'h · '+s.fee+' coin'
}
const allowance=(c,s)=>s.time+Number(c.done('letter:gold')||c.done('messenger:twenty'))*3+Number(c.job==='clock')*2
export function expressNote(c){
 const pending=c.f.express.flatMap((x,i)=>x.deadline&&!x.done?[i]:[])
 const priority=i=>c.f.express[i].hand?0:c.f.express[i].deadline>=c.hour?1:2
 const [i]=pending.sort((a,b)=>priority(a)-priority(b)||c.f.express[a].deadline-c.f.express[b].deadline)
 return i===undefined?'':specials[i].label+' · '+progress(c,i)+'.'
}
const slot=(c,i)=>specials[i].path.map(k=>centre(c,k)).join(' → ')
export function expressScene(c){
 const f=c.f,i=f.special
 if(f.page==='express'){
    return ['One ordinary collection per stop per six hours. For an express bag, line up post or common freight legs matching the named stops. One bag per departure. You can authorise the timetables before taking a bag.',
       ...f.express.flatMap((x,j)=>x.deadline&&!x.done?[specials[j].label+' · '+progress(c,j)]:[])].join('\n')
 }
 const x=f.express[i],s=specials[i]
 return [s.label+' · '+progress(c,i),slot(c,i),s.request,x.done?(x.returned?'The guard took responsibility for the rest of this journey.':x.late?s.late:s.early):
   'Deliver on time for full pay, one quarter when late. Each intermediate stop must unload. A route that only passes through is not a connection.',
   'Line coverage · '+s.path.slice(1).map((k,j)=>{
     const plans=f.fleet.filter(v=>v.line.some(l=>l.from===s.path[j]&&l.to===k&&['common','post'].includes(l.mode)))
     return centre(c,k)+' by '+(plans.map(name).join(' / ')||'no service')
   }).join(', ')].join('\n\n')
}
export function expressActions(c,add){
 const f=c.f
 if(f.page==='express'){
   pager(c,add,specials,(s,i)=>menu(c,add,'bag'+i,s.label+' · '+progress(c,i),'sort',slot(c,i),'Express bags',()=>{f.special=i}))
   return
 }
 const i=f.special,x=f.express[i],s=specials[i],group='Sorting table'
 if(!x.deadline&&!x.done)add('accept','Accept the bag',{hours:0,group,hint:'Start the clock. Drivers take the first eligible bag automatically.'},()=>{
   x.deadline=c.hour+allowance(c,s)
   c.log('The lead seal goes on at '+date(c.hour)+'. Due '+date(x.deadline)+'.')
 })
 if(x.deadline&&!x.done&&x.vehicle<0)add('abandon','Return the bag to the postal guard',{hours:1,group,hint:'Give up payment. This dispatch is closed. +2 opposition.'},()=>{
   x.done=true;x.late=true;x.returned=true;x.hand=false;f.revolt+=2
   c.log('The guard puts the bag in his own pack. He crosses out the old time but leaves the date intact.')
 })
 menu(c,add,'express','Other express bags','express')
}
