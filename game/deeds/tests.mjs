const run=text=>text.trim().split(/\s+/).map(k=>k.includes(':')?k:'deeds:'+k)
const begin=['go:green',run('office view')]
const standing=run('cash roster let4 ask4 low home week close close close close close back roster talk4 evict back ward hearing4')
const draw=run('finance salvage rescuewood rescueore rescuecloth rescuewood back layout tile3 planbench useframe buildwood home use patterns pattern0 makewood home layout tile4 fit fitdeedsChair home')
const work=run('layout tile5 planstove usemetal buildore home layout tile0 planplot usemat buildcloth home roster let4 ask0 care case case2 home bank put9 back week close close close close')
const owner=run('title duty back week close back')
const moving=run('cash salvage rescuewood back layout tile1 planbed useframe buildwood home roster let4 ask4 low')
const roundTrip=run('transfer place1 transfer place4')
const sewing=run('trust salvage rescuewood back layout tile1 planbed useframe buildwood home roster let1 ask2 care home week close close back use orders order0')
const nine=[
  run('cash salvage rescuewood rescuewood rescuewood rescuewood rescuewood rescuewood rescuewood back'),
  ...[1,0,2,3,5,6,8].map((i,n)=>run('layout tile'+i+' plan'+['plot','bench','stable','common','class','shop','bed'][n]+' useframe buildwood home'))
]
const packing=text=>run(text.split(' ').map(([id,n,l])=>'load'+id+' '+'turn '.repeat(+n)+'lane'+l).join(' ')+' away')
const firstLift=[run('lift job0'),packing('010 101 200 302'),run('go:woods drop go:fell drop go:woods go:green office lift giftpin')]
const secondLift=[run('job1'),packing('000 100 212 313 402'),run('go:market go:quay drop go:coast drop go:quay go:market go:green office lift giftboat')]
const twoWitnesses=run('file papers survey out go:market go:quay witness go:market go:pass go:ruin roll go:pass go:market go:green office file')
const room=(i,kind)=>run('layout tile'+i+' plan'+kind+' useframe buildwood home')
export const tests=[
  {name:'An innkeeper on the commercial list',steps:[begin,run('rent bank put11 back use runinn back week close close close close close close back'),twoWitnesses,
    run('claim2 back scout out go:market yard trust out go:quay yard trust out go:market go:green yard salvage labour back bank put4 back file seat1 adoptguild back roster let4 ask0 care')],
    check:c=>c.done('deeds:lodgers')&&c.done('deeds:board')&&c.f.chair===2&&c.f.houses.green.plan[4].lease.purse===6},
  {name:'The surgery petitions the county',steps:[begin,run('cash salvage rescuewood rescuewood rescuewood rescuewood rescuewood back'),
    room(3,'sick'),room(0,'bath'),room(1,'bed'),room(2,'bed'),room(5,'bed'),run('use runhospital back week close close close close back'),
    [4,1,2,5].map((i,p)=>run('roster let'+i+' ask'+p+' care case case2 home')),twoWitnesses,run('claim0 seat2 adoptrelief')],
    check:c=>c.done('deeds:ward')&&c.f.relief===12&&c.f.chair===3&&c.done('deeds:reliefCharter')},
  {name:'Number five feeds a second kitchen',steps:[begin,run('rent bank put11 back'),twoWitnesses,run('claim1 back view week close')],
    check:c=>c.done('deeds:shelter')&&c.f.houses.green.food===2},
  {name:'The last bed goes to a tenant',steps:[begin,run('rent use runinn back roster let4 ask0 care home week close')],
    check:c=>!c.f.houses.green.served&&c.f.houses.green.ledger.includes('public use paused')},
  {name:'Two classrooms and a fee-paying school',steps:[begin,run('rent salvage rescuewood rescuewood back'),room(5,'class'),room(1,'class'),run('use runcollege back week close close close close close')],
    check:c=>c.done('deeds:school')&&c.f.houses.green.merits===10},
  {name:'Eda breaks a deadlock in her own trust',steps:[begin,
    run('trust bank put5 back roster talk0 exchange tea home week close back roster talk0 tea home week close back roster talk0 tea home week close close close close back ward billdrain ballot')],
    check:c=>c.f.houses.green.projects.includes('drain')&&c.f.mail.some(s=>s.includes('casting vote'))},
  {name:'Three floods in a bedroom',steps:[run('go:green office'),firstLift,run('out go:market go:quay flood'),
    run('launch0 board0 row1 board1 row2 landParty0 row1 row4 landParty1 row5 board2 row8 row7 landParty2 board3 row4 row1 row0 landParty3 haulIn'),
    run('launch1 board1 row3 board0 row6 landParty0 row7 row8 landParty1 board3 row7 row6 board2 row7 row4 row1 landParty3 row2 landParty2 row5 board4 row2 row1 row0 landParty4 haulIn'),
    run('launch2 board0 row1 row4 landParty0 board1 row1 landParty1 row2 board2 row5 row8 row7 row6 landParty2 row7 board3 row8 board4 row5 landParty3 row4 row3 landParty4 board5 row0 landParty5 haulIn bankSide')],
    check:c=>c.at==='quay'&&c.done('deeds:lifeboat')&&c.has('gem',6)},
  {name:'The night lift and a real room on jacks',steps:[run('go:green office'),firstLift,secondLift,run('back view cash salvage rescuewood back layout tile3 planbench useframe buildwood home wing jack3 land1')],
    check:c=>c.f.perfect.length===2&&c.f.reserve===38&&c.f.houses.green.plan[1].kind==='bench'&&c.has('deedsSkid')},
  {name:'The girl at number five',steps:[run('go:green office'),firstLift,secondLift,run('job2'),packing('010 222 312 400 100'),
    run('go:market go:pass go:mine drop go:pass go:ruin drop go:pass go:market go:green office lift giftread job5'),packing('200 012 302 400 100'),run('go:woods go:fen drop go:woods go:fell drop go:woods go:green office lift giftdoor')],
    check:c=>c.f.perfect.length===4&&c.done('deeds:child')&&c.has('deedsWing')},
  {name:'No rounding away the tenants’ half',steps:[begin,run('trust roster talk0 exchange home week close close')],
    check:c=>c.f.reserve===1&&c.f.houses.green.box===1&&!c.f.houses.green.odd},
  {name:'Residents mend their own bedroom',steps:[begin,run('trust week close close')],
    check:c=>c.done('deeds:box')&&c.f.houses.green.ledger.includes('tenants mended B2')&&!c.f.houses.green.box},
  {name:'Residents feed the street',steps:[begin,run('trust title fundstreet back week close')],
    check:c=>c.done('deeds:box')&&c.f.relief===1&&c.f.reserve===1},
  {name:'The first payment reaches a tenant with low savings',steps:[begin,run('trust title fundwage back week close')],
    check:c=>c.done('deeds:box')&&c.f.houses.green.plan[4].lease.purse===3&&!c.f.houses.green.box},
  {name:'Let at the ceiling from the outset',steps:[begin,run('trust salvage rescuewood back layout tile1 planbed useframe buildwood home roster let1 ask2 plain')],
    check:c=>c.f.houses.green.plan[1].lease.rate===3},
  {name:'Return the last goods without a workshop',steps:[begin,sewing,run('back back use orders cancel')],
    check:c=>c.f.houses.green.stock===2&&!c.f.errand},
  {name:'Delivery from tenant labour shares its receipts',steps:[begin,sewing,run('out go:market go:quay deliver')],
    check:c=>!c.f.errand&&c.count('coin')===15&&c.f.houses.green.odd&&c.f.houses.green.box>=2},
  {name:'Moving back to the same bed wins no goodwill',steps:[begin,moving,roundTrip,roundTrip],
    check:c=>c.f.opinion[4]===0&&!c.f.houses.green.plan[4].lease.move},
  {name:'A better room through rent day',steps:[begin,moving,roundTrip,run('transfer place1 home week close')],
    check:c=>c.f.opinion[4]===1&&c.f.houses.green.ledger.includes('settled in at B1')},
  {name:'Rope walk pupils break the tie and lower their teacher’s rent',steps:[begin,
    run('cash bank put2 back roster let4 ask5 plain case case2 home week close back use deputies back ward billceiling ballot back roster talk5 cut')],
    check:c=>c.f.houses.green.projects.includes('ceiling')&&!c.f.houses.green.deputies&&c.f.houses.green.plan[4].lease.rate===2},
  {name:'Keep an isolated room on an overhead gallery',steps:[begin,run('rent out go:market buy:rope go:green yard salvage rescuewood rescuewood back layout tile3 routes connect7 arch home layout tile4 knock back layout tile3 routes connect7')],
    check:c=>!c.f.houses.green.plan[4]&&c.f.houses.green.lines[0].type==='arch'},
  {name:'Carry heat past a padded wall',steps:[begin,run('rent out go:market buy:iron go:green yard salvage rescuewood rescuecloth back layout tile4 routes connect3 panel connect7 conduit')],
    check:c=>c.f.houses.green.lines.length===2},
  {name:'Deposit before purchase',steps:run('go:green office bank put5 back view bank draw5 back cash'),check:c=>c.f.reserve===0&&c.has('coin',2)},
  {name:'Spare bedroom',steps:[begin,run('cash stay sleep0 out')],check:c=>c.at==='green'&&c.trait('vigor')===4&&c.done('deeds:home')},
  {name:'A tenant buys the ground',steps:[begin,run('rent'),owner,owner,owner,
    run('out go:market buy:ink go:green yard title object back bank put7 back title buyout')],
    check:c=>c.done('deeds:appeal')&&c.done('deeds:buyout')&&c.f.houses.green.tenure==='freehold'},
  {name:'Toolmaking and a tenant trust',steps:[begin,draw,work,
    run('back use orders order0 out go:market go:quay deliver go:market go:green yard week close close back ward mutual')],
    check:c=>c.done('deeds:clear')&&c.done('deeds:mutual')&&c.has('deedsLoaf')&&c.has('coin',5)},
  {name:'The case for possession',steps:[begin,standing,run('possession back roster let4 ask4 care')],
    check:c=>c.done('deeds:displaced')&&c.done('deeds:return')&&!c.f.evicted.length},
  {name:'Negotiating a strike',steps:[begin,standing,run('terms')],
    check:c=>c.done('deeds:strike')&&c.done('deeds:terms')&&c.f.houses.green.plan[4].lease.protected===3},
  {name:'Nine-room house',steps:[begin,nine,run('wear:deedsRule crew hire0 hire1 hire2 hire3 back week close')],
    check:c=>c.done('deeds:built')&&c.done('deeds:staff')&&c.wears('deedsRule')&&c.f.houses.green.backpay[0]===3},
  {name:'The county records',steps:[begin,run('trust file papers survey out go:market buy:ink go:quay witness go:market go:pass go:ruin roll go:court copy go:ruin go:pass go:market go:green go:woods go:fen marks go:woods go:green yard file claim0 back ward billdrain ballot back week close back ward billceiling ballot back file seat0 adoptimport')],
    check:c=>c.done('deeds:bundle')&&c.has('deedsBadge')&&c.done('deeds:importCharter')},
  {name:'Recover stored furniture on sale',steps:[begin,run('cash salvage rescuecloth back layout tile4 fit fitcloth home title sell out')],
    check:c=>c.has('cloth')&&!c.f.houses.green&&c.f.reserve===6},
  {name:'Follow the map',steps:[run('go:green office scout out go:market yard trust out go:quay yard trust out go:free yard rent out')],
    check:c=>c.done('deeds:three')&&c.f.houses.free.tenure==='tenancy'},
  {name:'Work in the salvage yard before owning a house',steps:run('go:green office salvage rescuewood back view salvage rescuecloth back cash'),
    check:c=>c.has('wood')&&c.has('cloth')&&c.f.houses.green.tenure==='freehold'}
]

