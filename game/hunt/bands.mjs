// The hem-line. Half a year of an upland bovid squeezed into an optional,
// finite drive. The beasts keep going if the player turns away. Each stop
// is an actual road junction. The reverse drive uses the same junctions.
import {weather} from '../weather/climate.mjs'
import {countries} from './beasts.mjs'
import {change,count} from './land.mjs'

export const sites={
  // onward roads, aspect, lodge range, starting pasture, hunting pressure
  pass:['high ruin market','road','Fold',6,1],
  high:['frost sky','cliff','Scree',4,1],
  frost:['red','ice','Scree',3,2],
  red:['fell glass','ash','Root',5,2],
  sky:['fell','cliff','Loft',3,1],
  fell:['woods','heath','Loft',6,3],
  woods:['green','shade','Fold',4,3],
  green:['vine market','field','Fold',5,1],
  market:['quay','road','Fold',3,0],
  quay:['coast free','ford','Reed',4,2],
  free:['vine','road','Loft',3,0],
  coast:['rim sun','strand','Reed',5,2],
  rim:['jade','strand','Reed',4,2],
  jade:['sun','ford','Reed',5,3],
  sun:['steppe','salt','Lime',3,1],
  ruin:['glass','ash','Root',3,2],
  glass:['orchard','cliff','Root',4,3],
  orchard:['vine','shade','Root',5,1],
  vine:['steppe','field','Lime',6,1],
  steppe:['','heath','Lime',6,3]
}
const next=Object.fromEntries(Object.entries(sites).map(([k,[xs]])=>[k,xs?xs.split(' '):[]]))
const prev=Object.fromEntries(Object.keys(sites).map(k=>[k,Object.keys(next).filter(j=>next[j].includes(k))]))
export const cap=(x,max=6,min=0)=>Math.max(min,Math.min(max,x))
export const families=[
  ['Shale','Broken Crown','pass high frost red fell woods green vine steppe',
    'The oldest cows walk in file. One heavy forefoot placed exactly in a shallow print left days ago. Behind each mother there is a calf. Behind the last calf there is a mother without one.'],
  ['Russet','Rope End','pass ruin glass orchard vine steppe',
    'Last year’s calves, a few old cows with worn teeth, three young bulls carrying scars from the pens. The line frays and mends. A dark welt crosses each of five muzzles in exactly the same place.'],
  ['Surf','White Lip','pass market quay coast rim jade sun steppe',
    'Big moving shoulders, ribs shining through the winter hair. They carry the small dry salt flakes of the western strand in their ears. An old cow lets a child lean a hand on her back.']
].map(([name,lead,way,desc])=>({name,lead,way:way.split(' '),desc}))
export const trail=p=>p.returning?'the High Drovers’ Road':'the Sorrel Sea'
export const names=(c,ks)=>ks.map(k=>c.place(k).name).join(', ')
export const choices=(p,b)=>(p.returning?prev:next)[b.at]
export const local=(p,at)=>p.bands.filter(b=>b.at===at&&!b.done)
export const activeCount=(p)=>p.bands.filter(b=>!b.done).length
export const seasonName=p=>(p.returning?'Homeward':'Outward')+' passage '+Math.ceil(p.number/2)
export const alive=b=>b.adult+b.calf
export const guests=p=>p.bands.reduce((n,b)=>n+alive(b),0)
export function initPassage(c) {
  const p=c.f.passage={
    number:0,returning:false,active:false,stop:'pass',menu:'ground',pick:0,bands:[],votes:{},
    pages:[],visits:0,studies:{},pacts:[],badges:{},cases:{},jobs:{},rules:{},plans:{},sites:{},
    pay:0,damage:0,watch:0,deaths:0,harvest:0,born:0,years:[],seen:{},notes:[],shelter:[],council:0,marks:{}
  }
  for(const [id,[,aspect,range,grass,wolves]]of Object.entries(sites)){
    p.sites[id]={id,aspect,range,visits:0,watches:0,grass,wolves,birds:2,beetles:1,habitat:false,scars:0,accord:'',
      changed:c.hour,droppings:0,fence:false,posts:[],tracks:[],shed:0,bones:0,meal:0,noise:0,remedy:'',last:''}
  }
  p.bands=families.map(({name,lead},i)=>({
    name,lead,i,adult:[19,15,23][i],calf:[8,3,6][i],known:{},fat:7,fear:1,trust:i===2?2:0,
    at:'pass',done:true,depart:0,walk:[],stops:0,miss:0,old:2,recall:0,studies:0,ties:[],rescue:0
  }))
  return p
}
export function logBook(p,text){
  p.notes.push(text)
  if(p.notes.length>14)p.notes.shift()
}
const signs={
  ice:'crust',cliff:'wind',ford:'ford',road:'noise',field:'wire',shade:'wolves',ash:'burn',heath:'dogs',salt:'thirst',strand:'tide'
}
export function risk(c,q,hour){
  const w=weather(c,q.id,hour)
  const sign=(w.frost&&w.wet)?'crust':w.heat?'thirst':w.storm?'wind':q.wolves>=4?'wolves':q.fence?'wire':signs[q.aspect]
  return {w,sign}
}
// Crossings import conditions, never side effects, from neighbouring adventures.
export function neighbours(c,id) {
  const mark=x=>c.done(x)
  const event={
    pass:()=>mark('ranch:trained')?['Trained drovers at Cross Sticks',1,1]:null,
    high:()=>mark('crag:chart')?['The climbing party’s chart',0,2]:null,
    frost:()=>mark('winter:team')?['A winter dog team brings hay',2,1]:null,
    red:()=>mark('fire:bridge')?['An open bridge at Stoke',1,2]:null,
    fell:()=>mark('hound:escorts')?['The coach keeps its hounds behind',0,2]:null,
    woods:()=>mark('core:post')?['A line of posts marks the old covert',1,2]:mark('core:home')?['Rue knows the child’s path',0,2]:null,
    green:()=>mark('village:speaker')?['The speaker has the village dogs shut in',1,2]:null,
    glass:()=>mark('hunt:share')?['No levies on the salt road',1,1]:null,
    quay:()=>mark('fen:compact')?['Water from the fen flushing the silt',2,1]:mark('fen:afloat')?['A steady level at the pumps',0,2]:null,
    orchard:()=>mark('moth:parks')?['Six working preserves',2,1]:null,
    coast:()=>mark('winter:landing')?['A northern landing party shares stores',1,1]:null,
    jade:()=>mark('reef:truce')?['Quiet channels under the truce',0,2]:mark('reef:orchard')?['Grazing below the tide orchard',2,0]:null,
    steppe:()=>mark('nomad:peace')?['The riders have declared a peace',2,2]:mark('nomad:herd')?['The riders share their grazing',2,0]:null,
    vine:()=>mark('nomad:school')?['Riders from the school take turns on watch',1,1]:null,
    sun:()=>c.state.bag.nomadBell?['An answering herd bell',0,2]:null,
    sky:()=>mark('atlas:finish')?['A measured line along the precipice',0,2]:null,
    market:()=>mark('village:career')?['Malt End buys winter hay',2,0]:null,
    free:()=>mark('bar:admitted')?['Passage papers in good order',1,1]:null,
    ruin:()=>c.state.bag.ranchHay?['The scent of familiar hay',1,0]:null,
    rim:()=>c.state.bag.fenBoat?['A coracle to mark the shoal',0,1]:null
  }[id]?.()
  const wild=c.state.flags.wilds?.land?.[id]
  const [source,feed,help]=event||['',0,0]
  if(wild&&(wild.refuge||wild.link||wild.care>=2||wild.hunt>=3)){
    const depleted=wild.hunt>=3
    return [[source,depleted?'Heavy local hunting':'Managed wildlife habitat'].filter(Boolean).join('. '),
      feed+Number(wild.cover>=6&&wild.water>=3),help+Number(wild.refuge||wild.link)-Number(depleted)*2]
  }
  return [source,feed,help]
}
export function growth(c,q,hour=c.hour){
  const days=Math.floor((hour-q.changed)/24)
  if(days<=0)return q.grass
  const w=weather(c,q.id,hour)
  const daysPer=w.heat||w.frost?3:w.wet?1:2
  const maximum=cap(6-q.scars+Number(q.habitat),6,1)
  return cap(q.grass+Math.floor(days/daysPer)+Number(days>1&&q.beetles>=3),maximum)
}
function recover(c,q,hour){
  q.grass=growth(c,q,hour)
  q.changed=hour
}
const clock=(c,k,hour)=>weather(c,k,hour)
function arrive(c,p,b,k,hour,delay=0) {
  const q=p.sites[k]
  recover(c,q,hour)
  const {w,sign}=risk(c,q,hour)
  b.at=k;b.stops++;b.walk.push(k);b.crossing=''
  b.depart=hour+12+delay+(w.storm?4:0)+(q.grass>=4?2:0)+Number(b.i===2)
  b.issue={sign,reads:[],choice:'',help:0,watch:false,meal:0,decided:false,den:false,halt:false}
  // A relief cart stays at the named stop even if the herd takes another fork.
  if(b.cart?.at===k){
    if(b.cart.hay)b.issue.meal+=4
    else b.issue.help+=2
    b.issue.relief=b.cart.hay?'Four feeds from the hay cart':'Two extra hands on watch'
    b.cart=null
    const msg=b.name+' · '+c.place(k).name+'. '+b.issue.relief+'.'
    logBook(p,msg)
    if(c.at==='huntCamp'&&(p.stop===k||p.follow===b.i))c.log(msg)
  }
  const outcome=p.flood?.status
  if(outcome){
    if(q.aspect==='ford'&&outcome.Ada==='safe')b.issue.help++
    if(q.aspect==='cliff'&&outcome.Hett==='safe')b.issue.help++
    if(q.accord==='market'&&outcome.Pera==='safe')b.issue.meal++
    if(q.wolves>=3&&outcome.dog==='safe')b.issue.help++
  }
  q.visits++;p.visits++;q.tracks=[b.name,...q.tracks].slice(0,5)
  if(b.i===0&&p.jobs[0]?.side===1)b.fear=cap(b.fear-1)
}
function breed(c,p,b){
  const oldSize=alive(b)
  const adults=cap(b.adult+b.calf,32)
  const young=cap(Math.floor(adults/4)+Math.floor((b.fat-b.fear)/2),10,1)+2*Number(b.i===0&&p.jobs[0]?.side===0)
  b.adult=adults;b.calf=young;p.born+=young
  b.fat=cap(b.fat+4,9);b.fear=cap(b.fear-3)
  b.old=cap(b.old+Number(b.trust>=2),3)
  if(oldSize>adults)logBook(p,b.name+' sends '+(oldSize-adults)+' yearlings to found another band.')
}
export function launch(c,p){
  p.returning=!!(p.number%2);p.number++;p.active=true
  p.stop=p.returning?'steppe':'pass';p.menu='ground';p.pick=0
  p.tally={seen:0,saved:0,lost:0,new:0,bags:0}
  p.notes=[]
  for(const b of p.bands){
    if(p.number>1&&!p.returning)breed(c,p,b)
    if(b.i===2&&p.jobs[2]?.side===1)b.fat=9
    b.done=false;b.walk=[];b.stops=0;b.miss=0;b.losses=[]
    arrive(c,p,b,p.stop,c.hour,6*b.i)
  }
  const src=c.place(p.stop).name
  c.log(seasonName(p)+' begins at '+src+'. '+guests(p)+' rag oxen set out for '+trail(p)+'. The three bands will keep moving while you are away. The next passage starts only when you call for it.')
}
export function ranking(c,p,b) {
  const h=b.depart,seq=families[b.i].way,remember=p.returning?b.lastWalk?.[b.lastWalk.indexOf(b.at)-1]:null
  const usual=seq[seq.indexOf(b.at)+(p.returning?-1:1)]
  return choices(p,b).map(k=>{
    const q=p.sites[k],w=clock(c,k,h),[,feed,help]=neighbours(c,k)
    const graze=growth(c,q,h)+feed,route=b.crossing===k,
      kin=local(p,k).length,chance=Math.min(2,b.known[k]||0)
    const memory=Number(k===remember&&b.old>0)*3+chance+Number(k===usual)*4
    const score=(route?100:0)+memory+graze+help+Number(q.habitat)*2+Number(q.accord==='lane')*3-Number(q.fence)*4-kin*2-q.wolves-Number(w.storm)*3-Number(w.heat||w.frost)
    return {id:k,score,memory,graze,kin,route}
  }).sort((a,b)=>b.score-a.score)
}
export function exposure(c,p,b){
  const q=p.sites[b.at],r=b.issue,w=clock(c,b.at,b.depart)
  const [aid,feed,help]=neighbours(c,b.at)
  const hungry=1+Number(alive(b)>19)+Number(alive(b)>32)+Number(w.frost||w.heat)
  const grass=growth(c,q,b.depart),stores=feed+r.meal+Number(q.accord==='hay')*2
  const food=grass+stores,grazing=cap(hungry-stores,grass)
  const shortage=Math.max(0,hungry-food)
  const pressure=Number(w.storm)*2+Number(q.fence)*2+Number(q.wolves>=3)+Number(q.noise>0)+Number(b.fear>=3)+Number(b.fat<=2)+Number(w.heat||w.frost)
  const defence=help+r.help+Number(q.habitat)+Number(b.trust>=3)+Number(q.posts.includes('blind'))+
    2*Number(b.i===2&&p.jobs[2]?.side===0&&['strand','ford'].includes(q.aspect))+
    Number(['watch','lane'].includes(q.accord))
  const risk=pressure+shortage-defence
  const loss=Number(risk>=3)+Number(risk>=6)+Number(b.fat===0&&shortage>0)
  return {pressure,defence,risk,loss,food,shortage,hungry,w,aid,feed,grazing}
}
export function kill(p,b,n,harvest=false){
  const young=harvest?0:Math.min(n,b.calf)
  const old=Math.min(n-young,Math.max(0,b.adult-4))
  b.calf-=young;b.adult-=old
  if(harvest){p.harvest+=old;p.tally.bags+=old}
  else {p.deaths+=young+old;p.tally.lost+=young+old}
  return old+young
}
// Feed the lodge web from local changes rather than a simultaneous global
// rescale. A beast absent from a district can return with the travelling herds.
function pulse(c,p,q,b,carrion,n) {
  const f=c.f,land=countries[q.range],old=q.grass
  q.grass-=n;q.droppings=cap(q.droppings+n,8)
  q.bones=cap(q.bones+carrion);q.shed=cap(q.shed+Number(n>0))
  if(n&&!q.grass&&!q.habitat&&old<=1)q.scars=cap(q.scars+1,5)
  if(q.habitat)q.scars=cap(q.scars-1,5)
  q.beetles=cap(q.beetles+Number(n>0)-Number(q.scars>=3),4)
  q.birds=cap(q.birds+Number(q.beetles>=3&&q.noise<2)-Number(q.scars>=2||q.noise>=2),4)
  q.wolves=cap(q.wolves+Number(carrion>0||q.birds===4)-Number(q.fence||b.issue.den),4)
  q.noise=cap(q.noise-1)
  if(q.accord==='market'){p.pay+=2;q.noise=cap(q.noise+1)}
  if(b.i===1&&p.jobs[1]?.side===1)p.pay++
  const changes=[]
  for(const [slot,delta]of [[0,q.scars>=2?-1:q.habitat&&q.grass>=2?1:0],[1,q.beetles===4?1:0],[2,q.wolves===4?1:q.wolves===0?-1:0],[3,carrion?1:0]]){
    const k=land.pack[slot],before=count(f,k)
    if(delta)change(f,k,delta)
    if(count(f,k)!==before)changes.push(['grazer','digger','hunter','thief'][slot]+' '+before+'→'+count(f,k))
  }
  if(changes.length)logBook(p,land.name+' — '+changes.join(', ')+'.')
}
function close(c,p){
  p.active=false
  const t=p.tally
  const record={number:p.number,...t,heads:guests(p)}
  p.years.push(record);if(p.years.length>8)p.years.shift()
  c.mark('passage','Counted the rag oxen to the end of the road')
  if(p.returning)c.mark('ringroad','Followed the white road in both directions')
  if(!t.lost&&t.seen>=5&&!t.bags)c.mark('whole','Brought the three bands through without loss')
  c.log(seasonName(p)+' ends at '+trail(p)+'. '+record.heads+' arrived, '+t.lost+' lost on the way, '+t.bags+' taken. '+t.seen+' watches. You can start the next passage there or send word from the lodge.')
}
function depart(c,p,b){
  const now=b.depart,q=p.sites[b.at],r=b.issue,x=exposure(c,p,b)
  const next=ranking(c,p,b)[0]
  recover(c,q,now)
  const before=b.calf,dead=kill(p,b,x.loss)
  if(dead){
    const calves=before-b.calf
    ;(b.losses??=[]).push({at:b.at,calves,adults:dead-calves,shortage:x.shortage,pressure:x.pressure,defence:x.defence})
  }
  const fed=x.shortage===0
  b.fat=cap(b.fat+(fed?1:-x.shortage)-Number(x.w.storm||x.w.frost),9)
  b.fear=cap(b.fear+(dead?2:x.risk>1?1:-1),6)
  if(dead)b.trust=cap(b.trust-1,5,-3)
  pulse(c,p,q,b,dead,x.grazing)
  b.known[b.at]=(b.known[b.at]||0)+1
  if(dead&&b.adult<=6)b.old=cap(b.old-1,3)
  const msg=b.name+' · '+c.place(b.at).name+(dead?' lost '+dead:fed?' fed':' short '+x.shortage)+
    (next?' → '+c.place(next.id).name:'. Arrived.')
  q.last=msg;logBook(p,msg)
  if(c.at==='huntCamp'&&p.stop===b.at)c.log(msg)
  if(next)arrive(c,p,b,next.id,now)
  else{
    b.done=true;b.depart=0
    if(!p.returning)b.lastWalk=[...b.walk]
    if(!activeCount(p))close(c,p)
  }
}
export function advance(c,to){
  const p=c.f.passage
  if(!p?.active)return
  // The graph is acyclic. Even a multi-year skip resolves under 63 moves.
  while(p.active){
    const first=p.bands.filter(b=>!b.done).sort((a,b)=>a.depart-b.depart||a.i-b.i)[0]
    if(first.depart>to)break
    depart(c,p,first)
    if(p.follow===first.i){
      p.stop=first.at;p.pick=first.i;p.follow=null;p.menu='ground'
    }
  }
}

