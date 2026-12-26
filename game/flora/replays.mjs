import {read} from './land.mjs'
const p=str=>str.trim().split(/\s+/).map(k=>k.includes(':')||k==='rest'?k:'flora:'+k)
const green=p('go:green look')
const fen=p('go:woods go:fen look')
const bench=p('go:green look case wool go:woods look case sleepers go:fen look case sill go:woods go:green go:market go:quay look case key go:market look case')
const list=answer=>({id:'flora:write',answer})
const steam=['go:green','spin','spin','go:market','buy:rope',p('go:green go:woods go:fell go:red look works roof home stock rearbee')]
const lastFlower=[green,p('pickClover go:market look stands plant plantClover rest rest rest rest rest rest home stock rearbee runblooms home stands uproot uproot0 home stock rest rest rest rest rest rest')]
export default [
  {name:'Corin digs the sixth improvement',steps:[
    'go:green','spin','spin',p('look case wool go:woods'),Array(5).fill('wood'),
    p('go:green go:market buy:rope buy:rope go:pass go:mine'),Array(4).fill('ore'),'wash','smelt',
    p('go:pass go:market go:green go:woods look works hedge compost road roof glass home case sleepers drainage home book estate viewwoods')],
    check:c=>c.done('flora:homestead')&&c.f.sites.woods.work.leat&&c.f.panel==='estate'},
  {name:'Free up the willow',steps:[green,p('groups groupwoody pickWillow home tags'),list('fiber -herb -bark -grain, willow'),'flora:pickFlax'],
    check:c=>c.has('floraFlax')&&c.has('floraWillow')},
  {name:'One of each',steps:[green,p('pickFlax pickMint pickWool tags'),list('fiber, flax, herb spice'),'flora:parcel'],
    check:c=>c.count('floraWool')===c.f.book.Wool.total-1&&c.f.carrier>c.hour},
  {name:'An opening in the weather',steps:[green,'flora:tags',list('mint -poison'),p('row0 sheetMint pickMint first pickMint useMint')],
    check:c=>c.f.panel==='recipe'&&c.f.book.Mint.total>=2},
  {name:'Different country',steps:[green,'flora:tags',list('mint, oak, rush'),p('row0 sheetMint pickMint go:woods look card row1 sheetOak pickOak go:fen look card row2 sheetRush pickRush card parcel')],
    check:c=>c.done('flora:round')},
  {name:'A bad spelling',steps:[green,'flora:tags',list('badspelling'),list('fibre'),p('row0 sheetFlax pickFlax card clear')],
    check:c=>!c.f.list&&c.has('floraFlax')},
  {name:'What a pen can do',steps:[p('path:past path:pastcell'),bench,p('sale go:green go:woods go:fen look modesweep pickRush')],check:c=>c.done('flora:sale')&&c.f.sites.fen.warrant&&c.f.parish.ended&&c.has('floraRush',5)},
  {name:'Boots',steps:[p('path:past path:pastsiege'),bench,p('breach go:green go:woods go:fen look pickRush')],check:c=>c.done('flora:breach')&&c.f.sites.fen.broken&&c.has('iron',4)&&c.has('floraRush')},
  {name:'Two voices carry',steps:[p('path:past path:pastcourt'),bench,p('common')],check:c=>c.done('flora:common')},
  {name:'First iron',steps:[p('path:past path:pastsiege'),green,p('groups modesweep home pickFlax')],check:c=>c.has('iron',2)&&c.f.sites.green.slag},
  {name:'Turn the water on',steps:[p('path:past path:pastmill'),green,p('go:woods look pickPitch')],check:c=>c.f.sites.woods.work.leat},
  {name:'Map the lee',steps:[p('path:past path:pastchart'),green,p('groups modestudy home pickClover')],check:c=>c.f.sites.green.refuges.Clover},
  {name:'Open interval',steps:[p('path:past path:pastcourt'),green,p('stock rearbee home pickClover')],check:c=>c.f.sites.green.brood.stock>=2},
  {name:'No waste',steps:[p('path:past path:pastfield'),green,p('pickFlax')],check:c=>c.f.sites.green.bank.field===6},
  {name:'Field basket',steps:[green,p('pickFlax pickMint rest pickFlax bag useFlax makefloraBast')],check:c=>c.has('floraBast',2)&&c.tagged('spice').includes('floraMint')},
  {name:'Clipping and carrying',steps:[green,p('go:market buy:wood go:green look groups modesweep home pickFlax bag useFlax makefloraBag wear:floraBag go:woods look pickOak')],check:c=>c.trait('haul')>=2&&c.f.sites.green.soil===4},
  {name:'Carried plants',steps:[green,p('pickFlax go:woods look works thin home stands plant plantFlax rest rest rest reap0')],check:c=>c.done('flora:move')&&c.has('floraFlax',2)},
  {name:'First honey',steps:[green,p('stock rearbee runblooms rest rest lift')],check:c=>c.has('floraRoseHoney')},
  {name:'Honeydew before the first flower',steps:[steam,p('runwoody rest rest rest lift')],check:c=>c.has('floraForestHoney')},
  {name:'A cut pine pauses the tree run',steps:[steam,p('runwoody home pickPine stock rest')],
    check:c=>read(c).brood.stock===0&&read(c,c.at,c.hour+12).brood.stock===2},
  {name:'Autumn honey keeps through the second summer',steps:steam,
    check:c=>read(c,c.at,36*24).brood.stock===6&&read(c,c.at,83*24).brood.stock===6},
  {name:'Last clover at Cloth Market',steps:lastFlower,check:c=>read(c).brood.stock===0},
  {name:'Move back to mixed forage',steps:[lastFlower,p('mixed rest rest rest rest rest rest lift')],
    check:c=>c.has('floraHoney')&&!c.has('floraRoseHoney')&&c.f.sites.market.brood.type==='bee'},
  {name:'Leaf dressing',steps:[green,p('pickMint go:woods look works soil dressloam')],check:c=>c.f.sites.woods.dressed==='loam'},
  {name:'A clean collar',steps:[green,p('groups groupblooms pickRose home bag useRose makefloraRosewater tonic takefloraRosewater')],check:c=>c.trait('speech')===2},
  {name:'Beneath the reeds',steps:[green,fen,p('tags tagfiber pickReed')],check:c=>c.has('floraReed')},
  {name:'Keep a record',steps:[green,p('groups modestudy home pickClover groups groupwoody pickWillow home book readWillow')],check:c=>!c.has('floraWillow')&&c.f.studied===2},
  {name:'Cottage rights',steps:[green,p('case wool names go:woods look case sleepers go:fen look pickRush pickReed rest pickRush pickReed case sill mats go:woods go:green go:market go:quay look case key go:market look case common go:pass look pickHide case son shared')],check:c=>c.done('flora:common')&&c.f.sites.woods.work.roof&&c.f.sites.pass.work.roof},
  {name:'The ditch',steps:[green,p('case wool names'),p('go:market buy:wood buy:wood buy:iron go:green go:woods look case sleepers drainage go:fen look case sill go:woods go:green go:market go:quay look case key go:market look case carriers go:pass look pickHide case son widow go:market go:green look case thanks')],check:c=>c.done('flora:carriers')&&c.has('floraMark')}
]
