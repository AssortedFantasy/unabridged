export const play=s=>s.split(' ').map(k=>k[0]==='@'?'go:'+k.slice(1):'fossil:'+k)
export const foot=play('@green @woods @fen @under @bone @fossilFoot meet')
export const trail=k=>play(('rideK rideK fill rideK rideK fill rideK').replaceAll('K',k))
export const tab=play('ride0 ride2 shoe ride2 ride2 tab down')
export const restore=play('rain pour0 pour0 pour0 pour0 call0 pour1')
export const farm=play('down farm pit0 birth0 birth2 yard pit2 birth1 birth3 yard flow0 flow0 flow0')
export const tests=[
 {name:'The bird that learned to fly',steps:[foot,trail(2),play('down'),trail(0),restore,farm,play('hatch soar return pit0 keep0 yard quit')],check:c=>c.has('fossilKite')&&c.has('fossilYoke')&&c.done('fossil:farm')},
 {name:'Breed in the flood and the mud',steps:[foot,trail(0),restore,farm,play('pit0 sluice2 sluice2 yard pit1 birth3 sluice0 sluice0 yard flow0')],check:c=>c.f.breeds.length===4},
 {name:'Five strides without a break',steps:[foot,trail(0),restore],check:c=>c.f.all&&c.has('fossilPad')&&c.f.casts.every(Boolean)},
 {name:'Carried from the divided house',steps:[foot,tab,trail(1),play('rain book book pour1 pour0 pour0 pour0 pour0 down tea')],check:c=>c.done('fossil:tea')&&c.f.home&&c.has('fossilFile')},
 {name:'A spring under the bite marks',steps:[foot,play('ride1 study1 flip1 down basket hoist1 flip1 down'),trail(2)],check:c=>!c.f.after.length&&c.has('fossilCape')},
 {name:'Post survives a failed rain',steps:[foot,tab,play('ride2 study2 down post'),trail(0),play('rain call3 pour1 stop rain')],check:c=>c.f.run.prints.includes(3)&&c.f.run.tab===2&&!c.f.home}
]

