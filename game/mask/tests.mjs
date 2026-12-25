const start=['go:green','go:market','go:quay','go:free','go:spire','mask:start']
const run=text=>text.trim().split(/\s+/).map(x=>'mask:'+x)
const first=run('wash0 wipe1 wipe2 wipe1 wipe0')
const learned=run('lift ride1 work lic0 post load0 load1 load2 bell2 load3 bell3 bell5 bell4 load5 bell2 '+
  'lift ride2 work lic1 pattern4 sew2 sew2 sew3 deliver lift ride3 work lic2 risks')
const master=[learned,run('under9 under10 under11 bind work master back')]
const quarter=run('quit settle work post clock work post clock work post clock work risks')
const elect=run('capital borrow back lift ride5 sky chair2 move2 pledge4 pledge5 pass')
const keeper=run('vault plan0 sendUp6 tap4 sendDown4 tap3 sendDown6 tap2 sendDown4 '+
  'plan1 tap1 sendUp2 tap2 sendUp6 tap3 sendUp6 sendUp2 tap4 sendUp6 '+
  'plan2 extend sendUp6 sendUp6 tap4 sendDown6 sendDown2 tap3 sendDown6 sendDown6 tap2 sendDown6 sendDown2')
const mortgage=run('visit0 call0 listen0 resolve0_1 work wash1 wipe1 wipe1 wipe0 wipe0 work wash0 wipe1 wipe2 mist wipe1 wipe1 '+
  'work wash1 wipe1 wipe1 wipe1 wipe2 lift ride2 capital borrow sale0 bid6 manage0 tariff2 back back settle capital sale1 fold')
const blocks=Array.from({length:6},(_,i)=>i)
const tour=fn=>blocks.map(n=>run('lift ride'+n+' '+fn(2*n)+' '+fn(2*n+1)))
const lead=[6,3,9,11,7,2,0,4,10,5,8,1]
export const tests=[
 {name:'A week on strike',steps:[start,Array(4).fill(run('wash0 quit')),run('out start settle'),first],check:c=>c.f.season===1&&c.f.washed===1},
 {name:'A second cake of soap',steps:[start,first,Array(2).fill(run('work wash0 quit')),run('work wash0 wipe1 wipe1 wipe1 wipe2')],check:c=>c.has('maskSoap',2)},
 {name:'The promised rate',steps:[start,first,learned,Array(3).fill(quarter),run('under3 under4 bind')],check:c=>c.f.cover[3].benefit===9&&c.f.cover[4].benefit===15&&c.f.pockets[4]===22},
 {name:'A run on water',steps:[start,first,master,run('capital club float long1 long0 short0 long0 short0 long1')],check:c=>c.has('maskBell')&&c.done('mask:broker')},
 {name:'The first pay packet',steps:[start,run('wash0 wipe1 out start wipe2 wipe1 wipe0')],check:c=>c.at==='maskWell'&&c.f.cash===10&&c.done('mask:perfect')},
 {name:'From a hook to the silver chair',steps:[start,first,master,elect,keeper,run('back back settle')],check:c=>c.done('mask:hours')&&c.has('maskHook')&&c.has('maskKey')&&c.done('mask:law2')&&c.f.rescued===1},
 {name:'A reluctant landlord',steps:[start,first,mortgage,run('manage0 trust')],check:c=>c.f.deeds[1]===7&&c.f.paid===8&&c.f.debt===16&&c.f.places[0]},
 {name:'Table for six',steps:[start,first,master,run('supper seat0 seat3 seat9 seat6 seat5 seat2 toast lift ride5')],check:c=>c.done('mask:host')&&c.done('mask:mile')&&!c.f.fare},
 {name:'Every name on the roll',steps:[start,first,master,elect,run('back'),
    tour(i=>'visit'+i+' call'+i+' back'),
    tour(i=>'visit'+i+' witness'+lead.indexOf(i)+' back'),
    tour(i=>'visit'+i+' resolve'+i+'_'+(1+i%2))],
  check:c=>c.has('maskRoll')&&c.done('mask:circle')&&c.f.paths.every(Boolean)}
]

