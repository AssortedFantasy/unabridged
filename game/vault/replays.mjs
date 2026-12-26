// Scripts use public controls only. The runner also replays through JSON.
const v=s=>s.split(' ').map(k=>'vault:'+k)
const watch=n=>Array(n).fill('vault:watch')
const up=['go:green','go:market']
const start=[...up,'go:pass','go:mine','vault:enter']
const whistle=s=>s.split(' ').flatMap(id=>/^[NESWZ]+$/.test(id)?[...id].map(ch=>'vault:tin'+ch):['vault:'+id])
const dogs=[start,whistle('kennel tinKey SSEWNN tinFrost WWSZSSNNNEE tinBolt EESSWWSSEWNNNN tinWell WSSS tinpepper WSS EESSNNE tinflip tinboth NNNE tinHall SSWESSWSSNNENNWE NN tinLocal tinHeart tinbrass WSSESSWWSSEEEE tinpull')]
const launch=[up,'buy:rope','buy:oil','buy:cloth','go:pass','go:mine',
  v('enter stores bringrope bringoil bringcloth desk map level2 roomC2 roomC3 dig roomC4 dig roomC5 dig roomC6 dig mend roomC7 dig mend post roomC6 roomC5 roomB5 dig mend roomC5 roomD5 dig mend roomC5 roomC4 roomC3 roomB3 dig roomA3 dig mend roomB3 roomC3 roomD3 dig roomE3 dig mend desk keel')]
const investors=[up,'buy:ore','go:pass','go:mine',v('enter catalog group0 planPin makeore desk signline station1 depart guide guide petition compact')]
// Supplies top out at five stages even before any equipment.
const track=(i,l)=>['vault:station'+i,'vault:depart',Array(l).fill('vault:guide'),'vault:grant']
const stockPair=k=>[up,'buy:'+k,'buy:'+k,start.slice(2),v('stores bring'+k+' bring'+k+' desk')]
const three=(first,others)=>[start,v('signline station1 depart guide guide '+first+' linebank draw10 linemap station4 depart guide guide guide guide '+others+' homeward line station2 depart guide guide guide '+others+' linemap linecouncil')]
export const tests=[
  {name:'Houndfell closes the case after one ruling',steps:[stockPair('ink'),v('signline linebank draw10 linemap station1 depart guide guide branchseal linecase casecommon linebook')],
    check:c=>c.f.line.stations[1].case==='common'&&c.f.stock.drawings===0},
  {name:'The grave markers bring extra felt',steps:[stockPair('cloth'),v('signline station1 depart guide guide grant linebank draw10 linemap station4 depart guide guide guide guide branchseal linecase casemarkers linedispatch drivecautious sendstaple captain1 homeward'),watch(8)],
    check:c=>c.f.line.stations[4].trips===1&&c.count('vaultFelt')===3},
  {name:'Lorn brass becomes a scale reader',steps:[up,'buy:ore','buy:salt',start.slice(2),
    v('map level2 roomC2 roomC3 dig desk catalog group0 planPin makeore catalog group2 planShutter makesalt desk signline station2 depart guide guide guide grant linebank draw10 draw10 linemap station3 depart guide guide guide branchseal linemarket sellPin purchase learn purchase homeward catalog group3 planGlass makevaultBrass'),'wear:vaultGlass'],
    check:c=>c.wears('vaultGlass')&&!c.has('vaultScale')&&c.f.line.stations[3].trained},
  {name:'The company pays both branches',steps:[three('grant','branchseal'),v('rulecompany homeward'),watch(3)],check:c=>c.done('vault:company')&&c.f.line.money===15},
  {name:'A kitchen votes in every town',steps:[three('petition compact','petition compact'),v('ruleleague homeward'),watch(3)],check:c=>c.done('vault:league')&&c.f.line.money===11},
  {name:'a registered passenger needs both dogs to sign',steps:[dogs,whistle('tinMail postregistered WSSESSWSS tinpull')],
    check:c=>c.f.kennel.sent===1&&c.f.stock.gears===2},
  {name:'glass letters without a scratch',steps:[dogs,whistle('tinMail postfragile tincry ZWSSESSWSS')],
    check:c=>c.f.kennel.sent===1&&c.f.stock.jewels===2},
  {name:'the patients move the kitchen, the jury of seven connections defends the hill',steps:[dogs,
    v('littleroads littlekey littleB1 littleD1 littlehall littleC2 littleC1 littleheart littleD1 littleC2 desk watch map level2 roomC2 roomC3 dig roomC4 dig build works buildmotor desk map level1 roomD1 roomE1 dig roomE2 dig roomE1 build works buildkeep desk kennel littleroads littlebolt littleC4 littleB1 littlefrost littleE2 littleC1 littlesecond littleE1 littleC3 littlewell littleC4 littleE1 desk'),watch(8)],
    check:c=>c.done('vault:neighbours')&&c.f.rooms[7].site==='kitchen'&&c.has('vaultLane')&&c.f.invader?.at===12},
  {name:'take the alley past a steel bulkhead',steps:[start,whistle('kennel tinKey SSEWNN desk map level2 roomC2 roomC3 dig roomC2 seal desk kennel littleroads littlekey littleC1 littleC3 desk watch map level3 roomC3')],
    check:c=>c.f.rooms[7].closed&&c.f.rooms[2].alley===12&&c.f.kennel.used.includes('key')},
  {name:'two dogs in the village under the table',steps:[dogs,v('dogservice tintrace0 tindutyaid tinchange tinreset tinroomC2 tindutyguard desk watch')],
    check:c=>c.done('vault:tinHall')&&c.has('vaultValve')&&c.f.kennel.team[1].at===1&&c.f.watch===1},
  {name:'wind back a steam burn then wait for the pipes',steps:[start,whistle('kennel tinKey SSEWNN tinFrost WWSS tinundo ZSSNNNEE')],
    check:c=>c.has('vaultWhistle')&&c.f.kennel.best.frost===11&&!c.f.watch},
  {name:'The winter crypt beds really sleep the fourth household',steps:[start,
    v('signline linebank draw10 linemap'),track(1,2),
    v('linebank draw10 linemap station4 depart guide guide guide guide petition compact linecase casecrypt homeward kin kin4 kin6 watch')],
    check:c=>c.f.people.length===8&&c.f.people.every(p=>!p.thought.includes('standing up'))},
  {name:'The grant road',steps:[start,v('signline linebank draw10 linemap'),track(1,2),
    v('linebank draw10 linemap'),track(4,4),v('linebank draw10 linemap'),track(7,5),
    v('homeward line linebank draw10 linemap'),track(2,3),v('linemap'),track(3,3),
    v('linebank draw10 linemap'),track(5,4),v('linebank draw10 linemap station3 passage linemap'),track(6,5),
    v('linemarket purchase linebranch lineworks homeward')],check:c=>c.done('vault:seven')&&c.has('vaultGum')},
  {name:'Survey and apprentice',steps:[investors,v('linemarket sellPin purchase learn linebranch linecase caseharness homeward catalog group3 planRig')],
    check:c=>c.f.line.stations[1].trained&&c.f.line.stations[1].case==='harness'},
  {name:'Road freight',steps:[investors,v('linedispatch drivecautious sendstaple captain1 homeward watch watch watch watch')],
    check:c=>c.f.line.stations[1].trips===1&&c.has('vaultYoke')&&c.f.people[1].job==='free'},
  {name:'Change captains before the horn',steps:[investors,v('linedispatch drivecautious sendstaple captain1 standdown captain2 homeward war muster1 watch')],
    check:c=>c.f.people[1].job==='guard'&&c.f.people[2].job==='runner'&&c.f.line.convoys[0].hand===2},
  {name:'Duty and gear',steps:[up,'buy:ore','buy:wood','go:pass','go:mine',
    v('enter catalog group0 planPin makeore catalog group3 planJack makewood'),'wear:vaultJack',
    v('desk duty chiefcraft desk map level1 roomA1 dig watch')],check:c=>c.trait('dig')>=2&&c.f.stock.blocks>=11},
  {name:'Two ledgers',steps:[start,v('signline station1 depart guide guide grant linemap station4 depart guide guide guide guide grant linebank draw10 homeward line station2 depart guide guide guide petition compact linemap linecouncil ruleempire motionmuster lawday homeward watch watch watch')],
    check:c=>c.done('vault:empire')&&c.f.line.issue==='2'&&c.f.stock.arms>=5},
  {name:'Bridge and vanes',steps:[up,'buy:iron','buy:cloth','go:pass','go:mine',v('enter catalog group0 planLeaf makeiron catalog group1 planCloth makecloth desk map level1 roomA1 dig plant rigvane watch')],
    check:c=>c.f.rooms[0].rig==='vane'},
  {name:'First watch',steps:[start,v('map level1 roomA1 dig build home buildgrove'),v('watch leave'),'rest','vault:enter'],check:c=>c.f.watch===1&&c.f.stock.wood>=12&&c.f.stock.meals>=24},
  {name:'Pressure',steps:[start,v('map level1 roomE1 dig roomE2 dig build works buildmotor fit lip room watch watch watch cap dry')],check:c=>c.f.rooms[9].plug&&!c.f.rooms[9].wet},
  {name:'Collapse',steps:[start,v('map level2 roomC2 roomC3 dig roomC4 dig roomC5 dig roomB5 dig roomC5 roomD5 dig roomC5 watch watch clear')],check:c=>c.done('vault:rescue')&&c.f.rooms[22].post},
  {name:'The spindle',steps:[up,'buy:cloth','go:pass','go:mine',v('enter stores bringcloth desk map level2 roomC2 roomC3 dig build industry buildlibrary orders hire1'),v('production watch watch watch tech techmulch desk kin person0 toast kin watch watch person0 gift leave'),'go:pass','go:market','go:green','go:woods','vault:road'],check:c=>c.has('vaultArt0')&&c.f.tech.mulch&&c.count('bread')===3},
  {name:'Stand',steps:[start,v('war muster1 muster3 dare watch hold bolt'),c=>c.f.invader?'vault:watch':'vault:desk'],check:c=>c.done('vault:wall')},
  {name:'Barge',steps:[start,watch(2),v('port common sign desk map level2 roomC2 roomC3 dig desk port fill')],check:c=>c.f.credit===4&&c.has('coin',20)},
  {name:'Send the gears ahead and deliver after the barge leaves',steps:[start,watch(2),v('port sign advancegears leave'),'rest','vault:enter',watch(3),v('port fill')],
    check:c=>!c.f.visitor&&!c.f.contract&&c.f.orders.includes(0)&&c.f.stock.gears===0&&c.f.stock.blocks===2},
  {name:'The first shipment buys time once',steps:[start,watch(2),v('port sign advanceblocks'),watch(7)],
    check:c=>c.f.contract?.due===10&&c.f.contract.sent==='blocks'&&c.f.stock.blocks===2},
  {name:'Round the meadow',steps:[launch,v('launch turn0 turn0 turn0 turn1 turn0 leave rideunder ridecoast')],check:c=>c.at==='coast'&&c.done('vault:sail')&&c.f.friend},
  {name:'The living pilots know a short channel',steps:[launch,v('launch turn0 turn0 turn0 turn1 turn0 desk map level5 roomD5 wake desk keel load desk watch')],
    check:c=>c.done('vault:pilots')&&c.f.run===1&&c.count('salt')===3&&c.count('coin')===18},
  {name:'Waking the pilots leaves existing contracts alone',steps:[launch,v('launch turn0 turn0 turn0 turn1 turn0 load desk map level5 roomD5 wake desk watch')],
    check:c=>c.f.pilots&&c.f.shipment.arrival===2&&c.f.run===0},
  {name:'Names in the salt',steps:[launch,v('wreckC6 use desk keel anchor desk map level5 roomD5 names desk keel load dispatch desk watch')],
    check:c=>c.done('vault:names')&&c.f.grief===1&&c.f.run===1&&c.state.log.some(l=>l.text==='Salt for the meadow due watch 1 · 3 salt, 16 coin.')},
  {name:'A dry road',steps:[launch,v('wreckC6 use desk keel anchor leave ridecoast')],check:c=>c.done('vault:road')&&c.f.grief===3}
]
