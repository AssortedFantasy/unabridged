import {begin,learn,awake} from './common.mjs'
import {openFight} from './exchange.mjs'

export const roadPlaces={
  mkPit:{name:'The coal ropeway',links:['red','fell'],desc:'Little iron buckets climb from a smoking hole in the ground to the back of the ridge. A whole village in mourning clothes sits in the empty buckets and stares down into the hole.'},
  mkHorn:{name:'The long horn',links:['frost'],desc:'Glacial water under pressure travels down an immense curling pipe. Put an ear to the painted lip and you can hear the Kettle Country children on the other side of the watershed shouting into the water.'},
  mkStand:{name:'The witness trees',links:['glass'],desc:'Halfway up the first glass oak is a platform with one leg much shorter than the others. One good gust of wind could tip a man out of that seat into the sky.'}
}
export const roadDefaults=()=>({
  told:[false,false,false],roads:['','',''],dig:[],heat:0,valves:[],seenGlass:[],caseLine:[],staying:'',heir:'',fountain:0,dead:false,bed:0
})
export const roadItems={
  mkCoal:{name:'Coal with a pulse',desc:'It beats once for every living thing under the hill. Take it back to the sitting hall.'},
  mkSpring:{name:'An uphill current',desc:'As long as it is in the jar, the little stream runs the wrong way.'},
  mkLeaf:{name:'Oath leaf',desc:'Hold it to a bright light. The shadow alone has veins.'}
}
export const witnesses={
  rope:{name:'Little Beck, the last bucket man',guard:11,will:9,limit:8,sequence:'LSPWEA',lane:[1,0,2,2,1,0],floor:['iron','stone','grass'],
    intro:'The bucket man places a hand on the brake. Behind him a dark seam is opening in the wall of the pit. It is just the width of a man’s shoulders.',
    challenge:'Three people could come up for the weight of one little mountain. You tell me which three.',
    yield:'He turns the brake handle backwards and slips a wiry arm into the gap. The knuckles come back red with dust.',fall:'He falls against the brake with all his weight. The rope comes taut. You hear the mountain take a step.'},
  sluice:{name:'Brother Snow',guard:12,will:11,limit:8,sequence:'ASELPW',lane:'follow',floor:['grass','steam','glass'],
    intro:'A man made of ice has been helping at the control wheel. For a moment you can see down his throat to the little turning blue stones of his stomach.',
    challenge:'The warm want an end to winter. Where shall we live in that world?',
    yield:'You describe the dark of the river bed. Very gently he puts his ear to the pipe.',fall:'Your palm goes through his chest. The hole is very clean and he can hear the wind playing through it. He asks you to make another.'},
  judge:{name:'The child who tried the hill',guard:14,will:12,limit:9,sequence:'AEPWSL',lane:[1,0,2,1,0,2],floor:['glass','mud','steam'],
    intro:'The child comes down from the ceiling a handspan at a time. She is carrying a little stone tied up in a handkerchief. It looks quite heavy.',
    challenge:'If a thing cannot remember what was done to it, can it bring an action?',
    yield:'She goes up on tiptoe to hear your last word. “I shall have to get the hill a lawyer,” she says.',fall:'The stone comes loose. For the first time in a long while the child can straighten her back.'}
}
const secrets=[
  ['Ask Mallow about the copper coffin','“It was intended for me. When the hill broke I went up the coal road to lie in it. All the old ones were there, sharpening their knives to cut my name out of the book. My brother had got there first.”\n\nHe drags his thumb down the grain of the stair. “He stayed underneath for forty years. And the other morning there he was, waiting for his tea.”','Find the old coal ropeway in Kettle Country.'],
  ['Ask Hett about the fifth chamber','“The bath water all comes from the big horn up in the Pale Reach. We must keep a cold place in the middle for a little fellow who sits between the pools.” She takes her shoes off, one after the other. “Once in a dry summer I let the last of it out. He went down on his hands and knees and drank from a hoofprint.”\n\nThere is a mark on the sole of each foot where the ice has touched it.','Follow the water to the long horn in the Pale Reach.'],
  ['Ask Flint about the prisoner','She motions to you to turn the rubbing over. A child has drawn a picture on the back of a man holding up a house. “It’s my own work. The last thing I saw with these eyes before I lost them to the glass.”\n\nIn the place where her shadow should lie there is a small patch of green. “Find the witness trees. If you go up, have somebody hold the ladder.”','Climb the witness trees in the Glass Marches.']
]
export function secret(c,add,i){
  const f=c.f
  if(f.depth[i]!==3||f.told[i])return
  const [label,text,hint]=secrets[i]
  add('tell'+i,label,{group:'The night of the accident',hint},()=>{
    f.told[i]=true;c.log(text+'\n\n'+hint)
  })
}
const places=['mkPit','mkHorn','mkStand']
const relics=['mkCoal','mkSpring','mkLeaf']
function settle(c,i,k,line) {
  const f=c.f
  f.roads[i]=k
  c.give(relics[i]);c.xp(['wild','craft','lore'][i],3)
  c.mark(['coal','snow','leaf'][i],['Came back up the coal road','Found the source of the nine pools','Gave testimony among the glass leaves'][i])
  c.log(line+'\n\nYou keep '+c.item(relics[i]).name.toLowerCase()+'.')
  if(f.roads.every(Boolean))awake(c,'fifth','Found the fifth room','Three objects on the floor. Each casts its own shadow. A fourth shadow, your own. Between them a fifth shape, large enough for a person to lie down in. The novice at the House of Weight will know how to get in.')
}
export function roadNotes(f){
  return f.told.flatMap((v,i)=>v&&!f.roads[i]?[secrets[i][2]]:[])
}

// A descent is played on a graph. Heat is paid on entry, then springs cool
// the team. A shored room stays shored on future visits. Everyone must get
// all the way back to the cage, and a prisoner can walk only on solid rock.
const pit=[
  ['Cage',0,0,'12','Fresh air for the first two breaths. Then you can smell the seam.'],
  ['Blue shaft',1,1,'034','The walls give off a light too faint to walk by. When someone speaks the light goes out.'],
  ['Coal throat',2,0,'045','The pit ponies are still here. They have made a circle facing outwards, ears turned towards the heat.'],
  ['Cradle',2,1,'16','The wicker chair is still swinging. In it, a little girl with a soot-black thumb. “I lost the others.”','Jo'],
  ['Spring',0,0,'1256','Water rises from the ground in a miniature forest of spouts. You turn with your eyes shut, cooling every inch.'],
  ['Gallows',3,1,'247','Three men are asleep behind a timber. The one in the middle wakes and takes a deep breath, as if to sing. They are a travelling choir.','Choir'],
  ['Fan',2,0,'347','Turning very slowly, the blades expose what looks like a small foot. The owner wriggles free and peers into your face. “Sorry. I’ve had a trying afternoon.”','Old Rill'],
  ['Furnace',3,2,'56','An old green cloak hanging on a peg. In one pocket a little bowl, still warm from the tea.','Cloak']
]
const miners=g=>g.saved.filter(i=>i!==7)
function pitScene(g){
  return pit[g.node][0]+' • Heat '+g.heat+'/7 • Props '+g.props+' • '+g.time+' moves left\nWith you • '+(g.saved.map(i=>pit[i][5]).join(', ')||'nobody yet')+'\n\nBring two groups back to Cage. A third and the cloak are optional. Shore each unsafe room once, on entry. Spring clears all heat. At over 7 heat or when time runs out the safety rope pulls everyone back for a new attempt.\n\n'+pit.map(([name,h,p,links],i)=>name+(i===4?' (cool)':h?' (+'+h+' heat'+(p&&!g.safe.includes(i)?', '+p+' props':'')+')':'')+' → '+[...links].map(k=>pit[k][0]).join(', ')).join('\n')
}
function dig(c,add,g) {
  const f=c.f
  for(const e of pit[g.node][3]){
    const i=Number(e),[name,h,p,,line,person]=pit[i],due=g.safe.includes(i)?0:p
    add('dig'+i,name,{group:'Coal ropeway',hours:0,hint:(i===4?'Cool to zero.':'Heat +'+h+'.')+(person&&!g.saved.includes(i)?' Find '+person+'.':'')+(g.heat+h>7?' Too hot.':''),disabled:due>g.props?'Need '+due+' props.':''},()=>{
      g.props-=due;g.safe.push(i);g.heat=i===4?0:g.heat+h;g.node=i;g.time--
      c.log(line)
      if(person&&!g.saved.includes(i))g.saved.push(i)
      if(g.heat>7||g.time===0&&(i!==0||miners(g).length<2)){
        return failDig(c)
      }
      if(i===0&&miners(g).length>=2&&!g.time)closeDig(c,g)
    })
  }
  if(g.node===0&&miners(g).length>=2)add('lift','Pull for daylight',{hours:0,group:'Coal ropeway',hint:'End the rescue with whoever is here.'},()=>closeDig(c,g))
}
function failDig(c){c.f.game=null;c.log('One tug from far above and a net takes you all the way up to the fresh air. The cage has not moved. The crew lower you back to the start. You may try the descent again.')}
function closeDig(c,g) {
  const f=c.f
  f.dig=g.saved;f.game=null
  c.log('You haul on the rope. The last ten feet, people lean out of the buckets to pull you all in by your collars.')
  if(miners(g).length===3){
    c.mark('song','Lifted every voice in the coal pit')
    c.give('gem')
    c.log('When the choir reaches the top of the rise they begin to sing. Old Rill takes the bass and Jo sings the high part. Something bright comes up with the sound.')
  }
  if(f.dig.includes(7))c.log('The green cloak is speaking in your ear. “Tell Mallow I was already out by the time they put the hill back.”')
}
function rope(c,add) {
  const f=c.f
  if(!f.dig.length){
    const bonus=Number(c.has('mkPole'))+Number(c.done('fire:smith')||c.rank('craft')>=4)
    for(const [k,label,n,cost] of [['cage','Go down in the cage',0,{}],['wood','Cut two extra props',2,{wood:1}]]){
      add(k,label,{hours:2,group:'Coal ropeway',cost,hint:2+bonus+n+' props. Rescue two or more groups and return within 13 moves.'},()=>{
        begin(c,'dig',{node:0,heat:0,props:2+bonus+n,safe:[],saved:[],time:13})
        c.log('The bucket man touches a finger to his forehead and lets the brake off. “Watch for the spring. You’ll have the place down on your head if you can’t stand the heat.”')
      })
    }
    return
  }
  if(!f.won.rope){
    add('beck','Wrestle Beck for the brake',{group:'Last bucket',hint:'Win control of the line. The choir helps with your argument.'},()=>openFight(c,'rope',witnesses.rope,f.dig.includes(5)?'tongue':''))
    if(f.dig.includes(7))add('cloak','Let Beck hear the green cloak',{group:'Last bucket',hint:'Resolve without a match.'},()=>{
      f.won.rope='voice';c.log('The voice says “Becky?” and the man’s face breaks open like a window.')
    })
    return
  }
  add('lighten','Let the old hill go',{group:'Last bucket',hint:'Close the seam. The miners can find work at your school.'},()=>{
    settle(c,0,'shut','You turn the handle all the way round. In the depths there is a great soft thump, the sound of a horse dropping to its knees. From the furnace hatch comes a piece of living coal.\n\nOn the long walk down to the village you find yourself in a line of people with nowhere to go in the morning.')
  })
  add('pay','Take a shift at the brake',{group:'Last bucket',hint:'Keep the mine open and earn a share of the coal.'},()=>{
    settle(c,0,'turn','You help write out a rota on the side of the bucket house. Twenty minutes each, all the families in turn. The hill shifts on the rope when it sees your name. For a moment you are holding a whole mountain in one hand.')
  })
}

// Finite thaw. Three villages at different elevations share one seasonal
// supply. An oncoming surge is public. A freeze can be held over one round.
const weather=[4,2,6,1,5,3]
const needs=[7,7,6]
const branches=['Orchard','Mill','Cold room']
function waterScene(g) {
  return 'Day '+(g.day+1)+'/6 • Melt remaining '+weather.slice(g.day).join(' / ')+' • Ice bank '+g.ice+' • Bypass '+g.by+'\n'+branches.map((p,i)=>p+' '+g.got[i]+'/'+needs[i]).join(' • ')+'\n\nFill two channels to survive the thaw. Save all three if you can. Split the day’s water between a primary and a neighbour. The primary gets the odd unit. The bypass sends everything down one channel. Bank a whole day as ice to add to the next flow. Full channels spill excess.'
}
function pour(c,add,g) {
  const f=c.f,n=weather[g.day]+g.ice
  function finishDay(next){
    g.day++
    if(g.day<6)return
    f.game=null
    if(next.filter((v,i)=>v===needs[i]).length<2){c.log('The water goes underground and the stewards call a halt. You have been working on a scale model in the home of the water master. He shakes the snow back down to the glaciers. Try again.');return}
    f.valves=next
    c.log('The stewards leave the wooden model and go out to the real thing. At sunset the water reaches the marks you made in pencil that morning.')
    if(next.every((v,i)=>v===needs[i])){
      c.mark('thaw','Shared out the thaw without a dry channel')
      c.log('Downstream someone has hung three white shirts on a line. The signal that all three sluices filled.')
    } else c.log(['This year the trees below the orchard wall will bear no fruit.','Tomorrow the millers will walk twelve miles to grind the flour.','In the cold room a very small man is standing in the last inch of snow.'][next.findIndex((v,i)=>v<needs[i])])
  }
  branches.forEach((p,i)=>{
    const j=(i+1)%3
    for(const sole of [false,true]){
      if(sole&&!g.by)continue
      const taken=sole?n:Math.ceil(n/2),other=n-taken
      const next=g.got.map((q,k)=>Math.min(needs[k],q+(k===i?taken:k===j?other:0)))
      add((sole?'bypass':'send')+i,p+' '+taken+(sole?' only':' • '+branches[j]+' '+other),{hours:0,group:sole?'Bypass':'Gates',hint:branches.map((p,k)=>p+' '+next[k]).join(' / ')},()=>{
        g.ice=0;g.got=next;if(sole)g.by--
        c.log('The wheel turns. '+branches.map((p,k)=>p+' '+next[k]).join(' / ')+'.')
        finishDay(next)
      })
    }
  })
  if(g.day<5&&!g.ice)add('bank','Bank today’s melt',{hours:0,group:'Gates',hint:'Add '+n+' to tomorrow.'},()=>{
    g.ice=n;g.day++;c.log('You fit a little felt cap over the mouth of the horn. Outside the window it begins to snow.')
  })
}
function horn(c,add){
  const f=c.f
  if(!f.valves.length){
    add('thaw','Allocate the thaw',{group:'The water master',hours:3,hint:'Six days on a model watershed. Two bypasses, plus one for an experienced traveller.'},()=>{
      begin(c,'water',{got:[0,0,0],day:0,ice:0,by:2+Number(c.rank('wild')>=4||c.done('atlas:finish'))})
      c.log('The water master is nine years old. He keeps his watershed in a basin under the bed. “Mind the little man in the cold room. He bites.”')
    })
    return
  }
  if(!f.won.sluice){
    add('snow','Face Brother Snow',{group:'The horn',hint:'The cold room amplifies your questions if filled.'},()=>openFight(c,'sluice',witnesses.sluice,f.valves[2]===6?'tongue':''))
    if(c.has('mkBasin')&&f.valves.every((v,i)=>v===needs[i]))add('moon','Lower a basin of moonlight',{group:'The horn',hint:'Offer him a winter small enough to carry.'},()=>{
      f.won.sluice='moon';c.log('Brother Snow lies down inside the bowl. One of his hands trails in the moonlight, steering. He asks if he might look at the stars once more before coming inside.')
    })
    return
  }
  add('river','Take him down to the river bed',{group:'The last of the ice',hint:'An ice passage will connect the horn to Candle Fen.'},()=>{
    settle(c,1,'river','You walk the whole length of the pipe together. At every joint you wait for him to be sure. At the last one he puts a small wet hand on your face. “Hett had a sister too,” he says. “It wasn’t your teacher who let the cold out.”')
  })
  add('summit','Ask him to stay above the snow line',{group:'The last of the ice',hint:'Open the kitchen on the mountain for travellers.'},()=>{
    settle(c,1,'summit','You carry him a little higher every morning until at last you meet the snow coming down. His brothers and sisters climb out of it, one after another. “Hett had a sister too,” he whispers at the parting. “It was her foot on the sluice.”')
  })
}


// In the glass canopy the order in which a reflection appears is not the
// order in which the event occurred. Three depositions fix four edges of a
// partial order. The player chooses whether to put the child's name in it.
const leaves=[
  ['The laundress','A woman with her sleeves rolled up has lodged a great armful of white washing in the branches. You pin a shirt back on the line for her.\n\n“First they took his name out of the book. Then he walked up the hill. The two men looked exactly alike. I knew which one by his shirt.”','Erase before climb.'],
  ['The glassmaker','You find the maker blowing a cluster of new leaves to replace the ones you have broken off with your feet. In each one a scene on the mountain, playing in reverse.\n\n“Look. There goes the smoke back into the ground. Only then do his feet come down off the stair.”','Read backwards. Climb before smoke.'],
  ['The blind child','The child takes your hand and puts it to her chest. You feel the little heart going like a rabbit’s.\n\n“I was looking the other way when the smoke came. The ground was still before I turned round. It moved after.”','Smoke before turn. Turn before tremor.']
]
const events=['Tremor','Turn','Climb','Smoke','Erase']
const correct=[4,2,3,1,0]
function glassView(f){
  const clues=f.seenGlass.map(i=>leaves[i][2]).join(' ')
  return 'The child is the only witness willing to swear. Recover the order in which it happened on the ground.\n\n'+clues+'\n\nRecord • '+(f.caseLine.map(i=>events[i]).join(' → ')||'blank')+(f.staying?' • filed':'')
}
function glass(c,add){
  const f=c.f
  if(!f.staying){
    leaves.forEach(([name,story],i)=>{
      if(f.seenGlass.includes(i))return
      add('ask'+i,'Hear the '+name.slice(4),{group:'Testimony'},()=>{
        c.log(story);f.seenGlass.push(i)
      })
    })
    if(f.seenGlass.length<2)return
    events.forEach((label,i)=>{
      if(f.caseLine.includes(i))return
      add('record'+i,label,{hours:0,group:'On the ground'},()=>{
        f.caseLine.push(i);c.log('You scratch the word into the bark. '+f.caseLine.map(i=>events[i]).join(' → ')+'.')
      })
    })
    if(f.caseLine.length)add('erase','Erase the last event',{hours:0,group:'On the ground'},()=>{
      c.log('With the ball of your thumb you rub out '+events[f.caseLine.pop()]+'.')
    })
    if(f.caseLine.length===5)add('lodge','Submit your account',{group:'The bench'},()=>{
      const n=correct.findIndex((v,i)=>v!==f.caseLine[i])
      if(n!==-1){
        f.caseLine.length=n
        c.log('The scribe holds a bit of oiled paper over the words and heats it until the false ones come away. “Start again at event '+(n+1)+', please.”')
      } else {
        f.staying='filed'
        c.log('The child turned. The ground moved. The two events have been joined in the official account by a word meaning therefore. In the language of glass there is no such word.')
      }
    })
    return
  }
  if(!f.won.judge){
    add('judge','Face the child in the glass',{group:'The bench',hint:'Prove that the hill can testify.'},()=>openFight(c,'judge',witnesses.judge,c.done('bar:admitted')?'tongue':''))
    if(c.done('bar:silk')||c.done('school:open')||f.dead)add('affidavit','Read a deposition from the dead',{group:'The bench',hint:'Settle the question of memory without force.'},()=>{
      f.won.judge='law';c.log('A piece of paper, passed from one dry hand to another, comes at last to rest in the branches of the tree. From this day forth a person may bring an action through the testimony of the things that remember them.')
    })
    return
  }
  add('name','Put Flint’s name on the record',{group:'The bench',hint:'She can appeal. Every witness will know who she was.'},()=>{
    settle(c,2,'named','For sixty years the accident has been the fault of an unnamed child. You write Sister Flint. In the margin she writes my name is Jey. The letters are round and bulky, a child’s very first attempt at a signature.')
  })
  add('anon','Have the hill sign for her',{group:'The bench',hint:'Leave her hidden. Future cases can call the mountain itself.'},()=>{
    settle(c,2,'hill','It signs with a tuft of grass on the end of a stone. The mark runs from the first oak all the way through the grove, ending at your toes. You send a rubbing back to Flint.')
  })
}
export function roadScene(c){
  const i=places.indexOf(c.at),f=c.f
  if(i===-1)return
  if(!f.told[i])return 'Complete all three lessons at '+['the leaning stair','the nine pools','the chamber of glosses'][i]+' and ask the teacher about the accident.'
  if(f.roads[i])return {
    turn:'The brake handle is polished by a hundred pairs of hands.',
    shut:'Jo is planting a row of chestnuts where the ropeway used to be.',
    river:'Inside the pipe two clear tracks run south through the ice.',
    summit:'A line of soot-black pots leads all the way up to the snow.',
    named:'Her name is written in the bark where the child used to sit.',
    hill:'The stone has left one very long footprint.'
  }[f.roads[i]]
  if(!i)return f.dig.length?'Beck has the brake. The old hill hangs on the end of the line.':'Three groups have been cut off below. You hear singing in a language you don’t know.'
  if(i===1)return f.valves.length?'Orchard, mill, cold room • '+f.valves.join(', ')+'. The little man would like a word with you.':'Water for the hill. Enough to go round if you are careful.'
  return glassView(f)
}
export function roads(c,add){
  const i=places.indexOf(c.at),f=c.f
  if(i!==-1&&f.told[i]&&!f.roads[i])[rope,horn,glass][i](c,add)
  if(c.at==='mkPit'&&f.roads[0]==='turn')add('shift','Take a turn at the brake',{hours:3,hint:'Two ore and two coin.'},()=>{
    c.give('ore',2);c.give('coin',2);c.log('The weight settles on you gradually. By the time your relief arrives even your teeth ache.')
  })
  if(f.roads[1]==='river'&&(c.at==='mkHorn'||c.at==='fen')){
    const k=c.at==='fen'?'mkHorn':'fen'
    add('pipe','Follow the ice to '+c.place(k).name,{group:'Brother Snow'},()=>{
      c.move(k);c.log('For a little while you are a child again, flying down a frozen lane on the lid of a box.')
    })
  }
  if(c.at==='mkHorn'&&f.roads[1]==='summit'&&f.heat!==c.day)add('broth','Eat in the snow kitchen',{group:'Brother Snow',hint:'Heal fully and pack two bread, once a day.'},()=>{
    f.heat=c.day;c.give('bread',2);c.heal(c.maxHp);c.log('No one will say what is in the soup. Taste and memory agree it was something you were once very fond of.')
  })
}
export function fieldView(g){return g.kind==='dig'?pitScene(g):waterScene(g)}
export function fieldPlay(c,add,g){return g.kind==='dig'?dig(c,add,g):pour(c,add,g)}


