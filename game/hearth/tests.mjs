const entry=['go:green','go:woods','go:fell','go:hearthEnd','hearth:name']
const route=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'hearth:'+id)
const run=(name,s,check)=>({name,steps:[entry,route(s)],check})
export const tests=[
  run('funeral tour','people seem home day day day people seen portrait title act0 act1 act5 act3 show troupe act0 act1 act7 act4 show tour2 show tour5 rolem show cut cut cut cut tour3 act2 act6 act0 act1 show cut cut cut cut tour4 act1 act7 act4 act2 show',c=>c.done('hearth:tour')&&c.has('hearthPlay')),
  run('neighbours','rooms rh rK home day doors pairhn trade',c=>c.f.pairs.hn==='trade'&&c.has('ink')),
  run('walking song','day rooms rn rN ryou rH home people seeh askH walkN walkW walkH walkT walkh wall lane @hearthEnd home rooms ryou rH pin rh rH home day day people seeh learn plan0 home day people seeh recall0',c=>c.has('hearthCrook')&&c.f.walks[0].map===c.f.map)
]
