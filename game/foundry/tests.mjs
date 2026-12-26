const path=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'foundry:'+x)
const start=path('@green @market @quay @free @spire @brass @foundryHall @foundryFloor')
const line=answer=>({id:'foundry:line',answer})
const team=[start,path('pour pour pour @foundryStable build build'),{id:'foundry:orders',answer:'BEFG'},path('build @foundryRing')]
const letters=[team,path('run16 run16 run16 run16 @foundryHall post post post post')]
const court=[letters,path('Nim descend @foundryTable')]
const strip=answer=>({id:'foundry:strip',answer})
const trial=[start,line('YWYCVV'),path('heat1 pour'),line('YCCCYT'),path('heat3 pour'),line('YTYWYC'),path('heat1 pour')]
const clock=[trial,path('reset glean glean glean glean glean glean pour pour pour pour pour pour @foundryStable build fitS fitH build fitS fitH'),{id:'foundry:orders',answer:'BEFG'},path('build fitS fitH @foundryShed governor @foundryStable pick0'),strip('--......'),path('@foundryShed send @foundryStable'),strip('.'),path('pick1'),strip('--......'),path('@foundryShed send @foundryStable'),strip('.'),path('pick0'),strip('...-...'),path('@foundryShed send @foundryStable'),strip('.UU....'),path('@foundryShed send')]
const open=path('list plead seat0 spread seat0 spread seat0 echo seat1 shares plead seat0 spread seat2 echo seat0 seal seat3 stairs plead seat0 spread seat3 seal seat4 echo seat1')
const ticket=[court,open,path('@foundryBelow supper up @foundryRing run16 run16 @foundryHall descend call4 call4')]
const privateLaw=path('masks plead seat0 spread seat0 spread seat0 echo seat0 pension plead seat0 spread seat4 spread seat4 echo seat2 doors plead seat0 spread seat1 echo seat2 seal seat2')
export const tests=[
  {name:'Beam rounds the ring',steps:[ticket,path('postdog up @foundryStable pick1'),{id:'foundry:orders',answer:'BFG'},path('@foundryRing run16 run4 forecast run4')],check:c=>c.done('foundry:kennel')&&c.f.dog.at==='A'&&!c.f.dog.load&&c.f.team.length===3&&c.f.mail===7},
  {name:'A bed in every room',steps:[ticket,path('housedog @foundryRooms select3 basket night')],check:c=>c.done('foundry:kennel')&&c.f.house.basket===3&&!!c.f.house.report},
  {name:'A tripod with four legs',steps:[start,path('pour pour @foundryStable build fitS hitch'),'wear:foundryRide',path('@foundryHall @brass @clock shoot @brass @spire'),'wait','wait',path('shoot @brass @foundryHall @foundryStable develop album frame0'),'wear:foundryFrame'],check:c=>c.has('foundryLens')&&c.trait('speed')>=3&&c.trait('focus')>=1&&c.f.team[0].out},
  {name:'A house for everyone',steps:[court,open,path('@foundryBelow supper @foundryRooms night studio swap2 select4 swap5 night own select1 swap2 swap3 select2 swap4 select5 door night one'),Array(6).fill('rest'),'foundry:rent'],check:c=>c.has('foundryMap')&&c.done('foundry:lodgers')&&c.has('iron')},
  {name:'A stair into sunlight',steps:[court,open,path('@foundryBelow supper up @foundryRing run16 run16 run16')],check:c=>c.has('foundryPass')&&c.has('foundryCob')&&c.has('coin',28)},
  {name:'Pensions and keys',steps:[court,path('list plead seat0 withdraw'),privateLaw,path('@foundryBelow supper up @foundryRing run16 run16 run16 run16 @foundryHall descend sea')],check:c=>c.has('iron')&&c.has('foundrySeal')&&c.at==='under'},
  {name:'Night crew',steps:[start,path('pour crew'),'rest'],check:c=>!c.f.job&&c.f.stock.R===3},
  {name:'Three proofs',steps:trial,check:c=>c.has('foundryRule')},
  {name:'Signals through an air pipe',steps:clock,check:c=>c.done('foundry:wire')&&c.has('foundryCow')&&!c.f.pulse},
  {name:'A town under the ovens',steps:[letters,path('Nim descend up')],check:c=>c.done('foundry:alive')&&c.f.feed>0&&c.has('foundryBeam')&&c.at==='foundryHall'}
]
