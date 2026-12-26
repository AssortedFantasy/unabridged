const p=s=>s.split(' ').map(k=>k.includes(':')?k:k.startsWith('@')?'go:port'+k.slice(1):'port:'+k)
const head=p('go:green go:market go:quay go:coast @Gate @Market @Lane @House pears')
const lens=p('sink1 sinkstoop sinklaundry holdwater sinkyard grabglass breathe floatglass sinktower sluice grabclapper floatclapper sinkstoop sinklip rise')
const spring=p('sink0 sinkstoop sinkovens sinkpier breathe graboar floatoar sinkschool sluice grabspring sinkovens sinkstoop sinklip rise')
const light=p('prism mirror0 mirror1 mirror1 mirror2 mirror3 mirror3 beam')
const visit=p('sink1 sinkstoop sinktower sinknine sinksky tapglass sluice sinkyard breathe sinklaundry sinkstoop sinklip rise')
const answers=p('prism mirror0 mirror1 mirror2 mirror2 mirror3 mirror3 mirror4 beam')
const night=p('prism mirror0 mirror0 mirror1 mirror2 mirror3 mirror4 mirror4 mirror5 beam')
export const morning=[head,lens,spring,light,visit,answers,p('back @Stairs @Bank shownel echoboat callnel @Stairs @House deep'),night]
const fares=p('nightline night5 board0 rowK rowB board2 rowC rowP board4 rowA rowH endride tunnel digline3 nightline')
const family=p('night0 board0 rowK board1 rowB pauseboat pauseboat board4 rowK rowH endride tunnel digline2 nightline')
const join=p('go:portLane go:portMarket go:portGate go:coast go:quay go:free go:spire go:tenementYard tenement:join tenement:visit4 tenement:shift tenement:swap1 tenement:visit3 tenement:helpwater tenement:table tenement:visit5 tenement:helpsun tenement:table tenement:serve')
const returnPort=p('go:spire go:free go:quay go:coast @Gate @Market @Lane @House nightline')
const rescue=p('go:green go:vine go:free go:spire go:tenementYard tenement:join tenement:serve tenement:serve tenement:serve tenement:visit1 tenement:shift tenement:swap5 tenement:rain tenement:boat tenement:launch0')
export const wellTests=[
 {name:'The clock and the lamp',steps:[head,p('sink1 sinkstoop sinkovens sinktheatre grabweights breathe sinkferry grabflame sluice sinklip rise back showsa echochild @Lane @Market @Gate showpete echolamp callpete')],check:c=>c.has('portTea')&&c.f.echo.sa==='child'},
 {name:'A fourth sea',steps:[morning,join,p('tenement:serve tenement:serve tenement:visit4 tenement:shift tenement:swap3 tenement:rain tenement:boat tenement:sky3 tenement:launch4 tenement:long0 tenement:long2 tenement:land tenement:guest9 tenement:packet')],check:c=>c.state.flags.tenement.sent.includes(9)},
 {name:'Sarra receives a nursery',steps:[rescue,Array.from('001111222233300',v=>'tenement:row'+v),p('tenement:land tenement:guest0 tenement:packet'),returnPort.slice(0,-1),p('hosts request0 sponsorsa @Lane @Market @Gate go:coast go:quay go:free go:spire go:tenementYard tenement:guest0 tenement:mail')],check:c=>c.f.sponsors[0].who==='sa'&&c.state.flags.tenement.guest==='company'},
 {name:'Public service through all six wells',steps:[morning,fares,family,p('night1 rowA pauseboat board1 rowP board0 rowB rowK rowH endride night2 board0 rowK board1 rowB rowC rowP board2 rowC rowB rowK rowH endride night3 rowA rowP board0 rowB board1 rowK rowH rowA board2 rowH endride decision decreebeds portwork')],check:c=>c.f.runBook.every(r=>r.ok)&&c.done('port:grant')&&c.has('portStew',2)},
 {name:'A school party from Basket End',steps:[morning,join,returnPort,p('night4 board0 rowX board1 rowC rowX rowH endride night0 board0 rowK rowB rowK rowH endride back sky'),p('tenement:party tenement:caller0 tenement:host1 tenement:visit1 tenement:helplift tenement:table tenement:serve tenement:well nightline night1')],check:c=>c.done('port:skyway')&&c.at==='portHouse'&&c.f.dayBoat.cap===3},
 {name:'Beam through the ninth door',steps:morning,check:c=>c.done('port:nightboat')&&c.f.echo.nel==='boat'&&c.has('portBeam')},
 {name:'An interrupted descent',steps:[head,p('sink0 sinkstoop grabtile sinkovens grabash sinkpier breathe back @Lane @House deep dive ropealarm sink1 sinkstoop grabtile sinklip rise gearwater salvagetile')],check:c=>c.f.vents.includes('pier')&&!c.f.raised.includes('ash')&&c.f.taken.includes('tile')}
]
