const arrive=['go:green','go:market','buy:herb','go:quay','go:free','go:spire','go:supperKitchen','supper:open']
const run=s=>s.split(' ').map(x=>'supper:'+x)
const link=(k,d)=>run('host seat'+k[0]+' seat'+k[1]+' begin dish'+d+' pass'+k[0]+' pair'+k+' end')
const build=[link('01','toast'),link('14','rice'),link('45','fruit'),link('57','soup'),link('37','soup'),link('36','rice'),link('34','fruit')]
const send=(i,p,x='')=>run('job'+i+' '+[...p].map(v=>'to'+v).join(' ')+(x?' extra pack'+x:'')+' send')
const room=[arrive,build,run('window'),send(0,'01'),send(1,'0143'),send(2,'0145'),send(3,'0143','bread'),send(4,'014573'),send(5,'0145736'),send(6,'0145736','herb')]
const solo=(i,d,id)=>run('host seat'+i+' begin dish'+d+' pass'+i+' hear'+i+' end visit'+i+' look2 help'+id)
export const tests=[
 {name:'First guests',steps:[arrive,link('01','toast'),run('visit1 look4 helpirons'),'wear:supperIrons'],check:c=>c.trait('speed')&&c.f.lines.includes('01')&&c.f.invited.length===2},
 {name:'Kitchen key',steps:[arrive,solo(0,'soup','bench'),solo(1,'toast','boiler'),solo(2,'toast','shop'),solo(3,'fruit','quilt'),solo(4,'rice','stone'),solo(5,'fruit','catch'),solo(6,'rice','tour'),solo(7,'soup','glaze')],check:c=>c.has('supperKey')&&c.has('corePerch',2)&&c.has('supperTile')},
 {name:'Five at table',steps:[arrive,run('host seat0 seat1 seat2 seat3 seat5 begin dishtoast pass0 pair01 dishfruit pass2 pair35 end')],check:c=>c.has('supperPicnic')},
 {name:'Ninth window',steps:[room,run('up breakfast down')],check:c=>c.done('supper:room')&&c.has('supperHarness')&&c.has('supperPicnic')},
 {name:'Imported bread',steps:[arrive,run('host seat0 seat2 begin bag dishbread pass0 pair02 end')],check:c=>c.count('bread')===1&&c.f.invited.length===2}
]
