import {beasts,countries} from './beasts.mjs'

const toLodge=['go:green','go:market','go:pass','go:huntLodge']
const tracks=[0,1].map(i=>c=>'hunt:trail'+c.f.h.order[i])
const fromHouse=['hunt:board','hunt:rangeFold']
const track=id=>['hunt:writ'+id,'hunt:start',tracks]
const sow=[track('sow'),'hunt:blind','hunt:open1','hunt:strike0','hunt:strike0','hunt:butcher']
const walk=(...actions)=>actions.map(id=>'hunt:'+id)
const travel=c=>{
  const p=c.f.passage,b=p.bands[0],end=p.returning?'pass':'steppe'
  return b.at===end?'rest':'hunt:follow0'
}
const survey=i=>[walk('study'+i,'look0'),c=>'hunt:answer'+c.f.passage.bands[i].issue.sign]
const unattended=[toLodge,walk('joinroad','neighbour','hire','out'),'go:huntLodge',Array(20).fill('rest'),
  walk('road','route','losses1')]
function dodge(c) {
  const h=c.f.h,b=beasts[h.id],m=b.moves[h.beat%b.moves.length]
  const safe=[0,1,2].filter(i=>!m.zones.includes(i)&&!(b.trait==='choir'&&i===1))
  const next=safe.sort((a,b)=>Math.abs(a-h.pos)-Math.abs(b-h.pos))[0]
  if(h.snare||next===undefined||next===h.pos||(Math.abs(next-h.pos)===2&&h.wind<(b.home==='Fold'?3:2)))return 'hunt:block'
  return 'hunt:move'+next
}
function release(id) {
  const b=beasts[id]
  const pos=[0,1,2].find(i=>!b.moves[0].zones.includes(i))
  const beats=3+Math.floor(b.slot/2)+Number(id==='ringmaster')*3
  return [track(id),'hunt:open'+pos,Array(beats).fill(dodge),'hunt:cradle','hunt:free']
}
export const circuit=Object.values(countries).flatMap(({id,pack},i)=>[
  i?'hunt:board':[],'hunt:range'+id,pack.map(k=>['rest',release(k)])])
const inquiry=[
  walk('home','case','join'),'go:pass',walk('meetFold','giftFold'),
  'go:mine','go:under',walk('meetRoot','proofRoot'),'go:fen',walk('meetReed','giftReed'),
  'go:under','go:mine','go:pass','go:high',walk('meetScree','proofScree'),
  'go:sun',walk('meetLime','giftLime'),'go:high','go:sky',walk('meetLoft','proofLoft'),
  'go:high','go:pass','go:huntLodge','rest',walk('founder','start'),tracks,walk('open2'),Array(5).fill(dodge),walk('cradle','endcommon')
]
const redSow=[toLodge,fromHouse,countries.Fold.pack.map(k=>['rest',release(k)]),
  walk('board','rangeReed'),'rest',release(countries.Reed.pack[0]),walk('home','red','board','rangeFold'),
  'rest',track('sow'),walk('open0','block')]
export const tests=[
  {name:'The carter finds a band after an unattended passage',steps:[unattended,
    walk('watchcartsteppe','out'),'go:huntLodge','hunt:send'],
    check:c=>{
      const b=c.f.passage.bands[1]
      return b.issue.help===2&&b.issue.relief&&!b.cart&&!b.losses.length
    }},
  {name:'Hay for the return trip',steps:[unattended,walk('haycartsteppe','out'),'go:huntLodge','hunt:send'],
    check:c=>c.f.passage.bands[1].issue.meal===4&&!c.f.passage.bands[1].cart},
  {name:'The landing whistle brings the dog home on a full punt',steps:[toLodge,'hunt:joinroad',survey(2),
    walk('animal','startcase','ground','follow2','study2','animal','id1','ground'),survey(2),
    walk('animal','listen','family0','ground'),Array(20).fill(c=>c.f.passage.bands[2].at==='steppe'?'rest':'hunt:follow2'),
    walk('spate','punt','boatbridge','clear2','aboardHett','aboarddog','row1'),'rest','rest'],
    check:c=>c.done('hunt:whiteDog')&&c.f.passage.flood.seats===2&&c.f.passage.flood.status.Hett==='safe'},
  {name:'Saved hay leaves room for a trade',steps:['path:past','path:pastfield',toLodge,walk('joinroad','study0','look0','fodderbread')],
    check:c=>c.f.passage.bands[0].issue.meal===4&&c.f.passage.bands[0].issue.traded&&c.count('bread')===2},
  {name:'Cross Sticks spares a strip of grass',steps:[toLodge.slice(0,-1),'go:ranchYard','ranch:buyred',Array(4).fill('ranch:kind'),
    'ranch:pageschool','ranch:teach0','ranch:teach1','ranch:teach2','go:pass','go:huntLodge',walk('joinroad','study0','look0','follow0')],
    check:c=>c.done('ranch:trained')&&c.f.passage.sites.pass.grass===4},
  {name:'A red writ follows the guard',steps:[redSow,'hunt:block'],check:c=>c.hp===c.maxHp-1&&c.f.h.reads===1},
  {name:'Roll out of the red sweep',steps:[redSow,walk('move2','move1','move2','cradle','free')],check:c=>c.hp===c.maxHp&&c.f.records.sow.live===2},
  {name:'Mother at the latch',steps:[toLodge,'hunt:joinroad',survey(0),
    walk('animal','startcase','ground','follow0','study0','animal','id0','ground'),survey(0),
    walk('animal','listen','family1')],check:c=>c.done('hunt:kin0')&&c.has('huntDrop')},
  {name:'A siege veteran takes the punt',steps:[
    'path:past','path:pastsiege','path:trainblade','path:takeward','wear:pathHelm',
    'go:green','go:market','buy:wood','go:pass','go:huntLodge','hunt:joinroad',Array(20).fill(travel),
    walk('spate','punt','boatred','clear1','aboardPera','aboardCol','row1',
      'boatrail','clear0','aboardwhite','aboardbar','row1',
      'boatbridge','clear1','aboardHett','aboarddog','row1',
      'boatbell','clear1','aboardAda','aboardchest','row1')],
    check:c=>c.done('hunt:fullPunt')&&c.has('huntWrit')},
  {name:'There and back along the white road',steps:[toLodge,'hunt:joinroad',survey(0),Array(17).fill(travel),'hunt:again',
      survey(0),Array(17).fill(travel),walk('route','paid','out')],
    check:c=>c.done('hunt:ringroad')&&c.at==='pass'&&!c.f.passage.active&&c.f.passage.sites.steppe.watches===1},
  {name:'A fork, a watch and a yard',steps:[toLodge,'hunt:joinroad',survey(1),
    walk('course','steerhigh','ground','neighbour','hire','ground','habitat','projectmat','crew','ground','follow1','out')],
    check:c=>c.at==='high'&&c.has('huntRound')&&c.f.passage.sites.pass.habitat},
  {name:'A portable blind',steps:[toLodge,fromHouse,sow,'go:pass','go:market','buy:wood','go:pass','go:huntLodge',
    walk('home','outfit','patternhuntFolded','stitchwood'),'wear:huntFolded'],
    check:c=>c.wears('huntFolded')&&c.trait('stealth')>=2},
  {name:'The first iron point',steps:[toLodge,fromHouse,sow],
    check:c=>c.has('huntHorn',3)&&c.done('hunt:first')&&c.f.stocks.sow===1},
  {name:'Quiet hands in every range',steps:[toLodge,'hunt:board',circuit,inquiry],
    check:c=>c.has('huntMilk',30)&&Object.keys(c.f.records).length===30&&c.f.season===10&&c.done('hunt:crownLoft')&&c.done('hunt:common')},
  {name:'Through the nursery and back',steps:[toLodge,fromHouse,sow,sow,walk('census','watchsow','back'),release('ale'),walk('census','raisesow')],
    check:c=>c.f.stocks.sow===2&&c.done('hunt:cradle')},
  {name:'The decoy saves a beat',steps:['go:green','spin','go:market','go:pass','go:huntLodge',fromHouse,
    walk('writale','packdecoy','start'),tracks,walk('open2','use','block','move1','cradle','breed')],
    check:c=>c.has('huntMilk',2)&&c.f.stocks.ale===3},
  {name:'A rest loses the hunt',steps:[toLodge,fromHouse,track('pin'),'hunt:open0','rest'],
    check:c=>!c.f.h&&c.at==='huntLodge'&&!c.done('hunt:first')},
  {name:'A weapon for every share',steps:[toLodge,fromHouse,countries.Fold.pack.map(release),
    walk('home','trade','arms','forgesaw','forgebow','forgemallet','forgefists','forgepipe','home','board','rangeFold'),
    track('sow'),walk('open2','strike0','strike0','strike0','butcher')],
    check:c=>Object.keys(c.f.weapons).length===6&&c.f.records.sow.dead===1},
  {name:'Spring haft',steps:[toLodge,fromHouse,release('sow'),release('pin'),release('stag'),
    walk('home','trade','arms','forgespear','forgespear','home','board','rangeFold'),
    track('sow'),walk('open1','strike1','block','strike0','butcher')],
    check:c=>c.f.weapons.spear===3&&c.f.records.sow.dead===1},
  {name:'Break, render, equip',steps:[toLodge,fromHouse,track('sow'),walk('open1','aim0','strike0','aim1','block','strike0','strike0','block','strike0','render','home','arms','forgesaw','wearhide')],
    check:c=>c.has('oil',3)&&c.f.weapon==='saw'&&c.f.coat==='hide'},
]



