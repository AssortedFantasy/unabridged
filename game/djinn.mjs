// Qes. Public sun → djinnKiln. Lifted roads use only permanent atlas interchanges.
// Skin powers need djinnLamp equipped. Free to transfer, all state in f.seats.
// moon.mjs owns the fourth wish and reads School quill qualities. academy.mjs
// owns the three-register program, exported through f.table to words/if.mjs.
// djinn:academy, primer, sparrow and six are read by the School of Cases.
// Marks djinn:parley/rack, spring/island, face/account/child/coat are permanent
// wish outcomes. awake, trail, calf and league track the walking city.
import {after,bonuses,modify,publicLamp,skin,law,missing} from './djinn/words.mjs'
import {score,wishActions,wishScene,wishes} from './djinn/wishes.mjs'
import {race,march,marchScene} from './djinn/march.mjs'
import {lunarInit,lunarPlaces,lunarItems,moonActions,moonScene} from './djinn/moon.mjs'
import {academy,academyInit,academyItems,academyPlace,academyScene} from './djinn/academy.mjs'
import {tests} from './djinn/replays.mjs'
const places={
  ...academyPlace,...lunarPlaces,
  djinnKiln:{name:'The kiln at the end of the rain',links:['sun'],desc:'A little oven of yellow earth with a bench all the way round it. The potter has taken down the washing but left the pegs. There is a heavy smell of wet dust.'},
  djinnSquare:{name:'Qes, the city in the wick',desc:'A camel goes past on the far side of the sun. From the square three flights of steps drop out of sight. Everything here is on a slope.'},
  djinnGate:{name:'The shutters of Qes',links:['djinnSquare'],desc:'Bell ropes hang at every intersection. Deep brown grooves in the cobbles lead from the lower gate to the tower.'},
  djinnSluice:{name:'The horse steps',links:['djinnSquare'],desc:'A red stone the size of a boot bobs in the shallows at the end of a chain.'},
  djinnLoom:{name:'The house of last things',links:['djinnSquare'],desc:'The looms are set close together. When the women throw their shuttles the whole room seems to be flying.'},
  djinnEye:{name:'The great eye',links:[],desc:'Up close, the lashes are a forest. A silver ladder leads down into a tear.'}
}
const items={
  ...academyItems,...lunarItems,
  djinnLamp:{name:'Lamp of Qes',desc:'Equip to use the word on your skin. Rub at a far crossroads, from Ibis Gate to the Jade Estuary, or return to the kiln. A city dangles from the wick.',slot:'charm',traits:{spirit:1},tags:'lamp brass'},
  djinnCoat:{name:'Quartermaster’s sleeves',desc:'When you reach for a latch, these hands remember the way.',slot:'body',tags:'silk cloth garment',traits:{craft:1,blade:1,guard:1}},
  djinnApricot:{name:'Flying apricot',desc:'A little pair of wings folded over the stone. Feed a whole elephant with one at the great eye.',tags:'food fruit seed'},
  djinnHook:{name:'The passenger hook',desc:'Made to hold together the two halves of a silver city. Just about strong enough for you.',slot:'tool',tags:'silver tool',traits:{haul:3,sail:2,craft:1}},
  djinnHowdah:{name:'Shadow of a walking city',desc:'An elephant’s shadow to sit in, even in the dark. Everything smells of wet hay.',slot:'mount',traits:{haul:4,might:2,wild:1}},
  djinnFlag:{name:'League colours',desc:'A flag for little outposts in the great night.',slot:'back',tags:'silk cloth',traits:{speech:3,guile:1,heart:1}},
  djinnLink:{name:'Broken link of Little Moon',desc:'A length of heavy shadow still trails from it.',slot:'offhand',traits:{guard:2,focus:2,spirit:1},tags:'silver metal'}
}
function init(){
  return {
    ...academyInit(),...lunarInit(),entered:false,menu:'',door:'djinnKiln',known:['light','deep'],seats:{},breath:6,
    wishes:{},depth:0,air:0,carrying:false,knot:false,crack:false,ribbon:false,blue:false,
    pattern:[],rows:null,pulse:0,awake:false,mount:'',walk:'sun',food:0,water:0,guard:0,
    clues:[],sales:0,seals:0,forts:[],cargo:[],marches:0,flee:-1,stuck:0,bell:'',rescue:false
  }
}
function scene(c){
  const f=c.f
  if(c.at==='djinnKiln')return f.entered?'The potter leaves a little oil at the door every morning. You can rub the lamp here to change the word on your skin or slip down the wick.':'A potter turns a lamp over in her palm. “Everyone who rubs it asks for three wishes. Now we have a whole city waiting, and nobody to grant them. Are you looking for work?”'
  if(c.at==='djinnSquare')return score(f)+' of 3 wishes granted. '+(score(f)===3?'For the first time in living memory, nobody wants a thing.':[
    !f.wishes.tower?'A watchman at the shutters wants to go out.':'',!f.wishes.net?'A boy at the horse steps wants some sleep.':'',!f.wishes.tomb?'A widow wants to remember.':''
  ].filter(Boolean).join(' '))+' '+(score(f)>=2?race(c):'Lend a word at any wish. Pull it back at another. After two wishes, look under the square.')+'\n\n'+
    (missing(c)||'All six words are yours.')+' · Skin '+law(f.seats.wear)+' · breaths '+f.breath+'/6.'
  if(c.at==='djinnEye')return marchScene(c)
  if(wishes[c.at])return wishScene(c)
  return moonScene(c)||academyScene(c)
}
function actions(c,add){
  const f=c.f,kiln=c.at==='djinnKiln',square=c.at==='djinnSquare'
  if(kiln&&!f.entered)add('accept','Become the djinn of Qes',{hint:'Take the lamp. Enter and leave freely. Learn Light and Deep.'},()=>{
    f.entered=true;c.give('djinnLamp');c.mark('smoke','Entered the service of a city in a lamp')
    c.log('“A djinn is a thief of adjectives,” says the potter. “Off the end of that feather now, quick. Off the bottom of that well.” Something curls round each finger. Light. Deep.\n\n“Each word can be in just one place. Put it on your skin, if you like. Wear the lamp to use it. And mind the stairs.”')
  })
  if(!f.entered)return
  if((kiln||square)&&!c.has('djinnLamp'))add('replace','Pinch a new lamp out of clay',{},()=>{
    c.give('djinnLamp');c.log('The wick threads itself through to your fingers.')
  })
  if((kiln||square)&&f.breath<6)add('breathe','Breathe in the kiln smoke',{hours:2,hint:'Restore your six breaths for the Deep sleeve.'},()=>{
    f.breath=6;c.log('The flame turns green for a moment. Both your lungs are full of air and both your sleeves are full of river.')
  })
  if(square){
    add('out','Rise through the wick to '+c.place(f.door).name,{hours:0,hint:'Return where you left the lamp.'},()=>{
      c.move(f.door);c.log('You gather your fingers and toes from the little tray the potter left for them.')
    })
    if(score(f)>=2)add('eye','Climb down to the great eye',{hint:'Take the city travelling.'},()=>{
      c.move('djinnEye');c.log('You squeeze between two paving stones and lower yourself hand over hand into the forest of eyelashes.')
    })
    const opened=f.menu==='skin'
    add('skin',opened?'Put the words away':'Choose a word for your skin',{hours:0,hint:'Wear the lamp to use it.'},()=>{
      f.menu=opened?'':'skin';c.log(opened?'You fold up your sleeves.':'The words crawl like little ants on the back of your hand.')
    })
    if(opened)skin(c,add)
  }
  if(c.at==='djinnEye'){
    add('square','Return to the square',{hours:0},()=>{c.move('djinnSquare');c.log('You ride up in a bucket of clean water.')})
    if(f.awake&&!f.menu)add('land','Alight at '+c.place(f.walk).name,{hint:'Leave the city here. Rub the equipped lamp to re-enter.'},()=>{
      c.move(f.walk);c.log('For a moment the ladder grows much longer than it needs to be. Then your foot finds the ground.')
    })
    march(c,add)
  }
  if(wishes[c.at])wishActions(c,add)
  academy(c,add)
  moonActions(c,add)
  publicLamp(c,add)
}
function journal(c){
  const f=c.f
  if(!f.entered)return
  return 'Rub the equipped lamp at a far crossroads or return to the kiln by Ibis Gate. '+score(f)+'/3 wishes. '+(score(f)>=2?race(c):missing(c)||'Lend your words inside Qes.')
}
export default {id:'djinn',needs:['words'],title:'The three wishes of Qes',guide:{at:'sun',text:'Find the kiln at the end of the rain. There is a vacancy inside a lamp.'},places,items,init,scene,actions,journal,bonuses,modify,after,tests}
