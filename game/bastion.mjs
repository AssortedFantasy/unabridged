// bastion:whole / held / fallen / parley record the first siege. :crown
// secures the giant, then :sleep / nest / king / name set his fate.
// f.path records the final footprint lakes. f.warn preserves valley losses.
import {freshWall} from './bastion/wall.mjs'
import {scene,siege} from './bastion/siege.mjs'
import {chart,walk,history} from './bastion/stride.mjs'
import tests from './bastion/tests.mjs'
export default {
  id:'bastion',title:'The castle goes to war',
  guide:{at:'red',text:'Mount great engines on the walls of Glory and hold out against the Queen of Birds.'},
  places:{
    bastionGlory:{name:'The castle of Glory',links:['red'],desc:c=>({
      out:'The Queen of Birds rides her white heron level with the eyes of a walking mountain. On a little board between her knees she is drawing your own defences from memory.',
      walk:'On the high altar are two shoes of solid bronze. Shining footprints lead away across the country below. Even the king cannot stop the saint forever. You can choose where he treads.',
      after:'The roads have been driven deep into the crust of Kettle Country. Stand still a moment and feel them tick as they cool.',
    })[c.f.phase]||'Three great stairs come down from a fortress of black iron. A river of people is running up them, making way for those with babies and those carrying shot.'}
  },
  items:{
    bastionMantle:{name:'Cairn mantle',tags:'cloth wool cloak',slot:'back',traits:{warmth:3,guard:2},value:28,desc:'The last of the wool shorn from the sheep on his toes.'},
    bastionHeron:{name:'White war heron',tags:'bird mount',slot:'mount',traits:{speed:3,sight:2},value:36,desc:'Two little red tassels, to keep her from looking down and catching sight of your feet.'},
    bastionCrown:{name:'Porphyry circlet',tags:'stone crown',slot:'head',traits:{might:3,speech:2},value:40,desc:'Try not to nod in it.'},
    bastionHand:{name:'Ring of Avar',tags:'metal ring',slot:'charm',traits:{haul:3,might:2,heart:1},value:44,desc:'A strand of the giant’s hair, wound twice round your finger.'},
  },
  init:()=>({phase:'',lines:freshWall(),turn:0,eye:0,prison:[],warn:['',''],path:[12],bent:0}),
  scene(c){
    if(c.at!=='bastionGlory')return
    return c.f.phase==='walk'?chart(c):c.f.phase==='after'?history(c):scene(c)
  },
  actions(c,add){
    if(c.at!=='bastionGlory')return
    if(c.f.phase==='walk')walk(c,add)
    else if(c.f.phase!=='after')siege(c,add)
  },
  journal(c){
    const f=c.f
    if(f.phase)return 'Glory • Kettle Country. '+({rig:'Choose works for the three wards.',in:'Defend two wards through bell '+f.turn+' of seven.',out:'Take two wards to board. Stride '+f.turn+'.',walk:'Guide the saint to rest.',after:f.phase==='after'?history(c):''})[f.phase]
  },tests
}
