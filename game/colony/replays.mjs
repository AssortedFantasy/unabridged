const p=str=>str.trim().split(/\s+/).map(k=>k.startsWith('@')?'go:colony'+k.slice(1):k.includes(':')?k:'colony:'+k)
const start=['go:green','go:vine','go:orchard','colony:small']
const prepare=p('trade crumb crumb back works cookcap back')
const red=p('@Grit @Hall envoy word3 word2 sign word1 word0 sign word2 word3 word1 sign word0 word3 word2 word1 sign')
const clock=p('deepdoor strike5 strike3 strike5 strike3 strike5 reverse strike2 proof')
const climb=p('@Leaf @Hide spring huddle huddle huddle huddle spring rain hoof hoof hoof heart heart rain heart')
const races=p('@Silk @Pond cup0 sail10 sail21 sail21 sail10 sail21 cup1 sail30 sail20 sail21 sail10 sail20 sail21')
const milk=p('@Dew flock milk1 moveflock milk0 moveflock milk2 blend2')
const dairy=[start,p('@Dew flock milk0 milk2 blend0 milk0 milk2 milk0 milk1 milk0 blend1 milk1 moveflock milk0 milk2 milk1 blend2 milk0 moveflock milk2 milk0 milk1 blend3 thread')]
const mint=[start,prepare,milk,p('thread'),races,p('thread @Leaf facespear right hear hear mercy thread'),red,clock,p('restore ladder queen home back'),climb,p('ask dream tear reachhand reachsound reachbread post')]
const feather=['go:green','flora:look','flora:groups','flora:groupanimal','flora:pickFeather',start.slice(1)]
const resin=['go:green','go:woods','flora:look','flora:pickPitch','go:green',start.slice(1)]
export default [
  {name:'The ring stays home after the fair is booked',steps:['path:past','path:pastcourt','go:green','flora:look','flora:pickClover',start.slice(1),p('trade outfit wear:pathRing planflower remove:pathRing run1')],check:c=>c.f.plan.rank===2&&c.f.bin.silk===5&&!c.wears('pathRing')},
  {name:'Save the clover for a second crew',steps:['path:past','path:pastcourt','go:green','flora:look','flora:pickClover',start.slice(1),p('trade outfit wear:pathRing planpollen orders col0 autocap run1 back trade outfit planseed')],check:c=>c.f.bin.cap===4&&c.f.plan.tag==='seed'&&!c.has('floraClover')&&!c.has('floraPollen')},
  {name:'Flax to armour',steps:['path:past','path:pastmill','go:green','flora:look','flora:pickFlax',start.slice(1),p('trade outfit wear:pathCalipers planfiber run1 run1 trade armour @Leaf facespear')],check:c=>c.f.hunt.life===14&&c.f.bin.grit===3},
  {name:'The drover rides to the Cantons',steps:[dairy,p('wear:colonyCrook @Leaf @Hide sip huddle huddle huddle huddle spring rain hoof hoof hoof heart heart rain heart ask span ride')],check:c=>c.done('colony:herd')&&c.done('colony:step')&&c.at==='vine'},
  {name:'Fit out the city on the dairy proceeds',steps:[dairy,p('works buildcomb back trade crumb crumb back nursery kid3 geneiron genewing seal orders col0 autosilk col1 autosilk run4 run4 back works buildarc cookcap cookcap buildlamp back below')],check:c=>c.f.workers[3].genes.length===2&&c.f.buildings.arc&&c.at==='colonyDeep'},
  {name:'The dusk reserve',steps:[start,p('orders col0 defend col0 reserve col1 reserve forecast4 run4')],check:c=>c.f.wins===1&&c.f.miles===4&&c.f.workers[0].rules.length===3},
  {name:'Meet the sentry at the bend',steps:[start,p('run1 run1 works buildwall back orders col0 first ifinbound dorelay first ifsun doidle all col1 defend run1 run1')],check:c=>c.f.wins===1&&c.f.bin.leaf===4&&c.f.record[0].includes('met Parcel')&&c.f.record[0].includes('Parcel #1 guard')},
  {name:'A porter cannot take a new departure',steps:[start,p('orders col1 first ifinbound dorelay all run1')],check:c=>!c.f.miles&&c.f.workers.every(w=>w.load)},
  {name:'The clerk hides hospital stores but cannot prevent the injury',steps:['path:past','path:pastcell',start,p('trade crumb crumb back orders col0 autocap col1 line0 rewrite ifany dosignal back contracts job1')],check:c=>c.f.alarm===1&&!c.f.plunder&&c.f.workers[0].rest===1&&c.has('herb',5)},
  {name:'A copied trail survives editing the original',steps:[start,p('orders col0 defend col1 copy from0 all col0 autogrit run1')],check:c=>c.f.workers[0].load.k==='grit'&&c.f.workers[1].load.k==='dew'&&c.f.workers[1].rules[0][0]==='weak'},
  {name:'Read the whole roll',steps:[start,p('orders col0 first ifclear dosignal all forecast4 run4')],check:c=>c.f.clock===4&&c.f.flag&&c.f.workers[0].rules[1][1]==='dew'&&c.state.log.some(x=>x.text.startsWith(c.f.record.slice().reverse().join('\n\n')+'\n\nForecast stores'))},
  {name:'Bread from the new throne',steps:[mint,p('thread works cookcap cookcap back queen bake back run4 works cookcap cookcap cookcap back queen bake')],check:c=>c.f.ovenDue===8&&c.has('bread',2)},
  {name:'The last spring',steps:[mint.slice(0,8),p('restore ladder queen swarm shed back run1')],check:c=>c.has('colonySkin')&&c.done('colony:swarm')&&c.f.miles===3},
  {name:'Winter detail',steps:['path:past','path:pastsiege','path:trainblade','path:takeward',start,p('orders col0 line0 rewrite ifany dopatrol back run4')],check:c=>c.f.wins===1},
  {name:'Borrowed time',steps:['path:past','path:pastmill','path:traincraft','path:takeclock',start,p('nursery kid3 seal run1')],check:c=>c.f.workers.length===4},
  {name:'Glider relay',steps:[feather,red,p('thread works buildwall back trade outfit planfeather contracts job4')],check:c=>c.f.miles>=8&&!c.f.plan&&c.has('gem',3)},
  {name:'Keep the gate',steps:[resin,p('trade outfit planresin orders col0 autogrit col1 autogrit back contracts job0')],check:c=>c.f.wins===1&&c.f.alarm===0},
  {name:'Flag line',steps:[resin,p('trade outfit planresin orders col1 line0 rewrite ifany dosignal all col2 autosilk back contracts job2')],check:c=>c.f.flag&&c.has('ink',2)},
  {name:'Pearl kitchen',steps:[resin,prepare,p('trade outfit planresin orders col0 autopearl col1 autosilk back contracts job3')],check:c=>c.f.bin.pearl>=2&&c.has('oil',3)},
  {name:'A farmhouse delivery',steps:['go:green','go:woods','go:plotYard','plot:claim','plot:bed0','plot:sow000','rest','plot:bed0','plot:cut','go:woods','go:green',start.slice(1),p('trade sendplotHoney sendplotReed back nursery kid3 geneiron seal run4')],check:c=>c.f.bin.dew>=8&&c.f.workers[3].genes.includes('iron')},
  {name:'Night hospital',steps:[start,p('trade crumb crumb back orders col0 autocap col0 defend col1 autocap col1 defend back contracts job1')],check:c=>c.has('herb',5)&&c.f.wins===1},
  {name:'Long Rain',steps:[start,races,p('cup2 sail21 sail30 sail20 sail31 sail20 sail10 sail21 sail30')],check:c=>c.done('colony:sail')},
  {name:'Union',steps:[start,red,clock],check:c=>c.f.treaty&&c.f.bells},
  {name:'Up the buck',steps:[start,climb,p('ask')],check:c=>c.done('colony:listen')&&c.f.promise},
  {name:'Two cups',steps:[start,races],check:c=>c.f.cups===2},
  {name:'Wings and flags',steps:[start,prepare,p('nursery kid3 genewing seal run4 orders col1 line0 rewrite ifany dosignal all col2 line0 rewrite ifbell doleaf all run1')],check:c=>c.f.flag&&c.f.workers.length===4&&c.f.workers[2].load?.k==='leaf'},
  {name:'Blind mason',steps:[start,prepare,p('@Grit facemason right hear hear mercy thread below')],check:c=>c.f.beasts.mason==='friend'&&c.at==='colonyDeep'},
  {name:'Crown',steps:[start,prepare,red,p('facecrown brace jaw brace jaw jaw brace jaw')],check:c=>c.done('colony:sting')},
  {name:'A penny loaf',steps:mint,check:c=>c.done('colony:sisters')&&c.done('colony:shade')&&c.has('colonyHalf')&&c.f.gifted},
]
