export const here=['go:green','go:market','go:quay','go:free','go:affairsStair']
export const run=s=>s.split(' ').map(i=>'affairs:'+i)
export const first={
 c:'visitc meet dish1 dish3 dish0',
 l:'visitl meet read chisel2 chisel3',
 p:'visitp meet burst sail burst burst'
}
export const open=k=>[here,run(first[k]+' walk reply0 walk reply1')]
const life=plan=>plan.split(' ').map(s=>[run('choose'+s[0]),s.slice(1).split('').map(j=>'affairs:do'+j),'affairs:live'])
const week='0WDRC 0CDRW 0WWRD 0RCCD 0DDWR 0CDWR'
export const caz=[open('c'),run('court kiss promise boat'),life(week),run('wake marry')]
export const course=[caz,run('stairs dot bucket cover cover cover coursec up pane0 leap hold hold pane0 up pane0 up hold pane0 up hold pane1 down down down down down down deposit')]
export const tests=[
 ...Object.keys(first).map(k=>({name:'first '+k,steps:open(k),check:c=>c.f.people[k].win})),
 {name:'marry the cook',steps:caz,check:c=>c.done('affairs:marryc')},
 {name:'two wicks',steps:[course,run('repairCup call')],check:c=>c.has('oil',2)&&c.done('affairs:light')},
 {name:'friendship despite a separation',steps:[open('l'),run('friends promise music choose0 doD doD doD doD live apart')],check:c=>c.f.people.l.trial.away},
 {name:'an open courtship',steps:[open('p'),run('court stairs '+first.l+' walk reply0 walk reply1 court')],check:c=>c.done('affairs:lovel')&&c.done('affairs:lovep')},
 {name:'a rendezvous',steps:[here,run(first.c+' invite'),'go:free','go:quay','affairs:out'],check:c=>c.f.people.c.travel}
]
