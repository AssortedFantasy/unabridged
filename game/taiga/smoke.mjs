// Marda's volunteer fire line. Only a deliberate decision at an end of the
// road starts a fire season, and only local melts spread it. No global tick.
// Survey and dam changes use the actual valley. Burnt stands become ash.
import {flow,adjacent,ice,short,ground,addOnce} from './river.mjs'

const watches=[
  {name:'The school road',wind:'EENNWNWSEE',limit:11,front:[6,13],strikes:[[4,5],[7,1]],posts:[10,8,4],
    start:'A blue thread round a bundle of slate pencils. Ire has sent the Net House school register. Three parties are walking the forest road today. A crossing on mammoth back before the wind turns will get them all to shelter.',
    visits:['From behind a barrel a succession of small grave faces. One boy goes back for a grey stone with a hole in it.','Cradles hang in a second line below the howdah. Two of them are occupied by puppies.','The vicar is halfway through the lesson. The last four children go on copying it as you lift them aboard.'],
    win:'At supper they call the roll. A pause at the very last name. Then a small voice from under the table asking for a little more of the red jam. Ire hands you the long hide gloves she wore through the last bad summer.'},
  {name:'Fire on both banks',wind:'SESWNWNESW',limit:12,front:[1,8,13],strikes:[[2,11],[5,6],[8,2]],posts:[3,7,11,13],
    start:'It is bad up in the crowns. The beekeepers have gone to sleep with their clothes on. Marda will have the great hives down to the level of a mammoth’s back by the time you arrive. Even if a stand burns you can collect the hives from the pits below.',
    visits:['The tree hums when you bring the rope up tight. A box with a whole corner missing comes aboard intact.','The beekeeper sits in the open end of a hollow log. He asks you to look after his dog while he gets the queens out.','An island at a time, hand over hand on the roots. At the last island Marda takes a lighted pipe from the mouth of an old woman and puts it out on her own boot.','The wheel is still turning. There are bees in the millstones. When they come out they are white all over.'],
    win:'The first queen walks out onto Marda’s hand. The first scout goes up. Then it is like standing in a snowstorm. Marda gives you the whole summer’s take of coal honey. Wherever wood has burnt, you can now bring back fireweed and grass.'},
  {name:'The last lookout',wind:'WSWESENNNW',limit:12,front:[1,5,10],strikes:[[2,6],[4,13],[6,3],[8,11]],posts:[12,9,7,5,2],
    start:'In the old days they built lookout huts so far apart that a watcher might go a whole summer without hearing a human voice. There are still five occupied. Marda unrolls a strip of charred cloth on the table. “Signals stopped at noon.”',
    visits:['A girl comes down a spruce in her stocking feet. It takes both hands to hold the telescope she brings with her.','A man has been trying to climb down a tusk. He is very pleased to see the broad ledge of Gun’s back.','On the island a young woman can just be persuaded to go. Her turnips will have to look after themselves.','Only the kettle still boiling. You turn back at a cry from the tree below the hut. A tarred length of rope has welded itself hard around a boot.','Marda looks up at the last watchman. He is flying a yellow shirt on the end of a pole. “That’s mine,” she tells you.'],
    win:'It takes all night for the last watchman to make his peace with Marda. You are on the other side of the door when he starts to laugh. At dawn the whole line of watch huts goes up in the smoke of breakfast fires. You keep the telescope.'},
]
export const smokeState=()=>({fire:null,season:0})
const dirs={E:1,W:-1,N:-3,S:3}
const wind=(a,b)=>dirs[watches[a.id].wind[b%watches[a.id].wind.length]]
const named=ps=>ps.map(short).join(', ')||'none'
export const supply=c=>2+Number(c.f.redds.length>=3)+Number(c.done('wilds:litter'))
function active(f){
  const a=f.fire,b=watches[a.id],d=flow(f).water
  const next=[]
  // The crown throws sparks to either side. A stand in water 3+ cannot
  // spread, rock cannot catch. Lightning can still strike dry grass.
  const isWood=i=>['wood','grove'].includes(f.land[i])
  const live=a.front.filter(i=>d[i]<3&&!a.shield.includes(i))
  function light(j){
    if(j<0||j>=ice||a.burnt.includes(j)||a.front.includes(j)||f.land[j]==='rock'||a.shield.includes(j))return
    if(d[j]<3)addOnce(next,j)
  }
  for(const i of live){
    const step=wind(a,a.t)
    for(const j of adjacent(i))if(j<ice){
      if(j-i===step)light(j)
      else if(isWood(i)&&j-i!==-step&&d[j]<2)light(j)
    }
  }
  for(const [t,j] of b.strikes)if(t===a.t+1)light(j)
  return {next,live}
}
export function excavation(f,j){
  const a=f.fire
  return !!(a&&a.burnt.includes(j)&&watches[a.id].posts.includes(j)&&!a.saved.includes(j))
}
export function smokeLine(f){
  if(!f.fire)return ''
  const a=f.fire,b=watches[a.id],{next,live}=active(f)
  return [b.name+' · '+a.t+'/'+b.limit+' melts · wind '+b.wind[a.t%b.wind.length]+' · '+a.buckets+' water drops',
    'Collect with Gun · '+named(b.posts.filter(i=>!a.saved.includes(i)))+' ('+a.saved.length+'/'+b.posts.length+')',
    'Fire · '+named(live)+' → '+named(next)+'.'].join('\n')
}
export function pickup(c,j){
  const f=c.f,a=f.fire
  if(!a)return
  const b=watches[a.id],n=b.posts.indexOf(j)
  if(n>=0&&!a.saved.includes(j)){
    if(excavation(f,j))c.log('The trees are down over the shelter. Gun takes an extra melt to clear a path to the people in the pit.')
    a.saved.push(j);c.log(b.visits[n])
  }
}
export function blaze(c){
  const f=c.f,a=f.fire
  if(!a)return
  const b=watches[a.id],{next,live}=active(f)
  const hit=[]
  for(const j of live){
    addOnce(a.burnt,j)
    if(f.land[j]!=='rock'&&f.land[j]!=='ash')f.land[j]='ash'
    if(f.logs.includes(j)){f.logs=f.logs.filter(k=>k!==j);c.log('The log road at '+short(j)+' catches and burns.')}
    const k=f.herd.indexOf(j)
    if(k>=0){f.wind[k]=Math.max(0,f.wind[k]-2);hit.push(['Gun','Pip','Red'][k])}
  }
  if(hit.length)c.log('Smoke at the waterline. Two wind lost by '+hit.join(', ')+'.')
  a.front=next;a.t++
  if(a.t>b.limit)stop(c)
}
function stop(c){
  c.f.fire=null
  c.log('The relief parties take over on foot. Everyone will get in, a few days late. The fires are out. Finish your ordinary passage and try the watch again from either end.')
}
export function madeIt(c){
  const f=c.f,a=f.fire
  if(!a)return
  const b=watches[a.id]
  if(a.saved.length<b.posts.length)return stop(c)
  f.fire=null;f.season++
  c.log(b.win)
  c.xp('heart',3);c.xp('wild',2)
  c.mark('watch'+f.season,'Rode the fire line · '+b.name)
  if(f.season===1)c.give('taigaMitts')
  if(f.season===2)c.give('taigaWax',5)
  if(f.season===3)c.give('taigaScope')
}
export function smokeRisk(f,into){
  if(!f.fire)return ''
  const {live}=active(f)
  const who=into.map((j,k)=>live.includes(j)?['Gun','Pip','Red'][k]:'').filter(Boolean)
  return who.length?'then smoke −2 for '+who.join(', '):''
}
export function invitation(c,add){
  const f=c.f,group='Marda’s fire watch'
  if(f.season>=watches.length||f.journeys<2||f.passenger||f.run)return
  const b=watches[f.season]
  add('fireCall','Read the dispatch · '+b.name,{group,hours:0,hint:'Optional fire season. See the route and risks before you volunteer.'},()=>{
    f.panel='dispatch'
  })
}
export function dispatch(f){
  const b=watches[f.season]
  return [b.start,
    'Visit in any order · '+named(b.posts)+'. Gather at the far end within '+b.limit+' melts. Each call costs one, each layover two extra. A water drop protects a place for the entire watch.',
    'Fire at '+named(b.front)+' · wind '+b.wind.split('').join(' ')+'. Lightning · '+b.strikes.map(([t,p])=>short(p)+' at '+t).join(', ')+'.',
    'Fire moves downwind one place per melt. Timber and fruit throw sparks sideways below depth 2. Depth 3+ stops fire. Flames leave ash and destroy log roads permanently, costing animals in them two wind. Collecting passengers from a place burnt this watch takes one extra melt. Call relief at any time to stop the spread.'
  ].join('\n\n')
}
export function accept(c,add,begin){
  const f=c.f,b=watches[f.season]
  add('volunteer','Volunteer for the crossing',{group:'Marda’s fire watch',hint:'Start the fire season. '+supply(c)+' water drops. Burnt land stays ash.'},()=>{
    f.panel='';begin(c)
    f.fire={id:f.season,front:[...b.front],t:0,burnt:[],saved:[],shield:[],buckets:supply(c)}
    c.log(b.start)
  })
}
export function smokeActions(c,add,i){
  const f=c.f,a=f.fire,group='Marda’s fire watch'
  if(f.season>=2&&f.land[i]==='ash')add('sow','Sow the fireweed',{group,hours:2,hint:'Turn ash back to grass for Red.'},()=>{
    f.land[i]='grass';c.log('The first roots bind the loose ash. On the red heads of the fireweed the air begins to vibrate.')
  })
  if(!a)return
  add('waterLine','Signal the bucket line',{group,hours:0,hint:'Saturate a threatened stand for the rest of this watch. '+a.buckets+' drops left.'},()=>{f.panel='waterLine'})
  add('relieve','Call the relief parties',{group,hint:'End the fire season and keep the ordinary crossing. Fire damage stays.'},()=>stop(c))
}
export function waterLine(c,add){
  const f=c.f,a=f.fire,{next,live}=active(f)
  if(a.buckets)for(const i of new Set([...live,...next,...f.herd.filter(i=>i<ice)])){
    if(a.shield.includes(i)||f.land[i]==='rock')continue
    add('soak'+i,'Soak '+short(i),{group:'Fire line',hours:0,hint:ground(f,i)+(live.includes(i)?' · put out the fire here':' · protect for the whole watch')},()=>{
      a.shield.push(i);a.buckets--;f.panel=''
      c.log('The red pails come up the line hand to hand. Steam closes round '+short(i)+'.')
    })
  }
}
