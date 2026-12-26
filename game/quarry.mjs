// quarry:sold first dividend, :first :star :all :turn for dinner prizes.
// Stock stays in bins until packed as quarryBlack, quarryRed, quarryWhite,
// quarryGravel. Accepts optional Register fittings at the yard.
import {initial} from './quarry/face.mjs'
import {initialWorks,works,worksText,tick,status} from './quarry/works.mjs'
import {initialYard,yard,yardText,stockItems} from './quarry/yard.mjs'
import {tests} from './quarry/tests.mjs'
import {initialHollow,airItems,hollowText,behind,hollow} from './quarry/hollow.mjs'

const at='quarryYard'
const pages={
  face:['Saw drawing','Mark the face and work it by hand.'],
  seams:['Choose a hill','Six moving faces. Keeps the current pattern.'],
  plates:['Stencils','Store your patterns or load an apprentice’s drawing.'],
  rig:['Divide the crew','Trade sawing speed for lifting speed.'],
  queue:['Automatic line','Punch a docket to run while you travel.'],
  trains:['Stone trains','Plan three timed deliveries with a reserved cutting queue.'],
  trade:['Freight book','Deliver stone and collect pay.'],
  auto:['Standing deliveries','Choose a buyer for the automatic line and hand cuts.'],
  store:['Pack stone','Take materials into the world.'],
  shop:['Fit machinery','Build permanent improvements.'],
  race:['Dinner prizes','Work to the old club standards.'],
  crew:['Work meeting','Decide what to do with the next apprentices.']
}
const shops=['trade','auto','store','shop','race','crew','limit']
function browse(c,add){
  const f=c.f
  for(const id of Object.keys(pages)){
    if(id===f.menu||id==='crew'&&!f.loads)continue
    if(id==='trains'&&f.menu!=='queue'&&f.menu!=='race')continue
    if(['seams','plates','rig','auto'].includes(id)&&!(id==='auto'?f.menu==='trade':f.menu==='face'))continue
    const [name,hint]=pages[id]
    add('to'+id,name,{hours:0,group:shops.includes(id)?'Weigh house':'Cutting floor',hint},()=>{
      f.menu=id;c.log(name+'. '+hint)
    })
  }
}
export default {
  id:'quarry',title:'The Cutaway',needs:['stone'],
  guide:{at:'fell',text:'Put a saw across the path of a walking hill. Run a quarry and find out where the holes go.'},
  places:{
    quarryYard:{name:'The Cutaway',links:['fell'],desc:'Half a mile of heather cut down to the roots. Across it, the jaws of an enormous saw stand open. Ivy wears a red belt so you can see her in the dust.'},
    quarryHollow:{name:'The Air Parish',links:[],desc:'Two long rows of doormats on the open hillside. When the sun drops low you can see the houses by the shadows they cast.'}
  },
  items:{...stockItems,...airItems},
  init:()=>JSON.parse(JSON.stringify({...initial,...initialWorks,...initialYard,...initialHollow})),
  scene(c){
    if(c.at==='quarryHollow'&&c.f.home)return hollowText(c)
    if(c.at===at)return shops.includes(c.f.menu)?yardText(c):worksText(c)
  },
  actions(c,add){
    if(c.at==='quarryHollow')return hollow(c,add)
    if(c.at!==at)return
    if(shops.includes(c.f.menu)&&!['auto','limit'].includes(c.f.menu))yard(c,add)
    else works(c,add)
    browse(c,add)
    behind(c,add)
  },
  tick,
  journal(c){
    const f=c.f
    if(f.total||f.queue.length)return 'Cutaway · '+f.total+' faces, '+f.loads+' loads, '+f.till+' coin in the till. '+status(f)
  },
  tests
}
