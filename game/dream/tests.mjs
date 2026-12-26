// Use the evidence spoken at dinner to find a compatible seating.
// No state changes or jumps. Symbols in capitals are beats, @ is travel.
import {top} from './thread.mjs'
import {lend} from './held.mjs'
const steps=(...chunks)=>chunks.flat(Infinity).flatMap(row=>typeof row==='function'?row:row.split(/\s+/).filter(Boolean).flatMap(x=>
  x.startsWith('@')?'go:'+x.slice(1):x==='rest'||x.includes(':')?x:/^[RGDT]+$/.test(x)?[...x].map(k=>'dream:beat'+k):'dream:'+x))
const road='@green @woods @fell @sky @clock @veil @dmHouse'
const rack='visitR route touch TTT peel GGG move2a RRR move5a GGG move1a RRR move3a dispatch carmine infant bundle'
const kite='visitG launch hold skim rise hold DDD kerchief plunge hold plunge'
const seat=c=>{
  const a=top(c.f).table
  const options=[0,1,2,3]
  for(const x of options)for(const y of options)for(const z of options)for(const t of options) {
    const p=[x,y,z,t]
    if(new Set(p).size!==4)continue
    if(a.clues.slice(0,a.hear).every(([who,where,role,yes])=>who<0?p[where]===role:((p[where]===role)!==(p[who]===0))===yes))return 'dream:seat'+p.indexOf(a.served.length)
  }
  throw Error('No compatible seating')
}
const dinner=['visitT granny TTT break smile TTT dine notes RRR steam',seat,seat,seat,seat,'check belly shut']
const house=[
  'visitR DDD RDR underD plan chalk towash draw tohall getwax jump RRR break putwax',
  'tocot getmug jump RRR putmug toyard draw towash getkey jump putkey DDD break still',
  'tocot draw toyard getcoal jump putcoal tooffice draw tocot getchild jump putchild tohall eviction'
]
const meet='RGTD fifth invite giveR giveT giveD giveG propose'
const all=[road,rack,'send GTD keepR wake',kite,'touch RTD keepG wake',dinner,'books RGD keepT wake',house,'lease RGT keepD wake']
const town='map readPlan penR plot0 plot1 plot2 penD plot6 plot7 plot8 penT plot4 penG plot3 plot5 charter epilogue close'
// Bar lines are slashes. Digits are zero-based positions in the changing hand.
const music=score=>score.split(' ').flatMap(w=>/^[0-7/]+$/.test(w)?
  [...w].map(i=>i==='/'?'line':'note'+i):w.startsWith('+')?'newCard'+w.slice(1):w)
const bill=music('castriver hallhem 1230 +0 hallbasin 110/033 +0 hallink 4201/14502 quiet hallriver 230/311304/10 quiet hallD 2102243/70234/0')
export default [
  {name:'The same parcel twice',steps:steps(road,'visitD getwax DRD underR route GGG move0a RRR move5a GGG move0a move1a parcel up leave tohall getwax DRD underR GGG move0a RRR move5a GGG move0a move1a parcel'),check:c=>c.count('dmHinge')===1},
  {name:'A whole house by post',steps:steps(road,'visitD getwax DRD underR route GGG move0a RRR move5a GGG move0a move1a parcel dispatch up RRR break putwax'),check:c=>c.f.mould&&c.f.posted&&c.has('dmHinge')&&c.done('dream:tidy')},
  {name:'The post still calls after Lin goes home',steps:steps(road,rack,'seal wake visitD tocot getmug DRD underR GGG move0a move0a parcel up RRR putmug'),check:c=>c.f.foam&&!c.done('dream:awake')},
  {name:'Four empty beds',steps:steps(all,'@veil'),check:c=>c.at==='veil'&&c.done('dream:awake')},
  {name:'The needle and the missing door',steps:steps(road,'price needle',bill,'backstage visitD repriseD plan chalk towash draw tohall getwax jump RRR break putwax wake'),check:c=>c.has('dreamReed')&&c.done('dream:operaD')},
  {name:'A year inside a minute',steps:steps(road,'price needle',bill,
    music('castblind hallhem 010 +1 hallwool 42333 +0 hallnail 50235/25 +1 hallcells 0442/ hallcells 104/22234240 quiet hallT 31333561341/2553341'),
    music('castice hallhem 020 +2 hallbasin 401021100 +0 hallnail 02554142 quiet hallriver 30114460/41536 quiet hallG 3237715/37373'),
    music('castriver hallhem 030 +1 hallwool 30000/30 +1 hallink 00211/3000 quiet hallcells 21304/021/1 quiet hallR 1220/1126214222'),
    'backstage visitT repriser'),check:c=>c.done('dream:seasons')&&top(c.f).refrain==='r'},
  {name:'The same bar on returning',steps:steps(road,'price needle castblind hallhem line line line hallhem backstage visitT wake needle'),check:c=>c.f.band.page==='show'&&c.f.band.trips===1&&c.f.band.hand.length===6},
  {name:'The last word at dinner',steps:steps('path:past path:pastcourt',road,'visitT TTT dine voice'),check:c=>{
    const a=top(c.f).table
    return a.voice&&a.hear===a.clues.length&&a.clues[a.hear-1][1]===a.order.indexOf(3)
  }},
  {name:'A day taken back stays home',steps:steps('path:past path:pastmill',road,'visitT lend wake echo keepDay returnDay visitG'),check:c=>{
    let offered=false
    lend(c,()=>{offered=true})
    return !offered&&!top(c.f).borrowed
  }},
  {name:'Race your shadow',steps:steps(road,kite,'touch open hold steep skim rise hold plunge hold purse open hold steep skim rise hold plunge skim purse'),check:c=>c.f.oldBest[6]===12&&c.f.openCourse.best[6]===13&&c.f.record===1&&c.count('coin')===16},
  {name:'Yesterday’s flags cannot pay twice',steps:steps(road,kite,'touch open hold steep skim rise hold plunge hold purse open hold retry hold steep skim rise hold plunge skim rest rest rest purse open'),
    check:c=>c.f.lastRace===1&&c.count('coin')===16&&c.f.openCourse.day===2&&top(c.f).kite.i===0},
  {name:'Yesterday’s unpaid purse survives a rest',steps:steps(road,kite,'touch open hold steep skim rise hold plunge skim rest rest rest purse open'),
    check:c=>c.f.lastRace===1&&c.count('coin')===17&&c.f.openCourse.day===2},
  {name:'The old vice',steps:steps('path:past path:pastmill',road,'visitT lend granny smile wake echo returnDay'),check:c=>c.f.gifts.T&&c.f.returned&&c.has('dmIvory')},
  {name:'The atlas',steps:steps('path:past path:pastchart',road,'visitG lend wake echo keepDay visitT RDR underD breakIn chalk towash draw tohall getwax jump'),check:c=>top(c.f).room==='wash'&&top(c.f).hand==='wax'},
  {name:'Mrs Batt’s glass',steps:steps(road,'visitT GTD keepR wake visitD RGT keepD wake bench sewdmLoop wear:dmLoop visitR route tow tow tow dispatch wake'),check:c=>c.f.posted&&c.wears('dmLoop')},
  {name:'Morning',steps:steps(all,'visitR RTR underT RGR underG RDR underD',meet,'hand DDD break step GGG break step TTT break step RRR break step',town),check:c=>c.has('dmStamp')&&c.done('dream:town')&&c.done('dream:child')},
  {name:'Town beyond sleep',seed:127,steps:steps(all,'visitT',meet,'found wake',town,'brass rest @veil metlease mettouch @clock @sky @fell @woods @green @market metbooks chair @green @inn stamp'),check:c=>c.at==='dmHouse'&&c.done('dream:owner')&&c.done('dream:charter')},
  {name:'Published',steps:steps(road,'school mrs brass bench makedmIvory',rack,'seal wake rest rest @veil @ink metseal portrait'),check:c=>c.f.portrait&&c.done('dream:tidy')},
  {name:'The old lines',steps:steps(road,kite,'pass RTD keepG wake rest rest @veil @clock @sky metpass highline'),check:c=>c.at==='dmHouse'&&c.f.metpass},
  {name:'Judgement',seed:53,steps:steps(road,dinner,'witness wake rest rest @veil @ink @still @court metwitness sentence'),check:c=>c.f.sentence},
  {name:'A new home',steps:steps(road,house,'rail RGT keepD up wake rest rest @veil @ink @spire metrail tram'),check:c=>c.f.metrail&&c.at==='dmHouse'},
  {name:'The botanist',steps:steps(road,rack,'send wake rest rest @veil @ink metsend plates'),check:c=>c.f.plates},
  {name:'A learned law',steps:steps(road,'visitT GGG RGR underG learn threeG launch land up wake'),check:c=>c.f.learned.G&&!c.f.nights.length}
]
