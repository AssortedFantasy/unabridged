const start=['go:green','go:market','go:quay','go:coast','go:sun','go:caravanserai0']
const take=spec=>spec.split(' ').map(id=>'caravanserai:'+id)
const straight=[start,take('walk2 walk5 walk8 walk10')]
const grand=[start,take('walk1 walk2 walk3 walk6 walk5 walk4 walk7 walk8 walk9 walk10')]
const across=[straight,take('horn launch punt1 punt2 punt3 drive')]
export const tests=[
  {name:'The reed nursery',steps:[across,take('punt2 punt1 punt0 punt4 punt8 punt12 call call call settle12 pipe punt13 explore')],check:c=>c.f.homeHerd===12&&c.f.mats.every(Boolean)},
  {name:'A silver line under the kiln',steps:[straight,take('launch punt4 punt8 study0 punt12 punt13 explore punt12 punt8 punt4 ferry sluice')],check:c=>c.f.ferry&&c.f.boat===13},
  {name:'Blue salt',steps:[straight,take('horn launch call call punt1 punt2 punt3 drive call call call settle3 drift drift course15 punt7 punt11 punt15 call call call land')],check:c=>c.f.homeHerd===3&&c.f.quick},
  {name:'The class between the cars',steps:[straight,take('winch up loadcradle down loadteachers haul back lesson home parcel')],check:c=>c.f.class&&c.f.lesson&&c.has('caravanseraiSlate')},
  {name:'A hearing in open air',steps:[straight,take('winch up loadletters haul up loadcradle down loadmasons haul up loadtel down loadjudge haul back home deed')],check:c=>c.f.hearing&&c.f.arrears==='crew'&&c.f.braced.length===3},
  {name:'The first school and a new sign',steps:[straight,take('winch up loadcradle haul up loadtel haul back home house'),{id:'caravanserai:buyout',answer:'The Little Sun'}],check:c=>c.f.foster&&c.f.ward&&c.f.inn==='The Little Sun'},
  {name:'Every passenger',steps:[grand,take('winch route hang2 hang5 hang8 toWinch up loadletters haul up loadcradle down loadteachers haul up loadtel down loadjudge haul route hang6 toWinch up loadpalm down loadmasons haul route hang4 toWinch up loadmare down loadbees haul route hang3 hang5 toWinch up loadark down loadorgan haul')],check:c=>c.f.tap&&c.f.call&&c.f.freight&&c.has('caravanseraiBoots')},
  {name:'The pink shadow',steps:[grand,take('winch route hang2 hang5 toWinch up loadsalt haul up loadsalt haul back walk7 beds linePool back winch route hang8 toWinch up loadsalt haul down loadbees haul route hang9 toWinch extra haul')],check:c=>c.f.colony}
]
