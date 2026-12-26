// frost → doublesClub. doubles:school grants doublesBoots (speed 2).
// :flags, :bank, :echo are the local cups. :crown wins doublesChain.
// :sedge, :tal, :jory unlock permanent pair techniques (f.path).
import {clubActions,clubText} from './doubles/club.mjs'
import {invitations,visitsAt,visitText,lead} from './doubles/partners.mjs'
import {tests} from './doubles/tests.mjs'

export default {
  id:'doubles',title:'Cutwater Ice Club',
  guide:{at:'frost',text:'At Cutwater Ice Club, take a partner down a frozen millrace and skate for the Chain of Falls.'},
  places:{
    doublesClub:{name:'Cutwater Ice Club',links:['frost'],desc:'Behind the old sawmill a long strip of black ice runs between two stands. A large lady sits on the lid of the boot bin, sewing bells to a pair of trousers.'}
  },
  items:{
    doublesBoots:{name:'Cutwater boots',slot:'feet',traits:{speed:2},tags:'leather metal',desc:'Two sizes and three buckles. With the blades folded up they are excellent for a long stride.'},
    doublesChain:{name:'Boat link',slot:'charm',traits:{heart:1,focus:2},tags:'gold metal',desc:'One fourth of the Chain of Falls. A little boat with four souls aboard.'}
  },
  init:()=>({key:'',run:null,last:null,path:{},visits:{},invited:{},won:{},best:{},result:''}),
  scene(c){
    if(c.at==='doublesClub')return clubText(c)
    if(c.at==='high'||c.at==='red'||c.at==='frost')return visitText(c)
  },
  actions(c,add){
    if(c.at==='doublesClub'){
      clubActions(c,add)
      if(!c.f.run)invitations(c,add)
    }else if(c.at==='high'||c.at==='red'||c.at==='frost')visitsAt(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.key)return
    return [f.run?'Run paused at Cutwater on leaving.':!f.won.school?'Sunday school at Cutwater, off the Pale Reach.':!f.won.crown?'Win two cups at Cutwater, then enter the Chain of Falls.':'',lead(f)].filter(Boolean).join(' ')||undefined
  },
  tests
}
