import {here} from './atlas.mjs'
import {storyLead} from './lives.mjs'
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
// Walk the rows end to end, alternating north/south each age. No battles.
// Take what can be lifted on the way, use the five public refuges, then
// survey the last room and ride all the way back up the chain.
const survey=[onRoad,r(`
  look camp name sleep back go1 look go1 look grave go1 dig dig go1 look tools makectGuard back !wear:ctGuard go2
  look go3 dig dig go3 look go3 dig dig go3 look go3 dig go3 look go2
  look grave go1 look go1 dig dig go1 look go1 dig go1 look go2 dig dig go2
  look grave go3 dig dig go3 look take rest go3 look go3 look take latch go5 dig dig go5
  look latch go1 look go1 look go1 dig dig go1 look rest go0
  look take go3 dig dig go3 look go3 look rest go3 dig dig go3 look grave take go0
  look camp name sleep back go1 look go1 look go1 dig go1 look go0
  look go3 dig dig go3 look go3 look go3 look go5
  look take rest go1 look go1 look go1 dig dig rest go1 look go2 dig dig go2
  look rest go3 dig dig go3 look go3 dig go3 look take rest go3 look grave go2 dig dig go2
  look take !wear:ctJacket go1 dig go1 look chalk rest go1 dig dig go1 look moth go1 dig dig go1 look !wear:ctFly fragment rest go2 dig go2
  look go3 look rest go3 dig dig go3 look take go3 look latch camp name sleep back go5 dig dig dig go5
  look take latch go1 look go1 dig dig go1 look go1 look go0
  look go3 dig dig go3 look take go3 look go3 look go0
  look take go1 dig dig go1 look camp name sleep back go1 look go1 dig dig go1 look go0 dig dig go0
  look grave go3 dig dig go3 look go3 look go3 look take go5 dig dig dig go5
  look weight camp name sleep back go1 look take go1 dig dig go1 look grave hear go1 look go2 dig dig go2
  look hear go3 dig dig go3 look go3 dig dig go3 look go3 look go2 dig dig go2
  look go1 dig dig go1 look go1 dig dig go1 look go1 dig dig go1 look hear go2
  look rest go3 look name proof0 proof1 proof2 go3 dig dig go3 look map nearest go3 look latch lift12 rope
`)]
export const tests=[
  {name:'An escape line down the flooded bell',steps:[
    r('@green !spin @woods !wood @green @market !buy:rope @pass !oil @ruin @crypt1A1 go1 cook go1 look tools makectLine makectBoats back'),
    leg(1,3),r('chime !wear:ctBoats clapper go3 go3 boots')],
    check:c=>c.f.porch===2&&!c.has('rope')&&storyLead(c.f).includes('blue seats')&&!storyLead(c.f).includes('boots')},
  {name:'The moth supplies the whole coast',steps:[shore,r('go1 go0 chalk'),leg(1,42),
    r('look moth !wear:ctFly relics recallFly back rest go3 slate')],
    check:c=>!c.f.paper.length&&c.f.school===2&&storyLead(c.f).includes('white, green, blue')},
  {name:'Frost and daystone in the same bough',steps:[
    r('@green @market !buy:salt !buy:salt @pass @mine @under @crypt3A4 go1 go0 look rest go2'),
    leg(1,46),r('look tools makectLime back'),leg(5,62),r('works source tapice tapsun back bud camp harvest')],
    check:c=>c.f.seeded&&c.has('ctAmber',5)&&c.has('herb',2)},
  {name:'dry steel at the Bridge of Teeth',steps:[entry,r('go2 go5 go1 face cut catch')],check:c=>c.f.encounter?.guard===9&&c.f.encounter.hp===24},
  {name:'A surveyor at every hearth',steps:survey,check:c=>c.at==='ruin'&&c.f.target===76&&c.f.losses===0&&
    c.done('crypt:account')&&c.done('crypt:every')&&c.done('crypt:rest')&&c.done('crypt:trove')&&c.f.claim.length===3},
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
