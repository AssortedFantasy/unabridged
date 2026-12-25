import { weather } from '../weather/climate.mjs'
import { stories,chains,progress,offended,cleared,discovered,cases,location,stolen } from './catalogue.mjs'
import { ui,kept,attuned,office } from './common.mjs'

export const prizes={
  trBowl:{name:'Lis’s communal bowl',tags:'treasure wood food art',desc:'Take the bowl to the green to collect a share of the day’s bread.'},
  trCanary:{name:'Ventilation bird',tags:'treasure tool mechanical brass metal',desc:'A caged canary of very fine wire. Stops singing before a fall of stone.',slot:'offhand',traits:{dig:3,sight:2,guard:1}},
  trRuler:{name:'The wandering mile',tags:'treasure map tool silver metal',desc:'Lay out a private shortcut between two excavations in the case room.'},
  trVeil:{name:'Wren’s clean veil',tags:'treasure cloth textile mask',desc:'Three layers of damp cloth between the face and the world.',slot:'head',traits:{fire:3,guard:1,vigor:6}},
  trQueen:{name:'Pocket masonry colony',tags:'treasure tool insect',desc:'A tight nucleus of square bees. Keep it in your pocket to fit museum rooms without materials.',slot:'tool',traits:{craft:2,haul:3}},
  trPolyp:{name:'Walking reef',tags:'treasure shell living',desc:'With water it comes to life. Equip the reef as a mount or feed it at Shingle Bay.',slot:'mount',traits:{rain:3,sail:4,haul:4}},
  trTicket:{name:'Both halves of a passenger ticket',tags:'treasure paper route',desc:'The evening train brings you home to the House from any green field named in the passenger book.'},
  trHind:{name:'The second white deer',tags:'treasure animal deer',desc:'A fine hind with a cleft hoof. The records show she does not exist.',slot:'mount',traits:{speed:4,stealth:2,wild:2}}
}
const prefaces={
  A:'Three generations of Lis’s family have been called cheats. Her grandson Milt sets a balance on your desk. “I have two dozen loaves ready. Give me one good reason to set up on the green and sell them under her name.”',
  B:'Dore, who speaks for the widows, lays out thirteen envelopes. Each contains enough to support a family for one week. “They’ll pay it again,” she says. “When they see who’s coming down the road.” She has had no luck finding Mouse.',
  C:'Fenil has two addresses, one on either side of the moving border. “If I post a letter to myself,” he says, “I have to pay the army to take it out of my hand. I want you to steal a mile of my own country for me.”',
  D:'Wren’s surviving patients have carried a parcel of mill dust to every town where anyone might remember. No two schools of painters agree about what makes a particular red. A boy in a ragged coat shows you his collection of samples.',
  E:'The porters have a problem. People keep turning up to ask them about their grandfathers. They have no very good way to explain that these men might be lying in plain sight, still on duty, all round the house.',
  F:'The second mate of the Widow is a woman with no hands. She accepts tea through a straw. “Captain’s been in debtors’ prison nearly half my life. Bring me a ship that can go ashore.”',
  G:'A pensioner called Sal has sent for you by three different carriers. Each brings a little outfit of clothes. “In case he comes back that size.” You sit with her until the lamps are lit.',
  H:'The king’s new keeper is being paid by the head. He has a salary of one coin a year and a contract that will end at the first kill. He would like you to talk to his employers.'
}
const award=['trBowl','trCanary','trRuler','trVeil','trQueen','trPolyp','trTicket','trHind']
const nameFor=t=>award['ABCDEFGH'.indexOf(t)]
const passed=(c,k)=>c.f.work[k]?.end
const bond=(c,t)=>c.rank('heart')>=4||c.f.welcome.includes(t)
export function mission(c,t) {
  const x=c.f.work[t]
  if(!x)return progress(c.f,t)>=3?'Open a hearing in the case room at Cloth Market.':'Attribute three finds to open a hearing.'
  if(x.end)return x.end+(progress(c.f,t)===8&&!x.bonus?' All evidence in. Reopen the file for the final account.':'')
  return {
    A:x.weighed?'Return to Milt in the case room.':'At Brackenford Green, reproduce the weigh-in with a loaf or the old weights.',
    B:!x.safe?'Repair the pump at the Copper Delve.':!x.mouse?'Look for Mouse on the third stair in Lorn.':'Dore is waiting in the case room with the pay packets.',
    C:x.rod?'Settle the boundary in the case room.':'Find the old river line at Stillwater and mark its course.',
    D:!x.sample?'Collect dust in Kettle Country.':!x.wind?'Carry the sample to the Windward Steps.':'Hold the inquiry in the case room.',
    E:!x.listen?'Listen at the porter’s wall in Twelve Towers.':!x.door?'Open a way through at the Ninth Borough.':'Tell the waiting families in the case room.',
    F:x.reef?'Bring the living evidence to the case room.':'Give the reef at Shingle Bay iron and a way up the beach.',
    G:x.match?'Invite Sal to the case room.':'Follow Sal’s son into the school at the Yearwood.',
    H:!x.herd?'Count the deer in Candle Fen.':!x.call?'Take the herd past the dogs of Houndfell.':'Take the keeper back to the case room.'
  }[t]
}
function pay(c,t,x,text,outcome) {
  x.end=outcome
  if(c.f.active===t)c.f.active=Object.keys(c.f.work).find(k=>!c.f.work[k].end)||''
  c.log(text)
  const item=nameFor(t)
  c.give(item);c.log('For your part in the case · '+c.item(item).name+'. '+c.item(item).desc)
  c.mark('suit'+t,outcome)
  c.xp('heart',3)
  if(chains.every(b=>passed(c,b.id)))c.mark('bench','Settled all eight cases at the House of Small Things')
}
const letters={
  A:'Milt puts the warrant on the wall above the ovens, where the canon’s face used to be. After a year of looking at it the children know every letter in that long word, compensation.',
  B:'Mouse, going a little deaf now, makes a wooden bird the size of his smallest finger. At the end of the shaft, five hundred feet below the earth, it can feel your breath.',
  C:'Fenil sends you a letter entirely by hand. The last foot of the journey is the hardest, getting it out from between the jaws of your letter box. A little purple flower from the border falls into your lap.',
  D:'The pigment merchants have had to agree to a levy. Wren’s last house opens again with clean sheets on all the beds. A woman of eighty comes to sit on her old one and pick at the stitches.',
  E:'Lye’s descendants get the pensions back. The three eldest have between them enough money to buy the top of a tower and a second, identical house on the ground.',
  F:'A polite note from the insurers asking you if you have seen their office. Last seen somewhere off the coast of Rimhaven, heading west.',
  G:'From the school there comes a little parcel. Inside is a book of a hundred addresses, the first in the hand of a boy, the last in the hand of an old man. On every page he asks his mother if she is quite warm enough.',
  H:'A stag wanders into the House one wet morning and looks steadily at its reflection in the case glass. A second joins it. Outside the keeper stands carefully examining a tree.'
}
export function hearing(c,a,t) {
  const f=c.f,x=f.work[t],n=progress(f,t),bad=offended(f,t)
  if(bad.length){a('claims','Resolve outstanding claims','Return or compensate for disputed finds before any hearing.',()=>{},0,'Hearings','Return to '+bad.map(s=>s.name).join(', '));return}
  if(!x) {
    a('hear'+t,'Open a hearing','Hear from '+stories[t].claim.toLowerCase()+'. Start with three attributions, gather all eight for a further settlement.',()=>{
      f.work[t]={};f.active=t
      c.log(prefaces[t]+'\n\n'+mission(c,t))
    },1,'Hearings',n<3?'Need three correct attributions':'')
    return
  }
  if(!x.end&&f.active!==t)a('follow','Follow this case','Show the next task in the journal.',()=>{f.active=t;c.log(mission(c,t))})
  if(x.end){
    if(n===8&&!x.bonus)a('final'+t,'Read the final account','An additional settlement for completing the record.',()=>{
      x.bonus=true;c.log(letters[t]);c.give('coin',25);c.xp('lore',4)
      c.mark('full'+t,'Full restitution · '+stories[t].name)
    },1,'Hearings')
    if(t==='C')a('mapline','Change the wandering mile','Choose two different excavated places.',()=>{
      f.menu='line';f.page=0;f.firstEnd='';c.log('The ruler stretches from your wrist to the far side of the city. Where should its shadow fall?')
    })
    return
  }
  const settle=(text,end)=>pay(c,t,x,text,end)
  const file='Hearing · '+stories[t].name
  if(t==='A'&&x.weighed){
    a('oven','Run a public bake','Milt gives out bread each day on the green.',()=>{
      x.public=true
      settle('Milt starts with twenty-four loaves and a weight that he lets every customer hold. The last person in line asks where the extra penny for a roll has gone. “It’s the weight you take home this time,” he says.','Restored Lis’s name above the ovens')
    },2,file)
    a('sue','Press charges against the steward','Claim 18 coin. The oven opens for private orders.',()=>{
      c.give('coin',18)
      settle('At the sight of his old mark on the warrant the steward takes hold of the edge of the dock. His grandson comes up beside Milt afterwards. Together they buy a loaf and split it precisely down the middle.','Proved the canon’s fraud')
    },1,file,cleared(f,'A7')?'':'Identify the warrant at the ferry')
  }
  if(t==='B'&&x.mouse)a('divvy','Open the thirteenth packet','Give the company clerk the original register or seal Mouse’s identity.',()=>{
    const hide=x.mouse==='quiet'
    if(!hide)c.give('silver' in c.items?'silver':'coin',3)
    settle(hide?'The packets now go to the men who survived, too injured to work. The line for Mouse reads “kept at source”. On the fifth of every month an old woman climbs down to the sea with a packet under her arm.':'Mouse steps into the court. He carries the broken bit. The foreman’s hand closes round it before he realises what he has done. “I told them to put that somewhere safe.”\n\nDore hands each widow a key to the company strongroom.','Recovered the wages of the mine')
  },1,file)
  if(t==='C'&&x.rod)a('line','Give the mile back','Restore the disputed strip and keep a folding copy for travel.',()=>{
    settle('Fenil takes the two ends in his hands and walks backwards, as carefully as a man paying out a fishing line. When the last inch is unrolled there is room for a new village. The sign at either end says YOU LIVE HERE.','Put a missing mile back on the map')
  },1,file)
  if(t==='D'&&x.wind)a('mill','Stage the painter’s demonstration','Show the drift from the mill to the dormitory wall.',()=>{
    settle('The painter covers a row of blank canvases with fifteen colours of red. A hush in the room as he turns them round. On the backs of the two from the mill is a little white outline, each the shape of a sleeping child.\n\nIt takes the jurors less time to clear Wren’s name than it takes the youngest to fold a coat.','Cleared Wren of carrying the red winter')
  },1,file)
  if(t==='E'&&x.door){
    a('hive','Let the families hear the message','Give the colony its own name.',()=>{
      settle('It takes the bees ten minutes to tap out the names of the missing men, another hour to list the places to which they fled. At the end of the list the colony gives its own name. It sounds like the opening of a very large number of doors.','Recognised the people of the walls')
    },2,file)
    a('pension','Put the colony on the payroll','Keep the regiment officially on duty. Gain 12 coin.',()=>{
      c.give('coin',12)
      settle('Every month an old man brings several thousand tiny coins to the mouth of the hive. Every month a younger man carries them downstairs again, made up into a perfect glittering wall.','Won a living wage for the masonry bees')
    },1,file)
  }
  if(t==='F'&&x.reef)a('try','Launch a ship on the carpet','Make the insurers identify their own keel marks.',()=>{
    settle('The polyp takes its first little steps across the carpet towards the smell of iron. It has the pattern of the Widow’s keel in its own transparent flesh. The second mate has to read the order of release with a man holding the paper for her. Her voice never falters.','Brought the captain of the Widow home')
  },1,file)
  if(t==='G'&&x.match)a('party','Serve tea for three','Introduce Sal and the man who came back.',()=>{
    settle('The two old people size one another up over the tops of their cups. “I remember your teeth,” he says at last. “I got rid of them ages ago,” Sal says, and to your relief both of them start laughing.','Brought a passenger home to Sal')
  },1,file)
  if(t==='H'&&x.call){
    a('many','Count every deer','Keep the hunt in work guarding the herd. The keeper earns a real wage.',()=>{
      settle('The figures run off the end of the paper. The king takes a second sheet, sits down cross-legged on the steps of the throne and begins adding up the cost of maintaining a hundred thousand deer. “I suppose,” he says at last, “I shall need a forest.”','Counted a kingdom of deer')
    },1,file)
    a('none','Report the last deer dead','Send the keeper home with a pension. Keep the herd off the books.',()=>{
      settle('You present the coat with great ceremony. The king cannot look at the empty space where the head should be. He promises there shall be no hunting in his woods for the lifetime of the keeper and his children.','Ended the long hunt')
    },1,file,cleared(f,'H3')?'':'Identify the coat at the forge')
  }
}

export function missions(c,add) {
  const f=c.f,{A,B,C,D,E,F,G,H}=f.work
  const a=ui(add,'House of Small Things')
  const at=c.at
  if(at==='green'&&A) {
    if(!A.weighed){
      const counter=kept(c,'trA0c')||attuned(c,'work')||c.rank('craft')>=3
      a('weigh','Recreate Lis’s weigh-in','Use the false pound, working gear or craft 3 to avoid using bread.',()=>{
        A.weighed=true;c.log('One full pound of bread. Beneath the guild seal the beam tips the wrong way. A woman who had been preparing to throw something at Milt puts it back in her pocket.')
      },1,'The thin loaves','',counter?{}:{bread:1})
    }else if(A.end&&kept(c,'trBowl')&&A.last!==c.day)a('collect','Fill Lis’s bowl','Once a day. '+(A.public?'Two loaves.':'One loaf.'),()=>{
      A.last=c.day;c.give('bread',A.public?2:1);c.log('A clean white cloth goes over the top. The bowl is still warm.')
    })
  }
  if(B&&!B.safe&&at==='mine'){
    const skilled=c.rank('craft')>=3||c.trait('dig')>=2||kept(c,'trB1a')
    a('pump','Repair the air wheel','Use craft 3, digging gear or the splayed bit to save the iron.',()=>{
      B.safe=true;c.log('The wheel spins up to speed and the operator, an old man now, turns pale at the sound. “We used to be able to talk to the ones below us. Short turns and long turns. Little Mouse taught us the signs.” Look in Lorn.')
    },2,'Thirteen pay packets','',skilled?{}:{iron:1})
  }
  if(B?.safe&&!B.mouse&&at==='free'){
    a('mouse','Ask Mouse for testimony','He will appear in court.',()=>{
      B.mouse='court';c.log('A broad man in a clean apron takes the short note from you and disappears up the stairs. He comes back dressed like a boy going to his first day at school.')
    },1,'Thirteen pay packets',bond(c,'B')||cleared(f,'B7')?'':'Need heart 4, the widows’ favour or the indenture here')
    a('quiet','Take down a sealed deposition','Keep his name out of the papers.',()=>{
      B.mouse='quiet';c.log('He lets his mother do the talking while his fingers describe little turns on the glistening glass. Here is the first word you recognise. HELP.')
    },2,'Thirteen pay packets')
  }
  if(C&&!C.rod&&at==='still')a('rod','Measure from the old bank','The surveyor’s chain, a measuring tool or lore 4 shortens the survey.',()=>{
    C.rod=true;c.log('The family across the river obligingly holds still for as long as it takes you to take a bearing on the roof of their house. When you’re done they ask you to do the same for them.')
  },kept(c,'atPass')||kept(c,'trC0b')||c.rank('lore')>=4?1:6)
  if(D&&!D.sample&&at==='red')a('sample','Take a sample from the mill','Trust the man who worked here as a child to find it.',()=>{
    D.sample=true;c.log('The boy from the hearing runs his hand along a rafter. You can still see the marks of much smaller hands in the dust. Carry the closed tube to the Windward Steps.')
  })
  if(D?.sample&&!D.wind&&at==='high'){
    const w=weather(c),fast=w.wind>=2||c.trait('focus')>=2||kept(c,'trD5d')
    a('wind','Compare the sample on a clean canvas','Wind '+w.wind+'. A brisk wind, focus 2 or the hospital tent sleeve speeds the work.',()=>{
      D.wind=true;c.log('A long arm of colour reaches back across the snow. It passes over the model village and comes to rest exactly where a small hand might lie at the head of a bed.')
    },fast?1:4)
  }
  if(E&&!E.listen&&at==='spire')a('listen','Listen at the porter’s wall','Patience works. So does a trained ear.',()=>{
    E.listen=true;c.log('You scratch once on the wall and something answers. Not in words, exactly. A shape like a word. By evening you can tell that it is asking for a door in the floor of the foundry at the Ninth Borough.')
  },c.trait('sight')>=2||c.rank('lore')>=3?1:5)
  if(E?.listen&&!E.door&&at==='brass')a('bees','Open a door for the colony','Find a hidden latch with Lye’s cornerstone, a key pick or craft 4.',()=>{
    E.door=true;c.log('First a finger of wax, then a living web across your hand, then an arm emerging up to the elbow from the stone. The arm offers you a book made of little doors, fastened with honey.')
  },1,'A man in every wall','',kept(c,'trE0a')||attuned(c,'work')||c.rank('craft')>=4?{}:{wood:1})
  if(F&&at==='coast'){
    if(!F.reef)a('polyp','Lay a trail of iron to dry land','The reef likes scrap. Use the chewed rail as a lure or bring ore.',()=>{
      F.reef=true;c.log('You could never have found the first little white tooth among the oyster shells if it hadn’t tried to get a bite of your buckle. Now the whole colony is coming up the beach in train.')
    },2,'The Widow','',kept(c,'trF6a')?{}:{ore:1})
    else if(F.end&&kept(c,'trPolyp'))a('feed','Feed the reef at low water','The growing colony casts off salt and bright stones.',()=>{
      c.give('salt',3);if(c.rand(4)===0)c.give('gem')
      c.log('A little tide goes out across the reef. Between the growing horns of coral you find the gleaming teeth the reef has lost.')
    },2,'The Widow','',{ore:1})
  }
  if(G&&!G.match&&at==='orchard')a('son','Read Sal’s letter at the school','Heart 4, the favour of the other parents or an old ticket lets you stay for an answer today.',()=>{
    G.match=true;c.log('When you get to the part about the dog one of the teachers stops you and says it was a cat. He is still arguing with you all the way out to the road. You have found him.')
  },bond(c,'G')||kept(c,'trG6c')?1:8)
  if(H&&!H.herd&&at==='fen')a('count','Count deer by candlelight','Tracking gear or wild 3 lets you follow the herd without a long vigil.',()=>{
    H.herd=true;c.log('One, two, three. Three more. You run out of numbers before the lights run out of deer. A pack of dogs is coming down to the wall in Houndfell.')
  },c.trait('sight')>=2||c.rank('wild')>=3?1:5)
  if(H?.herd&&!H.call&&at==='fell')a('hush','Lead the dogs off the scent','Use Gann’s rank collar, heart 4, a hunter’s bell or a fish.',()=>{
    H.call=true;c.log('The dogs make for the low road and the herd takes the high. The keeper sits on a stone and hard as he tries he can’t keep the smile off his face.')
  },1,'Just one deer','',bond(c,'H')||kept(c,'hsCollar')||kept(c,'trH4d')?{}:{fish:1})
  if(f.line?.includes(at)&&kept(c,'trRuler')){
    const k=f.line.find(p=>p!==at)
    a('stride','Cross to '+c.place(k).name,'A private survey line. Change the ends in the case room.',()=>{
      c.move(k);c.log('One foot on either side of the line, wide as the kingdom and an inch across.')
    },0)
  }
  if(G?.end&&['green','vine','orchard','woods'].includes(at)&&kept(c,'trTicket'))a('ticket','Catch the evening train','Return to the House of Small Things. Wait until six if early.',()=>{
    c.move('trHouse');c.log('You offer both halves of the ticket. The guard smiles. “You know where you belong, then.”')
  },1+Math.max(0,18-c.time))
}
