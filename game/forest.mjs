// The river at Jade. cap opens the roof sea, family enables the hoist and
// choir makes the dry slides safe. nursery frees the ship. ship and pier
// change backwater voyages. rescue opens rain travel. brood unlocks bed
// keepers, twice gives forestLaunch. forestPith is planting
// stock for the field margins. An optional wildsDecoy replaces fish,
// wildsTrace protects climbers and gives Pell a route outside the river.
import {places,initial,pool,names,riverScene,riverActions} from './forest/river.mjs'
import {visits,banks} from './forest/landing.mjs'
import {seaPlaces,gear,seaInit,diveScene,diving,shore} from './forest/sea.mjs'
import {skyScene,sailing,glider} from './forest/rain.mjs'
import tests from './forest/tests.mjs'

const items={
  forestMask:{name:'Orchard diving mask',desc:'For the Roof Sea above Bell. Gum seals it even around a beard.',slot:'head',tags:'glass tool',traits:{sight:1,rain:1},value:8},
  forestSeed:{name:'Air seed',desc:'A bubble with a live snail inside. Open under water for air or plant in a snail bed.',tags:'seed shell',value:2},
  forestPearl:{name:'Canopy pearl',desc:'The ferryman at Root buys these for 12 coin.',tags:'shell jewel luxury',value:12},
  forestGlass:{name:'Snailglass',desc:'Hard translucent sheet. The mill at Sago grinds it into a hooked blade.',tags:'shell glass',value:4},
  forestComb:{name:'Rill’s little comb',desc:'Black wood, a gap where the first tooth should be.',tags:'wood',slot:'charm',traits:{heart:2,focus:1},value:13},
  forestHook:{name:'Snailglass hook',desc:'Splits a strand of wet hemp without a sound.',tags:'tool glass',slot:'hand',traits:{blade:1,dig:1,stealth:1},value:9},
  forestLung:{name:'Copper lung',desc:'An extra reserve of air for the Roof Sea. Bring it in your bag.',tags:'metal copper tool',slot:'offhand',traits:{vigor:3},value:12},
  forestFins:{name:'Glider fins',desc:'Pale yellow skin stretched over cane. Wear to swim against the current.',tags:'leather waterproof',slot:'feet',traits:{speed:1,sail:1},value:12}
}
export default {
  id:'forest',title:'The River That Goes Up',needs:['flora'], // round-trip replay only
  guide:{at:'jade',text:'Go to Root Landing and read the message on a fish. A woman high in the rain forest wants a live crocodile.'},
  places:{...places,...seaPlaces},items:{...items,...gear},init:()=>({...initial(),...seaInit()}),
  scene(c){
    if(c.at==='forestSun')return skyScene(c)
    if(c.at==='forestSea')return diveScene(c)
    const i=pool(c)
    if(i>=0)return riverScene(c,i)
  },
  actions(c,add){
    if(c.at==='forestSun'){
      sailing(c,add)
      if(!c.f.boat)shore(c,add,true)
      return
    }
    if(c.at==='forestSea')return diving(c,add)
    const i=pool(c)
    if(i<0)return
    if(!c.f.panel)visits(c,add,i)
    if(!c.f.panel&&i===3&&c.f.open)shore(c,add,false)
    if(!c.f.panel&&i===5)glider(c,add)
    riverActions(c,add,i)
    if(!c.f.panel)banks(c,add,i)
  },
  journal(c){
    const f=c.f
    if(!f.read&&!f.flood)return
    const task=!f.open?'Iri needs Skiff at Bell via Sago. Signal the forks and ride two surges.':
      f.family?'The family hoist connects Root to Bell.':
      !f.letter?'Ask Iri why she stayed at Bell.':!f.asked?'Show the footprints to Pell at Root.':'Take Pell up to Bell from Root.'
    const sky=!f.open?'':!f.cross?' Dive from Bell through the Roof Sea to Sun.':
      !f.fate?' Salvage at Keel. Check the dive chart for cargo.':!f.rescue?' The backwater at Sun needs a towboat.':' The rain at Sun carries travellers.'
    return 'Root Landing beyond Jade. Skiff at '+names[f.croc]+'. '+task+sky
  },
  tests
}
