// bastion:whole / held / fallen / parley record the first siege. :crown
// secures the giant, then :sleep / nest / king / name set his fate.
// f.path records the final footprint lakes. f.warn preserves valley losses.
import {freshWall} from './bastion/wall.mjs'
import {scene,siege} from './bastion/siege.mjs'
import {chart,walk,history} from './bastion/stride.mjs'
import {prints,printScene} from './bastion/prints.mjs'
import {roads,roadScene,rideNote,destination,roadItems} from './bastion/roads.mjs'
import tests from './bastion/tests.mjs'
export default {
  id:'bastion',title:'The castle goes to war',needs:['siege'],
  guide:{at:'red',text:'Mount great engines on the walls of Glory and hold out against the Queen of Birds.'},
  places:{
    bastionGlory:{name:'The castle of Glory',links:['red'],desc:c=>({
      out:'The Queen of Birds rides her white heron level with the eyes of a walking mountain. On a little board between her knees she is drawing your own defences from memory.',
      walk:'On the high altar are two shoes of solid bronze. Shining footprints lead away across the country below. Even the king cannot stop the saint forever. You can choose where he treads.',
      after:'The roads have been driven deep into the crust of Kettle Country. Stand still a moment and feel them tick as they cool.',
    })[c.f.phase]||(c.f.end!==undefined?'On the underside of the water hangs a country of thin clear glass.':'Three great stairs come down from a fortress of black iron. A river of people is running up them, making way for those with babies and those carrying shot.')}
  },
  items:{
    ...roadItems,
    bastionMirror:{name:'Two kings’ mirror',tags:'glass mirror',slot:'offhand',traits:{speech:2,spirit:3},value:52,desc:'One side for summer and the other for winter.'},
    bastionBell:{name:'Mira’s handbell',tags:'instrument metal bell',slot:'offhand',traits:{heart:2,focus:2},value:48,desc:'It rings once in the air and once under water.'},
    bastionBoots:{name:'Glass sabatons',tags:'glass armor',slot:'feet',traits:{guard:2,blade:1,speed:1},value:46,desc:'Entire armies follow you down the road.'},
    bastionMantle:{name:'Cairn mantle',tags:'cloth wool cloak',slot:'back',traits:{warmth:3,guard:2},value:28,desc:'The last of the wool shorn from the sheep on his toes.'},
    bastionHeron:{name:'White war heron',tags:'bird mount',slot:'mount',traits:{speed:3,sight:2},value:36,desc:'Two little red tassels, to keep her from looking down and catching sight of your feet.'},
    bastionCrown:{name:'Porphyry circlet',tags:'stone crown',slot:'head',traits:{might:3,speech:2},value:40,desc:'Try not to nod in it.'},
    bastionHand:{name:'Ring of Avar',tags:'metal ring',slot:'charm',traits:{haul:3,might:2,heart:1},value:44,desc:'A strand of the giant’s hair, wound twice round your finger.'},
  },
  init:()=>({phase:'',lines:freshWall(),turn:0,eye:0,prison:[],warn:['',''],path:[12],bent:0,chapter:0,sworn:0,rides:[],first:'',escort:''}),
  scene(c){
    if(c.f.settlement&&(c.at==='bastionGlory'||destination(c)))return roadScene(c)
    if(c.at!=='bastionGlory')return
    if(c.f.end!==undefined)return printScene(c)||history(c)
    return c.f.phase==='walk'?chart(c):scene(c)
  },
  actions(c,add){
    if(c.f.settlement)return roads(c,add)
    if(c.at!=='bastionGlory')return
    if(c.f.end!==undefined)prints(c,add)
    else if(c.f.phase==='walk')walk(c,add)
    else if(c.f.phase!=='after')siege(c,add)
  },
  journal(c){
    const f=c.f
    if(f.settlement)return 'Glory • Kettle Country. '+rideNote(c)+' '+printScene(c)
    if(f.end!==undefined)return 'Glory • Kettle Country. '+history(c)+(f.phase!=='after'?' Return to the footprint lakes.':' Look down into the lakes.')
    if(f.phase)return 'Glory • Kettle Country. '+({rig:'Choose works for the three wards.',in:'Defend two wards through bell '+f.turn+' of seven.',out:'Take two wards to board. Stride '+f.turn+'.',walk:'Guide the saint to rest.'})[f.phase]
  },tests
}
