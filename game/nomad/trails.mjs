import {join,season,custom,describe,enough,grant,pay} from './camp.mjs'
import {name,land,grassLimit} from './land.mjs'

const hosts=[
  ['The people of the Pot',[4,8,9,5],'Mrs Tin has a skin missing from one hand. It grows back and peels each year, the way a snake’s does. This spring she has painted a map on it. “If I had another month I could take you to the end of the world.”'],
  ['The Reed Brothers',[10,6,2,3],'Their name for a person who keeps a guest waiting is the name of a small fish that lives in mud. They call it gently after their host, who is still asleep under a pile of coats.'],
  ['The kite riders',[1,7,11,0],'The girls fly the kites in pairs. One handles the string and the other can see out of the painted eyes. They come back to camp with a fierce appetite and a permanent squint.']
]
const terms=[
  [
    ['Deliver a pot to Sedge Mouth',10,'The tin glows cherry red at the bottom. It contains a good fire and a breath of smoke that Mrs Tin thinks belongs to the reed dwellers.','The brothers hold their faces in the rising steam. “That is my father’s tobacco,” says one, with perfect certainty.'],
    ['Take a letter to Goose Lake',2,'No writing. Just a long, steady tear down the middle of a sheet of paper.','In the crack between the two halves the woman on the lake can see a friend making her way towards her in a small boat. She folds the halves gently apart.'],
    ['Bring back salt from Blind Salt',8,'“I need some colours for my new skin. Pick a length the colour of a ripe plum.”','You find a violet seam and cut it with a stick. Held up to the light it is full of swimmers.']
  ],[
    ['Drive a flock to Mile of Bells',7,'One gull with a broken wing is travelling on foot. The rest will follow it anywhere.','Over the chiming of the bells you hear a roar of wings. The lame bird is airborne.'],
    ['Water a shrine on Blue Spur',1,'Take a cup of sweet water up to the head. The ancestors can drink rain but they are getting tired of it.','There are dozens of stone heads in the grass. You pour the cup out into the channels between them until each has a shining upper lip.'],
    ['Carry a cradle to Nine Pots',4,'There is only a weight in it, with a nose and two eyes, a harmless round stone. They ask that you never put it down.','A woman tells you the baby is coming tomorrow. She needs to teach the dog that a cradle is a difficult thing to run off with.']
  ],[
    ['Measure the wind at Red Apron',5,'The oldest girl hands over a kite and a very thin string. “One knot for each time it speaks to you.”','After the fourth knot you realise you are tying them in answer. You let go before you have said too much.'],
    ['Fasten a string to Antler Wood',3,'One end is tied to a bronze buckle, the other to a girl’s belt. “Come back by a different way if you can. I want to see the forest from both sides.”','She runs the last bit of string out and stands on tiptoe looking down at herself from the top of the tree.'],
    ['Leave an eye at Horse Window',11,'They have drawn an eye on a leaf, a very good likeness of your left one.','Even after you close both your eyes you can still see a little patch of yellow grass on the other side of the window.']
  ]
]
const treaties=[
  ['pots','Open the pot road','The Pot bring their trade to every pasture. Exchange 3 milk for 1 mare.','Mrs Tin presses the new road into her palm with a knife handle. When she closes her hand you can hear the rumble of wheels.'],
  ['loop','Reopen the green track','Ride straight between Nine Pots and Horse Window.','Under the reeds a thousand stakes take root at once. Just before they put out leaves you see that each is carrying a little carved face.'],
  ['kites','Raise the sky ferries','Connect Blue Spur, Mile of Bells and Cloth City by air.','The girls drop three loops from the sky. You tell the first pilot you have never seen such a large kite. She says nobody has.']
]
const pos=(f,i)=>hosts[i][1][(season(f)+Math.floor(f.turn/4))%4]
export function guests(f){
  const lines=hosts.map(([nameOf,,desc],i)=>{
    const on=pos(f,i)===f.at
    return nameOf+' · '+name(pos(f,i))+' · favour '+f.friend[i]+(f.flags[treaties[i][0]]?' · allied':'')+(on?'\n'+desc:'')
  })
  if(f.errand){
    const {host,task,delivered}=f.errand,[label,,text]=terms[host][task]
    lines.push(delivered?'Return to '+hosts[host][0]+' at '+name(pos(f,host))+'.':label+'. '+text)
  }
  return lines.join('\n\n')
}
export function people(c,add){
  const f=c.f,e=f.errand
  const group='Passage'
  if(e){
    const [label,dest,,text]=terms[e.host][e.task]
    if(!e.delivered&&f.at===dest)add('leave',label,{group},()=>{
      e.delivered=true; c.log(text+' Return to '+hosts[e.host][0]+'.')
    })
    if(e.delivered&&pos(f,e.host)===f.at)add('report','Settle the errand',{group,hint:'+2 favour, 4 coins.'},()=>{
      f.friend[e.host]+=2; f.jobs[e.host]++; c.give('coin',4); c.xp('heart',2); f.errand=null
      c.log('The host adds a chair to the little ring and puts it at an angle just sufficient for you to tell that it is yours.')
    })
    add('cancel','Return the burden by messenger',{group,hint:'End the errand with no payment.'},()=>{
      f.errand=null; c.log('You send it with a rider who is travelling that way.')
    })
  }
  for(const [i,[who]] of hosts.entries()){
    if(pos(f,i)!==f.at){
      add('find'+i,'Locate '+who,{hours:0,group:'Trails',hint:'Directions to '+name(pos(f,i))+'.'},()=>{
        c.log(mapHint(f.at,pos(f,i)))
      })
      continue
    }
    const n=f.jobs[i]%3
    if(!e)add('take'+i,terms[i][n][0],{group:who,hint:'Deliver and return. Hosts move at each crossing.'},()=>{
      f.errand={host:i,task:n,delivered:false}; c.log(terms[i][n][2])
    })
    if(!f.hosted.includes(i))add('tea'+i,'Share tea with '+who,{group:who,disabled:enough(f,{milk:1}),hint:'1 milk buys 1 favour once per crossing.'},()=>{
      f.hosted.push(i); f.milk--; f.friend[i]++
      c.log(['Mrs Tin turns the cup round and round until the old picture on the side seems to be moving.','Three bites of butter each before you taste the tea. The brothers watch with great interest.','The kettle makes the same sound as the wind through the strings.'][i])
    })
    const [flag,title,hint,text]=treaties[i]
    if(!f.flags[flag])add('pact'+i,title,{group:who,hint,disabled:f.friend[i]<3?'Requires 3 favour':''},()=>{
      f.flags[flag]=true; c.log(text); c.mark(flag,title)
      if(treaties.every(([k])=>f.flags[k]))c.mark('peace','Brought the three hosts into one house')
    })
  }
  if(f.flags.pots)add('barter','Send milk to Mrs Tin',{group,disabled:enough(f,{milk:3}),hint:'3 milk for a mare.'},()=>{
    f.milk-=3; f.mares++; c.log('The lead rope is tied to a little tin pot. It makes a terrible din until you find your knife.')
  })
}
function mapHint(a,b){
  if(a===12)return 'Rise by the same place you came down. Then head for '+name(b)+'.'
  const dx=b%4-a%4,dy=Math.floor(b/4)-Math.floor(a/4)
  return 'To '+name(b)+' as the stork flies · '+join([dy?Math.abs(dy)+(dy>0?' south':' north'):'',dx?Math.abs(dx)+(dx>0?' east':' west'):''])+'.'
}
// A seasonal meeting cannot be farmed by reopening the menu. It may leave
// a trace, a commodity, or a route hint. Permanent acts have their own flags.
const meetings=[
  ['You find the channel where the ice was cut. In it lies a woman in a scarlet robe. Every few moments a bubble rises to her lips.',
    ['Breathe through the snow',0,{}, {milk:2},'A breath comes back, warm enough to melt a circle the size of a window. The woman slips you two little skin bags through it, then draws a curtain.'],
    ['Cut a sample of the ice',2,{}, {hay:3},'In the blue veins you find the impression of a meadow. By the time you are home it has begun to grow.']],
  ['A councillor carries a little stone head up the cliff in her arms. She is slipping badly on the slope.',
    ['Lend a shoulder',0,{}, {felt:1},'The stone is hot and smells like an old flatiron. At the top she puts it beside a thousand others.'],
    ['Offer her your horse',1,{}, {milk:2},'She moves as if to put a foot in the stirrup. Instead she puts the head in. It lies there facing out with its ears to the wind.']],
  ['At night the birds form two lines in the shallows. Between the lines passes an old goose without a single feather.',
    ['Give her a little coat',0,{felt:1},{mares:1},'The goose climbs into the felt as though it were a bed. Next morning somebody has tied a pony to your cart.'],
    ['Watch until sunrise',2,{}, {hay:2},'By morning she is white and splendid. A line of steam hangs along the water where she went.']],
  ['There is a short bow hanging from the tallest tree. A girl at the foot of it has been throwing her shoes up all morning.',
    ['Climb and lower it',1,{}, {felt:1},'As you descend she is already fitting an arrow to the string. Down come both shoes, tied together.'],
    ['Ask her what she is hunting',2,{}, {milk:2},'She hopes to bring down a pair of antlers before the new year. “There was a deer in that tree a minute ago.”']],
  ['A pot has cracked in the fire and spilled a quantity of perfectly clean sand. At the bottom of it you find a small gold spoon.',
    ['Trade the find',1,{}, {sheep:1},'The shepherd knows exactly who it belongs to and gives you a ewe for your trouble.'],
    ['Return it to the cooks',0,{}, {milk:3},'The cooks keep it for a tiny princess who sails in once a year with her own sand.']],
  ['A race of beetles is under way in the dust, green riders against the black. Each has a tiny fringed cloth behind it.',
    ['Back the outsiders',1,{}, {hay:2},'The little green beetle comes to a near stop at your foot. You move your foot. The road ahead lies open.'],
    ['Follow them underground',2,{}, {felt:1},'A wet thread of root leads down to a layer of wool. Something very large has slept under the grass here.']],
  ['A door has lodged in the sand. A voice behind it calls for you to open up in the name of the council.',
    ['Open it',0,{}, {milk:3},'A bucket of milk comes pouring out. “That’s the last time we put it in the top cupboard.”'],
    ['Stand on it and listen',2,{}, {hay:2},'Three knocks, then two, then a noise like somebody dragging furniture towards a wall.']],
  ['Somebody has stolen the clapper from every third bell. The girl who discovered this is sitting at the end of the line waiting for you.',
    ['Replace them with stones',0,{}, {felt:2},'A deep, dry sound you can feel in your palm. The girl puts her cheek right up to a bell and closes her eyes.'],
    ['Follow the footprints',1,{}, {sheep:1},'Just far enough over the hill to be out of sight, a little group of boys are playing a tune on a sheep gate. They return the flock with apologies.']],
  ['A salt cutter holds a wet cord stretched between two scarecrows. White letters run along it where the water is drying.',
    ['Buy a greeting',0,{milk:1},{felt:3},'The words vanish into a cloud. A little later a reply blows in and falls as snow on your hand.'],
    ['Cut a new word',2,{}, {hay:2},'A word for the gap between two country names. The cord stretches another foot.']],
  ['The woman who sews up the houses has fallen asleep at her work. Her head lies across an open courtyard and a well.',
    ['Finish the courtyard',0,{}, {felt:2},'You leave your own mark in the paving. From the right angle it looks as though her face is reflected in the water.'],
    ['Add a stable on the edge',1,{}, {mares:1},'You are out by a factor of a hundred. No one horse is going to be big enough. The woman yawns, takes up two or three tucks, and a pony walks out.']],
  ['The reeds are full of long brown eels. A boy has draped half a dozen round his neck like chains of office.',
    ['Bargain for two',1,{hay:1},{milk:4},'The cook turns the eels into next to nothing over the coals. She has a gift for finding butter in the most unlikely creatures.'],
    ['Walk into the green',2,{}, {hay:2},'You go as far as the light will take you. In the dimness just beyond something very like an enormous eye begins to open.']],
  ['A horse stands at the window. His breath passes clean through, making a patch of cloud in the other sky.',
    ['Whistle to him',1,{}, {felt:2},'His ears turn. Beyond him, a mile away, a second pair of ears turns through the cloud.'],
    ['Look through the window',2,{}, {hay:3},'There are stacks of hay on the other side and people in the stacks looking back. One forks out a little sample for you.']]
]
const stones=[
  [0,'A black curl in the ice','Ask the snow for a footprint','The woman in the ice walks along the underside. The heel touches first. The first word on the door is HEEL.'],
  [6,'A sheet of wet clay','Print the low door','A palm shows up in your tracing, the fingers pointing down. The third word is HAND.'],
  [8,'A pale line between two pans','Run the line through your fingers','You keep going back to the one place where a black feather is caught. The middle word is WING.']
]
export function pathText(f){
  const i=f.at
  if(i===12)return below(f)
  const clue=stones.find(([spot])=>spot===i)
  return land[i][3]+(f.visits.includes(i)?'':'\n\n'+meetings[i][0])+
    (clue&&!f.keys.includes(i)?'\n\n'+clue[1]+'.':'')+
    (f.keys.length?'\n\nDoor marks · '+f.keys.map(k=>({0:'heel first',6:'hand last',8:'wing second'})[k]).join(', ')+'. '+(f.flags.deep?'Descend by the wall, the ford or the salt.':'Examine Winter Wall, the Low Ford and Blind Salt. Touch the marks in order at the ford.'):'')+
    (i===6&&f.combo.length?' You touched '+f.combo.join(', ')+'.':'')
}
function landmarks(c,add){
  const f=c.f,i=f.at,group='Old roads'
  const clue=stones.find(([spot])=>spot===i)
  if(clue&&!f.keys.includes(i))add('trace',clue[2],{group,hours:2},()=>{
    f.keys.push(i); c.log(clue[3]); c.xp('lore')
  })
  if(i===6&&!f.flags.deep){
    if(f.flags.map||f.flags.green||c.done('tower:river'))add('secret','Match the road to the door',{group,hint:'Open a passage under the grass from the old map or memories of a buried river.'},()=>{
      f.flags.deep=true; f.combo=[]; c.log('The road you have been carrying is the shape of a key. When you lay it against the door there is an answering tap from within. You may descend from here, Winter Wall or Blind Salt.')
    })
    for(const [n,k] of ['hand','wing','heel'].entries())add('mark'+n,'Touch the '+k,{group,hours:0,hint:'Enter a sequence of three. Tracks at Winter Wall, the Low Ford and Blind Salt.'},()=>{
      f.combo.push(k)
      if(f.combo.length<3){ c.log('A little sucking sound from the clay.'); return }
      f.flags.deep=f.combo.join(' ')==='heel wing hand'
      f.combo=[]
      c.log(f.flags.deep?'The door lifts away under your fingers. To get through it you must put one foot over the sky. Ride below from here, the wall or the salt.':'The clay closes. You can try again.')
    })
  }
  if(i===7&&!f.flags.bells)add('watch','Post riders on the bell line',{group,disabled:enough(f,{mares:2}),hint:'Lend two mares permanently. Stop fires across three pastures.'},()=>{
    f.flags.bells=true; f.mares-=2;c.log('A bell for every lost horse. It turns out there are enough of them to warn a whole country that the grass is burning.')
  })
  if(i===11&&!f.flags.wild)add('whistle','Sing into the other sky',{group,disabled:f.races<1&&!c.done('road:bride')?'Win the Six Posts or attend Oto’s wedding':'',hint:'Attract a rare stud from the horse kingdoms.'},()=>{
    f.flags.wild=true;c.log('Your note comes back thick and low. A yellow stallion sticks his head through the window. By the time you reach camp he and your lead mare are nose to nose.')
  })
  if(i===9&&c.done('tower:city')&&!f.flags.cloth)add('weave','Show the weavers the plan of Babel',{group,hint:'Raise an embroidered tower. Gain 3 felt.'},()=>{
    f.flags.cloth=true; f.felt+=3; c.log('A hundred needles lift a little red fold higher and higher until the shadow falls over the edge of the cloth.')
  })
}
export function path(c,add){
  const f=c.f,i=f.at
  if(i===12)return under(c,add)
  if(!f.visits.includes(i))meetings[i].slice(1).forEach(([label,k,price,gifts,text],n)=>add('meet'+n,label,{group:'On foot',disabled:enough(f,price),hint:join([describe(price)?'Give '+describe(price):'','Gain '+describe(gifts)])},()=>{
    f.visits.push(i); pay(f,price);grant(f,gifts);c.log(text)
    if(!f.first[i]){ custom(f,k); f.first[i]=true }
  }))
  landmarks(c,add)
}
const planets=['the colt','the rider','the open door','the nest']
const parts=['a milk tooth','a silver spur','a hinge','a black quill']
function below(f){
  return land[12][3]+'\n\n'+(f.flags.story?'The dead keep pace with your train. Your version of the world is laid out in the white roots.':
    'Four little constellations on the skin of a drum. Tap one to turn it and the next, wrapping round. Make them all face the ground.\n'+join(planets.map((p,i)=>p+(f.sky[i]?' ↓':' ↑'))))+
    (f.flags.story&&!f.flags.reply?'\n\nAt the edge of the empty pasture is a row of women with needles stuck in their sleeves. “We need an answer. The piece you call the world has worn thin. Shall we stitch you a new one?”':'')
}
function under(c,add){
  const f=c.f,group='Under the grass'
  if(!f.flags.story){
    planets.forEach((p,i)=>add('star'+i,'Tap '+p,{group,hours:0},()=>{
      for(const k of [i,(i+1)%4])f.sky[k]=!f.sky[k]
      c.log('Deep in the roots '+parts[i]+' turns over once.')
      if(f.sky.every(Boolean)){
        f.flags.story=true; c.xp('lore',3); c.mark('dead','Turned the under sky towards the dead')
        c.log('From the light of four little constellations a road appears on the other side of the grass. Along the length of it the dead are walking, holding up the world on a pole between each pair.')
      }
    }))
    return
  }
  if(f.flags.reply)return
  for(const [i,[label,text,hint]] of [
    ['Give them new cloth','The first stitch goes in at Red Apron. The last comes out in the eye of a little girl in Cloth City, who rubs her face, sneezes, and sees for the first time the colours of the country. You are sent up with a length of unused dawn.','Give 6 felt. Restore all pasture and carry dawn away.'],
    ['Take a turn at the poles','You begin with the lightest part of the country, the place where the horses have worn away a little blue stone. Your two lives balance exactly on your shoulders. The other carriers are free to lie down.','If you have finished two lives, gain the strength of the dead. Two extra hay per crossing.'],
    ['Let the old cloth show through','Through every thin place in the sky, every bare place in the grass, the stars of a much older world shine out. The women send you up with a tiny bag of those stars for an evening when you will need them.','Gain three gems. Leave the old roads in place.']
  ].entries())add('stitch'+i,label,{group,hint,disabled:i===0?enough(f,{felt:6}):i===1&&f.turn<8?'Finish two lives':''},()=>{
    if(i===0){f.felt-=6; f.fields=f.fields.map((n,k)=>grassLimit(f,k)); c.give('nomadDawn')}
    if(i===1)f.flags.poles=true
    if(i===2)c.give('gem',3)
    f.flags.reply=i+1; c.log(text); c.mark('seam','Answered the women under the world')
  })
}
