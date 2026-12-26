const d=s=>s.split(' ').map(a=>a[0]==='@'?'go:'+a.slice(1):a[0]==='!'?a.slice(1):'djinn:'+a)
const start=d('@green @vine @steppe @sun @djinnKiln accept !wear:djinnLamp')
const enter=[start,d('enter')]
const watch=d('@djinnGate lend wordtowerdeep shutter catch1 catch0 catch1 catch0 catch1 treat @djinnSquare')
const lake=d('@djinnSluice lend wordnetlight down down down down down haul up up up @djinnSquare')
const loom=d('@djinnLoom threadfig threadcomb threadseal threadring finishcoat @djinnSquare')
const walk=[enter,watch,lake,loom,d('eye wake')]
const trail=[walk,d('marchsteppe marchvine cluedebt camp replenish back marchglass marchfrost cluestar camp replenish back marchglass marchunder cluevoice')]
const chase=[trail,d('land findhush rub enter eye rig rigfeet wordfeethush camp replenish back marchglass marchvine meet keeper')]
const rescue=[chase,d('launch coast level free2 thrust coast free4 fall coast brake free6 tow')]
const order=d('wire01 op4 if0 wire12 op4 if0 wire01 op4 if0')
const classOne=d('found wire01 op2 if0 teach press imprint returnPage')
const primer=[classOne,d('clean wire02 op3 if2 teach clean'),order,d('teach')]
const whole=[primer,d('clean wire01 op4 if0 wire02 op1 if0 wire10 op0 if0 teach clean wire02 op1 if4 wire02 op2 if1 wire21 op0 if0 teach clean'),order,d('wire20 op3 if0 wire12 op4 if0 teach night')]
const ambassador=d('@high @pass @ruin @wdSchool !words:enter !words:start !words:root2 !words:nounbell !words:nounsnow !words:pour !words:listen !words:council !words:out !words:below !words:gamegate !words:borrow2 !words:beat !words:borrow0 !words:beat !words:beat !words:beat !words:gamebell !words:borrow2 !words:beat !words:borrow0 !words:beat !words:beat !words:surface !words:start !words:root0 !words:nounstove !words:nounquill !words:pour @ruin @pass @high rub enter')
export const tests=[
  {name:'a drink from the far end of the wick',steps:[start,d('@sun findswift rub enter @djinnGate lend wordtowerdeep shutter stoop stoop stoop stoop stoop rack @djinnSquare @djinnSluice lend wordnetswift down down down haul lend wordnetlight up up up @djinnSquare eye wake marchsteppe square out rub wordweardeep rub sleevewater')],check:c=>c.at==='sun'&&c.f.walk==='steppe'&&c.f.breath===5&&c.f.water===12&&c.done('djinn:rack')&&c.done('djinn:island')},
  {name:'a feather alters the march',steps:[walk,d('square'),classOne,d('clean wire12 op2 if0 press imprint automatic classout eye marchjade')],check:c=>c.f.governor&&c.f.water<12&&c.f.guard===6},
  {name:'take Many to a day job',steps:[start,d('@sun findswift @steppe @vine findmany rub wordwearmany @green !bake !remove:djinnLamp !bake')],check:c=>c.count('bread')===8},
  {name:'a roomful of voices',steps:[start,d('@sun findswift @steppe @vine findmany @orchard @glass findtrue @ruin @pass @mine @under findhush rub enter @djinnLoom lend wordtombtrue threadcherry threadlatch threadoath threadmilk finishface afterloom')],check:c=>c.done('djinn:six')&&c.done('djinn:face')&&c.has('ink')},

  {name:'all six lessons',steps:[walk,d('square'),whole],check:c=>c.done('djinn:sparrow')&&c.has('djinnReader')&&c.f.table.length===1029},
  {name:'the travelling quill',steps:[start,d('@sun'),ambassador,primer,d('classout out @pass @ruin @wdSchool !words:ending !words:sparrow !words:start !words:root0 !words:nounquill !words:nounsnow !words:pierce !words:below !words:pagering !words:reader')],check:c=>c.done('words:primer')&&c.state.flags.words.bank.quill.join('')==='061'&&c.done('words:pierce')&&c.f.known.length===2},

  {name:'distributed heavens',steps:[rescue,d('earth trade load load back camp replenish back marchsteppe trade sell sell fort back marchvine trade load load back camp replenish back marchglass trade sell sell fort back keeper pledgeroad laddersteppe')],check:c=>c.at==='steppe'&&c.has('djinnLens')},
  {name:'assembly on the moon',steps:[rescue,d('pledgeself !wear:djinnYoke double wordsecondhush earth square skin wordweardeep')],check:c=>c.trait('stealth')===3&&c.f.seats.wear==='deep'},
  {name:'the far road pays',steps:[rescue,d('pledgeherd !wear:djinnMantle earth square skin wordweardeep skin sleevegem out @still')],check:c=>c.has('gem',2)&&c.f.breath===4},
  {name:'all aboard',steps:walk,check:c=>c.f.awake&&c.has('djinnHook')&&c.has('djinnCoat')},
  {name:'the deep sleeve',steps:[start,d('rub wordweardeep rub sleevegem enter skin wordwearlight out @sun @high')],check:c=>c.has('gem')&&c.f.breath===3&&c.at==='high'},
  {name:'through to mother',steps:[enter,d('@djinnSluice down down blue down knot down bird crack down through spring')],check:c=>c.done('djinn:spring')&&c.has('gem')},
  {name:'chase',steps:trail,check:c=>c.done('djinn:trail')}
]
