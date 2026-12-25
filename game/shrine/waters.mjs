import {finish} from './office.mjs'
import {barred,bless,page} from './vows.mjs'

// Private geography in Ula's hanging sea. Shore letters A-E, depth 1-5.
// The tide changes on each move of the beam. Reading, resting and travel are safe.
const basin = {
  A1:['Hearth','The second drowned city. They keep an orchard of lamps here, to light the way for the occasional pilgrim.'],
  C1:['Keel','You see the name PEAHEN in green paint, a scorch mark in the H where the match was struck.'],
  E1:['King','The king of the water crouches under his table in an apron. “Did you think I wanted it? I have all the dark I need.” He is holding a locket with his own portrait in it as a young man.'],
  B2:['Vent','A stream of pearls drawn up in a string. The first one hisses as it strikes the air.'],
  D2:['Fire','The heat would blind the eye.'],
  A3:['Cook','A girl in a yellow cap with the whole of the weekly wash pinned between her teeth. She says they are good sheets. She won’t have them cut up for shrouds.'],
  C3:['Wind','A windmill whose blades are all on fire. Thirty feet of wick still on the spool.'],
  E3:['Diver','The man has wound the nerve round his waist so many times that he is quite slim. He begs you to cut it. The sound of his voice wakes fishes that have slept since the first dark.'],
  B4:['Fire','The heat would blind the eye.'],
  D4:['Vent','Here an old woman stands on her head to keep her feet dry. You do the same. It works.'],
  C5:['Shore','The beach above your head is a perfect mirror. The pebbles on it roll the other way.']
}
const targets=['A3','E3','E1']
const bearings=[['west',-1,0],['north',0,-1],['east',1,0],['south',0,1]]
const pos=(x,y)=>'ABCDE'[x]+y
const tide=t=>['east','south','west','north'][t.phase]
function embark(c) {
  c.f.boat={x:2,y:5,light: c.state.bag.fenWax || c.state.bag.deepShell ? 22:16, phase:0, guests:[], used:[]}
  c.log('You lower your chin to the rail and look up through a bucket with a hole in it. The sea stands on end. The captain of the Peahen raises your lamp to his ruined mast. You can move the beam now. Take it north from C5 and return with passengers. Each stroke turns the tide clockwise.')
}
export function nightScene(c) {
  const t=c.f.boat, landed=c.f.rescued
  if(landed.length===3)return 'The three of them sit on the quay in their wet things. The cook has wrapped them up in sheets. The captain and his vessel are still up there, sailing in tighter and tighter circles.'
  if(!t)return 'A tortoiseshell cat watches a burning ship making for the zenith. The captain is signalling with an arm. Rescue the cook, diver and king in up to two seats per trip. Ashore · '+(landed.map(k=>basin[k][0]).join(', ')||'nobody')+'.'
  const loc=pos(t.x,t.y)
  return loc+' '+(basin[loc]?.[0]||' · open water')+' · light '+t.light+' · tide '+tide(t)+' · aboard '+(t.guests.map(k=>basin[k][0]).join(', ')||'nobody')+'.\n\nLetters run west to east, numbers north to south. C5 shore · '+targets.filter(k=>!landed.includes(k)&&!t.guests.includes(k)).map(k=>k+' '+basin[k][0]).join(' · ')+'. Fire blocks B4 and D2. C3 restores 7 light once. B2 and D4 restore 3 each once. Arriving with 0 light works at shore and at fuel stops.'
}

export function night(c,add) {
  const f=c.f,t=f.boat,landed=f.rescued,group='Hanging sea'
  if(landed.length===3) {
    add('moor','Moor the ship to the nerve',{group,hint:'Leave an unbroken line to the world below. Gain a talking conch to make oil from fish.'},()=>{
      c.give('shConch')
      finish(c,'night','moor','Kept the nerve uncut','“Just don’t tie it to me,” says the diver. You tie it to the rock and whittle him a stick. He climbs out slowly. By dark he is walking upright. As you leave, the captain raises a hand. He is teaching a little girl up there to make sheet bends. Every house in the waters below has a rope up to its roof now, in case of fire.')
    })
    add('cut','Sever the nerve for the diver',{group,hint:'Release the eye. Learn to gather the second tide anywhere by the sea.'},()=>{
      finish(c,'night','cut','Set the eye adrift','You use an oyster shell to cut the line. The eye falls all the way down. You can watch it winking from sea to sea as the great whales bat it back and forth. The desertion of the nerve has left two tides in the world. The second brings gifts for you. The captain sails by the new star, safe beyond the reach of land.')
    })
    return
  }
  if(!t) {
    add('launch','Light the captain’s way',{group,hint:'Take a beam through the wreckage. 16 light per attempt, 22 if you carry candle rush wax or a glass nautilus. No penalty for sinking.'},()=>embark(c))
    return
  }
  for(const [dir,dx,dy] of bearings) {
    const x=t.x+dx,y=t.y+dy,key=pos(x,y)
    if(x<0||x>4||y<1||y>5||basin[key]?.[0]==='Fire')continue
    const n=tide(t)===dir ? 1 : tide({phase:(t.phase+2)%4})===dir ? 3:2
    const person=targets.includes(key)&&!landed.includes(key)&&!t.guests.includes(key)
    add('beam'+dir,dir+' to '+key+' · '+n+' light',{group,hint:(basin[key]?.[0]||'Deep water')+(person?' · Board automatically if room.':''),disabled:t.light<n?'Insufficient light':''},()=>{
      t.x=x;t.y=y;t.phase=(t.phase+1)%4;t.light-=n
      c.log(basin[key]?.[1]||'A splash of oars somewhere below. You can see the bed of the sea rushing by overhead.')
      if(person && t.guests.length<2) {
        t.guests.push(key)
        c.log('The '+basin[key][0].toLowerCase()+' climbs into your beam of light.')
      }
      if(['C3','B2','D4'].includes(key)&&!t.used.includes(key)){
        t.used.push(key)
        t.light+=key==='C3'?7:3
        c.log('The lamp flares up. '+t.light+' light.')
      }
      if(key==='C5') {
        landed.push(...t.guests)
        if(t.guests.length) {bless(c,t.guests.length);c.xp('wild')}
        c.log('You set the bucket down. '+landed.length+' safe on shore.')
        f.boat=null
      } else if(!t.light){
        f.boat=null
        c.log('You blink. The light goes out and the ship swings back to where you found her. Anyone left aboard must be rescued again.')
      }
    })
  }
  add('swivel','Wait for the next current',{group,hours:0,hint:'Turn the tide a quarter, clockwise. No light used.'},()=>{
    t.phase=(t.phase+1)%4
    c.log('The tide runs '+tide(t)+'.')
  })
  add('sink','Set down the bucket',{group,hours:0,hint:'Restart this voyage. Everyone already ashore stays safe.'},()=>{
    f.boat=null; c.log('You let the water run down your sleeve. The people in the beam descend like sycamore keys, safely back to the wreck.')
  })
}

// The Kite. Walk a finite route through the ordinary world. Every road
// consumes a share of the thermal, including short-cuts by flight prayer.
// Non-road moves cannot transport the line or skip its starting point.
const nests={
  glass:['Stocking','The kites come down an invisible staircase, wings folded. Out of the neck of a blue stocking you pull a little boy in a nightshirt. He yawns. The sock is a nest and the children fruit on the trees below.'],
  orchard:['Fruit','A toddler pours cider from a wooden shoe. “Don’t spill a drop. They’ll drown in their sleep.” You tie the end round a branch and free the little toes.'],
  vine:['Cradle','In a basket hung below the vines two old men are rocking their mother. You cradle her tiny head and hum until the skin closes over the soft spot.'],
  green:['Crown','The knight in the saucepan takes a turn at the sash, slashing wildly at the air with a stick to keep the birds off. When they come close she lets them sit on her head.'],
  market:['Hem','Nan stands feet apart and lets down another inch of the hem of the world. Underneath, a crowd in dirty nightshirts takes its first steps out.'],
  pass:['Sheep','The drovers bring up a hurdle full of children. They have been learning the voice of a ewe and are understandably reluctant to part with her.'],
  ruin:['Tin','The kites nest in the eye slits of the helmets. The babies come howling out, small and round as acorns. An old knight looks at one in the palm of his hand.'],
  court:['Petition','The last petition of the day is from ninety children claiming the right to choose what to become when they grow up. The king reads all ninety names aloud.'],
  free:['Smoke','You lift the lid of the smoking city and the children climb right out on the cords of the kite. The tobacconist bends his head to count the remaining houses.']
}
const loops=[
  [['orchard','vine','green','market','pass','ruin'],7,'First brood','Bring the six farm nests home to Glass. Either way round works.'],
  [['ruin','court','free','vine','orchard'],6,'Late brood','Circle the cities as well. Five nests, six roads.'],
  [['orchard','vine','green','market','pass','ruin','court','free'],10,'All together','Return with every nest on one thermal. A repeated junction is allowed.']
]
const flight=f=>f.order==='wing'&&f.line
export function migrate(c,a,prev) {
  const f=c.f,l=flight(f)
  if(!l || !a.id.startsWith('go:') || prev.at!==l.at)return
  l.at=a.id.slice(3)
  l.left--
  if(l.need.includes(l.at)) {
    c.log(nests[l.at][1])
    l.need=l.need.filter(k=>k!==l.at)
  }
  if(l.at==='glass' && !l.need.length) {
    f.flocks.push(l.run)
    c.xp('guile',2); bless(c,3)
    f.line=null
    c.log('A long thread of white nightshirts slips across the sky into the house trees. The kites are hungry now. Their beaks turn towards the windows. Report to the Mews.')
  } else if(!l.left) {
    f.line=null;c.log('The cord goes limp. The kites carry the nestlings back to their beds. Start again at the Mews.')
  }
}
export function wingScene(c) {
  const f=c.f,l=flight(f)
  if(l)return (l.at===c.at?'Lead the line along ordinary roads.':'Return to '+c.place(l.at).name+' to take up the line. Only ordinary roads carry it.')+' '+l.left+' roads left. Collect '+(l.need.map(k=>c.place(k).name).join(', ')||'no more nests')+' and return to the Glass Marches.'
  return 'In a little house of willow wickets a woman with two faces reads aloud from two quite different books, a nursery rhyme and an inventory of livestock. Broods flown · '+(f.flocks.map(i=>loops[i][2]).join(', ')||'none')+'.'
}
export function wing(c,add) {
  const f=c.f,group='The Mews'
  if(f.line)return
  for(const [i,[route,n,label,hint]] of loops.entries()) {
    if(f.flocks.includes(i))continue
    add('brood'+i,label+' · '+n+' roads',{group,hint:hint+' Start at the Glass Marches. Use ordinary roads. Collect '+route.map(k=>c.place(k).name).join(', ')+'.'},()=>{
      f.line={run:i,left:n,at:'glass',need:[...route]}
      c.log('“The children in the sky,” she says, “are the young of the human race on the other side. They grow towards us. You have to help them break through.” She hands you a line, warm and a little bloody. Begin at Glass. '+wingScene(c))
    })
  }
  const enough=f.flocks.includes(2)||f.flocks.length>=2
  const need=enough?'':'Fly both small broods or all together'
  add('roost','Invite the kites to roost',{group,disabled:need,hint:'Accept the birds as foster parents. At Glass gain cloth and rope once per day.'},()=>{
    finish(c,'wing','roost','Made the house trees a rookery','You make an opening in the roof of every house and in the ceiling of the room below. You are told how improbable it is that a bird will learn to feed a human baby. In the morning there are mice with the heads bitten off in all the cots. In the evening there is warm milk with a little sugar in it.')
  })
  add('shears','Put the cords in human hands',{group,disabled:need,hint:'Establish a guild of midwives. At Glass attend births for heart and pay.'},()=>{
    finish(c,'wing','midwives','Taught midwives to fly','The first pair go up carefully back to back, shears strapped to their ankles. Their families sit on blankets in the stubble and wait. A small soft weight drops into your arms, a girl with her fists over her eyes. Far above you a kite turns and kills a lark in flight.')
  })
}
export function lineActions(c,add) {
  if(!flight(c.f))return
  add('drop','Send the brood back',{hours:0,group:'The Mews',hint:wingScene(c)},()=>{
    c.f.line=null
    c.log('You let slip the last cord. They go back to their dreams.')
  })
}
export function seaGifts(c,add) {
  const f=c.f
  if(!f.order || f.tithe===c.day)return
  const gift=(id,label,hint,effect)=>add(id,label,{group:'Temple gifts',hint:hint+' One temple gift per day while vowed.'},()=>{
    f.tithe=c.day
    effect()
  })
  if(c.at==='glass') {
    if(c.done('shrine:roost'))gift('moult','Gather the shed nests','One rope and one cloth.',()=>{
      c.give('rope'); c.give('cloth')
      c.log('The little nubbins of shell still smell of laundry soap.')
    })
    if(c.done('shrine:midwives'))gift('midwife','Fly with the midwives','Earn 5 coin and heart.',()=>{
      c.xp('heart',2); c.give('coin',5)
      c.log('This time twins. They refuse to let go of each other. You have to fly sideways.')
    })
  }
  if(['coast','quay','jade','rim','ink','under'].includes(c.at)){
    if(c.has('shConch')&&c.has('fish'))gift('press','Feed the conch a fish','Use one fish for three oil.',()=>{
      c.take('fish'); c.give('oil',3)
      c.log('“I haven’t the teeth for it,” says the conch. It makes a very creditable effort.')
    })
    if(c.done('shrine:cut'))gift('drift','Search the second tide','A fish and a choice by the whales of salt, rope, oil or a gem.',()=>{
      const k=c.pick(['salt','rope','oil','gem'])
      c.give('fish');c.give(k);c.log('A single wave arrives from over the land. It leaves you a fish and some '+k+'.')
    })
  }
}
