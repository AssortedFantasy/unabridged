const a=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.includes(':')?k:'cloth:'+k)
const yard=a('@green','@market','buy:salt','@clothYard')
const length=[yard,a('help','@clothPens','shear','@clothWool','raw','scourwool','away','yarn','spinwool','drawWarp','spinwool','drawFill','@clothLoom','warp','warpclothWoolWarp','weft','weftclothWoolFill')]
const wool=[length,'cloth:weave']
const quick=['go:green','spin',...a('@market','@clothYard','@clothCut','unroll','opencloth')]
const sew=(g,k,...opts)=>a('group'+g,'cut'+k,'lay',...opts,'sew')
const purple=[wool,a('@clothVat','cupboard','getred','getblue','rinse','paint','inkred','paint','inkblue','mode','patternstripe','fix','dip','@clothCut')]
export default [
  {name:'the roadside hood',steps:[quick,sew('head','Hood'),'wear:clothHood'],check:c=>c.trait('warmth')===2},
  {name:'hand draft',steps:[length,a('ties','tie0','end0','tieback','chain','press3','press4','frame','weave')],check:c=>c.f.lengths===1},
  {name:'coat and matching socks',steps:[purple,sew('coat','Coat','fit','fitclose'),sew('feet','Socks'),'wear:clothCoat','wear:clothSocks'],check:c=>c.f.labels.clothCoat[0].stripe==='purple'&&c.trait('warmth')>=5&&c.trait('speed')===1},
  {name:'pond and ply',steps:[yard,a('@clothWool','raw','flax','ret3'),'rest',a('break','away','yarn','spinlinen','drawPly','spinlinen','drawPly','@clothLoom','warp','warpclothLinenPly','weft','weftclothLinenPly','patterns','draftbasket','bolt','@clothYard','@clothCut','unroll','openclothLinenBasket'),sew('bed','Curtain')],check:c=>c.has('clothCurtain')},
  {name:'common grazing',steps:[yard,a('@clothPens','shear','rent','flock0','graze0','clip','flock1','graze1','clip','flock2','graze2','clip','rights','@fell','road','@clothPens','common')],check:c=>c.done('cloth:common')}
]
