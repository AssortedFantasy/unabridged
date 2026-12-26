// crownHall off orchard. crown:years, :succession, :winter (Hunt over),
// :laws (crownSeal), :horns (crownHorn), :works (crownShip).
// :war (three embassies), :sortie (turned a garrison against the dragon),
// :dawn (crownFang victory), :little or :ransom,
// :union (new heir), :morning (peace), :vows (all promises fulfilled).
// Fief clocks advance exclusively on crown:pass. No passive time pressure.
// Add playable local material to lands or a private module beside it.
import {seat,places,idName,powers,ruler,summary,sub,tab,quiet,grant} from './crown/common.mjs'
import {founders,family,familyScene,vault} from './crown/house.mjs'
import {calendar,planScene,districts,warning} from './crown/years.mjs'
import {provincePlaces,fiefScene,local,treasuryActions} from './crown/lands.mjs'
import {tree,treestate,towerRewards,treeActions,treeScene,passage} from './crown/tree.mjs'
import {constitution,statute,canvass,regent} from './crown/law.mjs'
import {warInit,warItems,warDoor,embassy,embassyText} from './crown/war.mjs'
import {jointTitle} from './crown/second.mjs'
import {tests} from './crown/replays.mjs'

const begin=()=>({
  ...treestate(),burials:[],kin:founders(),next:7,king:2,heir:0,reigns:1,turn:0,orders:2,stock:[3,2,2,1],page:'',selected:0,plan:[],tactic:'ride',
  fiefs:Array.from({length:4},()=>({years:0,taken:false,rebel:0,wall:0,work:0,law:''})),
  watch:false,retired:false,imported:false,wins:0,horns:0
})
function sovereign(f){
  if(f.ghost)return idName(f,f.king)+' · regent '+regent(f).name+' · '+powers[regent(f).gift]
  const p=ruler(f)
  return p?p.name+', '+p.age+' · '+powers[p.gift]+jointTitle(f):'The Commons hold the empty chair.'
}
function council(c,add){
  const f=c.f
  if(f.page==='time')return calendar(c,add)
  if(f.page==='house')return family(c,add)
  if(f.page==='vault')return vault(c,add)
  if(f.page==='trade')return treasuryActions(c,add)
  if(f.page==='wars')return embassy(c,add)
  warDoor(c,add)
  passage(c,add)
  statute(c,add)
  tab(c,add,'time','Divide twelve years','Choose two spans, then preview the result. Advances the council and restores orders.')
  tab(c,add,'house','Call the royal family','Meet the household, move kin, foster children or name the heir.')
  tab(c,add,'trade','Open the treasury','Trade stores, import supplies or connect the beacons.')
  sub(add,'rules','Ask how to rule','Read the law of the Yearwood.',()=>{
    c.log('Each council you can spend two orders and must give out twelve years. Travel, talk and visits abroad never advance the calendar. Build in the fiefs, or use the high table to move people and goods. Extra orders lapse.\n\nEach six years a free fief pays tribute before its people age. Each distinct adult gift adds one of the corresponding store. Children can learn a second gift. Each store holds 40. At seventy a life ends. The eldest adult succeeds unless you name another.\n\nThe Hunt strikes after both spans. Four sources of guard stand without cost — adults in residence, walls, charters and royal powers. The treasury pays knights and grain for the rest if you can win. Pick standing orders in the preview. Reclaim a captured fief in person.')
  })
}
export default {
  id:'crown',needs:['bar'],title:'A Crown in the Yearwood',
  guide:{at:'orchard',text:'Enter the Hall of Boughs to divide years between four fiefs and steer a dynasty through the White Hunt.'},
  places:{
    crownHall:{name:'Hall of Boughs',links:['orchard'],desc:'The roof is a living crown of apple blossom. Four great branches go out at the windows and become roads. On the table is a tall silver cup with twelve years in it.'},
    crownTree:{name:'The Upward Country',links:[],desc:'A great white hart lies asleep at the root of the sky. Four little kingdoms bloom on its antlers.'},
    ...provincePlaces
  },
  items:{
    ...warItems,...towerRewards,
    crownSeal:{name:'Seal of the four fiefs',desc:'The marks of a farmer, a giant, a whale and a star.',tags:'silver jewel',slot:'charm',traits:{speech:2,heart:1},value:30},
    crownHorn:{name:'Horn of the White Hunt',desc:'The horn hangs light. The echo weighs as much as a horse.',slot:'offhand',tags:'bone',traits:{speed:2,guard:1},value:25},
    crownShip:{name:'Pocket starship',desc:'Let down the little sail and a breath of the high air follows you.',slot:'tool',traits:{sail:3,sight:2},tags:'tool wood',value:40}
  },
  init:()=>({war:warInit(),...constitution(),bearer:0,started:false,burials:[],...treestate()}),
  scene(c){
    if(c.at===tree)return treeScene(c)
    const f=c.f,i=places.indexOf(c.at)
    if(c.at!==seat&&i<0)return
    if(!f.started)return i<0?'“My mother is nineteen,” says Queen Iva. “I am forty-six. My eldest boy is five years older than his grandmother. We have not done well at sharing the years.” She looks at you over the rim of the cup. “Would you like to try?”':'Turn back to the Hall of Boughs to take up the silver cup.'
    if(i>=0)return fiefScene(f,i)
    const head=sovereign(f)+'\n'+summary(f)
    if(f.page==='wars')return head+'\n\n'+embassyText(f)
    if(f.page==='house')return head+'\n\n'+familyScene(f)
    if(f.page==='vault')return 'The tombs open under the chair of state. A mason is still at work on the eyes.'
    if(f.page==='trade')return head+'\nStores hold 40 each. Imports take no order.'
    return [head,warning(f),f.page==='time'?planScene(f):districts(f)].join('\n\n')
  },
  actions(c,add){
    if(c.at===tree)return treeActions(c,add)
    const f=c.f,i=places.indexOf(c.at)
    if(c.at!==seat&&i<0)return
    if(!f.started){
      if(i<0)add('cup','Take the cup of years',{hint:'Start the first of eight councils. Only a confirmed division advances local years.'},()=>{
        Object.assign(f,begin(),{started:true})
        c.log('The queen puts the silver cup into your hands. Summer is warm against your fingers.\n\n“At the eighth horn the White Hunt will come through the tree. My husband went to fetch a ladder twenty years ago. Every time a chair scrapes on the floor I look up.”\n\nShe steadies the cup. “If he does come down I would like there to be a country for him to come home to.”\n\nSpend orders on family or estates, then divide the years. You can leave whenever you like.')
        grant(c,'cup','Accepted the cup of years')
      })
      return
    }
    if(i>=0){canvass(c,add,i);return local(c,add,i)}
    council(c,add)
  },
  journal(c){
    const f=c.f
    if(f.started)return 'Hall of Boughs in the Yearwood · '+idName(f,f.king)+' rules. '+(f.turn<8?'Council '+(f.turn+1)+'/8. Divide twelve years at the high table.':f.war.stage===2?'Divide the years to fight for the sun.':f.war.stage===3?'Settle the three embassies.':f.wins+' fields held. '+(f.ending||'Speak to Oren about the white wicket.'))
  },
  tests
}
