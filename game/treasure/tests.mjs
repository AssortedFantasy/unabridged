const h=s=>s.split(' ').map(k=>k.includes(':')?k:'treasure:'+k)
const first=h('go:green go:market go:trHouse join go:market look visitA0 fix sieve citec agree')
// A single layout can host eight different commissions. Keep F empty for
// the keepers and use the bridge at C to cross it on Fenil's tour.
const returnVisits=[first,h('castAll pack near visitE3 fix cast citeb agree objectc take go:green'),'bake','go:woods','wood',
  h('go:green go:inn look visitG0 fix cast citeb agree objecta take objectd take'),
  h('go:green go:market buy:cloth buy:oil buy:iron buy:herb go:quay go:coast look visitF0 bath measure cited agree objecta take'),
  h('go:quay go:market go:trHouse floor fit fitshelf addoriginal place-trA0c addoriginal place-trA0a addoriginal place-trA0d'),
  h('change roomD fit fitglass addoriginal place-trA0b addloan place-bread change roomA fit fitbench addloan place-wood addcopy place-trA0d'),
  h('change roomB addoriginal place-trG0d addoriginal place-trE3c change roomC fit fitbridge addoriginal place-trG0a'),
  h('change roomE addloan place-herb addoriginal place-trF0a change roomH addloan place-cloth change roomI addloan place-knife foyer'),
  Object.entries({A:'toD',B:'toD toA',C:'toD toA toB toC toI',D:'toD toE toH',E:'toD toA toB',F:'toD toE',G:'toD toA toB',H:'toD toE pause toF toI'})
    .map(([id,walk])=>Array(2).fill(h('visits invite'+id+' '+walk+' end')))]
const nightKeys=h('go:green go:market go:trHouse join clock')
const cuffs=[nightKeys,h('wind tapA tapC offer wind tapA tapC offer wind tapA tapA tapG tapE tapF tapI')]
const articles=[cuffs,h('wind tapA tapC tapG offer wind tapA tapA tapI tapF tapI tapE wind')]
const lining=[cuffs,h('wind tapA tapC tapG offer clockOut go:market look visitA0 fix sieve citec agree castAll close go:trHouse floor addcopy place-trA0b foyer clock lining patterntrA0b tapD tapE tapA tapF offer wear:treasureLining')]
export const tests=[
  {name:'A coat with a memory',steps:lining,check:c=>c.trait('stealth')===1&&c.f.pattern==='trA0b'&&c.done('treasure:lining')},
  {name:'Recall the model',steps:[lining,h('clockOut floor remove0')],check:c=>c.wears('treasureLining')&&!c.trait('stealth')},
  {name:'Blue receipt',steps:[articles,h('tapA tapA tapG tapH tapF tapI exchange exchangeA exchangeI')],check:c=>c.done('treasure:guild')&&c.has('treasureStamp')},
  {name:'Night school',steps:[articles,h('articles tapA retryNight tapA tapA tapG tapA tapC tapE tapG tapG proveNight clockBack')],check:c=>c.done('treasure:school')},
  {name:'Remote casting',steps:[cuffs,h('clockOut go:market look visitA0 fix sieve citec agree go:trHouse clock casting castNightA0 tapE tapC tapC')],check:c=>c.f.files.A0.copies},
  {
    name:'Harl settles only the proved weight, even before attribution',
    steps:[h('go:green go:market go:trHouse join go:market look visitA0 rush objectc take objecta take go:trHouse sale pricetrA0c payproof split')],
    check:c=>c.f.files.A0.debt.join()==='trA0a'&&!c.has('trA0c')&&c.f.sold.trA0c===5&&c.count('coin')===12
  },
  {
    name:'Buy back a divided lot and settle the remaining claim in person',
    steps:[h('go:green go:market go:trHouse join go:market look visitA0 rush objectc take objecta take go:trHouse sale pricetrA0c payproof split sold buytrA0c foyer go:market look visitA0 objecta restore citec agree')],
    check:c=>c.f.files.A0.rights&&!c.f.files.A0.debt.length&&c.has('trA0c')&&c.count('coin')===5
  },
  {
    name:'One house, eight return requests',
    steps:[returnVisits,h('badges badgeH desk go:market go:trHouse')],
    check:c=>c.done('treasure:commissions')&&c.trait('sight')>=1&&c.trait('wild')>=1
  },
  {
    name:'One admission for two identical tours',
    steps:[first,h('castAll pack close go:trHouse floor addoriginal place-trA0b addloan place-bread foyer'),Array(2).fill(h('visits inviteA talk end'))],
    check:c=>c.count('coin')===17&&c.f.tickets.A.fee===5&&!c.f.commissions.length
  },
  {
    name:'A new ticket at midnight',
    steps:[first,h('pack close go:trHouse floor addoriginal place-trA0b addloan place-bread foyer'),Array(2).fill(h('visits inviteA talk end'))],
    check:c=>c.count('coin')===22&&c.f.tickets.A.day===2
  },
  {
    name:'The whole house lit',
    steps:[first,h('castAll pack close buy:herb buy:wood buy:cloth go:trHouse floor addoriginal place-trA0b addloan place-bread foyer visits inviteA talk end floor'),
      h('change roomA addoriginal place-trA0c addoriginal place-trA0d change roomB addcopy place-trA0d'),
      h('change roomC addoriginal place-trA0a addloan place-herb change roomD addcopy place-trA0c change roomE addcopy place-trA0b'),
      h('change roomF addcopy place-trA0a change roomH addloan place-wood change roomI addloan place-knife addloan place-cloth foyer'),
      h('crowd opening0 ring finish crowd opening1 ring usherG orderE usherD orderE ring finish'),
      h('crowd opening2 usherA orderH ring usherA orderI ring finish'),
      h('go:market look visitE3 fix cast citeb agree objecta take go:green go:inn look visitD0 fix sieve cited agree pack go:green go:market go:trHouse floor'),
      h('doors doorH cancel change roomD addoriginal place-trD0a doors doorE cancel change roomE addoriginal place-trE3a doors doorF cancel'),
      h('change roomF addoriginal place-trD0b change roomC doors doorB cancel foyer crowd opening3 ring ring ring ring finish go:market look key')],
    check:c=>c.has('trChair')&&c.has('trCone')&&c.has('trLight')&&c.done('treasure:openDay3')&&c.at==='trHouse'
  },
  {
    name:'The other hearing resumes after the public bake',
    steps:[first,h('close go:green look visitA1 brace sieve citea close go:woods look visitA2 bath sieve cited'),
      h('go:green go:market go:pass go:mine look visitB0 fix measure citeb go:pass go:market go:quay look rumour visitB6 brace measure citec'),
      h('go:free look rumour visitB7 fix measure citea go:quay go:market go:trHouse office fileB hearB index fileA hearA'),
      h('foyer go:market go:green weigh go:market go:trHouse office fileA oven')],
    check:c=>c.f.active==='B'&&c.done('treasure:suitA')&&!c.f.work.B.end
  },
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
    steps:[first,h('castAll pack close go:trHouse floor addoriginal place-trA0b addloan place-bread foyer visits inviteA talk end badges badgeA desk go:market go:trHouse')],
    check:c=>c.done('treasure:open')&&c.trait('haul')>=2&&!c.has('trA0b')
  },
  {
    name:'The missing weight',
    steps:[h('go:green go:market buy:ink go:trHouse join go:market look visitA0 rush objectc take pay citec mend agree close go:trHouse sale pricetrA0c payproof sell sold buytrA0c')],
    check:c=>c.has('trA0c')&&!c.f.files.A0.debt.length
  },
]
