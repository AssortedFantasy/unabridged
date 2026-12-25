const p=str=>str.trim().split(/\s+/).map(k=>k.includes(':')||k==='rest'?k:'flora:'+k)
const green=p('go:green look')
const fen=p('go:woods go:fen look')
export default [
  {name:'Field basket',steps:[green,p('pickFlax pickMint rest pickFlax bag useFlax makefloraBast')],check:c=>c.has('floraBast',2)&&c.tagged('spice').includes('floraMint')},
  {name:'Clipping and carrying',steps:[green,p('go:market buy:wood go:green look groups modesweep home pickFlax bag useFlax makefloraBag wear:floraBag go:woods look pickOak')],check:c=>c.trait('haul')>=2&&c.f.sites.green.soil===4},
  {name:'Carried plants',steps:[green,p('pickFlax go:woods look works thin home stands plant plantFlax rest rest rest reap0')],check:c=>c.done('flora:move')&&c.has('floraFlax',2)},
  {name:'First honey',steps:[green,p('stock rearbee runblooms rest rest lift')],check:c=>c.has('floraRoseHoney')},
  {name:'Leaf dressing',steps:[green,p('pickMint go:woods look works soil dressloam')],check:c=>c.f.sites.woods.dressed==='loam'},
  {name:'A clean collar',steps:[green,p('groups groupblooms pickRose home bag useRose makefloraRosewater tonic takefloraRosewater')],check:c=>c.trait('speech')===2},
  {name:'Beneath the reeds',steps:[green,fen,p('tags tagfiber pickReed')],check:c=>c.has('floraReed')},
  {name:'Keep a record',steps:[green,p('groups modestudy home pickClover groups groupwoody pickWillow home book readWillow')],check:c=>!c.has('floraWillow')&&c.f.studied===2},
  {name:'Cottage rights',steps:[green,p('case wool names go:woods look case sleepers go:fen look pickRush pickReed rest pickRush pickReed case sill mats go:woods go:green go:market go:quay look case key go:market look case common go:pass look pickHide case son shared')],check:c=>c.done('flora:common')&&c.f.sites.woods.work.roof&&c.f.sites.pass.work.roof},
  {name:'The ditch',steps:[green,p('case wool names'),p('go:market buy:wood buy:wood buy:iron go:green go:woods look case sleepers drainage go:fen look case sill go:woods go:green go:market go:quay look case key go:market look case carriers go:pass look pickHide case son widow go:market go:green look case thanks')],check:c=>c.done('flora:carriers')&&c.has('floraMark')}
]
