// Water Spaniel off Houndfell. familiarsLead (charm) opts into body skills and the
// public posts. familiars:signed, :hare, :bird, :pike, :nine track upbringing.
// :loose releases the Wild Hunt and its voice. :cut and :knot are exclusive.
// :wolf snapshots a generation from pack:country after :mouse.
// :dayhare, :daybird, :daypike and :days cover autonomous human outings.
// Each chapter yields familiarsThread. pack:escort adds Rush to new runs.
import {gifts,dayTick,dayNote} from './familiars/days.mjs'
import {home} from './familiars/litter.mjs'
import {lead,initial,places,nursery,field,fieldScene,fieldJournal,bonuses} from './familiars/lead.mjs'
import {loom,nightScene,runNight,threshold} from './familiars/night.mjs'
import {endings} from './familiars/morning.mjs'
import {tests} from './familiars/routes.mjs'
const active=c=>c.f.signed&&c.wears(lead)&&places.includes(c.at)
export default {
  id:'familiars',needs:['pack'],title:'The Water Spaniel',
  guide:{at:'fell',text:'Work for an old witch with four feet. Raise three familiars and leave your body behind.'},
  places:{[loom]:{name:'Inside the nightshirt',links:[],desc:'Nine patches. Each one has the weather of a different country.'},[home]:{name:'The Water Spaniel',links:['fell'],desc:'An old mill stands with one foot in a stream. A woollen nightshirt, far too large for any of the people present, hangs between two apple trees.'}},
  items:{...gifts,familiarsThread:{name:'Hunt thread',tags:'fiber thread',desc:'Red wool from Meck’s nightshirt. Mend a loop at the lead or take it through the wall at Houndfell.'},[lead]:{name:'Bette’s lead',slot:'charm',desc:'A length of wool bitten through at one end. Wear to use your familiar’s traits and change bodies at old landmarks outside town, Survey stations and the far crossroads.'}},
  init:initial,bonuses,
  scene(c){
    if(c.at===loom)return nightScene(c)
    if(c.at===home||active(c)&&c.f.page)return fieldScene(c)
  },
  tick(c){if(c.f.loan)dayTick(c)},
  after(c){
    if(!c.f.signed)return
    if(c.f.page&&!active(c))c.f.page=''
    if(c.f.egg&&c.at!==home)c.f.egg=''
  },
  actions(c,add){
    if(c.at===loom)runNight(c,add,endings)
    else if(c.at===home&&(!c.f.page||!active(c))){
      nursery(c,add)
      if(!c.f.egg)threshold(c,add)
    }
    else if(active(c))field(c,add)
  },
  journal(c){if(c.f.signed)return (c.f.loan?dayNote(c)+' ':'')+fieldJournal(c)},
  tests
}
