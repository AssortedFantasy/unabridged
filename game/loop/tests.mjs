import {done,step,replay} from './rail.mjs'
const a=seq=>seq.split(' ').map(k=>k[0]==='@'?'go:'+k.slice(1):'loop:'+k)
const begin=a('@green @market @pass @high @sky @clock board exit monday')
const orders={first:'BBBBBBBB',ro:'RWWWWBWFFBB',fig:'BFGBBFB',ivo:'WGBBRFBB',edie:'BSBBSBBB',venn:'FFBRWGWWB',vera:'WBRWWFBBF',last:'SBBBFWSBG'}
const run=id=>['loop:run'+id,{id:'loop:railPrint',answer:orders[id]},'loop:fileMonday']
const services=ids=>ids.split(' ').map(run)
const every=[begin,services('first ro fig ivo edie venn vera last')]
// Odd-hour timetables draw from the shared world seed. Find a legal solution
// on today's sheet using only public orders, then play it through the punch.
function findTable(c){
  const run=c.f.rail,job=run.job,seen=new Set()
  function solve(q){
    if(done(job,q))return q.star?'':null
    if(!q.star&&q.t>=job.bonus[0])return null
    const signature=[q.t,q.r,q.w,q.coal].join('/')
    if(seen.has(signature))return null
    seen.add(signature)
    for(const k of 'BRWFGS'){
      const n=step(job,q,k)
      if(n.bad)continue
      const rest=solve(n)
      if(rest!==null)return k+rest
    }
    return null
  }
  return {id:'loop:railPrint',answer:solve(replay(run))}
}
const meal=(one,two)=>[a('dining seat'+one+' seat'+two+' @loopBoard nextService railDaily'),findTable,a('fileMonday @loopHall')]
export default [
  {name:'Three dinners and a change of connections',steps:[every,
    a('leaveMonday board walkr flags skip skip flag stay accept monday punchOffice useStrip clip @loopHall invitero @loopBoard leaveMonday @sky @fell @woods @green @vine @free settleRail returnRail'),
    a('invitefig @loopBoard leaveMonday @sky settleRail returnRail invitevera @loopBoard leaveMonday @brass @spire settleRail returnRail'),
    meal('ro','fig'),meal('fig','vera'),meal('vera','ro'),a('doubleNight relievevera cabvera railToro direct')],
    check:c=>c.has('loopCloth')&&c.at==='spire'&&c.f.bistro.direct.length===1&&c.f.monday.cab==='vera'},
  {name:'Whole timetable, all extra fares, no Sunday tape',steps:[every,a('@loopHall callSelf doubleRetire')],check:c=>c.has('loopPlate')&&c.has('loopHat')&&c.done('loop:minute')},
  {name:'A timetable can be abandoned for Sunday',steps:[begin,a('runfirst railB railB railR railUndo railB pauseMonday leaveMonday board walky exit monday backCab railB railB railB railB railB fileMonday')],check:c=>c.f.s.t===7&&c.done('loop:express')},
  {name:'Two borrowed bell ringers',steps:[begin,services('first fig ivo'),a('@loopHall loanfig loanivo @loopBoard leaveMonday board skip stay')],check:c=>c.f.s.lift&&c.f.s.visits===2},
  {name:'A genuine strip, two branches of the week',steps:[begin,a('leaveMonday board walkr flags stay exit monday punchOffice print1 clip'),services('first ro'),a('leaveMonday board skip skip flag stay accept monday @loopHall invitero @loopBoard leaveMonday @sky @fell @woods @green @vine @free settleRail returnRail')],check:c=>c.f.monday.print==='FPH'&&c.done('loop:branch')&&c.at==='loopHall'},
  {name:'A closed station still has another side',steps:[begin,a('leaveMonday board skip skip skip reset evac skip skip skip accept monday'),services('first fig'),a('@loopHall cabfig')],check:c=>c.done('loop:mercy')&&c.f.monday.cab==='fig'}
]
