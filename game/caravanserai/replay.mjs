const start=['go:green','go:market','go:quay','go:coast','go:sun','go:caravanserai0']
const take=spec=>spec.split(' ').map(id=>'caravanserai:'+id)
const straight=[start,take('walk2 walk5 walk8 walk10')]
const grand=[start,take('walk1 walk2 walk3 walk6 walk5 walk4 walk7 walk8 walk9 walk10')]
const across=[straight,take('horn launch punt1 punt2 punt3 drive')]
const blue=[straight,take('horn launch call call punt1 punt2 punt3 drive call call call settle3')]
const road=spec=>spec.split(' ').map(k=>'road:'+k)
const freight=[grand,take('winch route hang2 hang5 hang8 toWinch up loadletters haul up loadcradle down loadteachers haul up loadtel down loadjudge haul route hang6 toWinch up loadpalm down loadmasons haul route hang4 toWinch up loadmare down loadbees haul route hang3 hang5 toWinch up loadark down loadorgan haul')]
const through=[start,take('walk2 walk4 birds walk8 walk10'),blue[1],take('return tunnel'),
  road('home loft watchbook watchlesson wire03 wire01 wire34 watchbook watchmoulting duet wire14 wire23 duet wire01 wire24 duet wire03 wire14 silence duet wire01 wire23 wire34 wire01'),
  road('watchbook watchislands duet wire12 wire34 wire02 wire01 duet wire03 wire24 wire34 duet wire02 wire14 silence wire01 stairs'),
  'go:pass','go:market','go:quay','go:coast','go:sun','go:caravanserai0',take('lake launch')]
export const tests=[
  {name:'Show Button the whole sky',steps:[blue,take('punt2 punt1 punt0 station plant close fly fly return winch haul back ascent keep5 lower keep6 keep6 keep6 keep6 keep4 keep0 summer')],check:c=>c.done('caravanserai:still')&&c.at==='steppe'&&c.has('caravanseraiSun')},
  {name:'The travelling patrol mare',steps:[blue,take('punt2 punt1 punt0 station plant guestmare view close punt4 punt8 punt12 punt13 station plant view close punt12 punt8 punt4 punt0 punt1 punt2 punt6 station plant view')],check:c=>c.has('caravanseraiHat')},
  {name:'Sixth station, three-road signals',steps:[through,take('station aboard2 guestschool close drift punt7 punt11 punt10 station plant close fly fly station classroom close return tunnel'),
    road('loft post circle124 commands record post nextKnot')],check:c=>c.has('roadHalter')&&c.has('caravanseraiChalk')&&c.state.flags.road.station[1]===4},
  {name:'The travelling school',steps:[blue,take('study0 study1 study2 station aboard2 guestschool close drift punt7 punt11 punt10 station plant close fly fly station classroom')],check:c=>c.has('caravanseraiChalk')},
  {name:'Wide door',steps:[blue,take('punt2 punt1 punt0 punt4 station plant guestporter close fly fly')],check:c=>c.has('caravanseraiTile',2)},
  {name:'The reed nursery',steps:[across,take('punt2 punt1 punt0 punt4 punt8 punt12 call call call settle12 pipe punt13 explore')],check:c=>c.f.homeHerd===12&&c.f.mats.every(Boolean)},
  {name:'A silver line under the kiln',steps:[straight,take('launch punt4 punt8 study0 punt12 punt13 explore punt12 punt8 punt4 ferry sluice')],check:c=>c.f.ferry&&c.f.boat===13},
  {name:'Blue salt',steps:[blue,take('drift drift course15 punt7 punt11 punt15 call call call land')],check:c=>c.f.homeHerd===3&&c.f.quick},
  {name:'The class between the cars',steps:[straight,take('winch up loadcradle down loadteachers haul back lesson home parcel')],check:c=>c.f.class&&c.f.lesson&&c.has('caravanseraiSlate')},
  {name:'A hearing in open air',steps:[straight,take('winch up loadletters haul up loadcradle down loadmasons haul up loadtel down loadjudge haul back home deed')],check:c=>c.f.hearing&&c.f.arrears==='crew'&&c.f.braced.length===3},
  {name:'The first school and a new sign',steps:[straight,take('winch up loadcradle haul up loadtel haul back home house'),{id:'caravanserai:buyout',answer:'The Little Sun'}],check:c=>c.f.foster&&c.f.ward&&c.f.inn==='The Little Sun'},
  {name:'Every passenger',steps:[freight,take('back home deed walk3 carve walk5 brace winch route hang2 toWinch up loadsalt down loadcoach extra haul back home coach8 coach10')],
    check:c=>c.f.tap&&c.f.call&&c.f.freight&&c.has('caravanseraiBoots')&&c.done('caravanserai:local')&&c.f.stop===8&&c.at==='caravanserai10'},
  {name:'A ticket stamped twice',steps:[freight,take('back home'),{id:'caravanserai:buyout',answer:'Pepperton'},
    take('winch up loadsalt down loadcoach haul route hang7 back coach8 coach0')],
    check:c=>c.f.inn==='Pepperton'&&c.f.stop===8&&c.f.line[2]===7&&c.at==='caravanserai0'},
  {name:'The pink shadow',steps:[grand,take('winch route hang2 hang5 toWinch up loadsalt haul up loadsalt haul back walk7 beds linePool back winch route hang8 toWinch up loadsalt haul down loadbees haul route hang9 toWinch extra haul')],check:c=>c.f.colony}
]
