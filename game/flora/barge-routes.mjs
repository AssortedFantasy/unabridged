const walk=s=>s.trim().split(/\s+/).map(a=>a.includes(':')||a==='rest'?a:'flora:'+a)
const quay=walk('go:green go:market go:quay look')
const fen=walk('go:green go:woods go:fen look barge pole village wake')
const pick=[quay,walk('pickWillow barge pole deck pot potWillow returnFerry rootTofen rootToquay rootTofen deck bed0')]
const district=[fen,walk('loadbath bucket bucket returnFerry rootTogreen rootTopass village settle go:market go:green go:woods go:fen look barge village loadoven returnFerry rootToquay rootTogreen rootTowoods village settle go:fen look barge village loadschool returnFerry rootTomine rootTowoods next rootTofen next rootTojade village settle')]
const queen=[quay,walk('barge pole hiveDeck queen returnFerry rootTofen rootTowoods rootTogreen hiveDeck jar'),
  walk('returnFerry rootToquay rootTogreen rootToquay rootTogreen hiveDeck jar'),
  walk('returnFerry rootTopass rootTogreen rootToruin rootTowoods next rootTofen hiveDeck trim jar'),
  walk('returnFerry rootTowoods next rootTofen hiveDeck lid returnFerry rootTogreen hiveDeck lid returnFerry rootToruin rootTowoods rootTogreen hiveDeck jar')]
export default [
  {name:'all four dances',steps:[queen,walk('go:vine go:orchard look pickHoney barge hiveDeck colony')],check:c=>c.done('flora:comb')&&c.f.sites.orchard.work.wildHive},
  {name:'a new range',steps:[pick,walk('returnFerry rootTofree deck bed0 scatter returnFerry chooseRoot pinWillow next rootTofen rootTofree')],check:c=>c.f.sites.free.wild.includes('Willow')&&c.done('flora:escaped')},
  {name:'boat garden',steps:[pick,walk('cutDeck')],check:c=>c.has('floraBarge')&&c.has('floraWillow',2)&&!c.f.barge.deck[0].grown},
  {name:'transplant',steps:[pick,walk('landDeck home stands reap0 home barge deck liftBeds liftRoot0')],check:c=>!c.f.sites.fen.plots.length&&c.f.barge.deck[0].id==='Willow'},
  {name:'queen breakfast',steps:[quay,walk('barge pole hiveDeck queen returnFerry rootTofen rootTowoods rootTogreen hiveDeck jar')],check:c=>c.has('floraFeast')&&c.f.barge.honey.length===1},
  {name:'travelling keeper',steps:[quay,walk('stock rearbee home barge pole hiveDeck moveBox returnFerry rootTofen hiveDeck moveBox')],check:c=>!!c.f.sites.fen.brood&&!c.f.sites.quay.brood},
  {name:'school line',steps:[quay,walk('pickNettle stands plant plantNettle home barge pole trial sign rootTofen rootTowoods rootTogreen rootToquay rest rest rest trial carrier')],check:c=>c.f.barge.line.length===4&&c.f.sites.quay.soil<8&&c.has('floraNettle',2)},
  {name:'six banks',steps:[quay,walk('barge pole trial sign rootTovine rootToruin rootTogreen rootTowoods next rootTofen rootToquay')],check:c=>c.has('floraWhistle')},
  {name:'drowned street',steps:[district,walk('home pickBamboo')],check:c=>c.has('floraKeys')&&c.f.book.Bamboo.study&&c.f.sites.woods.work.oven&&c.f.sites.pass.work.bath},
  {name:'little ferry',steps:[district,walk('postbath')],check:c=>c.at==='pass'}
]
