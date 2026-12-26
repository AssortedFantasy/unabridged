import {shop} from './workshop.mjs'
const s=words=>words.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'stone:'+k)
const pass=s('@green @market @pass')
const mine=[pass,s('@mine join')]
const renewed=[mine,s('visit xD core xA core rights rent labor inspect quarry quarry quarry scale quarry quarry quarry retire scale')]
const bells=[mine,s('@stoneHall @stoneBell drillshed bellm6 bellm12 bellm13 bellw0 bellswap bellm11 bellm17 bellm16 bellw0 bellSign')]
const school=[bells,s('drillkiln bellm6 bellm12 bellw0 bellswap bellm11 bellm17 bellm16 bellm17 bellm23 bellw0 bellSign bellviewcrew bellhandmira bellhandlad bellview drillsluice bellm6 bellm7 bellswap bellm11 bellm10 bellm16 bellm22 bellm21 bellm20 bellm19 bellm18 bellp0 bellw0 bellswap bellw0 bellSign')]
const cases=[school,s('drillsteps bellm6 bellm12 bellw0 bellswap bellm11 bellm17 bellm16 bellm22 bellm21 bellp0 bellw0 bellSign drilllower bellm6 bellm12 bellw0 bellswap bellm11 bellw0 bellm4 bellm10 bellm9 bellm15 bellm21 bellm22 bellm23 bellp0 bellw0 bellSign')]
const survey=s('visit book section evidence')
const nett=['go:green','go:market','buy:ink',s('@pass @mine join @stoneHall file @mine'),survey,s('@pass @ruin'),survey,s('@court'),survey,s('@free'),survey,s('@quay'),survey,s('@market @pass @mine @stoneHall evidencemine evidenceruin evidencecourt evidencequay cast ledger writ @stoneShop roomkiln planPipe make @stoneHall @mine @pass @ruin @court findbook canal hear')]
const hammer=['go:green','go:market','buy:wood','buy:iron',s('@pass @mine @stoneHall @stoneShop roomkit planHammer trial adjustpush adjustease adjustcool adjustpush'),'wear:stoneHammer']
const beam=[mine,s('visit book section inspect glean @stoneHall @stoneWash beam socket0 seatstoneQuartz socket1 seatstonePyrite socket2 seatstoneHematite shift0out benchjobs case4 publish carrybeam'),'wear:stoneBeam']
const wire=['go:green','go:market','buy:iron','buy:iron',s('@pass @mine @stoneHall @stoneShop roommetal planWirecoil trial adjustpush adjustease adjustease adjustcold jig')]
const sorted=s('splitwash4 liftstonePyrite splitwash3 liftstoneMalachite liftstoneAzurite liftstoneQuartz inspect break wash')
const screened=[mine,s('visit core rights rent inspect break wash'),sorted,sorted,s('inspect scale break wash screen')]
const offered=(c,k)=>{
  let can=false
  shop(c,(id,_,opts)=>{if(id===k)can=!opts.disabled})
  return can
}
export const tests=[
  {name:'Earn a cooperative day during a paid lease',steps:renewed,check:c=>c.f.plots.mine.dues===4&&c.f.plots.mine.tenure==='shares'&&c.count('stoneQuartz')===9&&c.f.repairs===1},
  {name:'Use pressed rubble to open the drovers’ road',steps:[renewed,s('@stoneHall @stoneShop roommasonry planBlock make @stoneHall @mine visit rights wall inspect trace quarry press @pass visit rights works')],check:c=>c.f.works.includes('pass')&&!c.f.plots.mine.damage&&c.f.plots.mine.roof===4},
  {name:'Drain a lower face into the terraces',steps:[renewed,s('@stoneHall @stoneShop roommasonry planPaver make @stoneHall @mine visit rights cress inspect d1 quarry cresscut')],check:c=>c.has('herb')&&!c.f.plots.mine.damage&&!c.f.plots.mine.water},
  {name:'Pass a stretcher between crews before loading the powder',steps:[mine,s('@pass @high @sun visit book section @high @pass @mine @stoneHall @stoneBell bellviewcounty drill@sun bellm6 bellm12 bellm13 bellm14 bellswap bellm11 bellm17 bellm16 bellm15 bellswap bellhP bellm20 bellp0 bellswap bellw0 bellswap bellw0 bellSign')],check:c=>!!c.f.bell.maps.sun},
  {name:'Tupp’s two staircases',steps:[cases,s('bellviewoffice bellPlan bellBoy bellFundnight bellFundday')],check:c=>c.done('stone:watch')&&c.has('stoneBreather')&&c.f.bell.appeal==='day'},
  {name:'Cage and roof patrol',steps:[mine,s('visit book section @stoneHall @stoneBell bellviewcounty drill@mine bellm6 bellundo bellm6 bellm12 bellw0 bellswap bellm11 bellm17 bellm16 bellm22 bellp0 bellw0 bellSign bellviewpost bellpostmine cagemine visit rights rent inspect break rescue')],check:c=>c.at==='stoneBell'&&!!c.f.bell.maps.mine&&c.f.plots.mine.roof===0},
  {name:'Two trays of inseparable blues',steps:screened,check:c=>c.f.batches===10&&c.count('stonePyrite')===8&&c.count('stoneQuartz')===11&&c.f.lots.length===2&&c.f.lots.every(t=>t.source==='mine'&&t.lot.stoneMalachite&&t.lot.stoneAzurite&&Object.keys(t.lot).length===2)},
  {name:'The broker pays the premium once and the mill replaces a sold rack',steps:[screened,s('@stoneHall @stoneArchive listtrade cashstonePyrite lotstonePyrite cashstoneRack @stoneHall @stoneWash replaceRack')],check:c=>c.has('stoneRack')&&!c.has('stonePyrite')&&c.count('coin')===11},
  {name:'Set the jig twice, then run out of metal',steps:wire,check:c=>c.count('stoneWirecoil')===4&&!offered(c,'make')&&!offered(c,'trial')&&!offered(c,'jig')},
  {name:'Reshape a coil without doubling it',steps:[wire,s('back planPlate make')],check:c=>c.count('stoneWirecoil')===3&&c.has('stonePlate')&&offered(c,'make')&&!offered(c,'trial')},
  {name:'Save the red earth for the slip',steps:['go:green','go:market','buy:wood',s('@pass @mine join @pass @market @green @vine visit xC core @free visit xB core @quay @market @pass @mine @stoneHall @stoneShop roomkiln planTile make')],check:c=>c.has('stoneTile')&&!c.has('stoneCob')&&!c.has('stoneTerra')},
  {name:'A working beam at its home outcrop',steps:[beam,s('@stoneHall @mine')],check:c=>c.f.jobs.includes(4)&&c.trait('might')>=1&&c.trait('dig')>=1},
  {name:'Assay a parcel from afar',steps:[beam,s('benchplaces postmine askstonePyrite socket2 seatstoneMalachite socket0 seatstoneHematite shift0in post unmake')],check:c=>c.count('stonePyrite')===2&&c.has('stoneQuartz')&&!c.trait('might')},
  {name:'A district pension',steps:[nett,s('fund @ruin @pass @mine @stoneHall memorial')],check:c=>c.done('stone:district')&&c.has('stoneRule')},
  {name:'Return to the lower ground',steps:[nett,s('share @ruin @pass @mine visit rights rent inspect d1 core quarry @stoneHall pension')],check:c=>c.done('stone:pension')&&c.f.pension===1},
  {name:'A claim for the school',steps:['go:green','go:market','buy:wood',s('@pass @mine join @pass @ruin visit xD core @pass @mine @stoneHall @stoneShop roomkiln planBrick make @stoneHall @mine visit rights works inspect quarry')],check:c=>c.f.works.includes('mine')&&c.f.plots.mine.tenure==='open'},
  {name:'Melt a steel bar',steps:[mine,s('@pass @market @green @woods visit core @green @market'),'buy:iron',s('@pass @mine @stoneHall @stoneShop roomalloy planSteel make')],check:c=>c.has('stoneSteel')},
  {name:'A cabinet of ore',steps:[mine,s('visit book section @stoneHall @stoneArchive listmuseum mountstoneMalachite listdrawers articlestoneMalachite')],check:c=>c.f.mounted.includes('stoneMalachite')&&!c.has('stoneMalachite')},
  {name:'Work to the marks',steps:hammer,check:c=>c.f.expert.includes('stoneHammer')&&c.trait('dig')===3},
  {name:'Separate a concentrate',steps:[mine,s('visit core rights rent inspect break wash splitwash4 liftstonePyrite bale')],check:c=>!c.f.lots.length&&c.has('stoneQuartz')&&c.has('stonePyrite')&&c.f.batches===1},
  {name:'Private settlement',steps:[mine,s('@stoneHall file @mine'),survey,s('@pass @ruin'),survey,s('@pass @mine @stoneHall evidencemine evidenceruin settle')],check:c=>c.done('stone:settle')},
  {name:'Relief for the widows',steps:[mine,s('visit book section @pass visit core @mine @stoneHall @stoneStudio briefs briefnett artrelief subjectwork partstoneSlate cutflat partstoneHematite cutflat partstoneMalachite cutflat partstoneShale cutflat presentnett')],check:c=>c.f.clients.includes('nett')},
  {name:'The metal house',steps:['go:green','go:market','buy:wood',s('@pass @mine join visit xB core @stoneHall @stoneShop roomsmelt planCopper make')],check:c=>c.has('stoneCopper')},
]
