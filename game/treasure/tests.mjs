const h=s=>s.split(' ').map(k=>k.includes(':')?k:'treasure:'+k)
const first=h('go:green go:market go:trHouse join go:market look visitA0 fix sieve citec agree')
export const tests=[
  {
    name:'Refresh the baker’s name',
    steps:[first,h('close go:green look visitA1 brace sieve citea close go:woods look visitA2 bath sieve cited close go:green go:market go:trHouse office fileA hearA foyer go:market go:green weigh go:market go:trHouse office fileA oven foyer go:market go:green collect')],
    check:c=>c.has('trBowl')&&c.done('treasure:suitA')&&c.count('bread')>=3
  },
  {
    name:'The penny against the pound',
    steps:[first,h('castAll go:pass go:mine look visitB0 fix measure citeb castAll go:pass go:market go:trHouse floor addcopy place-trA0c change roomH addcopy place-trB0b foyer visits inviteA toH talk end')],
    check:c=>c.f.links.includes(0)&&!c.has('trA0c')
  },
  {
    name:'Bread, law and a second source',
    steps:[first,h('castAll pack close go:trHouse floor addoriginal place-trA0b addloan place-bread foyer visits inviteA talk end badges badgeA')],
    check:c=>c.done('treasure:open')&&c.trait('haul')>=2&&!c.has('trA0b')
  },
  {
    name:'The missing weight',
    steps:[h('go:green go:market buy:ink go:trHouse join go:market look visitA0 rush objectc take pay citec mend agree close go:trHouse sale pricetrA0c payproof sell sold buytrA0c')],
    check:c=>c.has('trA0c')&&!c.f.files.A0.debt.length
  },
]
