const path=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'foundry:'+x)
const start=path('@green @market @quay @free @spire @brass @foundryHall @foundryFloor')
const line=answer=>({id:'foundry:line',answer})
const team=[start,path('pour pour pour @foundryStable build build'),{id:'foundry:orders',answer:'BEFG'},path('build @foundryRing')]
const letters=[team,path('run16 run16 run16 run16 @foundryHall post post post post')]
export const tests=[
  {name:'Night crew',steps:[start,path('pour crew'),'rest'],check:c=>!c.f.job&&c.f.stock.R===3},
  {name:'Three proofs',steps:[start,line('YWYCVV'),path('heat1 pour'),line('YCCCYT'),path('heat3 pour'),line('YTYWYC'),path('heat1 pour')],check:c=>c.has('foundryRule')},
  {name:'A town under the ovens',steps:[letters,path('Nim descend up')],check:c=>c.done('foundry:alive')&&c.f.feed>0&&c.has('foundryBeam')&&c.at==='foundryHall'}
]
