import {forecast} from './town.mjs'
const start=['go:green','go:market','go:quay','go:free','go:spire','mask:start']
const run=text=>text.trim().split(/\s+/).map(x=>'mask:'+x)
const first=run('wash0 wipe1 wipe2 wipe1 wipe0')
const bank=[start,run('wash1 wipe1 wipe2 wipe1 wipe0 visit1 call1 listen1 extract1 back lift ride1 work lic0 back lift ride2 capital borrow')]
const post=run('lift ride1 work lic0 post load0 load1 load2 bell2 load3 bell3 bell5 bell4 load5 bell2')
const learned=[post,run('lift ride2 work lic1 pattern4 sew2 sew2 sew3 deliver lift ride3 work lic2 risks')]
const master=[learned,run('under9 under10 under11 bind work master back')]
const quarter=run('quit settle work post clock work post clock work post clock work risks')
const elect=run('capital borrow back lift ride5 sky chair2 move2 pledge4 pledge5 pass')
const upstairs=[start,first,master,run('capital borrow back lift ride5 sky')]
const rentNight=run('work post clock work post clock work post clock work post clock settle')
const deeds=[upstairs,run('back capital sale0 bid1 bid1 back settle capital sale1 bid1 bid1 bid1 bid1 back'),rentNight,run('capital sale2 bid1 bid1 bid1 bid1')]
const keeper=run('vault plan0 sendUp6 tap4 sendDown4 tap3 sendDown6 tap2 sendDown4 '+
  'plan1 tap1 sendUp2 tap2 sendUp6 tap3 sendUp6 sendUp2 tap4 sendUp6 '+
  'plan2 extend sendUp6 sendUp6 tap4 sendDown6 sendDown2 tap3 sendDown6 sendDown6 tap2 sendDown6 sendDown2')
const mortgage=run('visit0 call0 listen0 resolve0_1 work wash1 wipe1 wipe1 wipe0 wipe0 work wash0 wipe1 wipe2 mist wipe1 wipe1 '+
  'work wash1 wipe1 wipe1 wipe1 wipe2 lift ride2 capital borrow sale0 bid6 manage0 tariff2 back back settle capital sale1 fold')
const blocks=Array.from({length:6},(_,i)=>i)
const tour=fn=>blocks.map(n=>run('lift ride'+n+' '+fn(2*n)+' '+fn(2*n+1)))
const lead=[6,3,9,11,7,2,0,4,10,5,8,1]
export const tests=[
 {name:'A confidence buys a tie at the auction',steps:[start,first,post,run('lift ride2 work wash4 wipe0 wipe0 wipe1 wipe2 capital sale0 nudge4 bid3')],check:c=>c.f.deeds[0]===12&&c.f.cash===23&&!c.f.trust[4]&&!c.f.tips[4]&&c.f.rifts[1]===1},
 {name:'A pile of small receipts',steps:[bank,run('mintStack cashStack')],check:c=>c.f.cash===3&&c.f.debt===14&&c.count('coin')===14},
 {name:'Separate receipts',steps:[bank,run('foreign foreign cashout cashout cashout cashout')],check:c=>c.f.cash===3&&c.f.debt===14&&c.count('coin')===14},
 {name:'The public purse in the rent book',steps:[upstairs,run('move5 pledge10 pledge11 pass')],check:c=>forecast(c.f,0)===c.f.pockets[0]+5&&forecast(c.f,10)===c.f.pockets[10]},
 {name:'A week on strike',steps:[start,Array(4).fill(run('wash0 quit')),run('out start settle'),first],check:c=>c.f.season===1&&c.f.washed===1},
 {name:'A second cake of soap',steps:[start,first,Array(2).fill(run('work wash0 quit')),run('work wash0 wipe1 wipe1 wipe1 wipe2')],check:c=>c.has('maskSoap',2)},
 {name:'The promised rate',steps:[start,first,learned,Array(3).fill(quarter),run('under3 under4 bind')],check:c=>c.f.cover[3].benefit===9&&c.f.cover[4].benefit===15&&c.f.pockets[4]===22},
 {name:'A run on water',steps:[start,first,master,run('capital club float long1 long0 short0 long0 short0 long1')],check:c=>c.has('maskBell')&&c.done('mask:broker')},
 {name:'The first pay packet',steps:[start,run('wash0 wipe1 out start wipe2 wipe1 wipe0')],check:c=>c.at==='maskWell'&&c.f.cash===10&&c.done('mask:perfect')},
 {name:'A confidence kept',steps:[upstairs,run('move3 pledge0')],check:c=>c.f.tips[0]===1&&c.f.trust[0]===1&&c.f.proxies[0]},
 {name:'A confidence spent',steps:[upstairs,run('move3 threat0')],check:c=>!c.f.tips[0]&&!c.f.trust[0]&&c.f.proxies[0]},
 {name:'The master on the post run',steps:[start,first,master,elect,run('back settle work post')],check:c=>c.f.job.left===12},
 {name:'The keeper courts a tenant',steps:[deeds,run('back sky chair0 move3 pledge0')],check:c=>c.f.reign===1&&c.f.cash===1&&c.f.proxies[0]},
 {name:'The streets choose a speaker',steps:[deeds,run('manage0 trust manage1 trust manage2 trust back sky chair1 back'),rentNight,run('capital foreign foreign back sky move3 pledge2 pass')],check:c=>c.f.reign===2&&c.done('mask:law3')&&!c.f.proxies[6]},
 {name:'Two laws in the minister’s first quarter',steps:[upstairs,run('move4 pledge3 pledge5 pledge6 pass back settle sky move2 pledge3 pledge5 pass back'),
   rentNight,run('sky move0 pledge7 pass chair3 move1 pledge4 pass')],
   check:c=>c.f.laws.join()==='1,1,1,0,1,0'&&c.f.extraBallot===c.f.season+1},
 {name:'From a hook to the silver chair',steps:[start,first,master,elect,keeper,run('back back settle')],check:c=>c.done('mask:hours')&&c.has('maskHook')&&c.has('maskKey')&&c.done('mask:law2')&&c.f.rescued===1},
 {name:'A reluctant landlord',steps:[start,first,mortgage,run('manage0 trust')],check:c=>c.f.deeds[1]===7&&c.f.paid===8&&c.f.debt===16&&c.f.places[0]},
 {name:'Table for six',steps:[start,first,master,run('supper seat0 seat3 seat9 seat6 seat5 seat2 toast lift ride5')],check:c=>c.done('mask:host')&&c.done('mask:mile')&&!c.f.fare},
 {name:'Every name on the roll',steps:[start,first,master,elect,run('back'),
    tour(i=>'visit'+i+' call'+i+' back'),
    tour(i=>'visit'+i+' witness'+lead.indexOf(i)+' back'),
    tour(i=>'visit'+i+' resolve'+i+'_'+(1+i%2))],
  check:c=>c.has('maskRoll')&&c.done('mask:circle')&&c.f.paths.every(Boolean)}
]

