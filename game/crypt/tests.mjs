import {here} from './atlas.mjs'
const r=s=>s.trim().split(/\s+/).map(x=>x.startsWith('@')?'go:'+x.slice(1):x.startsWith('!')?x.slice(1):['wait','rest'].includes(x)?x:'crypt:'+x)
const entry=r('@green @market @pass @ruin @crypt1A1')
const shore=r('@green @market @pass @mine @under @crypt3A4')
const onRoad=r('@green @woods !wood @fen @under @mine !ore @pass @ruin @crypt1A1 tools makectPick back !wear:ctPick')
// Dig through solid rock or use the existing way. Edge hardness and ranks
// vary as knowledge accumulates. Leave spare turns for a slower digger.
const leg=(d,to,max=9)=>['rest',Array.from({length:max},()=>c=>here(c)===to?'wait':c.f.panel==='wall'?'crypt:dig':'crypt:go'+d)]
const stand=r('go2 join go5 join freight send1 go0 rest go5 works source tapvolt back')
const treaty=[onRoad,stand,r('freight send0 go1 rest go1 join'),leg(2,38),leg(5,54),r('freight send2'),leg(4,38),leg(0,34),leg(3,33),leg(3,32),leg(4,16),leg(2,20),leg(2,24),leg(2,28),leg(1,29)]
const sky=[onRoad,r('go2 go5 go0 rest go5 works source tapvolt back go5'),leg(5,64),r('weight')]
const ship=[sky,leg(1,65),r('look tools makectGuard back !wear:ctGuard'),leg(2,69),leg(2,73),leg(2,77),leg(1,78),leg(1,79)]
// The first swing of a late opponent can kill an untrained delver. Study
// the telegraph, spend real bread and dodge the sharpest blows.
const duel=c=>{
  const e=c.f.encounter
  if(!e)return 'wait'
  if(e.hp+e.guard<=3)return 'crypt:cut'
  if(c.hp<15&&c.has('bread'))return 'eat:bread'
  const deck=e.hp<=40||e.will<=18?'cesgnlc':'gpcnerls'
  const t=deck[e.turn%deck.length]
  if(t==='p'||t==='r')return e.air>=2?'crypt:rend':'crypt:brace'
  if(t==='s'&&e.air>=2)return 'crypt:side'
  if(t==='c'||t==='g'||t==='l')return 'crypt:brace'
  if(e.air<2)return 'crypt:brace'
  return 'crypt:rend'
}
export const tests=[
  {name:'stand on the plain',steps:[r('@green'),Array(9).fill('bake'),r('@inn'),ship,r('rest !wear:knife last'),Array(60).fill(duel),
    r('stone rest rest !wear:ctLaw go3 relics dawn back go1 doormarket through through')],
    check:c=>c.f.kills.includes(79)&&c.f.awake.includes('Law')&&c.f.cut==='market'&&c.at==='crypt5D4'&&c.f.visits===2},
  {name:'the faces in the wood',steps:[onRoad,r('go2 go5'),leg(1,21),leg(2,25),r('graft rope @pass @market @green @vine @orchard twig @vine @green @market @pass @ruin @crypt1A1 go2 go5 go1 go2 older link25')],check:c=>c.done('crypt:age')&&c.at==='orchard'},
  {name:'new road home',steps:[onRoad,r('map safe zone0 row0 pin3 works side5 dig sides side1 dam dam back go1 cook go1'),leg(1,3),r('chime unbolt go3 go3 boots rope @pass @market @quay boat @market @pass @ruin @crypt1A1 go1 truth link1')],check:c=>c.at==='quay' && c.done('crypt:boots') && c.f.target===3},
  {name:'deserter passes',steps:[entry,r('go2 join go5 join freight send1 !wear:ctMask go2 go0')],check:c=>c.f.given.includes(1)&&c.f.rep[1]===4},
  {name:'three roads',steps:[treaty,r('treaty term0 term1 term2 sign grant')],check:c=>c.done('crypt:peace')&&c.done('crypt:convoys')},
  {name:'dog and relic',steps:[entry,r('go2 go2 go2 look take !wear:ctSaw go0 go0 go0 go1 go1 rest face give'),...Array(3).fill(c=>c.f.encounter?'crypt:name':'wait'),r('go3 go2 dig dig')],check:c=>c.f.paroles.includes(2)&&c.f.awake.includes('Saw')},
  {name:'the wheel',steps:[onRoad,leg(1,1),leg(1,2),leg(1,3),leg(5,19),r('turn0 turn1 turn1 turn2 turn2 look take')],check:c=>c.done('crypt:wheel')&&c.has('ctTurn')},
  {name:'daylight across the field',steps:[onRoad,r('go2 go2 look grave go0 go0 go1 go1 look grave go3 go3'),stand,r('freight send0 go5'),leg(5,64),r('weight'),leg(1,65),leg(1,66),r('hear look grave'),leg(1,67),leg(2,71),r('hear'),leg(2,75),r('hear'),leg(3,74),leg(2,78),r('name proof0 proof1 proof2'),leg(1,79),r('mourn air winter flee')],check:c=>c.done('crypt:air') && c.done('crypt:witness')},
  {name:'strand refuge',steps:[shore,r('look camp sleep name back go1 go0 chalk')],check:c=>c.f.school===1 && c.f.seen.includes(41)}
]
