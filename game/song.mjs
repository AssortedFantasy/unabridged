// Entry at jade → songSteps. All other gates belong to this module.
// Items for visitors: songPearl (milk tooth), songQuill (ink at songLamp),
// songBlock (print), songSnail (witness), songCup (inner shore), songSky (to sky).
// Marks song:mouth, one, coast, voices, duel0..4, crown, mend, lap, land,
// eyes, wings, snail, hosts, home0..3, hearing, refund, return, echo, family.
// A homecoming is permanent. A local belief can always be changed again.
import {ports,towns,views,traditionsAt,portIntro,atPort,description} from './song/tales.mjs'
import {tell,report,gossip} from './song/verse.mjs'
import {face,faces,flyte,duelTown} from './song/contest.mjs'
import {bight,seaScene,sailing} from './song/ring.mjs'
import {arrive,ashore,landScene,housing,shelter} from './song/shore.mjs'
import {pledgeScene} from './song/guarantee.mjs'
const shore = 'songCleft'
const entry = 'songSteps'
const title = 'The Forty Wives'
const places = Object.fromEntries(views.map(([name,desc,links],p)=>[ports[p],{name,desc,links}]))
const stock = {
  songComb:['Ship’s comb','Thirteen teeth from the oldest ship at Peg. Dedicate a poem to two circles.'],
  songConch:['Thousand-mouth shell','With ink, give one poem to all four hearths.'],
  songBlock:['Stolen printer’s block','Print a rumour for two circles in the same port.'],
  songRope:['Five-knot rope','Pull one knot to cross between any two posts in no time.'],
  songTongue:['Silver tongue','Every school child in the Pith Sea knows your name.'],
  songSeal:['Customs butter','Buys a pardon for one crew in the Pith Sea. Keep out of direct sunlight.'],
  songGaze:['The white boy’s eyelash','Now you can see even under the comb of rocks.'],
  songSnail:['Witness snail','A snail that remembers every word that travelled by wire under the reef.'],
  songQuill:['Hollow flight feather','Blow through it at the Long Eye to collect ink.'],
  songLight:['Cold lamp','The skin of a little luminous fish. It will light the way below the reef.'],
  songPearl:['Pearl milk tooth','A boat shed this tooth in its sleep. Sell it or give a pair to the boy at sea.'],
  songPin:['Blue iron pin','A runner can use this to prick words in a piece of cloth. Pays for one rumour.'],
  songCup:['Cup of the forty','Drink your fill at any Pith post or make the short crossing to the well.'],
  songSky:['Fold of sky','Two small loops take the weight of the world. Fly from a Pith post to the Blue Stair.']
}
const items=Object.fromEntries(Object.entries(stock).map(([k,[name,desc]])=>[k,{name,desc}]))
const tools={
  songComb:['tool','bone art',{heart:1,focus:1}],
  songConch:['offhand','shell voice',{voice:2}],
  songBlock:['tool','wood tool',{craft:1}],
  songRope:['back','fiber tool',{haul:2,sail:1}],
  songTongue:['charm','metal precious voice',{speech:2,guile:1}],
  songGaze:['charm','art',{sight:2}],
  songQuill:['tool','feather tool',{lore:1,focus:1}],
  songLight:['offhand','tool',{sight:1,spirit:1}],
  songCup:['offhand','ceramic art',{heart:1,speech:1}],
  songSky:['back','cloth',{rain:2,speed:1}]
}
for(const [id,[slot,tags,traits]] of Object.entries(tools))Object.assign(items[id],{slot,tags,traits})
Object.assign(items.songPearl,{tags:'shell jewel luxury',value:4})
Object.assign(items.songPin,{tags:'iron metal'})
const init=()=>({
  safety:[0,0,0,0],
  joined:false,seen:[],page:'',beliefs:ports.map((_,p)=>traditionsAt(p)),known:[[],[],[],[]],wonders:[],
  rumours:[],poems:[null,null,null],recitals:0,paid:{},example:[null,null,null],secret:Array(5).fill(false),friends:Array(5).fill(false),
  exposed:Array(5).fill(false),black:Array(4).fill(null),sold:Array(4).fill(false),
  boats:ports.map(()=>({status:0,talk:false})),sail:null,match:null
})
function advance(c,from,to) {
  const f=c.f
  if(!f.joined)return
  // A rumour counts on the same hour as a keel touches. Never allow a
  // later arrival to affect an earlier one in a single long rest.
  if(f.rumours.length||f.boats.some(b=>b.status===1)){
    const dates=[...f.rumours,...f.boats.filter(b=>b.status===1)].map(e=>e.due).filter(n=>n<=to)
    for(const t of [...new Set(dates)].sort((a,b)=>a-b)){
      gossip(c,t)
      arrive(c,t)
    }
  }
}
function action(c,add) {
  const f=c.f,p=atPort(c)
  if(!f.joined) {
    if(p>=0) add('join','Take a seat beside Toll',{group:title,hint:'Learn the oral histories of four ports. Find a vanished expedition.'},()=>{
      f.joined=true
      f.seen.push(p)
      c.log(portIntro[0]+'\n\n“Nine years since they went round the reef for fresh water. Forty wives of the oar. And I can take you to three people right here at this table who know exactly what happened to them. No two the same.”\n\nShe holds a chipped cup out to you. “Do you know how to make a story stick? Make sure two out of three believe it. The sea will do the rest.”')
    })
    return
  }
  if(f.match)return flyte(c,add)
  if(p<0&&c.at!==shore&&c.at!=='songBight')return
  const go=(page,msg)=>{f.page=page;c.log(msg)}
  if(p>=0&&f.page) {
    if(f.page==='work') return ashore(c,add,p)
    if(f.page==='bond') return shelter(c,add,p)
    return tell(c,add,p,go)
  }
  if(p>=0) {
    add('post','Sit at the telling post',{group:title,hours:0,hint:'Learn and change stories here or teach other ports.'},()=>go('post',description(f,p)))
    if(c.has('songSky')) add('sky','Take the sky by its loops',{group:title,hint:'Rise to the Blue Stair.'},()=>{
      c.move('sky')
      c.log('The wind lifts the little square. A great expanse of blue comes up underneath it and you follow, hand over hand, until your head comes out in a nest of swifts.')
    })
  }
  ashore(c,add,p)
  if(p>=0)shelter(c,add,p)
  flyte(c,add)
  sailing(c,add,p)
}
function scene(c) {
  const p=atPort(c),f=c.f
  if(!f.joined) return
  if(f.match) return face(c)
  if(c.at==='songBight') return seaScene(c)
  if(p>=0&&f.page) return f.page==='work'?description(f,p):f.page==='bond'?pledgeScene(c,p):report(c,p)
  if(p<0&&c.at!==shore)return
  return [landScene(c,p),p>=0&&pledgeScene(c,p)].filter(Boolean).join('\n')||undefined
}
function journal(c){
  const f=c.f
  if(!f.joined)return
  return [
    f.match?'Finish the flyting at '+duelTown(f.match.p)+'.':'',
    !c.done('song:land')?'Sail from any of the four posts beyond the Jade Estuary. '+(f.bearing?'Look for the red mouth at 4.':'Listen at the comb at 2.'):
      !f.council?'Meet the wives at the well.':housing(c),
    f.council&&!c.done('song:family')?'Under the well · '+(!f.well?'ask to go down.':!f.echo?'bring Plait or a witness snail.':!f.son?'give every island beast a home.':'help the boy at 1 and bring the wives home.'):'',
    f.rumours.length?'Word bound for '+f.rumours.map(r=>towns[r.p]+' in '+(r.due-c.hour)+'h').join(', ')+'.':''
  ].filter(Boolean).join(' ')
}
function moved(c,a,previous) {
  const f=c.f
  if(!f.joined||previous.at===c.at)return
  f.page=''
  const p=atPort(c)
  if(p>=0&&!f.seen.includes(p)){
    f.seen.push(p)
    c.log(portIntro[p])
  }
}

// Tests use the sign visible after a look or the last half of a pair.
// On the second pair the unused signs determine a safe blind reply.
const go=(...names)=>names.map(n=>'go:'+n)
const S=(...ids)=>ids.map(n=>'song:'+n)
const start=[go('green','market','quay','coast','rim','jade',entry),S('join')]
const cross=S('sea','jar1','comb','jar2','land','council')
const all=ports.map((_,i)=>S('crew'+i,'launch'+i))
const publish=(k,v,i,j)=>S('post','create','tale'+k,'verse'+v,'image'+i,'to'+j,'perform','end','leave')
const take=(...nums)=>[S('post','hear'),nums.map(i=>'song:hear'+i),S('end','leave')]
const reply=c=>{
  const m=c.f.match,i=(faces(m)[0]+3)%4
  return 'song:jab'+(m.hand.includes(i)?i:m.hand[0])
}
const fight=[S('flyte','look'),reply,reply,c=>c.f.match.looks?'song:look':reply(c),c=>c.f.match.hand.length===2?reply(c):'wait',reply]
const soldName=[start,S('denounce'),cross,S('crew2','launch2','crew3','launch3','return0'),publish(3,3,2,0)]
const turncoat=[start,take(0),go('songFloat'),S('post','hear','hear0','end','create','tale0','verse0','image1','to1','cabinet','save0',
  'again','tale0','verse1','image2','to0','cabinet','save1')]
const tests=[
  {name:'The tally keeper sings where the poet is shunned',steps:[start,S('denounce'),cross,S('return0','post','create','tale3','verse3',
    'image1','to0','end','leave','sea','jar1','jar2','land','crew0','escort0')],
    check:c=>c.at==='songSteps'&&c.done('song:home0')&&c.f.sold[0]&&!c.f.refund&&c.f.beliefs[0][3].join('')==='302'&&c.f.boats[0].chorus.image===1},
  {name:'An escort still needs the right audience',steps:[start,cross,S('return0','post','create','tale3','verse3',
    'image2','to2','end','leave','sea','jar1','jar2','land','crew0','escort0')],
    check:c=>c.at==='songSteps'&&c.f.boats[0].status===2&&c.f.beliefs[0][3].join('')==='003'},
  {name:'The same two stories for the same two benches',steps:[turncoat,...[0,1,0,1].map(i=>S('cabinet','get'+i,'perform'))],
    check:c=>c.f.recitals===4&&c.count('coin')===18&&c.state.xp.guile===2&&c.f.beliefs[1][0][0]===1},
  {name:'The jar convinces the last holdout',steps:[turncoat,S('end','leave','sea','jar2','port','post','recite','witness')],
    check:c=>c.f.beliefs[1][0].every(v=>v===1)&&c.f.example[0]===null&&c.f.example[1]===2},
  {name:'The hearths turn away',steps:soldName,
    check:c=>c.f.beliefs[0][3][0]===0&&c.f.beliefs[0][3][2]===3},
  {name:'A place by the fire',steps:[soldName,'rest',go('songFloat','songLamp'),S('pay'),go('songFloat',entry),
    S('inquest','refund','post','recite','perform')],check:c=>c.done('song:refund')&&c.f.beliefs[0][3][0]===3},
  {name:'Six lines and a letter',steps:[start,take(0,1,2,3),go('songFloat'),publish(0,0,1,1),
    S('post','recite','send','send2','runner0','send','send2','runner1','end','leave'),'rest'],
    check:c=>c.done('song:mouth')&&c.done('song:coast')&&c.has('songConch')&&!c.f.rumours.length},
  {name:'Gate without a paddle',steps:[start,S('sea','jar0','jar1','bite2','bite3')],
    check:c=>c.done('song:lap')&&c.has('songSeal')},
  {name:'Council and all forty',steps:[
    start,go('songFloat'),S('work','pearl','pearl','stop','sea','rowUp','boy','pearls','rowUp','comb','wire','jar2','land','council','well','echo','fifth'),
    all,S('return0'),'rest',S('pay'),go('songFloat'),publish(3,3,2,0),S('free'),go(entry),
    S('inquest','path','family','return0','sky')],
    check:c=>c.done('song:family')&&c.done('song:return')&&c.done('song:hearing')&&c.at==='sky'},
  {name:'A late slander',steps:[start,cross,S('crew1','launch1','return0'),'wait',S('denounce'),'rest'],
    check:c=>c.f.boats[1].status===3&&c.f.sold[0]&&c.f.beliefs[1][3][0]===0},
  {name:'The clerk meets the boat',steps:[start,cross,S('crew1','launch1','return0','denounce'),'rest'],
    check:c=>c.f.boats[1].status===2&&c.f.sold[0]&&c.f.beliefs[1][3][0]===0},
  {name:'The friends of Plait',steps:[start,fight,go('songFloat'),fight,go('songLamp'),fight,go('songSlip'),fight,
    S('sea','jar0','horn','unhook','rowDown','sight'),fight,S('return0','rope2')],
    check:c=>c.done('song:mend')&&c.done('song:wings')&&c.has('songBlock')&&c.at==='songSlip'},
  {name:'Ham',steps:[start,S('pry','flyte','look'),reply,reply,reply,S('spite','pardon')],check:c=>c.f.friends[0]&&!c.f.exposed[0]},
  {name:'A scholar of the islands',steps:[start,take(0,1,2,3),go('songFloat'),take(0,1,2,3),go('songSteps','songSlip'),take(0,1,2,3),
    cross,S('return0','post','create','tale3','verse3','image2','to0','double1','cabinet','save1','end','cabinet','get1','perform')],
    check:c=>c.has('songComb')&&c.done('song:hosts')&&c.f.poems[1].extra===1}
]
export default {
  id:'song',title,guide:{at:'jade',text:'Walk to White Steps to trade insults and change the sea with a poem. Forty women went to look for water.'},
  places:{...places,songBight:bight,songCleft:{name:'The inner shore',desc:'A jet of fresh water runs down the face of the reef. Someone has planted a line of melons in the spray. The melons have been propped on little cradles to keep them from rolling off the edge.',links:[]}},
  items,init,actions:action,scene,journal,tick:advance,after:moved,tests
}
