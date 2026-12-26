const a=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.includes(':')?k:'cloth:'+k)
const yard=a('@green','@market','buy:salt','@clothYard')
const length=[yard,a('help','@clothPens','shear','@clothWool','raw','scourwool','away','yarn','spinwool','drawWarp','spinwool','drawFill','@clothLoom','warp','warpclothWoolWarp','weft','weftclothWoolFill')]
const wool=[length,'cloth:weave']
const quick=['go:green','spin',...a('@market','@clothYard','@clothCut','unroll','opencloth')]
const paired=[quick,a('@clothYard','@market','buy:cloth','@clothYard','@clothCut','unroll','opencloth','groupcoat','cutCoat','contrast','pair1')]
const sew=(g,k,...opts)=>a('group'+g,'cut'+k,'lay',...opts,'sew')
const purple=[wool,a('@clothVat','cupboard','getred','getblue','rinse','paint','inkred','paint','inkblue','mode','patternstripe','fix','dip','@clothCut')]
const again=[a('@clothYard','@clothLoom','weave','@clothYard','@clothCut')]
const lots=[yard,a('@clothWool','shop','buyLinen','buyLinen','buyLinen','buyLinen','away','yarn'),
  ...Array(2).fill(a('spinlinen','drawWarp','spinlinen','drawFill')),a('@clothLoom','warp','warpclothLinenWarp','weft','weftclothLinenFill','weave','@clothYard','@clothCut')]
const flat=[lots,sew('bed','Curtain'),again,sew('room','Cloth'),again,sew('room','Rush'),again,sew('bed','Sheet'),a('@clothYard','@clothFlat','site0','placeCurtain','site4','placeRush','site6','placeCloth')]
const noCut=a('@clothYard','@market')
const stairs=[quick,'go:clothStairs',{id:'cloth:sign',answer:'Eight needles'}]
const send=[a('@clothCut','grouphead','cutCap','lay','hand0','@clothStairs'),'rest','cloth:collect0']
const tenant=n=>a('guest','tenant'+n,'housekeep')
const school=[yard,a('@clothLoom','@clothSchool')]
const fly=(id,moves)=>['cloth:launch'+id,...[...moves].map(k=>'cloth:fly'+['coast','dive','climb','slip','brake','lift','race']['gdcsblr'.indexOf(k)])]
const errands=[fly('green','ggg'),fly('sheep','dgg'),fly('oven','ggds')]
const skytrail=[errands,fly('star','grcdsb'),fly('wire','cldrggcb')]
const fair=[quick,sew('head','Cap'),a('wear:clothCap','@clothYard','@clothLoom','@clothSchool'),fly('green','ggg'),
  a('airshow','model1','plotmarket','plotvine','plotfree','plotspire','plotcourt','tour','flyadvice')]
const fairMoves=fly('green','dlcdlcgg').slice(1)
const guests=[flat,a('site0','lift'),tenant(1),a('site0','placeCurtain','@clothYard','@clothPens','shear','shear','@clothWool','away','raw','scourwool','scourwool','away','yarn'),
  ...Array(2).fill(a('spinwool','drawWarp','spinwool','drawFill')),
  a('@clothLoom','warp','warpclothWoolWarp','weft','weftclothWoolFill','weave','@clothYard','@clothCut'),
  sew('room','Kilim'),again,sew('bed','Blanket'),again,sew('room','Panel'),again,sew('room','Panel'),
  a('@clothYard','@clothFlat','site4','placeKilim','site6','lift'),tenant(0),
  a('site6','placeCloth','site2','placeBlanket','site7','placePanel','site5','placePanel'),tenant(2),tenant(3),tenant(5),
  a('site7','lift'),tenant(4),'cloth:guild']
const hang=s=>a('hanghouses',...[...s].map(n=>'house'+n),'castoff')
const mixed=(purchase,...finishes)=>[a('@green','@market',...purchase,'buyBoll','buyCocoon',
  'away','raw','scourcotton','scoursilk','away','yarn','spincotton','drawWarp','spinsilk','drawFill','starch',...finishes,
  '@clothLoom','warp','warpclothCottonWarp','weft','weftclothSilkFill','weave','@clothVat','size')]
export default [
 {name:'One warp for cotton bedding and silk curtains',steps:[mixed(['@clothYard','@clothWool','shop','buyWool'],'batclothWool'),a('@clothYard','@clothCut'),
   sew('bed','Coverlet'),sew('bed','Bolster'),again,sew('room','Drape')],
   check:c=>c.has('clothCoverlet')&&c.has('clothDrape')&&c.has('clothWadding')&&c.f.labels.clothBolster[0].grade===3&&c.f.rolls[0].grid.split('.').length===3},
 {name:'Fly a leaf print and stamp the remainder',steps:[mixed(['buy:wood','@clothYard','@clothWool','shop'],'tape','lace'),
   a('mode','carve','patternleaf','cupboard','getred','rinse','paint','inkred','dip','@clothLoom','@clothSchool','airframe','aircut','sewclutch',
     'aircut','sewtack','airback','launchgreen','flytack','flycoast','flycoast','@clothLoom','@clothVat','mode','patterndiamond','dip')],
   check:c=>c.f.fly.records.green.gold&&c.f.fly.wings[0].fitting==='clutch'&&c.f.fly.wings[1].fitting==='tack'&&c.f.rolls[0].motif==='diamond'&&!c.f.baths},
 {name:'Lease the common and ply the salt marsh underdown',steps:['go:green',Array(8).fill('spin'),
   a('@market','buy:wood','@clothYard','@clothPens','shear','rent','flock0','graze0','clip','flock1','graze1','clip','flock2','graze2','clip',
     'restfield','rights','private','@clothWool','yarn','spinhair','drawPly')],
   check:c=>c.done('cloth:lease')&&c.has('clothWool',6)&&c.has('clothHairPly',4)&&c.f.pasture.every(n=>n===3)},
 {name:'Refit the mitts with waxed wool',steps:['go:green','spin',a('@market','@clothYard','@clothWool','shop','buyShears','wear:clothShears',
   '@clothPens','shear','@clothWool','away','raw','scourwool','away','yarn','spinwool','drawFill','thread','@clothYard','@clothCut','unroll','opencloth'),
   sew('feet','Mitts','fit','fitclose'),a('@clothTailor','labelMitts','redo','redo','wear:clothMitts')],
   check:c=>c.has('clothFleece')&&c.f.labels.clothMitts[0].grade===3&&c.trait('speed')===1&&!c.has('clothThread')},
 {name:'Ten neighbours and two different moorings',steps:[school,skytrail,fly('yellow','grsglsg'),'cloth:voyage',hang('15432'),
   a('alight','ridehome'),hang('25314'),hang('51234'),hang('15423'),'cloth:alight'],
   check:c=>c.at==='court'&&c.has('clothYoke')&&c.done('cloth:allnear')},
 {name:'One original on five rooftops',steps:[fair,fairMoves],
   check:c=>c.done('cloth:returnwind')&&c.f.friends.court===1&&c.f.current.spire.until===c.hour+48&&c.f.bills.fans.length===5},
 {name:'A missing model earns no orders',steps:[fair,'remove:clothCap',fairMoves],
   check:c=>!c.f.current.spire&&!c.f.bills.fans.length&&!c.f.fly.air},
 {name:'All stars on the borrowed wing',steps:[school,skytrail,fly('stairs','glgrsc'),fly('spool','rlbsc'),fly('yellow','grsglsg')],
   check:c=>c.has('clothGlider')&&c.has('clothFeather')&&c.done('cloth:village')&&c.f.fly.rescued.length===5},
 {name:'Tow the village piecemeal',steps:[school,skytrail,fly('yellow','gdggggg'),fly('yellow','grsglsg')],
   check:c=>c.f.fly.rescued.length===5&&c.count('clothCloudBell')===1&&c.f.fly.records.yellow.gold},
 {name:'A wing from four squares, a real flight and the rest still on the board',steps:[wool,a('@clothSchool','airframe','aircut','airback','launchgreen','flystep','flyundo','@clothLoom','@clothSchool','flycoast','flycoast','flycoast','@clothLoom','@clothYard','@clothCut'),sew('head','Hood')],
   check:c=>c.f.fly.records.green.gold&&c.has('clothHood')&&c.f.rolls[0].grid.split('.').length===21},
 {name:'Compare a spare cap and take the better offer',steps:[quick,a('@clothYard','@market','buy:oil','@clothYard','@clothCut'),sew('head','Cap','edge','edgewax'),a('wear:clothCap','repeatCap','edge','edgeplain','sew','@clothYard','@clothRoad','swatchCap','indexmarkets','indexquay','@clothYard','@market','@quay','fair','sellCap')],check:c=>c.f.friends.quay===1&&c.f.sales===1&&c.wears('clothCap')&&c.f.labels.clothCap[0].number===1&&c.trait('rain')>=2},
 {name:'A one-coin repeat pays down one coin',steps:[quick,sew('head','Cap'),a('repeatCap','sew','@clothStairs','sign','advance','@clothCut','@clothYard','@market','fair','sellCap','sellCap')],check:c=>c.f.shop.loan===15&&!c.has('clothCap')},
 {name:'a greatcoat from two small squares',steps:[paired,a('divide','sew','wear:clothCoat')],check:c=>c.f.rolls.every(r=>r.grid.split('.').length===2)&&c.f.labels.clothCoat[0].panels.length===4&&c.trait('warmth')>=3},
 {name:'undo chalk on two rolls',steps:[paired,a('pin0','switch','pin0','unpin','divide','cancel')],check:c=>c.f.rolls.every(r=>r.grid==='.'.repeat(16))&&c.f.rolls.length===2&&!c.f.cut},
 {name:'contrast lining from another length',steps:[purple,sew('body','Tunic'),a('@clothYard','@market','buy:cloth','@clothYard','@clothCut','unroll','opencloth','grouphead','cutCap','pin0','contrast','pair1','lay','sew','repeatCap','sew')],check:c=>c.f.labels.clothCap.length===2&&c.f.labels.clothCap.every(x=>x.weft==='wool'&&x.motif==='pieced'&&x.panels.join('/')==='2/1')},
 {name:'two chalk plans on one square',steps:[quick,a('@clothYard','@market','buy:oil','buy:oil','@clothYard','@clothCut'),sew('head','Cap','fit','fitclose','edge','edgewax'),a('repeatCap','sew')],check:c=>c.count('clothCap')===2&&c.f.labels.clothCap.every(x=>x.fit==='close'&&x.edge==='wax')&&!c.has('oil')&&c.f.rolls[0].grid.split('.').length===5},
 {name:'move a curtain directly and follow a guest request',steps:[flat,a('site0','shift7','site1','shift7','guest','tenant1','site1','lift','tenant1','housekeep')],check:c=>c.f.tenants.includes(1)&&c.f.labels.clothCurtain[0].number===1&&c.f.aim===-1},
 {name:'Lis sees her own seam',steps:[['path:past','path:pastcell'],stairs,'cloth:rate',send,'cloth:false',a('@clothCut','@clothYard','@market','fair','sellCap')],check:c=>c.f.shop.barred.includes('market')&&c.done('cloth:cutter')},
 {name:'a closed ring',steps:[['path:past','path:pastfield'],stairs,'cloth:picket',send,'cloth:skim'],check:c=>c.done('cloth:picket')&&c.f.labels.clothCap[0].mark==='Lis'},
 {name:'the buyer takes the key',steps:[['path:past','path:pastcell','path:trainguile','path:takebarter'],stairs,'cloth:rate',send,'cloth:corner'],check:c=>c.done('cloth:corner')},
 {name:'a home for six households',steps:guests,check:c=>c.done('cloth:home')&&c.done('cloth:guild')},
 {name:'a builder at the Lashings',steps:[wool,a('@clothYard','@clothCut'),sew('back','Cape'),a('@clothTailor','client2','@clothYard','@market','@green','@woods','@fen','@fenLock','@fenRafts','measure','adjust2','deliver','fen:tow0')],check:c=>c.done('fen:afloat')&&!c.has('fenBoat')},
 {name:'rewash a shoot',steps:[a('@green','@woods','@fen','@fenLock','@fenRafts','fen:bank','@fenLock','@fen','@woods','@green','@market','@clothYard','@clothWool','raw','dressfenTow')],check:c=>c.has('clothNettle',2)},
 {name:'commission and gift',steps:[wool,'go:clothYard','go:clothCut',sew('body','Tunic'),a('@clothTailor','client0','@clothYard','@market','@quay','measure','adjust0','adjust2','deliver','packet')],check:c=>c.has('clothMeasure')&&c.done('cloth:ferry')&&c.at==='free'},
 {name:'A felt dress starts a fashion that outlasts the feast',steps:[yard,a('@clothTailor','client7','@clothYard','@clothPens','shear','@clothWool','raw','scourwool','away','yarn','felt','@clothYard','@clothCut','unroll','openclothFelt'),
   sew('coat','Dress','fit','fitclose'),sew('head','Cap'),a('@clothYard','@market','@green','@vine','measure','adjust0','adjust0','deliver'),'rest','rest','rest',a('sampleweave','fair','sellCap')],
   check:c=>c.f.roadClothes.vine.choice==='weave'&&c.f.friends.vine===4&&!c.has('clothDress')},
 {name:'A second cape to keep the boat dry',steps:[lots,a('@clothYard','@market','sell:bread','buy:oil','@clothYard','@clothCut'),sew('back','Cape','edge','edgewax'),again,sew('back','Cape'),
   a('@clothTailor','client2','@clothYard','@market','@green','@woods','@fen','@fenLock','@fenRafts','measure','adjust2','deliver','second'),'rest','rest','rest','cloth:sampleedge'],
   check:c=>c.f.roadClothes.fenRafts.choice==='edge'&&c.f.friends.fenRafts===3&&!c.has('clothCape')},
 {name:'house fashions',steps:[purple,sew('head','Cap'),sew('feet','Mitts'),a('wear:clothCap','wear:clothMitts'),noCut,a('fair','atshow','showCap','remove:clothMitts','atsell','sellMitts')],check:c=>c.f.current.vine.style==='work'&&c.f.sales===1&&!c.f.labels.clothMitts},
 {name:'test the window light',steps:[flat,a('site0','lift','guest','tenant1','housekeep','site0','placeCurtain')],check:c=>c.f.tenants.includes(1)&&c.has('ink',2)&&c.has('cloth',2)},
 {name:'two caps different finishes',steps:[quick,sew('head','Cap'),'go:clothYard','go:market','buy:cloth','buy:oil',a('@clothYard','@clothCut','unroll','opencloth'),sew('head','Cap','edge','edgewax'),a('wear:clothCap','@clothTailor','labelCap','cycle')],check:c=>c.trait('rain')===1&&c.count('clothCap')===2&&c.f.labels.clothCap[0].number===1},
  {name:'the roadside hood',steps:[quick,sew('head','Hood'),'wear:clothHood'],check:c=>c.trait('warmth')===2},
  {name:'hand draft',steps:[length,a('ties','tie0','end0','tieback','chain','press3','press4','frame','weave')],check:c=>c.f.lengths===1&&c.done('cloth:design')},
  {name:'A recalled herringbone keeps its figure',steps:[length,a('patterns','draftpoint','ties','record','recall0','frame','weave')],check:c=>c.f.rolls[0].weave==='fancy'&&!c.done('cloth:design')},
  {name:'An extra repeat is still tabby',steps:[length,a('ties','chain','press1','press2','frame','weave')],check:c=>c.f.rolls[0].weave==='plain'&&!c.done('cloth:design')},
  {name:'coat and matching socks',steps:[purple,sew('coat','Coat','fit','fitclose'),sew('feet','Socks'),'wear:clothCoat','wear:clothSocks'],check:c=>c.f.labels.clothCoat[0].stripe==='purple'&&c.trait('warmth')>=5&&c.trait('speed')===1},
  {name:'pond and ply',steps:[yard,a('@clothWool','raw','flax','ret3'),'rest',a('break','away','yarn','spinlinen','drawPly','spinlinen','drawPly','@clothLoom','warp','warpclothLinenPly','weft','weftclothLinenPly','patterns','draftbasket','bolt','@clothYard','@clothCut','unroll','openclothLinenBasket'),sew('bed','Curtain')],check:c=>c.has('clothCurtain')},
  {name:'common grazing',steps:[yard,a('@clothPens','shear','rent','flock0','graze0','clip','flock1','graze1','clip','flock2','graze2','clip','rights','@fell','road','@clothPens','common')],check:c=>c.done('cloth:common')}
]
