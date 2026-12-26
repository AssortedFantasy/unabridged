// angChair connects to quay. The fishery is self-contained from angEye
// to angTongue. External hooks: angle:ring (survey boat), :champion,
// :folio (all 58), :alive (released all), :mill, :post, :source, :sail.
// Read-only rewards angCompass, angBell, angBook, angScale and angMoon.
// Private catch journal f.book[species]={n,len,i}; ids in angle/river.mjs.
import {bank,bait,fish,where,lane,water,report,route,local,places,needs,feeding,nextFeed,migration} from './angle/river.mjs'
import {known,stock,tackle,method,fight,fightScene,start,target} from './angle/tackle.mjs'
import {standing,league,ledger,visitors,record,meat,result} from './angle/league.mjs'

import {seat,debtScene,peopleRemember,elsewhere} from './angle/old.mjs'
import tests from './angle/tests.mjs'
import {names,hooks,people,detail} from './angle/people.mjs'
import {board,offer,stockItems,sky,soup,soupOrder} from './angle/creel.mjs'
const items={
  ...stockItems,
  angCompass:{name:'Warden’s compass',desc:'A brass wind rose with nine petals. Use the survey boat along the Orr.'},
  angBell:{name:'Penny’s ice bell',desc:'Proof of four ribbons on the Orr. The big fish hear this too. Free chum at any bank.'},
  angBook:{name:'Fishes of the Western Water',desc:'Fifty-eight plates and a portrait. Read extracts at any bank of the Orr.'},
  angScale:{name:'Mirror scale',desc:'For a river full of living fish. Doubles as any bait on the Orr.'},
  angMoon:{name:'White star of the Tongue',desc:'A tiny fixed point from the inside of a sail. At the coast it will guide you back to deep water.'}
}
function init(){
  return {tab:'',begun:false,rod:'hazel',line:'twine',reel:'finger',fly:'w',cast:'shore',
    made:['hazel','twine','finger','w'],rigs:[null,null],book:{},tags:{},empty:{},freed:{},beds:{},
    battle:null,match:null,ribbons:[],gold:[],scent:0,broth:0,lift:0,gate:'',post:0,cutPage:0,houses:{}}
}
// A technique can reach a fish outside its ordinary feeding window. Keep
// the natural rise on the chart for players planning a different outfit.
function access(f,x){
  if(f.cast==='mirror'&&['day','night'].includes(x.when))return 'the silver bowl'
  if(f.cast==='tunnel'&&['ice','hay','cider','hoar','thaw'].includes(x.when))return 'the ice screw'
  return ''
}
function stockStatus(c,x,i,tag){
  const f=c.f,h=c.hour,a=water(c,i,h)
  if(!tag&&f.empty[x.id]>h)return 'Spooked for '+(f.empty[x.id]-h)+'h'
  if(f.cast==='ford'&&c.hp<=2&&!c.wears('angWader'))return 'Heal or leave the water'
  if(f.cast==='ford'&&a.fast&&!f.stakes)return 'Need safety cable or leave the water'
  if(f.cast==='kite'&&!a.wind&&sky(c).wind<3)return 'No wind. Change technique'
  if(tag||feeding(c,x,i)||access(f,x))return ''
  const n=nextFeed(c,x,i)
  return n>0?'Wait '+n+'h for '+needs[x.when]:'Needs '+needs[x.when]
}
function found(c,x,tag=false){
  const f=c.f,i=bank(c),match=x.food.includes(f.fly)||f.cast==='bait'||c.has('angScale')
  const fly=match?f.fly:[...x.food].find(id=>known(f,id))
  const why=stockStatus(c,x,i,tag)
  return {x,tag,fly,why:why||(!fly?'Make '+[...x.food].map(k=>bait[k]).join(' or '):'')}
}
function menu(c,add,id,name,hint,group='Orr'){
  add('page'+id,name,{hours:0,hint,group},()=>{c.f.tab=id;c.log(name+'. '+hint)})
}
function fishing(c,add){
  const f=c.f,i=bank(c),seen=local(c).map(x=>found(c,x))
  const tagged=visitors(c).map(k=>found(c,fish[k],true))
  for(const {x,tag,fly,why} of [...tagged,...seen]){
    const food=[...x.food].map(k=>bait[k]).join(' or ')
    const hint=(tag?'Follow ring. ':'')+lane[x.swim]+' · '+food+' · '+needs[x.when]+'. '+(why?'':matchName(c,x,fly))+(f.book[x.id]?' Best '+f.book[x.id].len+' cm.':'')
    const label=(tag?'Ring · ':'')+x.name+' · '+x.sz+' cm '+'★'.repeat(x.diff)
    add((tag?'ring':'hook')+x.id,label,{hours:1,disabled:why,group:tag?'Ring fish':'Cast for a fish',cost:f.cast==='bait'?{oil:1}:{},hint},()=>{
      f.fly=fly
      if(f.cast==='ford'&&!c.wears('angWader'))c.hurt(2)
      start(c,x,tag)
    })
  }
  menu(c,add,'fly','Tie on a bait','Make permanent lures or choose one for this cast.')
  menu(c,add,'style','Change technique','Wade, fly a kite, fish the reflection or walk a decoy.')
  menu(c,add,'read','Read this water','Forecast, runs and local secrets.')
  if(f.scent<=c.hour||f.scentAt!==i)add('baitup',c.has('angBell')?'Ring the ice bell':'Throw crumbs',{hours:0,cost:c.has('angBell')?{}:{bread:1},hint:'+12% size for one cast here within 6h.'},()=>{
    f.scent=c.hour+6;f.scentAt=i
    c.log('A number of the smaller fish make off in haste.')
  })
}
function matchName(c,x,k){
  return (k===c.f.fly?'Cast with ':'Switch to ')+bait[k]+(c.f.cast==='ford'&&!c.wears('angWader')?' (2 health)':'')+'.'
}
function reading(c,add){
  const f=c.f,i=bank(c),m=migration(c)
  add('weather','Read the weather poles',{hours:0,hint:'Wind arrives one hour later per bank. Flood water follows at three hours per bank.'},()=>{
    c.log([0,1,2,3,4,5,6,9,12,18,24].map(n=>'+'+n+'h · '+report(c,i,c.hour+n)).join('\n'))
  })
  add('track','Find the run',{hours:0,hint:fish[m.id].name+' · '+where(m.i)},()=>{
    c.log('The run turns around on the fourth day. The mill holds the upstream shoals at the Chair until the race opens.\n\n'+Array.from({length:9},(_,j)=>{
      const h=j?Math.floor(c.hour/8)*8+j*8:c.hour
      const a=migration(c,h)
      return '+'+(h-c.hour)+'h · '+fish[a.id].name+' · '+where(a.i)+(a.blocked?' held':a.up?' ↑':' ↓')
    }).join('\n'))
  })
  add('map','Read the banks east to west',{hours:0,hint:'Entrances, workshops and old stories.'},()=>{
    c.log(route.map((id,j)=>places[id].name+' ('+where(j)+')'+(i===j?' · here':'')+'. '+[
      'Windward Steps. Water clocks and an ice screw.',
      'The stranded flock.',
      'High Drovers’ Road. The bride missing on the loop.',
      'The millers need a way past the wheel.',
      'Orr Ferry. Penny’s regattas and the letter office.',
      'Hartwood. Orchard rafts.',
      'Candle Fen. The black channel.',
      'Shingle Bay. The last post and moon ink.',
      'A sail full of stars.'
    ][j]).join('\n\n'))
  })
  for(const x of local(c)){
    const n=nextFeed(c,x),tool=n!==0&&access(f,x)
    const early=tool?'Use '+tool+' before the next natural rise.':''
    const rise=needs[x.when]+' · '+(n===0?'Feeding now':n<0?'Ask the river folk':'in '+n+'h')
    add('guide'+x.id,x.name,{group:'Feeding times',hours:0,hint:tool?rise+' · '+(f.empty[x.id]>c.hour?'Spooked for '+(f.empty[x.id]-c.hour)+'h':'Reachable now with '+tool):rise},()=>{
      const secrets={first:'Set the clocks at the source.',bloom:'Plant an orchard raft or bring the lost woodcutters home.',branch:'Restore the lost tributary below the Delve or prime the siphon here.',royal:'Build a fish stair or work the lift.',return:'Sort two loads of mail at the Chair.',ink:'Make moon ink at the Nine Mouths and come back after dark.'}
      c.log(x.name+' prefers '+bait[x.food[0]]+' at the '+lane[x.swim]+'. '+(early||secrets[x.when]||'Watch for '+needs[x.when]+'.')+' '+(f.book[x.id]?x.text:'A blank space waits in your river book.'))
    })
    if(n>1&&n<=48)add('camp'+x.id,'Camp for '+x.name,{hours:n,group:'Wait for a rise',hint:'Pass '+n+'h for '+needs[x.when]+'.'},()=>c.log('You sleep in snatches and watch the water turn.'))
  }
}
function net(c,add,b){
  const x=fish[b.id]
  soup(c,add,x,()=>record(c,x,b,'soup'),result(c,b,false))
  add('ice','Pack whole in ice',{hours:0,hint:'A named fish for sale, filleting and crafts. Spooks the shoal.'+result(c,b,false)},()=>record(c,x,b,'ice'))
  for(const [id,label,dir] of [['free','Let it swim',0],['up','Ring it · upstream',-1],['down','Ring it · downstream',1],['keep','Dress for '+meat(b)+' fish',0]]){
    if(dir&& (b.i+dir<0||b.i+dir>8))continue
    const keep=id==='keep'
    const hint=(dir?'Track in river book. One ring per species. Travels to '+where(b.i+dir)+' in 3h.':keep?'Spook this species for '+(c.f.beds[b.i]?3:9)+'h.':'First release pays two coin.')+result(c,b,!keep)
    add(id,label,{hours:0,hint},()=>{record(c,x,b,id,dir)})
  }
}
function scene(c){
  const i=bank(c)
  if(i<0)return
  const f=c.f,b=f.battle
  if(!f.begun)return 'An old angler named Ebi waves you over. He’s carrying a chair on his back.'
  if(b)return target(f,b)?fish[b.id].name+' · '+b.len+' cm · '+b.step+' beats. Measure before leaving or passing time.':fightScene(f)
  const details={
    '':'The Orr, east to west · '+route.map((id,j)=>j===i?'['+where(j)+']':where(j)).join(' — '),
    cast:'Pick a fish to set the depth and cast. If needed you’ll switch to a suitable lure you own. First bait listed gives +5% size. Stars show difficulty. '+places[c.at].water+(f.tab==='cast'&&sky(c).fog?' Fog ashore. Lore + sight 4 starts two paces closer.':'')+(f.tab==='cast'&&sky(c).wind>=3?' Wind aloft can lift a kite.':''),
    read:'The Orr runs west. Seasons last six days each. Half-light favours big fish, as does rain.',
    box:'Rods set the number of corrections. Tension normally runs from 1 to 6.',
    style:'Your choice lasts until changed.',
    league:'One match at a time, any bank. Report here to close it, even after time runs out.',
    ledger:Object.keys(f.book).length+'/'+Object.keys(fish).length+' drawn. '+Object.keys(f.freed).length+' species released.',
    folk:f.tab==='folk'?[detail(c),debtScene(c)].filter(Boolean).join(' '):'',
    board:'Choose “Pack whole in ice” in the net. Buyers pay for distance from home. Sold at '+Object.keys(f.houses).length+'/9 ports. Brush shelters let you collect fry.',
    cut:f.tab==='cut'&&fish[f.cutting]?offer(c,fish[f.cutting]):''
  }
  return [report(c)+' · '+stock(c)+'.',details[f.tab],['cast','board','cut'].includes(f.tab)&&soupOrder(c),standing(c)].filter(Boolean).join('\n\n')
}
function actions(c,add){
  const f=c.f,i=bank(c),b=f.battle
  if(c.hp<c.maxHp&&c.has('angKipper'))add('kipper','Eat cold kippers (+6 health)',{hours:0,group:'Essentials',cost:{angKipper:1},hint:'Serve with bread at a gutting board for 12 health and chum instead.'},()=>{
    c.heal(6);c.log('You split the fish along the seam and lift the two sides off the bone in one piece.')
  })
  if(c.at==='coast'&&c.has('angMoon'))add('moon','Follow the white star',{hours:0,hint:'Jump to the Orr at Sea.'},()=>{c.move('angTongue');c.log('When you look up from the star there’s salt water on both sides of you.')})
  if(i<0)return elsewhere(c,add)
  if(!f.begun){
    add('begin','Borrow Ebi’s switch',{hours:0,hint:'Fish all nine reaches. Free tackle and a book of patterns.'},()=>{
      f.begun=true
      c.log(seat(c)+' Ebi unfolds the back of the chair and a table comes out. On it he puts a hazel switch, some line, a leather worm and a thick book of patterns.\n\n“Start with one star. Keep the line tight without breaking it. Watch the strain each pull will give you. Centre’s best. When it gets away from you, use a correction. Then you bring it back here and I’ll see how long it is.”')
    })
    return
  }
  if(b)return target(f,b)?net(c,add,b):fight(c,add)
  if(!f.tab){
    menu(c,add,'cast','Fish this bank','Choose a target. A red worm will work almost anywhere.')
    menu(c,add,'box','Tackle box','Build rods, lines, lures and reels. Save outfits.')
    menu(c,add,'board','Gutting board','Whole catch, fish crafts and fry.')
    menu(c,add,'read','River chart','Forecast, local species and run times.')
    menu(c,add,'ledger','River book · '+Object.keys(f.book).length+'/'+Object.keys(fish).length,'Read records and track tagged fish.')
    menu(c,add,'league',f.match?'Match stewards':'Seasonal regatta',standing(c)||'Fish for a ribbon anywhere. Free entry.')
    menu(c,add,'folk',names[i],hooks[i],'River people')
    if(f.longRing||c.state.bag.fenBoat)menu(c,add,'boat','Pole along the Orr','Take the survey boat or folding coracle.')
  }else{
    if(f.tab==='cast')fishing(c,add)
    if(f.tab==='read')reading(c,add)
    if(f.tab==='league')league(c,add)
    if(f.tab==='ledger')ledger(c,add)
    if(f.tab==='style')method(c,add)
    if(['board','cut'].includes(f.tab))board(c,add)
    if(f.tab==='folk'){people(c,add);peopleRemember(c,add)}
    if(f.tab==='boat')route.forEach((k,j)=>{
      if(i!==j)add('row'+j,places[k].name,{hours:1,group:j>i?'Downstream':'Upstream'},()=>{c.move(k);c.log('You carry all the little bends in your wrist now.')})
    })
    tackle(c,add)
    add('back','Back to the bank',{hours:0,group:'Orr'},()=>{f.tab='';c.log('You find a comfortable stone.')})
  }
}
export default {
  enrich:{
    angBook:{slot:'offhand',tags:'book art',traits:{lore:2,sight:1}},
    angScale:{slot:'charm',tags:'scale mirror',traits:{luck:2,sight:2}},
    angCompass:{slot:'tool',tags:'brass tool',traits:{sail:2,sight:1}},
    angMoon:{slot:'charm',tags:'star',traits:{spirit:2,focus:1}},
    angBell:{slot:'offhand',tags:'bell',traits:{heart:1,sail:2}}
  },
  id:'angle',title:'Nine Reaches of the Orr',items,places,init,scene,actions,tests,needs:['exchange'],
  guide:{at:'quay',text:'Take the steps to Penny’s Chair. Build a rod, follow the salmon home or fish the whole Orr for four ribbons.'},
  after(c,a,old){
    const f=c.f
    if(!f.begun)return
    if(c.at!==old.at)f.tab=''
    if(f.battle&&(c.at!==old.at||old.flags.angle.battle&&a.hours)){
      f.battle=null;c.log('The fish slides free and vanishes in a flash of white.')
    }
  },
  journal(c){
    const f=c.f
    if(!f.begun)return
    const left=f.watch?f.watch.start+24-c.hour:0
    return [standing(c),f.watch?(left>=0?'Meet the school bell at the Orr at Sea within '+left+'h.':'Bell missed. Recall at the Eye or the Tongue.'):'',
      f.home?'':f.star?'Return to Penny’s Chair for the post.':f.hat?'Catch a Mourning sail and look for a star at sea.':f.pocket?'Knit a hat at the Nine Mouths.':f.post>=2?'Take a Letter Eater at the Nine Mouths and report to Ebi.':''
    ].filter(Boolean).join(' ')||'Orr Ferry → Penny’s Chair. '+Object.keys(f.book).length+'/58 species, '+f.ribbons.length+'/4 ribbons.'
  }
}


