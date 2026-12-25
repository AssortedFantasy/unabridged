import {stats,ship,terrain,brief,state,situation,controls,report,parts} from './drive.mjs'
import {apply,trained,trackKit} from './relief.mjs'

// The black line in the road book is the last crossing of the post ship Linnet.
// Match its distance at each timing mark. A camp is a single evening, however
// much real time the player takes to think. Only road choices spend the lead.
const leg=(to,name,desc,left,right)=>({to,name,desc,routes:[left,right]})
// route name, two sectors, distance of the Linnet, water cost, road note
const route=(name,road,pace,cost,land)=>({name,road:road.split(' '),pace,cost,land})
export const road=[
  leg('jade','The first post','The Linnet, an elderly boat with a yellow house on the stern, gives you a start of four lengths. The woman at its great wheel is old enough to remember the whole road before it turned.',
    route('Thread the mangroves','y2=6 m3=7',11,0,'The tide goes out from under you. A root as big as an arm strikes the belly of the boat.'),
    route('Take the sea wall','p4+0 d3-0',18,1,'Red earth, red faces watching under the leaves. The sun in the middle of the road.')),
  leg('sun','The Jade Estuary','The last of the green posts. At a house on stilts an old man with a white beard is putting the furniture out on the roof, piece by piece.',
    route('Dig for the hidden wells','s1+6 s2-7',12,0,'The bucket is a hollow skull with the eyes stopped up. A few white flowers nod in the spill.'),
    route('Race the red dune','s4+0 s4-8',15,2,'The dune gathers speed. Much later you can pick out its bright red trail across your own.')),
  leg('steppe','Ibis Gate','A line of ibis chicks comes streaming under the mast. One has its head caught in a bent wire crown. A bird catcher has the other end of the wire.',
    route('Follow the salt line','t2=0 t0=6',15,2,'Salt has worked its way into everything, even the little cracks in your lips.'),
    route('Round the moving city','s2=8 h1=5',12,1,'You spend a little while abreast of a bedroom. The sleepers have strapped themselves in.')),
  leg('vine','The Sorrel Sea','Riders on either side of you hold up the same piece of roof. A mile back a child has fallen out of the kitchen. You can still see the white of his smock.',
    route('Between the house teams','h3=0 r2=8',18,1,'The riders point out all the best hills. The best is the one with the kitchen already set up at the top.'),
    route('Cross the potter’s ford','m2=6 r3+5',11,0,'Every cup dropped in the river has turned back into clay.')),
  leg('orchard','The Red Cantons','A small army is marching down the hill carrying folded sails and old oars. Up here the sea is a rumour and piracy is an evening pastime.',
    route('Squeeze through the toll','p1+6 p3-4',10,0,'A raised pike catches in a corner of canvas. The guard goes with it for a dozen steps.'),
    route('Borrow the racecourse','d4=0 h0=7',17,1,'The crowd is very small. All along the course the horses drape their heads over the rail.')),
  leg('glass','The Yearwood','Clouds of little flies hover in the air under an apple tree. For a minute you can see the children on the other side grown tall and old and wearing black.',
    route('Down the amber slide','g3-8 g2=5',12,1,'Autumn turns to ice so suddenly a wasp hangs motionless an inch from your nose.'),
    route('Plough through spring','m2=5 r1+7',10,0,'For three miles you sail on a carpet of flowers thirty feet thick.')),
  leg('red','The Glass Marches','In the road between two paving stones is an image that does not belong there. A boy in a clean white smock kneels down to look back at you.',
    route('Take the mirror cut','g4=8 g4=6',14,2,'The red fleet going the other way passes right through the wheels.'),
    route('Skirt the furnace','a2+7 f3-0',16,1,'The rumble behind you is the ancient furnace settling like a dog on its blanket.')),
  leg('frost','Kettle Country','The village makes hot iron candles to thaw the high passes. A girl with thick leather gloves is holding one out to you by the cool end.',
    route('Climb the old chimney','f2+6 n1+8',10,0,'The road coils up the chimney in a brilliant orange spiral. Across the gap the Linnet appears to be going backwards.'),
    route('Go over the top','f4-0 i3=7',17,1,'For a little while the wheels have nothing whatever to do.')),
  leg('high','The Pale Reach','A tower turns on a pivot of blue ice. At the instant the beam touches your boat, a bean plant pushes out of a crack in the deck.',
    route('Surf the avalanche','n4-0 i4-6',15,0,'The little ticking of the glacier goes quite quiet. Then as one it lets out a laugh.'),
    route('Keep to bare rock','a1+7 p2-0',15,1,'The varnish on the rim picks up a white paste of powdered granite.')),
  leg('under','The Windward Steps','You are just high enough to look the horizon in the face. The old woman on the Linnet is taking in her washing. One yellow dress, two yellow socks and a starched white sail.',
    route('Sail the cloud road','h3-0 r2=8',17,0,'Through a hole in the cloud you see your shadow overtaking a flock of geese.'),
    route('Descend through the ribs','b4-6 b1=4',10,0,'Water pours between the old ribs of the world. A voice from a long way off asks if you have any mail.')),
  leg('ink','The Lantern Sea','Under the mountain a whole village is waiting by the water. On the wall are pictures of what the sun is supposed to look like, made by children who have yet to see it.',
    route('Cross the sunken quay','y0=6 y3=7',12,0,'Lantern fish come up alongside. In the light of your cook fire you are just another one of the school.'),
    route('Skim the slate','p3+0 g2-0',19,1,'The first gleam of daylight appears as a thin line across the road.')),
  leg('rim','The Lettered Coast','Your tyre marks reach here ahead of you. A clerk has already copied them out in a big round hand, leaving only the return address blank.',
    route('Crawl through the old harbour','y2=6 p1+5',10,0,'The old harbour mouth shuts on the stern of the last ship. Your ears pop.'),
    route('Circle the white bay','t4=0 d3=0',22,1,'A broken hoop rolls out ahead of you, all the way to the finish.'))
]
const burden=r=>Number(!!r.box)+Number(!!r.family&&!r.twin||!!r.frame)
const coach=(f)=>apply(stats(f.build,f.crew,f.vets,burden(f.trip)),f.trip.style)
const now=f=>road[f.trip.i]
const path=f=>now(f).routes[f.trip.way]
const driving=f=>{
  const r=f.trip
  return situation(r.s,coach(f),path(f).road[r.sector])
}
const sign=n=>n>=0?'+'+n:''+n
export function startRoad(c){
  const f=c.f
  f.trip={i:0,s:ship(stats(f.build,f.crew,f.vets)),water:5,spares:2,lead:4,broken:0,scores:[],events:[],box:'',family:false,stars:0,sector:0}
  f.trip.style=trained(c)
  f.trip.s=ship(coach(f))
  if(c.done('sail:aidroad')){f.trip.water++;f.trip.spares++}
  if(f.vets.includes('ma')&&f.crew.includes('ma'))f.trip.spares++
  if(f.door==='shop')f.trip.spares++
  f.menu=''
  c.move('wheelCamp')
  c.log('Water '+f.trip.water+', spares '+f.trip.spares+'. Each of twelve crossings has two sectors. Match the lengths in the road book. Carry speed, damage, spring and heat across the whole continent. Finish level or ahead to win.')
}
// wheel:house records the move even on older saves. Only a witnessed
// reunion stops the two Pins from wanting another ride through the mirror.
export function household(c,add){
  const f=c.f
  if(!c.done('wheel:house'))return
  if(c.at==='high'&&f.supperDay!==c.day){
    add('supper','Have supper with the Pins',{hours:3,hint:'Once a day. Recover all health.'+(!f.door?' Mrs Pin needs a favor at the Jade Estuary.':'')},()=>{
      f.supperDay=c.day
      c.heal(c.maxHp)
      c.log((f.reunited?'Pin is growing out his beard again. It comes in white on one side.':'The boy gets to sit at the head of the table tonight. His grandfather must finish his greens.')+' Mrs Pin finds your chair by the mark your buckle left in it.')
      if(!f.door){
        f.door='asked'
        c.log('“The door of the old house washed up at the Jade Estuary. We marked his height on it every birthday. Two sets of marks, one going up and one coming down.” Take it aboard at the Estuary on your next rally and bring it to the Windward Steps.')
      }
    })
  }
  if(f.door==='hung'&&['high','jade'].includes(c.at)){
    const dest=c.at==='high'?'jade':'high'
    add('threshold','Through the Pins’ door to '+c.place(dest).name,{hours:1,hint:'The two houses share a front step. Return through the same door.'},()=>{
      c.move(dest)
      c.log(dest==='jade'?'Under your boots the doormat moves with the tide.':'The wind slams the door hard enough to knock a little salt out of the wood.')
    })
  }
}
export function campScene(c){
  const f=c.f,r=f.trip
  const settled=r.i===1&&c.done('wheel:house')
  let text=now(f).name+' · crossing '+(r.i+1)+'/12. '+(settled?'At the Pins’ old landing the tide goes up and down a flight of stairs. The top step has a bell on it for the post.':now(f).desc)
  text+='\n\nLead '+sign(r.lead)+' · water '+r.water+'/6 · spares '+r.spares+' · stage wins '+r.stars
  if(r.box)text+=' · '+r.box
  if(r.family)text+=' · family aboard'
  if(r.frame)text+=' · '+(r.frame==='silver'?'silvered door':'old door')
  return text+'.\n'+state(r.s,coach(f))+' · '+parts.shoes[f.build.shoes][0]+'.'
}
function local(c,add){
  const f=c.f,r=f.trip,i=r.i
  if(r.events.includes(i))return
  const act=(id,label,hint,fn,cost={})=>add(id,label,{group:'Before departure',hint,cost},()=>{
    r.events.push(i)
    fn()
  })
  if(!i){
    act('cargo','Carry a tower lens','Lose 1 top speed. Deliver to the Pale Reach for 18 coin. One breakdown shatters it.',()=>{
      r.box='tower lens'
      c.log('A disc of glass a foot thick. The men lay it flat under the driver’s feet. For a moment you can see a very large brown ant trying to get out.')
    })
    act('letters','Carry the letters','Lose 1 top speed. Post at the Lettered Coast for 12 coin.',()=>{
      r.box='letter bag'
      c.log('The letters come tied with the blue thread they use for children’s shoes. A girl in a little velvet hat tells you there are thirteen and counts them twice.')
    })
    act('leave','Leave the deck bare','Take one more spare instead.',()=>{
      r.spares++
      c.log('The last spare is a little crooked. The carter wheels it down to you in a series of little half circles.')
    })
  }
  if(i===1){
    const again=c.done('wheel:house')
    if(f.door==='asked')act('frame','Load the Pins’ old door','Lose 1 top speed. Bring it to the Windward Steps. Look for the mirror in the Glass Marches.',()=>{
      r.frame='wood'
      c.log('You find the door by its number, a brass seven. Two rows of pencil marks meet a little above the latch. You lash it down with the knocker facing up.')
    })
    if(!f.reunited)act('kin',again?'Take the Pins home from a visit':'Take the household aboard','Carry the family to the Windward Steps. Lose 1 speed. They bring 2 water.',()=>{
      r.family=true
      r.water=Math.min(6,r.water+2)
      c.log(again?'The old man and the boy have come down to look for the old house. Mrs Pin asks quietly if you could go by way of the Yearwood this time.':'They turn out to be three. A grandfather called Pin, a woman who introduces herself as Mrs Pin and a boy who has never had to say his own name before. The house went out to sea in the high water last night.')
    })
    act('send',again?'Buy pins from the landing keeper':'Pay for a roof in town','Gain two spares.',()=>{
      r.spares+=2
      c.log(again?'The keeper takes two pins out of the top drawer of an old chest stranded on the roof.':'Pin takes his drawers down from the roof. One is full of wheel pins, two of which he insists you take for the road.')
    },{coin:3})
  }
  if(i===2){
    act('bird','Buy the wire crown','Release the bird. It can show a way through the Reach.',()=>{
      r.bird=true
      c.log('The catcher is happy enough to let you take the wire. He was only holding on to stop the chick darting under your wheels. It takes off to the north with its comrades.')
    },{coin:2})
    act('dig','Dig a spring at the gate','Lose 2 lengths, refill the tank.',()=>{
      r.lead-=2
      r.water=6
      c.log('A flock of ibis chicks splashes in the spillway. It takes a while to get the level right.')
    })
  }
  if(i===3){
    act('boy','Go back for the child',r.family?'Pin knows a shortcut. No loss.':'Lose 4 lengths. The riders will put you up in the Cantons.',()=>{
      r.child=true
      if(!r.family)r.lead-=4
      c.log('He is sitting on the ground blowing hard into a whistle. “It’s for dogs,” he tells you through his tears. Already the grass at the horizon is alive with wagging tails.')
      c.xp('heart',2)
    })
    act('warn','Send up a signal','Lose a spare or one length.',()=>{
      if(r.spares)r.spares--
      else r.lead--
      c.log('A plume of smoke from a piece of spare timber. The riders turn the kitchen round, which makes quite a mess of the drawing room.')
    })
  }
  if(i===4){
    if(r.child)act('roof','Stay with the kitchen riders','Gain 4 lengths, 2 water and a spare.',()=>{
      r.lead+=4
      r.water=Math.min(6,r.water+2)
      r.spares++
      c.log('They have laid planks between the houses. Inside every front door a plate of hot cakes and a fresh horse to pull you to the next one.')
    })
    act('bluff','Run up the black flag','Gain 4 lengths. The Cantons will collect their toll on the coast.',()=>{
      r.lead+=4
      r.pirate=true
      c.log('An avenue of crossed oars. A little man sits up in his bed by the wayside and notes down your number.')
    })
  }
  if(i===5){
    act('fruit','Pick a whole winter','Bank a full spring and clear heat. Costs '+(r.water?'one water.':'one length with the tank empty.'),()=>{
      if(r.water)r.water--
      else r.lead--
      r.s.spring=coach(f).capacity
      r.s.heat=0
      c.log('An apple falls. On impact it releases the collective cold of seventeen frosts. The road whitens for half a mile.')
    })
    if(r.family)act('age','Let the boy look under the tree','Learn where the family is really going.',()=>{
      r.mirror=true
      c.log('In the tree’s shadow he is an old man with a well-kept white beard. He turns to his grandfather. “Hello again, Pin.” The two laugh in precisely the same way. Mrs Pin gives you a long measuring look.')
    })
  }
  if(i===6){
    if(r.frame)act('silver','Face the door with looking glass','Lose 3 lengths. Hang it at the Windward Steps to open a permanent passage to the Jade Estuary.',()=>{
      r.frame='silver'
      r.lead-=3
      c.log('You wait until the reflection of a doorway comes level with the boat. One stroke of the latch catches it. There is a draught of warm salt air across the deck.')
    })
    if(r.mirror)act('join','Put the mirror up on deck','Keep the family together. Gain 6 lengths and remove the speed penalty.',()=>{
      r.twin=true
      r.lead+=6
      c.log('At last you understand why the boy cannot say his own name. They have all been travelling separately in the same family for thirty years. You hold the mirror at an angle. The boy and the old man climb into a single shadow, as light as dust.')
    })
    act('break','Lift a sheet of the glass road','Take a gem, lose 2 timber if possible.',()=>{
      c.give('gem')
      r.s.wood=Math.max(1,r.s.wood-2)
      c.log('A perfectly clear square, just big enough to put in a window. The road underneath is ordinary worn grey rock.')
    })
  }
  if(i===7){
    act('wick','Carry the iron candle','Keep the pass open for a 5-length bonus in the Reach. Start at heat 5.',()=>{
      r.candle=true
      r.s.heat=5
      c.log('You set the candle into the metal cup on the prow. The flame dips every time a wheel passes over a small stone.')
    })
    act('tools','Spend a morning at the forge','Lose 3 lengths, take 3 spares.',()=>{
      r.spares+=3
      r.lead-=3
      c.log('You work at a hammer so large and so well balanced you could bring it up with one finger.')
    })
  }
  if(i===8){
    if(r.box==='tower lens')act('beam','Fit the tower lens','Earn 18 coin, restore top speed and keep the light burning.',()=>{
      r.box=''
      c.give('coin',18)
      c.mark('lamp','Brought the spring light to the Pale Reach')
      c.log('The keeper refocuses the beam. Miles down the road a patch of bare ice erupts in brilliant red poppies. All the children in the tower run down at once.')
    })
    if(r.bird||r.candle)act('snow','Open a road through the snow','Gain 5 lengths each for the candle and the ibis. Uses this stop.',()=>{
      r.lead+=(r.bird?5:0)+(r.candle?5:0)
      c.log((r.bird?'The summer birds scratch the outline of a buried road. ':'')+(r.candle?'In the heat of the iron candle the snow pours into the valley in a hundred little silver snakes.':''))
    })
  }
  if(i===9){
    if(r.frame)act('hang','Hang the door at the Pins’ house',r.frame==='silver'?'Open a permanent passage between here and the Jade Estuary.':'Gain 8 lengths and a permanent extra spare at the start of each rally instead of a passage.',()=>{
      const glass=r.frame==='silver'
      f.door=glass?'hung':'shop'
      r.frame=''
      c.mark(glass?'threshold':'joinery',glass?'Joined two front steps':'Opened the Pins’ wheel shop')
      if(glass)c.log('Mrs Pin turns the handle. On the far side, waist deep in the tide, a man is reaching up to ring the bell. “Telegram,” he says. You can walk through in either direction now.')
      else{
        r.lead+=8
        c.log('The door swings open on a wheel shop. Pin has measured every gauge of axle on the jamb beside the old pencil marks. Your wheels are waiting, already turning.')
      }
    })
    if(r.family)act('home','Leave the family at the steps','Make a home in the sky. Visit the Pins at the Windward Steps after the rally.',()=>{
      r.family=false
      r.home=true
      if(r.twin)f.reunited=true
      const moved=c.mark('house','Brought a household across the continent')
      c.give('gem',r.twin?2:1)
      c.log(r.twin?'A man of about thirty-five steps out of the mirror. “My name is Pin.” '+(moved?'They set up a new house facing the wind.':'He has to ask his way to his own front door.')+' For the rest of your life you will have a place at that table.':'The boy and the old man stand on different steps, both daring the other to go first. Mrs Pin goes on alone and the two race after her.')
    })
    act('duel','Accept a cup from the Linnet','Share weather news. Start the next run with full speed and no spring.',()=>{
      r.s.v=coach(f).limit
      r.s.spring=0
      c.log('The old woman pours out the tea, pointing with the spout to the flat grey belly of a bank of cloud. “Under there, love. You can have that one.”')
    })
  }
  if(i===10){
    act('paint','Tell the children about the sun','Give them an hour. Their parents supply two water and two spares.',()=>{
      r.water=Math.min(6,r.water+2)
      r.spares+=2
      c.log('Some of the pictures are quite accurate, particularly the one with the big round face looking out of a puddle. There must be something you can tell them. You begin by explaining shadows.')
    })
    if(c.done('below:missing'))act('pilot','Take Mallow on as a pilot','Gain 6 lengths and restore all timber.',()=>{
      r.lead+=6
      r.s.wood=coach(f).wood
      c.log('The pilot unfolds her long legs and stands up on the rail. Her shout brings out every mail boat in the Lantern Sea. They carry you high and dry above the water.')
    })
  }
  if(i===11){
    if(r.box==='letter bag')act('deliver','Post the thirteen letters','Earn 12 coin and restore speed.',()=>{
      c.give('coin',12)
      c.mark('post','Delivered the blue letters by road')
      r.box=''
      c.log('The clerk reads every envelope and hands them all back. “They’re all for the skipper.” Inside each, a page of drawings from the children at home. Twelve roads and one very fine boat.')
    })
    if(r.pirate)act('fine','Buy back the black flag','Avoid an 8-length penalty.',()=>{
      r.pirate=false
      c.log('The little man has brought his bed with him. He detaches the flag from the headboard and waves you on.')
    },{coin:4})
    act('address','Change the return address','A secret road if you visited the home of the house riders.',()=>{
      if(r.child){
        r.lead+=9
        c.log('You write “by way of the kitchen”. The riders open a side door. Through the thin apron of steam you see the gate of the yard.')
      }else c.log('There is a great deal of sand in your pen. The only legible word is HOME.')
    })
  }
}
function retire(c){
  c.f.trip=null
  c.move('wheelYard')
  c.log('A green pennant goes up. The next mail boat takes you home. Gifts and deliveries already made stand.')
}
function finish(c){
  const f=c.f,r=f.trip
  if(r.pirate){
    r.lead-=8
    c.log('The Cantons collect eight lengths for sailing under a false flag.')
  }
  f.best=f.best==null?r.lead:Math.max(r.lead,f.best)
  f.crossings++
  c.give('coin',10+r.stars)
  c.xp('wild',3)
  c.log('The same gate, the same dog, and one more litter of pups. '+sign(r.lead)+' against the Linnet, '+r.stars+' legs won, '+r.broken+' breakdowns. The post pays '+(10+r.stars)+' coin.')
  if(c.mark('road','Drove the twelve roads')){
    c.give('wheelPass')
    c.log('You are on the road list now. Take a post ship to any rally stop from the yard or come back here from one.')
  }
  if(r.lead>=0){
    f.golds++
    c.give('gem',2)
    c.mark('gold','Beat the Linnet round the world')
    c.log('When the yellow boat draws up level you see the old lady standing on the house roof. The crew lifts you up to take tea there. She shows you two marbles bought from a boy at the roadside, each with a whole road curled up in it. They are yours now.')
  }
  if(!r.broken)c.mark('clean','Crossed the continent on the original axles')
  if(r.stars===road.length)c.mark('dozen','Took every timing mark on the road')
  f.trip=null
  c.move('wheelYard')
}
export function mileScene(c){
  const f=c.f,r=f.trip,b=driving(f),p=path(f),i=r.sector
  return p.name+' · '+(i+1)+'/2. '+p.land+'\n\n'+terrain(p.road[i])+' · '+brief(b)+(i?' · camp ahead.':'. Next '+terrain(p.road[1])+'.')+
    '\n'+state(r.s,coach(f))+'\n'+(r.s.x-r.from)+'/'+p.pace+' lengths · carried lead '+sign(r.lead)+'.'
}
export function mile(c,add){
  const f=c.f,r=f.trip
  trackKit(c,add,r,r.s,coach(f))
  controls(add,driving(f),(m,out)=>{
    r.s=out
    c.log(report(out)+'.')
    if(out.wreck){
      r.broken++
      if(r.box==='tower lens'){
        r.box=''
        c.log('You hear it high and clear above the shouting. A ringing of bells. The tower lens has broken.')
      }
    }
    if(++r.sector<2)return
    const delta=out.x-r.from-path(f).pace
    r.lead+=delta
    if(delta>=0)r.stars++
    r.scores.push(delta)
    c.log(c.place(now(f).to).name+' · '+sign(delta)+' on this crossing.')
    r.changed=false
    if(++r.i===road.length)finish(c)
    else c.move('wheelCamp')
  })
  add('retire','Withdraw from the rally',{hint:'End the crossing here and take the post ship home.'},()=>retire(c))
}
export function camp(c,add){
  const f=c.f,r=f.trip
  if(r.water<6&&c.has('sailMug'))add('jugs','Add two water to the tank',{group:'Road service',cost:{sailMug:1},hours:0},()=>{
    r.water=Math.min(6,r.water+2)
    c.log('The cork goes back on the cord for the return run.')
  })
  for(const [j,p] of now(f).routes.entries()){
    const miss=Math.max(0,p.cost-r.water)
    add('way'+j,p.name,{group:'Road to '+c.place(now(f).to).name,hint:terrain(p.road[0])+' → '+terrain(p.road[1])+'. Match '+p.pace+' lengths. '+p.cost+' water.'+(miss?' Buy the shortfall for '+(miss*4)+' lengths.':'')},()=>{
      r.way=j
      r.sector=0
      r.from=r.s.x
      r.lead-=miss*4
      r.water=Math.max(0,r.water-p.cost)
      c.move('wheelMile')
      c.log('A stripe of chalk on the road book. '+p.name+'.')
    })
  }
  local(c,add)
  const pit=(id,label,hint,fn)=>add(id,label,{group:'Road service',hint},fn)
  if(r.water<6)pit('water','Fill the water tank','Lose 5 lengths. Restore 6 water.',()=>{
    r.lead-=5
    r.water=6
    c.log('You take your place in the line at the well.')
  })
  if(r.s.heat&&r.water)pit('cool','Wash down the axle','Spend 1 water to clear all heat.',()=>{
    r.water--
    r.s.heat=0
    c.log('You dip the cloth in water three times before you can touch the hub.')
  })
  if(r.spares&&r.s.wood<coach(f).wood)pit('spare','Fit a spare','Spend one spare. Restore up to 6 timber.',()=>{
    r.spares--
    r.s.wood=Math.min(coach(f).wood,r.s.wood+6)
    c.log('The cold iron pin goes in with a satisfying clack.')
  })
  if(!r.changed)pit('swap','Change the running gear','Once per stop. Choose other wheels for 2 lengths.',()=>{
    r.changed=true
    c.log('The crew slide a wagon jack under the rear beam.')
  })
  if(r.changed===true)for(const k of Object.keys(parts.shoes))if(f.owned.includes(k)&&k!==f.build.shoes)
    add('road'+k,'Use '+parts.shoes[k][0],{group:'Wheels',hint:'Lose 2 lengths. '+parts.shoes[k][1]},()=>{
      f.build.shoes=k
      r.changed='done'
      r.lead-=2
      c.log('The old set goes on the baggage cart. The new rims bite in.')
    })
  pit('retire','Withdraw from the rally','End this crossing now and return to the yard.',()=>retire(c))
}
