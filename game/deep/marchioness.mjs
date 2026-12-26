// 6C -> deepLaunch. Only ringing the launch bell advances the voyage.
// The train waits exactly as it does during a pause on the survey screen.
// deep:under (sphere), deep:captain, deep:brood / pilot / school (future),
// deep:quiet, deep:pressure, deep:nursery. Exports deepBathysphere to the
// Merlin. All cross-equipment is read once, at launch, and kept.
import {helm,deck,turnBell,total} from './launch.mjs'
import {reaches,sites,hands} from './waters.mjs'
export const boatItems={
  deepBathysphere:{name:'Ilsa’s diving sphere',tags:'tool bronze brass',slot:'head',traits:{guard:1,warmth:2,rain:3},desc:'A window in each cheek. Fits the little Merlin at the kite winch and buys three falls per field.'},
  deepValve:{name:'Steam horse cylinder',tags:'machine steel tool',slot:'tool',traits:{might:2,dig:1},desc:'Carry to the pressure launch for a double stroke on the first pump of each reach.'},
  deepSprig:{name:'Living keel',tags:'wood seed boat',slot:'offhand',traits:{sail:2,craft:1},desc:'A plank that rocks itself to sleep. The grain shows where the next mast will grow.'},
  deepStern:{name:'Lamp at the end of the river',tags:'lamp brass light',slot:'offhand',traits:{sight:3,spirit:2},desc:'A long way from home. Carry it to the railway to start each trip with six extra beats of light.'},
  deepWhistle:{name:'A whistle for drowned ships',tags:'instrument bone tool',slot:'charm',traits:{sail:3,heart:2},desc:'Heard by every small boat between here and the sea.'}
}
export const boatState=()=>({log:[],hands:[],pilot:'',dives:0,fails:0,record:0,tab:'',boat:null,future:'',brass:0,mods:[],race:0})
const names=ids=>ids.map(k=>sites[k].name).join(', ')||'none'
const job=(m,id)=>m.log.includes(id)
const modeLabel=a=>a.deeps?'Abyssal run':'River dive'
const here='deepLaunch'
const fittings={
  strap:['Eight steel hoops','Raises the flooding limit by 2.'],
  tin:['A second air tin','One extra refill per voyage.'],
  dyke:['Sawdust filter','Clear one water from each room between reaches.']
}
const futures={
  brood:['Give the nursery to the river','Permanent. Hatch the boats at Orr Ferry. Take one out daily to earn fish and coin.','In the fresh water of the Orr the little hulls swell to the size of cradles. The first one to swim away has four tiny wheels and a bell. Rill spends a whole morning explaining them to an audience of farmers.'],
  pilot:['Keep the lamp at the pit','Permanent. Make any visited central station an express stop. Refill the launch between reaches by 2 air.','The lamp goes up the centre of the pit on a chain. All the lost cage stops answer at once. Nell retires to a comfortable chair with a good view of the lights. Her hands go on working the levers in her sleep.'],
  school:['Teach the young boats to row','Permanent. Take a graduate with you into the launch for a third order each bell. Requires the ninth oar.','Rill refuses to take a salary and receives an apple a day. Her sister keeps a book of the times and deliberately misplaces any page on which her name occurs twice. The little boats learn to row backwards first.']
}
function startBoat(c,deeps){
  const f=c.f,m=f.march
  const air=18+Number(m.pilot==='ilsa')*4+Number(f.choir==='free')*3+Math.min(2,Math.floor(c.trait('sail')/2))
  m.dives++
  m.boat={air,cap:10+Number(m.mods.includes('strap'))*2+Number(!!f.kit.coat),orders:[],trim:-1,roll:false,
    water:[0,0,0,0,0,0],tank:2+Number(m.mods.includes('tin'))+Number(f.end==='mill'),
    deeps,cache:[],leg:!deeps&&job(m,'spire')?1:0,bells:0,kills:0,tab:'',site:'',pilot:m.pilot,
    chimes:c.state.bag.descentClock?3:0,echo:false,
    valve:c.has('deepValve'),jesses:!!c.state.bag.descentJesses,engine:!!c.state.bag.descentWing,third:m.future==='school',
    dyke:m.mods.includes('dyke'),paid:f.choir==='paid',flow:f.end==='river'}
  c.log('The doors turn shut from the outside. A child’s voice below the boards. “Last one in has to pull the river home.”')
}
function chamber(c,id){
  const a=c.f.march.boat,z=sites[id]
  Object.assign(a,{site:id,clock:0,life:z.life,dist:0,haul:0,rolls:a.engine?2:0,lung:false,drained:false})
  if(a.paid)a.water=a.water.map(n=>Math.max(0,n-1))
  if(a.flow)a.dist=1
  c.log('Through the windows · '+z.name+'.')
}
function deposit(c){
  const f=c.f,m=f.march,a=m.boat
  const last=a.leg===reaches.length
  const pay=a.cache.length*2+(last?6:0)
  if(pay)c.give('coin',pay)
  c.log('At the winch they count '+pay+' coin into an enamel jug. Every other handful misses. The ship is still moving.')
  for(const id of a.cache){
    const z=sites[id]
    if(job(m,id))continue
    m.log.push(id)
    c.give(z.item,z.qty||1)
    c.xp('lore',1)
    c.log(z.find+' You bring out '+c.item(z.item).name+'.')
    if(z.crew){m.hands.push(z.crew);c.log(hands[z.crew][0]+' can sail with you.')}
    if(id==='spire')c.mark('under','Reached the church below Second Sky')
    if(id==='light')c.mark('captain','Brought Captain Rill to the surface')
  }
  if(last&&a.cache.includes('light')){
    if(!m.record||a.bells<m.record)m.record=a.bells
    if(!a.kills&&!c.done('deep:quiet')){
      c.mark('quiet','Passed the anchor watch without a kill')
      m.brass+=4
      c.log('The watch raises a stiff arm in salute. Its medals fall off into your hand. Four brass for the workshop.')
    }
    if(a.deeps){
      if(!m.race||a.bells<m.race)m.race=a.bells
      c.give('gem',2)
      c.mark('pressure','Held a pressure launch together at the bottom of the river')
      c.log('Two stones have formed in the pockets of your coat. The pressure. Nell says you were lucky to have pockets.')
    }
    c.xp('wild',3)
  }
  if(m.log.length===Object.keys(sites).length&&!c.done('deep:nursery')){
    c.mark('nursery','Read every reach of the drowned river')
    c.give('deepWhistle')
    c.log('You can name every bend in the old river. The new boats press up against the glass to hear you do it. Rill shows you how to call them in with a whistle.')
  }
  m.brass+=a.cache.length
  m.boat=null
}
function advance(c){
  const m=c.f.march,{b,note,failure,arrived}=turnBell(m.boat)
  c.log(note+'.')
  if(failure){
    m.fails++
    m.boat=null
    c.log('Nell pulls the red handle. The egg pops out of its shell and hurtles up the wire to 6C. The hold goes the other way, taking every unbanked haul with it. Your railway hod is still under the seat.')
    return
  }
  m.boat=b
  if(arrived){
    const z=sites[b.site]
    c.log('The lock closes behind you.'+(b.haul<z.need?' You left '+z.target.toLowerCase()+' in the water.':''))
    b.leg++
    b.site=''
    if(b.leg===reaches.length){
      deposit(c)
      return
    }
    if(b.dyke)b.water=b.water.map(n=>Math.max(0,n-1))
    if(m.future==='pilot')b.air+=2
    if(c.f.wife==='single'&&b.leg===3){
      b.water=b.water.map(()=>0)
      c.log('Aunt Tarn’s guesthouse reaches all the way down here. There’s a dry bed for every inch of the launch.')
    }
    if(c.f.wife==='bound'&&b.leg===3){
      b.tank++
      c.log('A brace of newlyweds come hand in hand down the ladder with a fresh tank of air.')
    }
  }
}
const tabLabel=m=>m.future?futures[m.future][0]:''
export function boatScene(c){
  const m=c.f.march,a=m.boat
  if(m.tab==='book')return m.log.map(id=>sites[id].name+' · '+sites[id].secret).join('\n\n')
  if(m.tab==='crew')return 'One seat beside the wheel. Everyone else stays at the station. Your choice holds for future voyages.'
  if(m.tab==='shop')return 'Each haul banked earns one brass, even on a return visit. All fittings stay aboard. You have '+m.brass+'.'
  if(m.tab==='future')return 'There are many little boats now. Rill carries them upstairs to the lake to learn to float and downstairs again at bedtime. “Choose a proper home for them,” she says. “I’ve never had much of a knack for it.”'
  if(a&&!a.site)return [
    modeLabel(a)+' · Choose reach '+(a.leg+1)+' of 5. Haul before driving out to keep the find.',
    'Air '+a.air+' · Water '+total(a.water)+'/'+a.cap+' · Tanks '+a.tank+' · '+a.bells+' bells\nCargo · '+names(a.cache),
    'On the launch, pick '+(a.third?'three':'two')+' orders and ring the bell. A flooded room at 3 water takes an extra air per bell. Dock between reaches to bank. While inside a reach, cutting loose loses the entire voyage’s haul.',
    [a.valve?'Double pump':'',a.engine?'Merlin roll':'',a.jesses?'Long claw':'',a.flow?'Orr current · +1 run':'',a.paid?'Paid choir · drain 1 on entry':'',a.third?'Third order':''].filter(Boolean).join(' · ')
  ].filter(Boolean).join('\n\n')
  if(a)return deck(a)
  return [
    'Two yellow iron halves with a single chair in the seam. A gauge above the wheel goes from EMPTY to DEAR GOD. Nell taps it with a forefinger. “Modelled on a real egg.”',
    m.log.length+'/10 hauls · '+m.brass+' brass · '+(m.pilot?hands[m.pilot][0]:'No passenger')+(m.record?'\nBest return with Rill · '+m.record+' bells':'')+(m.race?' · Abyssal '+m.race:''),
    m.future?tabLabel(m):job(m,'light')?'Rill and Ilsa are waiting to talk about the nursery.':'Follow the submerged church down to the old river. Haul Captain Rill aboard at the last light.',
    'Railway light, strain and rescue clocks wait at 6C. The railway hod stays with you.'
  ].join('\n\n')
}
function wharf(c,add){
  const f=c.f,m=f.march
  const pick=(key,label,hint,go,disabled='')=>add('b'+key,label,{group:'Boathouse',hours:0,hint,disabled},go)
  const open=(id,label,hint)=>pick(id,label,hint,()=>{m.tab=id;c.log('Nell brings a lamp.')})
  if(m.tab){
    pick('back','Back to the launch','',()=>{m.tab='';c.log('The pressure gauge gives a happy little jump.')})
    if(m.tab==='crew'){
      for(const id of m.hands)pick(id,...hands[id],()=>{m.pilot=id;m.tab='';c.log(hands[id][0]+' climbs into the launch.')})
      if(m.pilot)pick('none','Sail alone','Free the second seat.',()=>{m.pilot='';m.tab='';c.log('You close the second hatch.')})
    }
    if(m.tab==='shop'){
      for(const [id,[name,effect]] of Object.entries(fittings))if(!m.mods.includes(id))pick(id,name,'3 brass. '+effect,()=>{
        m.brass-=3;m.mods.push(id);c.log('Fitted · '+name+'.')
      },m.brass<3?'Need 3 brass':'')
      if(c.has('deepPearl'))add('bsell','Trade a pressure pearl',{group:'Boathouse',cost:{deepPearl:1},hours:0,hint:'Two brass.'},()=>{m.brass+=2;c.log('The little shell rattles down a speaking tube.')})
    }
    if(m.tab==='future')for(const [id,[label,hint,story]] of Object.entries(futures))pick(id,label,hint,()=>{
      m.future=id;m.tab=''
      if(id==='pilot')for(const i of f.seen)if(i%3===1&&i!==1&&!f.anchors.includes(i))f.anchors.push(i)
      c.mark(id,label)
      c.log(story)
    },id==='school'&&!job(m,'oars')?'Recover the ninth oar first':'')
    return
  }
  pick('dive','Launch the egg',job(m,'spire')?'Start below the church.':'Find the diving sphere in the church.',()=>startBoat(c,false))
  if(job(m,'light'))pick('deep','Run under abyssal pressure','From the church. Stronger attacks. A second leak every third bell. Return Rill for two gems.',()=>startBoat(c,true))
  if(m.hands.length)open('crew','Choose a passenger','One specialist per voyage.')
  if(m.mods.length<3)open('shop','Refit the launch','Buy permanent fittings with brass.')
  if(m.log.length)open('book','Read the recovered log','The story of the Marchioness, reach by reach.')
  if(job(m,'light')&&!m.future)open('future','Place Rill’s nursery','Choose a permanent home for the little boats.')
}
export function boatActions(c,add){
  const m=c.f.march,a=m.boat
  if(c.at==='quay'&&m.future==='brood'&&m.last!==c.day)add('schoolfish','Take a young boat out',{group:'The Marchioness',hours:2,hint:'Two fish and four coin, once a day.'},()=>{
    m.last=c.day;c.give('fish',2);c.give('coin',4)
    c.log('It paddles while you whistle. The first fish comes aboard entirely of its own accord. You both get a bit wet with the second.')
  })
  if(c.at==='deepPit'&&c.f.at===16)add('board','Board Nell’s pressure launch',{hours:0,group:'Wreck of the Marchioness',hint:a?'Resume the dive.':'Follow the river below Second Sky. The railway waits.'},()=>{
    c.move(here)
    c.log(c.f.end==='river'?'The ship is gone, but the shadow it left behind has its own landing stage.':'A little door under the keel. You climb through and come out on the wrong side of the river.')
  })
  if(c.at!==here)return
  if(!a)wharf(c,add)
  else if(a.site)helm(c,add,a,()=>advance(c))
  else{
    for(const id of reaches[a.leg]){
      const z=sites[id]
      add('sail'+id,z.name,{group:'River',hours:0,hint:[job(m,id)?'Logged':'New',z.target,'Haul '+z.need,'Run '+z.distance,z.rule].filter(Boolean).join(' · ')},()=>chamber(c,id))
    }
    if(a.bells)add('cash','Dock and bank this haul',{group:'River',hours:0,hint:'Keep all finds and return to 6C.'},()=>deposit(c))
  }
  if(a)add('break','Cut loose without cargo',{group:'Travel',hours:0,hint:'Lose all unbanked hauls, including earlier reaches. Return to 6C to pause instead.'},()=>{m.boat=null;c.log('You knock out the pins. The hold drops away and the egg shoots back up to the boathouse. Your railway hod comes up with you.')})
  add('platform','Return to 6C',{hours:0,group:'Travel',hint:'Pause the launch. Ring for extraction on the platform.'},()=>{
    m.tab='';c.move('deepPit');c.log('The railway is exactly where you left it.')
  })
}

