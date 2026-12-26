// The desks run against the same physics as a paying shift (rail.mjs).
// 'pass' accepts a complete run; 'feedback' diagnoses an unmet requirement.
export const cards={
  cradle:{
    name:'The missing tooth',line:'S...D',limit:16,queue:'rr',goal:2,
    task:'Deliver both parcels by beat 16. Your first strip lacks a delivery rule.',
    tip:'Edit strip A. Add a rule at the top. Choose “can deliver”, then “Deliver”. Run the whole line. The first matching rule wins each beat.',
    story:'Tay gives you a hopper of felt teeth. They go in a child’s rocking horse so that when it bites the child it will only bruise.',
    won:'The horse works its jaw. The spring-mender grins. “Now I can tell you where I got your runner.”',
    advice:'Press Step to watch what happens at the dock. The first matching rule needs to outrank “carrying”.'
  },
  two:{
    name:'Two laundries',line:'R..S..W',starts:[4],limit:31,queue:'rwwr',goal:4,
    task:'Four bundles, red to stop 1, white to stop 7. Start at 4. Return to the middle empty.',
    tip:'After Collect and Deliver, put “red parcel → Step −” above the usual carrying rule. Empty on the low side? Step +. Otherwise step −.',
    story:'At the bottom of the cutting, two wash houses share a line. The women at one take shirts and the women at the other take in shrouds. Only one washes red.',
    won:'All four come back clean. At the red end a girl turns a shirt inside out and hangs it up again. She has been learning to read the names on the labels.'
  },
  mint:{
    name:'Tin whistles',line:'SHP.QLD',queue:'rrr',limit:52,goal:3,wear:2,recipe:{r:'HPQL'},
    task:'Make three whistles. Heat, press, quench, lathe in order. Normally each tool jams every second use and iron stays hot for four beats. With the self-cleaning die, jams come every fifth use and heat lasts six beats. Ring to clear a jam.',
    tip:'Add “can fit → Fit” and “tool jammed here → Ring” above carrying. Fix jams on the return journey or on the next approach.',
    story:'Tay strikes the three blanks on the table. Three different notes. “If the finished ones all sound the same I’ll eat this cap.”',
    won:'The spring-mender takes a pinch of snuff and considers the cap. “One of them is a hair flat. God be thanked.”'
  },
  steam:{
    name:'Before the relief valve',line:'S.....D',limit:25,goal:2,queue:'rw',
    vents:(t,x)=>x===3||x===6,
    task:'Two deliveries, no steam burns. Stops 3 and 6 vent every beat. Leap two stops with a full spring. Leave two beats between leaps, or one with the short-return spring.',
    tip:'Test “carrying” AND “unsafe toward +” to leap on the way out. Reserve the other leap for an empty hand and danger toward −. Wait for the spring when necessary.',
    story:'The man who very nearly sold the valve to the navy has offered to stand guard with a bucket. You ask him instead to take several steps back.',
    pass:s=>!s.scald,feedback:'Any contact with steam spoils this certificate, even with an empty hand.',
    won:'The big piston goes up and down twice more. Nothing scorches. You hear the man pour his bucket away very quietly on the stairs.'
  },
  blind:{
    name:'Night post',line:'D..S..D',starts:[4],goal:4,queue:'wwww',blind:'rwwr',limit:31,
    task:'Deliver four identical letters. Read “blue mark here” at 4 before collecting. Blue goes to 1, blank to 7. The mark vanishes once picked up. Wrong addresses lose letters.',
    tip:'Light the private lamp while collecting a blue letter. Darken it while collecting any other. Test “carrying” AND “lamp on” to decide when to go left.',
    story:'Somebody has removed every address on the requisition of a very important man. The postmistress has outlived five such men and has kept her indigo pencil.',
    won:'The postmistress puts a pencil behind your ear. “If he asks about the dots I’ll say I dropped a blueberry in the sorter.”'
  },
  sluice:{
    name:'The narrow canal',line:'S.BGB.D',goal:2,limit:31,queue:'rr',
    task:'Two deliveries. Ring on either bell to raise the shutter for three beats, or six with a signal relay. “Call here” means you are on a bell beside a closed shutter.',
    tip:'Prioritize calls above motion. Watch the shutter clock from the far side on the return journey.',
    story:'Men once hauled the bobbins across the water by hand. The shutter kept in the smell. Since the men went below the smell has become valuable to science.',
    won:'A long pale animal in a glass cylinder takes the air as Wool comes back from the far bank. Tay calls it Cousin.'
  },
  choir:{
    name:'Both banks at once',line:'SB.G.BD',goal:2,limit:36,queue:'ww',starts:[1,6],twin:true,duration:9,
    task:'Deliver two. Ring both bells together to open the shutter for nine beats, or twelve with a signal relay. A starts at 1. B can wait on 6. Bodies can share a stop.',
    tip:'The spare body can use A’s own strip. Put “call here → Ring” first, then “second body → Wait”. Both must be able to ring when the gate closes.',
    story:'This valve was designed by two brothers who so distrusted each other they refused to live on the same side of the water.',
    won:'The last bobbin goes over just as the second bell falls silent. The two bodies stay there a beat, face to face, looking for another question.'
  },
  bridge:{
    name:'A change of trains',line:'S.BGHPD',goal:2,limit:38,queue:'wr',recipe:{w:'HP',r:'HP'},wear:1,
    task:'Send two wheels through a one-way shutter. Tools jam every use, or every fifth use with the self-cleaning die. The shutter opens for twelve beats, or fifteen with a signal relay. Leap from 5 to 3 on the way back before it closes, or keep the crossings short.',
    duration:12,
    tip:'First piece reaches 3 on beat 3. Ring there on 4, then move. Give on 11 and hurry back. Clear jams on the second delivery.',
    story:'The train companies are haggling over a mile of track. Each has agreed to maintain the half nearest its own bank, including the two feet where the halves almost meet.',
    won:'Tay takes the wheel in both hands and stares across the gap for a while. “They could have put a pair of shut doors there and I would still have got to you.”'
  },
  single:{
    name:'Four teeth in the world',line:'S...D',queue:'rrr',goal:3,limit:26,max:4,
    task:'Deliver three using at most four rules on strip A. A torn half of the original blueprint.',
    tip:'Try the first circuit again. The quiet part of the problem is what happens on the return trip.',
    story:'On the back of this card Tay finds her father’s name listed under “Worn Parts”. A neat pencilled mark shows how many years they expected to get out of him.',
    won:'“When I was small he made a toy like this out of corks. That last instruction, come back if there’s nothing to do. I never thought it was clever until he didn’t.”'
  }
}
export const services={
  door:{
    name:'Bread through the hatch',line:'S...D',limit:24,goal:2,queue:'rr',
    refuse:(s,b)=>b.x===5&&s.t<9,
    ask:(s,b)=>b.x===5&&!s.calls[5]&&s.t>=9,
    window:s=>!!s.calls[5],
    task:'Take two loaves to Syb, who works nights. Until beat 9 she asks for quiet. Wait at stop 5 when asked to stop. Then ring when called, before the first delivery. No unwanted offers.',
    tip:'Use “stop requested → Wait” and “call here → Ring” before delivery. Watch the hand signal on arrival.',
    story:'Syb had her last caller removed for banging on the hatch. A woman in a cellar has as much right to a morning in bed as anybody.',
    pass:s=>!s.refused&&s.rings===1,
    feedback:'Syb wants exactly one ring and no offers while the hand is raised.',
    won:'“The little thing stood there with my breakfast while I finished my dream. I was dancing in it, and I got to the difficult bit, and for once I did it right.”',
    again:'Syb has a tray ready at the hatch. Her old caller is round for tea. Neither of them will admit to dancing.',
    job:'door',mark:'breakfast',title:'Gave a night worker her mornings back'
  },
  beat:{
    name:'The floor below',line:'..B..',starts:[3],limit:12,linger:true,
    ask:()=>false,
    task:'Stand at 3. Ring exactly on beats 2, 4, 8 and 10. Old Sal wants the others silent, including beat 12.',
    tip:'One way uses three rules. Wait on every odd beat, wait on every third beat, otherwise ring.',
    story:'Sal can no longer hear the tune in the hall upstairs. The bass still comes through the floor. She wants help with the part where she has to lift her feet.',
    pass:s=>s.notes.join(',')==='2,4,8,10',
    feedback:'The timing has to be exact. Only rings on 3 count. Read the trace for stray notes.',
    won:'Her steps have astonishing authority. Other people come to the door and wait there grinning until Sal gives them the nod.',
    again:'There are chalk footprints now, all over the concrete floor. Even the people waiting outside are doing the steps.',
    job:'beat',mark:'dancing',title:'Started a dance school below the foundries'
  },
  wash:{
    name:'A dry Sunday',line:'R..S..W',starts:[4],limit:36,queue:'rwwr',goal:4,
    refuse:(s,b)=>b.x===7&&s.t%3===0,
    task:'Sort four bundles by colour. The white dock refuses parcels on every third beat. Wait when a hand is raised. No rejected offers.',
    tip:'Try a strip from Two laundries. Put a stop request above motion. Don’t wait when you have already put down the parcel unless you have time.',
    story:'Two families still share a pump and have not spoken since the day a cat’s body came out with the wash. Neither family has ever owned a cat.',
    pass:s=>!s.refused,
    feedback:'An attempt on a closed hatch upsets the truce, even if you deliver later.',
    won:'Two children duck under the same line of sheets. By the time their mothers have found them the mothers have found each other.',
    again:'On dry Sundays the two families play a game of dividing the work. Whoever gets the smallest pile must tell the longest story.',
    job:'wash',mark:'wash',title:'Reopened the laundry lane'
  },
  mail:{
    name:'The absent address',line:'D..S..D',starts:[4],queue:'wwww',blind:'wrwr',limit:34,goal:4,
    task:'Post four letters using the private lamp. Blue goes to stop 1, plain to 7. This time a widow asks that the runner forget the address at every door.',
    tip:'Modify your Night post strip. End your delivery rule by darkening the lamp.',
    story:'Merren’s husband knew the names of every person who owed money to the pay office. So did the box they found by his bed after his funeral. She has burned the box.',
    pass:s=>s.clear===4,feedback:'A lit lamp after even one delivery keeps a name on file.',
    won:'Merren inspects the lamp under a cushion. “My husband had a good memory too. They found a way to make him very ashamed of it.”',
    again:'Merren will still not leave an address. There is a pencilled note on the inside of the hatch. How to reach me in case of fire.',
    job:'mail',mark:'forget',title:'Taught a letter carrier how to forget'
  },
  rescue:{
    name:'Under the stairs',line:'S.BGB.D',goal:2,queue:'rw',limit:37,starts:[1,5],twin:true,duration:9,
    task:'Two rescue baskets across the shutter. Bells 3 and 5 together buy nine beats, or twelve with a signal relay. The tunnel vents on stop 2 in both directions every beat. No burns.',
    vents:(t,x)=>x===2,
    tip:'A can leap from 1 to 3 and back. Start from Both banks at once, then add leap rules by exact stop and load.',
    story:'A small band of holdouts from the last rent strike live under the floor. They are not on the roll of tenants. By the landlord’s arithmetic this means there is nobody to bring out.',
    pass:s=>!s.scald,feedback:'Even the empty basket must come back without a burn mark.',
    won:'The first basket holds a mattress lashed tight with a man inside. In the second, still holding up the roof with both hands, his daughter.',
    again:'There is a crowd of people under the stairs. They are having an extraordinary general meeting on whether to leave them up as a monument.',
    job:'rescue',mark:'baskets',title:'Counted the people under the stairs'
  }
}
export const orders={
 bar:{name:'Iron bars',recipe:'HPQ',result:'iron',fee:{ore:2},rate:1,wage:0,need:2,
    desc:'The first contract keeps the lamps burning. Pay for two measures of ore. Each finished piece earns an iron bar.'},
 dial:{name:'Pocket dials',recipe:'HPL',result:'lgDial',fee:{iron:1},rate:1,wage:1,need:3,
    desc:'One for each of three shift captains. A dial is also the governor for an independent service body.'},
 reed:{name:'Blank reeds',recipe:'CPQL',result:'lgReed',fee:{wood:2},rate:1,wage:1,need:3,
    desc:'Soft wood opened up, stamped, soaked and turned into a strip. Needed to seat a mind in a new body.'},
 rope:{name:'Fireproof cable',recipe:'CLP',result:'rope',fee:{cloth:1,salt:1},rate:2,wage:0,need:3,
    desc:'Clean the fibres before twisting the cable. The company wants a full cartload.'},
 glass:{name:'Violet lenses',recipe:'LHPQ',result:'gem',fee:{iron:1,oil:1},rate:1,wage:0,need:3,
    desc:'A jeweller asks for three lenses before the last light. Glass goes from lathe to heat, then press and bath.'},
 heart:{name:'Split escapements',recipe:'CHPQL',result:'lgHeart',fee:{iron:1,wood:1},rate:1,wage:2,need:4,
    desc:'Five operations and four pieces in one shift. Two bodies can share the line. A split escapement lets a runner decline its next order.'}
}
// Permanent purchases, one fitting at a time. Copy the chosen fitting
// alongside a posted program so later changes to the test body cannot
// strand a service runner. The hand reader always remains available.
export const fittings={
  jig:['Self-cleaning die','In cards and orders a machine jams every fifth use instead of its usual cycle. Hot pieces keep for six beats.','assay','stScale',c=>c.rank('craft')>=4,'Craft 4'],
  quick:['Short-return spring','Leap or punch again after one other beat. Both bodies on rails. In the ring, only your own fighter.','star','stSoot',c=>c.rank('lore')>=4&&c.trait('focus')>=1,'Lore 4 and focus 1'],
  shield:['Spray casing','Shield each rail body against one steam vent per run. Cross without a burn or cargo loss.','tide','stMud',c=>c.trait('rain')>=2,'Rain 2'],
  hand:['Stop cord','A raised hand interrupts a runner with cargo. It waits one beat in place of its programmed command.','ward','stLinen',c=>c.rank('heart')>=4,'Heart 4'],
  link:['Signal relay','Each bell opening lasts three additional beats on shutter lines.','survey','stClay',c=>c.rank('wild')>=4&&c.trait('sight')>=1,'Wild 4 and sight 1'],
  guild:['Guild mark','Accept a signed promise of a pocket dial instead of paying one at a client’s door. Use one paper of safe conduct per placement.','law','stPounce',c=>c.rank('guile')>=4,'Guile 4']
}
export function fitRail(plan,rig){
  if(!rig)return plan
  const p={...plan,rig}
  if(rig==='link'&&p.line.includes('G'))p.duration=(p.duration||3)+3
  if(rig==='jig'&&p.wear){p.wear=5;p.hot=6}
  return p
}
export function gearMenu(c,add,show){
  const f=c.f
  for(const [id,[name,hint,k,mat,ok,need]] of Object.entries(fittings)){
    if(f.rig===id)continue
    if(f.fittings[id])show('rig'+id,'Fit '+name,hint,()=>{f.rig=id;c.log(hint)},'','Fittings')
    else{
      const easy=c.done('study:'+k)||ok(c)
      const cost=easy?{}:c.state.bag[mat]?{[mat]:1}:null
      add('rig'+id,'Make '+name,{group:'Fittings',hours:1,cost:cost||{},hint:hint+' Keep the fitting for reuse.',
        disabled:cost?'':need+', the corresponding college licence or its field reagent.'},()=>{
        f.fittings[id]=true;f.rig=id;c.log('Tay makes two shallow cuts for the clamp. '+hint)
      })
    }
  }
  if(f.rig)show('unfit','Remove the fitting','Keep it in the shed.',()=>{f.rig='';c.log('The brass pin goes back on its hook.')})
}
export function factory(f,id){
  const o=orders[id]
  const line='S'+f.tools+'D'
  return fitRail({
    name:o.name,line,limit:60,queue:'rrrr',goal:4,wear:2,recipe:{r:o.recipe},
    starts:f.pair?[1,1]:[1],task:'Quota '+o.need+' of 4 · '+[...o.recipe].join(' → ')+'. Tools jam every second use, or every fifth use with the self-cleaning die. Ring to clear a jam. Press heated pieces within four beats, or six with the die. A and B can pass each other. A takes first.',
    tip:'Put jam and fit rules before walking. Tools work on either trip. Rearrange heads on the floor, or program a return pass. Jams belong to the line, not the individual body.',
    story:o.desc
  },f.rig)
}
export const railPass=(s,p)=>s.give>=(p.goal||0)&&(!p.pass||p.pass(s))
