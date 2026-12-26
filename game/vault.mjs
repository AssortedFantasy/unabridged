// Copper Delve -> vault:enter. Smallbeer only advances with vault:watch.
// Milestones hearth (8), rescue, piece0..7, golden, factor, wall, tow/free,
// timber, road/sail, names/pilots (D5 after landing), union.
// Items vaultArt0..7, vaultScale, vaultTicket.
// Surface office after founding. vault:line, seven, schools, freight, works,
// league/company/empire, seat. Patterns, imports and gear in vault/patterns.mjs.
// vaultSeal from seven apprenticeships. Only the watch advances company time.
import { initial,mountain,page,buy,route,addAll,list,plus,workers,beds,records,span,pos,tide,height } from './vault/rules.mjs'
import { weather,mapText,survey } from './vault/quarry.mjs'
import { produce,orders,works,loads } from './vault/work.mjs'
import { person,households,relations,restKin,display,artifacts,items } from './vault/kin.mjs'
import { threat,army,fight,caravan,docks,trade } from './vault/border.mjs'
import { wreck,table,sailing,ship,passage } from './vault/keel.mjs'
import { articles,make,products } from './vault/patterns.mjs'
import { duties,reports,climate,utility,extraLoads,sky,duty } from './vault/plant.mjs'
import { lineWatch,charterBonus } from './vault/politics.mjs'
import { lineActions,roadText,foundOffice,enterOffice } from './vault/line.mjs'
import { tests } from './vault/replays.mjs'
import { dogItems,openKennel,underActions,underText } from './vault/kennel.mjs'
import { dogWatch } from './vault/dogwork.mjs'
import { crossings } from './vault/littleroads.mjs'

function init() {
  return {
    kennel:null,line:null,duty:'',wind:0,made:[],pattern:'',category:'',sheet:0,
    stock:{...initial,drawings:0},page:'desk',rooms:[],focus:7,watch:0,
    people:[],tech:{},ties:{},pacts:{},feast:false,grief:0,letters:0,member:0,
    survey:false,falls:0,focusJob:'supper',annals:[],news:[],history:0,
    visitor:null,credit:0,contract:null,orders:[],market:2,arrivals:0,bags:0,donkey:0,
    invader:null,next:8,wins:0,losses:0,waves:0,truce:'',chain:0,stand:-1,
    fixed:[],used:{},course:null,harbour:'',friend:false,post:0,run:0,shipment:null,charter:''
  }
}
function begin(c) {
  const f=c.f
  c.move('smallbeer');f.page='desk'
  if(f.rooms.length) {
    c.log('The iron gate has a little gate set into it, at the very bottom. You have to knock twice for someone to help you through.')
    return
  }
  f.wind=sky(c).wind;f.rooms=mountain(c);f.people=[0,1,2,3].map(person)
  c.log('Four dwarves are arguing over the model of a small grey hill. A little door in the model opens and four tiny dwarves come out and begin arguing over a still smaller hill.\n\n“We’re the people of Smallbeer,” says the one with a tin dog in his pocket. “The village was up above the mine. Then the roads changed and we came home to this. Same smell. Same well. Solid stone right down to the roots.”')
  c.log('Bela Coal hands you a pick. “Everything we put into the model happens to the hill. You call the watches. We’ll do the work.” The gate, family rooms, kitchen and a mushroom bed are ready. The rest is up to you.')
  records(f,'Houses Coal and Pale claim the gate.')
  if(c.done('deep:atlas')){f.survey=true;c.log('Your chart of the drowned railway shows the seams as well as the stations. All seven levels mapped.')}
  if(c.done('deep:refuge')){plus(f.stock,'meals',12);c.log('Bread from the folk of the refuge. Twelve meals.')}
  c.mark('found','Took the keys of Smallbeer')
}
function watch(c) {
  const f=c.f,news=[...dogWatch(f),...climate(c),...weather(c,display(f,1))]
  f.watch++
  if(f.donkey){f.donkey--;plus(f.stock,'wood',3);news.push('Three wood from the candle donkey.')}
  news.push(...produce(c),...utility(c),...restKin(c),...crossings(c),...fight(c),...caravan(c),...ship(c),...lineWatch(c))
  f.news=news
  if(f.watch===1)c.log('On the first watch everyone comes to eat in their best clothes. Even the dog has a collar cut out of the red part of a playing card.')
  c.log('Watch '+f.watch+'. '+(news.join(' ')||'Quiet all the way down.'))
  if(f.rooms.filter(r=>r.cut).length===35&&Object.keys(route(f.rooms)).length===35&&c.mark('city','Kept all thirty-five rooms of Smallbeer open')) {
    c.give('gem',3);c.log('A little brass pin for each open room. Nothing left of the model now but the spaces between them. Three jewels for your trouble.')
  }
}
const priorities={supper:'food',raise:'construction',sale:'trade',war:'arms'}
function stores(c,add) {
  page(add,c.f,'intake','Other materials','Break down individual items from other trades.','Relief',{sheet:0})
  const f=c.f
  add('relief','Gather six emergency meals',{group:'Relief',hours:3,hint:'Roadside greens and beggar’s bread. Available below six meals.',disabled:f.stock.meals>=6?'Larder has six meals':''},()=>{
    plus(f.stock,'meals',6);c.log('A few people offer more than they can afford. You leave a green ribbon on their gateposts for the carters to remember on happier days.')
  })
  add('spoil','Cut three blocks at the tip',{group:'Relief',hours:2},()=>{
    plus(f.stock,'blocks',3);c.log('Slate off the spoil heap. It comes away in slabs like pages stuck together.')
  })
  for(const [id,goods] of Object.entries({
    bread:{meals:4},fish:{meals:5},herb:{salve:2},wood:{wood:3},ore:{ore:3},cloth:{silk:2},
    iron:{iron:2},gem:{jewels:2},oil:{pitch:2},salt:{glass:2},rope:{gears:1},knife:{arms:1},
    ink:{drawings:1},deepShell:{glass:4,silk:2},deepPearl:{jewels:3}
  }))if(Object.hasOwn(c.state.bag,id))add('bring'+id,'Deliver '+c.item(id).name,
    {hours:0,group:['bread','fish','herb','wood','ore','cloth','iron'].includes(id)?'Imports':'Imports · specialist',cost:{[id]:1},hint:'Add '+list(goods)+'.'},()=>{
      addAll(f.stock,goods);c.log('A receipt in two languages for '+list(goods)+'.')
    })
  for(const [id,bill] of Object.entries({
    iron:{iron:3},cloth:{silk:3},bread:{meals:6},gem:{jewels:3},oil:{pitch:3},rope:{gears:2},coin:{wares:2}
  })) {
    const n=id==='coin'?(c.has('vaultScale')?8:5):1
    buy(c,add,'take'+id,'Draw '+n+' '+c.item(id).name,'Exports',bill,'For your pack.',()=>{
      c.give(id,n);c.log('The keeper writes off the stock against your share.')
    })
  }
}
const starter=[
  'The model is a working plan. Sound the watch to run six hours of production, supper and events. Other actions take ordinary time but the dwarves wait for the horn, even while you travel.',
  'Cross section → level → room. Dig from an open neighbour in four directions. Initial spoils reach C1 immediately. Work a Cutting face for more. A wide junction or a deep room may crack. A post costs one block. After one warning watch the roof falls.',
  'Springs add one water per watch, three every sixth watch. It drops down shafts and spreads sideways at three. Depth three blocks traffic. Cap the spring, bail, or put a Screw pump next door. A weir holds two for a wheel. Lay rails in every room from a wheel to a machine to share power.',
  'Each workplace needs one healthy dwarf. Relief hands fill vacancies. Assign specialists in Workshops. Materials come out of the gate stock before carts deliver anything. Each item costs one load, plus one per four steps. A Goods yard ships neighbouring rooms for free. Clear a pile yourself in its room.',
  'One meal per person per watch. The kitchen needs two caps. Protect the garden. Add a second kitchen and a carter for a large household. Stores has emergency help. If someone walks out, hear them in Households.',
  'Give friends adjacent jobs or shared bedrooms. Reserve a bed for extra comfort. A roof next to a forge, shop or pit is noisy. Try a grove or carved swallows. Reach seven spirits after at least five watches to inspire a masterpiece.',
  'An attack comes on watch eight. Guards train each watch. A Fighting step or a room carved with scales gives cover against guns. Attackers advance one step per watch towards C1. Trap, seal, flood or fight. You may also pay them off.'
]
const subdivisions=['floor','room','build','home','industry','works','fit','orders','plant']
function desk(c) {
  const f=c.f,d=route(f.rooms),n=workers(f).length
  const danger=f.rooms.flatMap((r,i)=>span(f,i)?[pos(i)+(r.strain?'!':'')]:[])
  const status=[
    'Watch '+f.watch+' · '+n+'/'+f.people.length+' present · '+beds(f,d)+' beds · '+f.stock.meals+' meals · '+f.stock.caps+' caps',
    tide(f)?'high water next':'',
    danger.length?'weak roofs '+danger.join(', ')+' (! falls next)':'',
    f.invader?'attack at '+pos(f.invader.at)+' · '+f.invader.n+' strong':'',
    f.contract?'order due '+f.contract.due:''
  ].filter(Boolean).join(' · ')
  let text
  switch(f.page) {
    case 'kennel':case 'dogservice':return underText(f)
    case 'catalog':case 'patterns':case 'choice':case 'intake':text=products(c);break
    case 'duty':text=reports(c)+' '+(f.duty?duty[f.duty][2]:'Take a duty for a personal contribution each watch.');break
    case 'desk': text=[
      reports(c),
      f.watch?'':'Try Cross section → Level 1 → A1 for timber. A kitchen and a garden are already running. Sound the watch when ready.',
      f.watch>=1&&f.watch<3?'Dig down from C2 for a direct route to level seven. Try a Cutting face for extra stone. Set a carter in Households as the loads mount up.':'',
      f.watch===6||f.watch===7?'An armed band is coming on watch eight. Muster guards in Defence.':'',
      f.rooms.some(r=>r.type==='k'&&r.cut)&&!f.harbour?'Investigate the timber rooms at the ship’s table.':'',
      f.news.join(' ')
    ].filter(Boolean).join('\n\n');break
    case 'production':text=(loads(f,d)+extraLoads(c))+' cart loads · priority '+priorities[f.focusJob]+'. Products ship after work. Choose a workplace to assign a specialist or change orders.';break
    case 'kin':text='Choose a dwarf for work, housing, or a private word. Relief hands cover vacant benches. A watch costs one meal per person.';break
    case 'person':text=relations(f);break
    case 'stores':text='Import from your pack and draw a share for the road. All building and production use the stock at C1.';break
    case 'tech':text='Workers at a Design house or imported ink earn drawings. Plans apply throughout Smallbeer.';break
    case 'war':text=threat(c)+'\n\n'+workers(f).filter(p=>p.job==='guard'&&!p.hurt).length+' fit guards · '+f.stock.arms+' arms · '+f.wins+' held · '+f.losses+' breaches'+(f.truce?' · chain settled':'');break
    case 'port':text=docks(f);break
    case 'keel':text=table(f);break
    case 'book':text=starter[f.history];break
    case 'past':text=f.annals.slice(f.history,f.history+5).join('\n\n');break
    default:text=mapText(f)
  }
  const stock=['desk','kin','book','past','map','floor'].includes(f.page)?'':'Gate · '+(list(f.stock)||'empty')+'.'
  return [status,stock,text].filter(Boolean).join('\n\n')
}
function controls(c,add) {
  const f=c.f,p=f.page
  if(p!=='desk')page(add,f,'desk','Common table','','Smallbeer')
  if(subdivisions.includes(p))page(add,f,'map','Cross section','','Smallbeer')
  if(p==='person')page(add,f,'kin','Households')
  if(p==='tech'||p==='orders')page(add,f,'production','Workshops')
  if(['desk','room','production','war','kin','port','stores'].includes(p))
    add('watch','Sound watch '+(f.watch+1),{hours:6,group:'Smallbeer',hint:f.invader?'Advance combat, work and supper.':'Work, eat and advance events. Only the horn runs the settlement.'},()=>watch(c))
  if(p!=='war'&&f.invader)page(add,f,'war','Meet the attack')
  if(p==='desk') {
    page(add,f,'map','Cross section',height(f)+' rooms cut. Dig, build and equip.','Management')
    page(add,f,'production','Workshops','Production, freight priority and inventions.','Management')
    page(add,f,'kin','Households','Assignments, grievances, art and immigration.','Management')
    page(add,f,'stores','Stores','Stock, imports, exports and relief.','Management')
    page(add,f,'port','Trade',f.visitor?'Visitors at the gate.':'Next arrival · watch '+f.market+'.','Management')
    if(!f.invader)page(add,f,'war','Defence','Muster or treat with the enemy. Attack · watch '+f.next+'.','Management')
    if(c.done('vault:timber'))page(add,f,'keel','The Fallow',f.harbour?'Freight office and charter.':'Ship’s table. '+f.fixed.length+'/6 timbers restored.','Management')
    foundOffice(c,add)
    openKennel(c,add)
    page(add,f,'catalog','Pattern room','Craft equipment and standard parts from your pack.','Surface office')
    page(add,f,'duty','Personal duty','Skills and equipment affect the entire watch.','Surface office')
    page(add,f,'book','Read the handbook','Running Smallbeer.','Records',{history:0})
    page(add,f,'past','Town chronicle','Last thirty notices.','Records',{history:0})
  } else if(['kennel','dogservice','littleroads'].includes(p))underActions(c,add)
  else if(['map',...subdivisions].includes(p))survey(c,add,wreck,orders)
  else if(['catalog','patterns','choice','intake'].includes(p))make(c,add)
  else if(p==='duty')duties(c,add)
  else if(p==='production'||p==='tech')works(c,add)
  else if(p==='kin'||p==='person')households(c,add)
  else if(p==='stores')stores(c,add)
  else if(p==='war')army(c,add)
  else if(p==='port')trade(c,add)
  else if(p==='keel')sailing(c,add)
  else if(p==='book') {
    for(const [i,title] of ['The watch','Digging','Water and power','Labour and carts','Food','Morale','Defence'].entries())
      add('read'+i,title,{hours:0,group:'Handbook'},()=>{f.history=i})
  } else if(p==='past') {
    for(let i=0;i<f.annals.length;i+=5)add('news'+i,'Notices '+(i+1)+'–'+Math.min(i+5,f.annals.length),
      {group:'Chronicle',hours:0},()=>{f.history=i})
  }
  add('leave','Return to Copper Delve',{group:'Travel',hours:1,hint:'The settlement waits for your horn.'},()=>{c.move('mine');c.log('The sun catches you squarely in the eyes at the little iron door.')})
}
export default {
  id:'vault',title:'Smallbeer',
  guide:{at:'mine',text:'Help four dwarves dig their village back out of a mountain. Design a fortress and run it one watch at a time.'},
  places:{vaultline:{name:'Offices of the upper road',desc:'At the bottom of the company map is a rule in three measures. It stops at a child’s thumbprint.',links:[]},smallbeer:{name:'Smallbeer',desc:'A model of a grey hill on the common table. You can feel the rumble of carts through the wood.',links:[]}},
  items:{...items,...articles,...dogItems,
    vaultSeal:{name:'Journeyman’s seal',desc:'Your place in seven schools of work. The only blank is in the middle.',tags:'tool silver art',slot:'charm',traits:{craft:2,heart:1},value:48},
    vaultTicket:{tags:'ticket paper',name:'Through ticket',desc:'Travel between Copper Delve, the Lantern Sea and Shingle Bay.'},
    vaultScale:{slot:'tool',traits:{guile:1,speech:1},tags:'silver tool',value:24,name:'Silver steelyard',desc:'A maker’s mark from four trading houses. Draw eight coin instead of five for two wares at Smallbeer.'}
  },
  init,
  bonuses:charterBonus,
  defeat(c,at){if(at==='vaultline'&&c.f.line)c.f.line.van=null},
  scene(c){if(c.at==='smallbeer')return desk(c);if(c.at==='vaultline')return roadText(c)},
  journal(c) {
    const f=c.f
    if(f.rooms.length)return 'Copper Delve · watch '+f.watch+'. '+(f.invader?'Under attack at '+pos(f.invader.at)+'. ':f.charter?'Two villages under one charter. ':f.harbour?'Dispatch freight at the ship’s table. ':c.done('vault:timber')?f.fixed.length+'/6 timbers restored. ':'Dig beneath the common table. ')+'Time here waits for your horn.'
  },
  actions(c,add) {
    if(c.at==='mine')add('enter',c.f.rooms.length?'Return to Smallbeer':'Knock at the little iron door',{group:'Smallbeer',hint:'Run a dwarven settlement under Copper Delve.'},()=>begin(c))
    if(c.at==='smallbeer')controls(c,add)
    else if(c.at==='vaultline')lineActions(c,add)
    else if(c.f.line)enterOffice(c,add)
    if(c.f.rooms.length){artifacts(c,add);passage(c,add)}
  },
  tests
}
