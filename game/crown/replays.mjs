export const path=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'crown:'+k)
export const start=path('@green @vine @orchard @crownHall cup')
export const turn=(a,b)=>path('time year'+a+' year'+b+' pass')
export const season=Array.from({length:8},(_,i)=>turn(i%4,(i+1)%4))
const climb=(i,seq,choice=0)=>[path('climb'+i+' pair'),Array.from(seq,k=>'crown:step'+k),'crown:choose'+choice]
export const all=[start,season,'crown:oren',climb(0,'01001101',1),climb(1,'11000101'),climb(2,'10110010'),climb(3,'11001001',1)]
const suit=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'bar:will'+k)
const court=['go:green','go:vine','go:free','go:court','go:barHall','bar:join',...suit('@barReturn open')]
const hall=suit('@barHall @court @free @vine @orchard @crownHall')
const adopt=id=>[court,suit('seal flood bell bell bell bell pay0 pay3 pay3 '+id),hall,path('cup adopt')]
const three=[start,path('house kin5 oath list kin6 oath back'),season[0],path('house kin1 oath back'),season.slice(1)]
const fast=[three,path('embassy offer0 match5 offer1 bind6 offer2 bind1 warhorn'),
  path('embassy aid0 back'),turn(0,1),path('embassy aid1 back'),turn(0,3),path('embassy aid2 back'),turn(0,3),path('embassy aid1 aid2 back'),turn(3,3),turn(3,3)]
const occupied=[start,turn(0,0),path('time year0 year0 usehold pass'),Array.from({length:6},()=>turn(0,0)),
  path('house kin3 oath back embassy offer2 match3 warhorn')]
const ride=(a,b)=>path('time year'+a+' year'+b+' gate'+a+' pass')
export const tests=[
  {name:'Vesper’s lamplighter and the hanging fields',steps:[start,path('@crownVesper work @crownHall'),turn(3,2),
    path('@crownVesper commons work @crownHall'),turn(3,3),path('@crownVesper')],
    check:c=>c.at==='crownVesper'&&c.f.fiefs[3].law==='commons'&&c.f.fiefs[3].work===2&&c.f.stock[0]===3&&c.f.stock[3]===13},
  {name:'one wedding and four occupied roads',steps:[occupied,ride(0,2),ride(2,1),path('embassy aid2 back'),ride(1,2),ride(3,0)],
    check:c=>c.done('crown:sortie')&&c.has('crownFang')&&c.f.fiefs.every(d=>!d.taken)&&c.f.war.houses[2].keep===2},
  {name:'the horn recalled',steps:[occupied,path('time year0 year2 gate0 undo year2 pass')],
    check:c=>!c.done('crown:sortie')&&c.f.war.hp===32&&c.f.fiefs.every(d=>d.taken)},
  {name:'the last night in the Walking House',steps:[three,path('embassy offer1 match5 warhorn'),
    Array.from({length:3},()=>[path('embassy aid1 back'),turn(3,3)]),turn(3,3)],
    check:c=>c.f.kin[4].widowed==='Pell'&&!c.f.kin[4].consort},
  {name:'the right antler holds both birthdays',steps:[start,season,path('oren climb0 pair lift1')],check:c=>Object.is(c.f.climb.history[0].shift,0)&&c.f.climb.shift===0},
  {name:'the throne of two gifts',steps:[start,path('house kin1 oath back'),turn(0,3),path('house kin5 heir retire house kin5 twin1')],check:c=>c.done('crown:paired')&&c.f.bearer===1},
  {name:'a wedding at sunrise',steps:[fast,path('embassy birth0 peace1 peace2 dawn')],check:c=>c.done('crown:vows')&&c.done('crown:union')&&c.has('crownFang')&&c.has('crownBoots')&&c.has('crownSun')},
  {name:'light the hearths',steps:[three,path('embassy offer0 bind5 warhorn'),turn(0,0),turn(0,0),turn(0,0),turn(0,0),turn(0,0),path('embassy light back @crownPort commons @crownHall @crownGold charge @crownHall @crownSpurs charge @crownHall'),
    turn(0,1),path('@crownSpurs wall @crownHall embassy refuge0 refuge1 refuge2 peace0 peace1 peace2 dawn')],
    check:c=>c.done('crown:little')&&!c.has('crownFang')&&c.done('crown:morning')&&c.f.war.relief.length===3},
  {name:'the sovereign in the glass',steps:[adopt('ancestors'),turn(1,1),turn(1,1),path('house tombs tomb2 regent')],check:c=>c.f.ghost===2&&c.f.king===3},
  {name:'child under the will',steps:[adopt('testament'),path('house kin5 minor back'),turn(1,1),turn(1,1),turn(0,2)],check:c=>c.f.king===5&&c.f.fiefs.every(q=>!q.rebel)},
  {name:'vote of the fiefs',steps:[adopt('electors'),path('house kin1 heir back @crownGold vote @crownHall @crownSpurs vote @crownHall'),turn(2,1),path('@crownPort vote @crownHall house kin1 retire'),turn(1,2)],check:c=>c.f.elected&&c.f.orders===3&&c.f.king===1},
  {name:'a crown from the field',steps:[adopt('service'),turn(1,1),turn(2,3),path('house kin1 heir retire')],check:c=>c.f.king===1&&c.f.orders===2},
  {name:'take the envoy home',steps:[court,hall,path('cup house kin3 envoy back @orchard @vine @free @court @barHall @barReturn'),suit('edit2 rule4 seal')],check:c=>c.done('crown:envoy2')&&c.state.flags.bar.probate.draft[2]===4},
  {name:'the missing week',steps:[all,path('week catch down')],check:c=>c.done('crown:week')&&c.has('crownWeek')&&c.done('crown:home')&&c.f.mem.length===4},
  {name:'separate generations',steps:[start,turn(1,1),turn(1,1)],check:c=>c.f.king===3&&c.f.kin[1].age===70&&c.f.kin[0].age===19&&c.done('crown:succession')},
  {name:'the rightful heir',steps:[start,path('house kin1 heir retire'),turn(0,1),path('@crownPort pardon')],check:c=>c.f.king===1&&c.done('crown:peace')},
  {name:'buy a truce with no orders left',steps:[start,path('house kin1 heir retire'),turn(3,3),path('trade melt melt back @crownPort buy')],check:c=>c.f.orders===0&&c.f.stock[2]===3&&!c.f.fiefs[2].rebel&&!c.done('crown:peace')},
  {name:'a whole hunt',steps:[start,season],check:c=>c.done('crown:winter')&&c.f.turn===8},
  {name:'child of the stars',steps:[start,path('house kin2'),{id:'crown:foster3',answer:'Bee'},turn(1,1)],check:c=>c.f.kin[6].name==='Bee'&&c.f.kin[6].age===18&&c.f.kin[6].second===1}
]


