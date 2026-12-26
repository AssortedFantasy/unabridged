// Start green → wrBench. Public local services in wright/local.mjs.
// wright:first, witness, district, county, dispatch, install{water,lift,
// forge,signal,garden,shelter,road,study}, family and hand. Customer
// milestones in orders.mjs, accident/settlement in mill.mjs. The private
// parts box contains paid shapes, not duplicates of shared bag items.
// wrSteel, wrGlass, wrWheel, wrVellum, wrEcho, wrFelt are raw materials.
// Machines worn under gear.mjs add variable bonuses only while equipped.
import {benchInit,benchPages,benchScene,benchActions,standard,active,open} from './wright/bench.mjs'
import {siteInit,worksPages,siteScene,siteActions,benefits,speedy,account,list} from './wright/sites.mjs'
import {gearItems,gearInit,gearPages,gearScene,gearActions,gearTraits} from './wright/gear.mjs'
import {orderInit,requestPages,orderScene,orderActions,pinned,clients,served,heard} from './wright/orders.mjs'
import {millInit,millScene,millActions} from './wright/mill.mjs'
import {prove,title,details,badge} from './wright/model.mjs'
import {basket,numbers,fitted} from './wright/stock.mjs'
import {weather} from './weather/climate.mjs'
import tests from './wright/replays.mjs'

const places={
  wrBench:{name:'The Open Bench',links:['green'],desc:'Under the long roof of the old wool market there is one bench all the way down the middle. Its top is black with work. Near the end a woman in a leather cap is making square holes in a piece of elm. In the shade beneath it three children play at dice.'},
  wrWheel:{name:'Behind the Bench · Tail Wheel',links:['wrBench'],desc:'The path comes out on a plank walk round the side of the mill. A long run of windows white with lint. The stone here is so worn underfoot that even on a dry day you need a hand on the rail.'}
}
const items={
  ...gearItems,
  wrSteel:{name:'Strip spring steel',desc:'A thin, tough strip delivered in a loose coil. Hard enough for a cam.',tags:'material metal steel spring',value:9},
  wrWheel:{name:'Iron-tyred wheel',desc:'An elm wheel with a heavy iron band. The hub is bored true.',tags:'material wood iron metal wheel',value:11},
  wrFelt:{name:'Quilted packing',desc:'A small square of wool felt quilted through and through. Muffles a hard blow.',tags:'material wool felt cloth textile',value:4},
  wrGlass:{name:'Night glass',desc:'A turned disc with a point of light visible under the surface.',tags:'material glass crystal clear',value:9},
  wrVellum:{name:'Drawing skin',desc:'Thin enough to lay across a line and copy it on either side.',tags:'material paper vellum',value:4},
  wrEcho:{name:'Echo cast',desc:'A bottle of old light. Dress a part with it at the Open Bench to repeat a lost stroke.',tags:'material resin light',value:12},
  wrLens:{name:'Witness lens',desc:'Four marks for four different proofs. One glass to read them by.',tags:'tool glass',slot:'offhand',traits:{sight:2,lore:1},value:22},
  wrBook:{name:'Book of ten hands',desc:'An account of ten little improvements and the places they led to.',tags:'paper book',slot:'offhand',traits:{heart:2,craft:1},value:32},
  wrHand:{name:'Treadle daisy',desc:'A boy marked where to set his foot. Wear the carving close to your own hand.',tags:'wood',slot:'charm',traits:{guard:1,craft:1,focus:2},value:20},
  wrLatch:{name:'Three-house catch',desc:'Turn a hand here, close a case there. Three favours bound in one metal trick.',tags:'tool metal',slot:'hand',traits:{focus:3,craft:1},value:24},
  wrChain:{name:'Chain of eight trades',desc:'Worked a different way at every join. More supple than it looks.',tags:'tool metal',slot:'back',traits:{haul:3,might:2},value:26},
  wrCoupon:{name:'Sawyer’s chit',desc:'Present at the Open Bench for a tray of stock.',tags:'paper',value:5}
}
const modules=[[benchPages,benchScene,benchActions],[gearPages,gearScene,gearActions],[worksPages,siteScene,siteActions],[requestPages,orderScene,orderActions],[['mill'],millScene,millActions]]
const panel=f=>modules.find(([pages])=>pages.includes(f.page))
const desktop=c=>c.at==='wrBench'||c.at==='wrWheel'
const shown=c=>desktop(c)||c.f.openAt===c.at
function clerk(c,add){
  const f=c.f
  add('join','Take a joint in the bench',{hours:0,hint:'Free. Includes plans, three wood and a travelling kit you can open anywhere.'},()=>{
    f.joined=true;f.rig=standard(c,0);f.rove=true;c.give('wood',3)
    c.log('“Pay your share of the light by sitting near the window,” says the woman. “People call me Sawney. You can call me that, too.”\n\nShe pegs a drawing to the bench. “Iva wants her sister’s dinner lifted up one storey. Quietly. Last time they tried it, five heads came out of five windows.”\n\nShe lays three sticks of wood on the drawing. “Put those together, take it out on the green and look for Iva in your order book. Or make up something of your own.”')
    c.log('You can open the travelling kit anywhere. Stow it at the bench if you want to hide the action. Returning here always opens it.')
  })
}
function desk(c,add){
  const f=c.f,r=active(f)
  function a(id,label,hint,group='Open Bench'){add(id,label,{hours:0,group,hint},()=>open(c,id,'You open the '+label.toLowerCase()+'.'))}
  a('board','Drawing board','Change parts, test a motion or assemble the current plan.')
  a('patterns','Pattern book','Ten complete machines to alter or build.')
  a('requests','Order book · '+served(f)+'/10 fitted','Pin a customer’s letter to check the readings as you draw.')
  a('rack','Travelling rack · '+f.pack.length+'/4','Change machines, adjust the stroke, copy or dismantle.')
  a('gear','Personal gear','Fit a machine to wear, check its bonuses or put it back on the rack.')
  a('site','Local installations · '+list(f,c.at).length,'Commission a machine, use local services and manage all your works.')
  a('method','Sawyer’s notes','Read the wheel, trace a slipping drive or quiet a noisy machine.','Shop notes')
  a('bin','Cut parts box','Recover stock or use a shaped part.','Shop notes')
  if(r){
    a('install','Installation sheet','Leave '+title(r)+' working here. You can recover it on a later visit.','In hand')
    a('field','Hand test','Put '+title(r)+' to immediate use.','In hand')
  }
  if(c.at==='wrWheel')a('mill','Tail wheel file','Find out what happened in the clacking room.','Tail wheel')
  if(c.at==='wrBench'){
    add('fold',f.rove?'Stow travelling kit':'Take travelling kit',{hours:0,group:'Shop notes',hint:'Hide or restore the Open Bench action outside. Existing installations keep working.'},()=>{
      f.rove=!f.rove;c.log(f.rove?'You fasten the straps for travelling.':'The chest slides into the shadow under the bench.')
    })
    add('supply','Exchange a sawyer’s chit',{group:'Offcuts',hours:0,cost:{wrCoupon:1},hint:'Three wood, one iron and one cloth.'},()=>{
      c.give('wood',3);c.give('iron');c.give('cloth');c.log('A little iron and a deal of wood. The cloth was a sleeve until last Thursday.')
    })
    for(const n of f.swept?[1,4]:[1])add(n===1?'sweep':'shift',n===1?'Sort offcuts with Sawney':'Sort a full shift of offcuts',
      {group:'Offcuts',hours:2*n,hint:2*n+' wood and '+n+' oil.'},()=>{
        c.give('wood',2*n);c.give('oil',n);c.xp('craft',n)
        c.log(!f.swept?'Sawney knows most of the old chairs in town by the shape of their backs. When a familiar curve comes out of the heap she lays it gently to one side.':
          n===1?'Two good lengths under the splinters. Sawney puts the oil in a stone bottle for you.':
          'By the last bell you have a stack of eight good lengths and four measures of oil. Sawney has put together one whole kitchen chair. She sits down in it.')
        f.swept=true
      })
  }
}
const fieldNames={
  water:['Pump out a ditch','A little water on the roots and the bigger herbs come up whole.',{herb:2}],
  lift:['Lift a corner of the bank','You block up the bank and get two straight props out from underneath it.',{wood:2}],
  forge:['Set a fresh edge','Several households put their knives in a bucket together and somebody pays you out of it.',{coin:3}],
  signal:['Rouse the carters','A teamster turns out rubbing his eyes, pays you and runs after his mules.',{coin:3}],
  garden:['Sift a sack of tailings','The last good grain comes running out. A miller exchanges it for a pair of loaves.',{bread:2}],
  shelter:['Stop and mend your clothes','You piece the lining back together. It is good to be dry again.',null],
  road:['Wheel a load to the next turning','A small cargo in a heavy wooden box. The porter takes it the rest of the way.',{coin:3}],
  study:['Copy a field sheet','A trader gives you what remains in the bottle after looking over the new chart.',{ink:1}]
}
function field(c,add){
  const f=c.f,r=active(f),m=prove(r),[name,story,pay]=fieldNames[m.kind],w=weather(c)
  const easy=m.drive==='sail'&&w.wind>=3||m.drive==='stream'&&w.wet||m.drive==='sun'&&c.time>=6&&c.time<18&&!w.wet||m.drive==='pulse'&&(w.fog||c.time<4)
  add('pull',name,{hours:easy||m.grade===3?1:2,hint:(pay?basket(c,pay):'+8 health')+(easy?' · favourable conditions.':''),disabled:!m.grade?'Needs service score 10.':''},()=>{
    if(pay)for(const [id,n] of Object.entries(pay))c.give(id,n)
    else c.heal(8)
    c.log(story)
  })
  add('read','Inspect all parts',{hours:0},()=>c.log(r.parts.filter(Boolean).map(p=>p.mat.name+' · '+numbers(fitted(p))).join('\n')))
  add('trace','Copy to drawing board',{hours:0},()=>{f.undo=f.rig;f.rig=structuredClone(r);open(c,'board','You trace around the moving parts.')})
}
export default {
  id:'wright',title:'The Open Bench',needs:['stone'],guide:{at:'green',text:'Make a machine from your own materials. Try the motion, wear the result or build working installations out on the road.'},
  places,items,
  init:()=>({...benchInit(),...siteInit(),...gearInit(),...orderInit(),...millInit(),joined:false,rove:false,openAt:''}),
  scene(c){
    const f=c.f
    if(!f.joined||!shown(c))return
    const section=panel(f)
    if(section){
      const txt=section[1](c)
      const loose=['cut','finish','supply','measure','rank'].includes(f.page)
      return txt+(f.pin>=0&&(loose||f.page==='board'||f.page==='plate')?pinned(c,loose?{...f.rig,parts:f.rig.parts.map((p,i)=>i===f.part&&f.pick?f.pick:p)}:f.rig):'')
    }
    if(f.page==='field')return title(active(f))+' · '+details(prove(active(f)))
    const r=active(f),job=clients.find(j=>j.at===c.at&&!f.done[j.id]?.pair)
    return 'On paper: '+title(f.rig)+'. In hand: '+(r?title(r)+' · '+badge(prove(r)):'none')+'. '+(job?'Order book here: '+job.name+'. ':'')+(!f.built?'Choose Assemble on the drawing board. The Wharf tackle in the pattern book fits Iva’s order as drawn.':'')
  },
  actions(c,add){
    const f=c.f
    if(!f.joined){if(desktop(c))clerk(c,add);return}
    if(!shown(c)){
      if(f.rove)add('open','Open travelling kit',{group:'Open Bench',hours:0,hint:'Drawing board, orders, machines and local installations.'},()=>{
        f.openAt=c.at;open(c,'desk','The two halves of the lid fold flat to make a working surface.')
      })
      return
    }
    if(!desktop(c))add('shut','Close travelling kit',{group:'Open Bench',hours:0},()=>{f.openAt='';open(c,'desk','The lid snaps shut.')})
    if(f.page!=='desk')add('desk','Back to the workbench',{group:'Open Bench',hours:0},()=>open(c,'desk','You lay your tools down.'))
    const section=panel(f)
    if(section)section[2](c,add)
    else if(f.page==='field')field(c,add)
    else desk(c,add)
  },
  bonuses(c){
    if(!c.f.joined)return
    const out=gearTraits(c)
    benefits(c,out)
    return out
  },
  modify:speedy,
  after(c,a,prev){
    if(!c.f.joined)return
    account(c,a,prev)
    if(c.at!==prev.at){c.f.page='desk';c.f.openAt='';c.f.index=0}
  },
  defeat(c){c.f.page='desk';c.f.openAt=''},
  journal(c){
    const f=c.f
    if(!f.joined)return
    const waiting=clients.filter(j=>f.done[j.id]&&!f.replies[j.id]&&c.hour>=f.done[j.id].due)
    return served(f)+' fittings, '+heard(f)+' settled, '+Object.keys(f.workmates).length+' paired.'+(waiting.length?' Call again at '+waiting.map(j=>c.place(j.at).name).join(', ')+'.':'')+(f.pin>=0?' Pinned: '+clients[f.pin].name+'.':'')+(!f.lastVisit&&served(f)>=2?' Visit the tail wheel behind the bench on Brackenford Green.':'')
  },
  tests
}
