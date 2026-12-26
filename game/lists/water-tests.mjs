const at=['go:green','go:listsYard','go:listsSlip']
const step=s=>s.split(' ').map(k=>'lists:'+k)
const lesson=[at,step('pairlesson floatturn floatcut')]
const found=[lesson,step('pairyard floatcut floatdart floatheave floatheave floatrest floatdart floatheave'),
  step('pairshirts floatturn floatcut floatback floatturn floatbutt'),
  step('pairlamps floatturn floatturn floatcut floatbutt floatback floatcut')]
export const replays=[
  {name:'Two fathers reach the sheet',steps:[found,step('pairreturn floatturn floatturn floatbutt floatback floatcut floatcut')],check:c=>c.done('lists:twins')&&c.has('listsFoil')},
  {name:'Salute each father',steps:[found,step('crew crewpunt pairreturn floatturn callturn floatturn change floatturn')],check:c=>c.done('lists:twins')&&c.f.reach.tape.length===3},
  {name:'Leave a moving plank',steps:[lesson,step('crew crewclerk pairshirts pairRules change change callbutt uncall floatturn'),'go:listsYard','go:listsSlip',step('floatcut floatdart floatbutt')],check:c=>c.done('lists:cuffs')},
  {name:'Call in the boat',steps:[lesson,step('pairlamps floatback floatback floatback pairyard pull')],check:c=>!c.f.reach.run}
]
