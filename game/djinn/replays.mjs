const d=s=>s.split(' ').map(a=>a[0]==='@'?'go:'+a.slice(1):a[0]==='!'?a.slice(1):'djinn:'+a)
const start=d('@green @vine @steppe @sun @djinnKiln accept !wear:djinnLamp')
const enter=[start,d('enter')]
const watch=d('@djinnGate lend wordtowerdeep shutter catch1 catch0 catch1 catch0 catch1 treat @djinnSquare')
const lake=d('@djinnSluice lend wordnetlight down down down down down haul up up up @djinnSquare')
const loom=d('@djinnLoom threadfig threadcomb threadseal threadring finishcoat @djinnSquare')
const walk=[enter,watch,lake,loom,d('eye wake')]
export const tests=[
  {name:'all aboard',steps:walk,check:c=>c.f.awake&&c.has('djinnHook')&&c.has('djinnCoat')},
  {name:'the deep sleeve',steps:[start,d('rub wordweardeep rub sleevegem enter skin wordwearlight out @sun @high')],check:c=>c.has('gem')&&c.f.breath===3&&c.at==='high'},
  {name:'through to mother',steps:[enter,d('@djinnSluice down down blue down knot down bird crack down through spring')],check:c=>c.done('djinn:spring')&&c.has('gem')},
  {name:'chase',steps:[walk,d('marchsteppe marchvine cluedebt camp replenish back marchglass marchfrost cluestar camp replenish back marchglass marchunder cluevoice')],check:c=>c.done('djinn:trail')}
]

