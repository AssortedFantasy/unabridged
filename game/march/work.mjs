import {clamp,site,sheets,land,local,daylight,highTide,supplies,openCamp,heat} from './fields.mjs'
import {button} from './kit.mjs'
import {meal,room} from './life.mjs'

// The four sheets are independent. Search parties, sluice crews and cattle
// remain where you leave them if you return to a road or a different sheet.
function choice(c,add,group) {
  return (id,label,hint,hours,apply,props={})=>button(add,id,label,hint,apply,{hours,group,...props})
}
function refuge(c,where=site(c)) {
  if (!c.f.cabins.includes(where)) c.f.cabins.push(where)
}
function finish(c,i,key,title) {
  const f=c.f
  if (f.finished.includes(i)) return
  f.finished.push(i)
  c.mark(key,title)
  c.xp('heart',4)
  c.log('The walkers put your name in the Green book for '+sheets[i].name+'. '+f.finished.length+' of four districts.')
  if (f.finished.length===4) c.log('There is a full meeting of the common road committee on Brackenford Green. They want to hear from you.')
}
const guideHome=f=>{
  if (f.fold) return f.fold==='garden'?'Visit the family orchard at G7.':'Ride the carrier between F4 and B7.'
  if (f.recovered) return 'Take Len’s papers to G7 for the garden or F4 for the carrier.'
  if (f.rescue) return f.rescue.carry?'Get Len to D4 or E6. Keep him warm.':'Pick Len up at '+f.rescue.at+'.'
  if (f.clues.includes('fire')) return 'Search the old sink at C6.'
  if (f.clues.length) return 'Find the charcoal hut at B5.'
  return 'Ask about the missing shepherd at F4 or A4.'
}
const guideSea=f=>{
  if (f.wash) return 'Work either pawl at B2 or E5. The raised bank stays dry.'
  if (f.mara) return 'Ask Mara to address the families at F4.'
  if (f.chain) return 'Set both pawls (B2 and E5), then go to the housetop at D2.'
  return 'Read the tally pole at D4. The shipwright works at A5.'
}
const guideSnow=f=>{
  if (f.spine) return 'The slate crews have moved on. The dressing floor at E6 still has stores.'
  if (f.crew===2) return 'Carry the workmen’s record down to D7.'
  if (f.crew===1) return f.dug.includes('C4')?'The miners are out. Dig for the signallers at E2.':'The signallers are out. Dig for the miners at C4.'
  if (f.bell) return 'Dig at C4 or E2. The first cut starts the clock on saving the tools. Both crews can always be rescued.'
  return 'Find out who worked the mountain. Check D7, the cutter’s shed, or D4, the high shelter.'
}
const guideGrass=f=>{
  if (f.chalk) return f.chalk==='road'?'All four wells now offer shelter and water.':'Collect a daily share of curd at G4.'
  if (!f.herd) return 'Meet the drovers at A4.'
  const h=f.herd
  return 'Drove at '+h.id+' · '+h.size+' head · thirst '+h.thirst+'/10 · panic '+h.panic+'/8 · '+(h.follow?'following.':'waiting.')+' Reach G4. Wells at A5, D2, F3 and F7. Visited · '+(h.visits.join(', ')||'none')+'.'
}
export const objectives=f=>[guideHome(f),guideSea(f),guideSnow(f),guideGrass(f)]
export function localStory(c) {
  const f=c.f,t=f.walk
  if (!t) return ''
  const hints=objectives(f)
  if (t.i===0 && f.rescue?.carry) hints[0]+=' Blanket warmth '+f.rescue.warm+'/10.'
  if (t.i===2 && f.clock && f.crew<2) hints[2]+=f.clock>c.hour?' Finish within '+(f.clock-c.hour)+'h to save the tools too.':' The salvage deadline has passed. The crew can still get out.'
  return hints[t.i]
}
function fold(c,add,id) {
  const f=c.f,b=f.body,r=f.rescue,ask=choice(c,add,'The missing shepherd')
  const clue=(what,why,label,text,act)=>{
    if (f.clues.includes(what)||(f.rescue||f.recovered)&&!['fire','son'].includes(what)) return
    ask('clue'+what,label,why,1,()=>{
      f.clues.push(what)
      act?.()
      if (what==='fire') {
        refuge(c)
        c.log('She takes the pot off the stove and makes you a place to sleep. The hut is a warm refuge now.')
      }
      c.xp('lore')
      c.log(text)
    })
  }
  if (id==='F4') {
    if(f.recovered)clue('son','His father is safe.','Tell the boy about the dogs',
      'He listens to the part about the cart with both hands still on the latch. “Which dog got on first?” You tell him. “Then they’re all right.” He lets go.')
    else if(r)clue('son','His father has been found. Get help with the litter.','Send the boy for the charcoal burners',
      'The boy knows the call for a heavy load. Three short whistles and a long one. On the far bank two charcoal burners put down their baskets.',()=>{r.help=true;if(r.carry)f.walk.load=1})
    else clue('son','The shepherd’s son is staying in the roofless fold.','Speak to the boy',
      '“He told me to hold the latch. Then he came back for his knife and told me again. I waited a whole day before I let go.” The boy points towards the west bank of the Orr. “He sleeps at the hut in Fly Wood. B5.”')
  }
  if (id==='A4') clue('driver','Look for someone who knew Len.','Ask the carrier',
    '“Len can whistle his dogs back across two miles of flat country. If he’d wanted a cart he’d have called out.” There’s a little silver whistle on the driver’s chest. He claps his hand over it. “Try Fly Wood. B5.”')
  if (id==='C2') clue('receipt','Turn over the foundation stones.','Search the hearths',
    'A man’s shirt folded so tightly the creases have eaten into the cloth. Inside, a receipt for a room at the charcoal hut, Fly Wood, B5. Paid to the end of next year.')
  if (id==='B5') clue('fire','Open a warm refuge with a hearth and drinking water.',r?.carry?'Bring Len in out of the cold':'Push back the curtain',
    r?.carry?'Len tries to sit up. “I paid until the end of next year.” The old woman takes his boots off. “Then you know where to put your feet.” She spreads his blanket over the back of a chair by the stove.':
    r||f.recovered?'The old woman takes down the shirt that has been drying over the stove for a week. “I knew he’d be wanting this again.”':
    'The old woman holds a piece of oilskin over her eyes to look at you. “Him and his brother went to lift an old boundary stone. No, I can’t say they seemed to be on good terms.” She sends you down towards the dog sink at C6.')
  if (id==='C6'&&!r&&!f.recovered) {
    const fast=f.clues.includes('fire')||c.trait('sight')>=2
    ask('sink','Sound the sink','Look for a survivor. Sight 2 or the hut clue makes short work of it.',fast?1:3,()=>{
      f.rescue={at:id,carry:false,warm:8,slow:false}
      c.xp('wild',2)
      c.log('There are two dogs down in the hole. Between them something that looks like a half-buried sack. A little puff of breath comes out of the sack when you step on it.\n\n“Kindly get off my foot,” says Len.')
    })
  }
  if (r && r.at===id) {
    if (!r.carry) {
      const light=c.has('marchThrow')||c.rank('heart')>=3||f.clues.includes('son')
      ask('lift','Take the litter','Get Len to D4 or E6. Load 3. Costs blanket warmth per leg. Heart 3, his son or a throw line gets help.',light?1:2,()=>{
        r.carry=true;r.help=light;f.walk.load=light?1:3
        c.log(light?'Two charcoal burners come up to take the foot of the litter.':'You work a strap under your armpits. There’s a moment when you think your knees won’t take it and then you are up.')
      })
    } else {
      ask('lower','Prop up the litter','Leave him here in a search party’s care. Move freely until you pick him up.',0,()=>{
        r.carry=false;f.walk.load=0
        c.log('The oldest of the charcoal burners sits down beside him. They have a good deal to say to each other.')
      })
      if (id==='D4'||id==='E6') {
        ask('bring','Signal the cart',r.slow?'Get Len to safety. The road party already used his signal cloth.':'Get Len to safety and receive his signal cloth.',1,()=>{
          f.recovered=true
          f.rescue=null
          f.walk.load=0
          refuge(c)
          c.mark('len','Brought Len out of the dog sink')
          if (r.warm>0&&!r.slow) c.give('marchFlag')
          c.log('The cart has a down mattress in it. Len makes them lift the dogs in first. Then he asks you to reach inside his shirt.\n\nIt’s a deed to the old garden at G7. One signature would give him a place to live. Another would sell it to his brother and put a public carrier on the road at F4.\n\n“I can’t read,” he says. “My brother reads me the bit about the cart. My son reads me the bit about the trees.” He pulls you down by the sleeve. “Read me the whole bloody thing.”')
        })
      }
    }
    if (r.warm<10) {
      ask('tend','Warm the patient','Restore all blanket warmth beside a fire. Overshoes alone won’t keep him warm.',1,()=>{
        r.warm=10
        c.log('You rub his hands and change the position of his bad leg. He looks a good deal better with a little colour in him.')
      },{disabled:heat(c)?'':'Need heat.'})
      ask('wrap','Wrap him in cloth','Restore 6 blanket warmth.',0,()=>{
        r.warm=clamp(r.warm+6,10)
        c.log('You put an extra layer round his feet. The dogs nose under the folds.')
      },supplies(c,['wool|cloth|fur']))
    }
  }
  if (f.recovered&&!f.fold) {
    if (id==='G7') ask('plot','Read Len the garden deed','Restore the orchard. One extra gather per patch and a free harvest here every day. Final.',2,()=>{
      f.fold='garden';refuge(c)
      c.log('It takes a long time to read the names of all the previous owners. Len wants to hear them twice. The last one is his mother. He puts his thumb in the ink and presses it against her name.')
      finish(c,0,'garden','Put the old garden back into the hands of the shepherds')
    })
    if (id==='F4') ask('cart','Witness the sale to the carrier','Open a free two-way coach between F4 and B7. Earn 16 coin. Final.',2,()=>{
      f.fold='coach';refuge(c);refuge(c,'0-B7')
      c.give('coin',16)
      c.log('“Fifty years,” the brother says. “It isn’t forever, it’s fifty years.” Len watches him put his mark on the covenant. On the first trip the benches are full of old men who have never seen the hills.')
      finish(c,0,'cart','Restored the Back Fold carrier')
    })
  }
  if (f.fold==='garden'&&id==='G7'&&f.fruit!==c.day) ask('pick','Pick windfalls','Free apples and greens once a day.',1,()=>{
    f.fruit=c.day;c.give('marchApple',3);c.give('marchSorrel',2)
    c.log('Len passes you a basket over the wall. In summer he sleeps here under the trees.')
  })
  if (f.fold==='coach'&&['F4','B7'].includes(id)) {
    const dest=id==='F4'?'B7':'F4'
    ask('coach','Ride the coach to '+dest,'Cross the river in one hour.',1,()=>{
      f.walk.id=dest
      f.hunt=null
      c.log('The driver hands you his silver whistle. “You do it,” he says.')
    })
  }
}

function sea(c,add,id) {
  const f=c.f,ask=choice(c,add,'Mara and the banks')
  if (id==='A5'&&!f.ship) ask('ship','Help the shipwright',f.mara?'Tell him how his mother got ashore. Earn a throw line.':'Earn a throw line. Find out about the floods.',2,()=>{
    f.ship=true;c.give('marchThrow');c.xp('craft')
    c.log(f.mara?'You help the boy turn a skiff over on its back. He has heard about the roof. “Did she go back for the oak?” You nod. “I told them she would.” He shows you the long splice in a throw line and puts it in your hands.':'You hold the iron while the boy hammers it in. “That’s where my mother lives,” he says. He points out into the open water, where the top of a chimney goes by. “She’ll come in when both the banks are raised. You want the chain from D4.”')
  })
  if (id==='D4'&&!f.chain) {
    const fast=c.trait('dig')>=2||c.rank('craft')>=2||!highTide(c.hour)
    ask('chain','Dig out the lifting chain','Craft 2, Dig 2 or low tide saves two hours.',fast?1:3,()=>{
      f.chain=true
      c.xp('craft',2)
      c.log('You dig into the sand at the base of the pole and your spade strikes a buried link. You draw out six fathoms of good black iron with a double hook at one end. Just what the crews at B2 and E5 need.')
    })
  }
  if (['B2','E5'].includes(id)&&f.chain) {
    const k=id==='B2'?0:1
    const arm=f.gates[k]?'Lower':'Raise'
    const pull=c.trait('might')>=2||c.has('marchThrow')||c.rank('heart')>=3
    ask('pawl',arm+' the '+(k?'east':'west')+' bank','Raised banks keep the tide off the flats. Lower them for cockles. A line, Might 2 or Heart 3 saves time.',pull?1:3,()=>{
      f.gates[k]=!f.gates[k]
      c.xp('craft')
      c.log(f.gates[k]?'Water pours through the sluice in three great ropes. Behind you the little pools on the flats draw together, shiver and disappear.':'A long white tongue of water steals out across the sand. The women with the small rakes follow close behind it.')
    })
    if (!f.gates[k]&&highTide(c.hour)&&f.shell[k]!==c.day) ask('shell','Rake the flood','Three cockles at high water. Once a day per gate.',1,()=>{
      f.shell[k]=c.day;c.give('marchShell',3)
      c.log('The grit works its way up your sleeves. When you turn over the rake, shells tumble out of the teeth.')
    })
  }
  if (id==='G3'&&!f.spring) ask('lens','Wall the freshwater lens','Create a public refuge at the spring. Receive two pieces of reed matting.',2,()=>{
    f.spring=true;refuge(c);c.give('marchReed',2)
    c.log('While you tamp in the last bank of clay a little girl comes and puts her cup under the water. She has two long walks a day less to make now.')
  })
  if (id==='D2'&&!f.mara) ask('mara','Bring Mara ashore','Raise both banks to bring the housetop aground. Receive a tide stick.',2,()=>{
    f.mara=true;c.give('marchTide')
    c.xp('heart',3)
    c.log('The house has fetched up against a sandbar. At the last minute Mara goes back and breaks off a piece of the roof. “It was good oak,” she says when you catch her up. “I paid extra to have oak.”\n\nShe asks you to meet her in Thatch Village, F4. The flood marks on her wall are the city’s evidence against the gate men.')
  },{disabled:f.gates.every(Boolean)?'':'Both banks must be raised.'})
  if (id==='F4'&&f.mara&&!f.wash) {
    ask('share','Give both banks a key','The boatmen share the work. Free ferry between A5, F4 and D2. Final.',2,()=>{
      f.wash='share';refuge(c)
      c.log('The gate men sit down on the ground to hear Mara out. In the end each man agrees to take a boy or girl from the opposite bank into training. The apprentices race each other back in their little low boats.')
      finish(c,1,'ferry','Put the two banks in charge of the gates')
    })
    ask('lease','Take the city lease','Post a permanent ration boat here. Two dry strips and water each day. Final.',2,()=>{
      f.wash='lease';refuge(c)
      c.log('A blue coat for each gate man and a permanent boat tied up at every ladder. Mara sells the broken piece of oak to a clerk for four pennies. She says she never wants to see that house again.')
      finish(c,1,'lease','Set up the relief boat at Thatch Village')
    })
  }
  if (f.wash==='share'&&['A5','F4','D2'].includes(id)) for (const dest of ['A5','F4','D2']) if (dest!==id) {
    ask('cross'+dest,'Skiff to '+dest,'The apprentices run at any tide.',1,()=>{
      f.walk.id=dest;f.hunt=null
      c.log('They make you sit well down between the thwarts while they take turns at the long oar.')
    })
  }
  if (f.wash==='lease'&&id==='F4'&&f.relief!==c.day) ask('relief','Take relief stores','Two dry strips and a refill.',0,()=>{
    f.relief=c.day
    c.give('marchJerky',2)
    f.body.cups+=room(c)
    c.log('The little brass stamp goes down on the day’s sheet. A hand reaches up from the boat with a package for you.')
  })
}

function mountain(c,add,id) {
  const f=c.f,ask=choice(c,add,'The slate crews')
  if (['D7','D4'].includes(id)&&!f.bell) ask('roster','Look for the missing slate crews','Find the two parties. Pick up two iron dogs and a coil of rope.',1,()=>{
    f.bell=true
    c.give('marchPin',2);c.give('rope')
    c.log('A boy has been pulling on the bell for four hours. Two gangs have failed to report, one at the lip of the break, C4, and one up on the signal hump at E2.\n\n“Don’t start on either till you’re ready to go through,” says the foreman. “We’re holding it back now. As soon as we open a hole the melt will get in.”')
  })
  if (['B6','D4','F5'].includes(id)&&!f.cabins.includes(site(c))) ask('bunk','Open the mountain refuge','A safe place to sleep, drink and get warm. Pick up a clean dressing.',1,()=>{
    refuge(c)
    c.give('marchCompress')
    c.log('The latch has frozen through. You use a little of the grease it was meant to be treated with to get it open. A square of paper on the table reads, “Please take only your share.”')
  })
  if (id==='E6'&&f.lastSlate!==c.day) ask('wedge','Split the stack','Take two useful stones. Once a day.',1,()=>{
    f.lastSlate=c.day
    c.give('marchFlint',2)
    c.log('You tap the thin side and the whole slab falls away clean.')
  })
  if (id==='D1'&&!f.rod) ask('rod','Recover the survey notebook','A cross section through both galleries. Adds six hours to the salvage window.',2,()=>{
    f.rod=true
    if (f.clock) f.clock+=6
    c.xp('lore',3)
    c.log('A drawing of the old workings. There’s a second sump below the first one. When it fills you’ll have a little more time.')
  })
  if (id==='B2'&&!f.signal) ask('signal','Wave across the valley','Rally a search line. Each crew can be brought out two hours faster.',1,()=>{
    f.signal=true;c.xp('heart')
    c.log('A bright dot appears on the far side. Then a whole line of red sleeves. They’re coming up by the way they use to drive the goats.')
  })
  if (['C4','E2'].includes(id)&&f.bell&&!f.dug.includes(id)) {
    const second=f.crew===1,window=f.rod?22:16
    const k=id==='C4'?'miners':'signallers'
    const time=(f.signal?3:5)-Number(c.trait('dig')>=2||c.trait('might')>=2)
    const rescue=(method,hours)=>{
      if (!second) f.clock=c.hour+window
      f.crew++
      f.dug.push(id)
      refuge(c)
      c.xp(method==='shore'?'craft':'heart',3)
      c.log(id==='C4'?
        'The scarf is tied round the wrist of a woman keeping a tally. She has scratched a mark for every drop of water that fell through the roof. You get her out with the tally still in her hand.':
        'The chimney opens straight into an iron stove. You have to get them to take it apart from the inside. A small, very black face looks up at you through the stovepipe and asks the time.')
      if (second) {
        f.savedTools=c.hour+hours<=f.clock
        if (f.savedTools) {
          c.give('marchAxe')
          c.mark('tools','Got the cutters and their tools out before the thaw')
        }
        c.log(f.savedTools?'You pull up the last box of steel just as the first black water wells through the handles. Each tool has a name cut into it. The crew pick out a blue wedge with a clean face and pass it to you.':'The last cutter comes up holding a key between his teeth. He looks down at the black water where the tool chest went under. After a while he works the key back onto the ring with his house key.')
        c.log('The mark book is in your hands. Take it to the cutter’s shed, D7.')
      } else c.log('The seep has opened. '+window+' hours from the first cut to get the tools out of the other gallery. The crew can still be rescued later.')
    }
    const hint=second?'Get them out. Save their tools too if you finish within '+Math.max(0,f.clock-c.hour)+'h.':'Starts a '+window+'h salvage window at the first cut. The crews can always be rescued.'
    ask('haul','Dig the '+k+' out by hand',hint,time,()=>rescue('haul',time))
    ask('shore','Brace and haul the '+k,hint,1,()=>rescue('shore',1),supplies(c,['marchPin'],['rope|fiber']))
  }
  if (id==='D7'&&f.crew===2&&!f.spine) {
    ask('recordNames','Put names to the tally','Hold the company to every unpaid hour. Receive 20 coin and free beds here. Final.',2,()=>{
      f.spine='wages'
      refuge(c)
      c.give('coin',20)
      c.log('The woman who kept the tally makes a little correction in the margin. By the time she is through the company owes her another day and a half. She has decided to spend it on the sea.')
      finish(c,2,'names','Had the time below the slate counted as working time')
    })
    ask('lines','Take the debt in iron','Fix every shear wall and get four spare iron dogs. Final.',2,()=>{
      f.spine='lines'
      for (const [y,line] of sheets[2].map.entries()) for (const [x,l] of [...line].entries()) {
        if (l==='u') f.chart['2-'+String.fromCharCode(65+x)+(y+1)]=3
      }
      c.give('marchPin',4)
      c.log('Each man hammers in a single dog before he goes down. The last man’s arm is broken, so his brother sits behind him on the ice and steadies the hammer in his hand.')
      finish(c,2,'lines','Rigged the Needleback with iron')
    })
  }
}

function scattered(c) {
  const h=c.f.herd
  if (h.panic<8&&h.thirst<10) return
  h.size--
  h.thirst=3;h.panic=2
  if (h.size<=0) {
    c.f.herd=null
    c.log('The last little cow breaks away at a trot. A new drove will come together at the weighing tree, A4.')
  } else c.log('A steer takes fright and runs for the hills. The others bunch together and come back to the sound of your voice.')
}
// Resolve from departure conditions and the actual destination after drift.
// Use the same numbers in the walking menu and when the party arrives.
export function companions(c,dest) {
  const f=c.f,t=f.walk,h=f.herd
  if(t.i===0&&f.rescue?.carry) {
    const w=local(c)
    const warm=clamp(f.rescue.warm-1-Number((w.wet||w.frost)&&!c.has('marchBlanket')),10)
    const cloth=!warm&&!f.rescue.slow
    return {warm,hint:'Blanket warmth '+warm+'/10'+(cloth?' · Warm him before moving to save his signal cloth.':''),warning:warm?'':cloth?'Use Len’s signal cloth':'Stop to warm Len'}
  }
  if(t.i!==3||!h?.follow||h.id!==t.id) return
  const l=land(3,dest),w=local(c)
  const thirst=l==='w'?0:h.thirst+1+Number(daylight(c.hour)&&['a','d'].includes(l))+Number(w.heat)
  let panic=clamp(h.panic+(l==='b'?3:l==='d'||w.storm?2:1)-Number(c.rank('heart')>=4)-Number(c.wears('marchHorn')),8)
  if(l==='w'||l==='s') panic=clamp(panic-2)
  const well=l==='w'&&!h.visits.includes(dest)
  const warning=panic>=8||thirst>=10?'Lose one head':''
  return {thirst,panic,well,warning,hint:'Drove · thirst '+thirst+'/10, panic '+panic+'/8'+(well?' · new well':'')}
}
export function travelled(c,party) {
  if(!party) return
  const f=c.f,t=f.walk
  if (t.i===0) {
    const r=f.rescue
    r.at=t.id
    r.warm=party.warm
    if (!r.warm) {
      if(!r.slow)c.log('The road party tears Len’s red signal cloth into strips to bind the blanket round him.')
      r.slow=true;r.carry=false;r.warm=3;t.load=0
      c.log('The litter begins to shake between your hands. The road party stops to warm Len. You can lift him again here.')
    }
    return
  }
  const h=f.herd
  h.id=t.id
  h.thirst=party.thirst
  h.panic=party.panic
  if(party.well) h.visits.push(t.id)
  scattered(c)
}
function grass(c,add,id) {
  const f=c.f,h=f.herd,ask=choice(c,add,'The drive')
  if (!h && id==='A4'&&!f.chalk) ask('drove','Take the six young cattle','Drive them to G4. Panic 8 or thirst 10 loses one. For watering rights, visit two different wells and arrive with at least four head.',1,()=>{
    f.herd={size:6,id,thirst:1,panic:0,follow:true,visits:[]}
    c.log('The buyer wants the yearlings hot and blown when they arrive. They weigh less. Their owner strokes the ears of the smallest one. “You could take the long way round instead. Let them have their fill at two of the wells and you’ll prove we still use the route.”')
  })
  if (id==='D6'&&!f.saltMap) ask('stoneRead','Copy the pacing stone','Reveal the southern half of the White Miles.',1,()=>{
    f.saltMap=true
    for (const l of 'ABCDEFG') for (let y=4;y<=7;y++) f.chart['3-'+l+y]??=1
    c.xp('lore',2)
    c.log('An old military route plan, repeated in three different units for three successive occupying armies.')
  })
  if (h&&h.id===id) {
    ask('hold',h.follow?'Leave the cattle here':'Start moving the drove','They need water and calm only while moving. '+h.visits.length+' wells visited.',0,()=>{
      h.follow=!h.follow
      c.log(h.follow?'A soft whistle and the heads come up in a line.':'You set one of the riders to going round and round the cattle, slowly, singing to himself.')
    })
    if (h.panic) ask('hum','Settle the cattle','−4 panic. Instant at Heart 3.',c.rank('heart')>=3?0:1,()=>{
      h.panic=clamp(h.panic-4)
      c.log('They like the low part of the tune. The brindled one gives a long answering rumble.')
    })
    if (h.thirst) ask('pour','Share your drinking water','One clean measure to settle the calves. −4 thirst.',0,()=>{
      f.body.cups--;h.thirst=clamp(h.thirst-4)
      c.log('You give the littlest ones a taste of the water off your palm.')
    },{disabled:f.body.cups?'':'Need clean water.'})
    if (id==='G4') {
      ask('auction','Sell at live weight','Four coin per head, a share of the curd and the drover’s horn. Final.',2,()=>{
        c.give('coin',4*h.size);c.give('marchCurd',h.size);c.give('marchHorn')
        f.chalk='auction';f.herd=null
        c.log('The buyer slips you a sheet of paper with a different weight on it. You read the real one aloud from the side of the scale. There is a noise like a wind out in the long grass as every hat in the ring comes off.')
        finish(c,3,'cattle','Sold the White Miles drove by honest weight')
      })
      ask('rights','Prove the common crossing','Needs two wells and four head. Permanent refuges at all the wells and a drover’s horn. Final.',2,()=>{
        for (const x of ['A5','D2','F3','F7']) refuge(c,'3-'+x)
        f.chalk='road';f.herd=null
        c.give('marchHorn')
        c.log('The oldest water seller takes the hair samples, passes them between her lips and identifies the wells from the taste. It is the only evidence the buyer will accept. The yearlings go home again, by the long way.')
        finish(c,3,'common','Kept the wells open on the White Miles')
      },{disabled:h.visits.length<2||h.size<4?'Visit two wells with at least four cattle.':''})
    }
  }
  if (f.chalk==='auction'&&id==='G4'&&f.milkDay!==c.day) ask('milk','Draw your milk share','One ball of stone curd daily.',0,()=>{
    f.milkDay=c.day
    c.give('marchCurd')
    c.log('One ball of hard curd, tied up individually in a fold of clean linen.')
  })
}
export function fieldEvent(c,add) {
  const t=c.f.walk
  ;[fold,sea,mountain,grass][t.i](c,add,t.id)
}
export function committee(c,add) {
  const f=c.f
  if (c.at!=='green'||f.finished.length<4||f.law) return
  const ask=choice(c,add,'The common road committee')
  ask('pay','Fund a crew from the tolls','Permanent. Take a common warrant, 25 coin and free bridge material at posts.',2,()=>{
    f.law='crew'
    if (!c.has('marchPass')) c.give('marchPass')
    c.give('coin',25);c.give('marchNail')
    c.mark('crew','Hired a permanent road crew')
    c.log('You put your finger under the word WAGES and wait. At last one of the councillors asks to borrow a pen. When the meeting breaks up, the slate cutters are still quietly passing round the paper with the figure on it.')
  })
  ask('host','Put the keepers in charge','Permanent. Every post becomes a warm indoor refuge. A common warrant and a bed of your own.',2,()=>{
    f.law='host'
    if (!c.has('marchPass')) c.give('marchPass')
    c.give('marchNail')
    c.mark('host','Entrusted the road to its keepers')
    c.log('There’s a long, rather ragged cheer. After the meeting you go out to look at the bed they’ve made you in the corner of the Green. There is a hook for your pack and a little wooden ledge just the width of a book. You have been on the road a long time.')
  })
}
