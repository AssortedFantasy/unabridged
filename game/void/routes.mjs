import {plot} from './flight.mjs'

export const v = s => s.split(/\s+/).map(x=>x.includes(':') || ['rest','wait'].includes(x)?x:'void:'+x)
export const sky = v('go:green go:woods go:fell go:sky go:voidArch cook cross')
export const go = w => ['void:plot'+w,c=>plot(c.f.orbit,w,c.hour).delay?'void:coast':'void:fly','void:land']
export const travel = w => ['void:board','void:fill',go(w)]
export const start = w => [sky,v('board sight'),go(w)]
export const tests=[
  {name:'three days before alignment',steps:[sky,v('board sight plotQuince windows trim3 land')],check:c=>c.at==='voidPith'&&c.hour===96&&c.f.fuel===4},
  {name:'the backwards ephemeris',steps:[sky,v('almanac board sight'),go('Cinder'),v('board sight fit-108 fit192 fit-192 fill'),go('Black'),v('board lift')],check:c=>c.at==='sky' && c.f.solved},
  {name:'round March in a house',steps:[start('Loom'),travel('Quince'),travel('Lilt'),travel('Cinder'),travel('Arch'),v('back')],check:c=>c.f.flown.length===5&&c.at==='voidArch'},
  {name:'a very fast kettle',steps:[sky,v('board plotLilt run land')],check:c=>c.at==='voidChoir'}
]
