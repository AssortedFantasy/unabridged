const path=s=>s.split(' ').map(i=>i.startsWith('@')?'go:'+i.slice(1):'seaside:'+i)
const steps=s=>[...s].map(i=>'seaside:step'+i)
const moves=s=>[...s].map(i=>'seaside:swim'+i)
const start=path('@green @market @quay @coast @rim @seasideSand withc')
const intro=[start,path('history ride0'),steps('DLL'),path('coast lobby room0'),moves('UUR')]
const fight=(n,s)=>['seaside:ride'+n,steps(s)]
const dive=(n,s,k)=>[path('ribbons ride0'),steps(s.padEnd(6,'H')),path('finish room'+n),moves(k)]
const cake=dive(1,'LLUUU','UUDUU')
const masks=dive(2,'LUUUR','RUUUL')
const wedding=dive(3,'UULURR','UURULL')
const guests=[intro,cake,masks,wedding]
const cook=(n,s)=>['seaside:order'+n,s.match(/../g).map(k=>'seaside:pan'+k)]
const seat=(n,s)=>['seaside:commission'+n,[...s].map(k=>'seaside:sit'+k),'seaside:pose']
export const replays=[
  {name:'Clary in winter',steps:[intro,cake,path('surface dunes sayb kiss private'),
    cook(0,'021103132123'),cook(1,'01222330120313'),cook(2,'02302103122313'),path('winter chooseroad picnic')],
    check:c=>c.has('seasideApron')&&c.done('seaside:oven')&&c.f.love==='c'},
  {name:'Tonio in winter',steps:[intro,masks,path('surface witht ride0 coast dunes saya friend'),
    seat(0,'12034'),seat(1,'031452'),seat(2,'321045'),path('winter choosehome kiss private discuss part')],
    check:c=>c.has('seasideSun')&&c.done('seaside:studio')&&!c.f.love},
  {name:'seventh step',steps:guests,check:c=>c.has('seasideBell')&&c.f.rooms.length===4},
  {name:'three titles',steps:[start,fight(1,'RLHUDU'),fight(2,'LRLDUD'),fight(3,'UDHRLR'),'wear:seasideSash'],check:c=>c.trait('sail')>=2&&c.f.cups.length===3},
  {name:'hotel extras',steps:[intro,dive(4,'LDR','RUL'),dive(5,'LUURLL','DDUURD'),dive(6,'LLUU','UUUR')],check:c=>c.f.bath&&c.has('seasideSnow')&&c.has('seasideParasol')}
]


