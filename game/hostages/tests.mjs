const route=['go:green','go:market','go:pass','go:high','go:frost','go:hostagesPins']
const act=s=>s.split(' ').map(k=>'hostages:'+k)
const fair='join fair flyE1 flyB-1 flyE-1 flyB1 land'
const voice='lace flyE1 flyE-2 flyG flyE1 land'
const ring='horse flyB1 flyE1 flyE1 flyB-1 land'
const spindle='lace flyE1 flyB2 flyE-2 flyE1 land'
const lance='horse flyB1 flyE1 flyE1 flyE1 land'
const plan=s=>act('model '+s.split(' ').map(k=>'pin'+k).join(' ')+' lift')
const quiet=[route,act(fair+' supper draw promiseE forge promiseB '+voice+' '+ring),plan('ll ll lv lv rr rv rr')]
const battle=[route,act(fair+' reception '+spindle+' '+lance),plan('ll lv lv ll lv rr rv')]
const settle=act('hostagesVale rings rotateL ring rotateK ring twist ring ring ring')
const school=[quiet,act('hostagesVale kids apprentice hostagesAloft prison pace sol pair postEcaller postBfarrier hostagesPins oathDay')]
const winter=act('winterarrival flyB1 flyB-2 flyG flyE-1 flyE1 land wintergarden flyB1 flyE1 flyB1 flyE-2 flyE-1 land winterbelfry flyE1 flyB1 flyG flyE-2 flyG land')
const tea=(k,path)=>['gaol:cup'+k,...[...path].map(ch=>'gaol:link'+(ch===ch.toUpperCase()?'e':'p')+ch.toUpperCase()),'gaol:sip']
const toTea='frost high pass ruin court gaolSteps gaolHouse gaolMosaic'.split(' ').map(p=>'go:'+p)
const home=[...toTea.slice(0,-1)].reverse().concat('go:hostagesPins')
const porcelain=[toTea,'gaol:porcelain',tea('red','NEEEsseseeeW'),tea('north','EeeeenneESSE'),home]
export const tests=[
 {name:'plant the house at the Two Pins',steps:[school,porcelain,act('plant winterarrival flyCE rewind down'),winter,act('queenorchard winterRoad winterBack')],check:c=>c.done('gaol:north')&&c.done('hostages:kernel')&&c.f.winter.hours===14&&c.at==='hostagesPins'},
 {name:'ordinary ink and a missing hour',steps:[school,act('germ'),winter,act('past queenhost winterRest')],check:c=>c.f.winter.hours===9&&c.f.winter.past},
 {name:'keep the pilots and start a school',steps:[school,act('hostagesAloft workE')],check:c=>c.f.final==='school'&&c.has('ink')&&c.has('hostagesCord')},
 {name:'walk all ten fighters off the field',steps:[battle,settle,act('kids aunt prison pace hostagesAloft sol captain postBcaptain hostagesVale postEqueen hostagesPins oathDay')],check:c=>!c.f.fallen.length&&c.f.truce==='peace'&&c.has('hostagesSpurs')},
 {name:'civil servants buy out a war',steps:[battle,act('hostagesVale pension kids exchange prison sleep hostagesAloft sol runaways postBfarrier hostagesVale postEqueen hostagesPins oathDay')],check:c=>c.f.truce==='pension'&&c.f.children==='bound'},
 {name:'wreaths',steps:[route,act(fair)],check:c=>c.f.fair&&c.f.ties===2},
 {name:'the pilots bring the districts with them',steps:quiet,check:c=>c.f.E===4&&c.f.B===4&&c.f.pilots.E&&c.f.pilots.B&&!c.f.warden&&!c.f.war&&!c.f.silenced},
 {name:'a war in the vale',steps:battle,check:c=>c.f.war&&c.f.warden&&c.f.silenced&&c.f.K===4&&c.f.L===4}
]



