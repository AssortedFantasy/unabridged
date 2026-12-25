import {awake,learn} from './common.mjs'
import {openFight} from './exchange.mjs'

// A sight is a local observation, not a permanent global scene. Seeing the
// hidden weight is optional and can be switched off from any public place.
export const weightDefaults=()=>({
  seeing:false,traces:[],tattoo:'',listen:[],part:0,load:[],host:-1,asked:[],answer:'',burden:0,usedBed:0,freed:[],rain:0
})
export const weightItems={
  mkShell:{name:'Shell of the empty hill',desc:'Turns warm near a threshold. From the Glass Marches or the Pale Reach, step back to the House of Weight.'},
  mkStone:{name:'A stone that knows your name',desc:'Stand it on the old inn table once a day for supper and a story.'},
  mkSeed:{name:'Seed of a room',desc:'Looks like a chestnut. Plant it at Brackenford Green, the last place anyone will think to look for it.'}
}
export const chamber={
  mkHeart:{name:'The fifth chamber',desc:'A little room of raw stone, with four scrape marks on the floor where somebody has moved a bed. You can hear the water of the nine pools working on all sides.',links:[]}
}
export const finalOpponents={
  founder:{name:'Bast, the first weight',floor:['iron','glass','edge'],guard:17,will:18,limit:9,bonus:1,sequence:'AESWPLSE',lane:'follow',
    intro:'There is a person under every bed in the monastery. Some of them have been put there by somebody else. This one gets up because you ask.',
    challenge:'If you had a body to put between the water and the children, would you use it?',
    yield:'He starts to answer, thinks better of it and asks you to help him on with his shoes.',fall:'He comes down on both knees. Behind him, on hands and knees too, are the shadows of hundreds of people. You help them up.'},
  self:{name:'The novice at the gate',floor:['grass','stone','steam'],guard:14,will:14,limit:10,sequence:'SPELALWP',lane:[1,0,2,0,1,2,0,1],
    intro:'She has changed out of the old patched robe. In her clean jacket you see the shape of the big muscles in her arms. The broom hangs across her shoulders.',
    challenge:'Suppose you’re right. How are you going to bear the pleasure of being right?',
    yield:'She reaches over to untie the cord around your waist. This time she gives it back to you in two pieces.',fall:'The broom snaps down the middle. She breaks it again over her knee and hands you one of the short sticks. “Here, for planting.”'}
}

const hidden={
  inn:['A little brass key is the heaviest thing in this room. The shallow dents in the old table follow the shape of its teeth.',
    'You put the key on its side and watch the dents relax. Someone in an upstairs room takes a great shaking breath and rolls over against the wall.','wood'],
  woods:['The trees are leaning to one side to give something wider than a carriage room to pass.',
    'The thing goes by at last. You can tell where the feet would be by the sudden bloom of anemones on either side of you. One stalk leans on your boot.','herb'],
  mine:['The lightest part of the hill is a vein of almost pure iron. In every blade it has yet to make, the edge is turned aside.',
    'You prise out a splinter of the ore. The blow of the knife makes a sound like two very young men laughing together.','iron'],
  ruin:['A spot on the stair has worn away from underneath, as if all the defenders had been trying to climb it from the wrong side.',
    'You run a finger along the hollow. One little set of steps is from a cat that came in with the soldiers. A length of line is still caught round a nail.','rope'],
  fen:['A line of muddy footprints goes straight across the top of the water. Between them, tiny prints of webbed hands.',
    'There are hundreds of little creatures under the water, supporting the weight of a woman who went by some hours ago. You reach under and ease them down to the ground.','fish'],
  sun:['There is a great shell of darkness over the city, curving to fit the birds. From here you can see where each bird is missing a feather.',
    'You let the weight of the sky rest in the crook of your arm. It has the distinct, rather intimate heat of a living thing. A feather turns to salt on your palm.','salt'],
  ink:['Here and there the weight of an old footprint breaks through the hard sand. Below is the hollow of another world.',
    'You lay your cheek to an opening. From below come a mother’s anxious questions about the weather. “Fine,” you tell her, and after a minute the questions stop.','ink'],
  brass:['People go down into the foundries empty-handed. They come out bent under the weight of the one sentence they wish they had said to the foreman.',
    'One worker stops in the middle of the street and says it. The release of so much weight in one place shakes a row of little metal buttons off his coat.','ore'],
  sky:['Between two stairs you see a missing step. It has been laid aside as carefully as a fine pair of shoes.',
    'You sit on the step. There is room for one other person. A small bright bird keeps you company until the light goes. Where it sat, a bead of glass.','gem']
}
export function sightScene(c){
  const f=c.f
  if(f.seeing&&!f.game&&hidden[c.at]&&!f.traces.includes(c.at))return hidden[c.at][0]
}
function sightings(c,add){
  const f=c.f
  if(f.eyes.includes('dark')&&(!f.seeing?c.at==='mkHall':c.at==='mkHall'||hidden[c.at]))add('see',f.seeing?'Close the inner eye':'Look for the weight of names',{group:'Second sight',hours:0,hint:'See traces on the old roads. Find three for a verse, six for a passage home.'},()=>{
    f.seeing=!f.seeing
    c.log(f.seeing?'You put two fingertips lightly against your eyelids. Far off, windows light up.\n\n'+Object.keys(hidden).filter(k=>!f.traces.includes(k)).map(k=>c.place(k).name).join(', '):'The world takes on its old colours. You feel you could sleep for a week.')
  })
  if(sightScene(c))add('touch','Touch the hidden weight',{group:'Second sight',hint:'A trace of another life. '+f.traces.length+' of nine.'},()=>{
    const [,line,k]=hidden[c.at]
    f.traces.push(c.at);c.log(line);c.give(k);c.xp('lore')
    if(f.traces.length===3)learn(c,'salt')
    if(f.traces.length===6){
      c.give('mkShell')
      c.log('A little shell slips into the fold of your hand. Hold it in the Glass Marches or the Pale Reach to find your way home.')
    }
    if(f.traces.length===9)awake(c,'wide','Measured the weight of nine strangers','The nine impressions become a single track, the left and right feet belonging to people who will never meet. There is room for you to walk between them.')
  })
  if(c.has('mkShell')&&['glass','frost'].includes(c.at))add('return','Turn the shell towards home',{group:'Second sight'},()=>{
    c.move('mkHall');c.log('The room at the heart of the shell becomes a room in the House of Weight. The novice is just finishing the last of the tea.')
  })
  if(f.kept.length===3&&c.at==='green'&&f.bed!==c.day)add('door','Try the door with no handle',{group:'Three vows',hours:2,hint:'A bed and a warm loaf once a day.'},()=>{
    f.bed=c.day;c.give('bread');c.heal(c.maxHp)
    c.log('The door opens as soon as you turn your back. A slice of bread is warming on a fork in front of the fire. You put in a little sleep in a bed much too big for the room.')
  })
  if(c.has('mkBasin')&&c.at==='fen'&&f.fountain!==c.day)add('feet','Wash your feet in the tide basin',{group:'House of Weight',hint:'Recover 8 health once a day.'},()=>{
    f.fountain=c.day;c.heal(8);c.log('Water runs between your toes. In the bowl a tiny moon is rolling along the arch of your foot.')
  })
  if(c.has('mkCircle')&&c.at==='still'&&!f.dead)add('dead','Ask through the perforated mirror',{group:'House of Weight',hint:'Take testimony for the witness trees.'},()=>{
    f.dead=true;learn(c,'salt');c.log('“Yes,” says a voice before you have opened your mouth. “I saw the child turn her head. The hill had already begun to think about moving.” The words are written backwards on the inside of your eyelids.')
  })
}
const claims=[
  ['Mallow','“My brother died in that coffin. There’s a part of me that likes the idea. I can be the man who would have taken his place.” He presses the heels of his hands into his eyes. “Tell me about the cloak.”',
    'You tell him about the voice in the pocket. He takes the yoke and puts it across both your shoulders. The weight is very small. “Becky,” he says. “Nobody in the world but him ever called her that.”',
    'You tell him you could not reach the furnace. For a long time he looks into your empty hands. “Better to be told the exact size of what you do not know.”'],
  ['Hett','“My sister made the first wheel for the baths. Turned it with the sole of one foot, same as me. Between the two of us we could have kept any flood out. We had been in a quarrel for seven years.”',
    'Hett empties the bowl into the nearest pool. One of the white shadows on the bottom rises up and for a little while the sisters are facing each other.',
    'Hett takes the long road up to the snow. In the evening a child arrives carrying her shoes and a note. “Send my other coat. We are talking it over.”'],
  ['Flint','“A child turns her head. There’s an accident. A child thinks these two things are connected. You would be surprised how long a child can think a thing.”',
    'She puts the oath leaf against the thin skin behind her ear. The little girl in the leaf draws a picture of a door. Flint draws in the handle.',
    'You show her where the hill signed for itself. She takes the charcoal in her fist for once and very carefully puts a full stop at the end.']
]
const lessonChoice=(f,i)=>i===0?f.dig.includes(7):i===1?f.roads[1]==='river':f.roads[2]==='named'
const pieces=[
  ['The flood',3,'A wall of hot water on its way to the village.'],
  ['The silence',2,'All that passed between the two sisters without a word being spoken.'],
  ['The verdict',2,'A child’s belief that she brought the hill down.'],
  ['The name',1,'Bast. The name of a boy who died before any of your teachers were born.']
]
const hosts=['Your shoulders','The order','The hill','Your pupils']
const power=f=>[
  3+Number(f.kept.length===3)+Number(f.won.skin!==undefined),
  3+Number(f.roads[0]==='turn'),
  3+Number(f.roads[2]==='hill'),
  f.task===4?3:0
]
function carried(f,i){return f.load.reduce((n,h,k)=>n+(h===i?pieces[k][1]:0),0)}
function manifest(f){
  return hosts.map((p,i)=>p+' '+carried(f,i)+'/'+power(f)[i]+(i===3&&!power(f)[3]?' • Raise the ferry to invite them.':'')).join('\n')
}
const memory=f=>f.load.map((v,i)=>pieces[i][0]+' → '+hosts[v]).join(' / ')
const echo=f=>f.load[0]===0?'You wake up knowing how deep the river is at every point between here and the sea.':f.load[0]===1?'Before dawn every member of the order goes out with a bucket. An hour after sunrise the meadow floods.':f.load[0]===2?'Somewhere inside the hill a river has found room to turn around.':'Three children put their weight on an oar. The dry ferry stirs in its sleep.'
export function heartScene(f){
  if(!f.part)return 'The novice kneels at the foot of the bed and eases a corner of the rock back like a sheet. “Wait here. I’ll ask the others to come down.”'
  if(f.part===1)return 'In the bed, on a pillow the colour of wet grass, a man is lying on his side facing the wall. Nobody wants to be the first to wake him. Listen to the three who were there.\n\nHeard • '+(f.listen.map(i=>claims[i][0]).join(', ')||'none')
  if(f.part===2){
    const k=f.load.length
    return 'The bed has four corners. Every morning, for a hundred years, another person went under it to hold the house up. There was room to share it all along. Nothing can be thrown away. The bearers will have to live with what you give them.\n\n'+manifest(f)+'\n\n'+(memory(f)||'No weight assigned.')+'\n\n'+(k===4?'Ready to lift. Who will live under the house now?':pieces[k][0]+' • '+pieces[k][1]+' weight. '+pieces[k][2])
  }
  if(f.part===3)return 'Bast is sitting up. He is smaller than any of the shadows he casts. The novice has a hand on his shoulder.\n\n'+memory(f)+'\n\n'+(f.won.founder?'He has said his piece. The novice would like the last word.':'Answer the founder. Bearing the flood adds force to strikes. Giving it to the pupils amplifies your questions.')
  if(f.part===4)return 'There is a wear mark in the floor the shape of a single small bed. The man who was in it would like to know what to do now.\n\n'+memory(f)
  return echo(f)+'\n\n'+memory(f)+'\n\n'+(f.freed.length===4?'Each burden has found a resting place. The door stands open.':'Follow the burdens out into the world. '+errands(f).join(', ')+'.')
}
function hearing(c,add){
  const f=c.f
  if(!f.part)add('knock','Knock on the underside of the bed',{group:'Bedside'},()=>{
    f.part=1;c.log('From beneath it the same number of knocks comes back. A little slower. You hear three pairs of feet coming down the stair.')
  })
  else {
    claims.forEach(([person,start,a,b],i)=>{
      if(f.listen.includes(i))return
      add('hear'+i,'Listen to '+person,{group:'Bedside'},()=>{
        f.listen.push(i);c.log(start+'\n\n'+(lessonChoice(f,i)?a:b))
        if(f.listen.length===3){
          f.part=2
          c.log('The man in the bed rolls over. It is the man in the green cloak. For a moment. Then it is a little girl. Then Hett. Then, without any change in the features, you see yourself.')
        }
      })
    })
  }
}
function arrange(c,add){
  const f=c.f,k=f.load.length
  if(k<4)hosts.forEach((name,i)=>{
    add('put'+i,'Give to '+name.toLowerCase(),{hours:0,group:pieces[k][0],disabled:carried(f,i)+pieces[k][1]>power(f)[i]?'No room.':'',hint:pieces[k][1]+' weight. Undo before lifting.'},()=>{
      f.load.push(i)
      c.log(['Something very heavy comes to rest in the back of your mouth.','The abbot takes a step back. The row behind him closes up.','A crack appears in the wall and knits itself up again straight away.','Someone outside starts counting to three. Three other voices come in at two.'][i])
    })
  })
  if(k)add('unload','Recall the last weight',{hours:0,group:'At the bedside'},()=>{
    f.load.pop();c.log('The corner of the bed sinks a little.')
  })
  if(k===4)add('liftbed','Lift the bed together',{hours:2,hint:'Commit the four burdens. Their bearers affect the contest and the journeys afterwards.'},()=>{
    f.part=3;f.burden=carried(f,0)
    c.log('You lift. There is no effort in it at all. Afterwards half the people in the room sit down on the floor, laughing and crying at once.\n\n'+echo(f))
  })
}
const stopping=[
  ['quay','the flood','Sit on the edge of the ferry','Into a bend of the Orr below the ferry you pour a hundred years of boiling water, cup by careful cup. A spider rows away from the steam on the flat of its feet.'],
  ['frost','the silence','Say the thing instead','“I missed you.” A perfectly ordinary sentence. You watch your breath in the cold air for a while and say it again.'],
  ['glass','the verdict','Turn your head','Nothing happens. You turn it the other way. At the edge of your vision a tiny bird goes on pecking unconcernedly at a white speck on the ground.'],
  ['inn','the name','Ask for a room for Bast','The innkeeper crosses out the name of the knight and writes Bast below it. “How long will he be staying?” she asks. You tell her to give him time.']
]
const errands=f=>stopping.map((a,i)=>f.freed.includes(i)?'':a[1]+' at '+['Orr Ferry','the Pale Reach','the Glass Marches','the Fox and Firkin'][i]).filter(Boolean)
function last(c,add){
  const f=c.f
  if(!f.won.founder)add('bast','Answer the first weight',{hours:1},()=>openFight(c,'founder',finalOpponents.founder,f.load[0]===0?'staff':f.load[0]===3?'tongue':''))
  else if(!f.won.self){
    add('novice','Face the novice',{hours:1},()=>openFight(c,'self',finalOpponents.self))
    if(f.kept.length===3&&f.won.founder==='mind')add('loose','Untie all three knots for her',{hours:1,hint:'Give up your present vow to answer without a fight.'},()=>{
      f.part=4;f.vow='none';c.log('She takes the length of cord and holds an end out to you. “There are two of us,” she says. “I was wondering when you would notice.”')
    })
  }
}
const end=[
  ['bed','Ask him to stay as a guest','The guest gets up early on the first morning and makes the bed. On the second morning he puts a little vase of flowers beside it. On the third he sleeps until lunch.','Retired the first weight'],
  ['walk','Go out together into the country','He puts a nail in his pocket to remind him of the shape of his bed. You spend the first evening on the road sitting with your backs against a tree, listening to the heavy summer rain beating on the leaves.','Walked the founder out of the hill']
]
function conclude(c,add){
  const f=c.f
  end.forEach(([key,label,line,title])=>add(key,label,{hours:4,hint:key==='bed'?'He will receive visitors at the House.':'He will turn up at the inn.'},()=>{
    f.part=5;f.answer=key;c.mark(key,title);c.give('mkStone')
    c.log(line+'\n\nThe four burdens are out in the country now. Help their bearers put them down. '+errands(f).join(', ')+'.')
    c.xp('heart',3)
    if(key==='walk')c.move('red')
  }))
}
function release(c,add){
  const f=c.f
  stopping.forEach(([at,k,label,line],i)=>{
    if(c.at!==at||f.freed.includes(i))return
    const carrier=f.load[i]
    add('free'+i,label,{group:'House of Weight',hint:'Put down '+k+'. '+hosts[carrier]+'.',hours:2},()=>{
      f.freed.push(i);c.log(line+'\n\n'+[
        'You feel your ribs lift, one by one, like the keys of a very small organ.',
        'The people from the House stand up together. They put their arms round one another and go home.',
        'That night, in a place where no one is watching, a great stone comes to rest on its side.',
        'Your students miss the moment entirely. They are too busy trying to make a raft out of their shoes.'
      ][carrier])
      if(carrier===0){f.burden-=pieces[i][1];c.heal(c.maxHp)}
      else if(carrier===1)c.give('herb',2)
      else if(carrier===2)c.give('ore',3)
      else c.give('ink',2)
      if(f.freed.length===4){
        awake(c,'light','Put down the last weight','There it is again. The track you make walking. For the first time in a long while the prints are only as deep as you are heavy. The novice has left a chestnut in the pocket of your coat. It would like a place on Brackenford Green.')
        c.give('mkSeed')
      }
    })
  })
  if(c.at==='green'&&c.has('mkSeed'))add('plant','Plant the seed of a room',{group:'House of Weight',cost:{mkSeed:1},hours:3,hint:'Open a passage between the Green and the monastery.'},()=>{
    f.eyes.push('planted');c.mark('room','Planted a House of Weight in Brackenford')
    c.log('The first thing to come up is the little handle of a door. Behind the door a woman is sweeping a patch of bare earth with the wrong end of a broom. She has grey hair now. She gives you the broom.')
  })
  if(c.done('monk:room')&&['green','mkHall'].includes(c.at)){
    const k=c.at==='green'?'mkHall':'green'
    add('room','Open the door to '+c.place(k).name,{group:'House of Weight'},()=>{
      c.move(k);c.log('The hinge creaks a little. You are through.')
    })
  }
  if(c.at==='inn'&&c.has('mkStone')&&f.usedBed!==c.day)add('supper','Stand the stone on the table',{group:'House of Weight',hint:'One supper per day. Full health and a loaf.',hours:2},()=>{
    f.usedBed=c.day;c.heal(c.maxHp);c.give('bread')
    c.log(f.answer==='walk'?'Bast tells a story about a house so small the people in it have to take turns being angry. The knight’s chair at the end of the table rocks a little with the laughter.':'A letter from Bast on the underside of your plate. He has begun to keep bees. The rest of the letter is concerned with the price of a fine wire mesh, and the wax is still warm.')
  })
  if(c.at==='mkHall'&&f.answer==='bed'&&f.rain!==c.day)add('honey','Help Bast with the bees',{group:'House of Weight',hours:2,hint:'Earn three coin and a jar of oil for your trouble.'},()=>{
    f.rain=c.day;c.give('oil');c.give('coin',3);c.log('He asks you to hold the cloth. Together, with very great care, you move the whole loud city two feet to the left.')
  })
}
export function heartNote(f){
  if(f.part===5&&f.freed.length===4)return f.eyes.includes('planted')?'':'Plant the seed on Brackenford Green.'
  if(f.part===5)return f.freed.length<4?'Take the burdens to '+errands(f).join(', ')+'.':'Take the four burdens out into the country.'
  return f.eyes.includes('fifth')?'Enter the fifth chamber from the House of Weight.':''
}
export function weight(c,add){
  const f=c.f
  sightings(c,add)
  if(c.at==='mkHall'&&f.eyes.includes('fifth'))add('fifth','Enter the fifth chamber',{hours:0,group:'The night of the accident'},()=>{
    c.move('mkHeart');c.log('A lift of the corner of a rug. The room has been there all the time.')
  })
  if(c.at==='mkHeart'){
    add('up','Back to the sitting hall',{hours:0,group:'The night of the accident'},()=>{
      c.move('mkHall');c.log('You straighten the rug where your feet have turned it up.')
    })
    if(f.part<=1)hearing(c,add)
    if(f.part===2)arrange(c,add)
    if(f.part===3)last(c,add)
    if(f.part===4)conclude(c,add)
  }
  if(f.part===5)release(c,add)
}


