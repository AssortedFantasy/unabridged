const R=s=>s.split(' ').map(k=>'royal:'+k)
const start=['go:green','go:woods','go:fell','go:sky','go:royalRail','royal:clerk']
const plan=s=>s.split('').map(i=>'royal:bell'+i)
const election=[start,plan('0130240'),'royal:ring']
const descent=[election,R('read13 read14 read34 lesson dive call0 call2 call4 still still still still call1 still still feed1 call0 call3 left left land')]
const court=[descent,R('grey seek0 seek1 seek2 seek3 seek4')]
const hear=(i,how)=>R('ask'+i+' show'+i+' '+how)
const find=R('pin pin1 trial charge0')
const bench=[court,hear(0,'open'),hear(1,'open'),hear(2,'quiet'),hear(3,'quiet'),hear(4,'open'),find,'royal:bench']
const H=s=>s.split(' ').map(k=>'hall:'+k)
const houses=['go:green','go:woods','go:fell','go:haGate',H('front will ash count button deliver r2 l1 l1 r2 out2 r0 r0 l1 out1 r0 l3 out0 gate'),'go:fell','go:sky','go:royalRail','royal:clerk',plan('0130240'),'royal:ring',R('harness dive swing0 still swing1 again harness')]
const nest=[houses,descent.slice(1),R('fell'),'go:haGate',H('button lesson pipN pipE pipE pipE pipN pipN finishSteps nest pipN pipN pipE pipE pipN pipN pipN finishSteps swan')]
const leg=s=>[...[...s].map(n=>'royal:pace'+n),'royal:shelter']
const race=['royal:hunt',leg('012234'),leg('123123'),leg('033231')]
const drill=s=>['royal:teach',...[...s].map(n=>'royal:hand'+n),'royal:bow']
const yard=[drill('001011'),drill('1000011'),drill('10110110')]
// Use the nets as a shortcut home from Blush. Edra's four votes leave her
// out of every letter and every pin exchange, even after she loses office.
const K=s=>s.split(' ').map(k=>'kite:'+k)
const edra=[start,plan('3120140'),R('ring lesson read12 read04'),'go:sky',K('pier horn launch cw2 in cw1 in cw2 cw1 land clay fan fan huff huff quench launch net stairs'),'go:royalRail',
  R('root dive call1 call3 call4 still still still still feed2 feed4 call1 still flash left feed2 left land grey seek3 ask3 show3 open ask0 favour ask1 favour ask2 favour ask4 favour pin pin3 trial charge0 regent council clause1 enact armour')]
export const tests=[
 {name:'The keeper yields the bench',steps:edra,check:c=>c.has('royalScales')&&c.has('royalPlume')&&c.done('royal:trace')&&c.f.depo[3]==='open'&&c.f.ruler===3},
 {name:'Repair four wrecks and ride on as private people',steps:[election,R('dive still still still still still still still still land grey raise0 raise1 raise2 raise3 seek0 seek1 seek2 seek3 seek4'),exhibits('quiet'),find,R('exile hunt aidcloak pace2 reins aidbread pace0 restart'),race.slice(1),'royal:steps'],check:c=>c.has('royalSwitch')&&!c.has('royalPlume')&&!c.f.wreck.length},
 {name:'Charter of the ferries',steps:[bench,R('council clause0 clause1 clause2 whip3 enact collect armour flightjade')],check:c=>c.has('royalScales')&&c.at==='jade'&&c.done('royal:charter')},
 {name:'Commission on the ice',steps:[bench,R('council enact post rail'),'go:sky','go:high','go:frost','royal:serve'],check:c=>!c.f.mail&&c.f.jobs===1},
 {name:'A state wedding and the fencing school',steps:[bench,race,'royal:state',yard,R('teach hand1 rewindSchool quitSchool')],check:c=>c.has('royalRings')&&c.has('royalGlove')&&c.has('royalSpurs')},
 {name:'Travelling wedding',steps:[nest,R('grey seek0 seek1 seek2 seek3 seek4'),exhibits('quiet'),find,'royal:exile',race,R('fell'),'go:haGate',H('button doors pipN pipN pipE pipE pipN pipS pipW finishSteps swan'),R('loose roof')],check:c=>c.at==='hallHill'&&c.has('royalMat')},
 {name:'Sal’s cradle and the royal nursery',steps:nest,check:c=>c.done('hall:roost')&&c.at==='royalPool'&&c.has('hallShell')},
 ...['0143123','0134201','0102434','0301423','0324101'].map((p,i)=>({name:'crown '+i,steps:[start,'royal:chalk','royal:aim'+i,plan(p),'royal:ring'],check:c=>c.done('royal:elected'+i)})),
 {name:'bring all five down and try the prior',steps:bench,check:c=>c.has('royalPlume')&&c.has('royalSpade')&&c.done('royal:trace')},
 {name:'take office',steps:[court,R('ask0 show2 show0 quiet ask1 favour ask2 show2 quiet ask3 favour ask4 favour pin pin0 pin1 trial charge2 charge0 regent')],check:c=>c.has('royalCrown')&&!c.done('royal:trace')},
 {name:'grey queen',steps:[court,exhibits('quiet'),find,R('queen ridestill')],check:c=>c.at==='still'&&c.has('royalVeil')},
 {name:'emergency release',steps:[election,R('dive drop1 still again dive drop4 still still still still still still still still land dredge fell pool')],check:c=>c.f.wreck.length>0&&c.f.drop<0&&!c.has('royalPlume')}
]
function exhibits(how){return [0,1,2,3,4].map(i=>hear(i,how))}
