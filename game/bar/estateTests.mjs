import {tribunalScene} from './probate.mjs'
const docket='go:green go:market go:pass go:ruin go:court go:barHall bar:join go:barReturn bar:willopen'.split(' ')
const p=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'bar:will'+k)
const stand=p('flood from0 spill1 bank0 bell from0 spill2 drain3 bell bank3 drain0 bell from0 pipe1 drain3 bell')
const dry=[docket,p('seal'),stand,p('pay3')]
const hearing=['go:barHall','bar:case0','bar:free','bar:waive']
const inundate=p('flood bell bell bell bell')
const tug=[docket,p('@barLanding poll @barReturn edit3 rule4 seal @barLanding pledge @barReturn'),inundate,p('@barLanding keep help')]
export const probateTests=[
  {name:'The tug is afloat with one share still due',steps:tug,
    check:c=>c.at==='barLanding'&&c.f.probate.winners[3]===2&&tribunalScene(c).includes('1 due')&&!tribunalScene(c).includes('stranded')},
  {name:'The bean boat after the service charter',steps:[tug,p('@barReturn pay3 pay0 service @barLanding')],
    check:c=>c.done('bar:fullbench')&&c.done('bar:service')&&tribunalScene(c).includes('regular service')},
  {name:'the mirror stays up',steps:[dry,p('ancestors'),hearing,'bar:willghost'],check:c=>c.has('barLamp')&&c.has('barBook')&&c.f.hearing.sand===8&&c.done('bar:ancestors')},
  {name:'the night crew',steps:[dry,p('service'),hearing,'bar:line2','bar:willcrew'],check:c=>c.f.hearing.broken[0]===2&&c.f.hearing.points[2]===2},
  {name:'the jury',steps:[dry,p('electors @barHall'),'bar:case0','bar:send0','bar:free','bar:waive','bar:line1','bar:show0','bar:willjury10'],check:c=>c.f.hearing.points[0]===2&&c.f.hearing.points[1]===0},
  {name:'an offer from the land',steps:[docket,p('@barWheel poll @barReturn @barGarth poll @barReturn reverse edit0 rule2 edit1 rule2 edit2 rule2 edit3 rule2 trace seal @barBeacon pledge @barReturn'),inundate,p('@barBeacon keep help @barReturn testament'),hearing,'bar:willprivacy'],check:c=>c.f.probate.winners[0]===2&&c.f.hearing.private&&c.f.probate.breach.length===2},
  {name:'the last heir cannot be ordered twice',steps:[docket,p('seal flood drain0 undo bank0 undo from0 pipe2 undo bell')],check:c=>c.f.probate.writs.join('')==='3230'&&c.f.probate.banks.join('')==='3333'&&c.f.probate.breach[0]===0}
]

