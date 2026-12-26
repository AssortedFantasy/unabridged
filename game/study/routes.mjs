// Every route uses the public field book, ordinary travel and real equipment.
import {forms} from './forms.mjs'
const s=seq=>seq.split(' ').filter(Boolean).map(key=>key.includes(':')||['rest','wait','smelt','ore','oil','wood','herb','spin'].includes(key)?key:'study:'+key)
const join=s('go:green go:market go:pass go:ruin join')
const survey=[join,s('notesurvey go:pass go:high book notesurvey go:pass go:ruin go:court go:stHall')]
const campus=s('go:ruin go:court go:stHall')
const land=s('opensurvey sit east north west south attest back')
const law=s('openlaw sit cite0 deed2 cite2 attest back')
const ward=s('openward sit heat2 heat1 heat0 heat2 attest back')
const water=s('opentide sit both fast both save both both both attest back')
const iron=s('openassay sit fire slag slag hammer hammer temper attest back')
const stars=s('openstar sit westUp westUp eastUp eastUp eastUp moonUp attest back')
const field=[join,s('notesurvey go:pass go:high book notesurvey go:sky book notestar go:clock book notestar go:brass book noteassay go:spire go:free book notelaw go:quay book notetide go:market book notelaw go:green book noteward go:inn book noteward go:green go:woods wood go:fen book notetide go:under go:mine book noteassay go:pass'),campus]
const licences=[field,land,law,ward,water,iron,stars]
const four=[field,land,law,ward,water]
const crossing=[field,land,stars,s('go:stForge shapes formmeridian mould assume go:stHall go:court book shapes gift')]
const distant=[crossing,s('distanceinn')]
const set=s('go:stForge wear:knife seals cut gearknife bindsurvey grantspeed chooseroad choosestock chooseamber engrave')

const gear=s('go:court go:free go:spire go:brass go:lgYard logic:join logic:trycradle logic:edit logic:top logic:testgive logic:dogive logic:close logic:run logic:leave logic:gear')
export default [
  {name:'A pilot and one gauge',steps:[s('go:green go:market go:quay go:coast sail:board sail:W sail:W sail:tapN sail:tapE sail:tapW sail:tow go:quay go:free go:court go:stHall join go:court go:free go:quay book notetide go:free go:court go:stHall'),water],
    check:c=>c.done('sail:pilot')&&c.done('study:tide')&&Object.keys(c.f.records).length===1},
  {name:'A second witness to the parting',steps:[join,s('go:court go:still go:libHall library:casebowl library:readbowl0 library:cite2 library:readbowl1 library:cite1 library:readbowl4 library:cite0 library:printrelease go:still library:fieldbowl go:under book notetide go:still go:court go:stHall'),water],
    check:c=>c.done('study:tide')&&c.done('library:reportbowl')&&c.state.flags.library.pins.bowl[2]===0},
  {name:'Set a remote draft aside',steps:[survey,land,s('go:court go:ruin go:wdSchool words:enter wear:wdQuill go:ruin words:pin go:wdSchool words:start words:root2 words:nounbell words:nounruin remove:wdQuill words:ring wear:wdQuill words:pour')],check:c=>c.state.flags.words.bank.ruin[2]===6},
  {name:'Take the flag along',steps:[survey,land,s('go:court go:ruin go:wdSchool words:enter wear:wdQuill go:ruin words:pin go:court words:start words:root2 words:nounbell words:nounruin words:pour')],check:c=>c.state.flags.words.bank.ruin[2]===3&&c.trait('focus')===1},
  {name:'Calipers on a paper strip',steps:[field,iron,s('go:court go:ruin go:pass go:high go:sky go:clock loop:board loop:walky loop:walkh loop:caliper loop:skip loop:skip loop:pull loop:stay loop:accept')],check:c=>c.done('loop:tomorrow')&&c.state.flags.loop.s.red==='held'},
  {name:'A permanent stay',steps:[field,law,s('go:court book practice fieldlaw go:ruin go:pass go:high go:sky go:clock loop:pass loop:board loop:send loop:walko loop:writ')],check:c=>c.state.flags.loop.s.sent&&c.state.flags.loop.s.wet},
  {name:'A die from the college',steps:[field,iron,gear,s('logic:rigjig logic:back logic:trymint logic:edit logic:top logic:testfit logic:dofit logic:close logic:run')],check:c=>c.state.flags.logic.wins.mint?.rig==='jig'},
  {name:'Fence and freeholders',steps:[survey,s('opensurvey sit rod3 east rod4 north rod3 west rod4 south attest')],check:c=>c.f.verdicts.survey==='parish'&&c.has('stStaff')&&c.trait('sight')>=2},
  {name:'Recover the missed sailing',steps:[field,s('opentide sit both both undo fast both save both both both attest')],check:c=>c.f.verdicts.tide==='both'},
  {name:'Maret carries the cash vote',steps:[field,law,s('opentide sit house both both both both both both attest go:stRoll article1 clause0 article2 clause0 vote')],check:c=>c.f.verdicts.tide==='ward'&&c.f.charter[2]==='coin'},
  {name:'Cam carries the sealed copies',steps:[field,law,s('opentide sit mill both house both both both both attest go:stRoll article0 clause1 article1 clause0 vote')],check:c=>c.f.verdicts.tide==='mills'&&c.f.charter[0]==='kin'},
  {name:'The six chairs',steps:[licences,s('openlaw minor back go:stRoll vote')],check:c=>c.done('study:college')&&c.has('stRegister')&&c.f.minor==='law'},
  {name:'The carrier of the copies',steps:[licences,s('go:stRoll vote go:stHall go:court go:free book copylaw go:quay book copytide go:free go:spire go:brass book copyassay go:clock book copystar go:sun go:steppe book copysurvey go:vine go:orchard book copyward allowance')],check:c=>c.done('study:circulation')&&c.hp===c.maxHp},
  {name:'All six methods',steps:[licences,s('openstar major back openassay minor back go:stForge shapes formglass mould assume gift')],check:c=>c.trait('fire')>=5&&c.done('study:changed')},
  {name:'A fresh shadow on the same tide',steps:[licences,s('go:stForge shapes formneap mould assume gift undoShape formneap assume'),c=>{
    if(!forms.neap.blocked(c)||c.f.shape.spent)throw Error('Changing shape replenished the deposits')
    return 'study:undoShape'
  },s('rest rest formneap assume rest gift')],check:c=>c.f.neapDay===c.day&&c.f.shape.spent&&c.count('stAmber')===15},
  {name:'Personal inscription',steps:[survey,land,set,s('go:stHall go:court go:stHall go:stForge seals inspect0 refill remove:knife')],check:c=>c.f.glyphs[0].used===3&&c.f.glyphs[0].reserve===3&&!c.trait('speed')&&c.count('stClay')===8},
  {name:'A debt survives removal',steps:[survey,land,s('go:stForge wear:key seals cut gearkey bindsurvey grantsight chooseroad choosegrace choosesilence engrave go:stHall remove:key')],check:c=>c.trait('speech')===1&&c.trait('heart')===1&&!c.wears('key')},
  {name:'Cross the fold',steps:distant,check:c=>c.at==='inn'&&c.f.shape.spent},
  {name:'Look before stepping across',steps:[crossing,s('back shapes gift distanceinn')],check:c=>c.at==='inn'&&c.f.shape.spent},
  {name:'The fold closes at expiry',steps:[crossing,'rest','rest'],check:c=>!c.f.shape&&c.f.page==='forms'},
  {name:'A long vigil survives another road',steps:[field,land,ward,stars,s('go:stForge wear:knife seals cut gearknife bindsurvey grantspeed chooseroad choosegrace chooseamber engrave go:stHall go:stForge shapes formvigil mould assume gift go:stHall')],check:c=>c.f.grace.grace===c.hour+17&&c.f.glyphs[0].used===2},
  {name:'A body ends',steps:[distant,'rest','rest'],check:c=>!c.f.shape&&!c.trait('speed')},
  {name:'A warrant on the smith',steps:[field,iron,s('warrants ticketassayore go:court go:ruin go:pass go:mine ore smelt')],check:c=>!c.f.ticket&&c.has('iron')&&c.count('ore')===2},
  {name:'Return to the parish',steps:[four,s('go:stForge shapes formhouse mould assume go:stHall go:court book shapes gift refuge')],check:c=>c.at==='court'&&c.f.refuge==='court'&&c.hp===c.maxHp},
  {name:'Enrol the families',steps:[licences,s('go:stRoll article0 clause0 article1 clause2 article2 clause2 article3 clause0 hearassay go:stHall go:court go:ruin go:pass go:mine ore smelt go:pass go:ruin go:court go:stHall go:stRoll backassay vote')],check:c=>c.f.charter?.[3]==='families'&&c.trait('heart')>=1},
  {name:'Tumbling slag',steps:[field,iron,s('go:stForge wear:stGloves seals cut gearstGloves bindassay grantblade chooseroad choosestudy chooseamber engrave go:stHall go:court go:stHall go:stForge seals inspect0 deepen extralucent go:stHall')],check:c=>c.done('study:double')&&c.trait('lore')===1}
]
