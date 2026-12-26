const route=(name,commands,check)=>({name,steps:['go:green','go:market','go:pass','go:ruin','go:glass','go:mazeHouse',...commands.trim().split(/\s+/).map(cmd=>cmd.includes(':')?cmd:'maze:'+cmd)],check})
const start='sailcellar e e dock board '
const lift='saillift e s w w s flip s e e s dock '
const lock='saillock e e n n w w n n flip n n dock '
const heat='sailheat e s e e n e s s dock '
const fist='sailfist n n e n n offw w w s s e e e e e dock '
const well='sailwell n n e e offn n s s e s s s dock '
const complete=start+lift+lock+heat+fist+well
const post=['maze:mail',...Array.from({length:15},(_,i)=>c=>'maze:'+c.f.drift.track[i]),'maze:dock']
const tag=(i,steps)=>['maze:game'+i,...steps.split(' ').map(k=>'maze:tag'+k),'maze:purse']
const pens=complete+'sailcradle n n n n wait offw w e e flip e e e offs s n n n n dock '
const bridge=[route('',complete+'land go:glass go:ruin go:crypt1A1').steps,'crypt:flights',
  'crypt:flight0','crypt:fileSwap','crypt:bellUndo','crypt:through','crypt:bellStep1','crypt:bellUndo','crypt:bellStop',
  ['22100032','100','1222122','112323203210','122230012','140334421'].map((s,i)=>['crypt:flight'+i,...[...s].map(k=>'crypt:bellStep'+k),'crypt:cadence']),
  ['back','go2','go5','go1','underJaw','bear0','crossJaw3','recallLamp','bear1','crossJaw2','bear1','crossJaw1','bear1','crossJaw1','braceJaw','toMadder'].map(k=>'crypt:'+k)]
export const tests=[
 {name:'The white calf comes alone',steps:[route('',pens+'hill fitbare').steps,
   tag(0,'n e e turn n n n'),tag(1,'e s rest turn n e s e e s s w s w w w'),
   tag(2,'s s w w n n n n n'),tag(3,'n w n w w turn s s s'),tag(4,'s w w w n n e n e e')
 ],check:c=>c.done('maze:freehill')&&c.has('mazeBit')},
 {name:'Bell on the oldest bridge',steps:[bridge,
   'sailcradle n n n n wait offw w e e flip e e e offs s n n n n dock hill fitbare'.split(' ').map(k=>'maze:'+k),
   tag(5,'e n n e e n n e e e catch n n w w w w rest n w n')
 ],check:c=>c.done('maze:granddam')&&c.has('mazeTooth')},
 {name:'A stair in the throat',steps:[bridge,'maze:past','maze:saillift','maze:draww','maze:w','maze:pause','maze:discard','maze:jaw'],check:c=>c.at==='crypt2B2'&&c.done('crypt:jaw')},
 {name:'A free ferry, a paid post',steps:[route('',pens+'table dinner askwhy askbait mealdoor sit terms term01 term20 sign street').steps,post,post,post,'maze:stamp'],check:c=>c.has('mazeCoat')&&c.count('mazeStamp')===2&&c.done('maze:post')},
 route('Ladder with comb and bird','sailcellar n n s e e wait s e e n n n w w w w dock',c=>c.f.voyages.cellar.cargo.length===3&&c.f.voyages.cellar.ports.includes('X')),
 route('Calves in the pens',complete+'sailcradle n n n n wait offw w e e flip e e e offs s n n n n dock',c=>c.has('mazeBell')&&c.has('mazeMitts')&&c.done('maze:pens')),
 route('Debt from the well',start+lift+lock+'sailwell n n e e offn n s s e flip w s s e n w n e s s w w w n n e e n n w w dock',c=>c.f.voyages.well.cargo.length===4&&c.f.voyages.well.ports.includes('X')),
 route('Pause, undo and follow the white calf',complete+'sailcradle n n e e e s s pause land board resume undo s flip w w n n offw w e e e s s w w w s s s dock',c=>c.f.voyages.cradle.cargo.length===4&&c.done('maze:wild')&&c.has('mazeShoes')),
 route('Return for the missing pay',start+lift+'past saillift e n e e flip s w w s s e e n e e s dock',c=>c.f.voyages.lift.cargo.length===4)
]
