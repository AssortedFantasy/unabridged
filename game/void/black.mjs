import {place,port} from './flight.mjs'
import {start,travel,v} from './routes.mjs'

const steps=[
  ['Cinder','oven','Press the blunt end','The round end of the egg sinks a little under your hand. A hollow appears there, exactly the size of your palm.'],
  ['Lilt','trial','Turn the tooth towards home','The brass splinter swivels in its socket, following a star so faint you can only see it by looking a little to the left.'],
  ['Quince','bud','Stroke from west to east','For a moment you feel a tiny heel kicking at the inside of the shell. A skein of fine hairs stands up in the wake of your thumb.'],
  ['Loom','debt','Wait for a knock','You sit down on the ice. Very early on the second morning, with your ear pressed to the shell to keep it warm, you hear a knock.']
]
const resolved=f=>['cinder','lilt','quince','loom'].filter(key=>f[key]).length
const clues=f=>steps.filter(([,key])=>f[key]).length
const badges=f=>[
  f.cinder==='school'?'Senn has brought a whole classroom to witness the birth.':'',
  f.lilt==='solo'?'High above the shell, Pip is blinking encouragement.':f.duet?'A drop of rain runs all the way along a dry rail to sit on your sleeve.':'',
  f.quince==='tend'?'Dob’s shepherds wait on the ridge with a long-handled crook.':'',
  f.loom==='union'?'Three identical figures on the ice are stamping their feet to keep warm.':''
].filter(Boolean)
export function guide(f){
  return steps.map(([name,k,label],i)=>name+' · '+(f[k]||f.sequence>i||f.cradle?label:['beneath the kiln','hear the diver','fit the shoe','read the account'][i])).join('\n')
}
function error(c,i){
  const f=c.f
  f.attempt++
  c.log([
    'You press the egg down like a bellows. Something like a snore comes out. The crater floor smooths itself.',
    'The tooth sticks. It needs a hollow to sit in. Try pressing the round end first.',
    'The hairs lie flat. Something is missing. On the underside of the egg a brass tooth is pointing away from you.',
    'In your sleep you hear a little impatient voice. “I can’t kick until you’ve tickled me.”'
  ][i]+'\n\nThe shell resets. The cook’s slate now shows one more line of the order.')
  f[steps[f.sequence][1]+'Tip']=true
  f.sequence=0
}
const names=['The high road','The port at low tide','The side of the inn']
const memories=[
  'Two children sit by the white road, counting carts. You know this game. You used to play it with a friend, a long time ago. The rule is you count the wheels. In this version of the game they are counting feet. The road lifts itself carefully over a pond.',
  'On the wharf at Lorn, a man squats to repair a hole in the ocean. His assistant holds his sleeves up out of the tar. It is only when she turns that you recognise your hedge knight. Younger. With both hands she reaches up to close the sky over the harbour.',
  'On the side of the Fox and Firkin, under the eaves, there is a little iron ring. Your knight has put a rope through it. They are pulling another inn in alongside. Two signs touch nose to nose. You see a green door open on the far side and your own hand come out, reaching.'
]
const agents=['Shell','Rain','Foot','Hour']
function voices(f){
  const news=[
    {school:'Senn writes that every child is entitled to a first day at school. “Even this one. Especially this one.”',sell:'The man who bought the eggs sends an offer for every tenth road on the new world. A very good offer.',ice:'You receive a block of ice from Cinder. In it a tiny province survives intact, every flag curled tight round its pole.'},
    {solo:'Pip wants a sea of her own in which to raise little moons. She has been practising with pebbles.',carry:'Pip thinks the inn on the other side must have someone in it who sings. She would like to try a round.',merge:'The sea has voted. It would like to take the whole nursery into itself. “Think how few of us need ever be lonely again.”',sell:'In the brass diver’s catalogue you find your own voice for sale. You have never said half those things. Has someone else?'},
    {wake:'Quince would like to walk over and meet her neighbour in person. The request comes with a little muddy footprint.',root:'Tot writes to complain about a second root in her scullery. Under the complaint she has drawn up plans for a bridge.',tend:'Dob offers to take the first watch. “At my age I’m up in the night anyway.”'},
    {union:'The workers at Loom will give you an hour a day as long as anyone still has a birthday.',break:'An envelope of diamond dust, all that remains of the wheel. Nobody is going to get a day older by force again.',own:'You find a lease in your cashbox. With one signature you could own the entire future of a second world.'}
  ]
  return ['cinder','lilt','quince','loom'].map((k,i)=>news[i][f[k]]||'')
}
const choices={
  kin:['Bring the inns alongside','Keep the road between the two worlds. Open a crossing at the inn and share its traffic.','You take the rope. On the other side someone takes the other end. You count aloud to three, both of you, half a beat apart.\n\nAll along the Orr there is a soft bump like a boat coming alongside. A second moon appears in every puddle. Bells ring for a wedding nobody remembers arranging.\n\nWhen the green door under the eaves opens, the first person across is the potboy, carrying a bucket. “Oh, good,” he says. “You’ve got water.”'],
  moor:['Make a harbour of Black','Keep the twin asleep and guard its shores. Set a mooring between Black and the Arch.','You cast a loop over the tallest tooth and pay out seven years of rope. Seven more. Another seven. At last the line draws taut.\n\nThe roads beyond the arch go slack and the houses of Brackenford settle into their foundations. On this side a great blue pool fills the crater. Beneath the surface you can see the roofs of the inn and the pale cobbles of a village green. A small fish swims out of the chimney.'],
  free:['Give the twin both its feet','Let the new world go its own way. Gain a sole that takes long strides from the Hartwood.','You put the little shoe down at the edge of the ice. A leg comes out. Then another. The egg rolls onto its side. The pause before the first step lasts long enough for you to wonder if it has gone to sleep.\n\nYou feel the thud in your breastbone. From far away comes the clatter of every horse in the kingdom shying at once. Another step. And another.\n\nIt sets off in the direction of a very small, very yellow sun. By morning it is out of sight. On the ice it has left a single green overshoe.'],
  roads:['Teach the worlds to choose','With four witnesses, let every road choose where to go. Open the kitchen to all four worlds.','Senn calls the roll. Her pupils run out in every direction. One by one the little roads stand up out of their beds. One by one they answer to their names.\n\nA lane from the back of the inn chooses the ocean. A caravan route takes a little patch of garden under its arm and sets off in search of the forest it remembers. The king’s highway stays exactly where it is and asks for a day off.\n\nAt dawn the first school party from the other world comes through the door. They have brought packed lunches.']
}
function requirement(f,id){
  if(id==='roads')return badges(f).length<4?'Senn’s school, Pip independent or settled at the inn, the shepherds tending Quince and a workers’ union':''
  return resolved(f)<2?'Settle affairs on at least two worlds':''
}
function outcome(c,id){
  const f=c.f
  f.end=id; f.dayzero=c.hour+1
  c.log(choices[id][2])
  if(id==='free'&&!c.has('voidSole'))c.give('voidSole')
  if(id==='kin')c.give('voidKnot')
  if(id==='moor')c.give('voidPearl',2)
  if(id==='roads')c.give('voidKnot')
  c.xp('heart',3)
  c.mark(id,{kin:'Brought two inns alongside',moor:'Moored a world in its sleep',free:'Gave the other world its feet',roads:'Let the roads decide where to go'}[id])
  c.move('voidTooth')
}
const cold = v('go:voidDig jet2 jet2 dateShell dateReed dateTin down apron ice')
const school=v('go:voidDig dig0 dig1 dig2 cool dig0 dig1 dig2 cool dig2 dig2 dateShell dateReed dateTin down apron school fuse')
const lilt=v('shell storm lamp moult wordsh wordva wordio wordim wordsh wordam hearing diver wordur wordim wordel shore')
const herd=v('go:voidStalk drive0 right right down up right right drive1 down up up up right down right drive2 right up right right right right level right shoes sleep tend leaveBud go:voidPith')
const union=v('go:voidUnion book3 go:voidSpoke go:voidRace turn1 turn1 swap1 turn1 turn1 swap0 turn1 turn1 unison go:voidSpoke go:voidUnion union go:voidSpoke')
const finale=v('crater interpret press1 press0 press1 press2 press3 enter pane0 pane1 pane2 hand')
export const common=[start('Cinder'),cold,v('board sight fit-192 land'),travel('Loom'),union,travel('Black'),finale]
export default {
  init:()=>({sequence:0,attempt:0,panes:[]}),
  places:{
    voidTooth:place('Black • The rim of the nest',c=>{
      const f=c.f
      return {
        kin:'From pole to pole runs a rough hemp rope. When there is a dance on one side you can feel the fiddle playing on the other. Little rings on the rope carry the post.',
        moor:'Pale roofs below a clear blue pool. The waves make the chimneys lean to and fro. A line of perfectly ordinary seagulls faces into the wind.',
        free:'The nest is empty. A little heap of broken shell lies in a crumpled white sheet. Without the weight of a world on it the sheet is slowly rising.',
        roads:'A row of pegs stands along the ridge. The young roads leave their coats here when they go to school.'
      }[f.end]||'An arc of ivory teeth, uncountable miles long. You can see through the planet to the stars on the other side. At your feet a floor of black ice shows every print twice. One is always a little way ahead.'
    }),
    voidCrater:place('The last egg','An egg the size of an overturned fishing boat lies in a nest of printed paper. The top sheet is a bill from the Fox and Firkin. You turn it over. So is the next.'),
    voidInside:place('An inch above the world','A glass gallery, curved very slightly underfoot. Behind the glass a second Brackenford hangs upside down. At this distance you can pick out the nails in the roof of the inn. A gauntlet rests on the handrail. In it is a hand of blue light.'),
    voidTwin:place('The other Fox','The beer is green. The fire gives a particular, penetrating kind of cold. From a hook in the beam hangs the red tail of a fox, still wagging. The landlord looks exactly like you after a particularly trying day.'),
    voidPool:place('One fathom over the inn','The village under the water breathes very slowly. As it breathes in you see down all the little streets. As it breathes out they fill with bubbles the colour of tea.')
  },
  items:{
    voidKnot:{name:'A knot in the world',desc:'A knot with no rope through it. Opens a second door under the eaves of the Fox and Firkin.'},
    voidStar:{name:'Small yellow star',desc:'It has learned to keep its distance. You can still feel it tugging at the ends of your hair.'}
  },
  scene(c){
    const f=c.f
    if(c.at==='voidCrater')return 'The cook’s slate · '+f.sequence+'/4\n'+steps.map(([w,k,l],i)=>w+' · '+(f[k]||f[k+'Tip']||f.sequence>i?l:'?')).join('\n')
    if(c.at==='voidInside')return (f.touched?'Worlds answered '+resolved(f)+'/4 · Witnesses '+badges(f).length+'/4. '+badges(f).join(' '):'Pane memories '+f.panes.length+'/3. The hand is waiting.')+'\n\nYou can always leave and come back before deciding.'
    if(c.at==='inn'&&f.end==='kin')return 'There are two front doors to the Fox and Firkin now. The green one opens the other way.'
    if(c.at==='voidTooth'&&!f.end)return 'Clues '+clues(f)+'/4. '+(clues(f)<2?'Read two parts of the recipe to find a safe path down.':'The ice now holds your weight.')+'\n\n'+guide(f)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='voidArch'&&f.end==='roads'){
      for(const w of ['Cinder','Lilt','Quince','Loom'])add('class'+w,'Walk to '+w,{group:'School roads',hint:'The cottage follows you.'},()=>{
        f.orbit=w; f.dest=''; c.move(port(w))
        c.log('You wait for a gap in the procession of small children in red coats. The cottage lifts its skirts and comes trotting along behind you.')
      })
    }
    if(c.at==='voidTooth') {
      if(!f.end)add('crater','Climb into the nest',{disabled:clues(f)<2?'Find two parts of the recipe':''},()=>{
        c.move('voidCrater')
        c.log('With every line you read, the ice turns opaque for a few more yards. The last step is a short jump. For an instant your feet are against the soles of someone else’s boots.')
      })
      if(f.end==='moor'){
        add('dive','Swim down to the village',{},()=>{c.move('voidPool');c.log('You turn over on your back. Above you the underside of the pool is bright as a mirror.')})
        add('mooring','Take the line to the Arch',{hours:2},()=>{f.orbit='Arch';c.move('voidPort');c.log('You clip your cottage to the line and go down it like a bead on an abacus.')})
      }
      if(f.end==='free'&&!f.star)add('tail','Follow the last footprint',{hours:5},()=>{
        f.star=true;c.give('voidStar')
        c.log('A little yellow sun comes bobbing along in the footprints. As you crouch down to see it better it leaps straight into your arms. Somewhere in the distance you hear a great, indulgent laugh.')
      })
    }
    if(c.at==='voidPort'&&f.end==='moor')add('moorBack','Follow the line to Black',{hours:2},()=>{
      f.orbit='Black';c.move('voidTooth');c.log('You pull the little cottage hand over hand across a whole great sweep of the sky.')
    })
    if(c.at==='voidPool'){
      add('float','Go back up',{},()=>{c.move('voidTooth');c.log('Sunlight, very pale after the brightness of the water.')})
      if(!f.fish)add('hook','Catch a chimney fish',{},()=>{
        f.fish=true;c.give('fish',3);c.give('voidEar')
        c.log('You catch three at once. The largest coughs up a little yellow shell. In it you can hear the creak of the ferry on the Orr.')
      })
      add('dreaming','Guide a dream',{hours:6},()=>{
        c.heal(10);c.give('voidPearl')
        c.log('You nudge the nightmare away from the schoolhouse with your elbow. You sit with it in the green until the shaking stops. Just before dawn it grows a pair of wings and a small warm hour rolls out of the cocoon.')
      })
    }
    if(c.at==='voidCrater'){
      add('rim','Climb out of the nest',{},()=>{c.move('voidTooth'); c.log('You climb back up the twin chain of footprints.')})
      add('interpret','Read the bill',{hours:0},()=>{
        c.log('A room, breakfast for two, a place for the horses. A second entry in a hand you recognise. “I have got so far as to make the egg answer me. Follow the recipe from the sun outwards. It seems to like being touched. I suppose nobody has ever thought to do it before.”')
      })
      if(f.sequence<4){
        if(c.has('voidFork'))add('ping','Sound the one-pronged fork',{hours:0},()=>{
          f[steps[f.sequence][1]+'Tip']=true
          c.log('From Cinder a tremor runs along the thin wall of the egg. The next instruction appears on the slate in a fire of very fine cracks.')
        })
        for(const i of [2,0,3,1]) {
          const step=steps[i]
          add('press'+i,step[2],{hours:i===3?24:1,group:'The last egg',hint:i===3?'Wait a full day or spend a pearl.':'A wrong touch resets the sequence and reveals a clue.'},()=>{
            if(f.sequence!==i)return error(c,i)
            f.sequence++; c.log(step[3])
          })
        }
        if(f.sequence===3&&c.has('voidPearl'))add('shortcut','Give the egg an hour pearl',{cost:{voidPearl:1},hours:0},()=>{
          f.sequence=4; c.log('An hour melts away under the ice. A discreet knock, as if someone were calling on a sick friend.')
        })
      } else add('enter','Answer the knock',{},()=>{
        c.move('voidInside')
        if(!f.cradle){f.cradle=true; c.mark('cradle','Entered the nursery under the dark planet'); c.xp('lore',3)}
        c.log('The egg opens just wide enough to let you through. A smell of woodsmoke, rain and something else you have known all your life.')
      })
    }
    if(c.at==='voidInside'){
      add('recede','Withdraw from the gallery',{},()=>{
        c.move('voidTooth');c.log('Your own footprints lead you out. The other set is waiting by the gate.')
      })
      names.forEach((n,i)=>add('pane'+i,n,{group:'The gallery',hours:f.panes.includes(i)?0:1,hint:f.panes.includes(i)?'Remembered':''},()=>{
        if(!f.panes.includes(i))f.panes.push(i)
        c.log(memories[i])
      }))
      if(!f.touched)add('hand','Take the blue hand',{disabled:f.panes.length<3?'Look into all three panes':''},()=>{
        f.touched=true
        c.log('It holds on to you for quite a long time. You feel the ridge where a finger once broke. Your knight’s hand.\n\n“Two in one shell,” says the voice. “When the first one came out, their feet were tangled. We snipped them apart. We thought we’d done a fine job.”\n\nFar below, a little unpaved road reaches up, curls round the toe of your boot and hangs on.\n\n“Seven years ago the other one started trying to get out. All those roads looking for each other. I bought us some time.” The fingers loosen. “I meant to get back here before it ran out.”\n\nIn the palm there is a warm impression of a little brass key.')
      })
      if(f.touched){
        if(c.has('key')&&!f.ghost)add('imprint','Lay the key in the print',{hours:0,hint:'Keep the key.'},()=>{
          f.ghost=true
          c.log('The hand closes round your own. For one last moment the knight is standing beside you, embarrassingly solid, with a loose thread on one shoulder and a bit of porridge in their beard.\n\n“Don’t spend it all on a funeral,” they say.\n\nYou are standing alone holding a very warm key and a purse. It contains nine coins and a button.')
          c.give('coin',9)
        })
        add('letters','Open the post from March',{hours:0},()=>{
          c.log(voices(f).map((msg,i)=>agents[i]+' · '+(msg||'An empty envelope.')).join('\n\n'))
        })
        for(const [id,[label,hint]] of Object.entries(choices))add(id,label,{group:'The second world',hint:'Final. '+hint,disabled:requirement(f,id)},()=>outcome(c,id))
      }
    }
    if(c.at==='inn'&&c.has('voidKnot'))add('other','Try the green door',{},()=>{
      c.move('voidTwin');c.log('The two foxes on the signs are rubbing noses. You duck under them and go in.')
    })
    if(c.at==='voidTwin'){
      add('ours','Go back through the door',{},()=>{c.move('inn');c.log('It is hard to tell which of you has just gone out until you look at the fire.')})
      if(!f.mirror)add('you','Ask yourself about the knight',{},()=>{
        f.mirror=true
        c.log('“Died upstairs. Very quiet. I thought that was a funny way to go. Then I went in to lay them out and half the room was gone.” Your other self taps their temple. “Thought I’d imagined it. Been charging them half price ever since.” They put the refund into your hand.')
        c.give('coin',7)
      })
      add('swapDrink','Trade a loaf for cold fire',{cost:{bread:1},hours:2,hint:'Gain pressure glass.'},()=>{
        c.give('voidGlass')
        c.log('You feed a loaf to the fire. A perfectly clear glass copy comes out, sliced and buttered.')
      })
    }
  },
  tests:[
    {name:'inn alongside',steps:[common,v('imprint letters kin board lift go:fell go:woods go:green go:inn other you swapDrink ours')],check:c=>c.f.mirror&&c.has('key')&&c.done('void:kin')},
    {name:'deep anchorage',steps:[common,v('moor dive hook dreaming float mooring wages moorBack')],check:c=>c.f.fish&&c.at==='voidTooth'},
    {name:'let it walk',steps:[common,v('recede crater rim crater enter free tail board fill')],check:c=>c.has('voidStar')&&c.has('voidSole')&&c.f.fuel===9},
    {name:'the roads vote',steps:[start('Cinder'),school,v('go:voidDig fork go:voidRim board sight fit-192 land'),travel('Lilt'),lilt,travel('Quince'),herd,travel('Loom'),union,travel('Black'),v('crater ping press0 press1 press2 shortcut enter pane2 pane1 pane0 hand letters roads board lift go:voidArch classQuince board lift go:voidArch classLilt board lift go:voidArch classCinder board lift go:voidArch classLoom')],check:c=>c.done('void:roads')&&c.has('voidKnot')&&c.at==='voidSpoke'}
  ]
}
