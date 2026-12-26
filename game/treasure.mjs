// Cloth Market → trHouse. Cache items trA0a through trH7d (treasure/catalogue.mjs).
// Milestones treasure:first, :gift, :open, :links, :network, :house, :endow,
// :nine, :bench, :all. File letters A–H have :fileA, :suitA and :fullA, etc.
import { items,cases,local,chains,progress,discovered } from './treasure/catalogue.mjs'
import { home,floor,market,office,cells,shortLead } from './treasure/common.mjs'
import { fieldScene,fieldActions } from './treasure/field.mjs'
import { missions,mission,prizes } from './treasure/suits.mjs'
import { floorScene,floorActions } from './treasure/floor.mjs'
import { tourScene,tourActions,benefits } from './treasure/visitors.mjs'
import { positions,foyerActions,foyerScene,caseActions,caseScene,saleActions,saleScene } from './treasure/house.mjs'
import { tests } from './treasure/tests.mjs'
import { street,square,gifts,dayScene,dayActions } from './treasure/day.mjs'
// treasure:buttons unlocks a second player on the auction ship at Furniture
// Beach. :voyage0 grants another pocket, :voyage1 an extra house roll.
// :guild/:school are permanent night articles, :under enables remote casting.
// :lining teaches treasureLining to borrow a displayed model's gear traits.
import { clock,nightGoods } from './treasure/nightbook.mjs'
import { nightDoor,nightRoom } from './treasure/watch.mjs'
import { lining,borrowed } from './treasure/lining.mjs'

const inside={
  [clock]:nightRoom,
  [home]:[foyerActions,foyerScene],[floor]:[floorActions,floorScene],[office]:[caseActions,caseScene],
  [market]:[saleActions,saleScene],trVisit:[tourActions,tourScene],[street]:[dayActions,dayScene]
}
function actions(c,add){
  if(c.at===home&&c.f.joined)nightDoor(c,add)
  if(inside[c.at])return inside[c.at][0](c,add)
  if(!c.f.joined)return
  fieldActions(c,add)
  missions(c,add)
}
function scene(c){
  if(inside[c.at])return inside[c.at][1](c)
  if(c.f.joined&&local[c.at])return fieldScene(c)
}
function journal(c) {
  const f=c.f
  if(!f.joined)return
  const lead=f.lead&&!discovered(f,f.lead)?shortLead(c,f.lead):''
  const text=[]
  if(f.watch)text.push('Resume the night watch at the entrance.')
  const active=f.active&&!f.work[f.active]?.end?f.active:Object.keys(f.work).find(k=>!f.work[k].end)
  if(active)text.push(mission(c,active))
  const final=chains.find(t=>f.work[t.id]?.end&&!f.work[t.id].bonus&&progress(f,t.id)===8)
  if(final)text.push('Read the final account for '+final.name+' in the case room.')
  if(lead)text.push(lead)
  if(!text.length){
    const ready=chains.find(t=>!f.work[t.id]&&progress(f,t.id)>=3)
    if(ready)text.push('Open a hearing for '+ready.name+'.')
    else if(!f.first)text.push('Check the old caches at Cloth Market.')
    else if(!f.welcome.length)text.push('Bring finds to the Gate and invite a delegation.')
  }
  const debts=Object.keys(f.files).filter(k=>f.files[k].debt.length)
  if(debts.length)text.push('Claims · '+debts.map(k=>cases[k].name).join(', ')+'.')
  if(text.length)return 'House of Small Things at Cloth Market. '+text.join(' ')
}
export default {
  id:'treasure',title:'House of Small Things',guide:{at:'market',text:'Go treasure hunting, handle disputed discoveries and build a museum in the old customs hall.'},
  places:{...positions,[street]:square,[clock]:{name:'The night desk',links:[],desc:'In the dark the nine galleries fit on a single slate. Something in there is looking for a coat.'}},
  items:{...items,...prizes,...gifts,...nightGoods,treasureLining:lining,trRegister:{name:'Register of the House',desc:'A teaching collection. Wear to carry the knowledge of eight households.',slot:'tool',traits:{lore:2,heart:2,speech:1},tags:'treasure paper book'}},
  init:()=>({files:{},tips:[],map:[],links:[],closed:[],work:{},welcome:[],sold:{},best:0,tickets:{},commissions:[]}),
  actions(c,add){
    if(c.at===home&&!c.f.joined) {
      foyerActions(c,(id,label,options,run)=>add(id,label,options,()=>{c.f.rooms=cells();run()}))
    }else actions(c,add)
  },
  bonuses(c){
    const b=c.f.badge?benefits(c.f,c.f.badge):undefined, imitation=borrowed(c)
    if(!imitation)return b
    const both={...b}
    for(const [k,n] of Object.entries(imitation))both[k]=(both[k]||0)+n
    return both
  },
  after(c,a,old) {
    if(!c.f.joined||c.at===old.at)return
    if(old.at===street&&c.f.openDay)c.f.openDay=null
    if(c.f.on){c.f.site='';c.f.inspect='';c.f.on=''}
    if(c.at===home){c.f.menu='';c.f.pick=''}
  },
  scene,journal,tests
}
