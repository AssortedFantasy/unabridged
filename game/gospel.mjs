// Rimhaven → gospelHouse. Saved passengers mark pin, ib, cat, let, hare.
// Door is an independent find. The supper marks guest, last, body or pair
// and grants Cup, Knife, Skin or Bell respectively. Fishery stays playable.
import {rooms,startSigns} from './gospel/signs.mjs'
import {shore,onShore,shoreActions} from './gospel/shore.mjs'
import {afloat,insideActions,launch} from './gospel/gullet.mjs'
import {endingName,supper,tableActions,knock} from './gospel/supper.mjs'
import {tests} from './gospel/tests.mjs'
import {booth,boothNote,boothScene,visit,confessions} from './gospel/booth.mjs'

export default {
  id:'gospel',title:'The Gospel According to the Hungry',
  guide:{at:'rim',text:'At the Chapel of Small Portions, a barefoot woman needs a boat and someone with a clean tongue.'},
  places:{...shore,
    gospelBooth:booth,
    gospelGullet:{name:'The Seven Swallows',links:[],desc:'Every stroke adds the current to your movement. Land at 0 before your strength runs out. A lost boat costs no health. Only rowing moves the tide.'},
    gospelWinter:{name:'The First Winter',links:[],desc:'They have laid the table for six. It is dark outside. Inside the green mug there is a little more dark.'}
  },
  items:{
    gospelNews:{name:'The next day’s paper',tags:'paper book',slot:'offhand',traits:{sight:2,luck:2},desc:'Very little news of importance. The last page has a picture of the market as it will be in some years’ time.'},
    gospelLatch:{name:'The guest bed key',slot:'charm',tags:'key brass',traits:{heart:1,warmth:2},desc:'Small and warm from being passed from hand to hand. A bed for a stranger on the Kitchen Steps.'},
    gospelBolt:{name:'Bolt of the confessional',slot:'offhand',tags:'iron metal',traits:{guard:2,stealth:1},desc:'There is a little square of silence at either end. Both slide quite smoothly.'},
    gospelTide:{name:'A little of the tide',slot:'charm',tags:'sacred shell',traits:{sail:2,spirit:2},desc:'A salt and shifting blue. Even the greatest weight can be lifted on the tide.'},
    gospelCup:{name:'The green mug',tags:'ceramic vessel',slot:'offhand',traits:{heart:2,warmth:2},desc:'A gift from a future in which there was enough to eat. There are two pale circles in the glaze where the handle used to be.'},
    gospelKnife:{name:'The last fish knife',tags:'metal tool knife',slot:'tool',traits:{craft:2,focus:2},desc:'The sharp edge stops just before the bone. Even if there is no bone.'},
    gospelSkin:{name:'A mile of skin',tags:'garment waterproof',slot:'body',traits:{vigor:10,rain:3},desc:'The last suit you will ever need. Across one shoulder somebody has written a very small price per pound.'},
    gospelBell:{name:'The bell for two',tags:'metal bell',slot:'charm',traits:{spirit:3,speed:2},desc:'Shaken alone, it makes no sound at all. The clapper moves against the bronze at the approach of company.'}
  },
  init:()=>({start:false,sign:startSigns(),hand:'',words:{},made:[],opened:[],gate:'',boat:'',saved:[],trip:null}),
  scene(c){
    if(rooms[c.at])return onShore(c)
    if(c.at==='gospelGullet')return afloat(c)
    if(c.at==='gospelWinter')return supper(c)
    if(c.at==='gospelBooth')return boothScene(c)
  },
  actions(c,add){
    if(rooms[c.at]){
      shoreActions(c,add)
      if(!c.f.start)return
      if(c.at==='gospelHouse')knock(c,add)
      if(c.at==='gospelLip')launch(c,add)
      visit(c,add)
    }
    if(c.at==='gospelGullet')insideActions(c,add)
    if(c.at==='gospelWinter')tableActions(c,add)
    if(c.at==='gospelBooth')confessions(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.start)return
    if(f.trip)return 'Return to 0 with your passengers. From the beach you can resume a voyage.'
    if(f.end)return endingName(f.end)+' · '+f.saved.length+'/5 brought ashore. '+(boothNote(f.booth)||(f.saved.length===5&&!f.bet?'Bet would like a passage of her own from the Broad Lip.':'The beach at Rimhaven stays open.'))
    if(!f.boat)return 'Borrow Teeth from the seine on the Broad Lip and take them to the butcher’s block on the Kitchen Steps. Or try a pudding boat.'
    if(!f.gate)return 'Open a passage at the Broad Lip. Give the seine Teeth and the altar cloth Breath, or ask more gently.'
    if(!f.saved.includes('hare')||!f.door)return 'The Seven Swallows · '+(f.saved.includes('hare')?'Hare safe.':'Bring back Hare at 6.')+' '+(f.door?'You have the key.':'A door stands at 7.')+' Take separate voyages if needed.'
    return 'Take Hare and the key to the Chapel of Small Portions. Answer a question from the first winter.'
  },
  needs:['shrine'],tests
}
