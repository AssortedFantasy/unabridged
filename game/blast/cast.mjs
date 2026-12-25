// The cast look at the actual outfit on the beat, including clothes
// changed during a fall. No gear is destroyed. The player gets one
// professional intervention on the hill and one old acquaintance at lunch.
export const items={
  blastBoots:{name:'Spurred dancing clogs',desc:'Thick wooden soles and two spurs that whistle when you kneel.',slot:'feet',tags:'boot wood shoe',traits:{might:1},value:4},
  blastHat:{name:'Wide custard hat',desc:'An inverted pie dish with an excellent brim. Will take the first falling object on the course.',slot:'head',tags:'iron hat bowl',traits:{rain:1},value:4},
  blastFrock:{name:'The six-yard train',desc:'An elaborate detachable arse in pink satin. The middle two yards are mostly bow.',slot:'back',tags:'cloth silk cape court',traits:{speech:1},value:5},
  blastMail:{name:'Jockey’s belly gong',desc:'A brass disc on a leather strap. Hard to ding and impossible to muffle.',slot:'body',tags:'armor brass metal',traits:{guard:1},value:6},
  blastSeat:{name:'Laurel bog seat',desc:'Both leaves point forwards. Somebody has put a cushion on the wrong side.',slot:'head',tags:'wood hat trophy',traits:{guard:1,speed:2,speech:1},value:22},
  blastDuck:{name:'Decoy gentleman',desc:'A stuffed mallard with a monocle and a mouth full of somebody’s gold teeth.',slot:'offhand',tags:'feather trophy',traits:{guile:1,luck:2},value:19},
  blastHorse:{name:'Business, in person',desc:'A fast, exceptionally bad-tempered racehorse. She can lip-read. Don’t let her see you talking about her.',slot:'mount',tags:'animal horse',traits:{speed:3,haul:2,might:1},value:55},
  blastFlute:{name:'Trouser whistle',desc:'A small reed instrument operated by misjudging lunch.',slot:'charm',tags:'reed instrument',traits:{stealth:2,guile:1},value:16},
  blastChain:{name:'Flushing chain of office',desc:'One end in solid gold. The other end is out of sight, for which you should be grateful.',slot:'tool',tags:'gold metal',traits:{haul:3,luck:2},value:25}
}
export function clothes(c){
  const z=c.state.gear
  const get=k=>c.items[z[k]]
  const tag=(k,...names)=>get(k)?.tags.some(x=>names.includes(x))
  const iron=!!(tag('body','armor','armour','metal','iron','plate','brass')||get('body')?.traits?.guard)
  const boot=!!(tag('feet','boot','shoe','wood')||get('feet')?.traits?.might)
  const fancy=!!(tag('body','court','robe','dress','silk','uniform')||tag('back','court','silk'))
  const sail=!!(tag('back','cape','cloak','cloth','blanket','ribbon','wing','sail','garment')||get('back')?.traits?.sail)
  const quiet=!!(tag('body','felt','wool','padding')||tag('feet','sock','hose')||tag('back','blanket','bedding')||c.trait('stealth')>=2)
  return {iron,boot,fancy,sail,quiet,hat:get('head')?.name||'',mount:get('mount')?.name||'',name:k=>get(k)?.name||''}
}
export function card(c){
  const q=clothes(c),b=[]
  if(q.iron)b.push('armour dulls crashes, rings at lunch')
  if(q.boot)b.push('shod brake')
  if(q.fancy)b.push('high table welcome')
  if(q.sail)b.push('back sail extends jumps')
  if(q.quiet)b.push('muffled by 1')
  if(q.hat&&!c.f.race?.dented)b.push('head catch')
  if(q.mount)b.push('mounted start')
  return b.join(' · ')||'Plain clothes. No special treatment.'
}
// A professional move replaces one choice on the hill. Changes are applied
// before the collision. air skips a lane impact. A negative pace brakes.
export const jobs={
  ward:['Shield-bearer','Make a roof',{guard:2,gas:2},
    '“SHIELDS!” you shout. Instantly six retired infantrymen behind the beer tent get under the table. You wrench the door off its hinges and hold it in front of you. Painted on the other side in a very careful hand is a complete set of instructions for shitting.',
    'The infantrymen are still under the table. One gives you a little nod.'],
  wolf:['Outrider','Whistle up a spare',{speed:2,air:1,lead:2},
    'You give the whistle for a remount. An excellent little grey comes up on the inside, sees where you propose to sit and goes clean under the privy without breaking stride. You jump the next obstacle on the back of the roof.',
    'The little grey is back. She has brought a friend to see.'],
  edge:['Sword for hire','Take a contract on the brake',{speed:3,breaks:1,tip:4},
    'A fat man offers you fourpence to kill the brake. You draw, slash, salute him and take the money, all without getting up. He has an identical privy on the next hill. You have killed the wrong brake.',
    'Across the valley a second small brown house is beginning to move.'],
  folio:['Copyist','Forge a second finish',{lead:4,gas:1},
    'With a stump of chalk and a lifetime of practice you put a finish line in the road behind you. Rollo sits up in the stirrups to wave. Business goes on at speed. They part company from the neck down.',
    'Somebody has brought a photograph of the false finish. In it Rollo is already taking his gloves off.'],
  oracle:['Reader of bones','Roll the knuckles',{air:2,scandal:2},
    'You throw the knuckles. Bad. You throw again. Much worse. On the third throw the bones catch up with you from behind, slip under both wheels and predict a very short period of flight.',
    'All five knuckles lie in a straight line, spelling out a prediction you have already made for yourself.'],
  glass:['Optician','Enlarge the horse’s arse',{lead:3,speed:1},
    'You hold up the strongest glass in the case. Rollo, looking back through it, sees a privy the size of a castle bearing down upon him and tries to ride up a wall. Business manages three steps.',
    'Business is walking sideways to make absolutely certain she is the size she remembers.'],
  waste:['Rag picker','Hook the washing',{guard:1,loot:'pants',tip:3},
    'On the end of your hook comes a pair of immense white drawers. They are full of small change, as if somebody were expecting to have to pay for the next few inches.',
    'A voice in the crowd would very much like to buy its trousers back.'],
  join:['Joiner','Turn the door into a ramp',{air:2,speed:1,breaks:1},
    'Two pegs, one mortise. You have been doing it since you were nine. What you have never done before is fit a door to a house that is catching up with you.',
    'Even after all that, the door closes beautifully.'],
  clock:['Maker of small hours','Take a second run at the last second',{lead:2,air:1,gas:-2},
    'The hand of your watch goes back one mark. There is a brisk little interval in which you are both about to fart and listening to the fart you were about to do. You make use of it to stand up.',
    'At the back of the crowd the previous you is still trying to put its watch away.'],
  palm:['Cutpurse','Pick Rollo’s pocket',{tip:7,scandal:3,loot:'purse'},
    'You reach across, dip two fingers and have the whole pocket off him in the approved manner. Rollo has had it sewn through to his drawers. A long white flag breaks out behind the horse.',
    'Rollo puts his hand in what used to be his pocket and touches a startled stranger.'],
  barter:['Factor','Sell Rollo the racing line',{lead:3,tip:5},
    'You bite the money, point at a fine wide opening between two red posts and wait. Rollo takes it at full gallop. “Ooh,” says a voice from inside a sedan chair.',
    'A footman is trying to work out how far the passenger owes for a ride at that speed.'],
  salt:['Smuggler','Drop through the false bottom',{air:1,loot:'ham',scandal:2},
    'You give the panel the usual two smart knocks. It swings under you. In the gap are forty pounds of contraband ham and a very pale man with a customs badge. “I’ve waited eight hours to do that,” he says.',
    'The customs man looks as if he would accept almost any account of where the ham has been.'],
  field:['Gleaner','Catch a passing sheaf',{guard:2,gas:1,loot:'hay'},
    'You recognise the last good straw on the load, grab it at the base and pull. The stack unrolls behind you. Somewhere in it a man wakes very suddenly and calls out a woman’s name.',
    'A woman with straw in her hair has been following the race one hedge back.'],
  bear:['Winter sleeper','Go completely limp',{guard:3,speed:-1,gas:3},
    'You put your head on your knees. The last thing you hear before you fall asleep is an indignant man asking why the hell he has been paying you to sit there. You wake to find somebody has put a penny on each eyelid.',
    'Two women in black are having a furious row over the price of a wreath.'],
  ford:['River guide','Pole the gutter',{speed:2,air:1,loot:'fish'},
    'You find the deep channel by the colour of the water and take the bend on the tip of a long pole. A fish jumps into the privy. It looks round. It jumps straight back out. You catch it on the rebound.',
    'You have a passenger who will not be paying for his return fare.'],
  hand:['Surgeon’s mate','Tie off the offending end',{gas:-5,guard:2},
    'You reach down with a strip of linen and make a neat running knot in the bag beneath the seat. For one terrible moment the patient squeals. You have sewn a passing tenor to the privy.',
    'The tenor gets his breath back and gives you the high note in instalments.'],
  house:['Keeper of open doors','Call for a through passage',{lead:2,air:1,gas:1},
    '“MAKE WAY IN THE HOUSE!” A whole row of front doors swings open. The back doors take a little longer. At the third house somebody has anticipated your needs to the extent of laying out a small pile of torn newspaper.',
    'On the landing behind you a householder is still waiting to be thanked for having you.'],
  oath:['Witness','Swear the horse started early',{lead:5,scandal:1},
    'You stand up on the seat, put two fingers on the racing paper and swear you saw the horse leave before the gun. Nobody has a gun. In the ensuing discussion you pass the horse.',
    'The starter is holding up both hands to demonstrate what he has in them.'],
  none:['First day on the job','Pull the string marked STAFF',{speed:1,air:1,loot:'brush'},
    'A small door opens. On the other side is a man in a brown apron astride a bicycle, pedalling like buggery. He sees you. You see him. He hands you a brush and shuts the door.',
    'A little brown bicycle overtakes you on the inside.']
}
export const calling=c=>jobs[c.job]||jobs.none
// Past changes who recognises the player, the first reception, the
// mid-lunch intervention and the callback once the crowd is assembled.
export const old={
 siege:['The old bugler','You know that bastard. At the siege he used to put his horn against the end of your bed and blow reveille. He is on the near side with a trumpet already to his lips.',
   'Give the signal to lie down',{cover:5,lead:2},'The bugler sounds the old warning. The entire top table dives for the tile floor. The trumpet, pointing up, receives a hot potato and keeps blowing for several seconds after its owner has stopped.',
   'The bugler, now in possession of his potato, plays you in with a long, low chip.'],
 chart:['Your first customer','A little man in a travelling cloak recognises the person who sold him the map. “It said an easy walk!” He points at his feet. On each is a boot with the whole of the road showing through it.',
   'Fold the hall along the dotted line',{skip:1,loot:'cake'},'You go back to your earliest training. Thumb on a corner, turn, crease, press. Two hundred people arrive suddenly at the pudding. One of the trumpeters starts the verse about going home.',
   'The traveller unfolds his map. A dinner roll drops out of it from a great height.'],
 mill:['The master’s big lad','The lad who used to pull your apron strings is now twelve stone of red silk and pomade, sitting on a revolving stand because he thought it was a chair. He is on his second revolution.',
   'Reverse the turntable',{cover:4,loot:'ham'},'The trick you used to do in the old shop works just as well here. The man stops. The suit goes round once more, unscrews at the waist and slides down the pole.',
   'The lad is coming slowly to a stop in the open air. He has been sick into his own jacket pocket.'],
 cell:['The brute with the list','At the high table, the man who read out the charges against you. The face, the hair, the lovely clear ringing voice are just the same. He is using it to ask the woman next to him if she is going to finish her gravy.',
   'Call out an even worse charge',{scandal:4,cover:4},'“That man there,” you say in his exact voice, “once got his knob caught in a harp.” The woman beside him turns, fork in hand. “Which harp?”',
   'The harpist has taken the precaution of moving his stool well to the left.'],
 field:['The harvest bull','There is one familiar face at the top table. Big brown eyes. Wide nostrils. They have put a wreath of parsley round the horns. The animal that kicked the side out of your last good barn is here to be won in a raffle.',
   'Call him by the name he knows',{speed:2,cover:6,breaks:1},'“OH YOU GREAT THICK CUNT!” The bull, who has not heard his full name since the harvest, comes straight across the tables to you.',
   'The bull wins the raffle. He has eaten all the other tickets.'],
 court:['The man who held the music','At the keyboard is the little fat organist who played at that wedding. You are absolutely certain he recognises you. He has turned the little mirror over the keys to give him a better view of your arse.',
   'Take the very high part',{cover:7,scandal:2},'The organist hits a chord. You go up through the nose to a note most commonly heard when a small dog is shut in a folding bed. The organist takes both hands off the keys and makes a great show of folding them.',
   'Somebody has put a saucer under the organ to catch the rest of the note.'],
 none:['A man who thinks you are Alan','“Alan!” An enormous red man in a tight suit is waving both knives at you. “Alan! It’s me!”',
   'Be Alan',{cover:3,loot:'purse'},'“What do you owe me?” you ask. He palms you a small purse, leans right up to your ear and says, “I’ve put the other one in the well.”',
   'The real Alan arrives. He and the red man go very still.']
}
export const acquaintance=c=>old[c.past]||old.none
export function entrance(c){
  if(c.done('lists:champion'))return 'They recognise the champion of the lists. A squire comes running with your lance. There is a delicate pause while he finds somewhere to put it.'
  if(c.done('engineer:marshal'))return '“Give them room,” cries a railwayman. “They know how to stop one of these.”'
  if(c.done('wright:hand'))return 'The men from the mill recognise the person who rebuilt their brake. They give one sharp, delighted bark of laughter each.'
  if(c.done('inn:champion'))return 'The dicers have seen you take a whole table before. They wait to see what you do with the rest of the furniture.'
  if(c.done('sail:pilot'))return 'A pilot at the rail recognises your face and then, with even greater certainty, your stern.'
  if(c.done('heist:crown'))return 'A man at the back recognises you from a small drawing with a very large number under it. He asks his friend to help him catch the privy.'
  if(c.state.identity?.anon)return 'Your attempt to remain anonymous is going very well. Three men are pointing and calling you Alan.'
  if(c.fame>=12)return 'A group of people who have followed your entire career are drafting an open letter asking you to stop.'
  return '“Is that '+c.name+'?” asks a bloke in the front row. His wife looks over his shoulder. “That depends. Which end?”'
}
