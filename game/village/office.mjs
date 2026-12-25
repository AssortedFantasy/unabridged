// Votes always use current adults, money, occupation, ties and actual stock.
// No pledge counts after that voter dies. Week-end production lives in sim.
import {houses,age,alive,adults,name,traits,person,closeness,join,bond,clamp,act,menu,oneOf,can,note,record,jobName,trades,jobs} from './common.mjs'
import {vacancy,incoming} from './sim.mjs'
import {standing} from './identity.mjs'
const desk=act('Ratepayers')
const floor=act('On the floor')
const yard=act('Common works')
const tools=act('Cooperative')
const rules={
  bread:['Bread money','The mill supplies 3 extra food each week.','merry','malt'],
  roof:['Roof money','Buy a point of repair for 3 common coin every fortnight.','steady','smith'],
  hearth:['Family allowance','Pay expenses of the poor. New children start with 2 coin, and more households try for a child.','shy','nurse'],
  work:['Fair wage','Every worker earns 1 more coin at weekly settlement, paid from the common purse.','proud','driver']
}
const projects={
  kitchen:['Soup kitchen',8,'malt','wood','wood','ore','metal','feed','Halve the strain on stores. Bring in 3 extra food and consume 1 per four residents weekly.','The first customers don’t know where to stand. Someone finds a long board, then a second and a third. By the time the bread arrives there is a single table right down the middle of the lane.'],
  school:['Day school',10,'scribe','ink','paper','wood','wood','learn','Every fortnight and birthday, children in training learn another lesson.','They sit in order of height for the first five minutes. Then a girl holds up two fingers and they change places in a complicated dance the teacher claims is arithmetic.'],
  clinic:['Night nurse',9,'nurse','cloth','bedding','herb','medicine','feed','Sick days fall to one in ordinary illness.','A hook hangs outside the door for the lamp. The woman on duty walks it round at midnight and listens under every window that has a strip of white rag in it.'],
  shop:['Shared tools',14,'smith','iron','metal','oil','oil','work','Weekly pay rises by 1. Makes the full cooperative workshop available.','The first loan is of a pair of pincers. At night the lender finds the pincers back on their hook, each tooth picked clean.'],
  field:['Common field',12,'mud','herb','seed','rope','fiber','feed','Gain 5 food weekly.','Each household gets a furrow. Close to the gate the rows run perfectly straight and parallel. By the far end everyone has given in to the slope.'],
  stove:['Winter stove',12,'malt','iron','metal','wood','fuel','roof','Remove extra winter fuel and food costs.','It will take a whole log without splitting. On the iron lip the maker has engraved a little picture of the sun.'],
  garden:['Burial garden',6,'singer','herb','flower','ore','stone','learn','Mourning lasts four days.','Names on pegs. The green shoots come up almost at once. Someone who had stopped walking out can be seen here every afternoon with a little can of water.'],
  homes:['Extend the yards',20,'driver','wood','hardwood','rope','fiber','roof','One extra bed in each yard. Ends rents, admits up to 27 neighbours by ordinary births.','The minute the boards come down a young man with a rolled blanket under his arm goes up the path to the new stairs. “I’m sleeping in a room on my own,” he says, quite happily, to everybody he passes.'],
  drain:['Lay storm drains',16,'mud','ore','stone','wood','wood','roof','Stop storm damage to the roofs.','The first storm brings the children out to see the water shoot from the ends. There is no rush upstairs with buckets. For once they get to be wet entirely of their own accord.']
}
const grants={
  kitchen:['key:wake','The old company’s cook'],clinic:['kin:rounds','The Travelling Surgery'],school:['school:graduate','The Red Cantons school'],field:['plot:first','The growers of Hartwood'],stove:['fire:master','The masters of Stoke'],shop:['guild:signed','Your guild'],garden:['shrine:church','The new church'],homes:['core:home','Rue and the woodcutters'],drain:['deep:river','The river workers']
}
export const offices=()=>({vote:null,votes:0,champ:0,ballot:'',desk:'',lobby:'',pitch:{},spec:'',attempt:0,permit:[],parcel:{},kits:{},pickJob:'',hired:0,order:0})
export const workItems={
  villageCowl:{name:'Ditcher’s cowl',desc:'A broad waxed collar keeps the rain off your neck.',slot:'head',tags:'waterproof garment',traits:{rain:2,warmth:1},value:9},
  villageStick:{name:'Four-foot rule',desc:'The foot at either end is slightly longer. Useful at the toll gate.',slot:'tool',tags:'wood tool',traits:{focus:2,guile:1},value:12},
  villageSong:{name:'Malt End partbook',desc:'The alto line is in a remarkably steady hand.',slot:'offhand',tags:'paper art',traits:{speech:2,heart:1},value:17},
  villageShoes:{name:'Carrier’s shoes',desc:'Iron at the heel. Hair inside against the blister.',slot:'feet',tags:'garment leather',traits:{haul:2,speed:1},value:15},
  villageWheel:{name:'Wheeled stretcher',desc:'Two ash handles and a folding wheel. One person can bring a friend home.',slot:'back',tags:'tool wood',traits:{haul:2,vigor:5},value:16},
  villageBadge:{name:'Badge of the ratepayers',desc:'A little white house on a pin. Show it in the lane to call a meeting.',slot:'charm',tags:'metal',traits:{speech:1,lore:1},value:20}
}
export function officeScene(c){
  const f=c.f
  if(f.ballot)return debate(c)
  if(f.spec){
    const [title,cost,trade,,,,,,text]=projects[f.spec]
    const [mark,by]=grants[f.spec],r=f.parcel[f.spec]||[]
    return title+' · '+text+'\n\n'+(f.permit.includes(f.spec)?'Approved.':'Needs a vote.')+' '+(c.done(mark)?by+' will meet half the bill. ':'')+'Cost '+bill(c,f.spec)+' of '+f.fund+' common coin. '+r.length+'/2 materials in. A '+jobName(trade)+' can do the work if the lane has earned two shifts in that trade. You can always do it yourself.'
  }
  if(f.desk==='projects')return 'Each job needs permission, materials and common coin. A successful vote lasts. You can supply materials yourself or use local stock.\n\nBuilt · '+(Object.keys(projects).filter(k=>f.made[k]).map(k=>projects[k][0]).join(', ')||'none')
  if(f.desk==='rules')return 'All adults have a vote. A strict majority carries. Current policy · '+rules[f.rule][0]+'. Every seven days, each worker pays up to '+f.rate+' coin in rates. Rents fall due every fourteen days. The poor favour a cut. A bad roof makes good canvassing.'
  if(f.desk==='supply')return 'Common purse '+f.fund+'/500 · Food '+f.food+'/80. Gifts are final. Weekly rates, food and trade stocks settle on days divisible by 7. A vacant yard gets the first chance of a new arrival if the street falls below sixteen people.\n\n'+(f.receipts.join('\n')||'No weekly settlements yet.')
  return 'At the ratepayers’ table · '+rules[f.rule][0]+' · Rate '+f.rate+' per worker · '+f.fund+' coin · '+f.food+' food.\n'+rules[f.rule][1]+'\n\nThe bench behind the desk is too narrow for two people to sit quite comfortably. The fact is mentioned at every meeting.'
}
const issue=(f,k)=>projects[k]?.[0]||rules[k]?.[0]||(k==='up'?'Raise the rate':'Lower the rate')
function score(c,p){
  const f=c.f,k=f.ballot,project=projects[k]
  const rule=rules[k]
  let mood=-1+Math.floor(p.trust/2)+(f.pitch[p.id]||0)+standing(c,p)
  if(project){
    if(project[2]===p.trade)mood+=3
    if(project[7]==='roof'&&f.damage[p.h])mood+=2
    if(project[7]==='feed'&&(!p.money||f.food<6))mood+=2
    if(project[7]==='learn'&&(p.study||alive(f).some(q=>q.parents.includes(p.id)&&age(f,q)<18)))mood+=2
    if(project[7]==='work'&&trades[p.trade])mood++
    if(f.fund>=bill(c,k)*2)mood++
    if(f.fund<bill(c,k))mood--
    if(c.done(grants[k][0]))mood++
  }else if(rule){
    if(p.nature===rule[2]||p.trade===rule[3])mood+=3
    if(k==='hearth'&&(p.due||p.money<3)||k==='bread'&&f.food<8||k==='roof'&&f.damage[p.h]||k==='work'&&trades[p.trade])mood+=2
  }else mood+=(k==='up'?1:-1)*(p.money>5?2:-2)
  if(f.champ&&f.champ!==p.id)mood+=Math.sign(closeness(f,p.id,f.champ))
  if(f.champ===p.id)mood+=2
  return mood
}
function debate(c){
  const f=c.f,xs=adults(f),yes=xs.filter(p=>score(c,p)>0)
  return issue(f,f.ballot)+' · '+yes.length+'/'+xs.length+' in favour · '+f.attempt+' speeches left. A positive number is a yes vote. Choose a sponsor for their vote and the goodwill or ill will of their friends and enemies. Changing hands, jobs and households can all change the result.\n\n'+
    houses.map((h,i)=>h+' · '+xs.filter(p=>p.h===i).map(p=>p.name+' '+score(c,p)).join(', ')).filter(x=>!x.endsWith('· ')).join('\n')
}
function propose(c,k){
  const f=c.f;f.ballot=k;f.attempt=3+Number(can(c,'heart','speech')>=5)+Number(c.wears('villageBadge'));f.lobby='';f.pitch={};f.champ=0
  c.log('The chair hears a motion. '+issue(f,k)+'. Everybody looks round to see where the speaker is sitting.')
}
function debateActions(c,add){
  const f=c.f,k=f.ballot,xs=adults(f),yes=xs.filter(p=>score(c,p)>0).length
  if(f.lobby==='sponsor'){
    for(const p of xs)floor(add,'sponsor'+p.id,p.name,'Current vote '+score(c,p)+'. Influences every friend and enemy.',()=>{
      f.champ=p.id;f.lobby='';c.log(p.name+' secures a place at your side. Several people shift on the bench.')
    },{group:houses[p.h],disabled:p.trust<1?'Needs trust 1':''})
    floor(add,'decline','No sponsor','',()=>{f.lobby='';f.champ=0;c.log('You speak for yourself.')})
    return
  }
  if(f.lobby==='canvass'){
    houses.forEach((h,i)=>{
      const local=xs.filter(p=>p.h===i)
      if(!local.length)return
      const amount=can(c,'heart','speech')>=3?3:2
      floor(add,'bench'+i,h,'+'+amount+' to all '+local.length+' voters here.',()=>{
        for(const p of local)f.pitch[p.id]=(f.pitch[p.id]||0)+amount
        f.attempt--;f.lobby='';c.xp('heart');c.log('You sit on the bench from '+h+' and listen to the last three things that went wrong. They’re prepared to hear you now.')
      },{hours:1})
    })
    floor(add,'decline','Back to the floor','',()=>{f.lobby='';c.log('You take the floor again.')})
    return
  }
  if(f.attempt){
    floor(add,'canvass','Address one yard','Spend one speech. Persuade a whole household.',()=>{f.lobby='canvass';c.log('A shuffle of benches.')})
    const address=(id,label,hint,skill,pred,amount,text,cost={},hours=1)=>floor(add,id,label,hint+' '+xs.filter(pred).length+' affected.',()=>{
      f.attempt--;c.xp(skill)
      for(const p of xs)if(pred(p))f.pitch[p.id]=(f.pitch[p.id]||0)+amount
      c.log(text)
    },{hours,cost})
    const debate=can(c,'lore','focus')>=5?2:1
    address('figures','Show the figures','+'+debate+' to workers and clerks. Lore + focus 5 adds weight.','lore',p=>!!trades[p.trade],debate,'You put a white stone down for every penny earned and a black one for every penny spent. The chair sends for more white stones.',{ink:1})
    address('meal','Call a supper break','+2 to those with fewer than 6 coin or a song to sing.','heart',p=>p.money<6||p.trade==='singer',2,'The room empties in sixteen seconds. Your opponent comes back licking butter off both wrists.',{bread:2})
    const bluff=can(c,'guile','stealth')>=5
    address('whip','Hint that the vote is settled',bluff?'+2 to all undecided or opposed.':'Lose 1 point with all opponents. Needs guile + stealth 5.','guile',p=>score(c,p)<=0,bluff?2:-1,bluff?'You let the right people catch a glimpse of a sheet full of ticks.':'Someone seizes the sheet from your hand and reads out your shopping list.')
    if(c.done('inn:seat')||c.done('press:publisher')||c.done('bar:admitted'))address('report','Read out the night’s report','Your contacts can bring all the remaining doubters round by +1.','guile',p=>score(c,p)<=0,1,'The picture of the chair in the margin gets the longest laugh.')
  }
  floor(add,'sponsor',f.champ?'Change sponsor':'Name a sponsor','Free. Someone you know.',()=>{f.lobby='sponsor';c.log('An ally on the floor can turn the room.')})
  floor(add,'vote','Call the vote',yes+' yes, '+(xs.length-yes)+' no. '+(yes*2>xs.length?'Carries.':'Fails. Retry later.'),()=>{
    const passed=yes*2>xs.length
    if(passed){
      f.votes++;c.xp('heart',2)
      if(projects[k])f.permit.push(k)
      else if(rules[k])f.rule=k
      else f.rate=clamp(f.rate+(k==='up'?1:-1),0,3)
      if(f.votes===2){c.give('villageBadge');c.mark('speaker','Carried two motions in Malt End')}
    }
    note(c,issue(f,k)+' · '+yes+' to '+(xs.length-yes)+(passed?'. Carried.':'. Lost. The chair breaks a pencil in two.')+(passed&&f.votes===2?' You receive the badge of the ratepayers.':''),true)
    f.ballot='';f.champ=0
  },{hours:1})
  floor(add,'withdraw','Withdraw the motion','Try again with a fresh audience.',()=>{f.ballot='';f.champ=0;c.log('The chair slides your paper back under the door.')})
}
function bill(c,k){return Math.ceil(projects[k][1]/(c.done(grants[k][0])?2:1))}
function build(c,add,k){
  const f=c.f,p=projects[k],t=p[2],r=f.parcel[k]||[]
  if(!f.permit.includes(k))yard(add,'propose','Move approval','Ask the adults to back this job.',()=>propose(c,k))
  else if(r.length<2){
    const id=p[3+r.length*2],tag=p[4+r.length*2],opts=oneOf(c,id,tag)
    const accept=material=>{
      ;(f.parcel[k]??=[]).push(material)
      c.log('The clerk measures out a length of tape and puts the delivery under seal. '+f.parcel[k].length+' of two materials in.')
    }
    for(const x of (opts.length?opts:[id]).slice(0,5))yard(add,'supply'+x,'Bring '+c.item(x).name,'Any '+tag+' or '+id+'.',()=>accept(x),{cost:{[x]:1}})
    const supplier=jobs.find(j=>trades[j][5]===id||trades[j][6]===id)
    if(supplier)yard(add,'stock','Draw on '+jobName(supplier)+'s','One local shift. Earned weekly at work.',()=>{
      f.jobs[supplier]--;accept(id)
    },{disabled:f.jobs[supplier]?'':'No shifts in stock'})
  }else{
    const make=crew=>{
      f.fund-=bill(c,k);f.made[k]=true
      if(crew)f.jobs[t]-=2
      else c.xp('craft',3)
      c.mark(k,'Built '+p[0].toLowerCase()+' in Malt End')
      note(c,p[9],true)
      f.spec=''
    }
    const poor=f.fund<bill(c,k)?'Add coin to the common purse':''
    yard(add,'build','Do the work yourself',bill(c,k)+' common coin. Craft and might save time.',()=>make(false),{hours:Math.max(2,10-can(c,'craft','might')),disabled:poor})
    yard(add,'crew','Hire the local crew',bill(c,k)+' common coin and two '+jobName(t)+' shifts.',()=>make(true),{hours:1,disabled:poor||((f.jobs[t]||0)<2?'Not enough shifts':'')})
  }
  yard(add,'shelf','Leave this job for now','Deliveries and approvals stay.',()=>{f.spec='';c.log('You roll up the plan.')})
}
function stores(c,add){
  const f=c.f
  for(const n of [1,5,10])desk(add,'pay'+n,'Give '+n+' coin','To the common purse.',()=>{
    f.fund+=n;c.log('You sign beside your contribution. The clerk counts twice.')
  },{cost:{coin:n},disabled:f.fund+n>500?'Full purse':''})
  for(const id of [...new Set([...oneOf(c,'bread','food'),'fish'])].filter(id=>c.has(id)).slice(0,5)){
    const n=id==='fish'?4:id==='bread'?3:Math.max(2,Math.min(8,c.item(id).value||3))
    desk(add,'food'+id,'Donate '+c.item(id).name,'+'+n+' food.',()=>{f.food=clamp(f.food+n,0,80);c.log('The storekeeper lays a hand on the lid. “That’ll see us through a bit longer.”')},{cost:{[id]:1},disabled:f.food===80?'Full bin':'',group:'Food bin'})
  }
  if(f.food>=8)desk(add,'ration','Distribute 6 food','Help the poorest households. +1 trust for anyone with under 4 coin.',()=>{
    f.food-=6;for(const p of alive(f))if(p.money<4){p.money++;bond(p)}
    note(c,'You take a pot door to door, asking for nothing. The one at the end comes back clean.')
  },{hours:3})
}
export function office(c,add){
  const f=c.f
  if(f.ballot)return debateActions(c,add)
  if(f.spec)return build(c,add,f.spec)
  if(!f.desk){
    for(const [k,title,hint] of [['supply','Review the accounts','Weekly receipts and common stores.'],['rules','Change the rules','Vote on rates and policy.'],['projects','Plan public works','Approve and build lasting improvements.']])desk(add,k,title,hint,()=>{f.desk=k;c.log(title+'.')})
    return
  }
  if(f.desk==='supply')stores(c,add)
  if(f.desk==='rules'){
    for(const [k,[title,hint]] of Object.entries(rules))if(k!==f.rule)desk(add,k,title,hint,()=>propose(c,k))
    if(f.rate<3)desk(add,'up','Raise the rate','One more coin per worker, up to their wage.',()=>propose(c,'up'))
    if(f.rate>0)desk(add,'down','Lower the rate','One fewer coin per worker.',()=>propose(c,'down'))
  }
  if(f.desk==='projects')for(const [k,p] of Object.entries(projects))if(!f.made[k])yard(add,'plan'+k,p[0]+(f.permit.includes(k)?' · approved':''),bill(c,k)+' coin. '+p[8],()=>{
    f.spec=k;c.log('You lay out the plan for '+p[0].toLowerCase()+'.')
  },{group:p[7]==='roof'?'Roofs and repairs':'Common works'})
  desk(add,'desk','Back to the ratepayers','',()=>{f.desk='';c.log('You take your seat by the desk.')})
}
const patterns=[
  ['villageCowl','dyer','mud','cloth','textile'],['villageStick','scribe','hawk','wood','wood'],['villageSong','singer','scribe','ink','paper'],
  ['villageShoes','driver','smith','iron','leather'],['villageWheel','nurse','watch','wood','hardwood']
]
export function coopScene(c){
  const f=c.f
  return 'The lane keeps up to twenty shifts in each trade. Workers earn their rank in shifts every seventh day. Two shifts buy one delivery. The shared tools workshop opens joint orders.\n\n'+jobs.map(k=>jobName(k)+' '+(f.jobs[k]||0)).join(' · ')+(f.pickJob?'\n\nA room for a '+jobName(f.pickJob)+' costs the purse 5 coin. A new arrival needs a spare bed.':'')
}
export function cooperative(c,add){
  const f=c.f
  if(f.pickJob){
    for(let i=0;i<6;i++)if(vacancy(f,i)>0)tools(add,'bed'+i,houses[i],vacancy(f,i)+' free. 5 common coin.',()=>{
      f.fund-=5;const p=incoming(f,i,f.pickJob,'you');p.trust=2
      c.log(p.name+' has come with two boxes and a dog. You offer to hold the dog.')
      f.pickJob=''
    },{hours:2,disabled:f.fund<5?'Needs 5 common coin':''})
    tools(add,'drop','Cancel the offer','',()=>{f.pickJob='';c.log('You let the room stand empty.')})
    return
  }
  if(f.order){
    for(const k of jobs)tools(add,'hire'+k,jobName(k),'Bring a new worker to the lane.',()=>{f.pickJob=k;f.order=0;c.log('The carrier brings a name back from market.')},{group:jobs.indexOf(k)<5?'Workers':'Artisans'})
    tools(add,'stop','Stop recruiting','',()=>{f.order=0;c.log('You take the notice down.')})
    return
  }
  tools(add,'recruit','Find a new neighbour','Offer a bed to someone in the trade you need.',()=>{f.order=1;c.log('You fetch the old board to write up the job.')})
  for(const k of jobs)if(f.jobs[k]>=2){
    const id=trades[k][5],n=id==='coin'?4:1
    tools(add,'draw'+k,jobName(k)+' · '+n+' '+id,'Use two shifts.',()=>{
      f.jobs[k]-=2;c.give(id,n);c.log('A bundle on your step with a twist of wool round it. The '+jobName(k)+' has been.')
    },{group:jobs.indexOf(k)<5?'Weekly deliveries':'Artisan deliveries'})
  }
  if(f.made.shop)for(const [item,a,b,key,tag] of patterns){
    const material=oneOf(c,key,tag)[0]||key,n=can(c,'craft','focus')>=5?1:2
    tools(add,'make'+item,c.item(item).name,n+' shifts each from '+jobName(a)+' and '+jobName(b)+'. '+c.item(item).desc,()=>{
      f.jobs[a]-=n;f.jobs[b]-=n;c.give(item);c.xp('craft',2)
      c.log('On the underside, two marks side by side. The makers insist yours belongs between them.')
    },{hours:2,cost:{[material]:1},group:'Joint orders',disabled:(f.jobs[a]||0)<n||(f.jobs[b]||0)<n?'Needs both trades':''})
  }
}
