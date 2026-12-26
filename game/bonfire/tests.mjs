import {lead,figures,hot} from './body.mjs'
const into=['go:green','go:woods','go:fell','go:red','go:bonfireYard','bonfire:dance']
const go=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.includes(':')?x:'bonfire:'+x)
const wake=[into,go('taste step5 gather step4 taste step3 grow6 wheel taste')]
const day=[wake,go('lift out @red @glass dayglass answer0 @red @fell @sky dayname answer1 @fell @woods @fen daylight answer1 @woods @fell @red @bonfireYard')]
function call(...dances){
  let p='430'
  return dances.flatMap(k=>{
    const pair=k.slice(0,2)
    const list=lead(p,pair,k==='07'||k==='52hot'?hot:k==='52'?q=>!hot(q):undefined)
    for(const step of list)p=figures(p).find(r=>r[0]===step)[1]
    return go(['book','to'+pair[0],'ask'+k,...list,'taste'].join(' '))
  })
}
const races=go('race0 step0 step1 step2 step5 step8 step7 step6 step3 race1 grow6 gather wheel step5 wheel grow0 wheel step8 wheel gather race2 step0 step1 step4 step5 grow8 wheel wheel step7 step4 step1 step0 wheel grow6 wheel wheel step3')
const below=[into,call('60','67','63'),go('cloth recite knot1 knot2 recite knot0 knot1 recite knot0 knot3 recite')]
const other=[into,go('gather step3 taste foot0 foot1 foot1 foot3 seeOther foot0 foot0 foot1 foot1 foot2 foot3 seeOther foot1 foot1 foot2 foot2 foot3')]
const chalkRun=go('chalk step0 noteh0 step1 noteh1 step2 noteh2 step5 noteh5 post race3 step0 step1 step2 step5')
export default [
  {name:'another chalk record',steps:[into,call('30'),races,chalkRun,chalkRun],check:c=>c.f.best[3]===4},
  {name:'leave a rider at the first flag',steps:[day,'bonfire:dance',lead('436','30').map(id=>'bonfire:'+id),go('taste race0 step0 lift funeral wordglass wordname wordlight process wheel leaveRite dance')],check:c=>c.f.path==='034'&&c.f.race.n===1&&c.f.race.rest[0]==='h2'},
  {name:'two left feet',steps:[other,go('inviteOther reflect')],check:c=>c.f.path==='54'&&c.has('bonfireTwin')},
  {name:'one face',steps:[other,go('leaveOther wear:bonfireFace wheel step1 step4 doze')],check:c=>c.f.ear==='3'},
  {name:'same hand',steps:[other,go('undoOther foot1 foot1 foot2 foot3 shareOther lift wakeOther')],check:c=>c.rank('guile')>=2&&c.f.who==='me'},
  {name:'the afternoon',steps:[day,go('funeral wordglass wordname wordlight process lead'),...lead('436','13').map(id=>'bonfire:'+id),go('burn stride')],check:c=>c.f.burnt&&c.has('bonfireBowl')&&c.at==='red'},
  {name:'hold the tape',steps:[into,call('30'),races,go('chalk step0 noteh0 step1 noteh1 step2 noteh2 step5 noteh5 post race3 step0 step1 step2 step5')],check:c=>c.done('bonfire:chalk')&&c.f.best[2]===16},
  {name:'six gifts',steps:[into,call('43','48','41','40','45','46','58','28','52hot','30','81','13','12','07','06','25','35','54','76','83','74'),go('dinner')],check:c=>c.f.table==='common'&&c.has('bonfireBit')&&c.f.fly},
  {name:'separate tables',steps:[into,call('28','58','52'),go('lift errand')],check:c=>c.f.table==='split'&&c.has('bonfireSteel')},
  {name:'a room for Goose',steps:[below,go('below rise lift draw')],check:c=>c.has('iron')&&c.done('bonfire:rain')},
  {name:'into the crowd',steps:[below,go('above rise')],check:c=>c.has('bonfireSheet')},
  {name:'long mare',steps:[wake,go('lift out @red @fell @sky @fell @red @glass @orchard daymoon answer1')],check:c=>c.has('oil',4)}
]

