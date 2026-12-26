// Post of the Banks. Entry at ink; private letterHall. "Bells" are an island
// route score. Actual hours govern only the committed dispatch and mainland round.
// Permanent hooks letter:years (letterGlass), whole, web (letterBook), mesh,
// clock (letterDial), theo, answer, fund (letterSeal), bench, counters, gold.
// School shift changes routing until switched. Messenger reads posts for
// mainland relays; its five deliveries count as practical short-round training.
// Visit the islands by Sunday coach. replySummer, sundayAlbum (letterSun),
// sundayTrip, sundays, driver and everySunday (letterFold). Optional seaside
// surf ribbons, honeymooners and album work without hard dependencies.
import {sundayState,sundayThings,sunScene,sunTabs,sundayRide} from './letter/sunday.mjs'
import {current,schoolText,school} from './letter/school.mjs'
// Hands owns the prose. Tides owns island years, lines the graph, sort the
// dispatch and tick, pairs the trades, box the file, counters the mainland.
import {lines,controls,rounds,years} from './letter/lines.mjs'
import {glance,sortScene,sortControls,arrive} from './letter/sort.mjs'
import {boxActions,boxScene} from './letter/box.mjs'
import {tidePage,scene as tides} from './letter/tides.mjs'
import {pairsPage,tradePage} from './letter/pairs.mjs'
import {local,windowPage,windowText} from './letter/counters.mjs'
import {tests} from './letter/checks.mjs'

const init=()=>({
  ...sundayState(),
  live:false,page:'desk',cash:10,run:0,total:0,grade:lines.map((_,i)=>Number(i<12)),crew:[],ban:[],harbor:[],safe:[false,false,false],lane:0,runners:2,
  due:0,flight:[],bags:[],first:'',public:true,priority:[],hold:[],bill:'',sheet:0,last:'',trial:-1,passed:[],
  era:0,answers:years.map(()=>Array(6).fill(0)),home:years.map(()=>false),outcomes:[],closed:false,volume:0,who:0,
  pairs:[],pickPair:0,given:Array(6).fill(-1),fullRun:-1,forwards:{},
  found:0,file:0,sent:-1,estate:'',orlaEnd:false,
  posts:[],calls:[],round:-1,paper:0,shift:'regular',training:['regular']
})
const status=f=>f.closed?'All six volumes closed.':('Island year '+years[f.era]+' · '+rounds(f)+'/6 answered.')
function scene(c) {
  if(c.at==='letterSunday')return sunScene(c)
  if(c.at!=='letterHall')return
  const f=c.f
  if(f.due)return 'The bag is out. '+(f.due-c.hour)+' hours until the return. Orla will take delivery if you are away.'
  if(f.page==='sunday'||f.page==='pictures')return sunScene(c)
  if(f.page==='desk')return status(f)+' '+f.bags.length+' in the tray · '+f.total+' delivered.\n\n'+glance(f)
  if(f.page==='counter')return windowText(c)
  if(f.page==='school')return schoolText(f)
  return tides(f)||boxScene(f)||sortScene(f)
}

function actions(c,add) {
  const f=c.f
  if(c.at==='ink') {
    if(!f.live)add('lease','Open the old post office',{hours:1,hint:'A free lease, six letters from the islands and Orla’s case of school papers.'},()=>{
      f.live=true
      c.move('letterHall')
      c.mark('office','Opened the old post on the Lettered Coast')
      c.log('The key goes round twice in the lock and once in the empty air. Orla puts a shoulder against the door. A long drift of sand moves back with it.\n\n“My mother collected for the island school,” she says. “Seven years ago the roads came back and there were the Banks again. The old letters all at once in a hill under the door. Now we can answer them.”\n\nShe hands you a glass full of sand. “Six tides in that. The year I was thirteen to the year I turned fifty-one. At the other end a life can go by while you’re thinking what to write. You turn it when you’re ready.”\n\nTen stamps, two runners. Try answering Sal, Leva and Han. They live on three different roads.')
    })
    else add('enter','Step into the post office',{hours:0,hint:status(f)},()=>{
      f.page='desk';c.move('letterHall')
      c.log('Orla has left the back door open for the cat.')
    })
    return
  }
  if(!f.live)return
  if(c.at==='letterSunday')return sundayRide(c,add)
  if(c.at!=='letterHall'){local(c,add);return}
  const show=(page,text)=>{f.page=page;c.log(text)}
  const out=()=>add('out','Return to the Lettered Coast',{group:'Travel',hours:0},()=>{
    f.page='desk';c.move('ink');c.log('Outside the sand lies white against the black of the pier.')
  })
  if(f.due) {
    add('wait','Wait for the carriers',{scheduled:true,hours:f.due-c.hour,hint:'You can also leave and do something else.'},()=>{
      c.log('Orla turns the spare chair round toward the sea.')
    })
    add('manifest','Inspect the travelling bags',{hours:0},()=>c.log(f.flight.map(x=>x.title+(x.trip?' · on the road':' · waiting')).join('\n')))
    out()
    return
  }
  const tab=(id,label,hint,text,group='Office')=>{
    if(f.page!==id)add(id,label,{group,hours:0,hint},()=>show(id,text))
  }
  if(f.page==='desk') {
    if(!f.closed)tab('tide','Answer the island letters',status(f),'The ink is fresh. Orla has opened six packets in the order they came.')
    tab('case','Open Orla’s case',f.found<6?f.found+' of 6 packets understood.':'The school file.','The clasps open to either side like two small hands.')
    tab('web','Address book and exchanges',f.pairs.length+' of 15 pairs introduced.','The backs of old envelopes, sorted by house.')
    tab('shelf','Read the archive',f.closed?'The six lives and the old letters.':'Revisit letters and earlier tides.','The shelves behind you smell faintly of the people who last used them.')
    tab('primer','How the post works','Letters, clocks and a first dispatch.','Orla looks over your shoulder.')
    tab('school','Teach the post staff',current(f)+'. Train runners and change working rules.','Orla takes down six letters of instruction.')
    if(f.last)add('last','Last dispatch',{group:'Office',hours:0},()=>c.log(f.last))
  } else {
    tab('desk','Back to the office desk','','You lay the current book to one side.','Desk')
  }
  sunTabs(c,add,show)
  tidePage(c,add,show)
  boxActions(c,add,show)
  pairsPage(c,add,show)
  tradePage(c,add,show)
  school(c,add)
  windowPage(c,add)
  controls(c,add,show)
  sortControls(c,add,show)
  if(f.page!=='sort')tab('sort','Sorting tray',f.bags.length+' private bags. Preview and dispatch.','All the weights are in place.','Dispatch')
  if(['desk','roads','lane','sort','charter','counter','bill'].includes(f.page)){
    if(f.page!=='lane')tab('roads','Roads and runners',f.cash+' stamps · '+f.crew.length+'/'+f.runners+' runners posted.','Three long roads and the crossings between.','Dispatch')
    tab('counter','Counter and mainland post',f.posts.length+'/8 counters. Buy or earn stamps.','Orla brings out the thin green book.','Dispatch')
    tab('charter','Island commissions',f.passed.length+'/8 completed.','The public contracts are pinned up in order of difficulty.','Dispatch')
  }
  out()
}

export default {
  id:'letter',title:'Post of the Banks',
  guide:{at:'ink',text:'Open the old post office. Lay out island routes, write to six households over thirty-nine years and trace the schoolboy who stopped answering.'},
  places:{letterHall:{name:'The pier post office',links:[],desc:'Bag hooks on a long wall, each with a number burned into the wood above it. Behind the pigeonholes a chink of moving green water.'},
    letterSunday:{name:'The Sunday post',links:[],desc:'A coach on the crease of an open card. No bags, no passengers but you and Orla.'}},
  items:{
    ...sundayThings,
    letterSeal:{name:'Harbour school seal',tags:'brass metal seal',slot:'tool',traits:{scribe:1,speech:1},value:18,desc:'Draw two free ink once a day at Twelve Towers. Wear it for an extra reading point at the mainland post.'},
    letterGlass:{name:'Empty tide glass',tags:'glass time',slot:'charm',traits:{focus:2,sight:1},value:20,desc:'Thirty-nine years of sand have run through it. The six lives can be read in the post office archive.'},
    letterBook:{name:'Six-hand route book',tags:'paper book map',slot:'tool',traits:{heart:1,mail:2},value:22,desc:'Collect six friends’ gifts for six stamps at an open mainland counter, once per dispatch. Equip for two more hand post spaces.'},
    letterDial:{name:'Carrier’s dial',tags:'clock bronze metal',slot:'offhand',traits:{speed:1,signal:1},value:26,desc:'The cart between a mainland counter and the Desk travels free and instantly. Equip for free mainland express.'}
  },
  init,actions,scene,tick:arrive,tests,
  journal(c){
    const f=c.f
    if(!f.live)return
    return 'Post office · Lettered Coast. '+(f.due?'Return in '+(f.due-c.hour)+' hours. ':status(f)+' '+(f.bags.length?f.bags.length+' private bags waiting. ':'')+(f.closed?'':rounds(f)<2?'Deliver two replies to turn the glass. ':'Turn the glass at the letters when ready. '))+
      (f.round>=0?'Mainland round · '+f.calls.length+'/8 marks in '+(c.hour-f.round)+'h. ':'')+
      (f.orlaEnd?'':f.found<=f.era?'Orla has a packet for you.':f.found===6?'Return to Orla’s case.':'')
  }
}
