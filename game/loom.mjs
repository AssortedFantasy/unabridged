// Public entrance from spire. loom:under opens the underframe, loom:scales
// and loom:house record the sorter's proof and every special order respectively.
import {counter,counterScene,trained} from './loom/cards.mjs'
import {frame,frameScene} from './loom/streets.mjs'
import {tests} from './loom/tests.mjs'

export default {
  id:'loom',title:'The Fall of Gull Lane',
  guide:{at:'spire',text:'At the Drop House weave four shafts of air into a machine for the porters of Twelve Towers.'},
  places:{
    loomHouse:{name:'The Drop House',links:['spire'],desc:'An iron harp four windows wide. Things go into it from above, strike sparks in the strings and come out somewhere else.'},
    loomFrame:{name:'The underframe',links:[],desc:'Six storeys of iron teeth bite over empty air.'}
  },
  items:{
    loomShare:{name:'Porters’ share',desc:'Proof that every weight can get a fair hearing at the Drop House.',tags:'paper'},
    loomThumb:{name:'Brass thumb',desc:'Daude’s spare. The joints go both ways.',tags:'metal brass tool',slot:'offhand',traits:{craft:1,focus:2}},
    loomGulls:{name:'Gull stair hanging',desc:'Every step sewn by a different hand. Can improve a street in Twelve Towers.',tags:'cloth furnishing tapestry art',value:16},
    loomGlass:{name:'Upstream glass',desc:'A measure of rising water. Its surface ripples in the presence of a trapdoor.',tags:'glass tool',slot:'tool',traits:{sight:2,dig:1}},
    loomPipe:{name:'Map of the downpipes',desc:'A section through the floors of all Twelve Towers. The lowest level is drawn on the back.',tags:'paper map',slot:'offhand',traits:{lore:1,stealth:1}},
    loomMedal:{name:'Star of the porters',desc:'Eight gold pins converging on the same point.',tags:'gold metal jewel',slot:'charm',traits:{focus:2,heart:1,haul:2}}
  },
  init:()=>({job:null,best:{},book:[null,null,null],drop:null,routes:{},undo:[]}),
  scene(c){
    if(c.at==='loomHouse')return counterScene(c.f)
    if(c.at==='loomFrame')return frameScene(c.f)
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
      frame(c,add)
    }
  },
  journal(c){
    if(c.f.job)return 'A partly cut strip waits at the Drop House in Twelve Towers.'
    if(c.f.drop)return 'You left the weights hanging over Gull Lane at the Drop House underframe in Twelve Towers.'
    if(trained(c.f)&&!c.f.routes.bell)return 'At the Drop House in Twelve Towers descend to the underframe. Catch the windows of Gull Lane.'
  },
  tests
}
