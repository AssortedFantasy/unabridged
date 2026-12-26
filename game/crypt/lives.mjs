// Think of these stories as ways through the masonry. Old choices grant
// routes and companions as well as titles. All outside work opts in inside.
import {here,room,title,code,id} from './atlas.mjs'
import {grant,on,wake,awake} from './goods.mjs'
import {occupied} from './war.mjs'
import {changes} from './peace.mjs'
import {put,join,pressure,section,page,mood,fort} from './base.mjs'
import {outlet,edge,toggle} from './stone.mjs'

export const storyStart=()=>({
  stew:false,porch:0,orphan:0,waited:false,trust:0,arms:'',keeper:false,cup:false,heardBell:false,
  debt:0,face:'',bride:0,rope:false,tree:0,treeDay:0,seeded:false,gearRing:[0,0,0],gearDone:false,
  school:0,paper:[],song:[],sung:false,voyage:'',marked:false,legacy:false,
  cub:0,coatWord:[],hunt:'',hearth:0,manor:0,weather:'',live:[],guide:'',cross:[],smoke:0
})
const schoolBends=[33,38,43]
export function storyText(c,field) {
  const n=here(c),f=c.f
  if(n===1)return f.porch<2?'The cook is watching the steps. He is holding the handle of the pot with a fold of his shirt.':'There is a chalk line across the threshold at the height of the cook’s knee.'
  if(n===3 && f.orphan===1)return '“I don’t hear him anymore.” The keeper’s plait has come apart. “If you ring long enough he’ll look up.”'
  if(n===9)return f.arms?'The pit in the hospital bed has filled with dry leaves.':'He says his name is Osric. There is a piece of paper pinned to his pillow. It says, Do not let him stand.'
  if(n===19)return 'Raised letters around the wheel · day east, night west, dead by the short road. Three spokes turn against one another.\n\n'+['Sun','Moon','Gate'].map((s,i)=>s+' points '+['north','east','south','west'][f.gearRing[i]]).join(' · ')+(f.gearDone?' · stopped':'')
  if(n===25 && f.tree)return f.tree<3?'The orchard keeper turns each leaf over, holds it to the light, drops it into a sack. “You can graft a face. You just need the right tree.”':f.face==='new'?'New growth, the size and color of a small heart.':'Old tin glitters in the branches. The keeper has given up gathering leaves.'
  if(n===41 && f.school===1){
    const gaps=schoolBends.filter(i=>!f.paper.includes(i)).map(i=>code(i))
    return 'The table has three grooves. Each one fits a thin slate. Fragments · '+f.paper.length+'/3. '+
      (!gaps.length?'The three cuts line up.':on(c,'Fly')?'The moth spreads its wings over the gaps. I can read the whole coast.':'Missing bends · '+gaps.join(', ')+'.')
  }
  if(n===47 && f.school>=2)return f.sung?'The loft is so quiet that I can hear a beetle working its way through the smallest pipe.':'School exercise · white, green, blue. Played · '+(f.song.map(i=>['blue','white','green'][i]).join(' / ')||'no notes yet')+'. The pipes need water and a dry place to draw breath. Cap the charge before you play.'
  if(n===53)return 'The fire has '+f.hearth+' bundles. '+(f.hearth>=3?'A man in grey lifts one end of a brand and the whole company stands up.':'Three will get the hunters through the winter.')
  if(n===61 && f.cub)return 'The spinner can work only in daylight, with no fire. Each skein shows one day of the old hunt.'
}
export function storyLead(f) {
  const leads=[]
  if(f.orphan===1)leads.push('Find a way down the bell at 1D1.')
  if(f.orphan===2&&f.porch<2)leads.push('Take the boots to the cook at 1B1.')
  if(f.porch===2)leads.push('Ask for the boat with the blue seats at the Orr Ferry.')
  if(f.porch===3)leads.push('Give the cook an answer at 1B1.')
  if(f.debt===1)leads.push('Speak for Osric in the prison at 1D3.')
  if(f.debt===2)leads.push('Take the order to the hospital at 1B3.')
  if(f.tree===1)leads.push('Carry a metal twig to the Yearwood.')
  if(f.tree===2)leads.push('Return to the Tin Orchard with proof.')
  if(f.school===1)leads.push('Recover the school map for 3B3.')
  if(f.school===2&&!f.sung)leads.push('Play white, green, blue at 3D4.')
  if(f.sung&&!f.voyage)leads.push('Meet the schoolmistress at 3C3.')
  if(f.bride===1)leads.push('Carry the sash to the husbands at 3C2.')
  if(f.bride===2)leads.push('Find the chapel at 3B4.')
  if(f.cub===1)leads.push('Find the hunter left in the cloth at 4C2.')
  if(f.cub===2)leads.push('Show the weave to the spinner at 4B4.')
  if(f.cub===3)leads.push('Find the Stone of the Hunt at 4D4.')
  if(f.cub===4 && !f.hunt)leads.push('Return to the hearth at 4B2.')
  return leads.join(' ')
}
function siege(c,add,n,x) {
  const f=c.f
  const g=section(add,'The bell keeper’s son')
  if(n===1) {
    if(!f.porch)g('cook','Stay for stew','Free supplies. Ask about the noise at the belfry.',()=>{
      f.porch=1;c.give('bread',2);c.give('ctPin',2)
      c.log('The cook leans his chin on both hands. “My boy fell in the bell. They’ll tell you different. I can still hear him when I put my feet on the floor.”\n\nHe hands me two bronze nails for the gates between here and the belfry. “Go round by the barracks if the water’s up.”')
    })
    if(f.orphan===2 && f.porch===1)g('boots','Show the cook the boots','',()=>{
      f.porch=2
      c.log('He finds a hole in the sole of one and puts his little finger through it. “See here. We used to let water in one and out the other.”\n\nHe says the dead come through on the boat with the blue seats. Asks me to go up to the ferry and see. He’ll look after the stew.')
    })
    if(f.porch===3)g('truth','Tell him what I saw','He’ll open the kitchen path and leave.',()=>{
      f.porch=4
      c.log('It takes him a long time to untie the apron. He keeps trying to do it one-handed. I put the boots down at last and the other hand moves up to the knot.\n\n“I could have gone up myself,” he says. “I know.” He takes the back way up, past the hinge of the postern.')
      fort(f,1).cot=true
      f.cross.push(1)
      c.mark('boots','Brought an answer back to the cook')
      wake(c,'mercy')
      c.xp('heart',3)
    })
    if(f.porch===3)g('quiet','Say that the boat is coming later','He’ll stay here and serve meals.',()=>{
      f.porch=5
      c.log('He turns away before I finish the sentence. In the corner by the sacks there are seven names scratched into the plaster. He puts in a little cross beside mine.')
      c.mark('supper','Kept the cook at his stove')
    })
    if(f.porch===5)g('soup','Exchange grain for soup','Two bread and six health.',()=>{
      c.give('bread',2);c.heal(6)
      c.log('He ladles it out with both hands. There is always a little left in the bottom of the pot.')
    },{cost:{ctRoot:1}})
  }
  if(n===3) {
    if(!f.orphan)g('chime','Speak to the bell keeper','',()=>{
      f.orphan=1
      c.log('“Halfway through a game of soldiers,” she tells me. “His brother let go of the rope. We could hear the heel of one boot for days.” Her face is quite young. “That’s why he won’t leave the kitchen.”')
    })
    else if(f.orphan===1) {
      const dry=!x.water || c.trait('sail')>=2
      const down=()=>{
        f.orphan=2
        c.log('I kneel at the bottom of the bell in four inches of black mud. My hands come up full of broken bone. The boots are empty and very small. I find the clapper on its wire and cut it down.')
        c.give('ctIvory')
        c.xp('heart',2)
      }
      g('clapper','Ride the clapper down','Rope, speed 3 or escape line. Drain excess water or use sail 2.',down,{disabled:!dry?'Flooded':c.has('rope')||c.trait('speed')>=3||c.has('ctLine')?'':'No secure line'})
      g('unbolt','Take the bell off its pins','Break the hinge and let it tip. Opens the floor to Wheel Chapel. +3 Dread.',()=>{
        f.breaches[edge(3,19)]=true;pressure(c,3)
        down()
      },{cost:{ctBlock:2}})
    }
  }
  if(n===9) {
    const bed=section(add,'Osric')
    if(!f.debt)bed('sick','Turn the man in the bed','',()=>{
      f.debt=1
      c.log('The first thing he wants is someone to scratch the end of a finger. The second is for me to get an order out of the prison before the next reading of names. “The woman has done her time.”')
    })
    if(f.debt===2) {
      const consent=()=>{
        grant(c,'Hands')
        f.debt=3;wake(c,'mercy')
        c.give('ctLime',3)
      }
      bed('wife','Read Osric the order','Help him get to the hearings. Opens a refuge.',()=>{
        f.arms='lift'
        consent()
        fort(f,9).cot=true
        changes(c,0,2)
        c.log('“Good,” he says. “Good.” It says on the order he was the one who put her in there. He wants to tell the board in person. The bearers come in backwards singing a low tune and lift the whole bed.')
      })
      bed('forgive','Show him her admission to Aul','Send him to her. Get an unsent message for the dead.',()=>{
        f.arms='pass'
        consent()
        c.log('He asks about her house. Does she have eggs, can she get thread for darning in the right color? I promise to write it down and take the list across with me. He lies back, shutting his eyes very tightly.')
      },{disabled:c.done('after:house')?'':'Own a house in Aul'})
    }
  }
  if(n===11 && f.debt===1) {
    const free=!occupied(f,n)||mood(c,'guile')>=4||c.wears('ctPass')
    add('case','Look for the prisoner’s order',{group:'Osric',hint:'Overcome the jailer, wear a sapper’s sign or show guile 4.',disabled:free?'':'The jailer has the key.'},()=>{
      f.debt=2
      c.log('I find the order folded under a cup. Released on compassionate grounds, it says. Four years after she died. The ink runs where somebody put the cup down wet.')
      c.give('ctVow')
    })
  }
  if(n===4&&f.given.includes(0)&&!f.cup)g('beds','Look up the hospital men','',()=>{
    f.cup=true;c.give('ctGuard')
    c.log('Of the first beds sent down three have come back, with a new man in each. On one a note from Tem about how not to lose a good shield.')
  })
}
const goodWheel=f=>f.gearRing.join('')==='130'
function bronze(c,add,n,x) {
  const f=c.f,g=section(add,'The wheel chapel')
  if(n===19 && !f.gearDone) {
    for(let i=0;i<3;i++)g('turn'+i,['Crank sun and moon','Crank moon and gate','Crank gate alone'][i],'Advance one quarter turn clockwise.',()=>{
      f.gearRing[i]=(f.gearRing[i]+1)%4
      if(i<2)f.gearRing[i+1]=(f.gearRing[i+1]+1)%4
      c.log(goodWheel(f)?'The pins line up. Light comes through a slot in the wheel.':'The counterweight comes down a few inches.')
      if(goodWheel(f)) {
        f.gearDone=true;toggle(f,'sun',19,true)
        f.breaches[edge(19,35)]=true
        c.mark('wheel','Let the sun into the Bronze City')
        c.log('The dead go north. The weight tears a hole through the gap to the Court of Lampreys.')
      }
    },{hours:0})
    g('north','Release the ratchet','All three point north again.',()=>{
      f.gearRing=[0,0,0];c.log('Three flat cracks. The ratchet is home.')
    },{hours:0})
    if(!f.keeper)g('dial','Read the underside','Use a reflection in water or glass.',()=>{
      c.log('Clear in the reflected light. The short road for the dead goes north.')
      f.keeper=true
    },{disabled:x.water||c.has('ctGlass')||c.trait('focus')>=2?'':'Bring water or black glass'})
  }
  if(n===25) {
    const keep=section(add,'The man gathering faces')
    if(!f.tree)keep('graft','Help with the harvest','Carry a graft to the Yearwood.',()=>{
      f.tree=1
      c.log('The man is called Teal. “My daughter. Every last one. Her mother let them use a cast for the penny. They knocked them out by the hundred thousand. Then the day they killed the king they buried the whole issue here.”\n\nHe wants to know if a tree made of metal can be persuaded to grow older. “She was eleven.”')
    })
    if(f.tree===2) {
      const finish=()=>{
        f.tree=3
        grant(c,'Bud')
        wake(c,'grow')
        c.xp('wild',3)
      }
      keep('older','Graft in a year of growth','The leaves change. A new road opens to the Yearwood.',()=>{
        finish()
        f.face='new';f.cross.push(25)
        c.log('A flush of copper on the new leaf. The mouth is wider, and the brow is lower, the way her father’s brow has begun to hang over his eyes. “I didn’t know,” he says. “I had no idea what I was asking for.”')
        c.mark('age','Gave a year to a girl on a coin')
      })
      keep('coin','Plant the year next to her','Leave the girl as she was. The orchard bears coins.',()=>{
        finish()
        f.face='same';c.give('ctTin',2)
        c.log('Teal comes and stands by the new tree. On each bright penny is a face I think I know. “That’s me,” he says. “We looked that much alike.”')
      })
    }
    if(f.face==='same'&&f.treeDay<c.day)keep('windfall','Collect the windfalls','One pouch each day.',()=>{
      f.treeDay=c.day;c.give('ctTin');c.log('Each has left a soft impression on the leaf mold.')
    })
  }
  if(n===26&&!occupied(f,n)&&!f.heardBell)g('ledger','Find the note under the brush','Read about the plague of faces.',()=>{
    f.heardBell=true
    c.give('ctLeaf',2)
    c.log('“To the parents of the girl on the penny. We would not have let it happen if we had known about the trees. They do not age in the dark. I have stopped them coming up in my garden by feeding molten lead into the holes. Enclosed our best wishes.”')
  })
}
function mere(c,add,n,x) {
  const f=c.f,g=section(add,'The wedding line')
  if(n===36 && !f.bride)g('sash','Untie the red bow','',()=>{
    f.bride=1;c.give('ctLace')
    c.log('The pear rolls down the bank. Beneath the red ribbon a strip of white silk stained with a man’s sweat. There are two names on it and they are the same name twice.')
  })
  if(n===38&&f.bride===1&&!occupied(f,n))g('part','Follow the rope between the husbands','',()=>{
    f.bride=2
    c.log(f.kills.includes(n)?'The rope is in two pieces. There is one shadow.':'On one shirt the silk is wound around the right wrist. On the other, around the left. There is only one man here. He is being married on opposite sides of the same day.')
    c.log('On the inside of the knot a path in white thread to the chapel.')
  })
  if(n===45&&f.bride===2)g('chapel','Put both ends through the ring','Draw the chapel up the tow. Opens a shaft to Little Triumph.',()=>{
    f.bride=3
    f.breaches[edge(29,45)]=true
    c.log('The chapel begins to climb. Halfway up, the bride steps out of the dark. Her dress has gone brown with age. She takes both ends of the silk and holds them in one hand while she kneels on the step to say her vows.')
    c.mark('bride','Joined the two ends of a wedding day')
    changes(c,2,2)
  },{cost:{ctLace:1}})
  const record=section(add,'The drowned school')
  if(n===41 && !f.school)record('chalk','Trace the old coastline','Recover the teacher’s song.',()=>{
    f.school=1
    c.log('A blue line from the City of Keels to the Widow’s Walk. A white line to the Pit of Eels. The third is gone, but I can feel under my finger where a little green chalk lies in the cut. At each bend a circle with a note in it.')
  })
  const parts=schoolBends
  if(f.school===1 && parts.includes(n)&&!f.paper.includes(n))record('fragment','Copy the bend in the coast','One sheet of slate. A scholar can take a rubbing on a sleeve.',()=>{
    f.paper.push(n)
    c.log(['At the city the song went white. A little downstroke to indicate the surface of the water.','At the walk it went green. In the margin a child has written “again from the top”.','At the eels it went blue. A long line underneath all three notes.'][parts.indexOf(n)])
  },{cost:mood(c,'lore')>=4?{}:{ctSlate:1}})
  if(n===41&&f.school===1)record('slate','Piece the slates together','Find three fragments or wear the awakened moth.',()=>{
    f.school=2
    if(f.paper.length<3)c.log('The moth touches its feet to the empty grooves. Where the slate ought to be, three children’s hands appear in the shadow of its wings, each pointing to a note.')
    c.log('White, green, blue. The three notes of an exercise for a beginner on the organ. Three little slits on the slate where children pushed coins through to pay for their lives.')
    wake(c,'vision')
  },{disabled:f.paper.length===3||on(c,'Fly')?'':awake(f,'Fly')?'Equip Moth on the glass':'Find the three slates or wake the moth'})
  if(n===47 && f.school===2 && !f.sung && !occupied(f,n)) {
    for(let i=0;i<3;i++)record('note'+i,'Press '+['blue','white','green'][i],'Flood the chamber and stop the current first.',()=>{
      f.song.push(i)
      if(f.song.length<3)c.log('The old man leans forward and the pipe makes a note like a gull crying.')
      else if(f.song.join('')==='120') {
        f.sung=true
        c.log('Out of the great pipe a stream of wet heads. One by one the children crawl onto the loft and spit out their coins. The man at the organ drops forward against the keys. Where there was raw flesh on his back there is the smooth white skin of a baby.')
        c.mark('music','Played the drowned children to the surface')
        wake(c,'voice');c.give('ctTin',3)
      } else {
        f.song=[];pressure(c,1)
        c.log('A rattle in the pipes. They have swallowed the tune. Try again.')
      }
    },{disabled:!x.water?'Needs water':x.volt?'Current in the pipes':''})
  }
  if(n===42 && f.sung&&!f.voyage) {
    for(const [key,label,hint,line] of [
      ['go','Take them to the Lantern Sea','Open a passage there.','Their teacher goes in last. She closes every window and with her sleeve wipes the fog off the glass so that she can always see in.'],
      ['home','Keep the house above the water','Make this room a refuge. Earn three trust.','They come out with bits of the school in their hands. A broken stick of chalk. A graduation gown. A boy carries a small dead fish in the spoon he uses for dinner.']
    ])record(key,label,hint,()=>{
      f.voyage=key
      if(key==='go')f.cross.push(42)
      else {fort(f,n).cot=true;changes(c,2,3)}
      c.log(line);wake(c,'mercy');c.xp('heart',3)
    })
  }
  if(n===42 && !f.marked)record('moth','Touch the pattern on the glass','Receive a moth. Read a record elsewhere to wake it.',()=>{
    f.marked=true;grant(c,'Fly')
    c.log('The woman on the far side finishes threading the needle. I put my hand up to the window and something dry and warm puts a hand against mine.')
  })
}
function garden(c,add,n,x) {
  const f=c.f,a=section(add,'A child in the weave')
  if(n===53) {
    if(f.hearth<3)for(const [k,n] of [['wood',1],['ctCoal',2],['ctAmber',on(c,'Urn')?4:2]])a('tend'+k,'Feed the fire · '+c.item(k).name,n+' bundles of heat. Three required.',()=>{
      f.hearth+=n;wake(c,'grow')
      c.log('One of the figures at the fire draws back a fold of his cloak to let the heat in to his chest.')
    },{cost:{[k]:1}})
    if(f.hearth>=3 && !f.cub)a('hunter','Sit with the hunter','',()=>{
      f.cub=1
      c.log('He unrolls a long piece of cloth, bright with the picture of a boy in a black wood. At the end of it the white edge has begun to come away. “He was in the drive last winter. That’s as far as they got before the loom stopped.”')
    })
    if(f.cub===4 && !f.hunt) {
      for(const [k,text,hint] of [['last','Say the boy died in the drive','The old man hangs up his spear. Gain a refuge at the loom.'],['first','Say the wolf took the boy home','The old man goes to find him. Open a passage to Houndfell.']])a(k,text,hint,()=>{
        f.hunt=k
        if(k==='last')fort(f,54).cot=true
        else f.cross.push(53)
        c.log(k==='last'?'He spends the rest of the night combing the threads straight, laying them in the light as if they were hairs on a sleeping head. They put his spear across the doors at dawn.':'He calls his wife by name. I have never heard another person’s name spoken with so much relief. They leave with a lamp between them and a little bundle of clean clothes.')
        grant(c,'Skein')
        changes(c,2,1)
        c.mark('drive','Chose an ending to the winter hunt')
      })
    }
  }
  if(n===54 && f.cub===1&&!occupied(f,n))a('weave','Cut out the unfinished piece','A knife or blade 2.',()=>{
    f.cub=2
    c.log('The white threads catch on my teeth. At the bottom of the piece is the arm of a boy, complete except for the first finger of the left hand. The rest is loose wool.')
  },{disabled:c.has('knife')||c.rank('blade')>=2?'':'Need a knife or blade 2'})
  if(n===61 && f.cub===2)a('yarn','Show the spinner the loose ends','Provide daylight and extinguish any fire.',()=>{
    f.cub=3
    c.log('She passes a long bone needle in and out. “How does a story get to be true?” A house takes shape, a sled, the head of a wolf with something in its mouth. “There. That should be enough to get you into the picture.”')
    wake(c,'vision')
    c.give('ctAntler')
  },{disabled:x.sun&&!x.fire?'':'Need daylight and no flame'})
  if(n===63 && f.cub===3 && !occupied(f,n))a('drive','Step into the winter hunt','',()=>{
    f.cub=4
    c.log('I am behind the boy when the ropes tighten, and in front of him when he goes down. I see his small arm go right down the throat of the bitch. I see her take him up by the coat and carry him away beyond the line of the men. The picture ends here. I know which question the old man will ask.')
    c.give('ctLime',3);c.xp('lore',3)
  })
  if(n===62 && !f.seeded)a('bud','Hold the four seasons together','Move the sun and frost into this room.',()=>{
    f.seeded=true
    toggle(f,'water',62,true)
    fort(f,n).garden=true
    c.give('ctAmber',5);wake(c,'grow')
    c.log('The branches come together above me like the ribs of a vault. A thin stream runs out of the bark and down each root, and between the roots the year begins again.')
  },{disabled:x.sun&&x.ice?'':'Need ice and sunlight'})
}
const roads={1:'quay',25:'orchard',42:'under',53:'fell',79:'green'}
export function links(c,add) {
  for(const n of c.f.cross) {
    const inwards=c.at===roads[n]
    if(!inwards&&here(c)!==n)continue
    const target=inwards?id(n):roads[n]
    add('link'+n,'Walk to '+c.place(target).name,{group:'Old roads'},()=>{
      c.move(target)
      c.log('For a little way the road is the width of a foot. Then there is room for two.')
    })
  }
}
export function lives(c,add,field) {
  const n=here(c)
  if(n<16)siege(c,add,n,field[n])
  else if(n<32)bronze(c,add,n,field[n])
  else if(n<48)mere(c,add,n,field[n])
  else if(n<64)garden(c,add,n,field[n])
}
export function abroad(c,add) {
  const f=c.f,g=section(add,'The Long Funeral')
  links(c,add)
  if(c.at==='quay'&&f.porch===2)g('boat','Wait for the boat with blue seats','',()=>{
    f.porch=3
    c.log('It comes at the end of the working day. A little boy climbs up into the stern and holds a place with his arm out all the way across, long after the boatman has taken the fares. He wears no shoes.')
  },{hours:4})
  if(c.at==='orchard'&&f.tree===1)g('twig','Set Teal’s twig in the Yearwood','',()=>{
    f.tree=2
    c.log('It takes in the quiet between winter and spring. A little streak of bright metal runs from end to end of the twig and then there is a bud, rolled tight around an eyelid.')
  })
  if(c.at==='woods'&&on(c,'Bud')&&f.smoke<c.day)g('tin','Shake the leaves of the tin apple','Once a day. Gain one gold leaf and three walking roots.',()=>{
    f.smoke=c.day;c.give('ctLeaf');c.give('ctRoot',3)
    c.log('One yellow leaf turns over and turns over until it lies face up in the dirt. At the root three little green shoots are getting up to walk.')
  })
  if(c.at==='afterHouse'&&f.arms==='pass'&&!f.legacy)g('osric','Read Osric’s questions aloud','',()=>{
    f.legacy=true
    c.give('ctLime',6)
    c.log('There is a woman in the doorway who is missing the end of one finger. “He still thinks it was an accident,” she says. “Tell him yes, there are eggs. The thread I can manage without.”')
    c.mark('hands','Asked a prisoner the small questions that remained')
  })
}
