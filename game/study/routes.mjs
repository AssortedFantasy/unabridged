// Every route uses the public field book, ordinary travel and real equipment.
const s=seq=>seq.split(' ').filter(Boolean).map(key=>key.includes(':')||['rest','wait','smelt','ore','oil','wood','herb','spin'].includes(key)?key:'study:'+key)
const join=s('go:green go:market go:pass go:ruin join')
const survey=[join,s('notesurvey go:pass go:high book notesurvey go:pass go:ruin go:court go:stHall')]
const campus=s('go:ruin go:court go:stHall')
const land=s('opensurvey sit east north west south attest back')
const law=s('openlaw sit cite0 deed2 cite2 attest back')
const ward=s('openward sit heat2 heat1 heat0 heat2 attest back')
const water=s('opentide sit both both both both both both both attest back')
const iron=s('openassay sit fire slag slag hammer hammer temper attest back')
const stars=s('openstar sit westUp westUp eastUp eastUp eastUp moonUp attest back')
const field=[join,s('notesurvey go:pass go:high book notesurvey go:sky book notestar go:clock book notestar go:brass book noteassay go:spire go:free book notelaw go:quay book notetide go:market book notelaw go:green book noteward go:inn book noteward go:green go:woods wood go:fen book notetide go:under go:mine book noteassay go:pass'),campus]
const licences=[field,land,law,ward,water,iron,stars]
const four=[field,land,law,ward,water]
const distant=[field,land,stars,s('go:stForge shapes formmeridian mould assume go:stHall go:court book shapes gift distanceinn')]
const set=s('go:stForge wear:knife seals cut gearknife bindsurvey grantspeed chooseroad choosestock chooseamber engrave')
export default [
  {name:'Fence and freeholders',steps:[survey,s('opensurvey sit rod3 east rod4 north rod3 west rod4 south attest')],check:c=>c.f.verdicts.survey==='parish'&&c.has('stStaff')&&c.trait('sight')>=2},
  {name:'The six chairs',steps:[licences,s('openlaw minor back go:stRoll vote')],check:c=>c.done('study:college')&&c.has('stRegister')&&c.f.minor==='law'},
  {name:'The carrier of the copies',steps:[licences,s('go:stRoll vote go:stHall go:court go:free book copylaw go:quay book copytide go:free go:spire go:brass book copyassay go:clock book copystar go:sun go:steppe book copysurvey go:vine go:orchard book copyward allowance')],check:c=>c.done('study:circulation')&&c.hp===c.maxHp},
  {name:'All six methods',steps:[licences,s('openstar major back openassay minor back go:stForge shapes formglass mould assume gift')],check:c=>c.trait('fire')>=5&&c.done('study:changed')},
  {name:'Personal inscription',steps:[survey,land,set,s('go:stHall go:court go:stHall go:stForge seals inspect0 refill remove:knife')],check:c=>c.f.glyphs[0].used===3&&c.f.glyphs[0].reserve===3&&!c.trait('speed')&&c.count('stClay')===8},
  {name:'A debt survives removal',steps:[survey,land,s('go:stForge wear:key seals cut gearkey bindsurvey grantsight chooseroad choosegrace choosesilence engrave go:stHall remove:key')],check:c=>c.trait('speech')===1&&c.trait('heart')===1&&!c.wears('key')},
  {name:'Cross the fold',steps:distant,check:c=>c.at==='inn'&&c.f.shape.spent},
  {name:'A body ends',steps:[distant,'rest','rest'],check:c=>!c.f.shape&&!c.trait('speed')},
  {name:'A warrant on the smith',steps:[field,iron,s('warrants ticketassayore go:court go:ruin go:pass go:mine ore smelt')],check:c=>!c.f.ticket&&c.has('iron')&&c.count('ore')===2},
  {name:'Return to the parish',steps:[four,s('go:stForge shapes formhouse mould assume go:stHall go:court book shapes gift refuge')],check:c=>c.at==='court'&&c.f.refuge==='court'&&c.hp===c.maxHp},
  {name:'Enrol the families',steps:[licences,s('go:stRoll article0 clause0 article1 clause2 article2 clause2 article3 clause0 hearassay go:stHall go:court go:ruin go:pass go:mine ore smelt go:pass go:ruin go:court go:stHall go:stRoll backassay vote')],check:c=>c.f.charter?.[3]==='families'&&c.trait('heart')>=1},
  {name:'Tumbling slag',steps:[field,iron,s('go:stForge wear:stGloves seals cut gearstGloves bindassay grantblade chooseroad choosestudy chooseamber engrave go:stHall go:court go:stHall go:stForge seals inspect0 deepen extralucent go:stHall')],check:c=>c.done('study:double')&&c.trait('lore')===1}
]
