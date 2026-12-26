const entry=['go:green','go:woods','go:fell','go:hearthEnd','hearth:name']
const route=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'hearth:'+id)
const run=(name,s,check)=>({name,steps:[entry,route(s)],check})
const grow=(...a)=>a.map(([root,top,n])=>'stock'+root+' scion'+top+' cut'+n+' force pick').join(' ')
export const tests=[
  run('surgeon’s orchard','people seec home rooms pin rc rC home day day day day people seec buds '+grow([0,1,2],[3,0,3],[4,1,4],[5,0,5])+' teach '+grow([0,1,5],[1,7,2],[0,6,3],[2,9,2])+' forget1 '+grow([1,3,1],[10,6,4]),c=>c.done('hearth:orchard')&&c.has('hearthHook')&&c.has('hearthSpur')),
  run('horse through the wall','people seet home rooms ryou rH pin rt ryou home day day day day people seet whistle '+['bso','lor','rol','sra','aos'].map(s=>[...s].map(k=>'drop'+k).join(' ')+' breathe').join(' ')+' ride hat @hearthEnd send dropa drops dropr daboil',c=>c.has('hearthHair')&&c.trait('sight')&&c.trait('speed')&&c.f.until===c.hour+48),
  run('funeral tour','people seem home day day day people seen portrait title act0 act1 act5 act3 show troupe act0 act1 act7 act4 show tour2 show tour5 rolem show cut cut cut cut tour3 act2 act6 act0 act1 show cut cut cut cut tour4 act1 act7 act4 act2 show',c=>c.done('hearth:tour')&&c.has('hearthPlay')),
  run('neighbours','rooms rh rK home day doors pairhn trade',c=>c.f.pairs.hn==='trade'&&c.has('ink')),
  run('walking song','day rooms rn rN ryou rH home people seeh askH walkN walkW walkH walkT walkh wall lane @hearthEnd home rooms ryou rH pin rh rH home day day people seeh learn plan0 home day people seeh recall0',c=>c.has('hearthCrook')&&c.f.walks[0].map===c.f.map)
]
