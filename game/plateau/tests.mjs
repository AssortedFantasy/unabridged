const start=['go:green','go:vine','go:steppe','go:plateauSteps']
const p=s=>s.split(' ').map(x=>'plateau:'+x)
const trip=s=>[start,p('walk '+s)]
const sky=['go:green','go:market','buy:wood','buy:wood',trip('walkE tap launch flyS send1 back flyN flyE flyE flyE chick back flyN flyN dive glide glide diveTake glide kick diveTake kick diveTake glide orchard back flare flyW flyW flyW flyW back land walkE walkE walkE walkS launch flyW flyW flyW board supper wing0 keep wing1 keep wing2 keep wing3 keep wing4 keep wing5 keep cheese retreat answer reunion')]
export const tests=[
  {name:'Plant at Church Window on a walk of all twelve grounds',steps:trip('walkE walkE plant0 tap walkE walkN walkW walkW walkW walkN walkE walkE walkE retreat trousers'),check:c=>c.f.land[10]===0&&c.f.holds.includes(10)&&c.has('plateauPitch')&&c.has('plateauMantle')&&c.done('plateau:trousers')},
  {name:'first crown',steps:trip('walkE launch flyS'),check:c=>c.at==='plateauPortS'&&c.f.visits[0]===2},
  {name:'grow a firebreak',steps:trip('walkE torch walkW water9 retreat rains'),check:c=>c.at==='plateauSteps'&&!c.f.fire.some(Boolean)},
  {name:'settle every household',steps:trip('walkE launch flyS back flyE flyE circle board supper wing0 put drift wing1 put drift drift wing5 put drift wing2 put drift drift wing3 put drift wing4 put drift unhook land work launch retreat answer reunion'),check:c=>c.has('wood')&&c.has('plateauBell')&&c.f.homes.every(x=>x>=0)},
  {name:'ports, river and dreams',steps:trip('walkE tap launch flyS send1 back flyN flyE flyE flyE chick back flyN flyN dive glide glide diveTake glide kick diveTake kick diveTake glide orchard back flare flyW flyW flyW flyW sleep string0 string1 wake sleep string1 string3 string3 wake sleep string0 string2 string4 wake sleep string0 string0 string1 string3 string4 wake sleep string1 string2 string2 string3 string4 string4 wake'),check:c=>c.has('plateauBough')&&c.has('plateauSkein')&&c.done('plateau:palace')&&c.f.graft},
  {name:'fawn nursery',steps:trip('walkN study herd walkS lick watch study walkE lick watch study torch walkN torch walkE torch walkE watch watch walkS lick watch watch watch birth'),check:c=>c.done('plateau:calves')},
  {name:'The aviary carries a racing tree through G',steps:[sky,p('walk walkE plant0 launch course0 circle circle circle flyN slip up flyS flyW land')],check:c=>c.f.records?.[0]===6},
  {name:'dragon’s teeth',steps:trip('walkE launch flyS back flyN flyE flyE flyE retreat rains walk walkE tap launch course2 castF flyN castG flyE castC flyN flyE flyS flyW flyW flyW flyS flyE flyE flyW land'),check:c=>c.f.records?.[2]===12},
  {name:'keep the whole Wood airborne',steps:sky,check:c=>c.has('plateauBell')&&c.f.homes.every(x=>x===-2)},
]
