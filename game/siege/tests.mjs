import {stormRedoubt} from '../host.mjs'
const run=s=>s.split(' ').map(k=>'siege:'+k)
const deeds=s=>s.split(' ').map(k=>k.includes(':')?k:'deeds:'+k)
const start=['go:green','deeds:office','deeds:view']
const prepared=deeds('trust salvage rescuewood back out go:market buy:rope go:green yard layout tile4 routes connect12 landing refuge home')
const veterans=order=>[stormRedoubt,'host:'+order,'go:court','go:free','go:quay','go:market',start,'deeds:trust',run('look begin')]
const kennels=['go:green','go:market','go:pass','go:ruin','go:glass','go:siegeHush']
const dogrun=(name,calls,straight=false)=>['siege:course'+name,straight?run('collars ear0'):[],...calls.split('').map(k=>'siege:blow'+k)]
const basics=[dogrun('straw','000222'),dogrun('latch','00013222')]
const graduate=[basics,dogrun('mill','3002300111',true),dogrun('lock','002200013222'),dogrun('bells','300102212',true),dogrun('court','01023000222')]
const home=['go:glass','go:ruin','go:pass','go:market',start,'deeds:trust']
const exercises=['go:green','go:market','buy:rope',kennels.slice(2),basics,dogrun('mill','3002300111',true),run('partnerash'),home,run('model')]
export const tests=[
 {name:'Throw bread into the hall, then drive the slink onto it',steps:[start,'deeds:trust',run('look begin guard guard guard guard kit feed aim7 spendbread push shove0_7')],
   check:c=>c.count('bread')===1&&c.f.game.pack[0].at===7&&c.f.game.pack[0].stun===1&&!c.f.game.map[7].scent},
 {name:'Rehearse the bait with a borrowed loaf',steps:[exercises,run('trybells guard guard guard guard kit feed aim7 spendbread undo kit feed aim7 spendbread push shove0_7')],
   check:c=>c.count('bread')===2&&c.f.game.drill.spent.bread===1&&c.f.game.pack[0].stun===1},
 {name:'Open the dispensary jars for Eda',steps:['go:green','spin','go:market','buy:herb',start,
   deeds('trust salvage rescuewood rescueore rescuecloth rescuewood back layout tile3 planbench useframe buildwood home use patterns pattern3 makeore home'),
   run('look begin people allhold go7 guard guard guard guard guard go4 people person0 treatpack back treatpack spenddeedsJars')],
   check:c=>!c.has('deedsJars')&&c.f.game.folk[0].hp===3&&!c.f.game.folk[0].down},
 {name:'Open the dispensary jars for Eda',steps:['go:green','spin','go:market','buy:herb',start,
   deeds('trust salvage rescuewood rescueore rescuecloth rescuewood back layout tile3 planbench useframe buildwood home use patterns pattern3 makeore home'),
   run('look begin people allhold go7 guard guard guard guard guard go4 people person0 treatpack back treatpack spenddeedsJars')],
   check:c=>!c.has('deedsJars')&&c.f.game.folk[0].hp===3&&!c.f.game.folk[0].down},
 {name:'A virtual rope and a rewind',steps:[exercises,run('edit cast1 gap0 cast4 tryown edges edge7 snare undo edges edge7 snare')],
   check:c=>c.has('rope')&&c.f.game.drill.spent.rope===1&&c.f.game.turn===1&&c.f.game.pack.length===2},
 {name:'Leaving practice never spends the night',steps:[exercises,run('trylamp guard'),'wait',run('fold look back')],
   check:c=>c.hp===20&&c.at==='deedsYard'&&!c.done('siege:night')&&!c.f.result&&c.f.game===null&&c.f.undo===null},
 {name:'The coach reads the night watch',steps:[exercises,run('tryout hound tow0 petgo7 hound tow0 petgo11 go7 go11 escape trylamp hound petgo7 people allrun go7 signal sound hound petash'),Array(11).fill('siege:guard'),run('fold look begin ahead')],
   check:c=>c.done('siege:coach')&&c.f.game.turn===0&&!c.f.game.drill&&!c.f.result&&c.hp===20&&c.has('siegeCoach')},
 {name:'The rescue house',steps:[kennels,graduate,run('partnerrush'),home,run('look begin hound petstand')],
   check:c=>c.done('siege:house')&&c.f.game.hound.n===9&&c.has('siegeHarness')},
 {name:'The three long calls',steps:[kennels,basics,run('partnertin'),home,run('look begin hound petwatch')],
   check:c=>c.f.game.hound.watch&&c.f.game.hound.n===5},
 {name:'Remember the dead',steps:[start,'deeds:trust',run('look begin'),'wait','siege:kennels',basics,dogrun('house','00021103212')],
   check:c=>c.done('siege:names')&&c.f.result.dead.includes(0)&&c.state.flags.deeds.loss.gone.includes(0)},
 {name:'Escort Eda past the recovering gaunt',seed:3,steps:[start,'deeds:trust',run('look begin people allrun go9 guard')],
   check:c=>c.f.game.saved===1&&c.f.game.folk[0].hp===4&&c.f.game.folk[0].out&&c.f.game.wounds===2},
 {name:'Eda needs help at the same gate',seed:3,steps:[start,'deeds:trust',run('look begin people allrun guard guard')],
   check:c=>!c.f.game.saved&&c.f.game.folk[0].hp===2&&!c.f.game.folk[0].out},
 {name:'Winter guard at the north window',steps:[veterans('ward'),run('edges edge9 sentry guard guard guard guard guard')],
   check:c=>c.f.game.stopped===1&&c.f.game.doors.some(e=>e.post?.blocks===0)&&c.f.game.pack[1].at===9},
 {name:'General Nel’s silent drill',steps:[veterans('recall'),run('people allhold')],
   check:c=>c.f.game.folk[0].order==='hold'&&!c.f.game.map[4].noise},
 {name:'Drive a slink through a trip line',steps:['go:green','go:market','buy:rope',start,'deeds:trust',run('look begin edges edge7 snare guard guard guard guard push shove0_7')],
   check:c=>c.f.game.stopped===1&&c.f.game.pack[0].at===-2&&!c.f.game.doors.some(e=>e.trap)},
 {name:'Take down a makeshift gallery brace',steps:[start,deeds('rent out go:market buy:rope go:green yard salvage rescuewood rescuewood back layout tile3 routes connect7 arch home'),
   run('look begin go7 edges edge3 table edges edge3 open go3')],check:c=>c.f.game.at===3&&c.f.game.turn===4},
 {name:'The ferrymen bring Ike across the threshold',steps:[start,deeds('cash roster let4 ask1 care home crew hire0 back'),
   run('look begin go7 go11 go10 guard guard guard guard people allrun guard')],
   check:c=>c.f.game.saved===2&&c.f.game.folk.some(p=>p.id===12&&p.hp===0&&p.out)},
 {name:'Leave it',steps:[start,'deeds:cash',run('look back')],check:c=>c.at==='deedsYard'&&!c.f.game&&!c.f.result},
 {name:'Carry the carter',steps:[start,'deeds:cash',run('look begin go7 people person-1 lift go11 escape')],
   check:c=>c.done('siege:outside')&&c.done('siege:closed')&&c.at==='deedsYard'},
 {name:'West landing',steps:[start,prepared,run('look begin people allrun go12 still escape')],
   check:c=>c.done('siege:outside')&&c.f.result.folk[0].id===0&&c.state.flags.deeds.houses.green.plan[4].lease.who===0},
 {name:'Too late',steps:[start,'deeds:trust',run('look begin'),'wait'],
   check:c=>c.done('siege:gone')&&!c.state.flags.deeds.houses.green.plan[4].lease&&c.state.flags.deeds.loss.gone.includes(0)},
 {name:'The hand',steps:[start,'deeds:trust',run('look begin'),Array(10).fill(run('signal bang'))],
   check:c=>c.done('siege:scar')&&c.trait('craft')===-1&&c.trait('blade')===-1},
 {name:'Fighting in a doorway',steps:[start,'deeds:cash','wear:knife',run('look begin people allrun signal sound guard guard hit0 hit0 hit0 hit1 hit1 guard hit1 guard guard guard hit2 hit2 hit2 hit2 hit3 guard hit3 hit3')],
   check:c=>c.f.result.stopped===3&&c.done('siege:outside')&&c.done('siege:scar')},
 {name:'One more blow',steps:[start,deeds('cash salvage rescuewood back'),run('look begin signal sound edges edge9 barwood')],
   check:c=>c.f.game.turn===2&&!c.has('wood')&&c.f.game.doors.some(e=>e.bolted)}
]
