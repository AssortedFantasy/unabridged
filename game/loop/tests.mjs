const a=seq=>seq.split(' ').map(k=>k[0]==='@'?'go:'+k.slice(1):'loop:'+k)
const begin=a('@green @market @pass @high @sky @clock board exit monday')
const orders={first:'BBBBBBBB',ro:'RWWWWBWFFBB',fig:'BFGBBFB',ivo:'WGBBRFBB',edie:'BSBBSBBB',venn:'FFBRWGWWB',vera:'WBRWWFBBF',last:'SBBBFWSBG'}
const run=id=>['loop:run'+id,{id:'loop:railPrint',answer:orders[id]},'loop:fileMonday']
const services=ids=>ids.split(' ').map(run)
const every=[begin,services('first ro fig ivo edie venn vera last')]
export default [
  {name:'Whole timetable, all extra fares, no Sunday tape',steps:[every,a('@loopHall callSelf doubleRetire')],check:c=>c.has('loopPlate')&&c.has('loopHat')&&c.done('loop:minute')},
  {name:'A timetable can be abandoned for Sunday',steps:[begin,a('runfirst railB railB railR railUndo railB pauseMonday leaveMonday board walky exit monday backCab railB railB railB railB railB fileMonday')],check:c=>c.f.s.t===7&&c.done('loop:express')},
  {name:'Two borrowed bell ringers',steps:[begin,services('first fig ivo'),a('@loopHall loanfig loanivo @loopBoard leaveMonday board skip stay')],check:c=>c.f.s.lift&&c.f.s.visits===2},
  {name:'A genuine strip, two branches of the week',steps:[begin,a('leaveMonday board walkr flags stay exit monday punchOffice print1 clip'),services('first ro'),a('leaveMonday board skip skip flag stay accept monday @loopHall invitero @loopBoard leaveMonday @sky @fell @woods @green @vine @free settleRail returnRail')],check:c=>c.f.monday.print==='FPH'&&c.done('loop:branch')&&c.at==='loopHall'},
  {name:'A closed station still has another side',steps:[begin,a('leaveMonday board skip skip skip reset evac skip skip skip accept monday'),services('first fig'),a('@loopHall cabfig')],check:c=>c.done('loop:mercy')&&c.f.monday.cab==='fig'}
]
