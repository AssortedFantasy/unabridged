// Mine → stoneHall. Registering enables optional surveys at outcrops across
// the atlas, on crag3 (the Schoolroom) and winterSill (the Still Forest).
// Stable goods use the prefix stone + stock name in stone/ground.mjs
// or stone/workshop.mjs. Prefer tags for recipes. Raw ores have short assay
// tags (cu, fe, sn, au, …), refined metals have metal + copper/iron/tin/…
// Public deeds: stone:map, :atlas, :whole, :types, :cases, :museum,
// :builder, :works, :deed, :trust, :trial, :patrons, :guild, :gallery,
// :beam, :inspector, :scales, :reader for the assay beam.
// :settle / :pension / :district and :record (the missing shift).
// Bell House: :bell (first drill), :eleven, :stair, :watch, :cages, :sheets.
// See stone/bell.mjs for the Cutaway’s district rubbings.
import {items,ground} from './stone/ground.mjs'
import {opening,fieldScene,shown,wash,washText} from './stone/pit.mjs'
import {shop,shopText,wornBonuses} from './stone/workshop.mjs'
import {studio,atelier,patrons} from './stone/studio.mjs'
import {archive,archiveText,hall,petition,court} from './stone/register.mjs'
import {assay,balanceText,beamBonus} from './stone/beam.mjs'
import {tests} from './stone/tests.mjs'
import {bell,bellText,freshBell} from './stone/bell.mjs'

const places={
  stoneBell:{name:'The Bell House',links:['stoneHall'],desc:'The rescue school runs above the old baths. On a table the size of a bed a pair of model winding engines are letting a little cage down a shaft.'},
  stoneHall:{name:'The Stone Register',links:['mine'],desc:'A low room under the weighbridge of Copper Delve. With every cart that passes, a shower of grit falls lightly on the great map. A woman with a brush sweeps whole mountains into her hand.'},
  stoneArchive:{name:'The Sample Room',links:['stoneHall'],desc:'A merchant has rented the space under the showcases. While you look at the stones he looks at your boots, which are nearly always worth something when you come out of a mine.'},
  stoneShop:{name:'Nine Shops Yard',links:['stoneHall'],desc:'Every door has a hammer tied to the latch. Paid out of the common fund, the masters here take on anyone who can lay hands on the stock.'},
  stoneStudio:{name:'The Composing Frame',links:['stoneHall'],desc:'Tall windows, white walls, a floor of blocks set on end to catch falling tools. There is a reproduction of every kind of daylight in a rack of coloured glass over the door.'},
  stoneWash:{name:'The Sorting Floor',links:['stoneHall'],desc:'Broad boards on springs stand in ranks under the old culvert. The two boys on the gate take turns letting the water through.'},
}
const local={
  stoneBell:[bell,bellText],
  stoneHall:[hall,petition],stoneShop:[shop,shopText],stoneStudio:[studio,atelier],stoneArchive:[archive,archiveText],
  stoneWash:[(c,add)=>{assay(c,add);if(!c.f.bmode)wash(c,add)},c=>c.f.bmode?balanceText(c):washText(c)],
}
function sign(c,add){
  if(c.f.office)return
  add('join','Take a surveyor’s field book',{group:'Stone Register',hours:0,hint:'Open local surveys at the Delve and across the country. Put it away at the Register.'},()=>{
    c.f.office=true;c.f.ever=true
    c.log('Nett shows you the four letters on the wooden rule. “A to D, left to right. Put one hole in each and they’ll pay you at once. If you want more than a handful, speak to the owners.”\n\nVisit a survey site to take cores. Read the section for all four beds. Look up sources, mount samples and sell stock in the Sample Room off the Stone Register.')
  })
}
export default {
  id:'stone',title:'The Stone Register',
  guide:{at:'mine',text:'Take a field book at Copper Delve to follow seams across the country. Work the ground, sign an artist’s commission or give evidence for the widows.'},
  places,items,
  init:()=>({
    bell:freshBell(),
    beam:['','',''],levers:[1,1],chair:0,bmode:'',jobs:[],test:-1,ask:'',posted:{},received:[],orderAt:'',
    office:false,ever:false,here:'',gpage:'',plots:{},finds:[],sections:[],works:[],notes:[],trusts:[],repairs:0,batches:0,lots:[],pan:0,
    worked:0,match:false,foundBook:false,pension:0,evidence:[],file:false,verdict:'',recorded:false,writ:false,lead:false,
    room:'',recipe:'',pick:-1,picks:{},fire:null,jigs:{},made:[],expert:[],proven:[],p:0,
    mounted:[],sales:{},index:'atlas',district:'',article:'',ap:0,
    gallery:[],clients:[],patron:'',art:null,wall:-1,briefs:false,part:'',daily:{},
  }),
  bonuses(c){
    const combined=wornBonuses(c)||{}
    const extra=beamBonus(c)
    if(extra)for(const [k,n] of Object.entries(extra))combined[k]=(combined[k]||0)+n
    return combined
  },
  actions(c,add){
    const f=c.f
    if(c.at==='mine'||c.at==='stoneHall')sign(c,add)
    if(c.at==='stoneHall'&&f.office)add('close','Put away the field book',{group:'Stone Register',hours:0,hint:'Hide surveys and the inquiry. Take it back here or at Copper Delve.'},()=>{
      f.office=false;f.here='';c.log('Nett finds your place with a piece of red ribbon. The book will be here when you need it.')
    })
    if(local[c.at])local[c.at][0](c,add)
    else if(f.office){opening(c,add);court(c,add)}
    if(f.clients.length)patrons(c,add)
  },
  scene(c){
    if(local[c.at])return local[c.at][1](c)
    if(shown(c))return fieldScene(c)
  },
  after(c,a,s){
    if(c.at===s.at)return
    const f=c.f
    if(f.here)f.here=''
    if(f.p)f.p=0
  },
  journal(c){
    const f=c.f
    if(f.bell.run)return 'The Bell House at the Stone Register holds your place in the rescue drill.'
    if(!f.office)return
    if(f.file&&!f.recorded){
      if(f.verdict)return 'The settlement is signed. Bring ink to the Stone Register at Copper Delve to record the families’ stories.'
      if(f.writ)return 'Call the steward at the Last Court, or gather more witnesses and file more sections at the Register.'
      return 'For Nett, complete sections and copy notes at Copper Delve, Saint Orra’s Keep, Orr Ferry and the Last Court. File evidence at the Stone Register.'
    }
    if(f.lots.length)return f.lots.length+' sealed trays. Sort at any outcrop or at the Sorting Floor in Copper Delve.'
    if(!f.sections.length)return 'At Copper Delve or another outcrop, survey all four faces for a fee. Look up materials in the Sample Room at the Stone Register.'
  },
  tests,
}
