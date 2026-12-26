// sailDeck (board at coast). Items sailLens, sailPeal, sailScale.
// Deeds sail:pilot, sail:orchard, sail:escape, sail:accord, sail:inquest,
// sail:spoil, sail:hatch, sail:charted, sail:bones, sail:circuit.
// sail:sleeve at Down after hatch. savedWind holds a heading until Pearl
// spends it on a compass leg. Switching watches or taking a shortcut keeps it.
// Clockwork packet hooks, licences and free sling travel in sail/post.mjs.
// sail:voice, sail:swap, sail:mirren and two careers in sail/tender.mjs.
// The winter inquiry owns shared relief flags. See sail/winter.mjs for
// the public handoffs with below and wheel. sail:aidsea funds a lookout.
import {winter,inquiry,settle,notebook} from './sail/winter.mjs'
import {stores,kit} from './sail/stores.mjs'
import {lineText,lineWork,deckWork,deliver,loseTow} from './sail/lines.mjs'
import {casebook,postscript,familiesAt} from './sail/letters.mjs'
import {commissions} from './sail/orders.mjs'
import {reefs} from './sail/packet.mjs'
import {service,postScene,entrance,post} from './sail/post.mjs'
import {packetTests} from './sail/packet-tests.mjs'
import {tender,tenderArrival,tenderAfter,tenderHint,tenderLine,tenderEntry,desk,deskText} from './sail/tender.mjs'
const ports = {
  E3: ['Shingle Bay', 'A thin white line of broken pottery marks high water. A notice offers the use of a confiscated boat in exchange for soundings.', 'apples','B1'],
  D2: ['Down', 'A hundred cliff nests face the prevailing wind. In the schoolyard children practise gliding with sheets stretched between their wrists.', 'quilts','A5'],
  B1: ['King’s Wick', 'A round tower stands on a single column of basalt. Beyond its black windows a pot of fat spits like a frying breakfast.', 'soot','E5'],
  A3: ['Long Acre', 'A line of pear trees rocks as one. Twice a minute the earth coughs up a fountain taller than the steeple.', 'pears','D2'],
  C4: ['Straw Roads', 'A fleet of reed houses, doors open on the sea. The children sail to one another’s bedrooms in the good soup pans.', 'rafts','A3'],
  E5: ['Kiln', 'Huge ceramic pipes run from the smoking hills out under the bay. At night you can watch the lobsters choose their own temperature.', 'tiles','C4'],
  A5: ['Last Anchorage', 'The inn stands upside down on a reef. It was the stern cabin of a colossal ship. The lower decks drop away beneath it.', 'brass','E3']
}
const names = Object.keys(ports)
const headings = ['North','East','South','West']
const crew = {
  gull:['Pearl, a goose','Can sail against the wind in two hours.'],
  diver:['Fenn, a diver','Adds two breaths on wreck dives. Can pilot over reefs.'],
  smith:['Osa, a cooper','Prevents one point of squall damage. Carries two extra water.']
}
const site = p => ports[p]?.[0] || (p==='C3'?'The Navel':reefs.includes(p)?'Reef':'Open sea')
const wind = hour => Math.floor(hour/3)%4
const tide = hour => hour%6<3?'low':'high'
const capacity = f => f.ribs ? 10 : 7
const water = f => f.mate==='smith'?8:6
const bearing = {D2:'north',E5:'east',A5:'west'}
const fragments = {
  D2:'The sea goose beds down facing north. The nib of its bill describes the first stroke.',
  E5:'The second stroke goes east. A kiln mark, stamped on the bottom of every bowl here.',
  A5:'A shipwright’s rule on the capsized rudder. When your work is done, strike west.'
}
const sea = [
  'A wall of green water rises, full of fish going about their afternoons.',
  'Something in the wake takes a great wet sniff.',
  'The clew knocks against the mast. A handful of orange crabs drop onto the deck.',
  'The sea is thin here. You can see the shadows of clouds passing underneath.',
  'A gull struggles overhead with a pair of very good trousers.',
  'Porpoises briefly take an interest in your steering.'
]
function course(c,i) {
  const f=c.f, x=f.p.charCodeAt(0)-65+[0,1,0,-1][i], y=+f.p[1]+[-1,0,1,0][i]
  if(x<0||x>4||y<1||y>5) return
  const p='ABCDE'[x]+y, w=wind(c.hour), head=(i+2)%4===w
  const h=(i===w?1:head&&!f.canvas&&!f.reach&&f.mate!=='gull'?3:2)+(f.towline?1:0)
  return {p,h,x,y}
}
function hazards(c,{p,x,y},hours){
  const f=c.f,at=c.hour+hours
  const rocky=reefs.includes(p)&&tide(at)==='low'&&f.mate!=='diver'&&!f.reach
  const lit=rocky&&c.done('wheel:lamps')&&f.litDay!==1+Math.floor(at/24)
  const reef=rocky&&!lit
  const force=Math.max(0,2-Number(f.mate==='smith')-Number(c.done('sail:aidsea'))-Number(c.trait('rain')>=3))
  const storm=(at+x+2*y)%7===0&&!f.brace&&force>0
  const whirl=p==='C3'&&tide(at)==='high'&&!f.pilot
  const hit=(reef?2:0)+(storm?force:0)+(whirl?2:0)
  return {at,hit,lit,danger:[reef&&'exposed coral',storm&&'squall',whirl&&'whirlpool'].filter(Boolean).join(', ')}
}
function reset(c) {
  const f=c.f
  loseTow(c)
  f.brace=f.reach=false
  f.p='E3'
  f.hull=capacity(f)
  f.water=water(f)
  f.hold=[]
  f.pattern=''
  c.move('coast')
}
function arrive(c,p,leg=false) {
  const f=c.f
  f.brace=f.reach=false
  f.p=p
  f.pattern=''
  if (ports[p]) {
    f.water=water(f)
    c.log('You tie up at '+site(p)+'. The water jars go ashore and come back full.')
    if(!f.visits.includes(p)){
      f.visits.push(p)
      c.xp('wild',2)
      if(f.visits.length===names.length){
        c.give('coin',12)
        c.give('sailLens')
        c.log('The last gap in your chart fills with ink. The survey purse sewn under the thwart opens of itself. A smoked lens falls out with the money.')
        c.mark('charted','Surveyed the seven landings')
      }
    }
  } else c.log(p==='C3'?'A wet marble stair hangs down from the sky. The lowest step just scratches the water.':c.pick(sea))
  tenderArrival(c,leg)
}
function navigate(c,add){
  const f=c.f, port=ports[f.p]
  function passage(i,leg,release=false) {
    const {p,h}=leg
    const catchWind=!release&&f.mate==='gull'&&!f.savedWind&&c.done('sail:sleeve')&&wind(c.hour)===(i+2)%4
    const stored=headings[(i+2)%4]
    const action=add(release?'fly':headings[i][0],(release?'Open Pearl’s sleeve · ':'')+headings[i]+' to '+p+' · '+site(p),{group:'Set course',hours:h,
      disabled:f.water?undefined:'Out of water. Distil a jar on deck.'},()=>{
        f.water--
        if(release){
          f.savedWind=''
          c.log('Pearl pulls the string. The sleeve goes limp and every sail on the Magpie fills at once.')
        }
        if(lit){
          f.litDay=1+Math.floor(at/24)
          c.log('The new lamps go dark one after another. You steer through the only patch of light left.')
        }
        f.hull-=hit
        if(hit) c.log('You run into '+danger+'. The hull takes '+hit+' damage.')
        if(f.hull<=0){
          reset(c)
          c.log('She turns over with awful delicacy. The excise cutter tows you and the empty hull home. The yard will have her afloat again by morning.')
          c.hurt(5)
        } else {
          if(catchWind){
            f.savedWind=stored
            c.log('Pearl ties off the sleeve with her beak. A wind blowing '+stored.toLowerCase()+', to use when you please.')
          }
          arrive(c,p,true)
        }
      })
    // The engine has applied time modifiers. Preview and sail on the same tide.
    const {at,hit,danger,lit}=hazards(c,leg,action.hours)
    const warning=hit>=f.hull?' Will sink the boat and lose the cargo.':
      f.towline==='C2'&&at>f.winter.deadline?' Arrive after the pier floods.':''
    action.hint='Arrive at '+tide(at)+' tide. '+(lit?'Use the shore lamps. ':'')+(hit?danger+' (−'+hit+' hull).':'Clear passage.')+warning+(action.hint?' '+action.hint:'')
    if(hit<f.hull)action.hint+=(catchWind?' Catch a wind toward '+stored.toLowerCase()+'.':'')+tenderHint(f,p)
    return action
  }
  for(let i=0;i<4;i++) {
    const leg=course(c,i)
    if(!leg) continue
    const regular=passage(i,leg)
    const fair=1+Number(!!f.towline)
    if(f.mate==='gull'&&f.savedWind===headings[i]&&leg.h>fair&&regular.hours>1)passage(i,{...leg,h:fair},true)
  }
  function deck(id,name,opts,fn){add(id,name,{group:'On deck',...opts},fn)}
  if(f.p==='E3') deck('land','Go ashore at Shingle Bay',{hours:0,hint:f.towline?'The tow returns to anchor.':''},()=>{
    if(f.towline)loseTow(c)
    c.move('coast')
    c.log('The harbour boys watch your lines. Perishables keep aging in the hold.')
  })
  else deck('tow','Signal for a tow home',{hours:8,hint:'The cutter claims all trade cargo for its trouble. Includes repairs.'},()=>{
    reset(c)
    c.log('The revenue men eat their lunch first. Then they take your hawsers.')
  })
  if(!port&&f.water<water(f)) deck('boil','Distil two jars of water',{hours:3},()=>{
    f.water=Math.min(water(f),f.water+2)
    c.log('Your sail catches the steam from a pot of brine. You scrape salt off the bottom.')
    c.give('salt')
  })
  if(f.hull<capacity(f)){
    deck('patch','Patch up to four hull',{cost:{wood:1}},()=>{
      f.hull=Math.min(capacity(f),f.hull+4)
      c.xp('craft')
      c.log('You chisel out a soft spot and hammer in a new plug.')
    })
    if(port) deck('yard','Work for a full refit',{hours:f.yards?.includes(f.p)?2:5},()=>{
      f.hull=capacity(f)
      c.xp('craft')
      c.log(f.yards?.includes(f.p)?'Two pairs of hands take each side. You are afloat again before the paint is dry.':'You spend a tide on your back painting initials on other people’s boats. At last they get around to yours.')
    })
  }
  if(!port&&f.p!=='C3'){
    if(!f.fished.includes(f.p)) deck('trawl','Haul a bottom net',{hours:2,hint:'Once per square each day. Reefs yield better catches.'},()=>{
      const coral=reefs.includes(f.p)
      f.fished.push(f.p)
      c.give('fish',coral?3:1)
      const find=c.pick(coral?['gem','iron','oil','sailScale']:['rope','salt','wood','cloth'])
      c.give(find)
      c.xp('wild')
      c.log('You pick the catch out of the mesh. Among the fish you find '+c.item(find).name.toLowerCase()+'.')
    })
    if(f.p==='A1'&&!f.bones){
      deck('bone','Climb the white spars',{hours:2},()=>{
        f.bones=true
        c.mark('bones','Visited the cemetery at sea')
        c.give('sailScale',3)
        c.log('Ribs. A mile of them, with the high nests of storm birds in the joints. Each skull bears a different town seal. The one still wreathed in rotten pears has snapped teeth and a hook as big as a gate.')
      })
    }
  }
  if(port){
    if(!f.ribs) deck('ribs','Fit iron ribs (+3 hull)',{cost:{iron:2,wood:1},hours:3},()=>{
      f.ribs=true
      f.hull+=3
      c.log('She sits lower, and her voice has dropped an octave.')
    })
    if(!f.canvas) deck('canvas','Rig a jib',{cost:{cloth:2,rope:1},hours:2,hint:'Shorten headwind passages to two hours.'},()=>{
      f.canvas=true
      c.log('She comes about at a touch, quick as a cat.')
    })
    if(f.crew.length>1) for(const k of f.crew) if(k!==f.mate)
      add('mate'+k,'Give the watch to '+crew[k][0],{group:'Crew',hours:0,hint:crew[k][1]},()=>{
        f.mate=k
        f.water=water(f)
        c.log(crew[k][0]+' takes the tiller. The others go below.')
      })
  }
}
function freight(c,add) {
  const f=c.f, port=ports[f.p], room=f.rack?5:3
  commissions(c,add,ports)
  if(port) {
    const [,,good,target]=port
    add('load','Load '+good,{group:'Freight',cost:{coin:2},hours:0,disabled:f.hold.length>=room?'Hold full':undefined,
      hint:'Deliver to '+site(target)+' ('+target+') within '+(c.done('sail:kinsea')?14:12)+' hours for 7 coin, later for 4. Other ports pay 1.'},()=>{
      f.hold.push({from:f.p,due:c.hour+(c.done('sail:kinsea')?14:12)})
      c.log('You lash a consignment of '+good+' to the gratings. The bill is drawn on '+site(target)+'.')
    })
    if(!f.rack) add('rack','Extend cargo rack to five lots',{group:'Freight',cost:{rope:2,wood:2},hours:2},()=>{
      f.rack=true
      c.log('You shift the galley aft. From now on all cooking takes place in a stiff breeze.')
    })
  }
  for(const key of new Set(f.hold.map(h=>h.from))) {
    const [,,good,target]=ports[key], lots=f.hold.filter(h=>h.from===key)
    const fresh=lots.filter(h=>h.due>=c.hour).length
    const due=fresh?Math.min(...lots.filter(h=>h.due>=c.hour).map(h=>h.due))-c.hour:0
    const total=!port?0:f.p===target?4*lots.length+3*fresh:lots.length
    add('sell'+key,(port?'Sell ':'Jettison ')+lots.length+' × '+good+(port?' for '+total+' coin':''),{group:'Freight',hours:0,
      hint:'Bound for '+site(target)+' ('+target+'). '+fresh+' express'+(fresh?', next expires in '+due+'h':'')+'.'},()=>{
      f.hold=f.hold.filter(h=>h.from!==key)
      if(total) c.give('coin',total)
      c.log(port?'The buyer checks the manifest twice and counts out '+total+' coins.':'One by one the packages slip into the sea.')
      if(f.p===target&&fresh&&!f.delivered.includes(key)){
        f.delivered.push(key)
        c.xp('guile',2)
        if(f.delivered.length===2)c.log('Two seals on your bill. The yards will take you on for mixed cargo now. Look under Freight for the shipyard orders.')
        if(f.delivered.length===names.length) {
          c.mark('circuit','Carried express freight on every line')
          c.give('gem',3)
          c.log('Your seven seals make a rose. By old fleet custom you get to keep the gems out of the stamp handle.')
        }
      }
    })
  }
}

// An air pocket is a checkpoint within a single dive. Loot only survives the ascent.
function wreck(c,add){
  const f=c.f
  const surface=()=>{
    const safe=f.air>=f.depth
    f.air=0
    if(!safe){
      c.log('You drop everything and claw your way up. Fenn rolls you over a barrel until the water runs out.')
      c.hurt(4)
    } else {
      c.log('You come up under a chair bolted to the ceiling. Fenn takes your bag.')
      for(const item of f.bag) {
        if(item==='box'){
          f.box=true
          c.log('Inside the pay chest a false bottom hides the drowning list. Every member of the crew signed for a berth knowing the ship would be scuttled. The names are all in the same hand.')
        } else {
          if(item==='iron')f.hinges=true
          if(item==='gem')f.emerald=true
          c.give(item)
        }
      }
    }
    f.bag=[]
  }
  const dive=(id,label,cost,fn)=>add(id,label+' (−'+cost+' air)',{group:'The wreck',hours:0,disabled:f.air<cost?'Too little air':undefined,
    hint:id==='deep'?'Leave '+(f.depth+1)+' air for the ascent.':(id==='box'&&!c.has('knife')?'A knife saves two air. ':'')+(f.air-cost<f.depth?'Too little air to surface with the haul.':'Enough air to surface.')},()=>{
    f.air-=cost
    fn()
    if(!f.air) surface()
  })
  add('up','Surface',{group:'The wreck',hours:0,hint:f.air>=f.depth?'Carry everything up.':'Lose the haul and take 4 damage.'},surface)
  if(f.depth<3) dive('deep','Descend one deck',1,()=>{
    f.depth++
    c.log(f.depth===2?'The gun deck. An upturned cup as wide as a cartwheel holds a dwindling bubble.':f.box?'The counting room. The net you cut hangs loose against the wall.':'The counting room. A pay chest lies in a tangle of old net.')
  })
  if(f.depth===1&&!f.hinges&&!f.bag.includes('iron')) dive('iron','Pry loose two hinges',1,()=>{
    f.bag.push('iron','iron')
    c.log('One breaks loose with a shriek, the second with only a little squeal.')
  })
  if(f.depth===2&&!f.bubble) add('air','Breathe under the cup (+3 air)',{group:'The wreck',hours:0},()=>{
    f.bubble=true
    f.air+=3
    c.log('You taste the last day of the old navy. Powder smoke and lemon.')
  })
  if(f.depth===3&&!f.box&&!f.bag.includes('box')) dive('box','Free the pay chest',c.has('knife')?2:4,()=>{
    f.bag.push('box')
    c.log('You slip the sling about your neck. The light above is no bigger than a penny.')
  })
  if(f.depth===3&&!f.emerald&&!f.bag.includes('gem')) dive('glass','Pick out an emerald',3,()=>{
    f.bag.push('gem')
    c.log('The purser wore it in his good ear.')
  })
}
function island(c,add){
  const f=c.f,p=f.p
  const act=(id,label,opts,fn)=>add(id,label,{group:site(p),...opts},fn)
  function sign(k) {
    f.crew.push(k)
    f.mate=k
    f.water=water(f)
    c.log(crew[k][0]+' joins the crew and takes the watch. '+crew[k][1])
  }
  if(bearing[p]&&!f.clues.includes(p)) act('rune','Trace the tide mark',{},()=>{
    f.clues.push(p)
    c.log('A picture of the hanging stair at C3. '+fragments[p])
    c.xp('lore')
  })
  if(p==='D2'&&!f.egg&&!f.hatch){
    const egg=act('egg','Take the cold egg to Kiln',{hint:'Deliver to E5 within eight hours. Late eggs can be revived with oil.'},()=>{
      f.egg=c.hour+egg.hours+8
      c.log('A schoolboy presses a goose egg under your coat. “Don’t turn it over. She knows which way the sky is.” It knocks once at the breastbone.')
    })
  }
  if(p==='D2'&&f.hatch&&!c.done('sail:sleeve')) act('school','Take Pearl back to school',{hint:'Learn to save a headwind for a later crossing.'},()=>{
    c.mark('sleeve','Taught a goose to bring the wind home')
    c.log('At the sound of the bell Pearl walks straight into the third form and bites a boy on the wrist. He throws both arms round her. “She knows me!” The class give her the long silk sleeve they use to measure the wind. She ties a knot in the mouth of it. The schoolmaster takes notes.')
    c.log('With Pearl on watch, sail into a headwind to fill the empty sleeve. Open it on a later leg in the stored direction for a fair wind. She can keep it while another takes the watch.')
  })
  if(p==='E5'){
    if(f.egg) act('hatch','Float the egg in a warm pool',{cost:c.hour>f.egg?{oil:1}:{}},()=>{
      f.hatch=true
      f.egg=0
      c.mark('hatch','Hatched a navigator')
      c.log('She steps out almost full grown and with an astonishing vocabulary of insults. Her first word of kindness is your boat’s name.')
      sign('gull')
      c.log('She’ll have nothing to do with school until you mention the boy at Down. Then she wants to go back.')
    })
    if(!f.crew.includes('smith')) act('osa','Buy out Osa’s indenture',{cost:{coin:6},hint:crew.smith[1]},()=>{
      c.log('Osa gives the master potter six coins and the finger. She has been making barrels of hot water here for forty years and would like very much to try cold.')
      sign('smith')
    })
    if(c.has('sailScale')) act('glaze','Fire a mirror tile',{cost:{sailScale:1},hours:2},()=>{
      c.give('sailLens')
      c.xp('craft',2)
      c.log('The silver skin melts into glass. Look through it and every shadow shows its teeth.')
    })
  }
  if(p==='A5'){
    const remaining=[!f.hinges&&'iron hinges',!f.box&&'pay chest',!f.emerald&&'emerald'].filter(Boolean)
    if(remaining.length)act('dive','Dive through the inn floor',{hint:'Five air, +2 with Fenn, +1 at low tide. Each deck costs one air to ascend. Still below · '+remaining.join(', ')+'.'},()=>{
      f.air=5+(f.mate==='diver'?2:0)+(tide(c.hour)==='low'?1:0)
      f.depth=1
      f.bubble=false
      f.bag=[]
      c.log(f.hinges?'Down through the trap. The wine locker has lost its door.':'Down through the trap. Your line snags briefly on the hinges of the wine locker.')
    })
    if(!f.crew.includes('diver')) act('fenn','Equip Fenn for the voyage',{cost:{iron:2},hint:crew.diver[1]},()=>{
      c.log('Fenn straps the iron to her heels. “Can’t seem to sink any more. Must be the beer.”')
      sign('diver')
    })
    if(f.box&&!f.verdict) act('spoil','Sell the list to the navy',{hint:'Earn 24 coin and bury the evidence.'},()=>{
      f.verdict='sealed'
      c.give('coin',24)
      c.mark('spoil','Sold the drowning list')
      c.log('The commodore recognises his grandfather’s handwriting. He burns the paper before he counts out the money. The old widow at the stove stops singing.')
    })
  }
  if(p==='E3'&&f.box&&!f.verdict) act('inquest','Post the list at customs',{hint:'Force an inquiry. The victims’ families get the prize money.'},()=>{
    f.verdict='public'
    c.mark('inquest','Opened the naval inquest')
    c.xp('heart',3)
    c.give('sailPeal')
    c.log('The harbour fills with the descendants of dead sailors. Each gets a share of a century of back pay. You receive a little silver whistle, the only one of its kind left in service.')
    if(!f.crew.includes('diver')) sign('diver')
  })
  if(p==='C3'){
    if(!f.pilot) for(const d of headings) act('tap'+d[0],'Strike the '+d.toLowerCase()+' rail',{hours:0,hint:'Three strokes. Find the tide marks at D2, E5 and A5.'},()=>{
      f.pattern+=d[0]
      if(f.pattern==='NEW'){
        f.pilot=true
        c.mark('pilot','Walked the hanging stair')
        c.log('Up the steps you go. The sky has a waterline too. From this side of it the islands look like so many stepping stones. You can pull any one of them close.')
      } else if(f.pattern.length===3){
        f.pattern=''
        c.log('Three sour notes. The stair kicks your hand away.')
      } else c.log('The sound hangs in the air. '+f.pattern)
    })
    else for(const key of names) if(f.visits.includes(key)) add('pull'+key,'Draw near '+site(key),{group:'Hanging stair',hint:'One way to a surveyed landing.'+(f.towline?' The tow adds one hour.':''),hours:f.towline?2:1},()=>{
      c.log('The island skims across its own reflection.')
      arrive(c,key)
    })
  }
  if(p==='A3'&&!f.heard) act('listen','Go down the village well',{},()=>{
    f.heard=true
    c.log('At the bottom a huge brown eye opens. Its owner speaks through the bucket. “For seven summers I have carried these people. Each autumn the light at B1 keeps calling me back. I want to go north to calve.” You promise to ask at Straw Roads for boats.')
  })
  if(p==='C4'&&f.heard&&!f.rafts&&!f.end) act('flotilla','Build a fleet of coracles',{cost:c.has('sailPeal')?{}:{coin:5},hours:3,hint:'A navy whistle will muster the fleet for free.'},()=>{
    f.rafts=true
    c.log('The reed weavers agree to evacuate Long Acre. Mayor Skep bites through a stem. “They can bring the trees. Just tell them to shake the pears off first.”')
  })
  if(p==='B1'&&!f.end){
    if(!f.keeper) act('keeper','Speak to keeper Mat',{},()=>{
      f.keeper=true
      c.log('“A lamp fed with mother’s milk.” Mat lifts the lid. “She follows it home every night. If she left, the whole village would freeze in the northern sea. And where would we get our pears?” A chart pins the white bones of her kin at A1.')
    })
    else if(f.heard){
      const finish=(id,msg)=>{
        f.end=id
        c.log(msg)
        c.xp('heart',3)
        c.mark(id,{escape:'Sent the pear whale north',orchard:'Bound Long Acre to the lamp',accord:'Made a road for the calves'}[id])
      }
      act('orchard','Make the light perpetual',{hint:'Keep the orchards in place forever. Mat pays 30 coin.'},()=>{
        c.give('coin',30)
        finish('orchard','You prime the pump. The keeper goes down the tower for the first time in years. Out at sea a pair of flukes rises and falls once, very slowly.')
      })
      act('escape','Evacuate and douse the lamp',{disabled:!f.rafts?'Commission boats at C4.':undefined},()=>{
        c.give('sailScale',2)
        finish('escape','Seven hundred people take to their boats. When at last you snuff the light the island tips up on end. The sky rains pears. In the morning there is an empty seat at every family table for the whale.')
      })
      act('accord','Mirror the northern lights',{cost:{sailLens:1},disabled:!f.pilot||!f.bones?'Visit A1 and master the stair at C3.':undefined,hint:'Turn the stair into a seasonal crossing.'},()=>{
        c.give('gem',2)
        finish('accord','In the glass you catch the pale fire above the bones. You send it up the stair. A road of cold green light opens to the north. The whale swims it with the town on her back, and in a single night returns with twins.')
      })
    }
  }
  if(p==='A3'&&f.end&&f.picked!==c.day) act('pick','Visit the pear growers',{hint:'Collect a share of the harvest once a day.'},()=>{
    f.picked=c.day
    c.give('bread',2)
    if(f.end==='accord') c.give('sailScale')
    if(f.end==='orchard') c.give('coin',3)
    c.log({escape:'Roots dangle beneath the vineyard rafts. The first pear cakes taste of salt.',orchard:'The well is boarded over. The pears have never been so sweet.',accord:'The calves splash you as you carry the cakes to the boat. Something silver catches in your hair.'}[f.end])
  })
}
const board=['go:green','go:market','go:quay','go:coast','sail:board']
const run=s=>s.split(' ').map(x=>x==='-'?'wait':'sail:'+x)
const dive=run('S S W W W W dive deep air deep box up')
const crossing=run('W W tapN tapE tapW W W listen')
const school=run('W N egg E S S S hatch osa mategull W N N N school W')
const wardRun=[board.slice(0,2),'buy:cloth','buy:cloth','buy:rope',board.slice(2),
  run('canvas load W W W N N sellE3 load E S E E S S S sellB1 yard orders load N N N W load load E S')]
export default {
  id:'sail',title:'The Pear Sea',needs:['path'],
  guide:{at:'coast',text:'Board the Magpie at Shingle Bay to run freight, handle salvage lines and survey seven island ports.'},
  places:{sailDeck:{name:'Aboard the Magpie',links:[],desc:c=>{
    const f=c.f
    if(f.air) return 'Below the Last Anchorage · Deck '+f.depth+' · '+f.air+' air · Surface costs '+f.depth+'.'
    if(f.p==='A3'&&f.end==='escape') return 'A flotilla of pear trees rocks at anchor. Children sail little models of the whale between the roots.'
    if(f.p==='B1'&&f.end==='escape') return 'A black chimney, cold to the touch. A pair of swifts is nesting in the grate.'
    if(f.p==='B1'&&f.end==='accord') return 'A cold fire burns atop the tower. From time to time the northern stars shine through it, even at noon.'
    return site(f.p)+' · '+(ports[f.p]?.[1]|| (f.p==='C3'?'Four brass rails run up the stair. '+f.pattern:'The mainland is a low blue line to the east.'))
  }}},
  items:{
    ...kit,
    sailPilot:{name:'Mrs Hay, packet pilot',desc:'A mouse with brass feet. Take her to the keelball baths at Nine Nails in Lorn.',slot:'tool',traits:{sail:1,focus:2},tags:'brass tool',value:15},
    sailVane:{name:'Playhouse rudder',desc:'A weather vane cut to fit the model theatre at Nine Nails in Lorn.',slot:'offhand',traits:{sail:1,sight:2},tags:'brass tool',value:16},
    sailMice:{name:'The undersea post',desc:'A coat full of sleeping brass pilots, including one who never sleeps.',slot:'body',traits:{rain:3,sail:2,haul:2},tags:'coat cloth waterproof',value:32},
    sailScarf:{name:'Six-house scarf',desc:'Each of the six families knitted a different square.',slot:'back',tags:'cloth wool garment',traits:{heart:2,warmth:3,speech:1},value:24},
    sailLens:{name:'Smoked lens',desc:'A glass for bending cold light at King’s Wick.',slot:'tool',tags:'glass lens',traits:{sight:2,focus:1},value:12},
    sailPeal:{name:'Silver boatswain’s whistle',desc:'Calls up the old naval reserve at Straw Roads.',slot:'charm',tags:'silver metal whistle',traits:{sail:1,speech:2},value:18},
    sailScale:{name:'Whale scale',desc:'A plate of silver skin. Glaze it at Kiln.',tags:'shell scale',value:7}
  },
  init:()=>({p:'E3',visits:['E3'],crew:[],hold:[],delivered:[],clues:[],fished:[],water:6,hull:7,pattern:'',winter:winter(),parcels:casebook(),post:service(),tender:tender()}),
  scene(c){
    if(c.at!=='sailDeck') return
    const f=c.f
    if(f.post.atDesk)return postScene(c)
    if(f.tender.menu)return deskText(c)
    if(f.line)return lineText(c)
    if(f.air) return 'Bag holds '+(f.bag.map(k=>k==='box'?'pay chest':c.item(k).name.toLowerCase()).join(', ')||'nothing')+'.'
    return (f.towline?lineText(c)+'\n':'')+f.p+' · Hull '+f.hull+'/'+capacity(f)+' · Water '+f.water+'/'+water(f)+' · Hold '+f.hold.length+'/'+(f.rack?5:3)+(f.mate?' · '+crew[f.mate][0]:'')+(f.brace?' · storm watch':'')+(f.reach?' · short reach':'')+
      '\n\nWind toward '+headings[wind(c.hour)].toLowerCase()+' · '+tide(c.hour)+' tide. Both turn in '+(3-c.hour%3)+'h. One water per leg, refill at any port.'+
      (f.savedWind?' Pearl’s sleeve · '+f.savedWind.toLowerCase()+(f.mate==='gull'?'.':' · give her the watch to use it.'):f.mate==='gull'&&c.done('sail:sleeve')?' Pearl’s sleeve · empty. Sail into the wind to fill it.':'')+
      '\n\nWest to east, rows from north. '+names.slice().sort().map(p=>p+' '+site(p)).join(' · ')+' · C3 The Navel.'+tenderLine(f)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='sailDeck'&&f.post.atDesk)return post(c,add,ports,arrive)
    if(c.at==='sailDeck'&&f.tender.menu)return desk(c,add,arrive)
    stores(c,add)
    inquiry(c,add)
    familiesAt(c,add)
    if(c.at==='coast') add('board','Board the Magpie',{hours:0,hint:'Survey seven ports, run express freight or hunt wrecks.'},()=>{
      c.move('sailDeck')
      f.begun=true
      c.log('You cast off the stern line. The black and white pennant snaps out like a wing.')
    })
    if(c.at!=='sailDeck') return
    if(f.air) return wreck(c,add)
    if(lineWork(c,add))return
    entrance(c,add,ports)
    tenderEntry(c,add)
    deckWork(c,add,capacity,water,ports[f.p])
    island(c,add)
    navigate(c,add)
    freight(c,add)
  },
  after(c){
    const f=c.f
    tenderAfter(c)
    // A rescue counts on arrival, after the full crossing and before the flood.
    if(c.at==='sailDeck'&&f.towline&&ports[f.p])deliver(c)
    settle(c)
    if(f.winter.stage===3&&(f.line?.from==='C2'||f.towline==='C2')){
      f.line=f.towline=null
      c.log('The flood takes the pier. The empty line comes back over the wheel.')
    }
  },
  tick(c,from,to){
    if(Math.floor(from/24)!==Math.floor(to/24)) c.f.fished=[]
  },
  defeat(c,at){
    if(at==='sailDeck'){
      c.f.post.atDesk=false
      c.f.tender.menu=false
      loseTow(c)
      c.f.air=0
      c.f.bag=[]
      c.f.p='E3'
      c.f.hold=[]
      c.f.water=water(c.f)
      c.f.hull=capacity(c.f)
      c.f.pattern=''
      c.log('The cutter returns the Magpie to Shingle Bay, stripped of freight.')
    }
  },
  journal(c){
    const f=c.f
    if(!f.begun) return [notebook(c),postscript(c)].filter(Boolean).join(' ')
    return ['Landings '+f.visits.length+'/7. Express lines '+f.delivered.length+'/7.',
      f.post.chart?'Packet strip waiting '+(f.post.best.E3?'at the next landing.':'at E3.'):f.post.best.E3?'Licensed packets '+names.filter(p=>f.post.best[p]).join(', ')+'.':'',
      f.egg&&(c.hour<=f.egg?'Reach Kiln in '+(f.egg-c.hour)+'h for the egg.':'Cold egg needs oil at Kiln.'),
      f.hatch&&!c.done('sail:sleeve')&&'Pearl wants to visit the school at Down (D2).',
      f.box&&!f.verdict&&'Drowning list. Choose between E3 customs and A5 navy.',
      f.heard&&!f.end&&'The whale wants to go north. Decide at B1. Boats at C4, bones at A1.',
      f.pilot?'At C3 draw any visited port near.':f.clues.map(p=>fragments[p]).join(' '),notebook(c),postscript(c)
    ].filter(Boolean).join(' ')
  },
  tests:[
    ...packetTests,
    {name:'Keep an extra quilt on the ward run',steps:[wardRun,'sail:supply'],check:c=>c.f.yards[0]==='E3'&&c.f.hold.length===1&&c.f.hold[0].from==='D2'&&c.count('coin')===26},
    {name:'First place on the slip after the ward run',steps:[wardRun,run('supply S N yard')],check:c=>c.hour===55&&c.f.hull===7},
    {name:'A spare hour beats the whirlpool',steps:['path:past','path:pastmill','path:traincraft','path:takeclock','path:use',board,run('W W')],
      check:c=>c.hour===14&&c.f.p==='C3'&&c.f.hull===7},
    {name:'all seven express lines',steps:[board.slice(0,2),'buy:cloth','buy:cloth','buy:rope',board.slice(2),
      run('canvas load W W W N N sellE3 load E S E E S S S sellB1 yard'),
      run('load W W N sellE5 load W W N sellC4 load N E E E sellA3'),
      run('load W W S W S S sellD2 yard load E E N N E E sellA5 land')
    ],check:c=>c.done('sail:circuit')&&c.done('sail:charted')&&c.at==='coast'},
    {name:'loss at sea',steps:[board,crossing,run('E E S flotilla load N N N')],check:c=>c.at==='coast'&&!c.f.hold.length&&c.hp===15},
    {name:'diving bells',steps:[board,run('S S W W W W dive iron up fenn dive deep air deep glass up')],check:c=>c.has('gem')&&c.f.mate==='diver'&&c.f.hinges&&c.f.emerald},
    {name:'retrieve a dropped stone',steps:[board,run('S S W W W W dive deep deep glass'),c=>c.f.air?'sail:up':'wait',run('dive deep air deep glass up')],check:c=>c.hp===16&&c.has('gem')&&c.f.emerald},
    {name:'lost salvage',steps:[board,run('S S W W W W dive deep deep glass'),c=>c.f.air?'sail:up':'wait'],check:c=>c.hp===16&&!c.has('gem')},
    {name:'express',steps:[board,run('load load load W N N W W sellE3')],check:c=>c.count('coin')===27},
    {name:'brood',steps:[board,run('W N egg E S S S hatch')],check:c=>c.f.mate==='gull'},
    {name:'Pearl brings an east wind home',steps:[board,school,run('fly')],check:c=>c.done('sail:sleeve')&&c.f.p==='D2'&&c.hour===31&&!c.f.savedWind},
    {name:'Keep the wind below decks and outrun the squall',steps:[board,school,run('E matesmith mategull fly')],check:c=>c.f.p==='E2'&&c.hour===33&&c.f.hull===1&&!c.f.savedWind},
    {name:'One hour later the same leg sinks her',steps:[board,school,run('E E')],check:c=>c.at==='coast'&&c.hp===15&&c.hour===34},
    {name:'sealed',steps:[board,dive,'sail:spoil'],check:c=>c.f.verdict==='sealed'},
    {name:'list',steps:[board,dive,run('tow board inquest')],check:c=>c.has('sailPeal')},
    {name:'trade wind',steps:[board,crossing,run('N N bone E keeper orchard')],check:c=>c.f.end==='orchard'},
    {name:'northern road',steps:[board,crossing,run('N N bone E keeper tow board S S glaze tow board W W pullB1 accord')],check:c=>c.f.end==='accord'},
    {name:'flotilla',steps:[board,crossing,run('E E S flotilla tow board W N N W W keeper escape')],check:c=>c.f.end==='escape'}
  ]
}

