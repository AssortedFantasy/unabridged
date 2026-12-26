export const play=s=>s.split(' ').map(k=>k[0]==='@'?'go:'+k.slice(1):'fossil:'+k)
export const foot=play('@green @woods @fen @under @bone @fossilFoot meet')
export const trail=k=>play(('rideK rideK fill rideK rideK fill rideK').replaceAll('K',k))
export const tab=play('ride0 ride2 shoe ride2 ride2 tab down')
export const restore=play('rain pour0 pour0 pour0 pour0 call0 pour1')
export const farm=play('down farm pit0 birth0 birth2 yard pit2 birth1 birth3 yard flow0 flow0 flow0')
const sky=[foot,trail(0),restore,play('down'),trail(1),farm,play('quit basket hoist12 buried1 pour2 call1 pour1 call0 pour0 pour0 pour1 buried2 pour1 call1 pour2 pour2 pour2 pour2 down farm raft')]
const fly=s=>[...s].map(k=>'fossil:sail'+k)
const trip=s=>['fossil:load',fly(s),'fossil:deliver']
const history=s=>s.split(' ').map(k=>'history:'+k)
const lift=[foot,tab,trail(1),play('rain pour1 pour0 pour0 pour0 pour0 down tea house')]
const exchange=play('drop12 drop12 slide02 slide20 drop02 drop02 drop10')
// Three mixed climbs cover the fifteen beds. The first runs dry at Kite
// Grave, where the basket lets an unequipped rider resume with fresh water.
const survey=[
  foot,play('ride0 study0 ride1 study4 flip4 ride2 study6 ride2 study9 flip9 down basket hoist9 ride0 study13 down'),
  play('ride1 study1 ride0 study5 shoe ride2 study7 ride1 study10 fill ride0 study12 down'),
  play('ride2 study2 ride2 study3 fill ride2 study8 fill ride0 study11 tab ride0 study14')
]
export const tests=[
 {name:'Plum Brake and Kite Grave complete the survey',steps:survey,check:c=>c.done('fossil:beds')&&c.has('herb',2)&&c.f.ready&&c.f.after.includes(4)&&c.f.after.includes(9)},
 {name:'Stone stays in the lane where it fell',steps:[foot,trail(0),play('rain pour2 pour0 pour0')],check:c=>c.f.run.hp[1]===0&&c.f.run.pos[1]===2},
 {name:'A standing stone at the west gate',steps:[foot,tab,play('ride2 study2 down post ride1 ride1 fill ride1 study7 flip7 ride1 ride1 rain pour0 pour2 pour0 lead4 pour0 call3 pour0')],check:c=>c.f.home&&c.f.casts[0]&&!c.f.casts[2]},
 {name:'The old breakfast room',steps:[lift,exchange,play('drop02 drop10 drop02 settle witness heap meal')],check:c=>c.f.roof===0&&c.f.claim==='open'&&c.has('ore')},
 {name:'Rigging school',steps:[lift,exchange,play('settle')],check:c=>c.f.roof===1&&c.f.water===5},
 {name:'Lunch in the sky',steps:[lift,play('drop12 drop12 jack drop20 settle meal')],check:c=>c.f.roof===3&&c.has('fish',2)},
 {name:'A rubbing for the plain',steps:[lift,play('drop12 drop12 settle ride0 study0 down basket hoist13 varnish turn0 doneTurning')],check:c=>c.f.after[0]===0},

 {name:'Freight over the north wind',steps:[sky,trip('122'),play('wire0'),fly('1221'),trip('21'),trip('00012'),play('wire0'),fly('00000'),trip('101210')],check:c=>c.f.route.join('')==='0000'&&c.has('fossilCoat')},
 {name:'Other destinations',steps:[sky,trip('01222'),play('wire0'),fly('1221'),trip('012'),play('wire0'),fly('00000'),trip('1'),play('wire0'),fly('1'),trip('00111')],check:c=>c.f.route.join('')==='1111'&&c.done('fossil:river')},
 {name:'An airborne ferry to the Unbuilt Town',steps:[play('@green @market'),'buy:gem',play('@pass @high @sky @clock @hsCut'),history('hire dig0 dig1 dig2 dig3 put3 put1 put0 put2 enter route3 route0 route1 route2 send walk1 eyes walk3 boy out'),play('@clock @sky @high @pass @mine @under @bone @fossilFoot meet'),trail(0),restore,play('down farm raft'),trip('122'),play('wire0'),fly('1221'),trip('21'),trip('00012'),play('wire0'),fly('00000'),trip('101210'),play('tow quit @bone @under @mine @pass @high @sky @clock @hsCut'),history('town street0 moor0 square street1 moor2 square street2 moor4 square street3 moor6 square sailTown'),play('toTown')],check:c=>c.state.flags.history.wharves.join('')==='0246'&&c.at==='hsTown'},
 {name:'Two skies over the same hill',steps:[foot,trail(0),restore,play('down'),trail(1),farm,play('quit basket hoist12 buried1 pour2 call1 pour1 call0 pour0 pour0 pour1 buried2 pour1 call1 pour2 pour2 pour2 pour2')],check:c=>c.f.tar&&c.f.fire},
 {name:'The bird that learned to fly',steps:[foot,trail(2),play('down'),trail(0),restore,farm,play('hatch soar return pit0 keep0 yard quit')],check:c=>c.has('fossilKite')&&c.has('fossilYoke')&&c.done('fossil:farm')},
 {name:'Breed in the flood and the mud',steps:[foot,trail(0),restore,farm,play('pit0 sluice2 sluice2 yard pit1 birth3 sluice0 sluice0 yard flow0')],check:c=>c.f.breeds.length===4},
 {name:'Five strides without a break',steps:[foot,trail(0),restore],check:c=>c.f.all&&c.has('fossilPad')&&c.f.casts.every(Boolean)},
 {name:'Carried from the divided house',steps:[foot,tab,trail(1),play('rain book book pour1 pour0 pour0 pour0 pour0 down tea')],check:c=>c.done('fossil:tea')&&c.f.home&&c.has('fossilFile')},
 {name:'A spring under the bite marks',steps:[foot,play('ride1 study1 flip1 down basket hoist1 flip1 down'),trail(2)],check:c=>!c.f.after.length&&c.has('fossilCape')},
 {name:'Post survives a failed rain',steps:[foot,tab,play('ride2 study2 down post'),trail(0),play('rain call3 pour1 stop rain')],check:c=>c.f.run.prints.includes(3)&&c.f.run.tab===2&&!c.f.home}
]
