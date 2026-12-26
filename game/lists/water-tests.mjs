const at=['go:green','go:listsYard','go:listsSlip']
const step=s=>s.split(' ').map(k=>'lists:'+k)
const lesson=[at,step('pairlesson floatturn floatcut')]
const gates=s=>[...s].map(k=>'lists:'+(k==='r'?'tie0':'gate'+k))
const locks=[at,'go:listsLocks',step('roundflour gate0 unwind'),gates('01033'),step('roundprint'),gates('111010112')]
const licensed=[locks,step('roundnettle'),gates('2110333021'),step('replaceprint roundcoal'),gates('20012113'),step('keepRoutes roundtrial'),gates('323302r2110')]
const found=[lesson,step('pairyard floatcut floatdart floatheave floatheave floatrest floatdart floatheave'),
  step('pairshirts floatturn floatcut floatback floatturn floatbutt'),
  step('pairlamps floatturn floatturn floatcut floatbutt floatback floatcut')]
export const replays=[
  {name:'License the flood',steps:[licensed,step('replaceflour collect')],check:c=>c.done('lists:flood')&&c.has('listsWheel')&&c.has('herb',2)&&c.f.locks.covered.trial===10},
  {name:'Run ice in summer',steps:[locks,step('roundsnow'),gates('001002133021'),step('replaceprint collect')],check:c=>c.has('salt',2)&&c.has('bread',4)},
  {name:'Two fathers reach the sheet',steps:[found,step('pairreturn floatturn floatturn floatbutt floatback floatcut floatcut'),'wear:listsFoil','go:listsYard',step('bea reed cut')],check:c=>c.done('lists:twins')&&c.has('listsFoil')&&c.f.won.bea===1},
  {name:'Salute each father',steps:[found,step('crew crewpunt pairreturn floatturn callturn floatturn change floatturn')],check:c=>c.done('lists:twins')&&c.f.reach.tape.length===3},
  {name:'Open the weir',steps:[found,step('pairreturn floatturn floatturn floatbutt floatback floatcut floatcut pairRace floatcut floatcut floatdart floatback')],check:c=>c.f.reach.regattas===1},
  {name:'Leave a moving plank',steps:[lesson,step('crew crewclerk pairshirts pairRules change change callbutt uncall floatturn'),'go:listsYard','go:listsSlip',step('floatcut floatdart floatbutt')],check:c=>c.done('lists:cuffs')},
  {name:'Call in the boat',steps:[lesson,step('pairlamps floatback floatback floatback pairyard pull')],check:c=>!c.f.reach.run}
]
