// cousins:kin (spare cousin), :row0..3 (four rows closed), :peace (all),
// :wishes (sixteen careers). cousinsCloth and cousinsSpoon are gifts to keep.
import {initialFamily,familyActions,familyScene} from './cousins/table.mjs'
import {tests} from './cousins/checks.mjs'

export default {
  id:'cousins',title:'A spare cousin',
  guide:{at:'rim',text:'Take a hammock on the Mustard Aunt, seat sixteen quarrelling relations at supper and join the family business.'},
  places:{
    cousinsHulk:{name:'The Mustard Aunt',links:['rim'],desc:'A yellow warship on blocks in Rimhaven. Curtains at the gunports, turnips on the roof. A speaking tube snakes up from a barrel marked N. NOCK & FAMILY.'}
  },
  items:{
    cousinsCloth:{name:'Em’s wedding cloth',desc:'Faded blue flowers and a ring of wine. Fits any table and most brides.',slot:'back',tags:'linen cloth garment',traits:{heart:2,warmth:2,speech:1},value:24},
    cousinsSpoon:{name:'Nock serving spoon',desc:'Sixteen little faces on the handle. Soup tastes like home.',slot:'offhand',tags:'silver metal spoon',traits:{heart:3,guile:2,luck:2},value:40}
  },
  init:initialFamily,
  scene(c){if(c.at==='cousinsHulk')return familyScene(c)},
  actions(c,add){if(c.at==='cousinsHulk')familyActions(c,add)},
  journal(c){
    const f=c.f
    if(f.name)return 'Cousin '+f.name+' at the Mustard Aunt, Rimhaven. '+f.round+' suppers. '+Object.keys(f.career).length+'/16 futures, '+Object.keys(f.settled).length+'/4 quarrels settled.'
  },
  tests
}
