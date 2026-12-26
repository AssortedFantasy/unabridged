import {road} from './road.mjs'
import {winterTests} from './winterTests.mjs'
import {resolve,situation,choices,stats} from './drive.mjs'
const yard=['go:green','go:market','go:quay','go:coast','go:rim','go:wheelYard']
const play=s=>s.split(' ').map(k=>k.startsWith('@')?'go:wheel'+k.slice(1):'wheel:'+k)
const turn=s=>[...s].map(i=>'wheel:'+['run','press','tack','save','brake','shoot','tow','stop'][+i])
const crew=play('@Tent tentcrew seatkid seatclerk @Yard')
const practice=[yard,crew]
const reed=[play('menucup cupreed next'),turn('10504'),'wheel:next',turn('501404'),'wheel:next',turn('541041')]
const chain=[play('cupkiln next'),turn('51'),'wheel:plate',turn('4144'),'wheel:next',turn('5044100'),'wheel:next',turn('5345404')]
const expose=play('@Tent tables tentshop memo tables tentjudge judge down duct0 duct1 duct2 duct2 visit @Yard')
const crown=[play('@Shed openshoes setspur @Yard cupqueen next'),turn('5044454'),'wheel:next',turn('5143544'),'wheel:next',turn('54140400')]
const early=[play('menutrial trialrings'),turn('521430'),play('@Shed openhull setdart open @Yard trialcut'),turn('510040')]
const late=[play('@Shed openhull setpunt open @Yard @Tent supperkid supperclerk endkid endclerk seatkid seatclerk seatma seatwind @Yard trialstorm'),turn('5014044'),'wheel:trialirons',turn('5044010')]
const setup=[practice,play('@Tent tables tentshop signred @Yard menupick')]
const practiceCork=['wheel:pickcork',turn('10504')]
const noWreck=['wheel:pickcork',turn('35044')]
// Read the current preview like a driver. Prefer distance, avoid wrecking the cargo.
const drive=c=>{
  const f=c.f,r=f.trip,t=stats(f.build,f.crew,f.vets,Number(!!r.box)+Number(!!r.family&&!r.twin||!!r.frame))
  const b=situation(r.s,t,road[r.i].routes[r.way].road[r.sector])
  const score=k=>{const s=resolve(b,k);return s.gain+s.wood*0.85-s.heat/3+s.spring/5}
  return 'wheel:'+choices(b).sort((a,d)=>score(d)-score(a))[0]
}
const trek=(notes,route)=>road.map((_,i)=>[notes[i]?play(notes[i]):[],'wheel:way'+route[i],drive,drive])
const family=['letters','kin','bird','boy','roof','age','join','wick','snow','home','paint','deliver']
const glass=['cargo','send','dig','warn','bluff','fruit','break','tools','beam','duel','','fine']
const begin=[practice,play('menuroad begin')]
const supper=[begin,trek(family,'100001001000'),play('menupost posthigh supper mail menuroad begin')]
const door=silver=>[supper,trek(['','frame','','','','',silver?'silver':''],'100001001000').slice(0,9),play('hang retire')]
// Two helm keys, then tag (t), box (b) or a miss (-).
const boats=['run','press','tack','save','brake','shoot','tow','stop']
const cast=(ground,s)=>['wheel:cast'+ground,s.split(' ').map(([a,b,h])=>[
  'wheel:net'+boats[a],'wheel:mate'+boats[b],...(h==='-'?[]:['wheel:'+(h==='t'?'tagFish':'boxFish')])
])]
const fishery=[yard,play('@Nets loftfish')]
const startNet=[fishery,cast('orchard','05t 62t 33t 36t 46t')]
const returnNet=[startNet,cast('salt','05t 00t 33t 53t 05t 42t'),cast('smoke','51t 00t 32t 67t 50t 40t')]
const ridgeCatch=[returnNet,cast('mirror','00t 05t 44t 00t 40t 06t')]
const tilt=(id,s)=>['wheel:cabin'+id,[...s].map(k=>'wheel:tilt'+({N:'North',E:'East',S:'South',W:'West'})[k])]
const landing=[ridgeCatch,play('netLoft ridge')]
const cottages=[landing,tilt(0,'SE'),tilt(1,'SESE'),tilt(2,'ESWNE'),tilt(3,'SENWSEN'),tilt(4,'SESENWSE'),tilt(5,'SWNWSESENW')]
export const tests=[
  {name:'Two cottages',steps:[cottages,tilt(6,'SESWNENWSWNW'),tilt(7,'SENWNESENWSWNE'),play('swimfrost fishPost toNets')],check:c=>c.done('wheel:fishDoor')&&!c.done('wheel:threshold')&&c.done('wheel:household')&&c.has('wheelDog')&&c.has('wheelHouseKey')&&c.has('wheelTeeth')},
  {name:'Moving furniture',steps:[landing,play('cabin0 tiltSouth untilt tiltEast level roof toNets')],check:c=>!c.f.room&&!c.f.rooms.length},
  {name:'Flying league',steps:[ridgeCatch,cast('wake','51t 27t 06t 43t 35t 03t'),cast('dairy','00t 05t 00t 40t 34t 62t 34t')],check:c=>c.f.ridge&&c.done('wheel:school')&&c.done('wheel:milk')&&c.has('wheelEnvelope')},
  {name:'Order book',steps:[fishery,cast('orchard','05b 62b 33t 36t 46t'),cast('salt','05b 00t 33b 53t 05t 42t'),play('netLoft loftice orderschool orderbride netLoft loftline weavebox')],check:c=>c.f.mesh==='box'&&c.has('wheelCreel')},
  {name:'Recall',steps:[fishery,play('roam netrun recall bait0 cutNet netLoft loftmates hirejo')],check:c=>!c.f.net&&c.f.mate==='jo'},
  ...winterTests,
  {name:'a home wheel',steps:[practice,reed],check:c=>c.done('wheel:reed')},
  {name:'three seasons',steps:[practice,reed,chain,expose,crown],check:c=>c.has('wheelCrown')&&c.f.cups.length===3&&c.done('wheel:wind')},
  {name:'long table',steps:[practice,early,late,play('@Tent supperma supperwind endma endwind')],check:c=>c.has('wheelPlate')},
  {name:'six trials',steps:[practice,early,late,play('@Tent seatma seatwind seatkid seatclerk @Yard triallow'),turn('54417'),'wheel:trialbell',turn('5040441')],check:c=>c.done('wheel:trials')},
  {name:'regular wind',steps:[practice,reed,chain,expose,play('yard menupick pickcork run gust quit out')],check:c=>c.f.weather&&!c.f.race},
  {name:'buy the flag',steps:[practice,reed,play('@Tent tables tentjudge bribe @Yard cupkiln next'),turn('514144'),play('@Tent repay @Yard fold')],check:c=>!c.f.arrangement&&!c.f.meet},
  {name:'stamps',steps:[setup,practiceCork,practiceCork,play('@Tent signmill @Yard'),noWreck,noWreck,play('@Tent signblue @Yard pickjetty'),turn('541041'),'wheel:pickjetty',turn('541041')],check:c=>c.done('wheel:shops')&&c.f.owned.includes('kite')},
  {name:'past self',steps:[practice,play('menupick pickcork'),turn('00000'),play('yard menuecho echocork'),turn('10504')],check:c=>c.done('wheel:echo')},
  {name:'two wheels back in my own wake',steps:[practice,play('menupick'),practiceCork,play('yard menuecho echocork run tow')],
    check:c=>c.f.race.i===2&&c.f.race.calls[1]==='tow'&&c.f.race.target[0]>c.f.race.ghost[0]},
  {name:'the far end of the Corks',steps:[practice,play('menupick'),practiceCork,play('yard menuback backcork run')],
    check:c=>c.f.race.legs[1]==='d3+0'&&c.f.race.mode==='back'},
  {name:'stock',steps:[yard,play('menutrial stock'),turn('1154040')],check:c=>c.done('wheel:common')},
  {name:'fit and restore',steps:[yard,play('@Shed opensave saveA name2 open openrig setfan open openshoes setspur open opentool setfoot open opentrim trimbow open opensave loadA')],check:c=>c.f.build.trim==='level'&&c.f.build.rig==='lugger'&&c.f.boat===2},
  {name:'mirror family',steps:[begin,trek(family,'100001001000'),play('menupost postfrost mail')],check:c=>c.has('wheelPass')&&c.done('wheel:gold')&&c.done('wheel:house')&&c.done('wheel:post')},
  {name:'one door, two landings',steps:[door(true),play('menupost posthigh threshold threshold')],check:c=>c.at==='high'&&c.done('wheel:threshold')&&c.f.reunited},
  {name:'joinery survives retirement',steps:[door(false),play('menuroad begin')],check:c=>c.f.trip.spares===3&&c.done('wheel:joinery')},
  {name:'tower cargo',steps:[begin,trek(glass,'000000010000')],check:c=>c.done('wheel:lamp')},
  {name:'pit crew',steps:[begin,play('leave swap roadbasket way1 press press water cool retire')],check:c=>c.at==='wheelYard'&&!c.f.trip},
  {name:'horn',steps:['go:green','go:woods','go:fen','go:under','go:belowSlip',
    'hullfist go toPost toChime hook0 home'.split(' ').map(k=>'below:'+k),
    'go:under','go:mine','go:pass','go:market','go:quay','go:coast','go:rim','go:wheelYard',
    play('@Shed openmake makehorn open opentool sethorn')],check:c=>c.f.build.tool==='horn'}
]
