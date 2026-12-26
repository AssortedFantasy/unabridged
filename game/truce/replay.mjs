const run=str=>str.split(/ +/).map(x=>x[0]==='@'?'go:'+x.slice(1):'truce:'+x)
const start=run('@green @vine @steppe @truceCamp begin')
const standard=run('rights pass0 pass1 pass2 table staff marshal1 table vote seal muster')
const tour=run('@truceBit promise parade walk cross @truceBit @truceComb balloon heat vent float vent heat dock @truceBanner dance lake sister0 sister1 sister2 bride2 dowry0 wedding @truceBanner @truceCamp')
const full=run('march00 march21 meet march10 march21 meet march10 march01 meet march00 march11 meet march00 march21 meet march20 march11 meet')
// Comb's guard supplies Bit's fourth point. The towns supply each other's
// second vote at the Sorrel Sea. Without either intervention the move fails.
const watch=run('meet meet meet @truceBit watch1 @truceCamp retry march21 meet march10 march21 meet march10 march01 meet march00 march11 train reserve0 meet march00 march21 meet march20 march11 meet wild cradle choose0 set0 choose1 set0 choose2 set3 choose4 set3 choose3 set1 choose5 set1 ratify depart')
const depart=run('cradle choose0 set3 choose4 set3 choose1 set2 choose2 set2 choose3 set0 choose5 set0 warrants writ3x2 patron0 writ0x0 houses ratify depart')
const houses=run('@steppe office open3 repair5 open5 outside @sun office open1 open2 outside @coast @quay @market @pass @mine @under office repair0 open0 repair4 open4 home')
const post=run('foal start0 on5 on3 fly3 on0 on4 fly2 on1 on2 fly3 fly0')
const basin=s=>s.split(' ').map(x=>'frontier:'+x)
const walking=basin('enter borough unfold haulH5 haulH4 haulG4 haulF5 haulF6 haulG6 square firstFair out')
const supper=run('supper swap2 swap2 serve dish0 dish1 dish2 dish3 dish4 dish5 table')
const federal=run('land town0 give3 town1 give3 town2 give3 town3 give3 town4 give3 town5 give3 table')
const chorus=run('march20 march11 meet march10 march00 march21 lantern1 meet march00 march21 march11 meet march20 lantern0 march01 march11 meet march00 march20 lantern0 march11 meet march10 march20 march01 lantern1 call1 meet aunt')
const golden=run('march20 march11 meet march10 march00 march21 meet march10 march01 march21 meet march00 march20 march11 meet march00 march20 march11 meet march10 march01 train reserve1 meet reins')
const partition=run('rights pass0 pass1 pass2 table vote seal muster shelter1 convoy0 march21 meet convoy1 march00 march21 meet convoy2 march01 march21 meet march20 march01 meet convoy3 march00 march20 meet convoy4 march20 march01 train reserve1 meet wild')
const rye=run('cradle choose0 set4 choose4 set4 choose1 set2 choose2 set2 choose3 set0 choose5 set0 warrants writ3x2 houses ratify depart @steppe')
const cargo=['go:green',Array(5).fill('bake'),'go:market','buy:ore','buy:oil',Array(3).fill('buy:cloth'),'buy:wood','buy:ink','buy:rope','go:green','go:vine','go:steppe']
export const tests=[
  {name:'A recalled guarantee gives Kite the deciding vote',steps:['path:past','path:pastcourt','path:trainheart','path:takehouse',start,
    run('rights pass1 pass2 table staff marshal0 pledge1 table pin staff pledge0 pledge2 table recall vote seal')],
    check:c=>c.f.surety===1&&c.f.d.marshal===0&&c.f.signed.length===3},
  {name:'Six trades by the Rye and Canton posts',steps:[cargo,walking,run('@truceCamp begin'),standard,full,
    run('wild cradle choose0 set4 choose4 set4 choose1 set2 choose2 set2 choose3 set1 choose5 set1 warrants writ3x2 houses ratify depart @steppe'),
    'frontier:enter',run('office supply0 open0 trade0 supply4 open4 trade4 home ride4 outside'),'frontier:out',
    run('@vine office appease3 open3 trade3 supply5 open5 trade5 home ride1 outside @steppe @sun office open1 trade1 open2 trade2')],
    check:c=>c.done('truce:posts')&&c.f.exports.every(day=>day>0)&&c.has('iron',2)&&c.has('rope',2)&&c.has('gem')&&c.has('wood',2)},
  {name:'A watch kept through the rout',steps:[start,standard,watch],check:c=>c.f.held===8&&c.f.hits[0]===1&&c.f.agreed.join()==='0,1,2,5'},
  {name:'Reopening releases the watch',steps:[start,standard,run('meet @truceBit watch1 @truceCamp meet meet amend')],check:c=>!c.f.watch.length&&!c.f.signed},
  {name:'private working copy',steps:[start,run('rights pass0 table pin staff marshal1 table recall vote')],check:c=>c.f.d.marshal===-1&&c.f.d.pass[0]&&!c.f.pin},
  {name:'The long road of Kite',steps:[start,partition,depart,'truce:archive'],check:c=>c.done('truce:perfect')&&c.done('truce:asylum')&&c.has('truceBannerCloth')},
  {name:'A free ring',steps:[start,tour,supper,federal,standard,chorus],check:c=>c.done('truce:perfect')&&c.done('truce:free')&&c.done('truce:aunt')},
  {name:'The bridled wind',steps:[start,supper,standard,golden],check:c=>c.done('truce:perfect')&&c.has('truceRein')&&c.f.shortcut},
  {name:'Bit brings the Diet aboard at Rye',steps:[run('@green @vine @steppe'),walking,run('@truceCamp begin'),standard,full,'truce:wild',rye,'frontier:enter',run('office repair0 open0 repair4 open4 outside'),basin('goH5 goG6 borough legation board3 board4 pactcustoms field roll')],check:c=>c.done('truce:rye0')&&c.state.flags.frontier.fair.leagues[0].pact==='customs'},
  {name:'three ministries',steps:[start,tour],check:c=>c.has('truceDance')&&c.has('truceSail')&&c.has('trucePony')},
  {name:'three passages',steps:[start,standard,full,'truce:wild'],check:c=>c.done('truce:wild')},
  {name:'a four-ride apprenticeship',steps:[start,standard,full,'truce:aunt',depart,houses,post],check:c=>c.f.record===4&&c.f.kin==='bell founder'&&c.done('truce:chorus')&&c.has('truceWhistle')},
  {name:'rally',steps:[start,standard,run('meet meet meet amend')],check:c=>!c.f.signed&&!c.f.failed}
]
