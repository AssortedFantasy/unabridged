// Plover Basin. Gates at frost, red and steppe. Stable places ploverE1 through
// ploverI5 etc. See frontier/basin.mjs for the axial index and generated strata.
// Deeds frontier:camp, nation, vote, stand, breach, tenure, road, atlas, rent,
// witnesses, concord, league, dominion. Exports in frontier/train.mjs.
// Every source with a deed can send a settler, see frontier/people.mjs.
// Only frontier:roll advances campaigns. No automatic turns outside the basin.
// powers.mjs owns the four strategic economies. rights.mjs handles old leases.
// water.mjs models local cuts and discharge. Canal award frontier:canal.
// borough.mjs owns the six moving houses and district. No passive effect
// before adopting a charter. Include fairRoll in the ration forecast.
import { borough,fairText,fairItems,fairRoll } from './frontier/borough.mjs'
import { hexes,code,pid,toIndex,gates,exit,dirs,next,adj,you,sides,house,name,world,open,net,wet,local,tide,elevated,road,count,mode,speed,list,tab,give,plus,record,plots,generate,move,reveal } from './frontier/basin.mjs'
import { ground,build,support,economy,siteName,realm } from './frontier/ground.mjs'
import { settle,roster,rollPeople,hands } from './frontier/people.mjs'
import { plan,campaigns,report,battleText,siege,drill,troops } from './frontier/front.mjs'
import { statecraft,courtText,courtsMenu,claims,government,diplomacyTick } from './frontier/council.mjs'
import { puzzles,wonders,legend,mysteries } from './frontier/wonders.mjs'
import { prizes,chestText,train,gifts } from './frontier/train.mjs'
import { chartered,groundDefence,contracts,officeText,rise } from './frontier/powers.mjs'
import { water,waterText,showCut,flood,galleries } from './frontier/water.mjs'
import { testimony,rightText,rightActions,precedent } from './frontier/rights.mjs'
import { tests } from './frontier/replays.mjs'

const init=()=>({
  fair:null,
  overlay:'borders',testimony:{},actionAt:0,cuts:{},springs:[],waterRights:[],regimes:[],land:[],courts:[],eras:[],i:-1,page:'field',view:0,row:0,skip:0,member:0,side:1,goods:'',
  start:-1,home:-1,charter:'',name:'',tax:'ordinary',ends:[],acts:{},crisis:0,people:[],
  turn:0,infamy:0,refugees:0,falls:0,held:0,taken:0,dead:0,jobTurn:-1,sluice:0,offset:0,
  bag:{orders:6,grain:10,cane:6,lime:5,ore:3,salt:2,shot:3,silver:9,voice:5,clues:1},
  arm:{foot:2,bows:1,horse:0},annals:[],news:[],boons:{},secrets:puzzles(),solved:[],lastWord:''
})
function setup(c) {
  const f=c.f
  generate(c);plan(c)
  f.secrets.start=(c.state.seed>>>1)%5;f.secrets.shadow=c.state.seed%3
  c.log('The old map has a blue oval here. You find wagons making a dry crossing, and among the wagon wheels the little high-finned bones of fish. A string of boys are picking mussels off a telegraph of bell wires someone ran out when the water first went down.')
  c.log('“Plover Basin,” says a carter. “An acre is a piece of land you can see from the middle of itself. They’ve found sixty-one so far. They aren’t agreed on who it belongs to.”\n\nThree families and a little armed company have come with you. Settle here at the gate or walk farther in. Only Call the roll advances the other nations.')
  record(f,'The first wagon crossed into Plover Basin.')
}
function roll(c) {
  const f=c.f
  f.turn++
  const news=[]
  const before=tide(f,-1)
  if(tide(f)!==before)news.push('Water '+(tide(f)>before?'rises':'falls')+' to '+tide(f)+'.')
  news.push(...flood(c),...campaigns(c),...rise(c),...rollPeople(c))
  if(f.boons.boat)plus(f.bag,'grain',3)
  gifts(c);precedent(c)
  fairRoll(f)
  news.push(...economy(c),...diplomacyTick(c))
  f.bag.orders=5+Number(!!f.acts.fire)+Number(chartered(f,2))+Number(f.charter==='watch')+Math.min(3,hands(f,'runner'))+Math.min(2,Math.floor(realm(f)/10))
  plan(c)
  for(const id of sides) {
    const q=f.courts[id]
    if(q.plan?.type==='ride'&&f.land[q.plan.at].flag===you)news.push(house(f,id)+' plan a raid at '+code(q.plan.at)+'!')
  }
  if(!news.length)news.push('The names on the page are all still living.')
  news.sort((a,b)=>Number(/!|siege|fall|take |petition/i.test(b))-Number(/!|siege|fall|take |petition/i.test(a)))
  f.news=news;f.page='field'
  c.log('Roll '+f.turn+' · '+news.join(' '))
}
// Use the same gate, flood and ration rules as a roll. Hold the population
// and armies in place. This projection must never draw the campaign dice.
function granaries(c){
  const f=structuredClone(c.f),rows=[]
  f.turn++
  const forecast={f,state:c.state,hour:c.hour,item:c.item,items:c.items,mark:()=>false}
  flood(forecast)
  if(f.boons.boat)plus(f.bag,'grain',3)
  gifts(forecast)
  fairRoll(f)
  economy(forecast,rows)
  rows.sort((a,b)=>b.short-a.short||a.route-b.route||b.draw-a.draw)
  return {rows,remaining:f.bag.grain}
}
function rationBook(c,add){
  const f=c.f,{rows,remaining}=granaries(c)
  tab(add,f,'train','Back to stores · '+remaining+' grain left after rations')
  for(const {i,route,eat,local,draw,short} of rows){
    const outlook=short?'short '+short:!route?'cut off':draw?'needs '+draw+' from train':'fed locally'
    add('check'+code(i),name(f,i)+' · '+outlook,{hours:0,group:short?'Hunger risk':'Granaries',
      hint:'Local '+local+' for '+eat+' due. '+(route?'Road open.':'No supply road.')+' Inspect the acre.'},
    ()=>{f.page='register';f.view=i;f.row=Number(code(i)[1])})
  }
}
const guides=[
  ['First holding','Inspect acre to settle free land and gather once per roll. Your first claim comes with a Moot barn and two companies on the wall. Walk into the next plot to settle there. Three holdings and five households let you found a nation in Council.'],
  ['Orders','Orders pay for major works, diplomacy and assaults. Movement uses ordinary hours. Call the roll advances the lake, armies, wages and food. Orders reset to five, plus bonuses from population, messengers and your constitution. Nothing in the basin advances when you leave.'],
  ['Roads','Build roads in Works from one acre to the next. Supply runs outwards from the seat through open, friendly or associated land. No passage through a siege or flood. A causeway carries supply over water. Each terrain below the water level is flooded. Raise banks or build a Stone garth to gain height.'],
  ['Hunger','Each two households eat one grain, rounded up, plus one per three garrison. First local production, then road supply. Deficits force migration. A village at zero trust will break away. Give rations or call a meeting in Inspect acre. Stores always has paid work.'],
  ['Borders','The four nations post their intentions in Company. The free gates are reserved. A neighbouring town can join you by vote. The former owner must trust you and keep its seat. Trade talks reveal special forces, rights and how to divert them. A seasonal right is older than the current flag. Honouring it or outlawing it will change the border.'],
  ['War','Recruit at a friendly acre. Each three travelling companies cost a silver per roll, rounded up. Invest a hostile town on its own plot using Siege. The whole train of soldiers stays behind and eats grain. Return to make an assault once a roll. Siege lines, old ruins and the names of the dead stay on the land.'],
  ['People','Every other adventure with a deed can send one worker. Invite them at home. A building that suits a guest’s trade earns tenure after two rolls. A Song room teaches a new trade. Display an item in Stores to earn a benefit here. If the town falls you can ransom the piece.'],
  ['Old lake','Black and white posts move from world to world. Identify one with a clue in Inspect acre. To learn more, date old stonework or raise a Song room. Read the three ages from the Survey. Six accounts bring you to E5. See Council → Old rights for the claims inherited from each age.']
]
function counsel(f) {
  return sides.map(id=>house(f,id)+' · '+mode(f,id)+' · '+f.courts[id].faith+' · '+report(f,id)).join('\n')
}
function summary(f,i) {
  const h=f.land[i]
  if(!h.known)return code(i)+' · uncharted'
  return [name(f,i),plots[h.kind][0],house(f,h.flag),wet(f,i)?'flooded':'',h.site?siteName(h):'',
    h.siege?'siege':'',h.wonder?'black post':'',h.seen?'':'unvisited'].filter(Boolean).join(' · ')
}
const overlays={
  borders:['Borders','• free, H home, O Osel, P Patrol, D Diet, W Ward, ! siege.'],
  waterline:['Water','~ flooded, ↑ floods next roll, = channel, S source, number is height.'],
  route:['Supply','+ connected, × cut off, — other road, ! siege, • no road.'],
  campaign:['Threats','! siege, arrows show a posted target, numbers show garrison.'],
  evidence:['Survey','* black post, R ruin, • seen, – unvisited, @ your acre.']
}
function atlas(f) {
  const connected=net(f),o=f.overlay
  const plans=sides.map(k=>f.courts[k].plan).filter(a=>a&&a.type!=='raise'&&!a.halted)
  const symbol=(h,i)=>{
    if(o==='campaign'&&plans.some(a=>a.at===i))return '↑'
    if(!h.known)return '?'
    if(o==='waterline')return wet(f,i)?'~':wet(f,i,1)?'↑':f.cuts[i]?'=':exit(i)||f.springs.includes(i)?'S':elevated(h)
    if(o==='evidence')return i===f.i?'@':h.wonder?'*':h.old?'R':h.seen?'•':'–'
    if(h.siege)return '!'
    if(o==='route')return i in connected?'+':h.flag===you?'×':h.road.length?'—':'•'
    if(o==='campaign')return h.unit
    return '•OPDWH'[h.flag]
  }
  const rows=Array.from({length:9},(_,r)=>String(r+1)+' '+' '.repeat(Math.abs(r-4))+
    f.land.map((h,i)=>hexes[i].r===r-4?code(i)[0]+symbol(h,i):'').filter(Boolean).join(' '))
  return overlays[o].join(' · ')+' You are at '+code(f.i)+'.\n\n'+rows.join('\n')
}
function mapText(f) {
  const p=f.page
  if(p==='bulletin')return f.news.join('\n')||'The first roll is still to come.'
  if(p==='ages')return f.eras.map(([t,s])=>t+' · '+s).join('\n\n')
  if(p==='archive')return f.annals.slice(f.skip,f.skip+5).join('\n\n')
  if(p==='survey')return 'E1 · Pale Reach. A5 · Kettle Country. I5 · Sorrel Sea. Rows run west to east. Select an acre to inspect the register.\n\n'+
    'Water now and next seven rolls · '+Array.from({length:8},(_,i)=>tide(f,i)).join(' / ')+'. Black posts heard · '+f.solved.length+'/10.'
  if(p==='strip')return 'Row '+f.row+' · select an acre. Your position · '+name(f,f.i)+'.'
  const i=f.view,h=f.land[i],links=h.road.map(code)
  return [summary(f,i),'Height '+elevated(h)+' · '+h.pop+' families · local grain '+h.stock+' · trust '+h.loyal+' · garrison '+h.unit+' · walls '+h.wall+' · defence '+support(f,i)+'.',
    (i in net(f)?'On the supply road. ':'')+'Roads · '+(links.join(', ')||'none')+'. '+(h.wonder?wonders[h.wonder][0]+'.':''),
    showCut(f,i),h.past.join('\n')].join('\n\n')
}
function survey(c,add) {
  const f=c.f,p=f.page
  if(p!=='survey')tab(add,f,'survey','Survey')
  if(p==='survey') {
    for(let r=1;r<=9;r++) {
      const row=f.land.map((h,i)=>i).filter(i=>hexes[i].r===r-5)
      const positions=row.filter(i=>f.land[i].known)
      const label=code(row[0])+'–'+code(row.at(-1))
      add('row'+r,label+' · '+positions.length+' surveyed',{hours:0,group:r<=5?'North and centre':'South',hint:positions.map(i=>code(i)+(f.land[i].flag===you?' home':'')+(f.land[i].wonder?' post':'')+(f.land[i].siege?' siege':'')).join(' · ')},()=>{f.row=r;f.page='strip'})
    }
    for(const [k,[label]] of Object.entries(overlays))if(k!==f.overlay)add('map'+k,label,{hours:0,group:'Map layer'},()=>{f.overlay=k})
    tab(add,f,'bulletin','Last roll','Full report.','Archive')
    tab(add,f,'ages','The three ages','Oldest first.','Archive')
    tab(add,f,'archive','Chronicle','Last forty notices.','Archive',{skip:0})
  }else if(p==='strip') {
    for(const [i,h] of f.land.entries())if(hexes[i].r===f.row-5)
      add('view'+code(i),summary(f,i),{group:'Register',hours:0,disabled:h.known?'':'Approach from an adjacent acre'},()=>{f.view=i;f.page='register'})
  }else if(p==='register') {
    const routes=net(f),i=f.view,h=f.land[i]
    tab(add,f,'strip','Return to row '+f.row)
    if(i!==f.i&&i in routes&&f.i in routes&&h.seen)add('rush','Take the post to '+code(i),{
      group:'Travel',hours:Math.max(1,Math.ceil((routes[i]+routes[f.i])/3)),hint:'Via the seat. No marching order.'},()=>{
        c.log('Fresh teams at the turn. The driver calls out your destination and you are handed into the first cart away.');move(c,i)
      })
    if(!h.seen&&speed(c,'lore','sight')>=4)add('glass','Read the next ridge',{group:'Register',hours:1,hint:'Reveal neighbouring terrain. Does not count as a visit.'},()=>{
      for(const j of adj[i])f.land[j].known=true;c.log('You line up the points of the gate with a crooked tree on the horizon and draw in the outline of the hill.')
    })
  }else if(p==='archive')for(let j=0;j<f.annals.length;j+=5)add('page'+j,'Notices '+(j+1)+'–'+Math.min(f.annals.length,j+5),{hours:0,group:'Chronicle'},()=>{f.skip=j})
}
function overview(c) {
  const f=c.f,h=world(c),i=f.i,w=local(c),p=f.page
  const status='Roll '+f.turn+' · '+f.bag.orders+' orders · water '+tide(f)+' → '+tide(f,1)+' · height '+elevated(h)+(wet(f,i)?' · flooded':'')+' · '+w.season+' '+w.kind
  const localText=[house(f,h.flag),siteName(h),h.pop+' households',h.stock+' local grain',h.loyal+' trust',h.unit+' garrison',
    'defence '+support(f,i),i===f.home?'seat':i in net(f)?'supplied':h.flag===you?'cut off':'',h.siege?'siege':''].filter(Boolean).join(' · ')
  const extra=(h.wonder?'Black post · '+wonders[h.wonder][0]+'. ':'')+(showCut(f,i)?showCut(f,i)+'. ':'')+(h.spent?'Grazed out. ':'')
  const stats='Train · '+list(f.bag)+'.'
  let body
  switch(p) {
    case 'borough':case 'hitches':case 'cartbook':case 'square':case 'squares':case 'legation':body=fairText(c);break
    case 'field':body=[localText,extra+(h.native?'Old claim · '+house(f,h.native)+'. ':'')+(h.road.length?'Road to '+h.road.map(code).join(', ')+'.':''),
      !count(f)?'Start on free ground in Inspect acre.':'',f.news.slice(0,3).join(' ')+(f.news.length>3?' More under Survey → Last roll.':'')].filter(Boolean).join('\n\n');break
    case 'ground':body=[localText,stats,'Seasonal right · '+house(f,h.native)+'. '+extra+(h.find?'Worked '+h.find+' times. Strip soft ground four times and only chalk remains.':'')].join('\n\n');break
    case 'works':case 'sites':body=localText+'\n\n'+stats+' Raise roads at both ends of a crossing above water or fit causeways.';break
    case 'post':body=legend(f);break
    case 'ditch':case 'water':case 'registers':body=waterText(c);break
    case 'claim':case 'claims':body=rightText(f);break
    case 'assembly':body=statecraft(f)+'\n\n'+stats;break
    case 'tactics':body=officeText(c);break
    case 'diplomacy':body=counsel(f);break
    case 'audience':body=courtText(f)+'\n\n'+stats;break
    case 'war':body=battleText(c)+'\n\n'+stats;break
    case 'army':body='Travelling · '+(list(f.arm)||'no troops')+'. Due '+Math.ceil(troops(f.arm)/3)+' silver each roll. Lost '+f.dead+' companies. '+f.held+' sieges held, '+f.falls+' lost. '+f.taken+' victories in the field.\n\n'+stats;break
    case 'guest':case 'letters':case 'people':body=roster(c);break
    case 'rations':body='Roll '+(f.turn+1)+' forecast · '+f.bag.grain+' train grain now. Includes next water level and canal flow at today’s weather. Assumes no change in troops, workers, trade or borders. Inspect an acre for the road post. Bring rations in person to cut-off families.';break
    case 'pieces':case 'train':case 'craft':case 'import':body=chestText(c);break
    case 'help':body=guides[f.view].join(' · ');break
    default:body=mapText(f)
  }
  return status+'\n\n'+body
}
function walk(c,add) {
  const f=c.f,i=f.i
  for(const [d,dir] of dirs.entries()) {
    const j=next(i,d)
    if(j<0)continue
    const h=f.land[j],w=local(c,j),water=wet(f,j)&&!h.bridge&&!chartered(f,1)
    const pace=water?speed(c,'wild','sail'):speed(c,'wild','speed')
    const hours=Math.max(1,(road(f,i,j)&&!water?1:water?4:2)+(w.storm?1:0)-Math.floor(pace/4))
    const exposure=(w.frost&&!f.acts.warm?Math.max(0,2-c.trait('warmth')):w.storm?Math.max(0,2-c.trait('rain')):0)
    const enemy=mode(f,h.flag)==='war'
    const loss=Math.max(0,Math.ceil((enemy?2:0)+(water?1:0)+exposure-speed(c,'guile','stealth')/3))
    add('go'+code(j),dir+' · '+name(f,j),{group:'Walk',hours,hint:[plots[h.kind][0],house(f,h.flag),h.wonder?'post':'',
      road(f,i,j)?'road':'',water?'boat':'',h.siege?'siege':'',loss?loss+' damage before guard':''].filter(Boolean).join(' · ')},()=>{
      if(loss)c.hurt(loss)
      c.log((water?'You take a log punt across to ':'You follow the '+(road(f,i,j)?'high road':'wheel ruts')+' to ')+h.name+'.'+(enemy?' The patrol goes up the hill after you.':''))
      move(c,j)
    })
  }
}
function act(c,add) {
  const f=c.f,p=f.page,h=world(c),gate=exit(f.i)
  if(p!=='field')tab(add,f,'field','Back to '+code(f.i))
  if(['field','ground','works','army','war','assembly','diplomacy','train','water'].includes(p))
    add('roll','Call roll '+(f.turn+1),{hours:8,group:'Plover Basin',hint:'Resolve wars, food, wages, flooding and reset orders. Read Company for rival plans.'},()=>roll(c))
  if(p==='field') {
    tab(add,f,'ground','Inspect acre','Gather, settle, investigate, hear claims.','Acre')
    tab(add,f,'works','Works','Roads, walls and buildings.','Acre')
    tab(add,f,'people','Households','Invite settlers from other adventures.','Acre',{skip:0})
    tab(add,f,'train','Stores','Imports, supplies, wages and collections.','Acre')
    if(gate||f.fair)tab(add,f,'borough',f.fair?'Walking Borough · '+code(f.fair.body[0]):'The Walking Borough','Drive six houses around a missing seventh.','Acre')
    if(h.flag||h.loss||h.siege)tab(add,f,'war',h.siege?'Siege lines':'Garrison and siege','Visit the line or the old battlefield.','Acre')
    tab(add,f,'survey','Survey','Map, road post, three ages and chronicle.','Government')
    tab(add,f,'army','Company','Muster troops and see rival intentions.','Government')
    tab(add,f,'diplomacy','Embassies','Petitions, pledges and ceasefires.','Government')
    tab(add,f,'assembly','Council','Nation, taxes, laws and ambitions.','Government')
    tab(add,f,'help','Field manual','Play, rules and recovery.','Government',{view:0})
    walk(c,add);galleries(c,add)
  }
  if(p==='ground'){ground(c,add);claims(c,add);mysteries(c,add);testimony(c,add)}
  if(['borough','hitches','cartbook','square','squares','legation'].includes(p))borough(c,add)
  if(p==='post'){mysteries(c,add);tab(add,f,'ground','Inspect acre')}
  if(p==='works'||p==='sites')build(c,add)
  if(p==='works') {
    tab(add,f,'water','Waterworks','Dig channels, irrigate, raise gates or flood a border.','Improvements')
    groundDefence(c,add)
  }
  if(['water','registers','ditch'].includes(p))water(c,add)
  if(p==='tactics')contracts(c,add)
  if(p==='sites')tab(add,f,'works','Back to works')
  if(['people','letters','guest'].includes(p))settle(c,add)
  if(['train','craft','pieces','import'].includes(p))train(c,add)
  if(p==='rations')rationBook(c,add)
  if(['survey','strip','register','ages','archive','bulletin'].includes(p))survey(c,add)
  if(p==='war')siege(c,add)
  if(p==='army')drill(c,add)
  if(p==='diplomacy'||p==='audience')courtsMenu(c,add)
  if(p==='assembly'){
    tab(add,f,'claims','Old rights','Hear three claims inherited from this country’s history.','Council')
    government(c,add)
  }
  if(p==='claims'||p==='claim')rightActions(c,add)
  if(p==='help')for(const [j,[title]] of guides.entries())add('topic'+j,title,{group:'Field manual',hours:0},()=>{f.view=j})
  add('out',gate?'Leave for '+c.place(gate).name:'Return to '+c.place(f.entry).name,{group:'Travel',hours:gate?1:5,hint:'The basin waits at this roll.'},()=>{
    c.move(gate||f.entry);c.log('A thread of blue wool tied to a post. Beyond it the world is old and the roads are dry.')
  })
}
export default {
  id:'frontier',needs:['path'],title:'Plover Basin',
  guide:{at:'frost',text:'Cross the old lake bed to lead an armed company, settle a nation or negotiate a border. Other entrances in Kettle Country and the Sorrel Sea.'},
  places:Object.fromEntries(hexes.map((h,i)=>[pid(i),{
    name:'Plover Basin · '+h.key,links:[],
    desc:c=>{const r=c.f.land[i];return r?r.name+' · '+plots[r.kind][0]+'. '+plots[r.kind][1]:'A drying wind off the old lake.'}
  }])),
  items:{...prizes,...fairItems},init,
  actions(c,add) {
    if(Object.hasOwn(gates,c.at))add('enter','Cross into Plover Basin',{group:'Plover Basin',hint:'A territorial campaign across sixty-one acres. Stop whenever you want.'},()=>{
      if(!c.f.land.length)setup(c)
      c.f.entry=c.at
      move(c,gates[c.at])
    })
    if(Object.hasOwn(toIndex,c.at))act(c,add)
    if(c.at==='coast'&&c.has('frontCup')&&c.f.sip!==c.day)add('spring','Speak through the walking spring',{group:'Plover Basin',hint:'Recover ten health and catch two fish.'},()=>{
      c.f.sip=c.day;c.heal(10);c.give('fish',2);c.log('The sea purls up round your knees. A pair of white fish come through from the old lake.')
    })
  },
  after(c) {
    // Return by another adventure’s travel effect, including to a known plot.
    if(!Object.hasOwn(toIndex,c.at)||c.f.i===toIndex[c.at])return
    if(!c.f.land.length){setup(c);c.f.entry='frost'}
    c.f.i=toIndex[c.at];c.f.page='field';reveal(c.f,c.f.i)
  },
  scene(c){if(Object.hasOwn(toIndex,c.at))return overview(c)},
  journal(c) {
    const f=c.f
    if(f.land.length)return 'Roll '+f.turn+' · '+count(f)+' holdings · '+f.solved.length+' black posts heard. '+(f.solved.length>=6&&!f.lastWord?'Listen at E5. ':'')+
      'Gates in the Pale Reach, Kettle Country and Sorrel Sea.'+(f.fair?' Walking Borough · '+code(f.fair.body[0])+' · '+f.fair.proof.length+'/6 houses sworn.':'')
  },
  tests
}
