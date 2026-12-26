const start=['go:green','go:market','go:pass','go:roadFold']
const road=spec=>spec.split(' ').map(id=>'road:'+id)
function play(w,s){
  return [road('watchbook watch'+w),s.split(' ').map(k=>k==='-'?'road:silence':[
    k.includes('+')?['road:duet']:[],k.split('+').map(a=>'road:wire'+a)
  ])]
}
const learn=['road:loft',play('lesson','03 01 34')]
const lamps=play('lamps','03+24 12+34 03+24 12+34')
const census=play('census','01+24 12+34 03 03+24 12 03 23')
const moult=play('moulting','14+23 01+24 03+14 - 01+23 34 01')
const chimneyGirl=road('post books bag4 passenger post wire14 books bag1 fare')
export const bells=(coalition,trip,dive,wild)=>[
  {name:'Five fares on the last chime',steps:[start,learn,road('post books bag0 passenger bag1 passenger bag2 passenger bag3 passenger bag4 passenger post wire01 duet wire14 wire23 duet wire03 wire24 books bag0 fare bag1 fare bag2 fare bag3 fare bag4 fare')],check:c=>c.has('roadPlait')&&c.f.remit===40},
  {name:'The mounted patrol saves an hour',steps:[start,learn,road('pickets guard01 stairs feed rideroadKilns')],check:c=>c.at==='roadKilns'&&c.hour===25},
  {name:'The long comb',steps:[start,learn,lamps,census,moult],check:c=>c.has('roadComb')&&c.done('road:choir')},
  {name:'The crown and the third foal',steps:[coalition,trip('roadCup'),'road:queen',trip('roadHair'),learn,play('queen','01 12 14+23 12 01+34')],check:c=>c.done('road:wirequeen')},
  {name:'Downstream',steps:[coalition,'rest',trip('roadPool'),'road:buy0','road:spring','rest',trip('roadCup'),'road:canal',trip('roadHair'),learn,play('canal','03+12 14 01+24 34 12'),
    'road:stairs',trip('roadPool'),road('buy3 buy3 rafts float23'),trip('roadHair'),road('buy2 rafts float32'),
    'rest',trip('roadFold'),road('buy0 rafts float10'),trip('roadKilns'),road('buy1 rafts float01'),
    'rest',trip('roadCup'),'road:level',trip('roadKilns'),road('buy1 rafts float01 buy1 rafts float01')],
    check:c=>c.done('road:wirecanal')&&c.done('road:level')&&c.f.sold===0&&!c.f.cargo.some(Boolean)},
  {name:'Post without a crown',steps:[wild,trip('roadHair'),learn,chimneyGirl,road('stairs loft'),
    play('wild','03+12 14+23 01+24 03+12'),chimneyGirl],check:c=>c.done('road:wirewild')&&c.f.remit===18},
  {name:'The last rider',steps:[start,trip('roadHair'),'road:hirezet',learn,'road:stairs',trip('roadPool'),dive,'road:mask','road:pull','road:loft',play('lake','- - 01+34 12 14 03 14+23 01+24'),'road:stairs','road:secondLap'],check:c=>c.f.veil&&c.has('roadSash')},
  {name:'Rehearsal, rewind and a live sale',steps:[start,road('loft watchbook watchlesson wire01 undoWire wire03 wire01 wire34 post books bag0 pannier bag1 passenger post wire01 books bag1 bid post wire03 books bag3 fare post commands record post nextKnot')],check:c=>c.f.fares.length===1&&c.f.knots.length===2&&c.f.runs===1}
]
