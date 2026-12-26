export const path=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'crown:'+k)
export const start=path('@green @vine @orchard @crownHall cup')
export const turn=(a,b)=>path('time year'+a+' year'+b+' pass')
export const season=Array.from({length:8},(_,i)=>turn(i%4,(i+1)%4))
const climb=(i,seq,choice=0)=>[path('climb'+i+' pair'),Array.from(seq,k=>'crown:step'+k),'crown:choose'+choice]
export const all=[start,season,'crown:oren',climb(0,'01001101',1),climb(1,'11000101'),climb(2,'10110010'),climb(3,'11001001',1)]
export const tests=[
  {name:'the missing week',steps:[all,path('week catch down')],check:c=>c.done('crown:week')&&c.has('crownWeek')&&c.done('crown:home')&&c.f.mem.length===4},
  {name:'separate generations',steps:[start,turn(1,1),turn(1,1)],check:c=>c.f.king===3&&c.f.kin[1].age===70&&c.f.kin[0].age===19&&c.done('crown:succession')},
  {name:'the rightful heir',steps:[start,path('house kin1 heir retire'),turn(0,1),path('@crownPort pardon')],check:c=>c.f.king===1&&c.done('crown:peace')},
  {name:'a whole hunt',steps:[start,season],check:c=>c.done('crown:winter')&&c.f.turn===8},
  {name:'child of the stars',steps:[start,path('house kin2'),{id:'crown:foster3',answer:'Bee'},turn(1,1)],check:c=>c.f.kin[6].name==='Bee'&&c.f.kin[6].age===18&&c.f.kin[6].second===1}
]

