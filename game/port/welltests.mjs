const p=s=>s.split(' ').map(k=>k.includes(':')?k:k.startsWith('@')?'go:port'+k.slice(1):'port:'+k)
const head=p('go:green go:market go:quay go:coast @Gate @Market @Lane @House pears')
const lens=p('sink1 sinkstoop sinklaundry holdwater sinkyard grabglass breathe floatglass sinktower sluice grabclapper floatclapper sinkstoop sinklip rise')
const spring=p('sink0 sinkstoop sinkovens sinkpier breathe graboar floatoar sinkschool sluice grabspring sinkovens sinkstoop sinklip rise')
const light=p('prism mirror0 mirror1 mirror1 mirror2 mirror3 mirror3 beam')
const visit=p('sink1 sinkstoop sinktower sinknine sinksky tapglass sluice sinkyard breathe sinklaundry sinkstoop sinklip rise')
const answers=p('prism mirror0 mirror1 mirror2 mirror2 mirror3 mirror3 mirror4 beam')
const night=p('prism mirror0 mirror0 mirror1 mirror2 mirror3 mirror4 mirror4 mirror5 beam')
export const morning=[head,lens,spring,light,visit,answers,p('back @Stairs @Bank shownel echoboat callnel @Stairs @House deep'),night]
export const wellTests=[
 {name:'Beam through the ninth door',steps:morning,check:c=>c.done('port:nightboat')&&c.f.echo.nel==='boat'&&c.has('portBeam')},
 {name:'An interrupted descent',steps:[head,p('sink0 sinkstoop grabtile sinkovens grabash sinkpier breathe back @Lane @House deep dive ropealarm sink1 sinkstoop grabtile sinklip rise gearwater salvagetile')],check:c=>c.f.vents.includes('pier')&&!c.f.raised.includes('ash')&&c.f.taken.includes('tile')}
]

