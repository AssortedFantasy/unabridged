const a=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.includes(':')?k:'cloth:'+k)
const yard=a('@green','@market','buy:salt','@clothYard')
const length=[yard,a('help','@clothPens','shear','@clothWool','raw','scourwool','away','yarn','spinwool','drawWarp','spinwool','drawFill','@clothLoom','warp','warpclothWoolWarp','weft','weftclothWoolFill')]
const wool=[length,'cloth:weave']
const quick=['go:green','spin',...a('@market','@clothYard','@clothCut','unroll','opencloth')]
const sew=(g,k,...opts)=>a('group'+g,'cut'+k,'lay',...opts,'sew')
const purple=[wool,a('@clothVat','cupboard','getred','getblue','rinse','paint','inkred','paint','inkblue','mode','patternstripe','fix','dip','@clothCut')]
const again=[a('@clothYard','@clothLoom','weave','@clothYard','@clothCut')]
const lots=[yard,a('@clothWool','shop','buyLinen','buyLinen','buyLinen','buyLinen','away','yarn'),
  ...Array(2).fill(a('spinlinen','drawWarp','spinlinen','drawFill')),a('@clothLoom','warp','warpclothLinenWarp','weft','weftclothLinenFill','weave','@clothYard','@clothCut')]
const flat=[lots,sew('bed','Curtain'),again,sew('room','Cloth'),again,sew('room','Rush'),again,sew('bed','Sheet'),a('@clothYard','@clothFlat','site0','placeCurtain','site4','placeRush','site6','placeCloth')]
const noCut=a('@clothYard','@market')
export default [
 {name:'commission and gift',steps:[wool,'go:clothYard','go:clothCut',sew('body','Tunic'),a('@clothTailor','client0','@clothYard','@market','@quay','measure','adjust0','adjust2','deliver','packet')],check:c=>c.has('clothMeasure')&&c.done('cloth:ferry')&&c.at==='free'},
 {name:'house fashions',steps:[purple,sew('head','Cap'),sew('feet','Mitts'),a('wear:clothCap','wear:clothMitts'),noCut,a('fair','atshow','showCap','remove:clothMitts','atsell','sellMitts')],check:c=>c.f.current.vine.style==='work'&&c.f.sales===1&&!c.f.labels.clothMitts},
 {name:'test the window light',steps:[flat,a('site0','lift','guest','tenant1','housekeep','site0','placeCurtain')],check:c=>c.f.tenants.includes(1)&&c.has('ink',2)&&c.has('cloth',2)},
 {name:'two caps different finishes',steps:[quick,sew('head','Cap'),'go:clothYard','go:market','buy:cloth','buy:oil',a('@clothYard','@clothCut','unroll','opencloth'),sew('head','Cap','edge','edgewax'),a('wear:clothCap','@clothTailor','labelCap','cycle')],check:c=>c.trait('rain')===1&&c.count('clothCap')===2&&c.f.labels.clothCap[0].number===1},
  {name:'the roadside hood',steps:[quick,sew('head','Hood'),'wear:clothHood'],check:c=>c.trait('warmth')===2},
  {name:'hand draft',steps:[length,a('ties','tie0','end0','tieback','chain','press3','press4','frame','weave')],check:c=>c.f.lengths===1},
  {name:'coat and matching socks',steps:[purple,sew('coat','Coat','fit','fitclose'),sew('feet','Socks'),'wear:clothCoat','wear:clothSocks'],check:c=>c.f.labels.clothCoat[0].stripe==='purple'&&c.trait('warmth')>=5&&c.trait('speed')===1},
  {name:'pond and ply',steps:[yard,a('@clothWool','raw','flax','ret3'),'rest',a('break','away','yarn','spinlinen','drawPly','spinlinen','drawPly','@clothLoom','warp','warpclothLinenPly','weft','weftclothLinenPly','patterns','draftbasket','bolt','@clothYard','@clothCut','unroll','openclothLinenBasket'),sew('bed','Curtain')],check:c=>c.has('clothCurtain')},
  {name:'common grazing',steps:[yard,a('@clothPens','shear','rent','flock0','graze0','clip','flock1','graze1','clip','flock2','graze2','clip','rights','@fell','road','@clothPens','common')],check:c=>c.done('cloth:common')}
]
