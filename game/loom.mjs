// Public entrance from spire. loom:under opens the underframe, loom:scales
// and loom:house record the sorter's proof and every special order respectively.
import {counter,counterScene,trained} from './loom/cards.mjs'
import {tests} from './loom/tests.mjs'

export default {
  id:'loom',title:'The Fall of Gull Lane',
  guide:{at:'spire',text:'At the Drop House weave four shafts of air into a machine for the porters of Twelve Towers.'},
  places:{
    loomHouse:{name:'The Drop House',links:['spire'],desc:'An iron harp four windows wide. Things go into it from above, strike sparks in the strings and come out somewhere else.'}
  },
  items:{
    loomShare:{name:'Porters’ share',desc:'Proof that every weight can get a fair hearing at the Drop House.',tags:'paper'},
    loomThumb:{name:'Brass thumb',desc:'Daude’s spare. The joints go both ways.',tags:'metal brass tool',slot:'offhand',traits:{craft:1,focus:2}}
  },
  init:()=>({job:null,best:{},book:[null,null,null]}),
  scene(c){
    if(c.at==='loomHouse')return counterScene(c.f)
  },
  actions(c,add){
    if(c.at==='loomHouse')counter(c,add)
  },
  journal(c){
    if(c.f.job)return 'A partly cut strip waits at the Drop House in Twelve Towers.'
    if(trained(c.f))return 'The underframe at the Drop House is open. The porters want a set of scales that can sort every load.'
  },
  tests
}
