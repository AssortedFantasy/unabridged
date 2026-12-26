const r='go:feastRange',k='go:feastHearth'
const start=['go:green','go:vine','go:feastHouse','feast:sign','feast:seat0',k,'feast:addbread','feast:addfeastCurd','feast:cookfire','feast:serve',r]
const scores=['01','01021','201210','12011','0122102','001221021','121200201','10120102','120120210','12021011022','102120120','010210212']
const perform=i=>['feast:play'+i,...[...scores[i]].map(x=>'feast:beat'+x),'feast:curtain']
const first=[start,perform(0)]
const plate=(m,a,b)=>[k,'feast:add'+a,'feast:add'+b,'feast:cook'+m,r,'feast:copy']
const custom=[first,'feast:compose',plate('ice','feastFig','feastGrape'),plate('pot','fish','herb'),plate('fire','bread','feastCurd'),{id:'feast:title',answer:'Young Comets'},'feast:premiere']
const endCustom=[...[...'01121220210'].map(x=>'feast:beat'+x),'feast:curtain']
export const wheelTests=[
 {name:'A seat for each payer',steps:[first,perform(1),perform(2),perform(3),perform(9),perform(10),'feast:seats'],check:c=>c.done('feast:chairs')&&c.has('feastSeat',3)},
 {name:'The entire repertory',steps:[start,scores.slice(0,10).map((_,i)=>perform(i)),perform(11)],check:c=>c.done('feast:patrons')&&c.has('feastHandle')&&c.has('feastStick')},
 {name:'Rehearse a kitchen play',steps:[custom,'feast:cue','feast:beat1','feast:rewind','feast:beat1','feast:again',endCustom],check:c=>c.done('feast:premiere')&&c.f.premiere.title==='Young Comets'}
]
