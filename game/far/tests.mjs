const past=['path:past','path:pastchart']
const as=role=>[past,'path:trainlore','path:take'+role]
const h=s=>s.split(' ').map(k=>k.includes(':')||['wait','rest'].includes(k)?k:'far:'+k)
const outward=h('see go:green see go:woods see go:green go:market see go:quay see go:coast see go:quay go:market go:pass see go:high see go:pass go:market go:green')
// Back at 21h. Walk out at 16h the next day, spend one hour under the trees.
const find=[past,outward,h('rest rest wait wait wait go:woods wait go:green enterfrLip')]
const rig=h('crossfrStems beat beat silk crossfrMirror wade turn bow bow bow crossfrHook crossfrMouth beat beat launch')
const climb=h('start lean0 lean0 lean2 ledge sap1 sap2 sap0 wall lean2 lean1 lean1 ledge dive swim swim breathe surface wall lean0 lean1 lean2 lean0 lean0 lean2 crown')
const fly=h('ride tack sail land kneel spin spin fly tack sail land print wait listen fly tack sail land giveStar fly sail heart meet offersun offersilence offerwings step')
const evade=c=>'far:'+({'wing spread':'huddle','beak lowered':'jump','foot raised':'roll'})[c.f.run.hawk.last]
const answer=c=>'far:call'+['knock','roll','hiss','drip'][c.f.run.call.at(-1-(c.f.run.reply||0))]
const orchard=[find,h('crossfrStems beat beat silk crossfrRattle')]
export const tests=[
  {name:'An orchard shadow learns to fly',steps:[orchard,h('carry crossfrHook face'),evade,evade,evade,
    h('crossfrMouth beat beat launch'),climb.slice(0,-4),h('ledge'),answer,answer,answer,answer,
    h('wall lean0 lean0 ledge nest hatch wall lean2 crown ride exchange shift land giveStar')],
    check:c=>c.done('far:brood')&&c.has('frShell')&&c.has('frTongue')&&c.has('frShade')&&c.f.run.sky.exchanged},
  {name:'Leave the stone pod in the orchard for a full breath',steps:[orchard,'far:split'],
    check:c=>c.f.run.pod&&!c.f.run.egg&&c.f.run.air===9&&c.f.run.noise===3},
  {name:'Whole of a step',steps:[find,rig,climb,fly],check:c=>c.at==='green'&&c.has('frBlinkstone')&&c.done('far:home')},
  {name:'Retreat underwater and climb again',steps:[find,rig,climb.slice(0,climb.indexOf('far:swim')+1),h('recall start lean0 lean0 lean2 ledge wall')],check:c=>c.at==='frBlue'&&!c.f.run.dive&&c.has('frSap')},
  {name:'Focus an ember through a leaf',steps:[as('glass'),h('see go:green see join')],check:c=>c.has('frLight03')},
  {name:'Warm bones',steps:[as('oracle'),h('see foretell go:green go:market buy:wood go:green see wake')],check:c=>c.has('frBoneember')},
  {name:'Echo the road',steps:[as('folio'),h('go:green go:market wait see bodyxxo')],check:c=>c.trait('speed')>=4},
  {name:'Loop in the near country',steps:[past,h('go:green see peg go:market go:pass go:high go:sky go:clock go:sun go:steppe go:vine go:green')],check:c=>c.has('frKnot')&&c.done('far:loop')},
  {name:'The moon swimmer',steps:[find,h('crossfrStems crossfrTangle beat lift crossfrStems silk crossfrMirror wade turn bow bow bow crossfrLung sink leave')],check:c=>c.at==='green'&&c.has('frMoon')&&c.has('frDrop')}
]
