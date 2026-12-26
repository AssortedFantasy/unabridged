const f=text=>text.split(' ').map(x=>'frontier:'+x)
const frost=['go:green','go:market','go:pass','go:high','go:frost','frontier:enter']
const steppe=['go:green','go:vine','go:steppe','frontier:enter']
const red=['go:green','go:woods','go:fell','go:red','frontier:enter']
const fire=f('valve valve bellows bellows valve valve')
const isolated=[steppe,f('ground stake field goI4 ground settle welcome welcome field roll roll roll train rations checkI4 field')]
// Break Ward's road pledge. Osel witnesses the truce even with the entire
// company away in the trenches. The pledge travels with the host court.
const surety=[red,f('ground stake field diplomacy meet4 gift listen treat diplomacy meet1 listen listen listen mediate4 field goB5 war invest field diplomacy meet4 pledgebows')]
// Walk the nine rows alternately east and west. Carry the seal out of G7,
// set down the last two accounts on the south bank and go home through E5.
const acreRows=[
  'F1 G1 H1 I1','I2 H2 G2 F2 E2 D2','C3 D3 E3 F3 G3 H3 I3','I4 H4 G4 F4 E4 D4 C4 B4',
  'A5 B5 C5 D5 E5 F5 G5 H5 I5','H6 G6 F6 E6 D6 C6 B6 A6','A7 B7 C7 D7 E7 F7 G7',
  'F8 E8 D8 C8 B8 A8','A9 B9 C9 D9 E9','E8 E7 E6 E5'
]
const atPost={I2:fire,F3:f('needle1 needle2 needle3'),F4:f('longway'),C4:f('pull0 pull2'),
  H5:f('lift02 lift01 lift21 lift02 lift10 lift12 lift02'),E7:f('water water water wedge draw'),
  F7:f('stand'),G7:f('carry'),C9:f('writ'),D9:f('layer0 layer1 layer2 draw')}
const survey=acreRows.map((row,j)=>['rest',row.split(' ').map(tile=>['frontier:go'+tile,
  j===9?[]:tile==='F8'?f('ground free field'):atPost[tile]?[f('ground post'),atPost[tile],f('field')]:[]])])
const canal=[frost,f('ground stake field works water flowD2 source field goD2 works water flowC3 field goC3 works water flowB4 field goB4 works water flowA5 field roll roll roll roll')]
const union=[
  'path:past','path:pastcourt','wear:pathRing','go:green','go:market','buy:salt','buy:salt','buy:wood','go:green','go:vine','go:steppe','frontier:enter',
  f('ground stake gather field train bringsalt stocksalt stocksalt train bringcane stockwood train buytools letters letters field works bridge roadI4 field goI4 ground settle gather field works sites makehostel field works roadI3 field goI3 ground settle gather field assembly crownparish field works sites makechapel field works roadI2 field goI2 ground settle gather roll'),
  f('train bringgrain stockbread stockbread train labour labour field diplomacy meet1 gift sponsor listen treat league diplomacy meet2 gift sponsor listen treat league field roll'),
  f('train letters letters field diplomacy meet3 gift sponsor treat league diplomacy meet4 gift sponsor listen listen treat league field assembly finishconcord')
]
const fair=[steppe,f('borough unfold hitches ply0 windup windup windup ply3 winddown winddown winddown borough haulH5 squares aimG5 haulH4 haulG4 haulF5 haulF6 haulG6 hitches ply1 ply2 ply4 ply5 borough square firstFair')]
export const tests=[
  {name:'A Landing back at the gate pays the short fare',steps:['go:green','go:market','buy:salt','buy:salt','go:green','go:vine','go:steppe','frontier:enter',
    f('ground stake field train bringsalt stocksalt stocksalt train craft exportfrontGlass field works strip sites makeboat field goH5 goG5 goF5 goF4 ground post'),'rest','frontier:landing'],
    check:c=>c.done('frontier:port')&&c.has('frontGlass')&&c.hp===20},
  {name:'Ward and Osel speak at the white parliament',steps:[red,f('ground stake field diplomacy meet4 gift listen diplomacy meet1 listen listen listen listen field goA6 goA7 goA8 goA9 goB9 goC9 ground post plead')],check:c=>c.done('frontier:white')},
  {name:'A local vote preserves the Ward garden',steps:['go:green','go:market','buy:ink','buy:ink','go:green',red.slice(1),
    f('ground stake field train bringclues stockink stockink train field diplomacy meet4 gift listen listen treat field goA6 ground settle field goB6 ground annex')],
    check:c=>c.done('frontier:vote')&&c.f.courts[4].faith===1&&c.f.land[c.f.i].site==='garden'&&c.f.land[c.f.i].pop===3&&c.f.land[c.f.i].wall===1},
  {name:'Both roads for the bows',steps:[surety,f('field roll roll diplomacy meet1 volunteer')],check:c=>c.done('frontier:witness')&&c.f.courts[1].terms==='friend'&&c.f.courts[4].terms==='friend'&&c.f.arm.bows===0&&c.f.infamy===1},
  {name:'Collect the sureties abroad',steps:[surety,f('field out'),'rest',f('enter goB5 goC5 goD5 goE5 goF5 goG5 goG4 goG3 goG2 roll roll diplomacy meet4 repatriate')],check:c=>c.done('frontier:witness')&&c.f.arm.bows===1&&c.f.arm.foot===2&&c.f.courts[4].terms==='peace'},
  {name:'Change sides at the border',steps:[surety,f('war truce')],check:c=>c.f.courts[1].surety.status==='lost'&&c.f.arm.bows===0&&c.f.arm.foot===2&&!c.f.land.some(h=>h.siege)&&c.f.land[c.f.courts[1].seat].unit===4},
  {name:'A treaty under the wheels',steps:[fair,f('borough legation board4 hitches winddown borough legation board1 pactroad hitches winddown borough legation board3 borough haulH5 haulH4 haulG4 haulF5 haulE5 haulD5 hitches windup windup borough legation board2 borough layover haulD4 haulC4 haulB5 haulB6 haulC6 legation pactsafe')],check:c=>c.f.courts[4].terms==='friend'&&c.f.courts[1].terms==='friend'&&c.has('frontMantle')&&c.done('frontier:parliament')},
  {name:'The seventh house',steps:[fair,f('lawhaven project field train rations field roll')],check:c=>c.done('frontier:camp')&&c.done('frontier:haven')&&c.f.fair.stops.length===1&&c.has('frontLatch')},
  {name:'The stork stays aboard',steps:[steppe,f('borough unfold haulH5 haulG5 haulF5 haulE5 haulD5 haulC5 haulB5 haulA5 reverse')],check:c=>c.has('frontYoke')&&c.at==='ploverF5'},
  {name:'A roving court',steps:[fair,f('lawmarket project field roll')],check:c=>c.done('frontier:market')&&c.f.bag.voice>5},
  {name:'Roads from the square',steps:[fair,f('lawmobile project')],check:c=>c.done('frontier:mobile')&&c.f.land[c.f.fair.centre].bridge},
  {name:'War voids a water licence even before muster',steps:[red,f('ground stake field goB5 works water licence flowA5 field diplomacy meet4 war truce field works water licence shutter')],check:c=>c.f.turn===0&&c.f.waterRights.length===1&&c.f.cuts[c.f.i].shut&&c.f.bag.silver===0},
  {name:'Four seals',steps:union,check:c=>c.has('frontSeal')&&c.done('frontier:concord')},
  {name:'The winter ember',steps:[steppe,f('ground stake evidencefire field works roadI4 field goI4 ground settle evidencefire field works roadI3 field goI3 ground settle evidencefire field assembly claims inquest1 enactwarm')],check:c=>c.f.acts.warm&&c.f.testimony.fire.length===3},
  {name:'Fire and ice',steps:[frost,f('ground stake field goF1 ground evidenceice field goG1 ground evidenceice field assembly claims inquest2 enactquiet')],check:c=>c.f.acts.quiet&&c.f.land[c.f.home].banks},
  {name:'An apprentice abroad',steps:['path:past','path:pastmill','path:traincraft','path:takejoin',steppe,
    f('ground stake field people letters invitepath field works strip sites makeyard field train practice field roll roll people guest0 swear')],
    check:c=>c.f.people[0].sworn&&c.f.people[0].key==='path'},
  {name:'Return a loan',steps:[steppe,f('ground stake field train pieces stockknife field roll train recall')],check:c=>c.has('knife')&&!c.f.land[c.f.i].display&&c.f.bag.shot>=4},
  {name:'Canal',steps:canal,check:c=>c.done('frontier:canal')&&c.has('frontChain')},
  {name:'Four doctrines',steps:[steppe,f('ground stake roll roll')],check:c=>c.f.land.some(h=>h.tunnels?.length)&&c.f.land.some(h=>h.spent)&&c.f.land.some(h=>h.flag===4&&h.site==='chapel')&&c.f.land.some(h=>h.quay)},
  {name:'Stop the flying column',steps:[steppe,f('ground stake field diplomacy meet2 tactics divert field roll')],check:c=>!c.f.land.some(h=>h.spent)},
  {name:'Foreign customer',steps:[steppe,f('ground stake field diplomacy meet3 gift tactics subscribe field roll')],check:c=>c.f.regimes[3].supplied&&c.f.bag.ore>=2},
  {name:'Powder',steps:[red,f('ground stake field train bringshot stockknife train buytools field army raisebows raisebows raisebows field goB5 war invest mantlet battery roll war mantlet battery honour')],check:c=>c.done('frontier:breach')},
  {name:'Ten witnesses and the walking sheets',steps:[frost,survey,f('ground carrymere')],check:c=>c.has('frontCup')&&c.has('frontAtlas')&&c.has('frontSpur')&&c.f.solved.length===10},
  {name:'A brick unpacks to its original salt',steps:[steppe,f('train craft exportfrontBrick train bringsalt stockfrontBrick')],check:c=>c.f.bag.salt===2&&!c.has('frontBrick')&&!c.state.xp.craft},
  {name:'A disconnected settlement goes hungry beside a full train',steps:[isolated,f('roll')],check:c=>c.f.view===c.f.i&&c.f.land[c.f.i].pop===2&&c.f.bag.grain>=3&&c.f.refugees===1},
  {name:'Feed the isolated acre before the roll',steps:[isolated,f('ground ration roll')],check:c=>c.f.view===c.f.i&&c.f.land[c.f.i].pop===3&&!c.f.refugees},
  {name:'Offshore',seed:11,steps:[red,f('goA6 goA7 goA8 goA9 goB9 ground post stand field goC9 goD9 ground post'),fire],check:c=>c.done('frontier:noon')&&c.done('frontier:oven')},
  {name:'The warning',steps:[red,f('goB4 goC4 ground post pull0 pull2')],check:c=>c.done('frontier:bells')&&c.f.land.filter(h=>h.wonder).every(h=>h.known)},
  {name:'Deep water grain',steps:[steppe,f('goH5 ground post lift02 lift01 lift21 lift02 lift10 lift12 lift02 field roll')],check:c=>c.done('frontier:boat')},
  {name:'The little sun',steps:[steppe,f('goI4 goI3 goI2 ground post valve bellows rake'),fire,'frontier:sun2'],check:c=>c.done('frontier:oven')&&c.f.sluice===1},
  {name:'Manoeuvres',steps:[red,f('ground stake field goB5 war invest battery roll war retreat')],check:c=>c.f.land[c.f.i].scar>=2&&!c.f.land[c.f.i].siege},
  {name:'First roll',steps:[frost,f('ground stake gather field people letters invitelocal field roll out'),'rest','frontier:enter'],
    check:c=>c.f.turn===1&&c.f.people[0].age===1&&c.done('frontier:camp')},
  {name:'Charter',steps:[steppe,f('ground stake field goI4 ground settle field goI3 ground settle field assembly crownparish')],
    check:c=>c.done('frontier:nation')},
  {name:'Witnesses',steps:[red,f('diplomacy meet4 gift diplomacy meet3 gift field survey ages survey row5 viewA5 field train bringgrain stockbread')],
    check:c=>c.f.courts[4].stage===1&&c.f.courts[3].stage===1}
]
