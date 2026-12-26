const enter=['go:green','go:vine','go:steppe','go:sun','go:monsoonSlip']
const doIt=(...names)=>names.map(id=>'monsoon:'+id)
const first=[enter,doIt('tima','ride0','lesson','aim4','door2','aim3','door1','door1','aim1','door1','aim2','door2','door2','aim4','door2')]
const pair=[first,doIt('tune','dive','swim8','swim4','swim5','pull','swim1','pull','swim5','pull','rise')]
const family=[pair,doIt('dive','swim13','swim14','pull','swim13','pull','swim12','pull','swim8','pull','swim4','pull','swim5','pull','rise')]
const fall=[family,doIt('ride2','aim2','spread','door2','door2','aim3','door3','aim2','door2','spread','door2','aim3','door3','aim2','door2','door2','aim3','spread','door3')]
const clean=[fall,doIt('ride1','aim2','door2','door2','aim1','door1','aim2','door1','aim1','door1','door1','door2','aim3','door3','fly')]
const sisters=[enter,doIt('ride0','aim4','door4','door4','aim3','door5','door5','aim2','door4','aim3','door5','door5','belt')]
const wax=[sisters,doIt('back','ride1','door4','door5','door4','aim2','door4','abort','hike','box','dive','ear12','swim13','swim14','swim10','ear10','gate','echo6','pull','swim6','city','swim5','ear5','rise','speak')]
const sound=[family,'monsoon:back','go:sun','go:jade','go:rim','go:tideSlip','tide:sign','tide:embark','tide:barge',
  'tide:liftringer','tide:haulpink','tide:heave2','tide:heave5','tide:heave8',Array(3).fill('tide:coastLift'),
  'tide:liftpen',...[...'.28.125...'].map(ch=>ch==='.'?'tide:coastLift':'tide:heave'+ch),
  'tide:offBarge','tide:dock','go:rim','go:jade','go:sun','go:monsoonSlip',doIt('hike','dive','swim13','swim14','swim10','gate','swim6')]
const passes=['nennen','wssswweeesss','nnnwseesswenee','swnnsweneenswswsew'].map((route,i)=>doIt('duet'+i,...[...route].map(d=>'pair'+d)))
const canopy=[family,doIt('ride2','aim2','spread','door4','abort','back',
  'ride0','aim4','door2','aim3','door1','aim4','spread','door2','door3','spread','door2','spread','door3','door3','back',
  'ride1','aim2','spread','door4','aim1','door3','aim2','door4','aim3','door5','aim2','spread','door4','spread','door4','aim3','door5','aim4','door5',
  'ride2','aim1','door3','aim2','spread','door2','aim4','spread','door3','aim3','door2','aim2','door2','aim3','door3','aim4','spread','door2','aim2','door2','door3')]
const trail=(r,doors)=>doIt('ride'+r,'aim2',...[...doors].map(d=>'door'+d))
// Arrive on one peg at the Last Leap. Follow the new spring to Spoon,
// bring two calves home with one call, then spend all three throws uphill.
const newTrail=[enter,doIt('ride0','aim5','door2','door3','aim4','door4','aim5','door3','door3','door3','door4',
  'belt','print','spring14','pull','swim13','pull','swim12','pull','swim8','pull','swim4','pull','swim5','pull',
  'gate','swim1','pull','swim5','pull','rise','ride2','spread','aim2','door2','spread','aim1','door2','spread','aim2','door3',
  'aim1','door2','door3','aim3','door3','aim2','door2','aim3','door2','aim4','door2')]
export default [
  {name:'drink on the very throw that bores the spring',steps:newTrail,check:c=>c.f.hatches[2]&&c.f.trips[2]===1&&c.f.fate==='sea'&&c.f.relics[2]&&c.has('monsoonBell')},
  {name:'every spring restored and every tortoise home',steps:[canopy,doIt('hike','print','mother','back'),trail(0,'2222222'),'monsoon:back',trail(1,'22322223'),trail(2,'223223223')],check:c=>c.done('monsoon:wood')&&c.done('monsoon:water')&&c.has('monsoonScale',3)&&c.has('monsoonTortoise')},
  {name:'bring Pigeon’s sister across the Knife Tide',steps:[sound,passes,doIt('basket'),'tide:liftlemon','tide:haulturn','tide:cutLift','monsoon:basket'],check:c=>c.at==='monsoonSink'&&c.has('monsoonButton')&&c.done('monsoon:twins')},
  {name:'return a witness and give up the fishing grounds',steps:[wax,doIt('release','spring2')],check:c=>c.f.helped[1]&&c.f.city&&c.f.dive.n===2},
  {name:'sisters take the deed',steps:[wax,doIt('rights','tradeborer')],check:c=>c.f.mussels&&c.has('monsoonShell')},
  {name:'the auctioneer’s new client',steps:[wax,doIt('keep','ship','inland')],check:c=>c.at==='monsoonSink'&&c.f.ruling==='keep'},
  {name:'a clean door on all three rivers',steps:clean,check:c=>c.f.clean.every(Boolean)&&c.has('monsoonBell')&&c.has('monsoonHinge')&&c.f.hatch==='cliff'},
  {name:'teach a deaf calf to follow the taps',steps:family,check:c=>c.f.pod&&c.f.tame&&c.has('monsoonPith')},
  {name:'a mussel, a fig and a clean door',steps:first,check:c=>c.f.clean[0]&&c.f.bores.length===1&&c.f.seeds===1&&c.at==='monsoonSink'},
  {name:'slip a line and launch again',steps:[enter,doIt('ride0','aim2','door4','abort','ride0')],check:c=>c.f.mussels===1&&c.f.run.aim===3},
  {name:'straddle a pillar after the long pull',steps:[enter,doIt('ride0','aim5','door2','aim4','door2','door2','door2')],check:c=>c.at==='monsoonSlip'&&!c.f.run}
]
