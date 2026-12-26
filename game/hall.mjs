// Hare’s End off fell. hall:ash (fire), hall:drift (travelling house), hall:deed (another tenure),
// hall:sea (Jill walks out), hall:sleep (Jill stays), hall:wedding (all three out).
// hall:deedKit / hall:deedPol bind Kit or Polly. hall:relieve frees the resident,
// including Crook or Jill, after hall:thirteen. Original deed and sleep flags stay set.
// hallFeather calls the rook on the fell. hallLatch opens the road to Stillwater from the gate.
// Each wrong ribbon leaves one silver coat. hall:tailors opens a one-way
// mirror from Cloth Market to the gate, both ways for two surviving coats.
import {story} from '../story.mjs'
import {litterScene,litterActions,track} from './hall/litter.mjs'
import {pantry,pantryText} from './hall/rooms.mjs'
import {lunch} from './hall/tenants.mjs'

const wedding = ['Kit','Polly','Crook']
const wings = ['haBake','haBed','haKirk']
const waiting = (f,i) => !f['free'+i] && !f['dead'+i]
const toll = f => (f.knocks||0)%3
const hookLoss=c=>6-Math.min(5,Math.max(0,Math.floor(c.trait('guard'))))
// Each deed names the person still carrying the house. Crook's original flag
// also grants a brace for the birth. The thirteen doors can undo any tenure.
const tenant=f=>f.released?-1:f.deedKit?0:f.deedPol?1:f.deed?2:f.sleep?3:-1
const residents=[...wedding,'Jill']
function transfer(c,add){
  const {f}=c
  for(const i of [2,0,1])if(waiting(f,i)){
    const name=wedding[i],key=['deedKit','deedPol','deed'][i]
    const lost=wedding.filter((_,j)=>j!==i&&waiting(f,j))
    const risk=lost.length?' '+lost.join(' and ')+' will die.':' No one else is trapped.'
    add(key,'Give '+name+' to the house',{group:'The last toast',hint:'Ends the wedding. '+name+' will live in the walls. Jill and the guests escape.'+risk},()=>{
      f[key]=f.end=1
      c.mark(key,i===2?'A husband for Hare’s End':name+' took the weight of Hare’s End')
      c.log([
        'Kit gets the pilot out at last. In the dark you hear the thump of his hands on the dough and then the same sound, much louder, all round the room. He is trying to knock his way out.\n\nA thin old woman comes running down the drive with the rest of you. Halfway to the gate she stops. “What’s he doing with the chimneys?” All three of them have bent to listen at the track.',
        'You write Polly Crook in the space for a wife. The floor tips up till all the forks slide into one corner. Down the banister comes a woman with her skirts tucked up, laughing her head off. At the bottom she sees what you have written. “Oh,” says Jill. “Oh, pet.”\n\nThe guests go flying out through the front door. One of the upstairs windows has begun to cry.',
        'You turn the articles over. There is a space on the back for his name. The ink’s hardly dry before the old man comes running out of the chapel, a piece of wall with two human legs chasing after him. It fits itself to his back.\n\nHis sister, as thin as a slice of onion, steps down onto the carpet and joins the stampede of guests. She stops only to put her hands flat on the earth. The first little shells of pink are growing in her nails.'
      ][i])
      c.move('haGate')
    })
  }
}
function lastDoor(c,add){
  const {f}=c,i=tenant(f)
  if(i<0||!f.thirteen)return
  const name=residents[i]
  add('relieve','Fit the thirteenth hinge for '+name,{group:'Hare’s End',cost:{hallHinge:1},hint:'Give up the charm permanently. The neighbours will share the weight. Free '+name+' and open a road to Stillwater.'},()=>{
    f.released=1
    if(i!==3)f['free'+i]=1
    c.mark('relieve','Put Hare’s End on the rota')
    if(i!==3&&f.free0&&f.free1&&f.free2)c.mark('wedding','All three out of Hare’s End')
    c.give('hallLatch')
    c.log('You lay the last hinge across the two stone hares. The whole house opens like a book. Behind it stand thirteen women with their sleeves rolled up. “Tuesday’s mine,” says one. “Who’s good for the first half of Christmas?”\n\n'+[
      'Kit comes out on his hands and knees. There is bread rising between every pair of bricks. '+(f.free1?'Polly has brought the keys to the shop. He takes them, goes down to the shop and hangs up the CLOSED sign. They go fishing.':'He goes down to the shop. He sits in the doorway till morning.'),
      'Polly drops from the sill in a shower of little bits of putty. '+(f.free0?'“Can we go home?” asks Kit. She makes him ask again, very slowly. “There. That was the question I wanted.”':'She looks along the track as far as the turn. “You tell me first,” she says to Noll. “You won’t make it pretty.”'),
      'Crook steps out backwards. He can still only bend at right angles. His sister comes to see him, bringing turnips and a good sharp knife. They sit a long way apart on the step, taking turns to peel.',
      'An old woman puts a head out of the door. She has no idea what to do with the rest of herself. You take off your boots and set them on the grass in front of her. She goes slowly down the hill, moving one boot at a time.'
    ][i]+' The latch stays in your hand.')
  })
}
const news = f => wedding.map((name,i)=>name+' '+(i===tenant(f)?'in the wall':f['free'+i]?'out':f['dead'+i]?'dead':f['chalk'+i]?'marked':'clear')).join(' · ')
const colours = ['green','blue','red']
const loose=f=>colours.filter((_,i)=>f['fake'+i]&&!f['unpicked'+i])
const face = {C:'chapel',X:'well',P:'porch',O:'oven',B:'bed',S:'stair'}
// Top, bottom, north, west, east, south. A roll north puts the old north face down.
const ways = [
  ['North',0,-1,[5,2,0,3,4,1]],
  ['East',1,0,[3,4,2,1,0,5]],
  ['South',0,1,[2,5,1,3,4,0]],
  ['West',-1,0,[4,3,2,0,1,5]]
]
const fields = ['Mill','Sea gate','Orchard','Rye','Hill','Flax','Mire','Grave','Pound']
const drops = [[0,'O'],[2,'B'],[7,'C']]
const start = {x:1,y:1,cube:'CXPOBS',path:''}
function roll(b,[dir,dx,dy,order]) {
  return {x:b.x+dx,y:b.y+dy,cube:order.map(j=>b.cube[j]).join(''),path:b.path+dir[0]}
}
const tile = b => b.x+3*b.y
function landing(b) {
  return drops.findIndex(([n,key])=>n===tile(b)&&key===b.cube[1])
}
function mapText(f) {
  const b=f.board||start
  const goal = drops.flatMap(([n,key],i)=>f['free'+i]?[]:[face[key]+' down at '+fields[n]+' for '+wedding[i]])
  return 'Mill  /  Sea gate  /  Orchard\nRye  /  Hill  /  Flax\nMire  /  Grave  /  Pound\n\nAt '+fields[tile(b)]+'. Down — '+face[b.cube[1]]+'. Up — '+face[b.cube[0]]+'.\n'+ways.map(([d],i)=>d+' — '+face[b.cube[[2,4,5,3][i]]]).join(' · ')+
    '\n\n'+(goal.length?'To bring them out, roll with '+goal.join(', ')+'.':'All three are clear.')+
    ' Leave from Sea gate.\nSteps '+b.path.length+'/13'+(b.path?' · '+b.path:'')
}
function safe(c,i) {
  const {f}=c
  f['free'+i]=1
  if(!f['practised'+i]) c.xp(['craft','guile','heart'][i],2)
  if(f.front) c.log([
    'The dogs drop their end of the chain. Kit falls out of the oven on his back like a beetle. He takes the time to kick each dog in the head before he makes a dash for the gate.',
    'Out of the glass she comes under your arm, sharp elbows going like a fiddler’s. Behind her the other two make a clumsy job of throwing their voices. “She’s gone without us,” they say at last, together.',
    'The old man climbs out under his own steam. He stops on the sill and leans back into the hole. “And I did go on looking for you. Till the next big snow.” Then he too is off down the drive.'
  ][i])
  else c.log([
    'Kit comes down onto the sacks like a cat. You know a soft landing from a hard one now. In the mill pond he washes until he can see his own colour again.',
    'She drops through the canopy of the big tree. You shake the orchard quite bald getting her loose with only a torn ear. She puts the ear to rights with a dress pin.',
    'Out of the chapel he falls into the arms of the dead. For a long time you see hands going over his suit, making him decent. They set him on his feet and shove him off.'
  ][i])
}
const stains = [
  'A woman’s arm unfolds from the oven wall. It goes round the baker three times and draws a white line just under his chin.',
  'A face comes up under the bridal veil. Polly’s eyes bulge above it. When it sinks back there is a stripe of lime across her mouth.',
  'A wet thumb comes through the stone. It wipes the sign of a door on Crook’s forehead.'
]
// A toast binds the reader to the place the guests remember them in.
// Takeoff conditions use the remembered past, not a mutable profession.
const placeCards={
  siege:['Take command of the bells','There’s a strip of skin where the name should be. You wore a strip just such as that against the rub of a belt in the winter lines. Beneath the tapping of glasses you can hear a drum. It’s in the bread. The further down you press your thumb into the crumb the quicker they beat it.','There is trouble on your left. It will be on your right by morning. You give the order to turn the line about. Fifty faces pressed into the soft undersides of the rolls turn with you.'],
  mill:['Offer Kit a vice for a hand','Your old master sits here. He is looking at you with his good hand in his mouth. The fingers are dark as damsons past the second joint. You notice a screw under the seat and the neat, workmanlike way it has been let into the oak. You know who did it.','You get your shoulder into the timber and lift it bodily, seat, man and all. “I want my wages,” you say, and carry him out to where Kit can set the dogs on him.'],
  court:['Answer for Polly at the altar','A woman next to you opens her mouth. She has lost every word again. The man on the further side of her is too ill even to sit up straight. The taste of her name is on your tongue before you get yours out. “You’ll do it,” she says at last, with your own lips.','You sing the little word you gave the woman at the other wedding. Nobody in the room is at all pleased to hear you put it in the negative. The glass contracts like the pupil of an eye. A girl comes through on her hands and knees.'],
  cell:['Put your face in the coat','Here’s a high stool drawn up under a beam. Here’s a piece of wool, coarse and greasy where the palms have rubbed it. Here, at the height of your dislocated arm, somebody has made a loop for a drinker to rest an elbow in. You know how this crowd will sound when they’ve worked themselves up to it.','A man wedges himself through the tight ranks, lifts the front of his coat and puts it over your face. You hear the scrape of one foot on the boards, a grunt and the sound of someone spitting a piece of tongue on the floor. You still don’t know what he looks like.'],
  field:['Sow a strip of clean grain','You have been given the only clean white bread at table. Under it a hand’s length of the first bad straw that year. You can smell the house where everybody sat watching it rain. There was one window you could see the field through. For a long time there seemed nothing very much the matter with it.','You pick out a very few good heads. In the damp under the boards they come up at once. A woman goes down on her belly to eat, and fifty pairs of heavy boots come to life and trample right over her. She lies chewing. For a little while you can get people past her.'],
  chart:['Fold the plan of the tomb','It’s the comma on your map. There is your whole town, a little red huddle under a thumbnail, and there is an addition to the town at the top end where the shop used to stand. There is a lid to the addition. Under the lid an old man trying to speak.','You turn the map over and get a fingernail under the back of the comma. On the other side the floor of the chapel turns up suddenly at one end, spilling a man and three dead mice down the aisle.']
}
function toast(c,add) {
  const f=c.f,old=f.card||c.past
  if(!placeCards[old])return
  const [label,sight,result]=placeCards[old],group='The place laid for you'
  if(!f.card)return add('drink','Drink from the cup marked '+c.name,{hours:0,group,hint:'The house sets a place according to the life you left.'},()=>{
    f.card=old;c.log(sight)
  })
  const victim={mill:0,court:1,chart:2}[old]
  if(f.usedCard||victim!==undefined&&!waiting(f,victim))return
  const hint=victim!==undefined?'Free '+wedding[victim]+' without a knock.':old==='siege'?'Shift the next bell back one place now, without a knock.':old==='cell'?'The stranger will take the next two unprotected touches.':'The next two unprotected touches fall on the wheat.'
  add('recall',label,{group,hint:hint+' Once only.'},()=>{
    f.usedCard=true
    c.log(result)
    if(victim!==undefined)safe(c,victim)
    else if(old==='siege')f.knocks=(f.knocks||0)+2
    else f.substitute=2
  })
}
const deaths = [
  'There is a dry settling sound. Kit is gone as far as the shoulders into the brick. The dogs draw him the rest of the way by his wrists. You hear the little metal sound of his ring coming off.',
  'Polly tries to step out on her own. The glass takes her apart in long clear strips and stacks them neatly in the bed. The impressions of her fingers on the door handle stay warm.',
  'The slab comes shut as gently as a locket. There is just time to see that Crook has reached over for somebody’s hand.'
]
function lastWords(f,i) {
  if(f.sea)return [
    'A loaf breaks the surface. A moment later the second one comes up.',
    'Three ribbons stream out in the current, still tied in bows.',
    'A coat floats in to shore. There is a heavy purse in the pocket.'
  ][i]
  if(f.ash)return [
    'In the ashes of the dog oven the little metal ring has run into a lump.',
    'The looking glass is a green pool on the floor. One end of a ribbon sticks out of it.',
    'What is left of the chapel falls in with a long sweet note from the trumpet.'
  ][i]
  return deaths[i]
}

function silver(c,add){
  const f=c.f,coats=loose(f)
  if(!coats.length)return
  const pair=coats.length===2,group='The silver coats'
  if(c.at==='haFeast'&&f.will){
    const colour=coats[0]
    for(const [i,name] of wedding.entries())if(waiting(f,i)&&f['chalk'+i]){
      add('unpick'+i,'Unpick the '+colour+' ribbon for '+name,{group,hours:0,hint:'Erase the mark on '+name+' without a knock. The runaway wearing this ribbon will unravel.'},()=>{
        f['unpicked'+colours.indexOf(colour)]=1
        delete f['chalk'+i]
        c.log('The silver girl at the door holds out the end of her ribbon to show you what a good hem she has made. When you pull, she keeps turning to see what you are doing. There is just enough of her to rub the lime off '+name+'.')
      })
    }
  }
  if(!f.end||!f.count)return
  if(c.at==='haGate'&&!f.silver){
    add('silver','Count again with Noll',{group,hours:0,hint:'Someone else got through the glass.'},()=>{
      f.silver=true
      c.log((f.dead1?'“Polly’s dead,” you tell him. “You can stop looking.”':'“You’ve counted Polly already,” you tell him.')+' Noll walks down the backs of the chairs, counting under his breath. '+(pair?'On the last two chairs sit two more Pollys, one sewing a collar onto the other.':'On the last chair sits another Polly, trying to thread a needle.')+' “It’s the hands,” he says. “They go the wrong way.”')
    })
  }else if(c.at==='haGate'&&!f.promise){
    add('promise','Offer work at Cloth Market',{group,hours:0,hint:'Bring one cloth per runaway to Cloth Market.'},()=>{
      f.promise=true
      c.log(pair?'“One of us could do the left sleeves and one the right,” says the taller. “Which are those?” the other asks.':'“I know all about wedding dresses,” she says. “I could make one you can get out of by yourself.”')
    })
  }else if(c.at==='market'&&f.promise&&!f.tailors){
    add('tailors','Hang a mirror behind the cutting table',{group,cost:{cloth:coats.length},hint:'Open a passage to the wedding gate.'+(pair?' Two tailors can hold it open both ways.':'')},()=>{
      f.tailors=true
      c.mark('tailors','Found work for the other brides')
      c.log('The first customer has a bad shoulder. She wants a dress she can do up from the front. They try it every which way in the glass. By the time she is satisfied the door of the fitting room opens on Houndfell.')
    })
  }
  if(f.tailors&&(c.at==='market'||c.at==='haGate'&&pair)){
    const out=c.at==='market'
    add('mirror','Step through to '+(out?'the wedding gate':'Cloth Market'),{group},()=>{
      c.move(out?'haGate':'market')
      c.log(out?'Your hand meets a cold stone ear. The hares are standing back to back.':'Someone taking up a skirt lets you out from under the hem.')
    })
  }
}
function ring(c) {
  const {f}=c,i=toll(f),k='chalk'+i
  f.knocks=(f.knocks||0)+1
  if(f.hook){
    delete f.hook
    if (!waiting(f,i)) c.log('The hook goes slack. There is nobody at the other end.')
    else {
      c.log('You feel what it is like to be a floor with heavy people walking on you. The hook comes out of your palm. You lose '+hookLoss(c)+' health. '+wedding[i]+' is spared.')
      c.hurt(6)
    }
  } else if(!waiting(f,i)) c.log('The bell for '+wedding[i]+' rings into an empty room.')
  else if(f.ward) {
    delete f.ward
    c.log('The rook springs on the little white shadow and eats it like a moth. Your pinch of salt is gone.')
  } else if(f.substitute){
    f.substitute--
    c.log(f.card==='cell'?'The stranger’s coat gives a little jump as the lash comes down.':'The rustle of a handful of stalks snapping at once.')
  } else if(!f[k]) {
    c.log(stains[i]+' One more touch will kill '+wedding[i]+'.')
    f[k]=1
  } else {
    f['dead'+i]=1
    c.log(deaths[i]+' '+wedding[i]+' is dead.')
  }
}

const road = '@green @woods @fell @haGate'
const clues = '@haBake pet pie @haFeast @haBed book bar @haFeast @haKirk boots fork @haFeast'
const other = road+' back'
const memory = 'eye @haForge wage @haRoot @haByre lamb @haRoot @haFair pins @haRoot'
const truth = 'own wall boy wake'
const steps = path => [...path].map(d=>'roll'+d).join(' ')
const walk = steps('NEWWESENWSSNN')
const cradle = 'count button deliver r2 l1 l1 r2 out2 r0 r0 l1 out1 r0 l3 out0'
const born = road+' front will ash '+cradle
const pip = s=>[...s].map(d=>'pip'+d).join(' ')
const firstDance = 'lesson '+pip('NEEENN')+' finishSteps'
const fitted = born+' '+firstDance
const lastHinge = cradle+' '+firstDance+' doors '+pip('NNEENSW')+' finishSteps gate relieve'
const homes = fitted+' doors '+pip('NNEENSW')+' finishSteps pantry'
export default story('hall','The Underwife of Hare’s End',String.raw`
+hallCradle|Sal’s tilting cradle|A little slatted roof with a pivot at its centre. The flying court of Vair has five palaces very like it.
+hallHinge|The thirteenth hinge|If you rest your cheek on it you can feel a heartbeat deep in the metal.
+hallShell|Eggshell coracle|Edra has cut seats out of the pith. It can carry six over a millpond.
+hallCrust|Thunder crust|Eat in the pantry or at Button Hill for 8 health.
+hallMoon|Butter moon|Eat in the pantry or at Button Hill for full health.
+hallSlice|Sinner’s slice|Share in the pantry or at Button Hill for bread and a herb.
+hallBull|The bull of Noon|The only bull you’ve met with fish swimming in its eyes.
>hallHill|Button Hill|Down in the hollow is a farm with a ridgepole like a finger laid across a pair of lips.
>hallRooms|The shared pantry|One room, three little houses. The aprons on the hook are full of rolled up maps.
+hallLatch|Latch of Hare’s End|A turned brass hare with the end of somebody’s braid caught in the spring. Try it at the wedding gate to open a road to Stillwater.
+hallFeather|Noll’s visiting card|One of his breast feathers. He will find you on Houndfell.
+hallMitts|Jill’s red mittens|A double palm for taking the weight of the world.
>haGate fell|The wedding gate|Two stone hares sit up beside the track, white in front where the sheep have rubbed. Far up on the moor a pair of ruts lead away into nothing.
@haGate|Hare’s End
: !end|A square black house shows a candle in every window. It’s the only thing on Houndfell that holds still. The baked meats are just coming out. You can smell the rosemary. The men carrying the trays up the drive have sunk into the peat to the tops of their hats.
: !front !back|A tame rook with a little leather hood under one wing sidles up. “Polly and Kit,” he says, very small. Then in a man’s hearty voice, “On yer feet for the happy couple!” He doubles up and is sick.
listen 0h !front !back|Take the hood and listen|“Noll,” says the rook, by way of introduction. He does the wedding as a series of noises. Cheers. The chink of a knife against a glass. A sound like the cutting of a great deal of hair, close to your ear. Then, again and again, the bell a sick person rings for help.
stone 0h !front !back|Read the scratched stone|WEDDING OF POLLY CROOK TO KIT SOWTER. Underneath, 1 YEAR AGO. The 1 has been worked into a 2 and the 2 into a 3. Lower, out of sight of the drive, a hand small as a rook’s foot has cut KEEP THEM TALKING.
test 0h !front !back|Look inside the hood|On the lining is the view from ALL the windows at once. The cook looking out can see herself bent at the waist under a hedge. A girl at the top window can see the soles of her own dancing shoes sticking out of the earth. The woman who sees this way has been in the wall a very long time.
front !back >haFeast|Go up as a wedding guest|The track closes behind you like a cut. You are seized on the step, kissed by forty mouths on the same cheek, given a glass of pear wine and swept indoors. The service bells are going. Each one seems to ring inside a different tooth.|Choose the inside of the house. Try to save three people from the Underwife. This fixes your part for the game.
back !front >haRoot|Put on Noll’s hood|Your arms open wider and wider until they meet behind your back. A great weight of slated roof sits comfortably on your head. Within you a wedding party is having the last good minute of its life. You want to say RUN. You make a small creak as of somebody on the stairs.|Choose the inside of the wall. Become the Underwife and move the house. This fixes your part for the game.
return* front !end >haFeast|Go back to the feast|Forty more kisses. Your cheek is beginning to peel.
again* back !end >haRoot|Draw the hood down again|One eye to each window. Each time it feels a little more natural.
>haFeast|The high table|The guests stand in the attitude of a toast, their faces furred with fine grey hairs. An apple travels slowly across the cloth on its own feet. By the buttery hatch there’s a board of service bells.
>haBake haFeast|The dog oven|A great round mouth of red brick, with iron dogs on chains to draw the bread. A pump gives out bursts of steam at about the rate of a man breathing hard.
>haBed haFeast|Best bedroom|The tester is carved out of a single block of rock salt. The counterpane is a map of the fell put together from the skins of mice.
>haKirk haFeast|The family chapel|The old ones kneel in two rows of stone, the wives in front with their lips gilded, the men behind with little hammers in their hands. All the gold has been knocked off the teeth.
@haFeast|The service bells
: !rules|The board gives the order of service. Oven, bed, chapel. Someone has written DO NOT KEEP HER WAITING in the dust and someone else has smoothed out the NOT.
rules 0h|Watch a bell try to ring|The clapper strains sideways like the tongue of a thirsty dog. Through a knothole you see what pulls it. A woman is going round the house INSIDE the thick walls. Where she passes, the limewash stands out in the shape of first one breast, then a crooked nose, then the other breast. She reaches for the baker. You let the bell go slack. She stops.\n\nOnly a knock lets her move. She comes after your work, even if you are across the house. First touch marks a soul. Second takes it. Even an empty room gets its turn.
toGate* >haGate|Step back through the crush to the gate|The guests put their glasses down on your head, one after another.
: free0 free1 free2|All three are out. In their places at table sit three great hares. They have tucked the napkins in under their chins.
guest 0h|Move the man with the knife|A face detaches from the man and stays there hanging over his plate. You can see through the loose sockets to the cheese. It’s a skin of mould. The people underneath are breathing in long, slow pulls.
will|Read the marriage articles|“To keep the hill under this place and this place upon the hill we do give it a wife, to lie along its four walls, taking all its weight. And she may exchange with any of our blood or kindred by marriage at a wedding so long as the bells be rung for her.” So there’s a reason she wants these three. Below the signatures in much newer ink, IF YOU CAN FIND HER SHOES SHE CAN WALK.
: will !sole|One of the hares in the family arms is wearing a pair of enormous hobnailed boots. Its ears are full of soot.
: sole !sole2|There should be another boot. Try the bedroom.
lace sole sole2 will ~craft:2|Lace the walking boots under the table|For a moment the whole hall sways. Noll shoots in through a high window and lands with his wings outspread. “Jill,” says a human voice, trying out the name. “Still Jill after all.” The wedding guests suck in air with a single vast whistle.
@haBake|The baker
: !free0 !dead0|The groom is kneeling in the oven, bare to the waist, arms deep in the dough. Three chains lead from his collar to the dogs. He’s trying to blow the pilot light out.
kit 0h !free0 !dead0|Crawl in beside Kit|He makes room for you out of sheer good manners. A line of blue numbers runs down his arm. “Weights for the batch. I did my own wedding bread. I like doing bread. Can you get them dogs to sleep? I’ve got to ask Pol something before she signs the book.”
question kit 0h !free0 !dead0|Ask what he needs to ask|“If we can go home. This is my third year being about to marry her. It was the first day we ever had the shop shut together and it was grand till her dad took us up here. We could have had it in the yard.” He looks at the dogs. “I think they’ll go off if you get the teeth in. All three at once.”
pet 0h|Feel for the maker’s mark on the dogs|“At her feet let three dogs sleep and all their teeth be hid.” The long lever is missing its fork. A bar with a square end is wedged across the pump. A bit of stained glass is tangled in the chain. In it a man in a parson’s collar is HEAVING A STONE.
pie 0h|Break open the wedding pie|A dozen live starlings fly out. Then a little leather purse of gold. Then a much smaller pie with a tiny red hand pressing up under the crust. You keep the purse and shut the rest in the warming cupboard.
sole pie|Fish about up the kitchen chimney|Just where a housewife puts an old shoe against witches you find an immense right boot with the marks of every stone on Houndfell worked into the sole. It starts feeling its way up your leg. You carry it by the toe.
: pet|The inscription asks for three dogs asleep, all teeth hidden. The pump bar fits the middle spindle in the bedroom. The other lever needs a fork like the one on the chapel arms.
@haBed|The bride
: !free1 !dead1|Three identical young women stand side by side inside the long glass. Where one wears green ribbon the next has blue and the last red. They are all weeping. One of them stops when she sees you and starts again when she sees you’ve noticed.
pol 0h !free1 !dead1|Ask them about the groom|“Kit sleeps with his eyes open. You have to watch his breathing,” say all three. “We ate nine eggs each on our first outing. He writes the weights on his arm up the wrong way so he can read them when he’s got his hands in.” They each give a little confidential smile at quite different times.
birds pol 0h !free1 !dead1|Ask what they call their rook|One says Your Reverence, one calls him Daddy and one makes the sound a little girl makes sucking the last jam out of a twist of paper. From three floors down comes an answering gurgle of unimaginable tenderness. Noll can find her. But you’ll have to get him through the glass.
book 0h|Open the book of hair|A braid glued to each leaf and a sketch of a head. At the back is a list of tricks for catching a reflection. “Brush a looking glass with FEATHERS to let a bird go through. Hold a white cloth behind it to take his likeness. Shadows are honest, pictures tell lies.” Pressed in the binding, a thin black rook feather.
bar pet|Use the pump bar on the bed|You crank up a striped awning at the foot. You can now get at the short lever on the other end of the chain, back in the kitchen. Something heavy falls out of the tester.
sole2 bar|Cut the weight free|An immense left boot, sole up, warm with the heat of a foot just withdrawn. A little sewn-in purse holds a note. “Dear Crook. All I wanted was the fair. You promised we could go. Your sister Jill.”
: book|A feather lets a bird through the glass. A white backing makes a likeness that lies.
@haKirk|The father
: !free2 !dead2|The bride’s father stands in an open tomb sunk in the floor. A brass trumpet has grown down from the pulpit to fit over his mouth. A smaller one is growing out of the back of his head.
crook !free2 !dead2 0h|Listen at the little trumpet|“Went out to fetch the parson. Only took a minute. Only did as I was told.” You feel him trying to shout but it all comes out quite soft. “I was ten years old. It was my sister getting wed. Nobody said it was to the house.”
more crook !free2 !dead2 0h|Ask why he brought Polly here|“The money,” he says after a bit. “A purse in a pie for every daughter wed in the hall. I thought she’d be safe by now. The Reversal was meant to do away with all that.” His tongue comes a long way up the tube and feels for your ear. “I counted on it.”
boots 0h|Read the glass above the tomb|Three scenes. A girl in big boots CARRIES HER OWN LIME. A child in those same boots, stuffed out with hay, LEADS A MAN UP THE DRIVE. The last bit’s been knocked out. You can just see some fingers under the corner of a great stone. Underneath, “Name him who shut her in. Then give me back what I gave you.”
fork boots 0h|Follow the line of the pointing finger|There’s a brass fork in the worn stone. You ease it out. A tag marked OVEN dangles from the tines. It will fit the long lever there. A scatter of crumbs leads to the tomb. Gold flakes in the crumbs.
: boots|Name the one who shut the wall. Then pay back the house. The missing piece of glass fell down the flue.
@haFeast|The last toast
: will|One can always break a marriage with fire. If she can walk, the house might leave of its own accord. The articles permit an exchange with any living captive.
drift lace =end >haGate +hallLatch ~wild:3|Send Jill walking with the house|A single tremendous step carries you over the gate. The guests are shaken out of the house like peas from a dry pod. The old place goes rocking over Houndfell in pursuit of the hills. You catch the latch as it goes by. Through an open window a woman calls, “What’s the name of this bit?” And again, a little fainter, “And this bit?”|Ends the wedding. Guests escape. Any of the three still inside will die.|Gave the Underwife her walking boots
ash will =end >haGate +gem:2|Put the candles to the guests|It catches at once, that fine grey hair. Their glasses burst in their hands. A wind comes screaming out of the walls and carries you to the hares. The next thing you know you are searching in the ash for the rubies the gilded wives wore for eyes. Something that had hold of your foot has let go.|Ends the wedding. Kill everyone still inside, including the guests and the Underwife.|The burning of Hare’s End

>haRoot|The width of a wall|On the outside black stone. On the inside plaster, with a design of little boats in the best rooms. In the two palms’ breadth between you have made a very pretty little existence for yourself.
>haByre haRoot|The year of the red lamb|A farmyard that you carry in your bosom. The snow keeps falling. It levels out the muck and the trough and the dead cat and all the beautiful things you made out of straw last night.
>haFair haRoot|Fair day|This is how far you got. A stile, a change of stockings on a flat rock. Over the rise you can see the red sails on the swings and the tips of the yellow flags.
>haForge haRoot|The last stone|A sick green sky over the smithy. An old man stands at the forge hammering out a great bent pin. You can see the wall from here. The gap in it is exactly the width of your hips.
@haRoot|In the wall
eye 0h|Try to blink|Every shutter bangs shut. You remember now. You are Jill Crook. Your family married you to Hare’s End fifty years ago to keep the house from sliding down the fell. All those years you kept its weight on your shoulders, waiting for a wedding so you might put another in your place.\n\nYour baby brother is an old man now. He’s brought his daughter up to be married. For a moment you are so hungry that you think about eating the lot.
kitchen eye 0h|Put your eye to a crack|The young man in the kitchen is writing the weights on his arm. Three times he has stopped what he’s doing to lead a spider out of the flour. It is the same spider each time. The fourth time you lend a hand and the spider travels back to its hole on a little boat of plaster.
roof eye 0h|Look in on your niece|She is winding red and blue and green ribbons round the handle of a knife. “If he mentions the money, I’ll cut him,” she tells a handsome rook. “Years and years he spends saying you must make a good match and at the last minute it’s a purse in a pie. I shall put him straight in a home.”
brother eye 0h|Put a finger in your brother’s ear|You do it absentmindedly and the two of you nearly die of fright. “Jill?” he says in his ordinary little voice, fifty years gone. “Do they give you enough to eat in there?” Just as if he was visiting you in service.
off* >haGate|Lift a corner of the hood|Nine hundred nails come unstuck in nine hundred separate little pains.
: eye !wake|To walk you must remember your wedding. Who carried the lime? Who closed the wall? Who went for the parson? Look for the three people in your memories. You can pull out of a bad memory and try again.
: wage lamb pins !wake|A girl and her little brother wore the same boots, one with straw in the toes. The third wore a collar.
: wake|The spell holds the house to the hill. Roll them over together to shake the wedding loose. The small, soft people are where you left them.
field* wake >haRoll|Put your feet down on the fell|There is a most extraordinary sensation underfoot. It takes you a while to remember the word for grass.
sleep wake !begun =end =free0 =free1 =free2 >haGate ~heart:4|Let the wedding go and stay|When they ring for you, you go. You give the young man his bread knife and the girl her stockings. You kiss the bald place on your brother’s head, where the hair once grew in a little fist. They go down the drive with their friends and for the first time in years you are alone.\n\nYou fold yourself up in the space between the stones. From a very long way off comes the sound of a tinkling little bell. You try to get your hands to your ears. You will be here when the next lot come.|All three live. Jill stays in the wall, waiting for another wedding. Available before the first roll.|Kept the hill still
@haByre|Winter
lamb|Thaw out the red lamb|It’s a pair of boots stuffed with straw. The red is your best stockings sewn round them. Inside one is a map made by a child. Our house, the well, the parson’s house, an arrow each way. On the back in your brother’s hand, IF I GO FOR HIM SHE GETS TO GO DANCING.
stick lamb|Pick a straw out of the toe|It grows in your hand till it’s longer than you are. A piece of paper unrolls from the end. The boy has drawn the house turning head over heels down a hill. “Put them down softly, Jill. Top right the tree will do for the lady and top left the sacks for the gentleman.” The third figure is scribbled over.
snow stick|Brush the snow off the trough|Your father is in there. The little white waves of his beard keep blowing out over the rim. “It was her own idea,” he says round a mouthful of oats. “The whole place was going to slip. What would you have had us do?” When the snow starts again you stay until he’s quite covered.
@haFair|Summer
pins|Price a dance with the piper|Three pins a turn. You open your hand. It’s full of quicklime and the sweat has set it eating into the meat. You remember carrying it up the drive yourself in your petticoat. You were told it was for marking out a floor to dance on.
dance pins|Pay three pins|One out of your hair, two out of the hem. He takes your waist and spins you two full turns. “When you’re big as a hill you’ll need all thirteen steps to get off it. Start up north to the sea. East to the tree. Across to the mill. Then back by way of the sea to where you started.” His cheek next to yours smells of pepper and the inside of a glove.
tune dance|Make him finish teaching the dance|“Oh, you want to save the old man too? From home, round to your right, up and left. That’ll get you to the sea again. But this time walk straight down the map from there to his grave. Then back up.” He lets go and you can’t stop turning. You leave the world altogether for a bit.
@haForge|Autumn
wage|See what the old man gets for his work|A handful of bright gold out of a pie for the bent pin. A second purse to the parson who set the last stone and drove the pin home through it while they held your arms. All the way through that interminable business he was asking if there would be a bit of pie to go with the money.
pin wage|Try to pull the pin out|It comes out quite easily. You bleed a good deal of cold spring water. A boy has cut 13 nicks in the pin, and when you reach the last one your fingers slip off and the water all goes back inside. Nothing done on the fell is final until you let go at the sea.
old pin|Ask why a bent pin|“Because it’s for a hinge. The old islands used to go about in the sea, rolling from side to side. Sometimes grass up, sometimes sand, sometimes the bit with the people. Now we pin them to the bottom. When the roads came back seven years ago they worked a good many loose.” He gives you a look. “This is a later memory. I’m long dead.”
>haRoll|The nine fields|The fell moves with you. On its back the guests crawl to the hedges and cling.
@haRoll|A dancing lesson
: dance|The piper’s first turn from Hill goes north to the sea, east to the tree, across to the mill and back by sea to Hill.
: tune|Second turn from Hill goes east, north, west, straight south to Grave and back north to Sea gate.
learn 0h|Remember how a die rolls|Think of a die with six painted faces. If you go north, the north face goes down onto the earth. The top tips north and the bottom swings up on the south side. Walk straight back and you’ll have everything in its old place. Walk round a corner and it’s another matter.\n\nThe spell gives you thirteen steps before you have to start over. You can put things right as often as you like until you choose to leave. For help with the steps, go dancing at the fair.
backstep* >haRoot|Step out of the dance|You put a finger to the page to keep your place in the dance.
@haGate|After the wedding
: drift|The moor is full of people in wedding clothes shaking a fine grey dust off one another and looking for somewhere to go.
: sea|Far out at sea something square and white is turning over in the water.
: ash|A black gap in the heather that even the wind avoids.
: sleep !released|A good square house with a light in one window. You wonder how long it will be before it goes out.
: released|Someone has pinned a list of names to the door. There is a place at the bottom to sign up for an hour on a Sunday.
: deedKit !released|The chimneys point down the track. You can hear a man counting the feet that pass.
: deedPol !released|A wet window upstairs. On the sill a little pot of jam.
: deed !released|Through the dark windows you can see a tuft of hair billow out of the plaster and draw back again.
count end +hallFeather|Count heads with Noll|He won’t hold still long enough to be counted, but he gives you one of his feathers so he’ll be there in spirit. He tugs the hood out of your pocket. No more of that business.|Find Noll again on Houndfell.
talkKit end free0 +bread:3|Give Kit a hand with the baskets|He finds three loaves of wedding bread that didn’t go bad. “You may have the lot,” he says. “I’m never putting caraway in anything again.” Later you see him sitting on a stone unpicking the blue figures on his arm with a needle, as if it was embroidery.
talkPol end free1|Hold Polly’s looking glass|She takes a very long time to get ready. When she’s done she turns it so you can see the back of your head. There is a tiny white door there with the paint still wet. She scrapes it off with the back of her comb, and this hurts much worse than you’d think.
talkDad end free2|Ask Crook what he got for it|“A purse of gold in a pie,” says Crook. “My father spent his on an addition to the house. Then we had to make her longer.” He keeps staring at his hands. “I had thought to pay the lad’s debts out of mine.” He strips off his good coat and leaves it on the gate for her.
grave count dead0/dead1/dead2 -bread ~heart:2|Leave a loaf in the hollow of the wall|Next time you pass this way there will be crumbs and tiny footprints, and a little round hole in the top of the loaf like the hole you make with your thumb when you’re waiting at the baker’s for the change.
yard talkKit talkPol +coin:7 ~heart:2|Stand for the couple in the bakery yard|They marry in the space between the water butt and the shed, with a boy from the ferry to read the words. For dinner you have the eggs. Nine each, in a row on the flags. Three boiled, three fried and three little blown ones with sixpences in them.||A second wedding
trade talkKit dead1 ~craft:3 +bread:4|Help Kit open up again|You take the first batch out in the dark. He’s hired two girls to work the counter and he can hardly bear to hear them laughing together. By the end of the week he knows which one it is by the sound of her laugh and that helps a good deal.
record talkPol dead0 +ink:2|Witness Polly’s entry in the family book|She writes a whole page on him. A way of catching a spider, and the manner in which he slept. On the next page she writes down a recipe. The first loaf comes out rather well. She takes a slice and leaves the rest at the gate.
reckoning talkPol talkDad !silent|Help Polly put her father before the court|“They’ll take a year to get round to hanging me,” says Crook. “It’s how I’m going to spend the year that bothers me.” Polly comes to every sitting. She has become something of an authority on the ways and customs of houses.||The Crook inquest
silent talkPol talkDad !reckoning|Help them close up the book|Polly puts her father to work setting down everything he knows about the houses on Houndfell. He fills three books with a small cramped hand. There are thirteen more like Hare’s End. One of them has just had triplets.
latch* end &+hallLatch >still|Try the latch between the hares|A door opens on the bank of a river, among people in green carrying fruit. You step over a boot print full of deep black water.
@fell|Noll
rook &+hallFeather +gem|Give Noll his feather back|He comes down on your shoulder, puts the feather firmly back in your collar and coughs up a little red stone. “For the happy couple,” he says, and for a moment you feel the hairs on your cheek stand on end.
call* rook -bread +heal:6|Share a loaf with Noll|He takes the bigger piece. “On yer feet,” he says kindly. He waits for you to get up before he goes.
@coast|Jill Crook
: sea !coat|Someone has come in with the tide, carrying a little procession of crabs between her toes. A very old woman with two boots tied together over one shoulder.
coat sea 0h|Sit with Jill on the shingle|“I thought I would have got my strength back by now.” She opens and shuts the fingers of her left hand. “All that time I was up and down the stairs in two shakes. They’ve built a step up there in the front of the chandler’s that ought to shame a mason. I had to buy my lamp oil off a boy.”
glove coat -cloth +hallMitts ~craft:2|Stuff the toes of her boots|She rests an arm on your shoulder while you wind the cloth round her feet. There is plenty left over. She uses it to line a pair of old red mittens for you and puts them on your hands. “You take care. These things have to last you and most people only get one pair.”||The weight of a pair of hands
seat glove -wood ~heart:2 +oil:2|Put a bench outside the chandler’s|She has you sit and get up again and sit and get up again till you’ve got the height just right. At last she sits on the thing herself. “That’s the one,” she says. “Will you take this? I like going in there so much I’ve bought rather a lot of it.”
? end !count|Count heads at the wedding gate on Houndfell.
? !end back !wake|Find the three parts of Jill’s wedding in her memories in the wall at Hare’s End.
? !end back|Roll the house off Houndfell. The piper at the fair knows the steps.
%drift ${road} listen stone test front rules will ${clues} @haBake sole kit question turnfork @haFeast @haBed sole2 pol birds brush @haFeast @haKirk crook more blame1 @haFeast @haBake turnbar @haFeast @haBed take1 @haFeast @haKirk repay @haFeast lace drift count talkKit talkPol talkDad yard|Six knocks|#hall:drift #hall:wedding yard
%protect ${road} front will hook dummy dummy dummy dummy hook dummy hook dummy toGate return|Share the blows|chalk0 chalk1 chalk2 !dead0 !dead1 !dead2 @haFeast
%detour ${other} eye @haFair pins dance tune @haRoot @haByre lamb stick snow @haRoot @haForge wage pin old @haRoot ${truth} off again field rollN backstep field rollW rollE rollE rollW sea count|Piper and two dancers|dead2 free0 free1
%errors @green @market buy:salt @green @woods @fell @haGate front will ${clues} hook unhook ward @haKirk blame0 blame2 @haFeast @haBed brush take0 hook take2 take1 @haFeast ash count|The silver coats|fake0 fake2 free1 dead0 dead2
%tailors ${road} front will @haBed book brush take0 take2 @haFeast ash count silver promise @fell @woods @green @market buy:cloth buy:cloth tailors mirror mirror|Two more at tea|#hall:tailors dead1 @market
%unpick ${road} front will @haBed book brush take0 @haFeast unpick0 dummy dummy|The price of the hem|fake0 unpicked0 chalk0 !dead0
%ash ${road} front will guest ash count grave @fell rook call|Fire|#hall:ash dead0 dead1 dead2 grave call
%bridewall ${road} front will deedPol count|The weeping window|deedPol dead0 !dead1 dead2
%deed ${road} front rules will dummy dummy dummy dummy dummy deed count|Father takes the house|dead0 dead1 deed
%sleep ${other} ${memory} kitchen roof brother boy own wall boy wake sleep count talkKit talkPol talkDad yard silent|Another generation|#hall:wedding sleep yard silent
%sea ${other} ${memory} ${truth} field learn ${walk} sea count talkDad talkPol talkKit reckoning yard latch|The whole dance|#hall:sea #hall:wedding @still yard reckoning
%short ${other} ${memory} ${truth} field rollN rollE rollW sea count talkPol record|Leave after three steps|dead0 dead2 free1 record
%reset ${other} ${memory} ${truth} field ${steps('NSNSNSNSNSNSN')} reset rollN rollW rollE sea count talkKit trade|The mill only|free0 dead1 dead2 trade
%seat @green @market buy:wood buy:cloth @green @woods @fell @haGate back ${memory} ${truth} field ${walk} sea @fell @woods @green @market @quay @coast coat glove wear:hallMitts seat|On the shingle|+hallMitts seat
%tune path:past path:pastcourt ${road} front drink recall|The singer|free1 !free0
%vice path:past path:pastmill ${road} front drink recall|The millwright|free0 !free1
%reach path:past path:pastfield path:trainwild path:takebear ${other} ${memory} share ${truth} field rollW rollN reach|By hand|free0 reach
%babies ${born} gate button|Three new houses|#hall:triplets +hallCradle @hallHill
%release ${road} front will @haBed book brush take1 @haFeast @haKirk boots blame1 @haFeast @haBake pie @haFeast @haKirk hook repay @haFeast deedKit ${lastHinge} talkKit talkPol yard latch|The shop stays shut|#hall:wedding #hall:relieve !dead0 @still
%relieve ${other} ${memory} ${truth} sleep ${lastHinge} latch|Jill’s first Sunday|#hall:wedding #hall:relieve sleep @still
%steps ${fitted} doors pipN unpip takebeat1 pipE restartSteps ${pip('NNEENSW')} finishSteps|Pins and hinges|#hall:thirteen +hallHinge
%people ${homes} cross0 post postunder settleGhost cross2 post postglass settleGhost cross1 post postvine settleGhost crossing|Dot’s passengers|#hall:crosses @still
%loaf ${homes} room1 fold post poststill fold post postvine fold bake2 eathallSlice post poststill fold post postglass fold bake0 post postcoast fold post poststill fold post postcourt fold bake1|Three flavours|+hallSlice +herb +hallMoon +hallCrust #hall:master
%herd ${homes} post poststill room1 post postcoast room2 post posthigh cry0 post postsky cry1 room0 post postcourt room2 cry2 door enterRoom|Calling the lost cattle|+hallBull #hall:bull @hallRooms
`,{
  needs:['path'],
  guide:{at:'fell',text:'At the wedding gate, go in to save the bride and her family or find a way into the walls.'},
  enrich:{
    hallCradle:{slot:'tool',tags:'wood tool',traits:{haul:2,focus:1}},
    hallHinge:{slot:'charm',tags:'iron metal',traits:{spirit:2,craft:1}},
    hallShell:{slot:'back',tags:'shell boat',traits:{sail:3,rain:2}},
    hallBull:{slot:'mount',traits:{might:3,haul:3}},
    hallCrust:{tags:'bread grain food'},hallMoon:{tags:'bread food'},hallSlice:{tags:'bread herb food'},
    hallMitts:{slot:'hand',tags:'cloth garment wool red',traits:{warmth:2,guard:1,haul:1}},
    hallLatch:{slot:'offhand',tags:'brass metal tool',traits:{spirit:1,focus:1}},
    hallFeather:{slot:'charm',tags:'feather black',traits:{sight:1}}
  },
  scene(c) {
    const {at,f}=c
    if(at==='hallRooms')return pantryText(c)
    if(at==='hallHill')return litterScene(c)
    if(at==='haRoll') return mapText(f)
    if(at==='haRoot' && f.wage && f.lamb && f.pins && !f.wake)
      return f.recalled===3?'You remember the whole of it.': ['Who carried the lime?','Who closed the wall?','Who fetched the parson?'][f.recalled||0]
    if(at==='haGate' && f.end) return [news(f),f.count&&!f.silver&&loose(f).length?'Noll is still counting.':'',litterScene(c)].filter(Boolean).join('\n')
    if(![...wings,'haFeast'].includes(at)) return
    const i=toll(f)
    const text=[news(f)]
    if(at==='haFeast'&&loose(f).length)text.push('Runaway reflections at the door · '+loose(f).join(' and ')+'. '+(f.will?'Unpick a ribbon to erase a captive’s mark or let its owner escape.':'Read the marriage articles to learn how to use a ribbon.'))
    if (wedding.some((_,j)=>waiting(f,j))) text.push('Only actions marked “Knock” move her. After each she touches one in order — Kit, Polly, Crook, repeat. Second touch kills. Next — '+wedding[i]+(!waiting(f,i)?' (empty)':f.hook?' (you take '+hookLoss(c)+' damage)':f.ward?' (protected)':f.substitute?' (touches covered — '+f.substitute+')':f['chalk'+i]?' (fatal unless freed or protected)':' (first touch)')+'.')
    if(at==='haBake'&&waiting(f,0)) text.push('Dogs from left to right — '+[4,2,1].map(bit=>((f.dogs??5)&bit)?'teeth out':'asleep').join(', ')+'. Each lever reverses two dogs.')
    if(at==='haBed'&&waiting(f,1)&&f.show) text.push(mirrors(f))
    if(at==='haKirk'&&waiting(f,2)&&f.named) text.push('The trumpet is hungry. '+(f.pie?'You feel the weight of the purse in your pocket.':'A trail of crumbs leads to the kitchen.'))
    return text.join('\n\n')
  },
  journal(c) {
    const f=c.f
    const trail=track(c)
    if(trail)return trail
    if(f.end&&f.count&&!f.tailors&&loose(f).length)return news(f)+'. '+(f.promise?'Bring '+loose(f).length+' cloth to Cloth Market for the other brides.':f.silver?'Offer work to the other brides at the wedding gate.':'Count again with Noll at the wedding gate.')
    if(f.end && f.count) {
      const person=residents[tenant(f)],report=news(f)+'. '
      if(f.released)return report+'The neighbours take turns at Hare’s End.'
      if(person&&f.thirteen)return report+'The thirteenth hinge could set '+person+' free at the wedding gate.'
      if(person)return report+person+' still holds up Hare’s End.'
      return report+(f.sea?'Look for Jill at Shingle Bay.':f.drift?'Jill walks the hills.':'Hare’s End is burnt.')
    }
    if(f.front&&!f.end) return news(f)+'. '+(wedding.some((_,i)=>waiting(f,i))?'Next bell after a knock — '+wedding[toll(f)]+'. ':'')+'Settle the wedding at the high table in Hare’s End on Houndfell.'
  },
  actions(c,add) {
    const {at,f}=c
    if(at==='haGate'&&f.end)lastDoor(c,add)
    if(at==='haGate'||at==='hallHill')litterActions(c,add)
    if(f.thirteen)pantry(c,add)
    if(at==='hallRooms'||at==='hallHill')lunch(c,add)
    if(at==='haGate'||at==='haFeast'||at==='market')silver(c,add)
    if(at==='haRoot'&&f.wage&&f.lamb&&f.pins&&!f.wake) memories(c,add)
    if(at==='haRoot'&&f.eye&&!f.share&&['hand','house','oath','oracle','bear','clock'].includes(c.job))
      add('share','Show Jill the use of your hands',{hours:0,hint:'Remember how to move a person without rolling the house. One chance at a rescue in the nine fields.'},()=>{
        f.share=c.job
        c.log({
          hand:'You know the weight of a head well enough to take it with one palm. “Let me do that,” she says. You can feel a hand the size of a millpond moving gently under the back of your skull.',
          house:'You make the motion of holding back a door so someone can come through with both hands full. A whole section of wall leans back to show you she understands.',
          oath:'You lift two fingers. After a pause two tall black objects rise out of the fell. They come a little way towards each other, close enough to hold a body between them.',
          oracle:'You show her how you can roll the bones of one person in your fist without disturbing the bones of another. A faint thunder. She has taken up some men and put them down again.',
          bear:'You let her in under the weight of your winter sleep. When you come to, you’re holding the roof up with a single hand and she’s flexing her free fingers against the sky.',
          clock:'You trace the little wheel that frees a single tooth and locks the whole train in place behind it. She turns one glass eye in its socket to watch how you do it.'
        }[f.share])
      })
    if(at==='haRoll') dance(c,add)
    if(![...wings,'haFeast'].includes(at)) return
    const i=toll(f), group='The bells'
    const knock=(id,label,hint,act)=>{
      const warning = !waiting(f,i)?'Empty room.':f.hook?'You take '+hookLoss(c)+' damage unless you free '+wedding[i]+'.':f.ward?'Noll protects the next victim.':f.substitute?'The next touch is covered.':f['chalk'+i]?wedding[i]+' dies unless freed this turn!':wedding[i]+' will be marked unless freed.'
      add(id,label+' · Knock',{group:'Break the spell',hint:hint+' '+warning},()=>{act();ring(c)})
    }
    if(waiting(f,i)&&!f.ward&&!f.hook){
      add('hook','Take the next touch yourself',{group,hours:0,hint:'Protect '+wedding[i]+'. Lose '+hookLoss(c)+' health on the next knock unless they escape.'},()=>{
        f.hook=1;c.log('You slip a hand through the nearest bell pull. The nice soft velvet gives way beneath your fingers and you find the hook.')
      })
      add('ward','Salt the rook’s tongue',{group,hours:0,cost:{salt:1},hint:'Prevent the next touch. Lasts until needed.'},()=>{
        f.ward=1;c.log('“A little more on the left,” says Noll. He fluffs out until he is a perfect sphere.')
      })
    }
    if(f.hook) add('unhook','Ease your hand out',{group,hours:0},()=>{
      delete f.hook;c.log('The hook leaves a dent like a wedding ring.')
    })
    if(at==='haFeast') {
      toast(c,add)
      if(wedding.some((_,j)=>waiting(f,j))) knock('dummy','Ring for service','Pass a turn.',()=>c.log('Somewhere a chair legs it down a flight of stairs.'))
      if(f.will)transfer(c,add)
    }
    if(at==='haBake'&&waiting(f,0)) {
      if(f.pet&&(c.rank('craft')>=3||c.trait('might')>=2||c.wears('knife')&&c.rank('craft')>=2))
        knock('ratchet','Lift the pawl off the chain','Release all three dogs at once.',()=>{
          c.log('You let the pump do most of the work. The pawl lifts. Six iron eyes look your way at once.')
          safe(c,0)
        })
      for(const [key,name,bits] of [['fork','long',6],['bar','short',3]]) if(f[key])
        knock('turn'+key,'Turn the '+name+' lever',bits===6?'Reverse left and middle.':'Reverse middle and right.',()=>{
          f.dogs=(f.dogs??5)^bits
          c.log('Two little clickings of teeth like the noise you make with your tongue to call a horse.')
          if(!f.dogs) safe(c,0)
        })
    }
    if(at==='haBed'&&waiting(f,1)&&f.book) {
      if(f.birds&&(c.rank('heart')>=3||c.trait('sight')>=2||c.done('grief:wake')))
        knock('jam','Answer the jam-paper call','Find Polly by the sound only Noll knows.',()=>{
          c.log('You get it on the third try. Suddenly there is a hand fluttering between your two cupped hands, and then a face.')
          safe(c,1)
        })
      if(!f.show) knock('brush','Brush the glass with the feather','Let Noll pass.',()=>{
        f.show=1; f.trueGirl=c.rand(3)
        c.log('Noll slips in sideways. On the other side an appalling commotion breaks out. When the skirts settle he has become three birds. '+mirrors(f))
      })
      else colours.forEach((col,j)=>{
        if(!f['fake'+j]) knock('take'+j,'Pull the '+col+' ribbon','Bring her through.',()=>{
          if(f.trueGirl===j) safe(c,1)
          else {
            f['fake'+j]=1
            c.log('Out comes a coat of silver the size and shape of a girl. It crumples on the floor with a cry of terrible joy and is away under the door. You are quite sure you have done a bad thing.')
          }
        })
      })
    }
    if(at==='haKirk'&&waiting(f,2)&&f.boots) {
      if(f.more&&(c.rank('lore')>=3||c.trait('spirit')>=2||c.done('dream:child')))
        knock('appeal','Offer the boy’s testimony','Invoke the living witness rule to free Crook.',()=>{
          c.log('“A witness must be of sound body and able to point a finger.” The slab shudders. You have the words right. Now he has to come out to name the man who laid it.')
          safe(c,2)
        })
      if(!f.named) {
        for(const [j,who] of ['Crook','the parson','Jill'].entries()) if(!f['innocent'+j])
          knock('blame'+j,'Name '+who,'Who shut the wall?',()=>{
            if(j===1) {
              f.named=1;c.log('The gold comes back onto the teeth of the wives. The trumpet opens a little wider. “AND MY MONEY?”')
            } else {
              f['innocent'+j]=1;c.log('The sound comes out the wrong way round. A protesting hand goes up from under the slab.')
            }
          })
      } else {
        if(f.pie) knock('repay','Pour the purse down the trumpet','Refund the wedding money.',()=>{
          c.log('The last coin comes spinning up again. You bite it and it turns into a little round wafer.')
          safe(c,2)
        })
        if(c.rank('guile')>=2) knock('forge','Pass off a brass button','Trick the house with a bit of sleight of hand.',()=>{
          c.log('You set the button spinning on the lip of the trumpet. So long as one side stays in view it will keep on paying.')
          safe(c,2)
        })
      }
    }
  },
  // Endings all move to the gate in positive time. Finalize once, even on departure.
  tick(c) {
    const {f}=c
    if(!f.end||f.settled) return
    f.settled=1
    for(let i=0;i<3;i++) if(waiting(f,i)&&i!==tenant(f)){
      f['dead'+i]=1
      c.log(lastWords(f,i)+' '+wedding[i]+' is dead.')
    }
    if(f.free0&&f.free1&&f.free2) c.mark('wedding','All three out of Hare’s End')
  }
})

function mirrors(f) {
  return colours.flatMap((col,i)=>f['fake'+i]?[]:[col+' ribbon — '+['a white bird and a black shadow','a black bird and a white shadow','a red bird and a red shadow'][(i-f.trueGirl+3)%3]]).join('. ')+'. Noll’s true colour is black.'
}

function memories(c,add) {
  const {f}=c, group='Set the memory right'
  const names=['Jill','The parson','Crook']
  const k=f.recalled||0
  if(k===3) return add('wake','Stand up in the wall',{group},()=>{
    f.wake=1;c.xp('lore',3)
    c.log('Your whole length comes back to you. As a girl you were half a head taller than any of the boys. Now when you straighten your back the chimneys go up into the clean air above the weather. You can see all the way to the sea.')
  })
  for(const i of [2,0,1]) if(i>=k) add(['own','wall','boy'][i],names[i],{group,hours:0},()=>{
    if(i===k) {
      f.recalled=k+1
      c.log(['The skin of your palms peels off like a pair of gloves. Underneath are two perfectly good hands.','All that time he was asking for a piece of pie. You remember your tongue and find you have a great many things to say with it.','Your brother running in the oversized boots. You remember mine, mine, mine as his little heels come down. Under the cellar floor your toes begin to uncurl.'][i])
    } else {
      f.recalled=0
      c.log('You get to the other end of the memory and there is a brick in the way. Go back to the lime. Think about the girl who paid in pins.')
    }
  })
}

function dance(c,add) {
  const {f}=c, b=f.board||start, group='Roll Hare’s End'
  const local=drops.findIndex(([t],j)=>t===tile(b)&&waiting(f,j))
  if(local>=0&&f.share&&!f.reach)add('reach','Take '+wedding[local]+' out by hand',{group,hint:'Rescue here regardless of which room is down. Once per dance.'},()=>{
    f.reach=true
    c.log('The first time she goes in too deep. On the second try you can feel the little hot beating thing between her fingers.')
    safe(c,local)
  })
  if(b.path.length<13&&!f.swivel&&f.pin&&(c.rank('craft')>=2||c.rank('lore')>=3||c.trait('focus')>=2))
    add('hinge','Swing the house on the bent pin',{group,hint:'Once per dance. Turn a half circle without using a step. Top and bottom stay put.'},()=>{
      f.swivel=true
      f.board={...b,cube:[0,1,5,4,3,2].map(i=>b.cube[i]).join('')}
      c.log('The grass goes flat in a wide arc. The road is behind you now. In the fields nearby, hats and haystacks hang a moment longer in the air.')
    })
  if(b.path.length<13) for(const way of ways){
    const dest=roll(b,way)
    if(dest.x<0||dest.x>2||dest.y<0||dest.y>2) continue
    const i=landing(dest), save=i>=0&&!f['free'+i]
    add('roll'+way[0][0],way[0]+' to '+fields[tile(dest)]+' · '+face[dest.cube[1]]+' down',{group,hint:save?'Bring out '+wedding[i]+'.':''},()=>{
      f.begun=1; f.board=dest
      c.log([
        'You put a hand on the sails to steady yourself. They keep going and take the nail off your thumb.',
        'A cold salt mouth opens in the cliff. The wedding guests take a breath together.',
        'The pears come pelting down like little green fists.',
        'As you go over the field each ear of rye gives a short shrill scream.',
        'The warm hollow where you used to sit. There is a little white growth like a nest of teeth in the middle of it.',
        'Flax winds about your ankles. Tiny faces look up from the flowers.',
        'A great suck of mud. For one terrible instant you are standing on the shoulders of another woman.',
        'An arm comes out of the ground and waves. You wave back.',
        'The sheep climb up one another’s backs to see you go by.'
      ][tile(dest)])
      if(save) safe(c,i)
      if(dest.path.length===13&&tile(dest)!==1) c.log('Your feet set hard. You’ll have to go back to the start of the dance.')
    })
  }
  if(b.path.length||f.swivel) add('reset','Begin the dance again',{group,hours:0,hint:'Return to Hill. Put everyone back inside for another try.'},()=>{
    delete f.swivel;delete f.reach
    delete f.board
    for(let i=0;i<3;i++){
      if(f['free'+i]) f['practised'+i]=1
      delete f['free'+i]
    }
    c.log('You reel the last few moments back into you. Your guests come home like teeth into a socket. You set your feet in the hollow of the hill.')
  })
  if(tile(b)===1) {
    const list=wedding.filter((_,i)=>!f['free'+i])
    add('sea','Take the house out to sea',{group,hint:list.length?'Ends the wedding. Left inside to drown — '+list.join(', ')+'.':'Ends the wedding. All three live.'},()=>{
      f.end=f.sea=1
      c.give('hallLatch');c.mark('sea','Returned Hare’s End to the sea')
      c.log('You bend the knee and down rush the guests with the hounds and the horses, the white cloths blowing out like sails. One more step. The weight rolls off your back. For a while you can see the house looking up from under the waves, all those little windows blinking at you.\n\nYou stand in the shallows in your own good stockings. The water comes halfway up your calves. You are the height of a tall girl again.\n\nNoll whips the hood off your head. Off in the distance a woman in her seventies is running along the beach in huge red boots. You have the latch fast in your hand.')
      c.move('haGate')
    })
  }
}
