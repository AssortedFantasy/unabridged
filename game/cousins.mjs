// cousins:kin (spare cousin), :row0..3 (four rows closed), :peace (all),
// :wishes (sixteen careers). cousinsCloth and cousinsSpoon are gifts to keep.
import {initialFamily,familyActions,familyScene} from './cousins/table.mjs'
import {officeInit,officeScene,officeActions} from './cousins/jobs.mjs'
import {motherInit,motherActions,motherScene} from './cousins/mother.mjs'
import {partyInit,partyActions,partyScene} from './cousins/birthday.mjs'
import {tests} from './cousins/checks.mjs'

export default {
  id:'cousins',title:'A spare cousin',
  needs:['pair'], // tests the crossing in checks.mjs. No runtime dependency.
  guide:{at:'rim',text:'Take a hammock on the Mustard Aunt, seat sixteen quarrelling relations at supper and join the family business.'},
  places:{
    cousinsHulk:{name:'The Mustard Aunt',links:['rim'],desc:'A yellow warship on blocks in Rimhaven. Curtains at the gunports, turnips on the roof. A speaking tube snakes up from a barrel marked N. NOCK & FAMILY.'}
  },
  items:{
    cousinsCrown:{name:'Paper birthday crown',desc:'A sleeper’s crown, with sixteen folded points of different heights.',slot:'head',tags:'paper crown',traits:{heart:3,guile:2,speech:2},value:40},
    cousinsFlag:{name:'Yellow pilot flag',desc:'Calls a family in from a flooded road. Bring it to the Hall of the Two Wives.',slot:'offhand',tags:'cloth flag',traits:{sail:2,speech:2},value:22},
    cousinsCoat:{name:'Yellow captain’s coat',desc:'Once a pair of curtains. The hem is weighted against the wind.',slot:'body',tags:'cloth garment waterproof',traits:{sail:3,rain:3,warmth:2,guard:1},value:34},
    cousinsBell:{name:'School bell of the Aunt',desc:'Nobody will sleep through your first lecture.',slot:'tool',tags:'bell metal brass',traits:{lore:2,heart:1,voice:2},value:34},
    cousinsSilk:{name:'Len’s watch kerchief',desc:'A white square for meeting friends on passing ships.',slot:'head',tags:'silk cloth garment',traits:{sail:2,sight:1},value:12},
    cousinsHat:{name:'The late gentleman’s hat',desc:'Black silk. A little underground smell persists.',slot:'head',tags:'silk cloth garment',traits:{guile:1,speech:2},value:12},
    cousinsCloth:{name:'Em’s wedding cloth',desc:'Faded blue flowers and a ring of wine. Fits any table and most brides.',slot:'back',tags:'linen cloth garment',traits:{heart:2,warmth:2,speech:1},value:24},
    cousinsSpoon:{name:'Nock serving spoon',desc:'Sixteen little faces on the handle. Soup tastes like home.',slot:'offhand',tags:'silver metal spoon',traits:{heart:3,guile:2,luck:2},value:40}
  },
  init:()=>({...initialFamily(),...officeInit(),...motherInit(),...partyInit()}),
  scene(c){if(c.at==='cousinsHulk')return partyScene(c)??motherScene(c)??officeScene(c)??familyScene(c)},
  actions(c,add){
    if(c.at==='vine'&&c.f.launch==='ship')add('return','Take the Nocks’ boat to Rimhaven',{},()=>{c.move('cousinsHulk');c.log('Flea takes you downriver at a gallop.')})
    if(c.at!=='cousinsHulk')return
    if(!c.f.page&&c.f.launch==='ship')add('out','Take the Nocks’ boat to the Red Cantons',{},()=>{c.move('vine');c.log('You go upriver with the change of shift.')})
    if(!partyActions(c,add)&&!motherActions(c,add)&&!officeActions(c,add))familyActions(c,add)
  },
  journal(c){
    const f=c.f
    if(f.name)return 'Cousin '+f.name+' at the Mustard Aunt, Rimhaven. '+f.round+' suppers. '+Object.keys(f.career).length+'/16 futures, '+Object.keys(f.settled).length+'/4 quarrels settled.'
  },
  tests
}
