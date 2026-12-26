import {streetRoads,roadScene} from './rat/axle.mjs'
// free ↔ ratYard. The drum is private clockwork. Every fourth beat advances
// world time. Claims include rat:seal0…5, rat:peace0…5, rat:friend0…2,
// rat:train, rat:roof/drain/both, rat:post/writ and rat:paw. Bringing the
// torn claw home peacefully also sets rat:kindpaw (see rat/tenants.mjs).
// Public items ratClaw, ratWrit, ratKey and ratTable. No required siblings.
import { wards, kits } from './rat/streets.mjs'
import { word, gear } from './rat/wash.mjs'
import { descend, streetActions, streetScene, abandon } from './rat/round.mjs'
import { citizens, archive, interview, verdict } from './rat/tenants.mjs'
import { tests } from './rat/proofs.mjs'
import {benchScene,bench} from './rat/bench.mjs'
import {cast} from './rat/duets.mjs'
import {theatre,theatreScene} from './rat/theatre.mjs'
import {upgrades} from './rat/locals.mjs'

const works = [
  ['A seed cake in every new pocket.',{bread:1}],
  ['Seven pocket spaces instead of five.',{cloth:1}],
  ['Six extra beats every round.',{wood:1}],
  ['Three more wax each round.',{herb:1}],
  ['An exit grate at Six in every neighbourhood.',{iron:1}],
  ['Bring home cargo to get three extra chips and copy a random trade good.',{ore:1}],
]
const endings = {
  roof:['Move up to the eaves','One extra leap each round. Open a shortcut to the Blue Stair.',
    'You tell the children to hold on. The entire train climbs the drainpipe. At each window a new set of faces appears, their mouths open in surprise. By the sixth floor people are leaning out to cheer.\n\nAt dusk Maud lights a candle in the throat of a gargoyle. Looking back from the far end of the river you can just distinguish one little amber eye.'],
  drain:['Go back under the street','One extra point on every cut. Open a shortcut to the Lantern Sea.',
    'Rook draws you a map of the tributaries under Lorn. In the margin of his map the Company has signed its name. There must be a thousand little marks there. One is so big you took it for a bend in the river.\n\nYou let off the brake. The train swings down into a country where the tide runs twice a day along the ceiling and even the eldest among them is a stranger.'],
  both:['Lay permanent rails between the two','Requires peace in all six districts. Gain a ladle with every kit and both shortcuts.',
    'You don’t stop the train. Even when it travels under the river the passengers leave their windows open an inch. A catfish puts its head into the dining car and is offered a saucer of ale.\n\nIn the course of the following year several thousand brass rings appear in the walls of Lorn. The going rate is an egg. If you’ve come up short, someone on the train will generally lend you one.'],
}
const pantry = {
  spark:['ore',1], pin:['iron',1], silk:['cloth',1], grease:['oil',1], milk:['bread',1],
  ink:['ink',1], bite:['salt',1], bomb:['gem',1],
}
const kitAccess = (c,key) => {
  if (key==='bolt') return c.f.seals.length>=1 || c.done('sail:charted')
  if (key==='cut') return c.f.seals.length>=2 || c.rank('blade')>=3
  if (key==='trim') return c.f.kind.length>=2 || c.done('silk:master')
  return true
}
const requirements = {
  bolt:'Bring up one seal or chart the Pear Sea.',
  cut:'Bring up two seals or reach Blade 3.',
  trim:'Win two keepers’ friendship or master silk weaving in Lorn.',
}
const civic = f => f.seals.length>=3 && f.deals.filter(Boolean).length>=2
const here = f => [
  f.ending==='roof' && 'A line of shirt buttons runs up the wall from here to the eaves. Above them a little flag is flying.',
  f.ending==='drain' && 'The sound of the Lantern Sea comes up through a little shell set into the ground.',
  f.ending==='both' && 'A sound like thunder in a biscuit tin. The train makes its regular stop and the washerwoman steps on board to sell her papers.',
  f.train && !f.ending && 'The train is waiting under the grate. Call the assembly now or wait until you have made peace in all six wards.',
  !f.train && civic(f) && 'The train is ready. Hitch the carriages at Three, Six and Nine in that order. Bring them home to Twelve and pull the brake.',
].filter(Boolean).join(' ')
function yard(c) {
  const f=c.f
  const wind=theatreScene(c)||benchScene(c)
  if(wind)return wind
  const body = [
    'A washerwoman is stitching little brass eyes onto a pile of dead rats. She catches you looking. “Rag, dear. Rag and wax. You leave your big self with me, pop inside one of these and run down the drain. You’ve never seen a town like it.”',
    'Try Stockpot Row. Go to Six. Fight Old Apron, or pour milk at her feet. Lift the seal and get out through a grate. Each round reshuffles the streets and pipes. You can always leave early.',
  ]
  if (!f.runs && !f.menu) return body.join('\n\n')
  const overview = [
    f.duet&&'Understudy · '+(f.player<0?'plain wax':cast[f.player].name)+' · '+f.tapes[f.reel]+'.',
    'Kit · '+kits[f.kit][0]+(f.packed?' + '+word(f.packed):'')+(f.spare?' + '+word(f.spare):'')+(f.ally<0?'':' · '+citizens[f.ally].person),
    f.bank+' chips · '+f.seals.length+'/6 seals · '+f.kind.length+'/6 at peace · '+f.stories.length+'/6 scraps.',
    f.lost && 'Lost cache at '+(f.lost.at||12)+' in '+wards[f.lost.ward].name+'.',
  ].filter(Boolean).join(' ')
  if (f.menu==='records') return [
    ...wards.map((w,i)=>w.name+' · '+(f.kind.includes(i)?'friendly':f.seals.includes(i)?'seal lifted':'unclaimed')+
      (f.buildings.includes(i)?' · '+w.work+' built':'')+'\n'+w.history),
    archive(f),
  ].filter(Boolean).join('\n\n')
  if (f.menu==='choose') return [overview,'Walk a twelve-street ring. Neighbours are always connected. Side pipes offer shortcuts. Check the dial for grates, errands, caches, stories and guards. A flood costs the haul and deals 3 damage before guard.'].join('\n\n')
  if (f.menu==='kits') return overview+'\n'+kits[f.kit][1]+'\nYour choice stays until you change it. Each run also takes one packed supply. Excess gear drops at Twelve. Craft 4 gives a pin. Heart 4 adds one wax. Haul 2 adds one pocket. Lore 2 lets you mix known pairs in your pocket.'
  if (f.menu==='works') return [overview,'Every seal fits a different workshop. Send four chips and a little material down the pipe. Improvements stay on all rounds.',...f.buildings.map(i=>wards[i].work+' · '+works[i][0])].join('\n')
  if (f.menu==='stairs') return [
    'Take a local errand at Three or Nine, then surface with the news. Borrow a friend’s help for as many trips as you like. Permanent arrangements are separate.',
    ...citizens.map((g,i)=>g.person+' · '+g.name+' · '+(f.friends[i]?'friend':'seek at '+wards.filter(w=>w.friends.includes(i)).map(w=>w.name).join(', '))+(f.deals[i]?' · '+g.deals[f.deals[i]-1][1]:'')),
    f.ending?citizens.map((g,i)=>c.done('rat:local'+i)?upgrades[i]:f.deals[i]?'Run a car for '+g.person+' at the '+g.name+' on an ordinary outing.':'').filter(Boolean).join('\n'):f.train?'The train is waiting for the assembly.':'Bring up three different seals and make arrangements with two friends to run the city train.',
  ].join('\n')
  if (f.menu.startsWith('deal')) return citizens[Number(f.menu.slice(4))].question
  if (f.menu==='sofia') return 'Sofia is waiting in the photograph. When you lift one edge you can just see the ground beneath the gallows, and the small bright faces staring up.'
  if (f.menu==='assembly') return 'The assembly is held on the lid of a tin trunk. You can just see the train below them through the keyhole. Every man and woman here has a different idea of where it ought to go. At last Maud asks you to put your hand on the lever.'
  return [overview,here(f),!f.train&&!civic(f)&&'Goal · bring up three different seals and settle two household questions on the tenants’ stairs.'].filter(Boolean).join('\n\n')
}

function yardActions(c,add) {
  const f=c.f
  const menu = (to,label,hint='',id=to,group='Washerwoman’s Yard') => add(id,label,{group,hint,hours:0},()=>{
    f.menu=to
    c.log(({choose:'You lay your little finger across the brass dial.',kits:'She unrolls a strip of oilskin covered in little hooks.',records:'You spread the damp papers under the hot iron.',stairs:'You crouch at the foot of the stairs.',works:'The men at the hole raise their little lamps.',assembly:'There’s a great shuffling as the families find their seats.'})[to] ||
      (to.startsWith('deal')?'You take a seat beside '+citizens[Number(to.slice(4))].person+'.':'You return to the washing trough.'))
  })
  if(f.menu)theatre(c,add,menu)
  if(f.menu==='show')return
  if (f.menu) menu('','Back to the Yard','','back')
  if(f.menu)bench(c,add,menu)
  if (f.menu==='choose') {
    for (const [i,w] of wards.entries()) {
      add('ward'+i,w.name+(f.kind.includes(i)?' · friendly':f.seals.includes(i)?' · claimed':''),{
        group:'Roll the drum',hint:w.danger+' '+w.peace,
      },()=>descend(c,i))
    }
    return
  }
  if (f.menu==='records') return
  if (f.menu==='kits') {
    for (const [key,[name,desc]] of Object.entries(kits)) if (f.kit!==key) {
      add('kit'+key,'Fit the '+name+' kit',{group:'Borrow',hours:0,hint:desc,disabled:kitAccess(c,key)?'':requirements[key]},()=>{
        f.kit=key
        c.log('She fits you out with the '+name+' kit. '+desc)
      })
    }
    if (!f.packed) for (const [key,[id,n]] of Object.entries(pantry)) {
      const gift = key==='silk'&&c.done('silk:union') || key==='ink'&&c.done('words:graduate') ||
        key==='pin'&&c.done('heist:quiet') || key==='milk'&&c.done('after:house')
      add('pack'+key,'Pack '+word(key),{group:'Next run',hours:0,hint:gear[key][1]+(gift?' A gift from a friend.':''),cost:gift?{}:{[id]:n}},()=>{
        f.packed=key
        c.log('A little envelope of brown paper, with your name on the outside. She puts it away for your next visit to the drum.')
      })
    }
    if (!f.packed) for (const [tag,key] of [['flint','spark'],['wax','grease'],['silk','silk'],['nut','crumb'],['milk','milk'],['crystal','bomb']]) {
      const id=c.tagged(tag).find(k=>!c.wears(k)&&k!==pantry[key]?.[0])
      if (id) add('trade'+tag,'Cut down '+c.item(id).name,{group:'Small parts',cost:{[id]:1},hours:0,hint:'Pack '+word(key)+' for next time. '+gear[key][1]},()=>{
        f.packed=key
        c.log('She slips the little piece into a paper cone. “Leave the offcuts for the children. They’re building a theatre.”')
      })
    }
    return
  }
  if (f.menu==='works') {
    for (const [i,w] of wards.entries()) if (!f.buildings.includes(i)) {
      const [hint,cost]=works[i]
      add('build'+i,'Build the '+w.work+' · 4 chips',{group:'The works',hint,cost,
        disabled:!f.seals.includes(i)?'Bring up the '+w.seal+' from '+w.name+'.':f.bank<4?'Recover '+(4-f.bank)+' more chips.':''},()=>{
        f.bank-=4
        f.buildings.push(i)
        c.xp('craft',3)
        c.log(w.unlock+' '+hint)
        if (f.buildings.length===6) {
          c.mark('town','Built a city under Lorn')
          c.give('ratKey')
          c.log('A key the size of a hairpin goes into your palm. It opens any public door in the city below. The Company will turn the wash for you from now on.')
        }
      })
    }
    return
  }
  if (f.menu==='stairs') {
    for (const [i,g] of citizens.entries()) if (f.friends[i]) {
      if (f.ally!==i) add('ally'+i,'Travel with '+g.person,{group:'One helper',hint:g.reward,hours:0},()=>{
        f.ally=i
        c.log(g.reward)
      })
      if (!f.deals[i]) menu('deal'+i,'Hear '+g.person+'’s question','Choose one of two permanent changes.','ask'+i,'Households')
    }
    return
  }
  if (f.menu==='assembly') {
    for (const [key,[label,hint,text]] of Object.entries(endings)) {
      add(key,label,{group:'The assembly',hint:hint+' Permanent.',disabled:key==='both'&&f.kind.length<6?'Make peace in all six districts.':''},()=>{
        f.ending=key
        f.menu=''
        c.mark(key,label)
        c.xp('heart',5)
        c.give('ratTable')
        c.log(text+'\n\nAt the bottom of your pocket you find a little table set for two. Take it to the Fox and Firkin.\n\nHouseholds with arrangements now have night cars to run. Call at Three or Nine on an ordinary outing.')
      })
    }
    return
  }
  if (f.menu) return verdict(c,add)
  menu('choose','Choose a neighbourhood','Borrow a rat for free. Each round lasts 24 beats before upgrades.')
  menu('kits','Fit out your rat',kits[f.kit][0]+' · '+kits[f.kit][1])
  menu('works','Build under the street','Spend chips and claim the workshops unlocked by seals.')
  menu('stairs','Visit the tenants’ stairs','Household requests, travelling companions and where to find them.')
  if(f.runs)menu('duet','Wind a second rat at the bench','Program an understudy to run the streets with you. Rescue the missing wax people.')
  if (f.runs) menu('records','Read the damp papers','District histories and scraps you have found.')
  interview(c,add)
  if (!f.train && civic(f)) add('train','Draw the city train',{group:'Three carriages',hint:'A 28-beat run. Couple at Three, Six and Nine. Pull the brake at Twelve, then get out.'},()=>descend(c,c.pick(f.seals),true))
  if (f.train && !f.ending) menu('assembly','Call the city assembly','Settle the future of the train.')
  if (f.train && !f.cat) add('paw','Go back for the big paw',{group:'Three carriages',hint:'The cat is limping. Quiet it at Six and ease out a split claw with a pin, or fight it. Surface safely to keep the claw. No carriages to couple.'},()=>descend(c,c.pick(f.seals),true))
  const ways={sky:'Blue Stair',under:'Lantern Sea',inn:'Fox and Firkin'}
  for (const [id,name] of Object.entries(ways)) {
    if (id==='sky' && !['roof','both'].includes(f.ending) || id==='under' && !['drain','both'].includes(f.ending) || id==='inn' && f.sofia!=='post') continue
    add('ride'+id,'Ride to the '+name,{group:'Rat passages',hint:'The fare is a copper chip.',disabled:f.bank?'':'Need one chip.'},()=>{
      f.bank--
      c.move(id)
      c.log('You mind your head at the arch. When you stand up the shadows have changed their length and your trousers are full of confetti.')
    })
  }
}

export default {
  id:'rat', title:'The Little Flood',
  guide:{at:'free',text:'Borrow a clockwork rat and ride the wash through the sewers under Lorn.'},
  places:{
    ratClockStreet:{name:'Thirteenth Street',links:[],desc:'Two concentric drums fill a little archway under the clock.'},
    ratYard:{name:'Washerwoman’s Yard',links:['free'],desc:'A long trough of black stone and an alley of drying sheets. A brass dial with twelve holes runs round the drain.'},
    ratDrum:{name:'The Twelve Streets',links:[],desc:c=>c.f.run?wards[c.f.run.ward].name+' · '+(c.f.run.returning?'The big paw':c.f.run.city?'The city train':'The Little Flood'):'The drum has stopped.'},
  },
  items:{
    ratClaw:{name:'City cat’s claw',desc:'A sliver of horn the length of a sword. Proof of an extraordinary escape.',tags:'bone blade weapon',slot:'hand',traits:{blade:2,dig:2},value:26},
    ratWrit:{name:'Little pardon',desc:'A court order paying five extra coin on every seal you bring to the Yard.',tags:'paper',slot:'charm',traits:{speech:2,heart:1},value:22},
    ratKey:{name:'Hairpin key',desc:'The Company will reverse the wash for you anywhere in the drum.',tags:'brass metal key',slot:'tool',traits:{guile:1,focus:2},value:24},
    ratTable:{name:'Table set for two',desc:'Fit for a pair of travellers as small as your thumb. Set it up at the Fox and Firkin.',tags:'furnishing art',value:22},
    ratFork:{name:'Teacher’s tuning fork',desc:'Once per outing with an understudy, reverse the wash by sounding the missing bell.',tags:'metal tool',slot:'tool',traits:{focus:2,lore:1}},
    ratHands:{name:'The hands of the clock',desc:'Two little swords that fit inside one another. They open the thirteenth street under the Yard.',tags:'blade metal',slot:'hand',traits:{speed:2,stealth:1,blade:1}},
  },
  init:()=>({
    runs:0,returns:0,bank:0,kit:'torch',menu:'',packed:'',spare:'',run:null,lost:null,
    kind:[],seals:[],stories:[],buildings:[],recipes:[],friends:[0,0,0],deals:[0,0,0],
    ally:-1,train:false,ending:'',sofia:'',cat:false,supper:false,
    duet:false,heard:false,tapes:['M','RRRR..RR','LLLRRR'],reel:0,trace:'',rescued:[],player:-1,mask:-1,
    crossings:[],front:0,show:null,past:null,parts:[],best:Array(6).fill(0),review:0,finalShift:0,rewind:false,
  }),
  scene(c) {
    if(c.at==='ratClockStreet')return roadScene(c)
    if (c.at==='ratYard') return yard(c)
    if (c.at==='ratDrum') return streetScene(c)
    if (c.at==='inn'&&c.f.supper) return 'There are two little chairs at the end of the long table. Tonight someone has left them a raisin, sliced very thin.'
  },
  actions(c,add) {
    streetRoads(c,add,descend)
    if (c.at==='ratYard') yardActions(c,add)
    else if (c.at==='ratDrum') streetActions(c,add)
    else if (c.at==='inn' && c.has('ratTable') && !c.f.supper) {
      add('supper','Set a little table',{cost:{bread:1},hint:'Give the train passengers somewhere to stop in Brackenford.'},()=>{
        c.f.supper=true
        c.mark('supper','Laid two extra places at the Fox and Firkin')
        c.log('Two very small travellers in sodden travelling clothes appear at the table. You can barely make them out through the steam rising from the bread. The innkeeper knows them both by name.\n\n“We all used to work for the same man,” he says. “Here, give us a little of the small beer.”')
      })
    } else if (c.at==='inn' && c.f.supper) {
      add('home','Ride the little train to Lorn',{hint:'Return to the Yard.'},()=>{
        c.move('ratYard')
        c.log('You lean out of the carriage window. For a moment the innkeeper looks you straight in the eye. Then you are running downhill through a field of yellow grass.')
      })
    }
  },
  journal(c) {
    const f=c.f
    if (f.run) return wards[f.run.ward].name+' · '+f.run.left+' beats, '+f.run.hp+' wax. Return by grate or suds.'
    if (!f.runs) return
    if (f.supper) return !f.cat?'A cat is limping at the Washerwoman’s Yard in Lorn. A Runner has silk and a pin.':undefined
    if (f.ending) return 'Set the little table at the Fox and Firkin with bread.'
    return 'Washerwoman’s Yard in Lorn · '+f.seals.length+'/6 seals, '+f.kind.length+'/6 at peace. '+
      (f.train?'Call the assembly.':civic(f)?'Draw the city train.':'For the train, lift 3 seals and settle 2 questions on the tenants’ stairs.')
  },
  defeat(c) { abandon(c,'The string snaps.') },
  tests,
}

