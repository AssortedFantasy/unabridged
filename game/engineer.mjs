// All public stages start at oxYard via brass. engineer:act (won majority),
// engineer:contact (cable), engineer:reunion (all freight and a city saved).
// The works retain their certificates across revisions. For per-project
// deeds see bridges, motors, fields, locks, rail, council and cable.
// oxRule, oxSeed, oxWrit, oxSpoke, oxSeal, oxTwin are portable. A rail
// service unlocks travel permanently, even if the oxPass is later traded.
// engineerBuckle: hitch (one trial) and stride (three trials) unlock
// parts and a route in machine. machine:sea0 and :relief add sail lifts.
import {bridgeInit,bridgeScene,bridgeActions} from './engineer/bridges.mjs'
import {motorInit,motorScene,motorActions} from './engineer/motors.mjs'
import {fieldInit,fieldScene,fieldActions} from './engineer/fields.mjs'
import {lockInit,lockScene,lockActions} from './engineer/locks.mjs'
import {railInit,railScene,railActions,ride} from './engineer/rail.mjs'
import {councilInit,councilScene,councilActions,count} from './engineer/council.mjs'
import {cableInit,cableScene,cableActions,hornScene,hornActions,hallScene,hallActions} from './engineer/cable.mjs'
import tests from './engineer/replays.mjs'
import {buckleScene,buckleActions} from './engineer/walker.mjs'
import surveyTests from './engineer/feet.mjs'
import {parish,wardInit,wardActions,wardScene} from './engineer/ward.mjs'
import {exchangeScene,exchange} from './engineer/tubes.mjs'

const places={
  engineerExchange:{name:'The house exchange',links:[],
    desc:'A bank of six green mouthpieces, polished smooth at lip height. Through the open window you can hear the buttons of the clerk’s waistcoat ticking against his desk two houses away.'},
  engineerStreet:{name:'Number Forty · Walking Ward',links:[],
    desc:'The houses are arranged along a pair of steel tracks, with a narrow cobbled street in between. When the whistle goes the children pick up their hopscotch squares and stand well back.'},
  engineerBuckle:{name:'Buckle works · Marguerite',links:['oxYard'],
    desc:'Two coloured rails run through the holes in a strap as wide as a river. A house in a row of ordinary red brick houses is standing a little above the others, looking over their roofs.'},
  oxYard:{name:'Clover · Office of Public Works',links:['brass'],
    desc:'At the bottom of a disused mine cage you step out onto short warm grass. All the missing mountains are here, lying down. A great brown flank rises to the horizon. Towns and fields go up it in strips like pieces of a quilt. Far away in the blue of the distance you see an ear move.'},
  oxRift:{name:'Fetlock · Bridge Yard',links:['oxYard'],
    desc:'The sheds stand on a single horny ridge. In the last great earthquake the ridge flaked off in the night, taking the sheds and thirty families with it. A new row has gone up on exactly the same plan further in.'},
  oxMill:{name:'Vel’s Mill · Steam Works',links:['oxYard','oxRift'],
    desc:'A moving forest of bright rods, wet with black oil. A boy with a watering can walks down the long alley in the centre, tending the bearings. By the door a table is set for two. The cutlery has walked right to the edge.'},
  oxStep:{name:'Knee · The Long Stair',links:['oxYard','oxRift'],
    desc:'The towpath climbs past three flights of white steps cut in the folds of a leather boot. Halfway up you pass a painting of the beast as he once was, a little reddish bull calf in a green field, a child stretching up to tie a ribbon round his neck.'},
  oxFens:{name:'Rice Country · Dew Terraces',links:['oxStep','oxYard'],
    desc:'High on the flank, the air is damp enough to drink. A strong green smell of growing things. At your feet a door opens in the earth and a man comes out carrying two more doors. The houses here grow downwards.'},
  oxLine:{name:'Ox Junction · Railway Company',links:['oxYard','oxMill','oxStep'],
    desc:'In the old company office a line of red flags hangs over the map. Carters disappear behind it with their caps in their hands and come out in new blue uniforms. One is still holding the reins.'},
  oxCouncil:{name:'The Comb · Assembly House',links:['oxYard','oxFens','oxLine'],
    desc:'A long open shed high on the spine. You can see the weather on both sides from here. On the outer wall, cut into inches by a cautious parent, a record of the growth of Lady Thole and her three sisters.'},
  oxHorn:{name:'Horn Station · Observatory',links:['oxCouncil','oxLine'],
    desc:'An iron stair winds the last few turns up a tower of horn. At the top a keeper in a stiff linen dress stands on an upturned tub, looking into a long glass with her good eye.'},
  oxBow:{name:'Bow · The Cable House',links:[],
    desc:'The wind whistles through the officers’ mess. Rook has tied all the chairs to the piano with strips of red tape. A deep sound like the tearing of a sail comes from somewhere under the snow.'},
  oxHall:{name:'The Six-Fingered College',links:[],
    desc:'Thousands of hooks. Whole streets of empty clothes. In a glass case by the door, the death mask of an ox, on a scale so small it might be lifted on a spoon.'}
}
const items={
  engineerCup:{name:'Marguerite’s listening cup',desc:'Talk quietly. Little houses have big ears.',slot:'offhand',tags:'ceramic art',traits:{guile:2,stealth:2,speech:1},value:32},
  engineerDoor:{name:'A front door in the hand',desc:'The way home to Number Forty. Parishes remember it even if you give it away.',slot:'offhand',tags:'wood tool',traits:{spirit:2,warmth:3},value:43},
  engineerKeys:{name:'Keys to a moving street',desc:'The teeth come in three different gauges.',slot:'charm',tags:'metal brass',traits:{craft:1,heart:1,speech:2},value:26},
  engineerBoots:{name:'Marguerite’s walking boots',desc:'Two pairs of steel knees, just in case.',slot:'feet',tags:'steel metal',traits:{haul:3,speed:2,guard:1},value:36},
  oxRule:{name:'Kitto’s folding rule',desc:'Bone, bound at the joints with silver. Won on the estimates for four bridges.',slot:'tool',traits:{craft:2,focus:1},tags:'bone tool silver',value:26},
  oxSeed:{name:'Seed of Doon',desc:'An oat so big it has to be carried in both hands. Sow at Clover or Brackenford.',tags:'seed grain food',value:9},
  oxWrit:{name:'Mirror writ',desc:'The prisoner in the glass was facing the wrong way. Wear the judgement under your coat.',slot:'charm',traits:{guile:1,speech:2},tags:'paper',value:17},
  oxPass:{name:'Blue railway pass',desc:'Between connected stations of the ox railway. They know your face now.',tags:'paper',value:8},
  oxSpoke:{name:'Vel’s twelve-spot watch',desc:'Each dark spot is a little eye watching a different part of the motion.',slot:'tool',traits:{focus:3,craft:1,sight:1},tags:'brass tool glass',value:32},
  oxSeal:{name:'Stamp of the assembly',desc:'The mark of a cloven hoof. It fits in the hollow of your hand.',slot:'hand',traits:{heart:1,speech:2},tags:'brass metal',value:25},
  oxTwin:{name:'Your own window figure',desc:'A small travelling person, well wrapped against the weather. The wick stirs when it hears your name.',slot:'charm',traits:{vigor:4,warmth:2,spirit:2},tags:'wax art',value:40}
}
const sites={oxRift:[bridgeScene,bridgeActions],oxStep:[lockScene,lockActions],oxMill:[motorScene,motorActions],oxFens:[fieldScene,fieldActions],oxLine:[railScene,railActions],oxCouncil:[councilScene,councilActions],oxHorn:[hornScene,hornActions],oxBow:[cableScene,cableActions],oxHall:[hallScene,hallActions]}
const lead=f=>!f.act?count(f)<3?'Commission any three works, then seek four votes at the Comb.':'Three works in hand. Draft orders and seek four votes at the Comb.':!f.contact?'Visit Horn Station to answer the petition.':f.ending?f.reunion?'The girls are back on the bank.':'Supply all four stations and visit the college again.':'Cross at the horn. Supply two stations and enter the hall of bodies.'
function yard(c,add){
  const f=c.f,g='Office of Public Works'
  add('brief','Take the surveyor’s stool',{group:g,hours:0,hint:'How a country came to be here.'},()=>{
    f.briefed=true
    c.log('The surveyor is an old woman in a leather apron. Her name is Birch. She turns a little green stool upside down, empties out a family of mice and offers it to you.\n\n“Every time we dug a new shaft the vein got closer to the surface. Then the Reversal. In a single night our mountains turned over and here he was. Clover, four hundred miles long, with a country on his back and a buckle through his neck. My own daughter had a house up there. She’d been missing for twenty years.”')
    c.log('“Now he’s starting to move. Our bridges are coming apart. The pilots say the canals have begun to tip. Half the assembly wants to sell up and go, the others want to stay. We’ve powers to build whatever it takes. Three commissions entitle you to put a bill before the house. It would be a kindness if you’d do it soon.”')
  })
  add('briefings','Read the district assignments',{group:g,hours:0},()=>{
    c.log('Start with Milk Gap at the Fetlock, the pile ram at Vel’s or the stonemason on the Long Stair. Try ordinary crops at the terraces. At the Junction the early shift just needs a double line and a short spur. Each first certificate counts. The terraces can earn five for feeding the towns, restoring the marsh, keeping all six old crops and beating both extreme years.\n\nAll plans and shipments wait while you are away. Trials are free, certificates stay earned and the assembly leaves every workshop open.')
  })
  if(f.act&&!f.birch)add('birch','Walk Birch home',{group:g,hours:2},()=>{
    f.birch=true;c.xp('heart',2)
    c.log('Her daughter has kept the same green door. Birch runs a thumb over the paint, feeling for the old numbers. “She’s older than me,” she says. “I don’t know if that’s what I’d have picked.”\n\nAfter a while the door opens and an old woman in a leather apron comes out carrying a pair of stools.')
    if(!f.ending)c.log('Birch gives you her last survey note. The two horns have different curves. They could never have grown from the same head.')
    else c.log('For the first time you notice how many fingers each woman has. You decide to keep the number to yourself.')
  })
  if(!f.quarry){
    const build=()=>{
      f.quarry=true;c.log('The draughtsmen cut the sample into thin sections and lay them in order like a pack of cards. “There’s your problem,” says Birch, lifting the top one. “Grain’s going the wrong way.”')
    }
    const hint='Adds 2 rail bonds and 1 crown on every bridge.'
    add('quarry','Set up a rolling shop with two iron bars',{group:g,hours:2,cost:{iron:2},hint:hint+' A steel or alloy sample also works.'},build)
    for(const id of new Set([...c.tagged('alloy'),...c.tagged('steel')])){
      const name=c.item(id).name
      add('quarry'+id,'Cut up '+name+' for the rolling shop',{group:g,hours:2,cost:{[id]:1},hint:'Destroys one '+name+'. '+hint,
        disabled:c.wears(id)&&c.count(id)===1?'Unequip '+name+' first.':''},build)
    }
  }
  if(!f.chart)add('chart','Recover the grants for flood relief',{group:g,hours:1,disabled:c.rank('lore')<3&&!c.has('oxWrit')?'Lore 3 or a mirror writ from the last barge.':'',hint:'An extra measure for every lock order and 2 rail bonds.'},()=>{
    f.chart=true;c.xp('lore');c.log('The petition was entered under H for High Water, the grant under D for Drowning and the receipt under a name that nobody in the office can pronounce. Birch folds them together and sends for the money.')
  })
}

export default {
  id:'engineer',title:'The Country on the Ox',needs:['key'],guide:{at:'brass',text:'Descend to Clover’s Office of Public Works. Bridge a moving country, lay its railways and decide where it goes when the ox stands up.'},
  places,items,
  init:()=>({...bridgeInit(),...motorInit(),...fieldInit(),...lockInit(),...railInit(),...councilInit(),...cableInit(),...wardInit()}),
  scene(c){
    const f=c.f
    if(c.at==='engineerBuckle')return buckleScene(c)
    if(c.at==='engineerStreet')return wardScene(c)
    if(c.at==='engineerExchange')return exchangeScene(c)
    if(c.at==='oxYard')return (f.act?'A copy of the Act hangs beside the monthly accounts. ':'“The ox is going to stand up,” says the surveyor. “We have to get ready.” ')+count(f)+' works commissioned. '+lead(f)
    return sites[c.at]?.[0](c)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='engineerBuckle'){
      if(f.trials.length>=3)add('street','Enter Number Forty',{hours:0},()=>{c.move('engineerStreet');c.log('A steel front step lifts you into the street.')})
      buckleActions(c,add)
    }
    if(c.at==='engineerStreet'){
      add('works','Return to the buckle works',{hours:0},()=>{c.move('engineerBuckle');c.log('Kitto gives you a hand down.')})
      if(!f.tube?.supper)add('tubes','Follow the speaking tubes',{hours:0,hint:'Find a missing neighbour on the party line.'},()=>{
        c.move('engineerExchange');c.log('You can still see where the front step of Number Thirty-eight lay on the pavement.')
      })
      wardActions(c,add)
    }
    if(c.at==='engineerExchange')exchange(c,add)
    parish(c,add)
    if(c.at==='oxYard')yard(c,add)
    else sites[c.at]?.[1](c,add)
    if(c.at==='steppe'&&f.act&&f.proposals[2]===2)add('trust','Follow the trust road to the Comb',{},()=>{c.move('oxCouncil');c.log('You cross the pastures by a chain of guest houses.')})
    if((c.at==='green'||c.at==='oxFens')&&c.has('oxSeed'))add('sow','Sow the great oat',{hours:3,cost:{oxSeed:1},hint:'Eight loaves and a bale of straw.'},()=>{
      c.give('bread',8);c.give('rope',2);c.mark('sow','Sowed the great oat');c.log('The grain takes at once. When the blade stops growing it towers over the rooftops. A climbing party goes up the awns and brings down eight sacks of flour. You get a loaf from each and two long coils of twisted straw.')
    })
    ride(c,add)
  },
  journal(c){
    const f=c.f
    if(f.walk)return f.walk.kind==='test'?'A house is walking at Clover’s buckle works.':'Take the street on through Clover. Return to Number Forty at the buckle works.'
    if(f.tube&&!f.tube.supper)return 'Follow the speaking tubes from Number Forty in Clover. Keep the address from the Bank until the debt is cleared.'
    if(!f.briefed&&!count(f)&&!f.eye&&!f.testimony)return
    return 'Clover, below the Ninth Borough. '+count(f)+' works. '+lead(f)
  },
  tests:[...tests,...surveyTests]
}
