export const sc=words=>words.split(' ').map(k=>'school:'+k)
export const door=['go:green','go:vine','go:scHall']
export const tests=[{name:'accept a bed and sit',steps:[door,sc('enter0 class gaol quit hall board')],check:c=>c.f.bond[1]===1&&!c.f.game}]
export const escapes=[
  'swingA2 walkA1 walkA2 doseA3 walkB3 walkC3 walkC2 walkC1 walkD1 walkE1',
  'walkB4 walkA4 walkA3 walkA2 doseB2 swingD2 walkE2 walkE1 walkD1 walkC1',
  'walkA3 walkA3 walkA2 doseA1 walkB1 walkC1 walkD1 walkE1 walkE2 swingE4'
]
tests.push({name:'debtors’ bath with rescue',steps:[door,sc('enter2 class gaol '+escapes[0])],check:c=>c.f.grades.gaol===3&&c.f.leads.includes('laundry')})
export const recipes=[
  'potbone potfire potcream potapple potpoppy serve',
  'potpoppy potbone potchive potfire potice potbone serve',
  'potbone potchive potpoppy potbone potapple potpoppy serve'
]
export const funerals=[
  'swap cryW5 cryR2 cryR7 cryW1',
  'swap cryR6 cryW2 cryB1 cryW7 cryB5',
  'cryR1 cryW7 swap cryB3 cryW4 cryR6 cryB6'
]
export const all=i=>sc('class gaol '+escapes[i]+' soup '+recipes[i]+' wake '+funerals[i]+' hall')
export const advance=sc('board end')
export const easy=i=>sc('class soup '+recipes[i]+' wake '+funerals[i]+' hall')
tests.push(
  {name:'three thimbles and a living at the ferry',steps:[door,sc('enter2'),...[0,1,2].map(i=>[all(i),advance]),'go:vine','go:green','go:market','go:quay',sc('jobgaol jobsoup jobwake')],check:c=>c.f.cups===3&&c.has('scCup',3)&&c.done('school:treble')&&c.f.leads.length===3},
  {name:'keep a mark after failure',steps:[door,sc('enter0 class soup potapple undo '+recipes[0]+' soup potbone serve wake cryR7 cryW5 cryR2 cryW1')],check:c=>c.f.grades.soup===3&&!c.f.game},
  {name:'term with a subject missing',steps:[door,sc('enter0'),easy(0),advance],check:c=>c.f.term===2&&!c.f.cups}
)
const trips=[
  ['go:vine','go:green','go:market','school:trip00','go:green','go:vine','go:scHall'],
  ['go:vine','go:free','school:trip11','go:vine','go:scHall'],
  ['go:vine','go:green','go:market','go:pass','go:mine','school:trip20','go:pass','go:market','go:green','go:vine','go:scHall'],
  ['go:vine','go:green','go:market','go:quay','go:free','go:court','go:still','school:trip31','go:court','go:free','go:vine','go:scHall']
]
for(const i of [0,1,2,3]){
  const see='common see'+i+' ',talk=see+'story'+i
  tests.push({
    name:['Kit’s two shoes','Pigeon train','Malva’s wall','Words for Odo'][i],
    steps:[door,sc('enter'+(i<2?0:2)+' '+talk+(i%2)+' visit partner study hall'),easy(0),advance,
      sc('sleep '+talk+(1-i%2)+' hall'),trips[i],easy(1),advance,sc('sleep '+talk+(i%2)+' hall'),
      [[],['school:post','school:post'],['go:vine','go:green','go:market','go:pass','go:mine','school:party'],['school:lunch']][i]],
    check:c=>c.done('school:friend'+i)&&c.f.bond[i]===6&&c.f.extra===0
  })
}
tests.push({name:'outrun Odo',steps:[door,sc('enter0 common see3 vow hall'),easy(0),advance],check:c=>c.f.bond[3]===2})
const wins=['roll3 roll5 roll7','roll3 roll5 roll6','roll3 roll5 roll6 roll7']
tests.push(
  {name:'captain of the ridgepole',steps:[door,sc('enter0 clubs bowls roll3 roll5 roll6 hall'),...[0,1,2].map(i=>[sc('clubs bowls '+wins[i]+' hall'),easy(i),advance]),sc('collect')],check:c=>c.f.lostBowls===1&&c.has('scBell')&&c.done('school:captain')},
  {name:'The Gimlet survives censorship',steps:[door,sc('enter0 clubs press set2 publish hall'),easy(0),advance,sc('clubs press set1 publish hall'),easy(1),advance,sc('clubs press set1 set2 publish hall'),'go:vine','go:green','go:market','buy:ink','school:bills'],check:c=>c.has('scType')&&c.f.leads.includes('letter')&&c.f.press[1].includes('Suppressed')},
  {name:'perfect prank and potato duty',steps:[door,sc('enter0 clubs prank target2 shift rig0 hall'),easy(0),advance,sc('sleep clubs prank target2 rig0 hall')],check:c=>c.f.bond[2]===-1&&c.f.demerits===1&&c.f.extra===-2&&c.f.leads.includes('potato')}
)
const hearing=(route,favour,actions)=>[
  door,sc('enter0 bell ring '+route+' hall'),all(0),advance,
  sc('bell file copy0 copy1 cell '+favour+' hall'),easy(1),advance,sc('bell dawn '+actions)
]
const court=['go:vine','go:free','go:court',sc('service call0 call1 call2')]
tests.push(
  {name:'charter the house',steps:[hearing('key','chorus','passage2 plan1 plan0 compact'),court],check:c=>c.done('school:safe')&&c.has('scDeed')&&c.f.heard.length===3},
  {name:'a cook, a printer and two people travelling under your name',steps:[hearing('wages','blank','forge0 forge1 forge2 open'),court],check:c=>c.done('school:open')&&c.f.night.alarm===3&&c.f.dockets.every(v=>v==='papers')},
  {name:'a heavy wage packet',steps:[hearing('seal','divert','sign1 inspect dean'),court],check:c=>c.done('school:dean')&&c.f.dockets.every(v=>v==='duty')},
  {name:'burn the debt after graduation',steps:[door,sc('enter2'),...[0,1,2].map(i=>[easy(i),advance]),sc('bell ring key file copy2 copy1 cell divert dawn inspect wreck'),court],check:c=>c.has('scAsh')&&c.f.dockets.every(v=>v==='released')}
)
export const license=[door,sc('enter0'),...[0,1,2].map(i=>[easy(i),advance]),'go:vine','go:free','go:scYard']
export const twoHands=[license,sc('leasetenants'),'go:free','go:quay',sc('visit0 enlist0'),'go:market',sc('visit1 enlist0'),'go:quay','go:free','go:scYard']
const service=(n,work)=>sc('yardjobs filework'+n+' signon0 signon1 beginwork '+work+' endwork')
export const deskYear=[twoHands,
  service(0,'yardjob00 yardjob12 yardjob11 yardjob02'),
  service(1,'yardjob00 yardjob11 yardjob12 yardjob01'),
  service(2,'yardjob00 yardjob11 yardjob12 yardjob02'),
  sc('yardenroll staff0 career0 register staff1 career1 office')
]
tests.push(
  {name:'an education on the fourth stair',steps:deskYear,check:c=>c.f.yard.people[1].job===2&&c.f.yard.book.every(r=>r.grade===2)&&c.done('school:teacher')},
  {name:'weatherproof rooms and kit',steps:[license,sc('leasecollege yarddesk shift subscribe office'),'go:free','go:quay','go:market','buy:wood','go:quay','go:free','go:scYard',sc('yardrooms build0 fitwood build2 fit office'),'wear:scPin'],check:c=>c.wears('scPin')&&c.f.yard.room.length===3}
)
