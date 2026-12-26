export const m=s=>s.split(' ').map(k=>'monk:'+k)
export const door=['go:green','go:woods','go:fell','go:red','go:mkHall','monk:join']
export const study=[
  [m('step0 even even right left left right'),m('step1 left right left right left right right right'),m('step2 left right right left left right right left left right')],
  [m('water0 run01 run12 run20 run12 run01 run12 run20'),m('water1 run01 run12 run20 run12 run20 run12 run01 run12 run20'),m('water2 run03 run32 run03 run21 run32 run03 run12')],
  [m('ring0 cw0 cw0 cc1 cw2 cw2'),m('ring1 cc1 cw2'),m('ring2 cw0 cw0 cw1 cw1 cw2 cw2')]
]
export const arts=(n=1)=>['mkSteps','mkBath','mkWheel'].map((k,i)=>['go:'+k,study[i].slice(0,n),'go:mkHall'])
export const all=[door,arts(3)]
export const tests=[
  {name:'the three teachers',steps:all,check:c=>c.done('monk:dark')&&c.f.texts.length===3&&c.has('mkPole')},
  {name:'walk away mid lesson',steps:[door,'go:mkSteps',m('step0 left right back back'),'go:mkHall','rest','go:mkSteps',study[0][0].slice(1)],check:c=>c.f.depth[0]===1&&!c.f.game}
]

export const ladder=[
  m('vow wearfew'),'go:mkYard',m('twig post draw ask'),'go:mkHall',
  m('vow wearopen'),'go:mkYard',m('boat draw ask post draw ask rightward'),'go:mkHall',
  m('vow wearstone'),'go:mkYard',m('skin word ask post'),'go:mkHall'
]
tests.push({name:'three vows and a place by the window',steps:[door,arts(2),ladder],check:c=>c.done('monk:vowed')&&c.done('monk:mirror')})
export const masters=[all,['mkSteps','mkBath','mkWheel'].map((k,i)=>['go:'+k,'monk:tell'+i,'go:mkHall'])]
export const descent=m('wood dig1 dig3 dig1 dig4 dig6 dig7 dig6 dig4 dig5 dig4 dig2 dig0 lift cloak lighten')
export const thaw=m('thaw send0 send2 send1 bypass0 send0 bypass2 moon river')
export const testimony=m('ask0 ask1 ask2 record4 record2 record3 record1 record0 lodge')
export const far=[['go:red','go:mkPit'],descent,['go:red','go:frost','go:mkHorn'],thaw,['go:frost','go:red','go:glass','go:mkStand'],testimony,m('judge ask leftward word post ask word anon'),['go:glass','go:red','go:mkHall']]
export const lumber=['go:green','go:market','buy:wood','go:green','go:inn']
export const relics=[lumber,masters,far]
tests.push(
  {name:'Lilt teaches the other half only once',steps:[door,'go:mkSteps',study[0][0],'go:mkHall','go:mkYard',m('twig strike rightward strike'),
    'go:mkHall',m('vow wearopen'),'go:mkYard',m('twig post draw ask'),'go:mkHall',m('vow wearfew'),'go:mkYard',m('twig post draw ask')],
    check:c=>!c.f.game&&c.f.won.twig==='body'&&c.f.kept.join()==='open'&&c.f.answers.join()==='twig'&&!c.state.xp.heart},
  {name:'the three shadows',steps:relics,check:c=>c.done('monk:fifth')&&c.done('monk:song')&&c.done('monk:thaw')},
  {name:'miners on the brake',steps:[door,'go:mkSteps',study[0],m('tell0'),'go:mkHall','go:red','go:mkPit',m('cage dig1 dig3 dig1 dig4 dig6 dig4 dig5 dig4 dig2 dig0 lift beck rightward ask post draw ask pay shift')],check:c=>c.f.roads[0]==='turn'}
)



export const school=['go:mkYard','go:mkFerry',
  m('bridge pupil0 admit0 pupil1 admit1 pupil2 admit2 pupil0 assign1 pupil1 assign0 pupil2 assign2 tide'),
  m('pupil0 crew1 pupil1 crew0 answer pupil0 crew1 pupil2 crew2 answer pupil1 crew0 pupil2 crew2 answer tide'),
  m('pupil0 crew1 pupil1 crew0 pupil2 crew2 answer tide pupil0 assign0 pupil1 assign1 pupil2 assign1 tide'),
  m('pupil0 care1 roll pupil1 care0 roll pupil2 care1 pass schoolpay'),'go:mkYard','go:mkHall']
tests.push({name:'the other oar',steps:[door,arts(2),school],check:c=>c.has('mkBoat')&&c.has('mkBook')&&c.f.scholar===2})
export const bedside=m('vow wearopen texts wearguest fifth knock hear0 hear1 hear2 put0 put1 put2 put1 liftbed bast word verse ask post draw post')
tests.push(
  {name:'a hundred years of water',steps:[relics,bedside,m('novice post leftward word verse rightward ask post leftward post bed up honey'),
    'go:red','go:glass','monk:free2','go:red','go:frost','monk:free1','go:high','go:pass','go:market','go:quay','monk:free0','go:market','go:green','go:inn',m('free3 supper'),'go:green',m('plant room')],check:c=>c.done('monk:room')&&c.at==='mkHall'},
  {name:'let the cord go',steps:[relics,ladder,bedside,m('loose walk')],check:c=>c.done('monk:walk')&&c.f.vow==='none'&&c.at==='red'},
  {name:'sight of a stranger',steps:[all,'monk:see','go:red','go:fell','go:woods','monk:touch','go:fen','monk:feet','monk:touch','go:woods','go:green','go:inn','monk:touch'],check:c=>c.f.texts.includes('salt')}
)
tests.push(
  {name:'the staff and the verge',steps:[door,'go:mkSteps',study[0][0],'go:mkHall','go:mkYard',m('twig strike rightward strike')],check:c=>c.f.won.twig==='body'},
  {name:'stone beats paper at the model',steps:[door,'go:mkBath',study[1],m('tell1'),'go:mkHall','go:mkWheel',study[2][0],'go:mkHall',m('vow wearopen texts wearguest'),'go:red','go:frost','go:mkHorn',m('thaw send0 send2 send1 bypass0 send0 bypass2 snow ask verse post ask summit broth')],check:c=>c.f.won.sluice==='mind'&&c.f.roads[1]==='summit'},
  {name:'a witness at Stillwater',steps:[door,'go:mkWheel',study[2],m('tell2'),'go:mkHall','go:red','go:glass','go:ruin','go:court','go:still','monk:dead','go:court','go:ruin','go:glass','go:mkStand',testimony,m('affidavit name')],check:c=>c.f.won.judge==='law'&&c.f.roads[2]==='named'}
)

export const roadStart=[door,arts(2),school,'go:mkYard','go:mkFerry','go:mkLong','monk:circle','go:red',
 m('teacher meet0 hands show0 show1 show2 show2 roadstyle2 station roof2 labour'),'go:mkLong']
tests.push(
 {name:'a village call releases an exhausted cook',steps:[door,arts(),'go:mkYard','go:mkFerry',school[2],
   m('pupil0 crew1 pupil1 crew0 answer pupil0 assign3 pupil0 crew1 pupil2 crew2 answer tide')],
   check:c=>c.f.boat[0].tired===2&&c.f.rice===4},
 {name:'the pupils teach one another and carry the signals on',steps:[roadStart,'go:mkFerry',
   m('tide tide pupil0 pair1 roll pupil1 pair2 roll pupil2 pair0 roll'),'go:mkLong',
   m('lineboard runtrip0 signal0'),c=>{
     const g=c.f.line.work
     if(g.boxes||!g.shelter||c.f.boat[0].skill[2]!==2)throw Error('Ferry pair failed to unload the chair')
     return 'monk:relief'
   },'go:mkLong',m('lineboard runtrip0 signal1'),c=>{
     if(c.f.line.work.left<14)throw Error('Flying change lost time')
     return 'monk:relief'
   },'go:mkLong',m('lineboard runtrip0 move1 roadreply1 signal2')],
   check:c=>c.f.line.work.shelter&&c.f.line.work.belief>=3}
)
export const firstPassenger=[m('lineboard runtrip0 move2 roadreply0 move0 station roof1 labour move2 station roof0 labour'),
 'go:woods','go:fell','go:red','go:mkLong']
export const examPassenger=[m('lineboard runtrip1 move0 roadreply0 move2 move0'),'go:high','go:frost','go:red','go:mkLong']
export const estranged=[m('lineboard runtrip2 move2 move0 roadreply0 move2 move0'),'go:green','go:woods','go:fell','go:red','go:mkLong']
export const longYear=[roadStart,firstPassenger,examPassenger,estranged]
tests.push(
 {name:'a paid chair on both roads',steps:longYear,check:c=>c.f.line.report.length===3&&c.has('mkLetter')&&c.f.line.staff[0].served.length===3},
 {name:'weathered the rope house',steps:[roadStart,'go:red',m('station bed leavehouse'),'go:mkLong',m('lineboard runtrip1 relief')],check:c=>c.has('iron',2)&&!c.f.line.work}
)

export const lastPassenger=[m('place0 stay0 years place0 returning1 lineboard lastroad move2 move2 move2 move2 roadreply0 move2 move2 move2 move2'),'go:mkLong']
tests.push(
 {name:'take the chair yourself',steps:[longYear,lastPassenger,m('linemap duty duty register term1 practice')],check:c=>c.done('monk:law1')&&c.has('mkBench')&&c.maxHp===25},
 {name:'short chair and remote house',steps:[roadStart,'go:red','go:fell','go:woods','go:green',m('teacher meet1 hands show2 show0 show2 show2 show2 roadstyle1')],check:c=>c.f.line.staff[1].lesson===1}
)

const attend=i=>c=>{
 const g=c.f.rota,r=g.visits[i]
 return 'monk:'+(g.done[i]>=1+Number(!r.timely)+Number(!r.heard)?'skipvisit':'home'+i)
}
const mill=['path:past','path:pastmill','path:traincraft','path:takejoin']
const bothNeighbours=[roadStart,firstPassenger,examPassenger,m('lineboard runtrip3 move2 move2 roadreply0 move2 move2 move2'),'go:woods','go:fell','go:red','go:mkLong',m('secondshift')]
tests.push(
  {name:'two households on the green return the favour',steps:[bothNeighbours,m('give0 home2 home0 home2 skipvisit skipvisit skipvisit agree1'),'go:red','go:fell','go:woods','go:green',m('aftercare0 aftercare2'),'go:woods','go:fell','go:red','go:mkLong',m('lineboard runtrip2 move2 move2 roadreply0 move2 kin0 kin2')],check:c=>c.f.line.work.used.join(',')==='0,2'},
  {name:'the new chair frees a pencilled neighbour',steps:[mill,longYear,m('secondshift skipvisit skipvisit give1 chairfor1 skipvisit')],check:c=>c.f.rota.done[1]===1&&c.f.rota.slots[2].pair[0]===-1&&c.f.rota.leave===1},
  {name:'hear the households on the second shift',steps:[mill,longYear,m('linemap duty duty register secondshift cover'),attend(0),attend(2),attend(1),attend(0),attend(2),attend(1),m('agree0'),'go:red','go:fell','go:woods','go:green','monk:aftercare0','go:market','monk:aftercare2','go:pass','monk:aftercare1'],check:c=>c.done('monk:homeward')&&c.f.rota.out.every(n=>n===1)},
  {name:'a late visit cannot undo a lost job',steps:[longYear,m('linemap duty duty register secondshift skipvisit skipvisit skipvisit skipvisit skipvisit skipvisit redo skipvisit agree1'),'go:red','go:fell','go:woods','go:green',m('aftercare0 newvisit0')],check:c=>c.f.rota.out[0]===3&&c.f.rota.done[0]===0}
)
