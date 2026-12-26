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
export const tests=[
  {name:'distributed heavens',steps:[rescue,d('earth trade load load back camp replenish back marchsteppe trade sell sell fort back marchvine trade load load back camp replenish back marchglass trade sell sell fort back keeper pledgeroad laddersteppe')],check:c=>c.at==='steppe'&&c.has('djinnLens')},
  {name:'assembly on the moon',steps:[rescue,d('pledgeself !wear:djinnYoke double wordsecondhush earth square skin wordweardeep')],check:c=>c.trait('stealth')===3&&c.f.seats.wear==='deep'},
  {name:'the far road pays',steps:[rescue,d('pledgeherd !wear:djinnMantle earth square skin wordweardeep skin sleevegem out @still')],check:c=>c.has('gem',2)&&c.f.breath===4},
  {name:'all aboard',steps:walk,check:c=>c.f.awake&&c.has('djinnHook')&&c.has('djinnCoat')},
  {name:'the deep sleeve',steps:[start,d('rub wordweardeep rub sleevegem enter skin wordwearlight out @sun @high')],check:c=>c.has('gem')&&c.f.breath===3&&c.at==='high'},
  {name:'through to mother',steps:[enter,d('@djinnSluice down down blue down knot down bird crack down through spring')],check:c=>c.done('djinn:spring')&&c.has('gem')},
  {name:'chase',steps:trail,check:c=>c.done('djinn:trail')}
]


