// Actual commands from a new save. Shorthand expands locally so routes can
// stay readable. Puzzles have literal solutions rather than internal setters.
const q=s=>s.trim().split(/\s+/).map(t=>t.startsWith('@')?'go:'+t.slice(1):t==='wait'||t==='rest'?t:'marrow:'+t)
const entry=q('@green @market @pass @mine @under @bone @mrRib')
const form=s=>q('body '+s+' body')
const voice=form('slot1 growhooks back slot2 growreed back slot4 growdrum')
const stair=q('@mrTongue @mrWhite')
const chapel=[stair,voice,q('climb')]
const tree=q('@mrDream sleep0 take sleep1 take sleep2 take sleep0 answer carry0 sleep1 answer carry1 sleep2 answer @mrRoom collar')
const pump=q('pour01 pour12 pour20 pour12 pour01 pour12 pour20 start')
const say=(n,k)=>Array.from({length:4},()=>c=>{
  if(c.f.terms.length>n) return 'wait'
  const p=(c.hour+c.f.offset)%4
  return p===3 || (p<2)===(n!==1)?'marrow:say'+k:'wait'
})
const kingdom=[entry,chapel,q('learn'),tree,form('slot0 growgauze'),q('secret dreamPass @mrPump'),pump,q('@mrRight dreamPass throne'),say(0,0),say(1,1),say(2,2),q('daily door')]
const gut=[entry,q('@mrTongue swallow')]
const dock=[entry,form('slot0 growbark back slot1 growhooks back slot2 growreed back slot3 growthorn back slot4 growbladder'),q('@mrTongue swallow hull')]
const steering=c=>{
  const r=c.f.run
  if(!r?.active) return 'wait'
  // Built for armor 3, spring 2, song 2, fang 2. Avoid eddies.
  return 'marrow:oar'+[1,0,1,0,0,1][r.map[r.step]]
}
const run=[q('launch'),Array(5).fill(steering)]
const cook=s=>[s.split('').map(n=>'marrow:flavor'+n),'marrow:serve']
const kite=[entry,form('slot1 growhooks back slot4 growbladder'),q('@mrTongue breathe @mrKite')]
const blue=q('post0 fly2 fly1 fly2 fly3 fly2')
const postFlight=[kite,blue,q('learn glide post1 fly2 fly2 fly1 fly3 fly0 fly2 glide post2 fly1 fly2 fly1 fly1 fly2 fly3 fly2')]
const calm=Array.from({length:10},()=>c=>{
  const h=c.f.hunt
  if(!h.active) return 'wait'
  if(h.trust<[5,7,8,10,11,14][h.id]) return 'marrow:charm'
  if(!h.range) return 'marrow:cut'
  return h.range===1?'marrow:snare':'marrow:step1'
})
const hunter=form('slot0 growvelvet back slot2 growreed back slot3 growantlers back slot4 growdrum')
const makeRoute=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.startsWith('!')?x.slice(1):x.includes(':')?x:'marrow:'+x)
const rescue=makeRoute('@green @woods !wood @green @market @pass @mine !ore !ore deep:descend deep:out deep:props deep:props deep:bell deep:descend deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:down deep:down deep:jack deep:lift deep:out @pass @market @green @inn deep:kin @green @market @pass @mine deep:deposition deep:descend deep:down deep:down deep:down deep:down deep:record deep:out deep:accord @pass @market @green @inn deep:ena @green @market @pass @mine @under @bone @mrRib rusk visit')
const caravan=[entry,q('@mrTongue'),form('slot0 growbark back slot1 growhooks back slot2 growreed back faces save0'),
  q('rent0 @mrWhite climb @mrDream @mrEyes @mrCataract share thread @mrTongue swallow @mrSea learn'),
  form('slot0 growvelvet back slot1 growfins back slot3 growantlers back faces save2'),
  q('thread @mrTongue rent2 swallow @mrSea sink share thread @mrTongue breathe @mrKite learn'),
  form('slot3 clear back slot0 growsail back slot2 growteeth back faces save1'),q('thread @mrTongue rent1 breathe @mrKite'),
  blue,q('share thread compact')]
export const tests=[
  {name:'the barb',steps:[entry,q('@mrScar hunt guard guard release')],check:c=>c.f.results[0]==='released'&&c.done('marrow:mercy')},
  {name:'an eight hour head start',steps:[entry,q('@mrScar hunt charm rest hunt')],check:c=>c.f.hunt.turn===0&&c.f.hunt.trust===0&&c.hp===c.maxHp},
  {name:'the last name',steps:[q('@green @market'),'buy:ink',q('@pass @mine @under @bone @mrRib'),stair,q('hunt guard guard step0 release')],check:c=>c.f.results[2]==='released'&&!c.has('ink')},
  {name:'show of hands',steps:[entry,chapel,q('hunt step2 step1 release')],check:c=>c.f.results[5]==='released'},
  {name:'a hook and a latch',steps:[rescue,makeRoute('@bone @under @mine fitting end2 brace2 try @pass @market @quay fitting end1 brace1 try @market @green fitting end0 try @inn crew @green @market @pass @mine first')],check:c=>c.done('marrow:rota') && c.has('mrKnot') && c.f.caseHistory.every(x=>x==='fit')},
  {name:'share the work',steps:[rescue,makeRoute('@bone @under @mine fitting partner @pass @market @quay fitting partner @market @green fitting partner @inn change @green @market @quay first daywork')],check:c=>c.done('marrow:kitchen') && c.has('mrTin')},
  {name:'world traits',steps:[entry,form('slot0 growbark back slot1 growfists back slot4 growdrum'),q('abroad @bone @under @mine'),makeRoute('deep:descend deep:scrape deep:out')],check:c=>c.trait('might')===3 && c.trait('guard')===1 && c.has('deepRind',2) && c.rank('heart')>=1},
  {name:'quilted boots',steps:[makeRoute('@green @market buy:cloth buy:cloth buy:wood @pass @mine !ore !smelt'),makeRoute('@under @bone @mrRib @mrTongue swallow @mrPot'),cook('01'),cook('0013'),makeRoute('thread bench cutmrBoot materialcloth finishcloth wear:mrBoot')],check:c=>c.trait('vigor')===2 && c.trait('speed')===2},
  {name:'first prayer',steps:[caravan,q('workshops')],check:c=>c.done('marrow:small') && c.f.history.length===3 && c.has('wood',3)},
  {name:'nine roads asleep',steps:[caravan,q('abroad @bone carry road11 roads stay'),
    ['11','12','22','20','00','01','10','02','21'].map(id=>q('rest rest rest carry road'+id+' wake'+(Number(id[1])+1))),
    q('rest rest rest carry road11 wake0 rest rest rest carry road11 wake0')],
    check:c=>c.done('marrow:carried')&&c.done('marrow:atlas')&&c.has('mrAtlas')&&c.at==='bone'&&c.f.walks.length===9&&c.f.abroad&&c.f.parts[0]==='sail'},
  {name:'old river',steps:[kingdom,q('yard collarDoor')],check:c=>c.at==='mrDoor' && c.done('marrow:yard') && c.done('marrow:dog') && c.has('mrHome')},
  {name:'leave by the orchard',steps:[kingdom,q('field')],check:c=>c.at==='woods' && c.done('marrow:concord')},
  {name:'A note in the wool',steps:[kite,q('@mrSail @mrMeadow learn'),form('slot3 growrose'),q('fleece hunt muffle guard release thread @mrScar @mrNursery raise4')],check:c=>c.f.pet===4&&c.f.results[4]==='released'&&c.has('mrWool')},
  {name:'A second seat above the chimney',steps:[postFlight,q('glide @mrSail @mrMeadow learn'),form('slot3 growrose'),q('fleece @mrSail @mrKite @mrChimney learn'),form('slot1 growwings'),q('whistle peep confess down @mrTongue breathe @mrKite @mrChimney tandem sling sling')],check:c=>c.done('marrow:ida')&&c.f.letter==='together'&&c.at==='mrNest'},
  {name:'school flight',steps:[postFlight,form('slot2 growbeak'),q('blow postbox')],
    check:c=>c.done('marrow:school') && c.done('marrow:cough') && c.f.letter==='delivered'},
  {name:'two coats',steps:[entry,form('slot0 growbark back slot1 growfists back slot3 growthorn back faces save0'),q('abroad @bone @under @mine'),'ore',q('split @under @bone @mrRib'),form('human'),form('faces wear0')],check:c=>c.has('ore',6) && c.f.parts[1]==='fists' && !c.f.abroad},
  {name:'brace and cut',steps:[entry,form('slot1 growfists back slot2 growteeth back slot3 growthorn'),q('@mrScar hunt guard bite bite')],check:c=>c.f.results[0]==='slain'},
  {name:'nursery',steps:[entry,hunter,q('@mrScar hunt'),calm,q('rest @mrPearl hunt'),calm,q('rest thread @mrTongue @mrWhite hunt'),calm,q('thread @mrScar @mrNursery raise0 raise1 raise2')],check:c=>c.done('marrow:garden') && c.f.pet===2},
  {name:'five bowls',steps:[gut,q('@mrPot'),cook('01'),cook('0013'),cook('211'),cook('0012'),cook('023'),q('mess')],check:c=>c.done('marrow:chef')},
  {name:'the charter road',steps:[dock,q('load0 load1'),run,q('load2'),run,q('load3 load4'),run,q('load5'),run,q('@mrPot @mrTable depart lane lane')],check:c=>c.done('marrow:raft') && c.at==='mrTable'},
  {name:'lost hand',steps:[entry,chapel,q('caller thread @bone @under @still'),'after:cross','marrow:hand','after:leave',q('@under @bone @mrRib @mrTongue @mrWhite climb answerHand')],check:c=>c.done('marrow:letter') && c.has('afterMinute')},
  {name:'clockmaker',steps:[entry,chapel,q('@mrDream @mrEyes @mrCataract ib learn'),form('slot0 growmirror'),q('@mrEyes seeBell seeNeedle seeBoat @mrCataract window thread @mrTongue @mrWhite petition @mrPump'),pump,q('mode1 drop02 pour01 start mode2 drop12 drop10 drop10 drop10 start')],check:c=>c.has('mrLens') && c.done('marrow:engine')},
  {name:'the cistern',steps:[gut,q('@mrSea learn @mrNook learn spin @mrSea'),form('slot1 growfins'),q('sink learn'),form('slot2 growgill'),q('jet stop pulse stop signalmrLeft')],check:c=>c.at==='mrLeft' && c.f.stops.length===2}
]
