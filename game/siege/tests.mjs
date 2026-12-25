const run=s=>s.split(' ').map(k=>'siege:'+k)
const deeds=s=>s.split(' ').map(k=>k.includes(':')?k:'deeds:'+k)
const start=['go:green','deeds:office','deeds:view']
const prepared=deeds('trust salvage rescuewood back out go:market buy:rope go:green yard layout tile4 routes connect12 landing refuge home')
export const tests=[
 {name:'Leave it',steps:[start,'deeds:cash',run('look back')],check:c=>c.at==='deedsYard'&&!c.f.game&&!c.f.result},
 {name:'Carry the carter',steps:[start,'deeds:cash',run('look begin go7 people person-1 lift go11 escape')],
   check:c=>c.done('siege:outside')&&c.done('siege:closed')&&c.at==='deedsYard'},
 {name:'West landing',steps:[start,prepared,run('look begin people allrun go12 still escape')],
   check:c=>c.done('siege:outside')&&c.f.result.folk[0].id===0&&c.state.flags.deeds.houses.green.plan[4].lease.who===0},
 {name:'Too late',steps:[start,'deeds:trust',run('look begin'),'wait'],
   check:c=>c.done('siege:gone')&&!c.state.flags.deeds.houses.green.plan[4].lease&&c.state.flags.deeds.loss.gone.includes(0)},
 {name:'The hand',steps:[start,'deeds:trust',run('look begin'),Array(10).fill(run('signal bang'))],
   check:c=>c.done('siege:scar')&&c.trait('craft')===-1&&c.trait('blade')===-1},
 {name:'Fighting in a doorway',steps:[start,'deeds:cash','wear:knife',run('look begin people allrun signal sound guard guard hit0 hit0 hit0 hit1 hit1 guard hit1 guard guard guard hit2 hit2 hit2 hit2 hit3 guard hit3 hit3')],
   check:c=>c.f.result.stopped===3&&c.done('siege:outside')&&c.done('siege:scar')},
 {name:'One more blow',steps:[start,deeds('cash salvage rescuewood back'),run('look begin signal sound edges edge9 barwood')],
   check:c=>c.f.game.turn===2&&!c.has('wood')&&c.f.game.doors.some(e=>e.bolted)}
]
