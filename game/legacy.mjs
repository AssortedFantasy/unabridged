// Yearwood → legacyHouse. Only answer/advance and the will age this basin.
// legacy:heir gives legacyKey. :lake opens reclamation, :century gives legacySpoon.
// :dry saved six before drowning, :settled found six endings, :common gives legacyDeed.
// Travelling wards supply core products back at orchard. kin:reading extends dive reach.
import {clock,cargo,nav,page,role,talent,map,mapText,ward,wardText,turn,end} from './legacy/basin.mjs'
import {openLife,status,childText,children,will,heirText,history,keyText,archive,careers} from './legacy/family.mjs'
import {question,decisions} from './legacy/lives.mjs'
import {deck,deckText,abroad} from './legacy/deck.mjs'
import {tests} from './legacy/replay.mjs'
import {letters,relatives} from './legacy/letters.mjs'
import {depthScene,depthActions,openText,openActions} from './legacy/depths.mjs'
import {elderText,elderActions,elderNav,wakeText,wake,goodbye} from './legacy/elders.mjs'
import {assembly,finalActions} from './legacy/last.mjs'

const house='legacyHouse'
const items={
  legacyDial:{name:'Silver year dial',desc:'One hand for each life lived behind the dam.',slot:'tool',traits:{focus:3,sight:2},tags:'tool metal silver'},
  legacyApple:{name:'White apple of the Yearwood',desc:'One whole year in the palm of your hand. It will never ripen.',slot:'charm',traits:{luck:3,wild:2},tags:'fruit seed charm'},
  legacyBird:{name:'Little copper bird',desc:'A second key recast into a bird with one wing stretched out.',tags:'metal copper art',slot:'charm',traits:{speed:2,spirit:1}},
  legacyCup:{name:'Cup from the first house',desc:'You can feel the shape of a name under your thumb.',tags:'silver metal luxury',slot:'offhand',traits:{heart:1,lore:2}},
  legacyKey:{name:'Travelling key',desc:'Worn smooth by a succession of keepers. Check its inlays in the family book aboard the Feet of the House.',slot:'charm',traits:{spirit:1},tags:'key brass tool'},
  legacySpoon:{name:'The last place setting',desc:'A silver spoon, warm from the washing up. On the back someone has scratched your name.',slot:'offhand',traits:{heart:2,warmth:2},tags:'silver tool'},
  legacyGraft:{name:'Double grafting knife',desc:'A blade for soft wood and a blade for old.',slot:'tool',traits:{wild:1,craft:1,focus:1},tags:'tool steel knife'},
  legacyCurtain:{name:'Understudy’s cloak',desc:'Stand still and the eye slides right off you.',slot:'back',traits:{guile:1,stealth:3},tags:'cloth silk garment'},
  legacyDeed:{name:'Roll of twelve names',desc:'Six titles to the same ground twice. The wax holds them together.',slot:'offhand',traits:{speech:3,lore:2},tags:'paper wax'}
}
const init=()=>({
  carried:[],customs:[],witnesses:[],oldTrade:'',
  t:0,head:'',trade:'',page:'home',wood:4,work:2,map:Array(6).fill('bank'),space:2,line:[],pairs:[],saved:0,delivery:Array(6).fill(0),
  kin:'',ally:'',trust:[0,0],pupils:[],incident:false,story:[],book:[],inlay:{},words:'',visits:[],hatches:[],dive:null
})
function intro(c,add){
  const f=c.f
  for(const k of careers)add('start'+k,'Begin as '+(k==='scribe'?'an ':'a ')+role[k],{input:{label:'Who takes the first watch?',initial:'Nell',limit:32},hint:talent[k]},n=>{
    f.head=n||'Nell';f.trade=k;openLife(f)
    c.log('On the opening day of the works the king sends a pudding big enough for everyone in the valley. The king takes the first slice. It is full of little black stones.\n\nYou are '+f.head+'. There is one house in the basin built on a pair of wooden feet. You know why your mother built it like that.')
  })
}
function home(c,add){
  const f=c.f
  if(f.t===20&&f.map.every(end))nav(c,add,'last',f.last?'Visit '+f.last.name:'Hold the last assembly','last','Read how the basin has changed and decide the future of the house.')
  if(f.t<20){
    if(!f.incident)decisions(c,add)
    else if(f.t%4===3)nav(c,add,'will','Make your will','will','Choose an heir to advance eight years.')
    else add('age','Live the next eight years',{hint:'Leave '+f.work+' unused projects behind. '+clock(f)},()=>{
      turn(c);goodbye(c);c.log('A hand’s breadth of new wood below the pencil marks on the door. '+status(f))
    })
  }
  nav(c,add,'map','Survey the basin','map','Lift a room, recover a family or settle a claim.')
  nav(c,add,'deck','Work on the house','deck','Get timber, make room and host neighbouring trades.')
  if(f.t<20)nav(c,add,'family','Visit the children','family','About trust and trades. One outing per turn from age eight.')
  elderNav(c,add)
  if(f.book.length)nav(c,add,'book','Read the family book','book','Settle the other child’s share. See past lives and the travelling key.')
  if(f.book.length)nav(c,add,'depths','Visit the windlass','depths','Dive into the test lake to recover a year from an old life.')
}
function detail(c){
  const f=c.f,p=f.page
  if(p==='home'){
    if(f.t===20)return f.head+' keeps the house as '+role[f.trade]+'. '+f.map.filter(end).length+' of 6 titles settled. The water has gone and there is no limit on projects.'
    return status(f)+'\n\n'+(!f.incident?question(f):f.t%4===3?'This is your last summer in charge. Make your will when ready.':'Spend projects on the basin, the house or the children. Unused projects lapse.')
  }
  if(p==='deck')return deckText(c)
  if(p==='map')return mapText(c)
  if(p==='will')return heirText(f)
  if(p==='family')return childText(f)+(f.t%4===0?' Outings start at age eight.':f.lesson?' You have taken an outing this turn.':'')
  if(p==='book')return keyText(f)
  if(p==='last')return assembly(c)
  if(p==='elder')return elderText(f)
  if(p==='wake')return wakeText(f)
  if(p==='depths')return depthScene(c)
  if(p.startsWith('o'))return openText(f,+p[1])
  if(p.startsWith('r'))return history(f,+p[1])+'\n\n'+relatives(c,+p[1])
  return wardText(f,+p[1])
}
export default {
  id:'legacy',title:'The Feet of the House',
  guide:{at:'orchard',text:'Carry a valley through a flood in a floating house. Decide which child will take your place.'},
  places:{legacyHouse:{name:'The Feet of the House',links:['orchard'],desc:'A kitchen built on two enormous wooden runners. Beyond the windows, six white marks on a mountainside.'}},
  items,init,tests,needs:['village'],
  bonuses:c=>c.wears('legacyKey')?c.f.inlay:{},
  scene(c){
    if(c.at!==house)return
    const f=c.f
    if(!f.head)return 'In Malkin Basin the king is building a dam. Water will climb the six marks in less than ninety years. The people of Eelwick want to know if you can take them aboard.\n\nLive five lives here. Only advancing the years or choosing an heir ages the basin. Every eight years you get two projects and a decision at home. You can leave at any time.'
    return (f.t<20?clock(f)+'\n':'')+cargo(f)+'\n\n'+detail(c)
  },
  actions(c,add){
    const f=c.f,p=f.page
    if(c.at==='orchard'&&f.t>=12)return abroad(c,add)
    if(c.at!==house)return
    if(!f.head)return intro(c,add)
    if(p==='home')return home(c,add)
    if(f.dive)return depthActions(c,add)
    nav(c,add,'home','Back to the kitchen','home')
    if(p==='map')map(c,add)
    else if(p==='deck')deck(c,add)
    else if(p==='family')children(c,add)
    else if(p==='will')will(c,add)
    else if(p==='book')archive(c,add)
    else if(p==='last')finalActions(c,add)
    else if(p==='elder')elderActions(c,add)
    else if(p==='wake')wake(c,add)
    else if(p==='depths')depthActions(c,add)
    else if(p.startsWith('o'))openActions(c,add,+p[1])
    else if(p.startsWith('r')){
      nav(c,add,'index','Back to the family book','book')
      letters(c,add,+p[1])
    }
    else ward(c,add,+p[1])
  },
  journal(c){
    const f=c.f
    if(!f.head)return
    return f.t<20?'The Feet of the House, Yearwood. '+f.head+'. '+clock(f):'Malkin Basin · '+f.map.filter(end).length+'/6 titles settled. '+keyText(f)
  }
}
