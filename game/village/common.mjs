// The six yards share a rate book. Slot 6 is the player’s cottage. Stable
// founder ids 1–16 below also drive their stories. Later ids never reused.
// Profession keys are local. Position is a function of hour, trade, season,
// home, age, grief, school and sick leave. A bookmark encounters real people.
import {weather,season} from '../weather/climate.mjs'
export const lane='villageEnd'
export const houses=['Maltings','Dyers’ Stairs','Wren House','Carrier’s Yard','The Cut','Chapel Row','Long Cottage']
export const places=[
  'Half a dozen pails hang under a gutter. The one at the very end has a wooden frog in it. On fine days the malt is turned with a rake as broad as a bed.',
  'The steps to the loft go up in narrow bands of colour. A small square of winter sky shows through two lines of flannel.',
  'The windows are round and so close to the ground that a goose can look in. A woman’s handprint in the old plaster is just level with your heart.',
  'A row of iron rings in the wall. The stone under them is worn quite smooth by the hooves of horses waiting years ago.',
  'Dark water between two banks of clay. Up a plank at the back of the shed stands the new house, no wider than the old boat it replaced.',
  'The gravestones at the back make a short flight of steps where the ground has slipped. There is a light in the vestry.',
  'The beams are low. An east window, a west window and between them the marks of a hundred bedposts in the floor.'
]
export const trades={
  malt:['maltster','malt floor',5,13,'craft','bread','bread','food',2,'Turn the steeped grain while the shoots still curl under the husk.'],
  dyer:['dyer','copper vats',7,16,'craft','cloth','cloth','textile',2,'The water must run clean on the last wringing.'],
  nurse:['sick nurse','lying-in room',6,15,'heart','herb','herb','medicine',1,'Warm the bowl before the broth goes in.'],
  driver:['carrier','cart shed',4,12,'wild','oil','rope','fiber',3,'Walk on the downhill side and lean against the load at the bends.'],
  mud:['ditcher','river cut',7,15,'wild','fish','fish','food',1,'Lift the clay in a square so the grass can go back.'],
  scribe:['clerk','chapel desk',10,18,'lore','ink','ink','paper',3,'Turn the pen on the upstroke to close the loop.'],
  smith:['locksmith','little forge',9,17,'craft','iron','ore','metal',3,'Brush the filings back into the pan. Even the dust is money.'],
  hawk:['hawker','toll gate',6,14,'guile','salt','salt','spice',2,'Sell the sample last of all, when it has taken on the smell of the street.'],
  singer:['singer','taproom',16,23,'heart','coin','bread','fruit',1,'Find the pitch the company hums at when it is waiting. Start just above it.'],
  watch:['watchman','night gate',21,5,'blade','wood','wood','wood',2,'Keep a hand on the latch. Cold iron will wake you before a shout.']
}
export const jobs=Object.keys(trades)
export const jobName=k=>trades[k]?.[0]||({child:'child',elder:'retired',none:'between jobs'}[k]||'neighbour')
export const days=56
export const term=14
export const age=(f,p)=>Math.floor((f.day-p.born)/days)
export const alive=f=>Object.values(f.people).filter(p=>!p.dead)
export const residents=(f,h)=>alive(f).filter(p=>p.h===h)
export const adults=f=>alive(f).filter(p=>age(f,p)>=18)
export const person=(f,id)=>f.people[id]&&!f.people[id].dead?f.people[id]:null
export const name=(f,id)=>id===0?'you':f.people[id]?.name||f.names[id]||'a neighbour'
export const edge=(a,b)=>a<b?a+'-'+b:b+'-'+a
export const closeness=(f,a,b)=>f.links[edge(a,b)]||0
export const clamp=(n,min=0,max=12)=>Math.min(max,Math.max(min,n))
export const join=(f,a,b,n)=>f.links[edge(a,b)]=clamp(closeness(f,a,b)+n,-6,12)
export const bond=(p,n=1)=>p.trust=clamp(p.trust+n,-3,12)
export const weatherNow=c=>weather(c,'green')
export const seasonNow=c=>season(c)
export const act=group=>(add,key,label,hint,fn,opts={})=>add(key,label,{group,hours:0,hint,...opts},fn)
export const menu=(c,key,text)=>{c.f.mode=key;c.log(text)}
export const oneOf=(c,key,tag)=>[...new Set([key,...c.tagged(tag)])].filter(k=>c.has(k))
export const can=(c,skill,trait)=>c.rank(skill)+Math.max(0,c.trait(trait))
export const known=(c,id)=>c.done('village:'+id)
export function record(f,text,major=false){
  const entry='Day '+f.day+' · '+text
  f.news.unshift(entry)
  if(f.news.length>25)f.news.pop()
  if(major){
    f.book.unshift(entry)
    if(f.book.length>40)f.book.pop()
  }
}
export function note(c,text,major=false){c.log(text);record(c.f,text,major)}
// A separate generator means walking away for a year cannot move the
// adventurer’s next battle roll. All civic time advances at local midnight.
export function roll(f,n){
  f.seed=(Math.imul(f.seed,1664525)+1013904223)>>>0
  return Math.floor((f.seed/4294967296)*n)
}
export const pick=(f,xs)=>xs[roll(f,xs.length)]
export const given=['Fawn','Gerrit','Jem','Effie','Fen','Orry','Celia','Joan','Eel','Wilf','Hal','Perry','Drake','Bow','Robin','Joy','Dora','Bram','Flint','Queen','Sil','Hale','Berry','Vic','Mack','Pearl','Farley','Hester','Rum','Dandelion','Kitty','Joss','Corn','Claud','Margot','Dolly','Martin','Hob','Midge','Needle','Meg','Finn','Lark','Murray','Jackdaw','Alice','Mark','Summer','Bess','Davy','Alder','Patch','Sybil','Hop','Sorrel','Boyd','Etta','Biddy','Anne','Walt']
export const traits={
  careful:['likes a plan','lore','scribe','ink','wants a rag for the pen'],
  merry:['likes a crowd','heart','singer','bread','wants a full table'],
  shy:['likes a quiet hour','craft','dyer','cloth','wants to be useful'],
  proud:['likes a wager','guile','hawk','salt','wants to be asked first'],
  steady:['likes work outdoors','wild','driver','rope','wants a bit of open road'],
  fierce:['likes an argument','blade','watch','wood','wants a fair fight']
}
export const characters=Object.keys(traits)
// id, name, yard, years, trade, temperament, parents, spouse, words
export const founders=[
  [1,'Ada Soot',0,84,'malt','fierce',[],0,'People will drink in a famine. They will drink when the sky falls. What frightens me is a good well.'],
  [2,'Em Widger',0,41,'malt','steady',[1],0,'Mam reckons I can’t keep accounts. I reckon she’s never forgiven me for learning.'],
  [3,'Luce Widger',0,17,'child','careful',[2],0,'I’ve measured every square inch of this place. I even know the square inches I sleep on.'],
  [4,'Silas Greenfinch',1,31,'dyer','shy',[],5,'There’s a blue you get on the fourth dip. On the fifth dip it goes away for good.'],
  [5,'Aubrey Greenfinch',1,34,'singer','merry',[],4,'If a man pays to hear a sad song I like him to get his money’s worth.'],
  [6,'Little Ibb',1,8,'child','fierce',[4,5],0,'When I’m big I’m going to buy the river and make everyone come inside it backwards.'],
  [7,'Nanette Trott',2,63,'nurse','steady',[],0,'All this nonsense about babies and cabbages. Anyone would think the hardest part was finding one.'],
  [8,'Jo Trott',2,28,'scribe','careful',[7],0,'I could tell you how many people died of hunger last year. Or I could tell you which ones I shared a bed with as a girl.'],
  [9,'Clem Flood',2,20,'none','proud',[],0,'There is a point at which work becomes begging. I believe I’m a little past it.'],
  [10,'Harry Hurd',3,37,'driver','merry',[],0,'You know where I fancy I’d like to go? Right to the end of this lane. Never been down that way without a cart to turn.'],
  [11,'Bird Hurd',3,12,'child','shy',[10],0,'I can do a horse’s whinny so well they let me sleep by the manger when there’s a storm.'],
  [12,'Elias Vale',3,46,'smith','proud',[],0,'Never mend a lock before you’ve seen the face of the person on the other side.'],
  [13,'Grace Pike',4,30,'mud','fierce',[],14,'Last time the Cut flooded we had a fine view from the chimney. Most of what we saw was ours.'],
  [14,'May Pike',4,29,'hawk','careful',[],13,'I’ve bought three lengths of child’s flannel. There’s a woman at the market who can tell you from the way you stand.'],
  [15,'Tom Cap',5,70,'watch','steady',[],0,'I shake the latch at every door on my rounds. It’s the only goodnight some folk get.'],
  [16,'Rill Cap',5,26,'singer','merry',[15],0,'You can get a child to sing in the smallest voice if you tell them it’s for someone far away.']
]
export const life=()=>({
  day:0,seed:0,next:1,people:{},names:{},links:{},news:[],book:[],graves:[],fund:8,food:12,
  jobs:{},dues:[2,2,2,2,2,2,0],made:{},rule:'bread',born:0,weds:0,lost:0,
  notes:[],stories:{},flags:{},damage:[0,0,0,0,0,0,0],election:0,receipts:[],terms:0,license:[],rate:1
})
export function make(f,h,years,options={}){
  const id=f.next++
  const used=new Set(alive(f).map(p=>p.name))
  const optionsForName=given.filter(n=>!used.has(n))
  const nature=options.nature||pick(f,characters)
  const trade=options.trade||(years<18?'child':years>=70?'elder':pick(f,jobs))
  const p=f.people[id]={
    id,h,name:options.name||pick(f,optionsForName),born:f.day-years*days-(years?roll(f,days):0),nature,trade,
    parents:[],mate:0,suit:0,trust:0,money:years>=18?3+roll(f,5):0,
    end:f.day+Math.max(1,72+roll(f,20)-years)*days+roll(f,days),rank:years>=18?1+roll(f,3):0,
    illness:0,grief:0,study:'',lessons:0,voice:0,prefs:[],...options
  }
  f.names[id]=p.name
  return p
}
export function open(c){
  const f=c.f
  f.day=1;f.seed=c.state.seed^0x9e3779b9
  for(const [,name,h,years,trade,nature,parents,mate] of founders)make(f,h,years,{name,trade,nature,parents:[...parents],mate})
  Object.assign(f.people[1],{end:13,rank:4})
  Object.assign(f.people[3],{born:9-18*days,study:'scribe',lessons:2})
  f.people[13].due=10;f.people[13].other=14
  for(const [a,b,n] of [[1,2,-2],[2,3,4],[4,5,7],[7,8,5],[8,10,5],[9,12,-3],[13,14,8],[5,16,-2],[7,15,4],[9,16,2],[8,12,-2]])join(f,a,b,n)
  record(f,'You take the book from Ada Soot. The corner where you put your thumb is soft as felt.',true)
  c.mark('book','Took up the rate book of Malt End')
  c.log('“Take it,” says Ada. “Every midnight put down who’s come, who’s gone and who’s cried off paying. If anybody complains, tell them I’m dying.”\n\nShe sees you look at her. “I am.”\n\nMay and Grace expect a child about day 10. Ask after Ada in the Maltings soon. You can leave the book here and come back whenever you like. Life in the lane goes on.')
}
export function kin(f,a,b){
  if(a.id===b.id)return true
  const family=p=>{
    const keys=new Set([p.id,...p.parents,...(p.line||[])])
    // Earlier books listed stepchildren in the household without the
    // player's parent id. Keep their sibling ties when they come of age.
    if(f.family.includes(p.id))keys.add(0)
    for(const k of p.parents)for(const j of f.people[k]?.parents||[])keys.add(j)
    return [...keys]
  }
  const x=family(a),y=family(b)
  return x.some(i=>y.includes(i))
}
export const meetings=['bakehouse','wash steps','green','chapel','quay','taproom']
export function whereabouts(c,p,hour=c.hour){
  const f=c.f,t=hour%24,y=age(f,p),home=houses[p.h],job=trades[p.trade],bad=weather(c,'green',hour)
  if(p.illness)return home+' · abed'
  if(p.grief>=5)return home+' · in mourning'
  if(job&&job[2]>job[3]&&(t>=job[2]||t<job[3]))return job[1]
  if(t<5||t>=22||p.trade==='watch'&&t>=7&&t<14)return home+' · asleep'
  if(y<6)return home+' · nursery'
  const rest=(f.day+Math.floor(hour/24)-Math.floor(c.hour/24))%7===0
  if(rest&&t>=8&&t<12)return 'chapel'
  if(!rest&&t>=8&&t<14&&y<18)return p.study&&y>=12?trades[p.study][1]:f.made.school?'schoolroom':'green'
  if(!rest&&job&&t>=job[2]&&t<job[3])return ['driver','mud'].includes(p.trade)&&bad.storm?'cart shed':job[1]
  if(t>=17&&t<21&&y>=18)return bad.wet?'taproom':meetings[(p.id+f.day+Math.floor(hour/24)-Math.floor(c.hour/24))%meetings.length]
  if(t===12||t===13)return bad.wet?'bakehouse':'green'
  return home
}
export const timeline=(c,p)=>[5,9,13,17,21].map(h=>h+'h '+whereabouts(c,p,c.hour-c.time+h)).join(' · ')
export const description=(f,p)=>age(f,p)+' · '+jobName(p.trade)+(trades[p.trade]?' '+p.rank:'')+' · '+traits[p.nature][0]+(p.mate?' · married to '+name(f,p.mate):'')+(p.suit?' · courting '+name(f,p.suit):'')+(p.due?' · expecting day '+p.due:'')+(p.illness?' · sick '+p.illness+'d':'')+(p.grief?' · mourning '+p.grief+'d':'')+(p.end-f.day<=7?' · last days':'')
