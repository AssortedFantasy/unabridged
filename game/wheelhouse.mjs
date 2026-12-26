// Rimhaven · the Loose Axle. round = win for coin at every game.
// trim/siege/tell confer the three permanent table reads outside match play.
import {tableText,tableActions} from './wheelhouse/floor.mjs'
import {tests} from './wheelhouse/tests.mjs'

export default {
  id:'wheelhouse',title:'The Loose Axle',
  guide:{at:'rim',text:'Board a beached gambling ship to bluff the minister, load the scows or play at war with the navy.'},
  places:{wheelhouseDeck:{name:'The Loose Axle',links:['rim'],desc:'A racing hull on six wooden wheels. A queue of men and women in their shore clothes climbs the gangplank to a low room full of thick yellow light.'}},
  init:()=>({page:'floor',hand:null,k:0,net:0,best:0,played:[],trained:[false,false,false],wins:[0,0,0],bluffs:0}),
  scene(c){if(c.at==='wheelhouseDeck')return tableText(c)},
  actions(c,add){if(c.at==='wheelhouseDeck')tableActions(c,add)},
  journal(c){
    const f=c.f
    if(f.hand)return 'A hand of '+['Split Keel','Three Piers','Little Minister'][f.hand.k]+' waits at Rimhaven on the Loose Axle.'
  },
  tests
}
