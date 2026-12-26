import {fleetScene} from './fleet.mjs'
const path=(...a)=>a.map(x=>x.startsWith('@')?'go:'+x.slice(1):'reef:'+x)
const start=path('@green','@market','@quay','@coast','@rim','@jade','@reef','lee')
const tides=path('bell','bell','bell','bell')
const reign=[tides,path('@reefMask','heir0','crown','@reef')]
const work=(i,kind)=>path('row'+Math.floor(i/4),'plot'+i,'make'+kind)
const trip=(j,end='visit')=>path('sail'+j,'lane1','shade','lane1','escort','lane1','strip','lane1','flag','lane1','ancestor',end)
const guide=[start,path('@reefWalk','@reefLedger','count','visit1','rentpress','@reefMask','@reef','@reefJetty','send1')]
const sold=[guide,trip(0,'ransom'),'reef:visit']
const payroll=[['path:past','path:pastcell','path:trainguile','path:takesalt'],start,path('@reefJetty','night','sail0','lane1','shade','lane1','escort','lane1','strip','lane1')]
const pact=(j,key)=>[trip(j),path('@reefMoot','sit'+j,key,'leave','@reefJetty')]
const war=[start.slice(0,-1),'reef:deep',tides,path('@reefMask','heir0','crown','@reef','bell','bell','bell','@reefJetty'),
  pact(0,'fund'),pact(1,'abolish'),pact(2,'air'),path('@reefMoot','truce','@reefJetty')]
const dew=n=>Array(n).fill('reef:mist')
const force=path('force','force')
const sow=(i,k)=>[path('bed'+i,'replace','plant'+k),force]
const hybrid=(a,b)=>[dew(4),sow(0,a),'reef:wheel',sow(1,b),path('wheel','bed0','graft1','wheel')]
const harvest=k=>[dew(2),sow(0,k),'reef:pluck']
const lantern=[start.slice(0,-1),path('deep','bell','@reefWheel','botany','bed1','plant00'),force,path('graft2','wheel'),dew(2),path('bed3','plant11'),force,path('graft4','wheel'),dew(2),sow(3,'12'),path('pluck','@reef')]
const orchard=[start,path('@reefWheel','botany','bed1','plant11','wheel'),
  hybrid('00','11'),hybrid('00','22'),hybrid('11','00'),hybrid('11','22'),hybrid('22','00'),hybrid('22','11'),
  path('nursery','louse'),['00','01','02','10','11','12','20','21','22'].map(harvest),path('@reef','@jade','lab')]
export default [
  {name:'A guide reserves a seat before launch',steps:guide,check:c=>fleetScene(c).includes('crew 4 · hold 0/1')&&c.f.passenger?.kind==='kin'&&!c.f.trip},
  {name:'A paid crew drives out its own patron',steps:[start.slice(0,-1),path('deep','@reefWalk'),work(3,'shrine'),path('@reefLedger','count','visit1','rentpaid','@reefMask','heir1','peace','backer','kin','@reef','bell','@reefBridge','glass','@reef','bell','bell','bell','@reefMask','heir0','crown','drive')],check:c=>!c.f.feud.length&&c.f.rep[1]===-1&&c.f.honor===8},
  {name:'All four improvements on a barge by lantern light',steps:['path:past','path:pastchart','wear:pathRule',lantern,'wear:reefLamp','go:reefWalk',work(3,'yard'),path('@reef','bell','bell','@reefJetty','armdart','armlocker','armsail','armplate','rig1','sail1')],check:c=>{const t=c.f.trip;return t.map&&t.hull===8&&t.wind===4&&t.cap===5&&t.arms===2}},
  {name:'The chart outlasts the pearl',steps:[path('@green','@woods','@fen','@fenLock'),['fen:in','fen:west','fen:east','fen:out','fen:sea','go:fenMouth','fen:open','wear:fenPearl'],path('@fenLock','@fen','@woods'),start,path('@reefJetty'),pact(2,'fen'),'reef:sail1'],check:c=>!c.has('fenPearl')&&c.f.trip.map&&c.f.trip.hull===4},
  {name:'Green iron after the lantern rescue',steps:[start.slice(0,2),'buy:iron',start.slice(2,-1),lantern.slice(1),'go:reefJetty',pact(0,'lamp'),pact(1,'forge')],check:c=>c.f.quests[0]==='rescue'&&c.f.quests[1]==='papers'&&!c.has('iron')&&!c.has('reefLamp')},
  {name:'Last on the roll and oldest in the room',steps:[['path:past','path:pastcell'],start,path('@reefMask','@reefLedger','count','visit1','@reefMask','heir1','peace','backer','kin','@reef'),reign,path('@reefMask','recall','lawcrews','heir0','canvass','kin','@reef','@reefWalk'),work(3,'horn'),path('@reef'),tides,path('@reefMask','heir3','crown')],check:c=>c.f.crown.name==='Spar'&&c.f.honor===4&&!c.f.feud.length},
  {name:'A tax before the wind',steps:[start.slice(0,-1),path('deep','@reefWalk'),work(7,'hut'),path('@reefLedger','count','visit7','renttax','@reefMask','@reef'),tides],check:c=>c.f.map[7].hurt&&c.f.map[7].family.refuse&&c.count('coin')===24},
  {name:'A stepmother and a second city',steps:[['path:past','path:pastcell'],start,path('@reefWalk','row0','plot2','haul','row0','plot3'),work(2,'shrine'),path('@reef','@reefMask','hear','answer0','@reef'),reign,path('@reefMask','hear','answer1','@reef','below','share'),reign,path('@reefMask','hear','answer0','@reef'),reign],check:c=>c.done('reef:memory')&&c.f.crown.line.includes('carver')},
  {name:'A sailor returns through a closed bridge',steps:[guide,path('@reef','@reefMask','@reefLedger','renttax','@reefWalk','@reef'),tides,path('@reefJetty','sail1','lane1','shade','lane1','escort','lane1','strip','lane1','fight','slip','slip','slip','lane1','ancestor','visit')],check:c=>!c.f.map[1].family.refuse&&c.f.map[1].family.rate==='free'&&!c.f.map[1].family.grief},
  {name:'The old board on a new door',steps:[sold,path('@reef','@reefWalk','row0','plot1','remove','makehut','@reef','@reefJetty'),trip(0,'free0').map(k=>k==='reef:escort'?'reef:loadcloves':k),path('visit','@reef','@reefMask','@reefLedger','berth0')],check:c=>c.done('reef:redemption')&&!c.f.banners.boats.length&&c.f.map[1].family.guide.kind==='home'&&c.f.map[1].family.rate==='paid'},
  {name:'cheap wages at the bridges',steps:[['path:past','path:pastfield'],start,path('@reefWalk','@reefLedger','count','visit1','rentpaid','@reefMask','lawcrews','heir1','backer','@reef'),tides,path('@reefMask','heir1','crown')],check:c=>c.done('reef:client')&&c.f.crown.house===1},
  {name:'living hostage',steps:[start,path('@reefWalk','@reefLedger','count','visit1','rentpress','@reefMask','@reef','bell','@reefJetty'),path('send1','sail1','lane1','shade','lane1','escort','lane1','strip','lane1','flag','lane1','ancestor','ransom','visit')],check:c=>c.done('reef:ransom')&&c.has('coin',26)},
  {name:'night money',steps:[payroll,path('soft','lane1','ancestor','visit')],check:c=>c.done('reef:payroll')&&c.has('coin',36)},
  {name:'fight for the wages',steps:[payroll,path('fight','slip','slip','slip','lane1','ancestor','visit')],check:c=>c.done('reef:payroll')&&c.f.hold[0]==='coins'},
  {name:'different ways round',steps:[start,path('@reefJetty','sail0')],check:c=>c.f.trip.course.every(row=>new Set(row).size===3)},
  {name:'lost surety',steps:[start,path('@reefWalk','@reefLedger','count','visit1','rentpress','@reefMask','@reef','@reefJetty','send1','sail1','abort')],check:c=>!c.f.trip&&!c.f.passenger&&c.f.rep[1]===0},
  {name:'hearth levy',steps:[['path:past','path:pastsiege'],start,path('@reefMask','@reefLedger','count','visit1','renttax','@reefWalk','@reef'),tides,path('@reefWalk','@reefLedger','force')],check:c=>c.done('reef:levy')&&c.f.banners.exiles===1},
  {name:'sail loft outfitting',steps:[path('@green'),'spin','spin','spin','go:market','buy:rope',path('@quay','@coast','@rim','@jade','@reef','deep','@reefJetty','loft'),'wear:reefStrap','reef:sail0'],
    check:c=>c.f.trip.wind===6&&c.trait('sail')===1},
  {name:'restore the wild grove',steps:[orchard,'reef:wild'],check:c=>c.has('reefLeaf')&&c.has('reefLamp')&&c.done('reef:wild')},
  {name:'a fen gardener',steps:[path('@green','@woods','@fen','@fenLock','@fenRafts'),'fen:cut','fen:boat',path('@fenLock','@fen','@woods','@green'),start.slice(1),path('@reefJetty','rig2'),trip(0,'raid'),path('aim','slip','shoot','slip')],check:c=>c.done('reef:privateer')&&c.f.chart===2},
  {name:'holding astern',steps:[start,path('@reefJetty'),trip(1,'raid'),path('slip','slip','shoot')],check:c=>c.f.trip.battle.hp===3&&!c.f.trip.battle.astern&&c.f.trip.hull===3},
  {name:'a fourth trade',steps:[orchard,path('tame','@reef','@reefWalk'),work(3,'college'),path('@reef','@reefJetty'),trip(1),trip(1),trip(1),path('@reef'),reign,path('@reefMask','heir0','teachpilot','kin','@reef'),reign,path('@reefMask','heir0','teachgunner','kin','@reef'),reign],check:c=>c.done('reef:memory')},
  {name:'the marching wall',steps:[war,trip(3,'teeth'),path('guard','aim','slip','shoot','slip','guard','aim','slip','shoot','@reef','@jade','seal','arch')],check:c=>c.at==='fenRafts'&&c.done('reef:seal')},
  {name:'second city',steps:[start,path('@reefMask','hear','answer0','@reef'),reign,path('@reefMask','hear','answer1','@reef','below','hide')],check:c=>c.f.songs===3&&c.done('reef:below')},
  {name:'long household',steps:[start,reign,reign,reign],check:c=>c.done('reef:dynasty')},
  {name:'all three houses',steps:[start,path('@reefMask','lawcrews','heir1','canvass','canvass','kin','@reef'),tides,path('@reefMask','heir1','crown','heir0','peace','kin','@reef','@reefJetty'),trip(2),trip(2),path('@reef'),tides,path('@reefMask','heir2','crown')],check:c=>c.done('reef:circuit')},
  {name:'shore engineering',steps:[start,path('@reefWalk'),work(3,'yard'),work(6,'hut'),path('row1','plot6','haul','row1','plot7','@reef','bell','bell','bell','@reefBridge','boil','boil','boil','log','log','log','canal','breakwater')],check:c=>c.f.canal&&c.f.breakwater},
  {name:'privateer',steps:[start,path('@reefJetty'),trip(1,'raid'),path('slip','guard','aim','slip','shoot','@reefMoot','sit1','trophy')],check:c=>c.done('reef:privateer')&&c.f.sunken[1]},
  {name:'full hold',steps:[start,path('@reefJetty','sail0','lane1','shade','lane1','loadcloves','lane1','loadsail','lane1','fight','slip','slip','slip','lane1','ancestor','sell','issue')],check:c=>c.f.wood===11&&c.has('coin',26)},
  {name:'A guide sold abroad closes the bridge',steps:sold,check:c=>c.f.map[1].family.refuse&&c.f.map[1].family.guide.where===0&&c.f.rep[1]===-2},
  {name:'One cargo for the safe conduct home',steps:[sold,trip(0,'free0').map(k=>k==='reef:escort'?'reef:loadcloves':k),'reef:visit'],
    check:c=>c.done('reef:redemption')&&!c.f.map[1].family.refuse&&c.f.map[1].family.guide.kind==='home'&&!c.f.hold.length}
]

