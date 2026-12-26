// school:friend0..3. Each pupil has their own errand in the Cantons or
// on the old roads. Routes remain available to former students at reunions.
import {bond,pupils,year,enrolled,slip,score,rankOf} from './common.mjs'
export const socialDefaults=()=>({
  friend:[[],[],[],[]],errand:['','','',''],met:[0,0,0,0],partner:-1,
  lunch:0,study:[0,0,0,0],vow:-1
})
export const friendItems={
  scShoes:{name:'Kit’s walking shoes',desc:'Designed for very quiet funerals. In Gaolbreaking they let you slip past a patrol without spending your draught.',slot:'feet',traits:{stealth:2,speed:1},tags:'garment leather'},
  scParcel:{name:'The red postal bag',desc:'A round trip to Lorn in two folds of a letter. Take the night post between St Virga’s and the Free City.',slot:'back',traits:{rain:1,haul:2},tags:'canvas'},
  scWhistle:{name:'Forewoman’s whistle',desc:'From Malva. Call a working party at Copper Delve to help with the iron.',slot:'charm',traits:{dig:2,speech:1}},
  scBox:{name:'Odo’s lunch box',desc:'Inlaid with alder and horn. Odo leaves two packed lunches at St Virga’s for you every morning.',slot:'offhand',traits:{vigor:4,heart:1}}
}
const schedules=[
  ['Chapel loft','Scullery','Belfry','Under the pear tree'],
  ['Letter office','Sorting room','Under the pear tree','Chapel loft'],
  ['Stables','Joinery','Belfry','Joinery'],
  ['Scullery','Under the pear tree','Anatomy theatre','Letter office']
]
const times=['6–10','10–14','14–18','18–22']
const shift=c=>Math.floor((c.time-6)/4)
export const where=(c,i)=>schedules[i][shift(c)]||'Asleep'
const standing=n=>n<0?'at odds':n===0?'acquaintance':n<3?'friendly':n<5?'friend':'confidant'
const notes=[
  ['Kit Sloe, professional chief mourner','Kit has made off with a small funeral biscuit. She eats very slowly, reading all the names in the icing as she goes.',
    'At practice she can make a whole hall cry by putting on a pair of gloves. Just once, at the sight of a man getting into the wrong carriage, you see her laugh until she has to sit down.',
    'Kit keeps the left shoe of every pair she wears through. Today she lets you turn the oldest over. A tiny map of a city runs through the cracks in the sole.',
    '“Do you ever think,” Kit says into your shoulder, “how many people would give everything they have to be bored one more afternoon?” You spend it watching the shirt pins rust on the line.'],
  ['Sedge Roe, ransom secretary','A small man in a huge jacket is exercising a pigeon on a long string. “She’s supposed to come home,” he says. “We’re still discussing where that is.”',
    'Sedge has a knack for folding a letter so it opens three times, once for a parent, once for a thief and once for the person it was really meant for.',
    'You are entrusted with the management of the pigeon. She settles in your hair, where she falls fast asleep. “Well,” Sedge says. “That’s one question answered.”',
    'Sometimes the two of you take down absurd dictation from one another, pass the letters out the window on fishing lines, then go outside and open them as if they were a tremendous surprise.'],
  ['Malva Glass, prison architect','Malva stands six feet two in her stocking soles. Her pockets are full of little squares of toast cut to the exact size of the windows in her father’s gaol.',
    'An argument over load-bearing arches ends with the two of you lying under the same table on your backs and kicking different legs.',
    'Malva takes you up above the dovecote. From here the river looks like a leash on the moon. “Need a bit of room,” she says. She takes you up here quite often now.',
    'She draws a house. Her own key hangs by the door in the picture. You get to choose where to hang yours.'],
  ['Odo Pith, assistant headsman','Odo puts a brown paper bag on a stool. “Please don’t sit on my mother.” Inside is a very small urn and a very large apple.',
    'You peel an apple in one long strip. Odo lays it out on the desk in the shape of a question mark. It’s a very fair likeness of your tutor.',
    'Odo takes the urn down from the mantel at night. He seems happy to have you mind it while he looks for his slippers.',
    'You tell Odo about the hedge knight’s boots. Together you draw up a list of things least likely to desert a person. At the head, by a wide margin, comes an unfinished quarrel.']
]
// Each pair of answers changes the next conversation, and the eventual
// standing or destination of an NPC. Letter order • first answer, second,
// errand in the world, final decision.
const arcs=[
  {
    starts:[
      '“Do you recognise that walk?” Kit sets two fingers on the mantel and walks them along. Left, right, hesitate. “My brother Ned. They hanged him in the fruit market last spring. That was him on the road this morning.”',
      'Kit slides two wet shoes under your bed. One has a stone sewn into the heel. “Found them behind the laundry.”',
      'Kit has found Ned’s new home. The green paint shines on the door. Behind it you can hear children practising their scales. He has a family now. Kit has a fistful of gravel to throw at the window.'
    ],
    choices:[
      [['Walk the wall with her','You go up and down the vineyard wall until she’s got the trick of the hesitation. One foot always waits for permission.',1],['Go through the death notices','You find the notice between the price of onions and a picture of a cat. Kit clips it out, very carefully leaving the ears on the cat.',0]],
      [['Try on the shoes','The little weight brings you up short every other step. From a distance you would pass for Ned. Kit goes very white.',1],['Trace the cobbler','The maker’s mark is a gravy stain in the shape of the River Orr. You happen to know just where to find him.',1]],
      [['Knock in her stead','A woman with sleeves rolled up to her elbows comes out. “She’s here?” A chair is brought out. Then another. Ned sits on the step and begins, several times, with the words “I was afraid.”',2],['Leave Ned the walking shoes','Every spring a parcel comes for Kit. It always contains exactly what she wanted at some point five or six years earlier. This year, for instance, a very large magnifying glass.',1]]
    ],
    follow:[
      ['“If we put the stone in the other heel can we turn him round and walk him home?”','The date of manufacture, embossed inside, is two months after the hanging.'],
      ['She asks you to walk up to the house with her, in step.','The cobbler’s girl is out on the step eating a peach. She waves.']
    ],
    place:'market',title:'Visit Kit’s cobbler at Cloth Market',
    trip:[['Ask about the weighted heel','The cobbler points at the street. Under every market stall is a white square. “On hanging days the actors stand on those. For the witnesses.” He shows you a bill made out to St Virga’s.',1],
      ['Buy Ned’s address for Kit','The man writes in the dust with a toe and blots it out as soon as you have read it. Among the receipts the same name occurs over and over. St Virga’s.',2]],
    cost:{coin:2}, clue:'A pair of shoes billed to the school for a man already dead.', item:'scShoes',tag:'Walked the long road with Kit'
  },
  {
    starts:[
      'A letter to Sedge, edged in red. “My family used to send a child to each of the three other families to keep the peace. It’s my year again. I’m twenty-six.” He is measuring the inside of a trunk with his thumb.',
      'His sister’s reply drops out of a pigeon. Just one word. “Instead.” It seems their mother has sent her in his place.',
      'His sister arrives at tea in a hat like a hayfield. She wants the names of the other two hostages. “We have ten years of each other’s correspondence. We can make peace on our own account.” Sedge nudges you. Outside, their mother’s driver is turning the coach around.'
    ],
    choices:[
      [['Dictate a furious refusal','The pigeon gets a head start on a very fine insult. You finish it well after the bird is out of sight.',1],['Send an empty trunk','The porters lift it with a great show of effort. One of them even bends down to ask the trunk if it would like a drink of water.',2]],
      [['Demand an exchange','Sedge buys three yards of blue ribbon, the formal colour of negotiation. You wind it round your fist and put a seal on it.',0],['Write a letter inside her letter','The secret fold is large enough for a map. Sedge licks the edge of the page and then, in a fit of nerves, your sleeve.',2]],
      [['Hold the first hostage congress','It starts with a motion to abolish breakfast before nine. It ends at three in the morning with a treaty, written on the ceiling so no one can take it home.',1],['Take the coach for a postal round','By the time their mother catches up with you the three hostages have distributed copies of their letters to six hundred households. It is hard to start a feud with someone whose bunions you know so well.',2]]
    ],
    follow:[
      ['“It was a good letter, all the same,” Sedge says.','She came home from market, saw the trunk and stepped in without asking.'],
      ['Blue ribbon holds the hat on against all reason.','Under her saucer she passes him a detailed map of the stables.']
    ],
    place:'free',title:'Meet the pigeon train on the steps of Lorn',
    trip:[['Swap the ankle rings','The hostage letters travel straight to their authors. So do seven separate demands for a share of the ransom written in the same elegant school hand.',1],
      ['Bribe the pigeon with a hot roll','It sits on your arm while you read the order to release Sedge’s sister. Tucked under the wing is a second order to charge St Virga’s twice.',2]],
    cost:{bread:1}, clue:'A letter from the dean taking a commission on each exchanged hostage.',item:'scParcel',tag:'Gave the hostages a post of their own'
  },
  {
    starts:[
      'Malva’s father has drawn her dowry on tracing paper. It has twelve cells, a yard and a set of newly varnished gallows. “Can you hold that corner down? The yard keeps curling up.”',
      'In her model a dozen little figures line up to walk out of gaol. “A prison needs an escape. It’s like a kitchen needing a chimney.” There are figures in the yard too. They have a good view of the whole thing.',
      'Malva’s father has sent round a bailiff to witness the transfer. Malva has a fresh sheet of tracing paper and enough ink to change one word on the deed. She bites the cork out of the bottle. “What shall we keep here?”'
    ],
    choices:[
      [['Ask what she meant to build','“A swimming bath,” she says without hesitation. She has already worked out where to put the diving board.',2],['Test the strength of the paper','It tears right along the hinge of the outer door. Malva folds the tear into a little flight of steps.',1]],
      [['Plan an underground waterway','“In the dead tongue a culvert is called a mouth,” she says. “The verb for swallow is the same as the verb for forgive.”',1],['Draw a door in the crowd','A moving door. As long as the people stand close together, someone could slip down between them. She sings as she cuts it out.',2]],
      [['Keep water in it','The bailiff wipes his glasses. “Swimming baths?” Six months later you watch Malva’s father swim a length for the first time. At the deep end he touches the tiles, turns, comes back.',2],['Keep the gaolers in it','The old gaol becomes a home for retired staff. Malva teaches the residents to make toys. In their hands even the little wooden horses come out with doors.',1]]
    ],
    follow:[
      ['There is a tiny blue rectangle at the centre of the plan.','Every figure on the model has a paper key.'],
      ['“I think that’s the last of the water coming up through the tiles.”','The bailiff is looking for a door that was there five minutes ago.']
    ],
    place:'mine',title:'Take soundings under Malva’s gaol at Copper Delve',
    trip:[['Tap on the pipes','Someone replies from the other side. Twelve taps, a pause, then twelve again. You copy down the service numbers cast on the metal.',1],
      ['Lower a lantern down the shaft','A long way below you a row of little brass plates shines out. The shaft runs straight to the back of each condemned cell.',2]],
    cost:{oil:1},clue:'A service tunnel with a hatch under every condemned prisoner.',item:'scWhistle',tag:'Made an opening in Malva’s inheritance'
  },
  {
    starts:[
      '“Mother was a headsman for thirty years. She left me her axe and all her unfinished business.” Odo lays out a stack of small change. “People she overcharged for saying a few words.”',
      'The names in the little book are in groups of two. One pays, the other goes under the axe. A few of the names have been crossed out. Odo pours the ashes onto a plate. “I’m looking for a tooth.”',
      'There is one name left in the book. His own. Odo has enough money for one last speech. “Would you say a few words? I’d rather like to be here for it.”'
    ],
    choices:[
      [['Count out the change','Three hundred and eight last words, at a penny each. The one that occurs most often is “Wait.”',1],['Read the names aloud','You break for tea at the letter F. Odo has very good manners and an inexhaustible supply of handkerchiefs.',2]],
      [['Sift the ashes','A gold tooth. The letter O was bitten into it by a much smaller mouth long ago. “We used to have terrible fights over who got the last apple.”',1],['Sit with him until he can do it','It takes all afternoon. At supper he presses a gold tooth into your hand. “Could you ask her yourself? I can’t go near the place.”',2]],
      [['Speak about the dead','You tell him about the last thing the knight left at the inn. Odo closes your fingers round the key. “It’s a good size,” he says. “You can carry it.”',1],['Speak about tomorrow’s lunch','You tell him where you’d like to sit, who might come, how thick to slice the bread. He writes every word of it down. Tomorrow you find the table laid exactly as you said.',2]]
    ],
    follow:[
      ['The change is laid out in neat little towers of ten.','You recognise the names. He has carried on reading every night after lights out.'],
      ['He quarters an apple and gives you the bigger half.','He’s set a place at the table for the urn.']
    ],
    place:'still',title:'Ask after Odo’s mother at Stillwater',
    trip:[['Set the tooth on a leaf','A line of green handkerchiefs waves from the far bank. The leaf turns round and comes back. Under the tooth, in a minute fist, someone has written “I never charged a penny.”',1],
      ['Offer the dead an apple pie','A woman ferries herself across in the empty dish and sets you straight. “One pupil for every neck I spared. Ask the dean about that. And will you tell my boy I liked the pie?”',2]],
    cost:{bread:1},clue:'The headsman never took money. The little book lists what the college took instead.',item:'scBox',tag:'Delivered a speech to the living'
  }
]
export const errands=f=>arcs.filter((a,i)=>f.friend[i].length===2&&f.errand[i]==='').map(a=>a.title)
export function away(c,add){
  const f=c.f
  if(!f.term)return
  arcs.forEach((a,i)=>{
    if(c.at!==a.place||f.friend[i].length!==2||f.errand[i]!=='')return
    a.trip.forEach(([label,line,n],j)=>add('trip'+i+j,label,{group:a.title,cost:j?a.cost:{},hours:2,hint:'For '+pupils[i]+'. Return to the common room afterwards.'},()=>{
      f.errand[i]=String(j);c.log(line);bond(c,i,n);slip(c,'pupil'+i,a.clue);c.xp('lore')
    }))
  })
  if(c.has('scParcel')&&['free','scHall'].includes(c.at)&&!f.game){
    const k=c.at==='free'?'scHall':'free'
    add('post','Take the post to '+c.place(k).name,{group:'Sedge’s route'},()=>{c.move(k);c.log('Seal, fold, turn. You step out of the sorting office with a postage stamp clinging to the back of your neck.')})
  }
  if(c.has('scWhistle')&&c.at==='mine')add('party','Call Malva’s working party',{hours:4,cost:{bread:1},group:'St Virga’s',hint:'Two iron for the price of lunch.'},()=>{
    c.give('iron',2);c.log('At the third note you hear the hammers coming down the line. The last worker out gives you a little paper key.')
  })
  if(c.has('scBox')&&c.at==='scHall'&&f.lunch!==c.day&&!f.game)add('lunch','Open Odo’s lunch box',{hours:0,group:'St Virga’s',hint:'Two bread, once a day.'},()=>{
    f.lunch=c.day;c.give('bread',2);c.log('Two doorsteps of bread, buttered to the very edges. Underneath is a list of things to talk about over lunch.')
  })
}
const id=f=>f.focus===''?-1:Number(f.focus)
function next(f,i) {
  const a=arcs[i],s=f.friend[i].length
  if(s===3)return a.tag+'.'
  if(s===2&&f.errand[i]==='')return a.title+'.'
  if(s>=year(f))return 'Their next letter comes in term '+(s+1)+'.'
  if(f.bond[i]<s)return 'Needs friendship '+s+'.'
  return a.starts[s]+(s?' '+a.follow[s-1][f.friend[i][s-1]]:'')
}
const available=(f,i)=>{const s=f.friend[i].length;return s<year(f)&&f.bond[i]>=s&&(s!==2||f.errand[i]!=='')}
export function socialScene(c) {
  const f=c.f,i=id(f)
  if(i<0)return 'On the blackboard someone has drawn a map of where to find people. A red thread marks your study partner. Call on a friend to see their hours or wait for them here.\n\n'+pupils.map((p,j)=>p+' • '+where(c,j)+' • '+standing(f.bond[j])+' '+f.bond[j]+(f.partner===j?' • partner':'')+(available(f,j)?' • something to tell you':'')).join('\n')
  return notes[i][0]+' • '+standing(f.bond[i])+' '+f.bond[i]+'\n'+times.map((t,j)=>t+' '+schedules[i][j]).join(' / ')+'\n\n'+(where(c,i)==='Asleep'?'Their boots stand outside the bedroom door.':next(f,i))
}
export function social(c,add) {
  const f=c.f,i=id(f)
  if(i<0){
    pupils.forEach((p,j)=>add('see'+j,'Find '+p,{hours:0,group:'Common room',hint:notes[j][0]},()=>{
      f.focus=String(j);c.log(where(c,j)==='Asleep'?'You look up the duty roster.':notes[j][1])
    }))
    return
  }
  const a=arcs[i],p=pupils[i],s=f.friend[i].length
  add('friends','Find another classmate',{hours:0,group:'College'},()=>{f.focus='';c.log('You consult the blackboard.')})
  if(where(c,i)==='Asleep'){
    add('rise','Wait for '+p+' to rise',{hours:(30-c.time)%24,scheduled:true},()=>c.log('In the dawn light you can see the chalk outline of a boot on the floor.'))
    return
  }
  if(available(f,i))a.choices[s].forEach(([label,line,n],j)=>add('story'+i+j,label,{group:p+' • '+(s+1)+'/3',hours:2},()=>{
    f.friend[i].push(j);c.log(line);bond(c,i,n)
    if(s===1)c.log(a.title+'.')
    if(s===2){
      c.mark('friend'+i,a.tag);c.give(a.item);c.xp('heart',2)
      c.log(p+' leaves you a present. '+c.item(a.item).name+'. '+c.item(a.item).desc)
    }
  }))
  add('visit','Spend an hour with '+p,{group:p,hint:'Grow closer once a day. Currently at '+where(c,i)+'.',disabled:f.met[i]===c.day?'Already visited today.':''},()=>{
    f.met[i]=c.day;c.log(notes[i][f.bond[i]<=0?1:f.bond[i]<3?2:f.bond[i]<5?3:4]);bond(c,i,1)
  })
  if(!enrolled(f))return
  if(f.partner!==i&&f.vow!==i)add('partner','Ask '+p+' to study together',{hours:0,group:p,disabled:f.bond[i]<2?'Needs friendship 2.':'',hint:'One partner at a time. Dropping a partner costs 1 friendship. Partners can gain a point together once per term.'},()=>{
    if(f.partner>=0)bond(c,f.partner,-1)
    f.partner=i;c.log('Two names in the library ledger. One chair with a broken back. You agree to take turns.')
  })
  else if(f.partner===i)add('study','Rehearse the examination together',{hours:3,group:p,hint:'Both gain 1 point.',disabled:f.study.includes(f.term)?'Already rehearsed this term.':f.bond[i]<1?'Repair the friendship first.':''},()=>{
    f.study[i]=f.term;f.extra++;f.bonus[i]++;bond(c,i,1);c.xp('lore')
    c.log(['You take turns breaking down at a fictitious graveside. The librarian comes over twice to offer her condolences.','You compose a joint ransom note for the missing library chair. Three more chairs arrive the same afternoon.','She tries to explain a truss with her hands. Two hours later your hands understand even if your head doesn’t.','Odo asks the questions in the voice of the dean. At the end you have to check he really wasn’t in the room.'][i])
  })
  if(f.vow===-1&&i!==f.partner)add('vow','Challenge '+p+' for the term',{group:p,hours:0,hint:'Beat their term score outright to win 5 coin and 2 friendship. Losing or tying costs 2 friendship.'},()=>{
    f.vow=i;c.log('You spit on your palms and slap the windowsill at the same time. “At the thimble, then.”')
  })
}
export function settle(c){
  const f=c.f
  if(f.vow>=0){
    const i=f.vow,won=score(f)>rankOf(f,i)
    c.log(pupils[i]+(won?' counts five coins into your palm. “Next time, you can buy the drinks.”':' wipes your spittle off the windowsill. “Better luck next year.”'))
    if(won)c.give('coin',5)
    bond(c,i,won?2:-2);f.vow=-1
  }
  if(f.partner>=0&&f.bond[f.partner]<=0){c.log('Your old study chair has been taken.');f.partner=-1}
}
