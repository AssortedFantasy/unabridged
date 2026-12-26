// Public ranchYard off pass. ranch/base.mjs defines shared animal products,
// partner traits and gear. Milestones ranch:yard, :first, :line, :trained,
// :homes, :carrier (four loads), :road (eight), :champion, :valley,
// :naturalist, :circuit. Only explicitly booked nights advance a herd.
// ranchChalk: :drove (ranchDrove and access to ranchTable), :doors,
// :dog, :white. Table: :winter, :fires, :deepwinter. derby:lane opens
// a shortcut. See drove.mjs for the leaders and old valley settlements.
import {schoolInit,all,drive,boardScene} from './ranch/drove.mjs'
import {winterInit,winter,winterScene} from './ranch/winter.mjs'
import {items,active,chosen,partner,go,page,rank,fields} from './ranch/base.mjs'
import {fieldsMenu,fieldScene,fieldActions,makeFields,tick} from './ranch/graze.mjs'
import {brief,roster,rooms,own,animal,animalScene} from './ranch/stock.mjs'
import {weather} from './weather/climate.mjs'
import tests from './ranch/tests.mjs'
import {works,shopScene,workshop} from './ranch/works.mjs'
import {agents,tradeScene,waybill} from './ranch/roads.mjs'
import {signs,signsScene} from './ranch/wild.mjs'
import {ring,ringScene,letters} from './ranch/ring.mjs'
import {keeper} from './ranch/person.mjs'
import {dairyScene,collectStores,rounds,roster as markRoster} from './ranch/round.mjs'

function init(){
  return {white:schoolInit(),...winterInit(),started:false,tab:'',serial:0,use:0,pick:0,herd:[],lines:[],fields:makeFields(),land:0,homes:0,
    bias:0,watch:0,manger:2,muck:0,report:'',loft:false,byre:false,reserve:true,
    salePage:0,traded:{},work:{},lots:{},prices:{},cheese:0,tan:0,
    drawn:{},lent:-7,pickups:{},kept:{},prizes:[],round:null,parlour:{},only:null,circuits:0,tallied:0,cover:null}
}
function scene(c){
  if(c.at==='ranchChalk')return boardScene(c)
  if(c.at==='ranchTable')return winterScene(c)
  if(c.at!=='ranchYard')return c.f.started?(tradeScene(c)||signsScene(c)):undefined
  const f=c.f,a=chosen(f),w=weather(c,'pass')
  if(!f.started)return '“We used to lend a family a good animal till she’d had her first young. Now there’s so few of us here, keep her. I’ll give you a corner to work in.” Marn, the yard keeper, holds out a bit of sheep chalk. Put your mark on one animal for free.'
  const top=w.season+' · '+w.kind+' · '+w.temp+'° · '+rooms(f)+' Manger '+f.manger+' · watch '+(f.watch?f.watch+' nights':'off')+'.'
  const detail={
    '':a?brief(a)+'. Book nights under Pastures for feed, growth and new produce.':rooms(f),
    herd:f.herd.map(brief).join('\n')||'The stalls are empty. Buy an animal at the yard sale.',
    stock:'The yard also keeps a book of places further afield. Read the stud book for other breeds.'
  }[f.tab]||(['animal','move','sell','stud','school'].includes(f.tab)?animalScene(c):['field','fields'].includes(f.tab)?fieldScene(c):'')
  return [top,detail,tradeScene(c),works.includes(f.tab)?shopScene(c):'',signsScene(c),f.tab==='ring'?ringScene(c):'',
    ['rounds','roster'].includes(f.tab)?dairyScene(c):''].filter(Boolean).join('\n\n')
}
function actions(c,add){
  const f=c.f
  if(c.at==='ranchChalk'){
    drive(c,add)
    // Each delivery from the derby White Flight permanently improves one
    // field. ranch:roof makes Soot available as a guest on Oyster Street.
    if(f.started&&!f.white.drive&&c.state.bag.derbyPacket){
      for(const [i,p] of f.fields.entries())if(!p.sky)add('sky'+i,'Plant sky barley · '+fields[i],{group:'Roof seed',cost:{derbyPacket:1},hint:'Permanent. Add two grass capacity and one growth nightly, even in frost.'},()=>{
        p.sky=true
        c.log('Each grain rests on a little pin of white down. You can hear a clicking as they settle in their rows.')
        if(c.mark('roof','Grew a field of sky barley'))c.log('Marn dispatches a smoky little pigeon to the union loft on Oyster Street. “Tell them to borrow Soot all they like.”')
      })
      add('grindseed','Grind the roof seed for the manger',{group:'Roof seed',cost:{derbyPacket:1},hint:'Twelve feed instead of planting.'},()=>{
        f.manger+=12;c.log('Warm and smelling of fresh bread. The smallest ewe puts her chin in it.')
      })
    }
    if(all(f.white,0))add('table','Go to the winter table',{hours:0,group:'Chalk valley'},()=>{
      c.move('ranchTable');c.log('A board scrubbed nearly transparent and laid over the backs of two kitchen chairs. Marn is waiting at the head.')
    })
    if(c.done('derby:lane')&&c.state.flags.derby)add('schoollane','Go under the beds to Oyster Street',{hours:2,group:'Chalk valley'},()=>{
      c.move('derbyStair');c.log('A white shell cracks under your boot. A hundred little bare feet go pattering away above you.')
    })
    return
  }
  if(c.at==='ranchTable'){
    winter(c,add)
    add('uptable','Return to the dog school',{hours:0,group:'Chalk valley'},()=>{c.move('ranchChalk');c.log('Somebody gives a low whistle.')})
    return
  }
  if(c.at!=='ranchYard'){
    if(f.tab==='signs'||f.tab==='trail'){
      signs(c,add)
      add('back','Leave the field edges',{hours:0},()=>{f.trail=null;go(c,'','You fold the map and shake out your coat.')})
      return
    }
    return agents(c,add,true)
  }
  if(!f.started)return own(c,add,true)
  if(!f.tab){
    page(c,add,'herd','Stock book','Gather products, care, training, breeding and sale.')
    page(c,add,'rounds','Working round','Gather many collections together. Mark a list or arrange relief.')
    collectStores(c,add)
    page(c,add,'fields','Pastures','Watch nights, mowing, drainage, feed and manure.')
    page(c,add,'stock','Yard sale','Animals, stud register and extra stalls.')
    page(c,add,'workshop','Workshop and dairy','Process farm goods, raise fish or fit out a team.')
    page(c,add,'signs','Book of tracks','Wildlife around fifteen settlements. Look under Stock agents away from home.')
    if(f.round||chosen(f))page(c,add,'ring',f.round?'Return to judging':'Stock shows','Enter the selected animal in one of four trials.')
    letters(c,add)
    keeper(c,add)
    agents(c,add)
    add('work','Work the feed mill',{hours:f.clutch||rank(c,'craft','might')>=5?1:3,hint:'Earn four coin, '+(f.clutch?'two press cakes':'one press cake')+' and '+(2+f.homes)+' oats.'},()=>{
      c.give('coin',4);c.give('ranchCake',f.clutch?2:1);c.give('ranchOats',2+f.homes);c.xp('craft')
      c.log('The miller cups a little of the crushed seed in his palm. “Warmer than your hand,” he says. “That’s when you want to let the boards up.” He weighs you out a ration to take away.')
    })
    return
  }
  if(f.tab==='fields')fieldsMenu(c,add)
  else if(f.tab==='field')fieldActions(c,add)
  else if(f.tab==='stock')own(c,add)
  else if(f.tab==='herd')roster(c,add)
  else if(f.tab==='rounds')rounds(c,add)
  else if(f.tab==='roster')markRoster(c,add)
  else if(works.includes(f.tab))workshop(c,add)
  else if(f.tab==='signs')signs(c,add)
  else if(f.tab==='ring')ring(c,add)
  else if(['agents','sales','hauls'].includes(f.tab))agents(c,add)
  else if(['animal','move','sell','stud','school'].includes(f.tab))animal(c,add)
  add('back','Back to the yard',{hours:0,group:'Cross Sticks'},()=>go(c,'','The chalk board hangs from a twisted piece of wire.'))
}
export default {
  id:'ranch',title:'Cross Sticks Stock Farm',items,init,tests,tick,actions,scene,
  places:{
    ranchChalk:{name:'White Drove dog school',links:['ranchYard'],desc:'On a board cut from a broken gate Marn has drawn a map of the valley in chalk. A little red dog is sitting in the corner with her head on one side.'},
    ranchTable:{name:'The winter table',links:[],desc:'A kitchen open on three sides. A woodcut above the range shows a woman trying to milk an empty bowl into a cow.'},
    ranchYard:{name:'Cross Sticks Stock Farm',links:['pass'],desc:'Three little fields and a wood on the lip of a chalk valley. The narrow track between the hedges has been laid a foot deep in oyster shells to keep the cattle out of the mud.'}},
  guide:{at:'pass',text:'Mark a free ewe or a strawberry roan at Cross Sticks, graze the ridge and breed a herd of your own.'},
  bonuses(c){if(c.wears('ranchTally'))return partner(active(c.f))},
  after(c,a,old){
    if(c.f.started&&old.at!==c.at){c.f.tab='';c.f.trail=null;c.f.ward=-1}
  },
  journal(c){
    const f=c.f
    if(f.winter||f.white.drive)return 'Cross Sticks Stock Farm · White Drove dog school · '+(f.winter?'week '+(f.winter.round+1)+' at the winter table.':'finish driving the herd.')
    if(f.started)return [waybill(c),f.watch?'Cross Sticks · '+f.watch+' booked nights. '+f.manger+' reserve feeds.':'',Object.keys(f.parlour).length&&!f.watch?'Collect the night hand’s baskets at Cross Sticks.':''].filter(Boolean).join(' ')||undefined
  }
}
