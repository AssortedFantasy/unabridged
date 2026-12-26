import {port,air,arrows,ports,letters,site,homeNames,wind,above,unique} from './table.mjs'
import {unmoor} from './flight.mjs'

const finds=[
  [3,'a fan of coral','The water grows paler around your hand. A whole fan comes away, perfectly dry.'],
  [7,'the orchard gate','The brass plate on the gate has a line of little dents at the height of a child’s head. Through the bars you can see a line of apple trees. The roots are growing out into the air.'],
  [10,'an apple','You bite into an apple. Air fills your mouth, sweet with the smell of woodsmoke. All around you fish are taking bites out of the fruit.']
]
const flow=[0,1,0,-1,0,1,-1,0]
const depthText=f=>{
  const x=f.north
  return 'Depth '+x.z+'/12 · speed '+x.speed+' · breath '+x.air+'. Current now '+flow[x.turn%8]+', next '+flow[(x.turn+1)%8]+'.\nShelves 3, 7 and 10. Take time to look. At 12 the river opens into the air. Passing 12 is safe.'
}
function rill(c,add){
  const f=c.f,x=f.north
  if(!x){
    add('dive','Step into the river',{hint:'Eight breaths. Touch bottom to learn how to rain. Return on a line at any point.'},()=>{
      f.north={z:0,speed:1,air:8+Number(!!c.state.bag.cragPlumb)+Number(c.trait('sail')>1),turn:0}
      c.log('The man at the buoy ties a string round your finger. “You’ll come out above me. Don’t worry about that. I’ll be where you left me.”')
    })
    if(f.stones?.includes(1)&&f.stones.includes(2)&&!f.graft)add('orchard','Give Imbet the dry apple pips',{hours:2,hint:'Raise a nursery alongside the Rill.'},()=>{
      f.graft=true;c.mark('orchard','Brought a fallen orchard back to the surface');c.give('plateauSeed',4)
      c.log('Imbet pours a thin thread of water from the hanging river into his upturned palm. “I was born in that orchard.” The pips crack. Apple seedlings begin to climb the ripples behind him. “It’s been a long time since I had to prune.”')
    })
    if(f.graft&&f.pick!==f.year)add('pick','Shake down a bag of apples',{hint:'Once per dry spell.'},()=>{
      f.pick=f.year;c.give('bread',2);c.give('plateauSeed',2);c.log('Two apple loaves, hot out of Imbet’s pan. And a pocket full of seeds from the nursery.')
    })
    return
  }
  const q=finds.findIndex(([z])=>z===x.z)
  if(q>=0&&!f.stones?.includes(q))add('diveTake','Reach for '+finds[q][1],{hours:0,hint:q===2?'Restore three breath.':'Study the shelf.'},()=>{
    f.stones??=[];f.stones.push(q);c.log(finds[q][2])
    if(q===0)c.give('plateauBough')
    if(q===2)x.air+=3
    c.xp('lore',2)
  })
  for(const a of [-1,0,1]){
    const v=Math.min(4,Math.max(0,x.speed+flow[x.turn%8]+a)),z=x.z+v
    add(['brake','glide','kick'][a+1],['Spread your coat','Drift','Kick down'][a+1]+' · depth '+z,{group:'One breath',hint:'New speed '+v+'. '+(z>=12?'Reach open air.':x.air===1?'Last breath. Imbet hauls you back.':'')},()=>{
      x.z=z;x.speed=v;x.turn++;x.air--
      if(z>=12){
        f.north=null
        if(!f.rill){f.rill=true;c.mark('river','Fell through the Hanging Rill');c.xp('wild',3)}
        c.log('You strike a thin skin of water and look down on the top of your own head. Then you are standing on Imbet’s shoulders, a whole river running down your trousers. You have learned to spill rain from any flying tree.')
      }else if(!x.air){f.north=null;c.log('A jerk at your finger. Imbet pulls you into the dry air. You keep what you found.')}
      else c.log('You slide down past a school of fish, all standing on their tails. '+x.air+' breath left.')
    })
  }
  add('surface','Pull on the line',{hours:0},()=>{f.north=null;c.log('Imbet lifts you out by a single finger.')})
}

const thought=[
  ['South wind','Close the windows','You climb a house with twenty roofs, closing one shutter for each winter its owner slept through. At the top a little snow remains.'],
  ['A marmot','Open the cage','The animal flies out like a glove with a live hand in it. A young soldier sits up in his bed and looks about for his clothes.'],
  ['The apple cart','Take the reins','Three old women jump down from a cart. You take the reins of a white horse so tall its head has passed into a second dream.'],
  ['The potter','Drown the kiln','The fire roars up into the sky. A whole town of clay figures steps out of the oven, ringing against the tiles.'],
  ['A blind king','Turn out the lights','The king stretches out his hand, touches your face and recognises you. He whispers that he can see the shore.']
]
const sign=n=>['dark','lit','white'][n]
const lines=[[0,1,3],[1,2],[2,3,4],[0,3],[1,4]]
const label=n=>'I II III IV V'.split(' ')[n]
const ring=x=>x.lights.map((v,j)=>label(j)+' '+sign(v)).join(' · ')
function dreamText(f){
  const x=f.suit
  return ring(x)+'\n'+thought[x.head][0]+' · '+thought[x.head][1]+'. Make the patient’s tree '+label(x.head)+' white and leave all others dark. Each pull steps a group dark → lit → white → dark.'
}
// Start a fixed number of pulls from a solution, with no time limit.
function reset(n){
  const x={head:n,lights:[0,0,0,0,0],moves:0}
  x.lights[n]=2
  for(const j of [[0,1],[1,3,3],[0,2,4],[0,0,1,3,4],[1,2,2,3,4,4]][n])for(const t of lines[j])x.lights[t]=(x.lights[t]+2)%3
  return x
}
function palace(c,add){
  const f=c.f,x=f.suit,n=f.messages.length
  if(!x){
    if(n<5)add('sleep','Take the next bed · '+thought[n][0],{hint:'Trace lightning through five silver trees. Patient '+(n+1)+'/5.'},()=>{
      f.suit=reset(n)
      c.log('The people in the beds have been struck by lightning. They lie with the moment of the stroke still bright behind their eyes. You take the nearest vacant bed and close your eyes too.')
    })
    if(n&&f.bolt!==f.year)add('store','Collect the unused lightning',{hint:'One sleeping bolt per patient each dry spell.'},()=>{
      f.bolt=f.year;c.give('plateauBolt',n);c.log('You empty the bright tray into your pocket. '+n+' sleeping bolt'+(n===1?'':'s')+'.')
    })
    return
  }
  const won=x.lights.every((v,j)=>v===(n===j?2:0))
  if(won)add('wake',thought[n][1],{hours:1,hint:'Wake this sleeper.'},()=>{
    f.suit=null;f.messages.push(x.moves);c.xp('lore',2);c.give('plateauBolt');c.log(thought[n][2]+' A silver splinter slips out of the patient’s hair. You take the sleeping bolt.')
    if(n===4){c.mark('palace','Caught the last dream of the lightning dead');f.readWind=true;c.give('gem',2);c.log('At dawn five people walk down the path to the low country. You can see six winds ahead and grow all four kinds of tree. The old king leaves you his eyes, two pieces of fine red garnet.')}
  })
  else lines.forEach((list,j)=>{
    const next=x.lights.map((v,k)=>list.includes(k)?(v+1)%3:v)
    add('string'+j,'Pull '+list.map(label).join(' + '),{group:'Dream chords',hours:0,hint:ring({lights:next})},()=>{
      x.lights=next;x.moves++
      c.log(ring(x))
    })
  })
  add('reset','Begin the dream again',{hours:0},()=>{f.suit=reset(n);c.log('A bright fork behind the eyelids. Everything is as it was.')})
  add('sit','Get out of bed',{hours:0,hint:'Reset this patient’s dream.'},()=>{f.suit=null;c.log('The bed is cool now. Somebody sits down to take your place.')})
}

const parcels=[
  ['a sleeping eel',0,'Imbet slips it back into the current without waking it.'],
  ['a set of small stilts',1,'The young nurses come running out on their new legs.'],
  ['a paper lantern',3,'Two men bring the lantern up between them on a tray. There is a patient who has been afraid of the dark for forty years.']
]
function nets(c,add){
  const f=c.f
  if(!f.freight)for(const [name,to,note] of parcels){
    const price=7+Math.min(3,c.rank('heart'))+(to===0?3:0)
    add('send'+to,ports[to]+' · '+name,{group:'Carry over the Table',hours:0,hint:price+' coin in 5 legs, 3 if late. Carry to the right harbour. Landing cancels. No deposit.'},()=>{
      f.freight={name,to,note,price,left:5}
      c.log('You sign for '+name+'. The catcher puts the ink away, takes off her gloves and shows you the picture her smallest boy has drawn on the wrapper. It is a tree with feet.')
    })
  }
  if(!f.roof)add('roof','Search the kitchen roofs',{hours:2},()=>{
    f.roof=true;c.give('plateauPitch',2);c.give('plateauSeed')
    c.log('Under a grey skin of pitch is a little door. The house goes down a very long way, one kitchen after another, all the doors laid out flat. Somebody has been sliding bowls of grain through here to the fallen orchard. You keep a few of the seeds.')
  })
}

const nestScene=f=>f.chick?'Your heron '+f.chick+' · fledging '+f.bands.length+'/3. '+(f.bird?'The first crosswind of each flight costs one lift.':'Take the bird over the Table. For lessons, find fire, the Wood and a far shore.'):'The woman has to bend at the hips to talk to you. “They watch the old birds very closely. This one has been watching the trees.”'
function ward(c,add){
  const f=c.f
  if(!f.chick)add('chick','Take the youngest bird flying',{input:{label:'Call the heron',initial:'Pickle',limit:22},hours:1,hint:'Carry the bird on any flying tree.'},answer=>{
    f.chick=answer||'Pickle';c.log(f.chick+' falls out of the nest, onto your shoulder. A long solemn eye examines your ear.')
  })
  if(f.chick&&f.bands.length===3&&!f.bird)add('wings','Take off the training bands',{hours:1},()=>{
    f.bird=true;c.give('plateauFeather');c.mark('bird','Fledged a heron in the crown of a tree')
    c.log(f.chick+' goes away without looking back. An hour later, as you pick up your things to go, a small twig sails down and sticks in your hair. You look up. The nest overhead has a very familiar shape. The bird will carry you on the first crosswind of each flight.')
  })
}
export function lessons(c,add){
  const f=c.f,i=f.pos
  if(!f.chick||f.bird)return
  const tasks=[
    ['Find a hot column',!!f.fire[i],'Over a fire','The feet unfold first. Then the long toes feel for a hold on the hot air.'],
    ['Dodge the roots',above(f)===i,'Under the Wood','A single beat of the long grey wings. The thicket of thorns misses by a hair.'],
    ['Look for a landing',i===0||i===8,'Over A or I','The bird stretches its neck into the west and closes one eye to take a bearing.']
  ]
  for(const [[name,go,where,text],j] of tasks.map((a,i)=>[a,i]))if(!f.bands.includes(j))add('lesson'+j,name,{group:f.chick+' · flying lessons',hours:0,disabled:go?'':where},()=>{
    c.log(text);f.bands.push(j);c.xp('wild')
    if(f.bands.length===3)c.log('Take '+f.chick+' back to Heron Ward to cut the bands.')
  })
}
export function portScene(c,d){
  const f=c.f
  return 'Moored off '+site(f.edge)+' · '+f.power+' lift. Wind '+arrows[wind(f)]+'. Wood over '+letters[above(f)]+' → '+letters[above(f,1)]+'.\n'+[
    f.north?depthText(f):'The river smells of fresh apples. In the coldest part of it you can see the shape of a gate.',
    nestScene(f),
    f.freight?'Carrying '+f.freight.name+' for '+ports[f.freight.to]+'. '+f.freight.left+' legs.':'Serve all three harbours for an extra lift when you unmoor. Served '+f.dispatch.length+'/3.',
    f.suit?dreamText(f):f.messages.length+' of five beds stand empty.'
  ][d]
}
export function portActions(c,add,d){
  const f=c.f
  ;[rill,ward,nets,palace][d](c,add)
  if(!f.north&&!f.suit)unmoor(c,add,d)
}
