import {
  sheets,terrain,daylight,site,coord,point,key,move,land,name,local,
  dryFlat,bank,highTide,directions,ground,camp,clamp,atGate,supplies,
} from './fields.mjs'
import {button,nav} from './kit.mjs'
import {fieldEvent,companions,travelled,localStory} from './work.mjs'
import {room} from './life.mjs'

const scenery={
  p:'Clover and old meadow. Down the centre runs the pale line left by a gate dragged along the ground.',
  f:'The ground is soft even in dry weather. Two trees have grown into one another well above head height.',
  m:'Brown water creeps over the toes of your boots. In the stems a reed warbler goes on and on.',
  t:'Bare mud, as fine as butter. A slow tongue of water is making its way up the old channel.',
  h:'The wind combs the rough grass all one way. To the south the ground goes from purple to a dirty green.',
  r:'The current is digging the gravel out from under a willow. Three of its great roots hang in the air.',
  g:'The ice has opened a little. You hear the slow exhausted labour of the whole hillside beneath you.',
  b:'Loose stone lying at the steepest possible angle. Something dark and hairy darts out of sight between two rocks.',
  u:'You have to reach for a hold above the rim. There’s no way to see what you’ll be putting your hand on.',
  s:'Pale stems to the height of your waist. In places large moving bodies have laid them flat in big untidy circles.',
  d:'There is a hollow sound underfoot as though you’re walking on the skin of a very large drum.',
  a:'The wind has made exact copies of the ridges of far mountains in the sand at your feet.',
  w:'Small dark flies dance in a column above a stand of cane. There’s a continual bubbling sound.',
  o:'Large flat flags set on edge at the sides, with broken stone between. Some unknown man walked this distance on his knees.',
}
export function title(c) {
  const t=c.f.walk
  return t ? sheets[t.i].name+' · '+t.id+' '+name(t.i,t.id) : 'The road runs out into the open.'
}
export function description(c) {
  const t=c.f.walk
  return t ? sheets[t.i].sites[t.id]?.[1]??scenery[land(t.i,t.id)] : 'The last path back is still visible.'
}
function see(f,i,id,n) {
  if (id) f.chart[key(i,id)]=Math.max(n,f.chart[key(i,id)]??0)
}
function known(f,i,id) { return f.chart[key(i,id)]??0 }
function observe(c,far=false) {
  const f=c.f,t=f.walk,{i,id}=t
  const weather=local(c)
  const [x,y]=point(id)
  const range=far?2+Number(c.rank('lore')>=3||c.trait('sight')>=2):Number(!weather.fog&&daylight(c.hour)||c.wears('marchLamp'))
  const fresh=!f.visits[key(i,id)]
  see(f,i,id,2)
  for (let y1=y-range;y1<=y+range;y1++) for (let x1=x-range;x1<=x+range;x1++) {
    if (Math.abs(x1-x)+Math.abs(y1-y)<=range) see(f,i,coord(x1,y1),1)
  }
  if (fresh) {
    f.visits[key(i,id)]=true
    f.miles[i]++
    if (f.miles[i]%5===0) c.xp('lore')
    if (f.miles[i]===20) {
      c.mark('map'+i,'Made a field map of '+sheets[i].name)
      c.give('coin',8)
      c.log('Twenty points on the sheet. The drovers’ subscription pays eight coin for a clean copy.')
    }
    if (f.miles[i]===49) {
      c.give('gem')
      c.mark('all'+i,'Walked every mile of '+sheets[i].name)
      c.log('The last gap on your sheet fills with a small black square. The Survey sends you a glass-hard garnet to weight down the corner.')
    }
  }
}
export function chart(c) {
  const f=c.f,{i,id}=f.walk,s=sheets[i]
  const rows=['    A B C D E F G']
  const legend=new Set()
  for (let y=0;y<7;y++) {
    const row=[]
    for (let x=0;x<7;x++) {
      const here=coord(x,y),k=known(f,i,here),l=land(i,here)
      if (k) legend.add(l)
      row.push(here===id?'@':s.gates[here]?'↗':k>=3?'+':k===2?l.toUpperCase():k?l:'·')
    }
    rows.push(y+1+'  '+row.join(' '))
  }
  return [
    s.name+' · '+f.miles[i]+'/49 visited. Uppercase visited. @ here, + improved, ↗ major road, · unknown.',
    ...rows,[...legend].map(l=>l+' '+terrain[l].name).join(' · '),
    'Roads · '+Object.entries(s.gates).map(([k,v])=>k+' '+c.place(v).name).join(', '),
    'Landmarks · '+(Object.entries(s.sites).filter(([k])=>known(f,i,k)).map(([k,[title]])=>k+' '+title).join(', ')||'not yet surveyed'),
    'Camps · '+(Object.keys(f.camps).filter(k=>k.startsWith(i+'-')).map(k=>k.slice(2)).join(', ')||'none'),s.rule,
  ].join('\n')
}
function islands(f,t) {
  if (t.i!==1) return ''
  return (highTide(t.hour)?'High':'Low')+' tide · '+(6-(t.hour+2)%6)+'h before the turn. Raised · '+
    (['west','east'].filter((_,i)=>f.gates[i]).join(' and ')||'neither bank')+'.'
}
export function status(c) {
  const f=c.f,t=f.walk
  if (!t) return ''
  return [islands(f,{...t,hour:c.hour}),localStory(c),t.load&&'Load '+t.load+' · Haul '+c.trait('haul')+'.',
    f.bearing&&'Next leg surveyed. Drift ruled out.'].filter(Boolean).join(' ')
}
export function route(c,dir) {
  const f=c.f,{i,id,load}=f.walk,aim=move(id,dir)
  if (!aim) return
  const w=local(c),poor=w.storm||w.fog||!daylight(c.hour),dark=!daylight(c.hour)&&!c.wears('marchLamp')
  const alert=c.trait('sight')+c.rank('lore')>=4||c.wears('marchCompass')||c.has('atPass')
  const lose=i===3 && poor&&!f.bearing&&!alert&&known(f,i,aim)<2&&!sheets[i].gates[aim]
  const sideways=move(aim,(dir+1)%4)||move(aim,(dir+3)%4)
  const dest=lose&&sideways?sideways:aim
  const l=land(i,dest),t=terrain[l],improved=known(f,i,dest)>=3
  const clever=c.rank('wild')>=3||c.trait('speed')>=2
  const mud=c.wears('marchClogs'),ice=c.wears('marchCleat')
  const pole=c.wears('marchStaff')||c.has('marchThrow')
  let wet=0,bruise=0,pain=0,cold=0,water=0,h=t.time
  if (l==='r') {
    wet=pole?10:30
    if (w.wet&&!pole) {h++;pain=2;wet+=20}
    if (clever||pole) h--
  }
  if (l==='m' && !mud) wet=18
  if (l==='m' && mud) h=1
  if (l==='t'&&!dryFlat(f,dest,c.hour)) {
    wet=mud?15:45
    if (!mud&&!c.wears('marchTide')) {h+=2;pain=2}
  }
  if (l==='u'||l==='g') {
    cold=l==='u'?14:9
    if (!ice && (!clever||poor)) {
      bruise=l==='u'?25:10
      pain=l==='u'?3:1
    }
    if (ice||pole) h--
    if (w.storm&&!ice) h++
  }
  if (l==='a'&&c.wears('marchVeil')) h--
  if ((l==='a'||l==='d')&&daylight(c.hour)) water=c.wears('marchVeil')?3:9
  if (l==='b'&&(!clever||dark)&&!c.wears('marchShoe')&&!ice) bruise=10
  if (dark&&!alert&&!improved&&l!=='o') h++
  if (load>c.trait('haul')+2&&l!=='o') h++
  if (improved) { h=1;bruise=0;wet=0;pain=0;cold=0 }
  if (f.bearing) { bruise=Math.floor(bruise/2);pain=Math.max(0,pain-2) }
  const guard=Math.max(0,Math.min(5,Math.floor(c.trait('guard'))))
  const hurt=Math.max(0,pain-guard)
  const hint=[known(f,i,dest)?name(i,dest):t.name,wet&&'+'+wet+' wet',bruise&&'+'+bruise+' strain',cold&&'+'+cold+' chill',water&&'−'+water+' water',
    hurt&&'−'+hurt+' health',improved&&'improved road',lose&&sideways&&'Drift to '+dest+'. Survey first to stay on course.'].filter(Boolean).join(' · ')
  const party=companions(c,dest)
  return {dest,aim,hint:party?hint+' · '+party.hint:hint,party,hours:Math.max(1,h),wet,bruise,pain,cold,water}
}
function arrive(c,q) {
  const f=c.f,b=f.body,t=f.walk
  t.id=q.dest
  b.wet=clamp(b.wet+q.wet)
  b.chill=clamp(b.chill+q.cold)
  b.injury=clamp(b.injury+q.bruise)
  b.water=clamp(b.water-q.water)
  if (q.pain) c.hurt(q.pain)
  f.bearing=false
  f.hunt=null
  c.log((q.dest===q.aim?'You make ':'The country tilts under you. You come out at ')+q.dest+' · '+name(t.i,q.dest)+'.')
  observe(c)
  travelled(c,q.party)
}
export function exits(c,add) {
  for (const [i,id] of atGate(c.at)) {
    const s=sheets[i]
    button(add,'enter'+i,'Walk '+s.name,s.line+' '+s.rule,()=>{
      const f=c.f
      f.walk={i,id,start:id,gate:c.at,load:0}
      f.panel='closed'
      c.move('marchPath')
      c.log('You turn off the main road at '+id+'. '+s.line)
      observe(c)
    },{group:'Backcountry',hours:1})
  }
}
export function returnFrom(c,to) {
  const f=c.f,t=f.walk
  if (!t) {c.move('green');return}
  if (f.rescue?.carry) {
    f.rescue.carry=false
    f.rescue.at=t.id
    c.log('You ease the patient down into the waiting arms of the road party. Pick up the litter here when you come back.')
  }
  if(t.i===3&&f.herd?.follow) {
    f.herd.follow=false
    c.log('A rider circles the drove at '+f.herd.id+'. Return there and start moving the drove when you are ready.')
  }
  f.walk=null
  f.bearing=false
  f.hunt=null
  f.panel='closed'
  c.move(to??t.gate)
}
export function path(c,add) {
  const f=c.f,t=f.walk
  if (!t) return button(add,'escape','Follow the main road','Return to the Green.',()=>{returnFrom(c);c.log('You find the familiar road to Brackenford.')})
  const {i,id}=t,gate=sheets[i].gates[id]
  if (f.panel==='chart') return
  if (f.panel!=='closed') return
  for (const [dir,[label]] of directions.entries()) {
    const q=route(c,dir)
    if (!q) continue
    button(add,'step'+label,label+' to '+q.aim+(q.party?.warning?' · '+q.party.warning:''),q.hint,()=>arrive(c,q),{hours:q.hours,group:'Walk'})
  }
  nav(c,add,'chart','Read field map','Gates, terrain and landmarks.','Walk')
  button(add,'survey','Survey the ground','See two miles around, three with Lore 3 or Sight 2. Prevent drift and reduce injury next leg.',()=>{
    observe(c,true);f.bearing=true
    c.log('You get above the country for a few minutes and line up the distant landmarks. Check your map.')
  },{hours:c.wears('marchCompass')||c.has('atPass')?0:1,group:'Walk',disabled:f.bearing?'Next leg already surveyed.':''})
  if (gate) button(add,'road','Rejoin at '+c.place(gate).name,'Back to the public road.',()=>{
    returnFrom(c,gate)
    c.log('The fence posts get closer together. A cart passes you going the other way.')
  },{group:'Walk',hours:1})
  if (!gate || gate!==t.gate) button(add,'return','Backtrack to '+c.place(t.gate).name,'Call off this walk. Leave a litter here. Camps, improvements and discoveries stay.',()=>{
    returnFrom(c)
    c.log('You find your way back by the marks you cut on the way in.')
  },{hours:2,group:'Walk'})
  fieldEvent(c,add)
  if (known(f,i,id)<3) {
    const rock=['b','u','g'].includes(land(i,id)),river=['t','r','m'].includes(land(i,id))
    const material=rock?['marchPin|metal']:river?['marchBoard',2]:['wood|stone']
    const price=supplies(c,material,...(rock||river?[['rope|fiber']]:[]))
    button(add,'improve',rock?'Fix a safety line':river?'Lay a boardwalk':'Cairn the road','Permanent safe one-hour approach from every direction. Weather still applies.',()=>{
      see(f,i,id,3)
      c.xp('craft',2)
      c.log('You check the work from both sides. A string of walkers coming along behind you begins to use it before you have even put your tools away.')
    },{group:'Trail work',...price,hours:c.rank('craft')>=3?1:2})
  }
}

// Public-road hazards never suppress or redirect a travel choice. An
// optional encounter lasts until the traveller leaves. No world RNG draws.
export function roadRisk(c,at,h) {
  const g=ground(c,at,null)
  if (['x','i'].includes(g.key)) return 0
  const w=local(c,h,at,null)
  const risk=Number(w.storm)*2+Number(w.fog||!daylight(h))+Number(['m','u','b','g'].includes(g.key))
  return Math.max(0,risk-(c.wears('marchShoe')||c.wears('marchCleat')?2:0)-Math.floor((c.rank('wild')+c.trait('sight'))/3))
}
export function onTravel(c,a,prev) {
  const f=c.f
  if (prev.at===c.at) return
  f.hunt=null
  f.chance=null
  if (!a.id.startsWith('go:')||!f.active) return
  const risk=roadRisk(c,c.at,prev.hour)
  if (risk) {
    f.body.injury=clamp(f.body.injury+4*risk)
    c.log('A bad stretch of road. +'+(4*risk)+' strain. Boots, Sight or Wild help here.')
  }
  if (f.lastMeet===c.day||ground(c).key==='x') return
  const pick=(c.day+c.at.length+c.state.seed+f.met)%6
  f.chance=pick
  f.lastMeet=c.day
}
const chance=[
  ['A lame mare','A traveller is leading a horse with a great lump of dried earth stuck in one hoof. The horse starts and flinches whenever he touches it.'],
  ['A hole in the bank','A woman with her sleeves rolled up is digging away at the road bank. Somewhere in the loose grey soil she has lost one of her buttons.'],
  ['The wet bundle','The top of a child’s head sticks out of an old army blanket. Her father says it was dry when they left the pass.'],
  ['The last stile','A soldier with a wooden leg has reached the bottom step of a high stile and stopped there. People are climbing over him.'],
  ['A bad spring','A carter is taking water from a pool with a little brown scum on it. He offers you the cup.'],
  ['Two foxes','Two lean foxes are eating the packing out of a broken sack on a handcart. Its owner lies asleep, his hat over his eyes.'],
]
export const chanceName=c=>chance[c.f.chance]?.[0]
export const chanceText=c=>chance[c.f.chance]?.[1]
export function respond(c,add) {
  const f=c.f,id=f.chance
  if (id===null) return
  const ways=[
    ['Clean the hoof','heart',3,'She rests her head on your shoulder while you work. Her rider gives you a twist of tobacco and a good length of leather.','marchHide'],
    ['Sift the bank','sight',2,'A button of green glass. She will tell you no more about it, but she is very pleased to give you a piece of blue silk.','cloth'],
    ['Dry the blanket','craft',3,'You work most of the water out with a stick and a tight twist of your belt. The little girl insists you have her cake.','marchCake'],
    ['Give him a shoulder','might',2,'On the other side he takes off his hat. “I used to be able to jump that one,” he says.','rope'],
    ['Show him a clean seep','lore',2,'You grub out a cleaner source a little uphill. You take your turn at the spout after the horses.','marchFlint'],
    ['Walk the foxes off','wild',3,'The foxes retire about six feet and sit down. The carter is pleased to pay you out of his cargo.','marchOats'],
  ]
  const [label,skill,level,text,gift]=ways[id]
  const easy=(['sight','might'].includes(skill)?c.trait(skill):c.rank(skill))>=level
  button(add,'stop',label,'Receive '+c.item(gift).name+'. '+skill+' '+level+' saves two hours.',()=>{
    c.give(gift)
    if (id===4) f.body.cups+=room(c)
    c.xp('heart')
    f.chance=null
    f.met++
    if (f.met===4) {c.mark('help','Stopped for four strangers on the road');f.named=true}
    c.log(text+(f.met===4?' From now on the drovers greet you by name. +1 Heart when well.':''))
    f.panel='main'
  },{hours:easy?0:2,group:'On the road'})
}
