// The animal is your shadow, so the player can walk the real roads ahead
// of it while the hunt is stopped. Use only public links between stations.
import {stations,crew} from './round.mjs'

export const rideItems={
  covenHorn:{name:'Horn of the head keeper',desc:'Faintly warm on the inside. Call a hunting party at a roost.',slot:'hand',traits:{blade:2,wild:2,might:2,speech:2},tags:'bone tool'},
  covenStag:{name:'Deer of the old wood',desc:'Every spring her antlers burst into leaf. The saddle is a broad flat mushroom.',slot:'mount',traits:{wild:3,speed:4,stealth:3,haul:2},tags:'animalfriend'},
  covenBridle:{name:'Soft bridle',desc:'A bridle woven from the hair of a woman who lived a very long time. The straps are loose enough to let any animal slip out.',slot:'tool',traits:{wild:2,heart:3,speech:2},tags:'leather'},
  covenLime:{name:'Shade lime',desc:'A whole grove reduced to a green fruit. Eat at a roost to catch a tide and recover 6 health.',value:5,tags:'fruit food green'}
}
const rides=[
  {
    title:'A white hind in daylight',start:'fen',dog:'mine',earl:'frost',time:8,
    gates:['woods','fell'],exit:['red','sky'],
    text:'A girl with two white socks walks out of the pond. “Have you seen my other shape? Long face, big soft ears?” Tilda reaches under the plank and gets out a very old gun.\n\nThe Yellow Earl is dead a hundred years. His shadow still owns the chase. This morning he has taken the shape of a hind off a drying line. Somebody will have to be the hind for a little while. Your shadow puts up a hand.',
    quest:'Pass through Hartwood and Houndfell. Finish in Kettle Country to steal an iron hide or the Blue Stair to root a travelling wood.'
  },{
    title:'The thousands',dog:'vine',earl:'court',time:12,
    gates:['glass','orchard','vine'],exit:['free','steppe'],
    text:'On the far side of Houndfell you find a pasture full of old people. When you come up to the fence they turn their heads in a single movement and run. Hole after hole has been punched in their ears for the use of the keeper.\n\nThe girl takes both your hands. “Could you call all the rest of us home?”',
    quest:'Gather the herd at the Glass Marches, Yearwood and Red Cantons. Deliver them to Lorn for papers or the Sorrel Sea to run wild.'
  },{
    title:'The old keeper',dog:'under',earl:'ruin',time:16,
    gates:['court','still'],exit:['fen'],
    text:'Tilda has made a small pile of things on a blanket. A brass ear punch. A sharp knife with a horn handle. A copy of an appointment, stamped by a man who died a long time ago.\n\n“I was nineteen. They gave me a little house to live in and let me keep a pig. I don’t know what else you want me to tell you.”',
    quest:'Take the appointment to the Last Court and Stillwater, then back to Candle Fen. Collect optional witnesses for more settlements.'
  }
]
const witness=['pass','coast','mine']
const water=['fen','quay','coast','still','under','jade','rim']
const grove=['woods','orchard','fell','vine']
const actionHelp=[
  'Leap two linked roads in one stride. Only the landing counts.',
  'Recover two lives before this stride, up to your starting total.',
  'Leave a decoy. Both pursuers stay put.',
  'Exchange places with the Earl. A hammer keeps him off you this stride.',
  'Call both pursuers towards your real body instead of the hind.',
  'Cross directly between any two waters.',
  'Ride the little river to any country you have treated.'
]
const extra=[
  ['The oats buy one extra stride.','The mare screens you from the hound.'],
  ['The funeral bell stops the Earl.','The boatman stops the hound.'],
  ['The boy lends you one life.','You can run across their path unharmed.'],
  ['No pursuit from the hound.','One extra stride.'],
  ['The treble keeps you safe.','The bees buy two extra strides.'],
  ['Schoolchildren screen you from the Earl.','The twins keep you safe.']
]
const clinic=['woods','coast','mine','high','court','still']
const leg=f=>Number(!!f.cover)+Number(!!f.herd)
const startAt=f=>f.herd||f.cover||rides[0].start
const loc=(c,x)=>c.place(x).name
const names=(c,xs)=>xs.map(k=>loc(c,k)).join(', ')
const roads=(c,id)=>c.place(id).links.filter(x=>stations.includes(x)).sort()
const maxLife=f=>3+Number(f.cover==='red')+Number(!f.found)
const cap=(f,h)=>rides[h.round].time+h.overtime
const shelter=(c,x)=>c.at===x||c.f.roosts.some(p=>p.at===x)||c.f.cover==='sky'&&grove.includes(x)
const missing=h=>rides[h.round].gates.filter(k=>!h.visited.includes(k))
const dead=(f,h)=>h.life<1||(!home(h)&&h.t>=cap(f,h))
const home=h=>!missing(h).length&&rides[h.round].exit.includes(h.at)&&h.life>0
const record=f=>f.hunt?.visited.filter(x=>witness.includes(x))||[]
const trick=(f,h,id)=>actionHelp[id]+(id<6&&f.legacy[id]!==null?' '+extra[id][f.legacy[id]]:'')
const alt=(f,id,n)=>f.legacy[id]===n

// Breadth first on the fixed, very small public graph. Stable neighbour
// order means other adventures can't change a tie by loading earlier.
function pursue(c,from,to,n){
  if(from===to)return [from]
  const seen=new Set([from]),q=[[from]]
  for(let k=0;k<q.length;k++){
    const path=q[k]
    for(const x of roads(c,path.at(-1)))if(!seen.has(x)){
      const next=path.concat(x)
      if(x===to)return next.slice(0,n+1)
      seen.add(x);q.push(next)
    }
  }
  return [from]
}
function reach(c,h){
  const links=roads(c,h.at)
  if(h.spell===0)return [...new Set(links.flatMap(x=>roads(c,x)))].filter(x=>x!==h.at&&!links.includes(x))
  if(h.spell===3)return [h.earl]
  if(h.spell===5)return water.filter(x=>x!==h.at)
  if(h.spell===6)return countries(c).filter(x=>x!==h.at)
  return links.concat(c.f.streets.filter(q=>q.includes(h.at)).flatMap(q=>q.filter(x=>x!==h.at&&!links.includes(x))))
}
const countries=c=>clinic.filter((x,i)=>c.state.flags.brew?.country?.ways?.[i]!=null)
export function stride(c,to){
  const f=c.f,h=f.hunt,s=h.spell,t=h.t+1
  const cast=(i,j)=>s===i&&alt(f,i,j)
  const decoy=s===2
  const safe=shelter(c,to)||cast(2,1)||cast(4,0)||cast(5,1)
  const target=s===4?c.at:to
  const dog=decoy||cast(1,1)?[h.dog]:pursue(c,h.dog,s===4?c.at:h.at,t%3===0?2:1)
  const earl=s===3?[h.earl,h.at]:
    decoy||cast(1,0)||t%3===0?[h.earl]:pursue(c,h.earl,target,1)
  const claw=!safe&&!cast(0,1)&&!cast(3,0)&&dog.includes(to)
  const shot=!safe&&s!==3&&!cast(5,0)&&earl.includes(to)
  const harm=Number(claw)+Number(shot)
  const overtime=h.overtime+Number(cast(0,0)||cast(3,1))+2*Number(cast(4,1))
  const heal=s===1?2:cast(2,0)?1:0
  const life=Math.max(0,Math.min(maxLife(f),h.life+heal)-harm)
  const visited=h.visited.includes(to)?h.visited:[...h.visited,to]
  const r={
    ...h,at:to,t,life,visited,overtime,earl:earl.at(-1),dog:dog.at(-1),spell:-1,
    used:s<0?h.used:h.used.concat(s)
  }
  const note=[
    (safe?'Shelter. ':claw&&shot?'Hound and arrow. ':claw?'Bite. ':shot?'Arrow. ':'')+life+(life===1?' life.':' lives.'),
    'Hound · '+loc(c,r.dog)+'. Earl · '+loc(c,r.earl)+'.',
    dead(f,r)?'Caught.':home(r)?'Finish.':cap(f,r)-t+' strides left.'
  ].join(' ')
  return {r,note}
}
export function huntState(c){
  const f=c.f,h=f.hunt
  if(f.verdict)return 'The hunt has ended. '+outcomes[f.verdict].line
  if(!h)return rides[leg(f)].quest+' '+(f.found?'You have your own roosts.':'A black apron adds a life on every ride.')
  if(dead(f,h))return 'The white shape comes apart in the hound’s mouth. Your shadow wriggles out of the skin and runs home. No harm to you or your charges.'
  const d=rides[h.round],m=missing(h)
  return [
    d.title+' · '+loc(c,h.at)+' · '+h.life+'/'+maxLife(f)+' lives · '+(cap(f,h)-h.t)+' strides left.',
    home(h)?'Safe on this bank.':d.quest,
    !home(h)&&m.length?'Still to visit · '+names(c,m)+'.':'',
    h.round===2?'Witnesses · '+witness.map((x,i)=>['Drover','Lamp girl','Miner'][i]+' at '+loc(c,x)+(h.visited.includes(x)?' ✓':'')).join(' · '):'',
    home(h)?'':'Hound · '+loc(c,h.dog)+'. Earl · '+loc(c,h.earl)+'. '+((h.t+1)%3===0?'Next, hound twice and Earl rests.':'Next, both one step.'),
    h.spell>=0?crew[h.spell].name+' · '+trick(f,h,h.spell):''
  ].filter(Boolean).join('\n')
}
const outcomes={
  free:{label:'Burn the appointment',line:'The keeper’s lodge stands open to the deer.',hint:'Receive a deer mount for speed and stealth.',reward:'covenStag',
    story:'A little grease from the knife and the paper catches. Every beast of the chase lifts its head at once. The old keeper slides the gun carefully into the pond. At dawn a very large deer comes up to you and kneels.'},
  law:{label:'Give the herd the keeping of the wood',line:'The herd appoints a new keeper every spring.',hint:'Receive the soft bridle. Call all waiting parcels at any roost without spending tides.',reward:'covenBridle',
    story:'At the first election they ask the girl with the two white socks to take the first shift. She makes quite a business of it, consulting her friends and relations. From the moment you asked her she has been standing as straight as a tree.'},
  crown:{label:'Take the appointment yourself',line:'You are the new head keeper of the yellow wood.',hint:'Receive the keeper’s horn. Call a hunt from any roost each day for food, hides and coin.',reward:'covenHorn',
    story:'Tilda puts the knife in your hand and closes your fingers round it. “The pig came with the job,” she says. “I remember that now. I didn’t even have to buy the pig.” When the first tenants file in to pay their rents she takes a place among them.'}
}
function end(c,id){
  const f=c.f,d=outcomes[id]
  if(id==='law')c.log(record(f).map(x=>({
    pass:'The drover brings three lengths of coloured wool, one for each of the candidates.',
    coast:'The lamp girl lights a hundred little oil lamps down the path to the polling place.',
    mine:'A miner digs a hole nine feet deep and in it, wrapped in Tilda’s best coat, you bury the punch.'
  })[x]).join(' '))
  f.verdict=id;f.hunt=null;c.mark('hunt'+id,d.label);c.give(d.reward)
  c.log(d.story+' '+d.hint)
}
function arrive(c,add){
  const f=c.f,h=f.hunt
  if(h.round===2){
    for(const [id,d] of Object.entries(outcomes)){
      const permit=id==='crown'?!f.found||record(f).includes('pass'):id==='free'||record(f).length>=2
      add('verdict'+id,d.label,{hint:'Permanent. '+d.hint,disabled:permit?'':id==='law'?'Bring at least two witnesses.':'Bring the drover or wear a black apron.'},()=>end(c,id))
    }
    return
  }
  const [label,result,help]={
    red:['Forge an iron hide','The smiths in Kettle Country beat out an iron skin for the next hind. A little opening at the neck lets the girl climb in and out at will.','One extra life on both later rides.'],
    sky:['Root the wood in heaven','You turn the stair over. A peal of swifts. On the underside of each step a piece of the old wood is growing, roots full of stars.','Hartwood, Houndfell, Yearwood and the Red Cantons are shelters on later rides.'],
    free:['Register the herd as citizens','The men at the gate in Lorn have never had so many people apply at once. The girl takes off one white sock and uses it for a purse.','Open the pin in Lorn each day to take a paid copying shift.'],
    steppe:['Give the herd back its legs','The grass moves. As far as you can see, all the way to the silk tents on the horizon, little white tails flashing in the sun.','Open the pin on the Sorrel Sea each day for two shade limes. Eat them at any roost.']
  }[h.at]
  add('finishride',label,{hint:'Permanent. '+help+' Restart for the other destination.'},()=>{
    if(!h.round)f.cover=h.at;else f.herd=h.at
    f.hunt=null;c.mark('ride'+h.at,label);c.xp('wild',3);c.log(result+' '+help)
  })
}
function start(c){
  const f=c.f,i=leg(f),d=rides[i]
  f.hunt={round:i,t:0,life:maxLife(f),at:startAt(f),dog:d.dog,earl:d.earl,used:[],visited:[],spell:-1,overtime:0}
  c.log(d.text+'\n\n'+d.quest)
  if(!i)c.log('Only a stride advances the chase. You can leave and travel to any landing site in person. The sight of you keeps the hunters off. So does any roost.')
}
export function hunt(c,add){
  const f=c.f,h=f.hunt
  add('leavehunt','Return to the bank',{hours:0,hint:'Keep this ride. Travel ahead in person to protect your shadow.'},()=>{
    f.menu='';f.playing='';if(h)h.spell=-1;c.log('You lower the glass.')
  })
  if(f.verdict)return
  add('rulehunt','Read the hunt rules',{hours:0},()=>{
    c.log('Choose a road for your shadow. The hound moves towards its old position and the Earl towards its new one. Every third stride the hound runs twice and the Earl stands still. Lose one life for each pursuer whose path touches your landing, even if they start there. The preview is exact.')
    c.log('You shelter a landing if you stand there yourself or have a roost there. Visit any marked outdoor station with the pin on, then open it to resume the hunt. Your own travel never advances the chase. Streets under Farbank work for the hind alone. Call each seated witch once per ride. Household settlements give extra powers.')
    if(h)c.log(rides[h.round].text)
  })
  if(!h){
    add('startride',rides[leg(f)].title,{hours:0,hint:rides[leg(f)].quest},()=>start(c))
    return
  }
  add('retryride','Restart this ride',{hours:0,hint:'Keep previous rides and all outside progress.'},()=>start(c))
  if(dead(f,h))return
  if(home(h))return arrive(c,add)
  for(const x of reach(c,h)){
    const {r,note}=stride(c,x)
    add('run'+x,'Run to '+loc(c,x),{hours:0,hint:note,group:'The hind'},()=>{
      f.hunt=r;c.log(loc(c,x)+' · '+note)
      if(!h.visited.includes(x)){
        if(rides[h.round].gates.includes(x))c.log([
          'In a hollow tree you find a folded square of white skin. It kicks when you put it over your arm.',
          'A whistle from a hedge. Half a hundred people run out to join the herd.',
          'The seal on the appointment warms like a coin in the sun. A thumbprint swims up out of the wax.'
        ][h.round])
        if(h.round===2&&witness.includes(x))c.log([
          'The drover has been counting beasts for forty years. He can tell the Court how many went missing.',
          'The girl who lights the lamps has seen the shape of the man who comes to buy the skins.',
          'The miner can put a finger on every hollow in the chalk where the old keeper hid her knives.'
        ][witness.indexOf(x)])
      }
    })
  }
  for(const x of f.chairs){
    const id=x.who
    if(h.used.includes(id))continue
    const unavailable=id===4&&!stations.includes(c.at)?'Call from an outdoor station.':id===5&&!water.includes(h.at)?'Start on a bank or coast.':
      id===6&&!countries(c).some(p=>p!==h.at)?'Treat a different country first.':''
    add('aid'+id,(h.spell===id?'Release ':'Ask ')+crew[id].name,{hours:0,group:'One stride of magic',hint:trick(f,h,id),disabled:h.spell===id?'':unavailable},()=>{
      h.spell=h.spell===id?-1:id;c.log(h.spell<0?'A plain run.':trick(f,h,id))
    })
  }
}
export function invitation(c,add){
  const f=c.f
  if(!f.bird||f.verdict)return
  add('hunt',f.hunt?'Resume the Yellow Hunt':'Take up the Yellow Hunt',{hours:0,hint:'Guide a hunted hind across the real roads. You can travel ahead to protect it.'},()=>{
    if(c.at==='covenPool')f.menu='hunt';else f.playing=c.at
    c.log('You look into the dark at the back of a piece of glass. The trees are rushing past.')
  })
}
export function legacy(c,add,roost){
  const f=c.f
  if(f.herd===c.at&&f.forage!==c.day){
    if(f.herd==='free')add('copy','Copy names onto the free roll',{hours:c.rank('lore')>=4?1:2,hint:'Earn 8 coin and 2 ink once a day.'},()=>{
      f.forage=c.day;c.give('coin',8);c.give('ink',2);c.log('The girl has nice round writing. Beside each name she draws a face in profile.')
    })
    else add('fruit','Gather shade limes',{hint:'Take two each day. Eat at a roost.'},()=>{
      f.forage=c.day;c.give('covenLime',2);c.log('They leave little pools of cool darkness in your palms.')
    })
  }
  if(!roost)return
  if(c.has('covenLime'))add('lime','Eat a shade lime',{hours:0,cost:{covenLime:1},hint:'Heal 6 and catch one tide.'},()=>{
    f.tides=Math.min(6,f.tides+1);c.heal(6);c.log('You hear a thousand feet moving over dry grass.')
  })
  if(f.verdict==='crown'&&f.rent!==c.day)add('royal','Call the keeper’s hunt',{hours:3,hint:'Collect three bread, two cloth and ten coin once a day.'},()=>{
    f.rent=c.day;c.give('bread',3);c.give('cloth',2);c.give('coin',10);c.log('The horn sounds. The beaters come with folded hides and a tray of warm rolls. No one else is hungry.')
  })
}
