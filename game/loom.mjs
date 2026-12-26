// Public entrance from spire. loom:under opens the underframe, loom:scales
// and loom:house record the sorter's proof and every special order respectively.
// loom:door opens loomSill and loomWorks. loom:road posts a town rota.
// loom:up opens the flying school cable, loom:drive is the first paid shift.
// cloth owns the other end. Saved cloth drafts can feed the street engine.
import {counter,counterScene,trained} from './loom/cards.mjs'
import {frame,frameScene} from './loom/streets.mjs'
import {plant,engineScene,engineer,notice} from './loom/engine.mjs'
import {town,landingScene,landing} from './loom/landing.mjs'
import {tests} from './loom/tests.mjs'

export default {
  id:'loom',title:'The Fall of Gull Lane',needs:['cloth','mask'],
  guide:{at:'spire',text:'At the Drop House weave four shafts of air into a machine for the porters of Twelve Towers.'},
  places:{
    loomHouse:{name:'The Drop House',links:['spire'],desc:'An iron harp four windows wide. Things go into it from above, strike sparks in the strings and come out somewhere else.'},
    loomFrame:{name:'The underframe',links:[],desc:'Six storeys of iron teeth bite over empty air.'},
    loomSill:{name:'The landing on Gull Lane',links:[],desc:'A doorstep a yard wide with a long view of the roofs below.'},
    loomWorks:{name:'The street engine',links:['loomSill'],desc:'A double set of strings with a brass dog to change them over. Each time a weight breaks, a little of the stuff it was made of falls into a sieve.'}
  },
  items:{
    loomShare:{name:'Porters’ share',desc:'Proof that every weight can get a fair hearing at the Drop House.',tags:'paper'},
    loomThumb:{name:'Brass thumb',desc:'Daude’s spare. The joints go both ways.',tags:'metal brass tool',slot:'offhand',traits:{craft:1,focus:2}},
    loomGulls:{name:'Gull stair hanging',desc:'Every step sewn by a different hand. Can improve a street in Twelve Towers.',tags:'cloth furnishing tapestry art',value:16},
    loomGlass:{name:'Upstream glass',desc:'A measure of rising water. Its surface ripples in the presence of a trapdoor.',tags:'glass tool',slot:'tool',traits:{sight:2,dig:1}},
    loomPipe:{name:'Map of the downpipes',desc:'A section through the floors of all Twelve Towers. The lowest level is drawn on the back.',tags:'paper map',slot:'offhand',traits:{lore:1,stealth:1}},
    loomMedal:{name:'Star of the porters',desc:'Eight gold pins converging on the same point.',tags:'gold metal jewel',slot:'charm',traits:{focus:2,heart:1,haul:2}},
    loomBobbin:{name:'Bobbin of empty air',desc:'Ivory, surprisingly heavy. Only its shadow shows the windings.',tags:'bone tool',slot:'tool',traits:{stealth:2,spirit:2}},
    loomLadle:{name:'Ladle of sky',desc:'Drip very slowly to allow the clouds to set.',tags:'copper tool',slot:'offhand',traits:{rain:2,wild:1}},
    loomSheave:{name:'Twin sheaves',desc:'Pull as easily uphill as down.',tags:'tool metal',slot:'tool',traits:{haul:3,might:1}},
    loomReel:{name:'Reel of figured sky',desc:'A tiny, exact copy of the day. Show it at the flying school in the Draper’s Yard.',slot:'tool',tags:'textile tool',traits:{lore:1,focus:2}},
    loomScreen:{name:'Rain of Twelve Towers',desc:'A hanging made of falling threads. Can improve a street at Twelve Towers.',tags:'tapestry cloth furnishing art',value:10},
    loomBall:{name:'Ball of plaited tow',desc:'Flax round a copper core. A stout binding for a cloud sail.',tags:'thread cord fiber flax',value:5},
    loomDoor:{name:'Key of Number Fourteen',desc:'A piece of cut-down pipe, still warm from Daude’s hand.',slot:'charm',tags:'brass',traits:{heart:1,speech:2}},
    loomLint:{name:'School bandage',desc:'Soft linen with a note of encouragement on the inside.',tags:'medicine cloth linen',value:5},
    loomChair:{name:'Walking chair',desc:'One of the legs walks a little faster than the others.',tags:'furnishing wood',slot:'mount',traits:{speed:2,vigor:3}},
    loomSkin:{name:'Winter wagon cloth',desc:'Good for a sail or rain cape.',tags:'cloth hemp canvas waterproof bolt',value:9},
    loomKite:{name:'Practice kite',desc:'Stiff paper round a willow frame. Take it to flying school in the Draper’s Yard.',tags:'paper tool',slot:'offhand',traits:{sight:2}},
    loomRoof:{name:'Roof of Number Fourteen',desc:'The cat twitches whenever a bird lands on it.',tags:'waterproof shelter',slot:'back',traits:{rain:3,warmth:2,guard:1}}
  },
  init:()=>({job:null,best:{},book:[null,null,null],drop:null,routes:{},undo:[],...plant(),...town()}),
  scene(c){
    if(c.at==='loomHouse')return counterScene(c.f)
    if(c.at==='loomFrame')return frameScene(c.f)
    if(c.at==='loomSill')return landingScene(c)
    if(c.at==='loomWorks')return engineScene(c)
  },
  actions(c,add){
    if(c.at==='loomHouse'){
      if(trained(c.f))add('down','Descend to the underframe',{group:'Travel',hint:'Catch the falling windows of Gull Lane.'},()=>{
        c.move('loomFrame');c.log('You go down a spiral stair round which the air winds the other way.')
      })
      counter(c,add)
    }
    if(c.at==='loomFrame'){
      add('up','Return to the Drop House',{group:'Travel',hint:'Keeps your work.'},()=>{
        c.move('loomHouse');c.log('At the top the air has forgotten how to turn.')
      })
      if(c.f.routes.door)add('step','Step out on Gull Lane',{group:'Travel',hint:'Run the street engine, trade with Florin or post a timetable.'},()=>{
        c.move('loomSill');c.log('For a moment your heart is in your mouth. Then it’s under your boots. Then it’s back where it ought to be.')
      })
      frame(c,add)
    }
    if(c.at==='loomSill'){
      add('inside','Return to the underframe',{group:'Travel'},()=>{c.move('loomFrame');c.log('The step goes by under your heels.')})
      if(c.items.clothGlider&&c.done('loom:up')&&c.done('cloth:airgull'))add('cable','Ride the cable to flying school',{group:'Travel'},()=>{
        c.move('clothSchool');c.log('For the length of a prayer you have a view down the chimney of every house between the towers and Brackenford.')
      })
      landing(c,add)
    }
    if(c.at==='loomWorks')engineer(c,add)
  },
  journal(c){
    if(c.f.mill.run)return 'Drop House, Twelve Towers. '+notice(c)
    if(c.f.job)return 'A partly cut strip waits at the Drop House in Twelve Towers.'
    if(c.f.drop)return 'You left the weights hanging over Gull Lane at the Drop House underframe in Twelve Towers.'
    if(c.f.routes.bell&&!c.f.rota.length)return 'With all four trades and Number Fourteen, lay out the new street on Gull Lane.'
    if(c.f.rota.length&&c.f.pairs.length<6)return 'Gull Lane · '+c.f.pairs.length+' of six partnerships in business. The street engine provides stock.'
    if(trained(c.f)&&!c.f.routes.bell)return 'At the Drop House in Twelve Towers descend to the underframe. Catch the windows of Gull Lane.'
  },
  tests
}
