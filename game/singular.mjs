// singular:bus/flood/weather/wood/booth are rescues. Their optional keepsakes
// remain available by replay. Kite lightning root and March pressure glass
// improve the booth, never a hard dependency. Walk order in singular/films.mjs.
// singular:shift/letter/milk/split/town are successful lift flights. :pilot
// means all five flown solo. outside:umbra unlocks the inversion crew.
// First wins in f.reels have .cut strings borrowed by Outside. Its live
// negative also maps to a custom film in matte.mjs. The road camera records
// only while worn. :premiereBus/Flood/Weather/Wood/Booth, :tour for all five.
import {cast,programme,reelActions,reelScene,refit} from './singular/projection.mjs'
import {plays} from './singular/replay.mjs'
import {bay,freight,seat,liftActions,liftScene} from './singular/lift.mjs'
import {matteActions} from './singular/matte.mjs'
import {cameraItems,expose,tour,tourScene} from './singular/camera.mjs'
import {ingotActions,ingotScene,lobby} from './singular/ingot.mjs'

export default {
  id:'singular',title:'The Last Matinée',needs:['outside'],
  guide:{at:'sky',text:'At the Penny Cinema pull people out of a picture falling into a black hole. Print walks that can help you on the next take.'},
  places:{
    ...bay,
    singularCity:{name:'Ingot, between the titles',links:[],desc:'White letters forty storeys high. In the spaces between them the people are building their city again, facing this time in the direction of the light.'},
    singularHouse:{name:'The Penny Cinema',links:['sky'],desc:'The back rows are sunk into the white dust of the moon. A black circle eats the middle of the screen. A crooked little town in full colour streams round its edge, the roofs stretched out like toffee.'},
    singularScreen:{name:'In the beam',links:[],desc:'Tiny hot squares of dust skim through your fingers. The black hole is called the Sump. The people of Ingot have been falling towards it since long before your sun was lit.'},
  },
  items:{
    ...freight,
    ...cameraItems,
    singularDawn:{name:'An unprecedented morning',desc:'The child pressed the first sunrise flat for you and put it in a frame.',slot:'back',traits:{vigor:10,spirit:2,heart:1},tags:'light glass art',value:45},
    singularPortrait:{name:'Double portrait',desc:'On the back are the very same faces. Mirror prints at the Penny Cinema.',slot:'charm',traits:{heart:2,guile:1},tags:'paper art',value:22},
    singularTorch:{name:'Ticket lamp',desc:'Straps to your tunic. The light picks out the exact change in a palm.',slot:'body',traits:{sight:2,focus:1},tags:'light lamp brass tool',value:12},
    singularPunch:{name:'Star punch',desc:'Makes a neat little hole even in the hardest metal.',slot:'tool',traits:{craft:1,dig:2},tags:'tool metal steel',value:18},
    singularTin:{name:'Salmon roe in a tin',desc:'The fish have no weight at all. Their combined will to go upriver is considerable.',slot:'offhand',traits:{sail:2,wild:1},tags:'fish bait tin',value:14},
    singularVane:{name:'Marr’s broken weather vane',desc:'Always points into the pull of the nearest star.',slot:'back',traits:{rain:3,haul:2},tags:'metal copper',value:18},
    singularSeed:{name:'Contraband chestnut',desc:'Smells a little of police tobacco. The tree inside has already outgrown the shell.',slot:'charm',traits:{guile:1,wild:1},tags:'seed nut root',value:18},
    singularLeader:{name:'Black leader',desc:'A living strip of night a thumb wide. Winds itself neatly about the brow.',slot:'head',traits:{stealth:3,spirit:2},tags:'black art',value:24},
  },
  init:()=>({reels:{},landed:{}}),
  after:expose,
  scene(c){
    if(c.f.desk===c.at)return tourScene(c)
    if(c.at==='singularCity')return ingotScene(c)
    if(c.at==='singularScreen')return reelScene(c)
    if(bay[c.at])return liftScene(c)
    if(c.at!=='singularHouse')return
    const f=c.f,n=cast(f)
    if(!f.ticket)return 'An old woman with a gap between her teeth is selling tickets. The price has been crossed out. “If you’ve a shadow on you I could use the help.”'
    return [
      n?'Through the screen · '+n+' of 5.':'Begin with Request stop. The usher can prompt you at any time.',
      n===1?'Dovey has punched everybody a ticket, including the plaster cherubs holding up the balcony.':!f.shadow&&n>=2?'A voice under your seat asks you to keep your feet off the floor.':n>=3&&!f.reels.booth?.won?'The last can is open. Tip keeps glancing up at the booth.':'',
      (f.silver?'Three':'Two')+' prints per reel. Each walk stays where you leave it. Carry P to X yourself for a keepsake. You can replay any rescue.',
    ].filter(Boolean).join(' ')
  },
  actions(c,add){
    if(c.f.camera||c.at==='singularHouse')tour(c,add)
    if(c.f.desk===c.at&&c.at==='singularHouse')return
    if(c.at==='singularCity')return ingotActions(c,add)
    if(c.at==='singularScreen')return reelActions(c,add)
    if(bay[c.at])return liftActions(c,add)
    if(c.at!=='singularHouse')return
    const f=c.f
    if(!f.ticket)return add('ticket','Lend the usher your shadow',{hours:0,hint:'Free admission. Pause and leave at any time.'},()=>{
      f.ticket=true
      c.log('“Tip Bell,” says the usher. “I used to live there.” She points to the town unspooling round the black hole. “We’re made of light. Just outside the point of no return, some of us got caught going round and round.”')
      c.log('She pulls your shadow up off the boards and feeds it into a slot. “Print a walk and it goes round too. Next time you can be in two places. See if you can get the bus stopped.”')
    })
    programme(c,add)
    if(cast(f))matteActions(c,add)
    if(cast(f)>=2)seat(c,add)
    lobby(c,add)
    if(cast(f))refit(c,add)
  },
  journal(c){
    if(!c.f.ticket)return
    const n=cast(c.f)
    const f=c.f
    return 'Penny Cinema off the Blue Stair · '+n+'/5 through the screen. '+(!n?'Try Request stop.':n<2?'Three rescues open Tip’s last can.':!f.shadow?'Look under the seats.':Object.keys(f.landed).length+'/5 flights at the lift.')+(f.camera?' Camera '+f.shots.length+'/12 · '+Object.keys(f.posters).length+'/5 premieres. Review at the cinema or the Meridian.':'')
  },
  tests:plays,
}
