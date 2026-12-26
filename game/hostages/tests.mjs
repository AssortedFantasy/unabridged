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
export const tests=[
 {name:'keep the pilots and start a school',steps:[school,act('hostagesAloft workE')],check:c=>c.f.final==='school'&&c.has('ink')&&c.has('hostagesCord')},
 {name:'walk all ten fighters off the field',steps:[battle,settle,act('kids aunt prison pace hostagesAloft sol captain postBcaptain hostagesVale postEqueen hostagesPins oathDay')],check:c=>!c.f.fallen.length&&c.f.truce==='peace'&&c.has('hostagesSpurs')},
 {name:'civil servants buy out a war',steps:[battle,act('hostagesVale pension kids exchange prison sleep hostagesAloft sol runaways postBfarrier hostagesVale postEqueen hostagesPins oathDay')],check:c=>c.f.truce==='pension'&&c.f.children==='bound'},
 {name:'wreaths',steps:[route,act(fair)],check:c=>c.f.fair&&c.f.ties===2},
 {name:'the pilots bring the districts with them',steps:quiet,check:c=>c.f.E===4&&c.f.B===4&&c.f.pilots.E&&c.f.pilots.B&&!c.f.warden&&!c.f.war&&!c.f.silenced},
 {name:'a war in the vale',steps:battle,check:c=>c.f.war&&c.f.warden&&c.f.silenced&&c.f.K===4&&c.f.L===4}
]


