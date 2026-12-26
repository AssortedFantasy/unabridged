// The zero and tenth moorings are air. Cargo always has a physical mooring
// even on the towline. Cutting loose or leaving a dive preserves every haul.
import {river,amounts} from './river.mjs'
import {hatch} from './brood.mjs'

export const seaPlaces={
  forestSea:{name:'The Roof Sea',links:[],desc:'A sea caught fast under a second layer of leaves. The light comes through it in long green bars.'},
  forestSun:{name:'The sunny side of the rain',links:[],desc:'Sun on bare toes. A man in a broad straw hat pulls you out onto a spot of dry ground about the size of a saddle. There is a town in every direction, on just such spots of ground, and between the houses the soft yellow sails of market boats.'}
}
export const gear={
  forestLaunch:{name:'Prince’s coracle',desc:'A tiny round boat. The seat is a foot too high, so your legs dangle.',tags:'boat wood',slot:'mount',traits:{speed:2,sail:2,haul:1},value:24},
  forestPith:{name:'Balloon pith',desc:'Wood from a tree that holds up a sea. Plant it under water to grow a breathing tree, or bring it to a field margin.',tags:'seed wood fiber',value:5},
  forestSextant:{name:'Two-sided sextant',desc:'Read the sun above or below you. On the wrong shore it shows the time in your old home.',tags:'brass tool instrument',slot:'offhand',traits:{sail:2,focus:2,sight:1},value:25},
  forestVest:{name:'A waistcoat of living wood',desc:'There are leaves coming out of the buttonholes. The coat grows to fit its wearer.',tags:'wood garment',slot:'body',traits:{rain:2,vigor:5,guard:1},value:25},
  forestRudder:{name:'The little rudder',desc:'A glider’s last resort. Run it down the line of your sleeve.',tags:'tool wood',slot:'tool',traits:{sail:1,speed:1,stealth:1},value:14}
}
export const seaInit=()=>({moor:[7,9,3,6],docks:[],diving:null})
const n=['Bell','Sawgrass','Pump','Keel','Egg Bank','Organ','Cabin','Mast','Bubble Wood','Paddle','Sun']
const sight=[
  'The rail at Bell runs out under the water for another six feet.',
  'You swim through grass as tall as the mill. Something has cut a long straight avenue through it in one pass.',
  'Behind a screen of yellow weeds the pipe from Ink shakes in its brackets. Every few seconds the water around it turns white.',
  'A ship upside down, split from bow to stern. Across the split a tree holds the two halves together. Its roots follow the grain of the wood.',
  'A white sandbank with a forest of tiny tails sticking up out of it. Skiff’s hatchlings keep their noses in a pocket of air below the sand.',
  'Hollow tubes as wide as the mill race. Put your hand to a stop and feel the whole sea tremble.',
  'Cabin with the roof torn off. On the underside of a table a last meal, perfectly laid, a school of anchovies picking at the butter.',
  'The foremast of the wreck. Nothing remains of the sails except the iron marks of reef points in the flesh of the tree.',
  'A forest of bright beads joined together with threads. Each bead is a room full of air, furnished with a single white moth.',
  'A tall paddle wheel turns in the current, a red sash still knotted to it. A little fish goes round for the ride.',
  'A ladder runs down into the sea from a patch of clean black earth.'
]
// from, to, branch (Bell / Ink / Fan)
const paths=[[0,1,3],[0,2,4],[0,3,5],[1,4,3],[1,5,4],[2,5,4],[2,6,5],[3,6,5],
  [4,7,3],[5,7,3],[5,8,4],[6,8,4],[6,9,5],[7,8,4],[7,10,3],[8,10,4],[9,10,5]]
const cargo=['windlass','wheel','sapling','logbook']
const destination=['Keel','Keel','Egg Bank to float the ship, or Keel for a living pier','Bell or Sun']
const where=(f,i)=>f.moor[i]>=0?n[f.moor[i]]:'settled'
const manifest=f=>cargo.flatMap((s,k)=>f.moor[k]<0?[]:[s+' at '+where(f,k)+' → '+destination[k]]).join(' · ')
const capacity=c=>7+Number(c.wears('forestMask'))+3*Number(c.has('forestLung'))
const start=(c,at)=>{
  const f=c.f
  f.diving={at,air:capacity(c),din:0,tow:-1,seed:false,blind:false}
  c.move('forestSea')
  if(at>0&&at<10){
    c.log('The Good November puts her nose to the air spout at '+n[at]+'. You go down the ladder with a pocket full of rain. The ladder comes back up by itself.')
    return
  }
  c.log(at?'The last rung gives a little under your foot. You duck beneath a market boat.':'You put your head through the surface above you. As you kick free, two little crocodiles grab at your toes.')
}
function beach(c,at){
  const f=c.f
  if(at===10&&!f.cross){
    c.mark('sky','Swam through the sea above the rain forest')
    c.xp('wild',3)
    f.cross=true
    c.log('Your head breaks water into sunlight so bright it seems to make a sound. An entire town. A red sail brushing your lips. “You can’t swim here,” the boatman says. “It’s market day.”')
  }else c.log(at?'A market boat tows you the last few yards.':'You drop through the bottom of the sea. Iri catches you by the collar.')
  f.diving=null
  c.move(at?'forestSun':'forestBell')
}
const refill=(f,i)=>i===8||i===2&&f.ink||f.docks.includes(i)
const here=(f,i)=>cargo.filter((_,k)=>f.moor[k]===i).join(', ')
function viewAt(f,i){
  if(i===3){
    if(f.fate==='pier')return 'A narrow street follows the old keel. On either side people lean out of little round windows to shake crumbs into the sea.'
    if(f.fate==='ship')return 'A ship-shaped patch of white sand, already half green. You can see where every nail lay.'
    if(f.loose)return 'The split hull opens and shuts with the swell. A little cloud of fish still holds the shape of the roots that were here.'
  }
  if(i===9&&f.moor[1]!==9)return 'A red sash tied round the bare axle draws a slow circle in the water. A little fish still goes round with it.'
  if(i===4&&f.nursery)return 'The sapling has thrown out a crown of green chambers. The hatchlings have punched little breathing holes in the floor.'
  return sight[i]
}
export function diveScene(c){
  const f=c.f,d=f.diving
  if(!d)return 'You hang in the shallows above Bell, within reach of the diving line.'
  const i=d.at
  const info=n[i]+' · air '+d.air+'/'+capacity(c)+' · noise '+d.din+'/3'+(d.blind?' · sawfish distracted':'')+(d.tow>=0?' · towing '+cargo[d.tow]:'')
  const tip=d.map?'Up from Bell · Sawgrass → Egg Bank → Mast → Sun. Pump → Organ → Bubble Wood → Sun. Keel → Cabin → Paddle → Sun.\nCrossings · Sawgrass → Organ, Pump → Cabin, Organ → Mast, Cabin → Bubble Wood, Mast → Bubble Wood. Every way runs both directions.\n\nAir fills at Bell, Sun, Bubble Wood'+(f.ink&&!f.docks.includes(2)?', Pump':'')+f.docks.map(k=>', '+n[k]).join('')+'. Fast water helps one way and costs air coming back. Tow one load at a time (+1 air and noise per swim). Noise 3 brings a sawfish. Tie off anywhere to continue another day.':
    viewAt(f,i)+(here(f,i)?'\nMoored here · '+here(f,i)+'.':'')+(refill(f,i)?' Fresh air here.':'')
  return info+'\n'+amounts(f)+'\n\n'+tip+(d.map&&manifest(f)?'\n\n'+manifest(f):'')
}
function swim(c,add){
  const f=c.f,d=f.diving,i=d.at,r=river(f)
  const fins=c.wears('forestFins')||c.trait('speed')>=2
  for(const [a,b,k] of paths){
    if(a!==i&&b!==i)continue
    const up=i===a, j=up?b:a, v=r.flow[k], speed=up?Math.min(2,v):2-Math.min(2,v)
    const tow=d.tow>=0, air=3-speed-Number(speed===0&&fins)+Number(tow)
    const din=d.din+Number(speed===0&&!fins)+Number(tow)
    const strike=din>=3&&!d.blind, line=refill(f,j)
    const impact=strike? (tow?'Sawfish cuts tow here!':'Sawfish strikes for 3 health!'):din>=3?'Sawfish takes the bait.':'Noise '+din+'/3.'
    add('swim'+j,(up?'Up':'Down')+' to '+n[j]+' · '+air+' air',{group:'Swim',hours:0,disabled:air>d.air?'Too little air':'',
      hint:['Bell','Ink','Fan'][k-3]+' run. '+impact+(line?' Air refill.':'')+(here(f,j)?' Find '+here(f,j)+'.':'')},()=>{
      if(strike){
        if(tow){
          c.log('A blade fringed with teeth swings past. The '+cargo[d.tow]+' catches in the lines at '+n[i]+'.')
          d.tow=-1
        }else{
          c.hurt(3)
          c.log('A long red stripe blossoms along your leg. The saw disappears into the grass.')
        }
      }else if(din>=3)c.log('The fish takes the bait. You make your stroke over its blind shoulder.')
      if(din>=3)d.blind=false
      d.din=din>=3?0:din
      d.air-=air
      d.at=j
      if(d.tow>=0)f.moor[d.tow]=j
      if(!j||j===10)return beach(c,j)
      if(line)d.air=capacity(c)
      c.log((speed===2?'A rush of water at your back. ':!speed?'Every stroke a fight. ':'')+'You reach '+n[j]+(line?' and fill your lungs.':'.'))
    })
  }
}
function tow(c,add){
  const f=c.f,d=f.diving,i=d.at,group='Towline'
  if(d.tow>=0){
    add('tie','Moor the '+cargo[d.tow]+' here',{hours:0,group,hint:'Leave it at '+n[i]+' until your next visit.'},()=>{
      c.log('You slip a stay round the '+cargo[d.tow]+'.')
      d.tow=-1
    })
  }else cargo.forEach((s,k)=>{
    if(f.moor[k]!==i)return
    const air=k===2&&!f.loose&&!c.has('forestHook')?2:0
    add('tow'+k,'Take the '+s+' in tow'+(air?' · 2 air':''),{hours:0,group,disabled:air>d.air?'Too little air to dig it out':'',
      hint:'To '+destination[k]+'. +1 air and noise per swim.'+(air?' A snailglass hook frees the roots instantly.':'')},()=>{
      if(k===2)f.loose=true
      d.air-=air
      d.tow=k
      c.log('You sling the '+s+' under your body and knot the line to your belt.')
    })
    if((k===0||k===1)&&i!==3){
      const raft=c.state.bag.floraBarge
      if(raft||f.organ)add('haul'+k,raft?'Float the '+s+' to Keel by root barge':'Have the crabs haul the '+s+' to Keel',{group,hours:1,
        cost:raft?{}:{forestSeed:1},hint:raft?'The living raft follows the grain of the wood. Keep it.':'Pay one air seed.'},()=>{
        f.moor[k]=3
        c.log(raft?'The barge feels out the way with a thousand slender roots. Before the hour is out it comes back empty.':'A cheerful procession walks past lugging the entire load. The haul rope disappears in the direction of Keel.')
      })
    }
  })
}
function deep(c,add){
  const f=c.f,d=f.diving,i=d.at,group=n[i]
  if(i===4)hatch(c,add)
  if(i===5&&!f.organ){
    add('stops','Play the snail song',{group,disabled:f.choir?'':'Sound all five river beds first.',hint:'Hire the slide crabs to move heavy wreckage.'},()=>{
      f.organ=true
      c.log('You open each stop in turn. Something answers inside the last one. A blue crab the size of a cartwheel reaches out a claw. An air seed will get you the use of a whole gang.')
    })
  }
  if(i===4&&f.moor[2]===4)add('plant','Set the sapling among the eggs',{group,hint:'Permanently free the ship to sail. The living pier becomes impossible.'},()=>{
    f.moor[2]=-1
    if(d.tow===2)d.tow=-1
    f.nursery=true
    if(!f.docks.includes(4))f.docks.push(4)
    d.air=capacity(c)
    c.give('forestPith',2)
    c.mark('nursery','Planted a roof tree in the crocodile nursery')
    c.log('Two of the hatchlings seize a root apiece and dive for the sand. A leaf opens over the nest. Another opens in your hand. You break off two pieces of the hollow stem. The sandbank has air for you now.')
  })
  if(i===3&&!f.fate){
    if(!f.survey)add('survey','Read the shipwright’s marks',{hours:0,group},()=>{
      f.survey=true
      c.log('GOOD NOVEMBER, home port Sun. Every board has a name on it. Leave the tree to grow through her and the town could put in a pier all the way down to Bell. Save the sapling at Egg Bank instead and she might sail again. Either job will take the windlass at Mast and the wheel at Paddle.\n\nA strip of red leather on the bow reads LELE, MASTER.')
    })
    const afloat=f.nursery
    add('repair',afloat?'Raise the Good November':'Grow a living pier through the ship',{group,hours:4,
      disabled:f.moor[0]!==3||f.moor[1]!==3?'Tow the windlass and wheel here.':!afloat&&f.moor[2]!==3?'Bring the sapling back or plant it at Egg Bank.':'',
      hint:afloat?'Sail from Sun to your planted air stations. Two more towing strokes. Permanently rules out the pier.':'Permanent passenger service from Bell and new air chambers. The ship will never sail.'},()=>{
      f.fate=afloat?'ship':'pier'
      f.moor[0]=f.moor[1]=f.moor[2]=-1
      c.mark(f.fate,afloat?'Launched the Good November a second time':'Grew a pier between two sides of a sea')
      c.xp('craft',3)
      c.give(afloat?'forestSextant':'forestVest')
      if(!afloat)f.docks=[...new Set([...f.docks,1,3,6,7,9])]
      c.log(afloat?'You swing the wheel off the roots and into place. Four hours of work on the windlass, taking turns with the divers of Sun. There is a sound like an enormous slap. Out of the water she comes, shaking her rigging dry, all her writing the right way up. The brass sextant is yours.':
        'You start the wheel. On each turn the young tree winds a little farther up through the ship. First it builds a long hall, then rooms off either side with big windows looking out at the fish. By afternoon the passenger car is running. A grateful boy grows you a coat off the wall.')
      beach(c,10)
    })
  }
  if(i===8&&!c.has('forestPith',3))add('pith','Prune a breathing tree',{group,hours:2,hint:'One balloon pith. Plant an air station anywhere.'},()=>{
    c.give('forestPith')
    c.log('You pinch out a thread and wind it round your wrist. The little rooms collapse into a soft spongy mass.')
  })
  if(i>0&&i<10&&!refill(f,i))add('dock','Grow an air station here',{group,cost:{forestPith:1},hint:'Refill on every arrival.'},()=>{
    f.docks.push(i)
    d.air=capacity(c)
    c.log('The first room a tree grows is always a tight fit. You bend double inside it to take a breath.')
  })
}
export function diving(c,add){
  const f=c.f,d=f.diving,group='Diving line'
  if(!d){
    add('bail','Take the diving line back to Bell',{group},()=>beach(c,0))
    return
  }
  add('chart',d.map?'Look around':'Read the dive chart',{hours:0,group,hint:'Routes and the whereabouts of every load.'},()=>{
    d.map=!d.map
    c.log(d.map?'A waxed square of paper unfolds against the glass.':'You fold the chart.')
  })
  add('bail','Reel straight back to Bell',{group,hint:'No air needed. Leave any tow here.'},()=>beach(c,0))
  if(!d.at||d.at===10)add('out','Step out at '+n[d.at],{hours:0,group},()=>beach(c,d.at))
  swim(c,add)
  if(d.din)add('quiet','Wait in silence · 1 air',{hours:0,group,hint:'Clear all noise.',disabled:d.air?'':'Out of air'},()=>{
    d.air--;d.din=0
    c.log('You hear the knocking of your own blood. After a long time, a sawfish glides by and takes up station in another part of the sea.')
  })
  if(d.air<capacity(c)&&!d.seed)add('seed','Bite an air seed',{hours:0,cost:{forestSeed:1},group,hint:'Recover 4 air, once per dive.'},()=>{
    d.seed=true
    d.air=Math.min(capacity(c),d.air+4)
    c.log('The casing splits like a grape skin. A sweet aftertaste of flowers.')
  })
  if(!d.blind&&(d.din||d.tow>=0))add('chum','Distract the sawfish',{group,cost:{fish:1},hours:0,hint:'The next strike misses.'},()=>{
    d.blind=true
    c.log('You set a baited line dancing in the grass.')
  })
  tow(c,add)
  deep(c,add)
}

export function shore(c,add,sun){
  const f=c.f,group='The Roof Sea',i=sun?10:0
  const quick=f.line||f.fate==='pier'
  add('dive','Dive from '+n[i]+' · '+capacity(c)+' air',{hours:1,group,hint:'Swim between Bell and Sun. Free emergency line to Bell. Only swims and underwater manoeuvres use air.'+(c.wears('forestMask')?'':' Equip the mask before diving for one more.')},()=>start(c,i))
  // The new deep-water ship follows the bubbles from trees you planted.
  // Keep those berths useful even after the six-house procession is over.
  if(sun&&f.fate==='ship')for(const j of new Set(f.docks)){
    add('sail'+j,'Sail to '+n[j]+' and dive',{group:'Good November',hours:2,hint:'Start with full air at your breathing tree. The emergency line still returns to Bell.'},()=>start(c,j))
  }
  if(sun&&!quick)add('line','Rig a line down to Bell',{group,cost:{rope:1},hint:'Cross either way without a dive.'},()=>{
    f.line=true
    c.log('The lead goes down through a hole in the market. A few seconds later you feel a series of tugs. Five people below have already tied on baskets of washing.')
  })
  if(quick)add('cross','Ride the '+(f.fate==='pier'?'pier car':'line')+' to '+(sun?'Bell':'Sun'),{group},()=>{
    c.move(sun?'forestBell':'forestSun')
    c.log(f.fate==='pier'?'The car stops to let on a family with a table and six chairs.':'You hold your breath for the middle stretch and come through perfectly dry from the waist down.')
  })
  if(sun&&!quick)add('drop','Drop down to Bell on a lead',{group,hint:'Cross one way. The lead stays at Sun.'},()=>beach(c,0))
  if(f.moor[3]===i)add('read','Open the ship’s logbook',{group,hint:'Dry the pages and read the last entry.'},()=>{
    f.moor[3]=-1
    f.log=true
    c.mark('master','Found out who brought the rain back')
    c.log('“The town voted against us. Down we go anyway. To make a river, first make a hole.”\n\nLele’s initials and a drawing of the prow of the Good November. The next page is a picture of the town in flood. The date is yesterday. After seven years of rising water, somebody rammed a ship through the bottom of the sea.')
  })
}
