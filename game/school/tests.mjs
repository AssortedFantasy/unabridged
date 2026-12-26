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
  {name:'rewind a patrol over lunch',steps:[door,sc('enter2 class gaol swingA2 doseA1'),'go:vine','wait','go:scHall',sc('undo undo '+escapes[0])],check:c=>c.f.grades.gaol===3&&c.count('coin')===14},
  {name:'the second widow never spoke',steps:[door,sc('enter2 class wake swap cryW5 cryR7 cryR2 cryW1')],check:c=>c.f.grades.wake===2&&c.state.log.some(l=>l.text.includes('folds up her speech'))},
  {name:'take back the false start',steps:[door,sc('enter2 class wake swap cryW1 undo undo '+funerals[0])],check:c=>c.f.grades.wake===3&&c.count('coin')===14},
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
  {name:'Pell signs the teacher’s practical',steps:[deskYear,service(0,'yardjob00 sitnight yardjob11 yardjob12 yardjob02'),'go:free','go:quay','school:jobgaol'],check:c=>c.done('school:nightpass')&&c.f.grades.gaol===0&&c.f.qualified.includes('gaol')},
  {name:'Pell declines to sign',steps:[deskYear,service(0,'yardjob00 sitnight yardjob11 yardjob02')],check:c=>!c.done('school:nightpass')&&!c.f.qualified.includes('gaol')&&c.f.yard.book.at(-1).grade===1},
  {name:'the unsigned wages sheet',steps:[twoHands,sc('yardrooms build2 fit office yardjobs filework0 signon0 beginwork teach0 cancelwork')],check:c=>c.f.yard.balance===1&&!c.f.yard.book.length&&!c.f.yard.lesson&&!c.f.yard.people[0].worked.length},
  {name:'the union pays for a failed call',steps:[twoHands,sc('yardrooms build2 fit office'),service(0,'yardjob11')],check:c=>c.f.yard.balance===2&&!c.f.yard.book[0].grade&&c.f.yard.book[0].workers.join()==='1'},
  {name:'an idle witness',steps:[twoHands,service(0,'yardjob11'),deskYear.slice(1),sc('years later receipt')],check:c=>c.f.redress.worker===1&&c.f.redress.id===0&&c.f.redress.grade===0},
  {name:'an education on the fourth stair',steps:deskYear,check:c=>c.f.yard.people[1].job===2&&c.f.yard.book.every(r=>r.grade===2)&&c.done('school:teacher')},
  {name:'weatherproof rooms and kit',steps:[license,sc('leasecollege yarddesk shift subscribe office'),'go:free','go:quay','go:market','buy:wood','go:quay','go:free','go:scYard',sc('yardrooms build0 fitwood build2 fit office'),'wear:scPin'],check:c=>c.wears('scPin')&&c.f.yard.room.length===3}
)
const startNine=[deskYear,sc('years later'),'go:free','go:quay','go:coast','go:rim',sc('return0 extend fact0 fact1 decide0 oyster'),'go:market','go:green',sc('return1 extend fact1 fact2 decide1 local1'),'go:vine','go:free','go:scYard']
const secondTour=['go:free','go:quay','school:oyster',sc('return0 lifetime1 oyster'),'go:market','go:green',sc('return1 lifetime0'),'go:vine','go:free','go:scYard']
tests.push(
  {name:'two lives and a new lease',steps:[startNine,sc('director0 plan1'),secondTour,sc('save0 save1 save2 recount save2 seallease pension')],check:c=>c.done('school:bequest')&&c.has('scStool')&&c.f.yard.vote.length===3},
  {name:'an appointment without full evidence',steps:[deskYear,sc('years later'),'go:free','go:vine','go:green',sc('return1 decide0 lodge')],check:c=>c.has('scLadle')&&!c.f.yard.people[1].future.strong}
)
const otherThree=[license,sc('leaseshares'),'go:free','go:court',sc('visit2 enlist1'),'go:free','go:spire',sc('visit3 enlist0'),'go:free','go:vine',sc('visit4 enlist0'),'go:free','go:scYard',
  sc('yardjobs filework3 signon2 signon3 beginwork yardjob22 yardjob30 teach0 endwork'),
  sc('yardjobs filework4 signon2 signon4 beginwork yardjob22 yardjob41 teach1 endwork'),
  sc('yardjobs filework5 signon3 signon4 beginwork yardjob30 yardjob41 teach2 endwork'),
  sc('yardenroll staff2 career1 register staff3 career1 register staff4 career0 office years later')]
tests.push({name:'an appointment upriver',steps:[otherThree,'go:free','go:spire','go:ink',sc('return2 decide0 local2'),'go:spire','go:brass',sc('return3 decide1 local3'),'go:spire','go:free','go:vine','go:orchard',sc('return4 decide1 local4'),'go:vine','go:free','go:scYard',sc('director3 plan2')],check:c=>c.has('scCase')&&c.has('scWeb')&&c.has('scStrip')&&c.f.yard.age===2})
const fileAppeal=[deskYear,sc('years later receipt'),'go:free','go:quay','go:market','school:knock']
const backToCourt=['school:sendback','go:quay','go:free','go:scYard']
const background=(id,skill,trade)=>['path:past','path:past'+id,'path:train'+skill,'path:take'+trade]
tests.push(
  {name:'the dormitory keeps its own hours',steps:[background('mill','craft','clock'),'path:use',door,sc('enter0 sleep bell ring hall common see3 rise')],check:c=>c.time===6&&c.state.flags.path.charge===3},
  {name:'the clerk is kept outside',steps:[background('cell','guile','salt'),fileAppeal],check:c=>c.f.redress.proof&&!c.f.redress.private},
  {name:'the joiner lifts the handle',steps:[background('mill','craft','join'),fileAppeal],check:c=>c.f.redress.private&&!c.f.redress.proof},
  {name:'the apprentice keeps the hours',steps:[background('mill','craft','join'),fileAppeal,sc('redressproof redresscraft'),backToCourt,sc('splitfile reply')],check:c=>c.has('scCopy')&&c.done('school:filedivide')},
  {name:'a clerk stakes the pension',steps:[background('cell','guile','salt'),fileAppeal,{id:'school:redressadmit',answer:'I kept the wrong copy.'},backToCourt,sc('stand reply settle')],check:c=>c.has('scToken')&&!c.f.redress.promised&&c.f.redress.record==='I kept the wrong copy.'},
  {name:'a second reference',steps:[fileAppeal,backToCourt,sc('returnpaper reply standin')],check:c=>c.f.redress.restored}
)
