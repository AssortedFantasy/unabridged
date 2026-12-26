import {ids,key,name,names} from './people.mjs'
import {newMeal} from './table.mjs'
import {chooseShifts,shiftInfo} from './shifts.mjs'
// Recompute each basket from its path. Deliveries spend supplies on dispatch.
// Two jobs at each height, any order. All jobs possible with the basic neighbours.
// One end of an actual cord must be the first stop. Gil substitutes a pulley.
const jobs=[
 ['First breakfast','A first bowl for the glaziers','The enamel bowl has a name on the bottom. Lis, glazier, upper air. There is a thumbprint in the grease where someone held it very tight. Try any two linked neighbours.',2,2,2,0,
 'A young woman swings out of the white glare on a pair of ropes. She eats in mid-air, with the bowl cradled against her chin. “You took your time. It’s been four months.” She thought Sefe had gone away to visit family. You are the one who tells her.'],
 ['East ropes','Tea for the early shift','Lis has a proposition. The glaziers, painters and men who catch the birds have been paying a boy to climb the tower with their breakfasts. He’s finally grown too broad for the hole in the roof.',3,4,6,1,
 'Lis feeds the youngest girl first. She has red welts on her nose where the goggles sit. “My daughter,” says Lis. “The first thing I teach them is to sit with their feet hanging out.”'],
 ['South ropes','A long carry in the sun','Put up something cool for the whitewash gang. Heat must fall to one or less. Each crossing loses one, unless Cor wraps the basket.',3,6,2,0,
 'You can tell how hot it is out there by the way the whitewash stiffens on the brushes between strokes. A man wearing nothing but a harness drinks two cups in quick succession.'],
 ['The blind turn','Breakfast for the bird catchers','They work high above the range of stairs, where the swifts get caught in the wet plaster. No fish near the birds. Serve without Fara.',4,6,6,2,
 'A laughing woman in a huge hat slides back along the wire. “They won’t let us near the old bird room,” she says. “Said there wasn’t a room to be had up here. I had my first child in that room.”'],
 ['Night glass','Feed the moonlight gang','Hot food, in quantities. They have been replacing the glass in a disused room every night on the orders of a very strange old man.',4,10,3,3,
 'The old man turns out to be a boy with white hair. He brings you an invoice in a round childish hand. REPAIR OF THE COMMON ROOM. Paid monthly, by a levy on every food basket that goes up the ropes.'],
 ['The missing room','A search party on the lines','Dozens are willing to look for the room. Start them at different heights. They need at least five stops and two measures of heat.',5,9,8,2,
 'They find the room in plain sight. Eight different windows look into it. Through each you can see the view from the one opposite, perfectly reproduced in paint. Lis puts a boot through a convincing likeness of her own house.'],
 ['The ninth window','The first hot meal indoors','There is no staircase. Everything must come in on the lines. Send the first meal through at least six windows.',6,11,9,3,
 'A single patch of sky shows through the wet paint. The rest is table, new plaster, raincoats hung up to dry. Lis comes in with a brass water jug and shuts the shutters. Even the noise of the wind disappears. “Let’s have a little peace and quiet,” she says.']
]
const supplies={bread:[2,0,0],herb:[0,2,0],wood:[0,0,2],feastLunch:[4,2,1],plotPie:[5,0,1],coreHare:[4,0,0],coreBrown:[0,4,0],coreCure:[3,0,0],supperPicnic:[3,3,1]}
function hands(f){
 const h=f.home
 return [
  '+3 portions',
  '+'+(h[1]==='boiler'?5:3)+' cups',
  'Wrap against cooling for '+(h[2]==='paper'||f.trips[24]==='proof'?'all crossings':'two crossings'),
  'Restore at least 5 heat, +2 cups'+(h[3]==='shoes'?', +2 portions':''),
  h[4]==='auction'?'Double cups':'Match cups to portions if short',
  '+4 portions'+(h[5]==='smoker'?'':' and lose 1 heat'),
  '+1 portion and cup, next stop anywhere'+(h[6]==='curtain'||f.trips[16]==='guide'?', enter from anywhere':''),
  '+'+(h[7]==='kiln'?4:1)+' portions and +2 heat'+(f.trips['07']==='cabin'?', +2 cups':'')
 ]
}
function basket(f,path=f.plan.path,id=f.plan.side===f.plan.loaded?f.plan.id:''){
 const h=f.home,[food,tea,fire]=supplies[id]||[0,0,0]
 let a=2+food+(f.plan.boat?2:0),b=2+tea+(f.shows.allnight?2:0),r=3+fire,w=0
 for(const [n,i] of path.entries()){
  if(n&&w===0)r=Math.max(0,r-1)
  if(w>0)w--
  switch(i){
   case 0:a+=3;break
   case 1:b+=h[1]==='boiler'?5:3;break
   case 2:w=h[2]==='paper'||f.trips[24]==='proof'?8:2;break
   case 3:r=Math.max(r,5);b+=2;if(h[3]==='shoes')a+=2;break
   case 4:b=h[4]==='auction'?2*b:Math.max(a,b);break
   case 5:a+=4;if(h[5]!=='smoker')r=Math.max(0,r-1);break
   case 6:a++;b++;break
   case 7:a+=h[7]==='kiln'?4:1;r+=2;if(f.trips['07']==='cabin')b+=2;break
  }
 }
 return {a,b,r,w}
}
function target(n){
 const [,,,l,a,b,h]=jobs[n]
 return l+'+ windows · '+a+' portions · '+b+' cups'+(n===2?' · ≤1 heat':h?' · '+h+' heat':'')+(n===3?' · no Fara':'')
}
const desc=({a,b,r,w})=>a+' portions · '+b+' cups · '+r+' heat'+(w?' · wrapped '+w:'')
function enough(f){
 const p=f.plan,[,,,l,x,y,z]=jobs[p.job],{a,b,r}=basket(f)
 return p.path.length>=l&&a>=x&&b>=y&&r>=z&&(p.job!==2||r<=1)
}
export function lineScene(c){
 const f=c.f,p=f.plan
 if(!p&&f.sent.length===7)return 'Supply two crews together. Plan at least two stops for each basket. Each neighbour can help once, and you can pack one extra for either crew. Switch baskets at any time. One double shift per day.'
 if(p?.job===7){
  const d=shiftInfo(c,basket,desc)
  return d.text+' · '+(names(p.other)||'unplanned')+'\n\nEditing the first line above · '+(p.path.map(name).join(' → ')||'choose a starting window')+'\n'+desc(basket(f))+(p.id?' · '+c.item(p.id).name+(p.side===p.loaded?' here':' in the other basket'):'')+'\nUse two or more volunteers per crew. No sharing. One extra for either basket.'
 }
 if(!p)return 'Eight windows open onto the same patch of sky. At each, a little hook for a basket. '+f.lines.map(k=>k.split('').map(name).join('–')).join(', ')+'.\n\nServe each shift once. Plan the whole journey for free before dispatch. Meet or exceed every request unless a maximum is given.'
 return jobs[p.job][2]+'\n\nNeed · '+target(p.job)+'\nBasket · '+desc(basket(f))+(p.id?' with '+c.item(p.id).name:'')+'\n'+(p.path.length?p.path.map(name).join(' → '):'Choose one end of a line.')+'\nVisit each at most once. Every crossing costs 1 heat, down to 0.'+(p.link?'\nInvite a pair to supper, introduce them over a shared dish, then wash up to continue this plan.':'')
}
export function lines(c,add){
 const f=c.f,p=f.plan
 if(!p){
  if(f.sent.length===7)chooseShifts(c,add)
  const upto=f.sent.length===0?1:f.sent.length<3?3:f.sent.length<5?5:f.sent.length+1
  jobs.forEach(([title,note],i)=>{
   if(i>=upto||f.sent.includes(i))return
   add('job'+i,title+' · '+note,{hours:0,hint:target(i)},()=>{
    f.plan={job:i,id:'',path:[],bag:false,boat:c.wears('supperBoat')};c.log(jobs[i][2])
   })
  })
  add('inside','Go inside',{hours:0},()=>{f.window=false;c.log('You wind the lines in.')})
  return
 }
 const {path,id,job}=p,j=path.at(-1),available=Object.keys(supplies).filter(x=>c.state.bag[x])
 const gaps=ids.filter(i=>!path.includes(i)&&!p.other?.includes(i)&&j!=null&&!f.lines.includes(key(i,j))&&!(job===3&&i===5))
 if(p.link){
  for(const i of gaps)add('meet'+i,'Invite '+name(j)+' and '+name(i),{hours:0,hint:hands(f)[i]+' · '+desc(basket(f,[...path,i]))},()=>{
   p.link=false;f.meal=newMeal();f.meal.seats=[j,i];f.meal.live=true;f.window=false
   f.meal.extra=c.rank('craft')>=3||c.done('feast:first')||f.home[0]==='bench'
   c.log('Your basket stays on the sill. Introduce the two neighbours over a dish they both eat. Washing up returns you to your plan.')
  })
  add('none','Keep planning',{hours:0},()=>{p.link=false;c.log('You fold up the invitations.')})
  return
 }
 const dual=job===7?shiftInfo(c,basket,desc):null
 if(dual)add('switch','Plan for '+dual.title,{hours:0,hint:'Keep both routes. Move the single extra by packing it again.'},()=>{
  p.side=1-p.side;[p.path,p.other]=[p.other,p.path];p.bag=false;c.log('You bring the other basket forward.')
 })
 if(!p.bag){
  for(const i of ids){
   if(path.includes(i)||p.other?.includes(i)||(job===3&&i===5))continue
   const linked=j==null?f.lines.some(k=>k.includes(i)):f.lines.includes(key(i,j))
   if(!linked&&!(j===6||j!=null&&i===6&&(f.home[6]==='curtain'||f.trips[16]==='guide')))continue
   add('to'+i,name(i)+' · '+hands(f)[i],{group:'Next window',hours:0,hint:desc(basket(f,[...path,i]))},()=>{
    path.push(i);c.log(name(i)+' can take the basket here. '+desc(basket(f))+'.')
   })
  }
 }else{
  for(const x of available)if(id!==x||p.side!==p.loaded)add('pack'+x,'Pack '+c.item(x).name,{hours:0,group:'Replace one extra',hint:'New total · '+desc(basket(f,path,x))},()=>{
   if(dual)p.loaded=p.side
   p.id=x;p.bag=false;c.log(c.item(x).name+' goes at the bottom of the basket.')
  })
  if(id)add('empty','Remove extra',{hours:0},()=>{p.id='';p.bag=false;c.log('You lift it out again.')})
 }
 if(!p.bag&&gaps.length)add('gap','Make a new line from '+name(j),{hours:0,hint:'Invite a missing neighbour to supper. Keep this plan.'},()=>{p.link=true;c.log('You check which windows are out of reach.')})
 if(p.bag||available.length||id)add('extra',p.bag?'Back to the lines':'Pack one extra before the first stop',{hours:0,hint:'Spent only at dispatch. Choose at any time.'},()=>{p.bag=!p.bag;c.log(p.bag?'You look through your provisions.':'You measure the distance to the next window.')})
 if(path.length)add('short','Undo '+name(j),{hours:0},()=>{path.pop();p.bag=false;c.log('You take out the last stop.')})
 if(dual)add('dispatch','Send both baskets',{hours:3,cost:id?{[id]:1}:{},disabled:dual.ok?'':'Meet both orders with at least two people each.'},dual.finish)
 else add('send','Send breakfast · earn 6 coin',{hours:2,cost:id?{[id]:1}:{},disabled:enough(f)?'':'Meet the shift’s order.'},()=>{
  c.give('coin',6);c.xp('craft',2);f.sent.push(job);f.plan=null
  c.log(names(path)+' haul up the basket. '+jobs[job][7])
  if(!job)c.mark('lis','Served first breakfast in the upper air')
  if(job===6){
   c.mark('room','Reopened the common room above Twelve Towers');c.give('supperHarness');f.window=false
   c.log('Lis leaves you her spare climbing harness. Go up to the common room from the kitchen whenever you like.')
  }
 })
 add('cancel','Leave the basket and go inside',{hours:0,hint:'Clear this plan. All supplies kept.'},()=>{f.plan=null;f.window=false;c.log('There will be another shift.')})
}
