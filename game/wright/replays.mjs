import {energy} from './sites.mjs'
const play=(...parts)=>parts.flat(Infinity).join(' ').trim().split(/\s+/).map(s=>s.startsWith('@')?'go:'+s.slice(1):s.startsWith('.')?s.slice(1):s.includes(':')?s:'wright:'+s)
const start='@green @wrBench join'
const press='part1 forms formpedal fit'
const again=(i,k)=>'requests client'+i+' deliver .rest .rest reply'+k+' desk'
const city='@market @quay @free @spire @brass'
const toMarket='@green @market'
const handover='board build @green open '+again(0,0)
const several=(n,s)=>Array(n).fill(s)
const load=[start,'sweep shift shift',handover,several(7,'.spin'),several(6,'.bake')]
const clientRuns=[
  '@market buy:ore buy:iron buy:salt buy:salt buy:rope buy:rope buy:ink',
  'open patterns plan4 build',again(3,0),
  '@quay open patterns plan2 build',again(1,0),
  '@free open patterns plan6 build',again(6,1),
  '@quay @market @green @wrBench @wrWheel patterns plan1 build',again(2,0)
]
const trial='mill father clue0 clue1 clue2 clue3 clue4 bell bell pin pin catch replay testify desk patterns plan0 '+press+' build mill lock lease .rest .rest .rest return'
const extended=[
  '@wrBench sweep sweep sweep @green @market @pass @mine open patterns plan0 part2 formlow fit part5 formstrut fit build',again(4,1),
  '@pass @market @quay @coast open patterns plan3 part0 finish dressoil fit part1 finish dressoil fit build',again(5,0),
  '@quay @market buy:salt buy:gem buy:gem @pass @mine @under open patterns plan8 part5 forms formpad supply stockcloth fit build',again(7,1),
  '@mine @pass @market @green @wrBench sweep sweep sweep sweep @green .spin .spin @vine @orchard open patterns plan7',press,'part4 finish dresslap fit build',again(8,0),
  '@vine @free @spire @brass open patterns plan0',press,'part0 finish dressquiet fit part4 forms cycle formrunner fit part5 formstrut fit build',again(9,1)
]
const ivaTwin=[
  start,several(3,'sweep'),'board build @green open requests client0 deliver .rest reply0 traceOld',
  'part0 finish dressoil fit part1 finish dressoil fit part4 forms cycle formfan finish dressoil fit build requests client0 pair'
]
const vennTwin=[
  start,several(4,'sweep'),'@green .spin .spin .bake @market buy:iron buy:ore @green @wrBench @wrWheel',
  'patterns plan1 build requests client2 deliver .rest reply0 traceOld',
  'part0 forms formrail fit part1 forms formcrank supply stockwood fit part4 forms cycle cycle formpen supply stockcloth fit',
  'part5 forms formpad supply stockcloth fit build requests client2 chalk pair'
]
export default [
 {name:'A salt cord and the wrong stroke for Iva',steps:play(start,'@green @market buy:salt @green open board stroke part5 formtracer supply stocksalt fit build requests client0 adjust1 deliver'),check:c=>c.f.done.saw.original.stroke===1&&c.f.done.saw.original.parts[5].mat.id==='salt'&&c.f.rig.stroke===2&&!c.has('salt')&&!c.f.pack.length},
 {name:'Re-pin just the spare tackle',steps:play(start,'sweep sweep board build board build rack adjust0 rack1 adjust2'),check:c=>c.f.pack[0].stroke===2&&c.f.pack[1].stroke===0&&c.f.rig.stroke===1},
 {name:'Working quartz from the Delve',steps:play(start,'sweep @green .spin @market buy:iron buy:ore buy:rope @pass @mine stone:join stone:visit stone:book stone:section stone:inspect stone:glean open board part4 supply measure sortclarity stockstoneQuartz fit build install anchor haul'),check:c=>!c.has('stoneQuartz')&&c.f.yards.mine[0].rig.parts[4].mat.id==='stoneQuartz'&&c.count('wood')===6},
 {name:'A dry week keeps the turns from the rain',steps:play(start,'board part1 forms formstream fit build install anchor',several(17,'.rest')),check:c=>energy(c,c.f.yards.wrBench[0])===12},
 {name:'The morning shift replaces the turn spent on timber',steps:play(start,'board build @green @woods open install anchor site charter help',several(8,'.rest'),'.wood'),check:c=>energy(c,c.f.yards.woods[0])===9&&c.count('wood')===3},
 {name:'Maker’s inscription',steps:[play(start,'board'),{id:'wright:rename',answer:'Het goes up'},play('build @green open requests client0 deliver')],check:c=>c.f.done.saw.original.inscription==='Het goes up'},
 {name:'A second drive in the rain',steps:play(ivaTwin),check:c=>c.f.workmates.green&&c.f.done.saw.original.parts[4].form==='winch'&&c.done('wright:pairsaw')},
 {name:'An off-beat warning',steps:play(vennTwin),check:c=>c.f.workmates.wrWheel&&c.f.done.mill.fault.phase===1&&c.done('wright:pairmill')},

  {name:'Ten families, the accident and a new lease',steps:play(load,clientRuns,trial,extended),check:c=>c.has('wrBook')&&c.has('wrHand')&&c.done('wright:testify')&&c.done('wright:lease')},
  {name:'An interchangeable frame',steps:play(start,'board parts cut0 board folio record4 board plate prove board build rack strip parts bin copy0p0 build gear mount straptool wear:wrBlock'),check:c=>c.wears('wrBlock')&&c.trait('focus')>=1&&c.trait('craft')>=1&&!c.has('wood')},
  {name:'Coaches and accelerated shifts',steps:play(start,several(4,'sweep'),'board build install anchor site charter help @green @woods open patterns plan0 build install anchor .wood .wood desk patterns plan3 build install anchor @green open patterns plan3 build install anchor lines coachwoods'),check:c=>c.at==='woods'&&c.f.yards.woods.length===2&&c.f.shift},
  {name:'Fitted pair and recovery',steps:play(start,'sweep sweep board build gear mount strapcharm wear:wrBrooch desk board build gear mount straphead wear:wrCrown desk gear wearablehead detach desk rack strip desk bin scrap0'),check:c=>c.wears('wrBrooch')&&!c.has('wrCrown')&&c.count('wood')===2&&c.trait('luck')>=1},
  {name:'Beacon goods',steps:play(start,several(4,'sweep'),'@green .bake .bake @market buy:iron buy:ore buy:iron buy:ore open patterns plan1 build install anchor wind @green open board build install anchor dispatch surveymarket callsignal'),check:c=>c.count('ink')===2&&c.done('wright:dispatch')},
  {name:'Commission an instrument room',steps:play(start,'@green .bake @market buy:rope buy:rope buy:salt buy:salt open patterns plan4 build install anchor teach wind desk patterns plan9 plate'),check:c=>c.f.afterlight&&c.trait('lore')>=1},
]



