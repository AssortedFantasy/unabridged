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
const liv=[run(first.l+' walk reply0 walk reply1 court promise music'),life('1DCRW 1WCDR 1CCRD 1DWCR 1RCWC 0CDRW'),run('wake marry')]
const pip=[run(first.p+' walk reply0 walk reply1 court promise clinic'),life('0RWCD 0CDRW 0WCRC 0CRDC 0DCWR 0WRCD'),run('wake different')]
const go=s=>s.split(' ').map(k=>'go:'+k)
const lateCaz=[caz,run('letter due8'),'rest',go('free court still'),run('arrive copyDate'),go('court free affairsStair'),{id:'affairs:late',answer:'I put work first.'},run('again')]
export const course=[caz,run('stairs dot bucket cover cover cover coursec up pane0 leap hold hold pane0 up pane0 up hold pane0 up hold pane1 down down down down down down deposit')]
export const tests=[
 {name:'fishing where I meant to build a ship',steps:[open('c'),run('friends promise boat'),life('0WCRC 1WCRC 0WCRC 1WCRC 1WCRC 1WCRC'),run('wake leave workboat'),go('free quay'),'fish',go('free vine'),run('learn'),go('free affairsStair'),run('private')],check:c=>c.done('affairs:builtboat')&&c.has('affairsGlass')},
 {name:'a waking apprenticeship',steps:[open('c'),run('friends promise boat'),life('0WCRC 1WCRC 0WCRC 1WCRC 1WCRC 1WCRC'),run('wake stay workboat'),go('free quay'),run('learn'),go('coast'),run('learn'),go('quay free affairsStair'),run('public share')],check:c=>c.done('affairs:builtboat')&&c.has('affairsGlass')&&c.has('fish',2)},
 ...Object.keys(first).map(k=>({name:'first '+k,steps:open(k),check:c=>c.f.people[k].win})),
 {name:'marry the cook',steps:caz,check:c=>c.done('affairs:marryc')},
 {name:'the other widower',steps:[caz,run('letter due8'),go('free court still'),run('arrive two'),go('court free affairsStair'),run('life2 trade')],check:c=>c.done('affairs:lifecjoin')},
 {name:'standing him up',steps:[caz,run('letter due8'),'rest',go('free court still'),run('arrive copyDate'),go('court free affairsStair'),run('late endlove stairs'),liv],check:c=>c.done('affairs:exc')&&c.done('affairs:marryl')},
 {name:'onions under the bed',steps:[lateCaz,go('free court still'),run('keep'),go('court free affairsStair'),run('life1 trade')],check:c=>c.done('affairs:againc')&&c.done('affairs:lifecwinter')&&c.f.people.c.appointment.explain==='I put work first.'},
 {name:'too late twice',steps:[lateCaz,'rest','rest',run('withdraw life0 trade')],check:c=>c.f.people.c.appointment.second==='lost'&&c.done('affairs:lifecvisit')},
 {name:'a second head for Liv',steps:[here,liv,run('letter due8'),'rest',go('free vine orchard glass'),run('arrive copyDate'),go('orchard vine free affairsStair'),run('late again'),go('free vine orchard glass'),run('keep'),go('orchard vine free affairsStair'),run('life1')],check:c=>c.done('affairs:againl')&&c.done('affairs:lifelown')},
 {name:'a private promise after publication',steps:[here,pip,run('letter due8'),'rest',go('free spire'),run('arrive print'),go('free affairsStair'),run('late again'),go('free spire'),run('keep'),go('free affairsStair'),run('life1')],check:c=>c.done('affairs:againp')&&c.done('affairs:lifepown')},
 {name:'a public studio and a private scandal',steps:[here,liv,run('stairs'),pip,run('letter bringl due8'),go('free spire'),run('arrive answer'),go('free affairsStair'),run('life2 trade stairs visitl letter bringp due24'),go('free vine orchard glass'),run('arrive double'),go('orchard vine free affairsStair'),run('life2 trade')],check:c=>c.done('affairs:lifeproom')&&c.done('affairs:lifelopen')},
 {name:'two wicks',steps:[course,run('repairCup call')],check:c=>c.has('oil',2)&&c.done('affairs:light')},
 {name:'friendship despite a separation',steps:[open('l'),run('friends promise music choose0 doD doD doD doD live apart')],check:c=>c.f.people.l.trial.away},
 {name:'an open courtship',steps:[open('p'),run('court stairs '+first.l+' walk reply0 walk reply1 court')],check:c=>c.done('affairs:lovel')&&c.done('affairs:lovep')},
 {name:'a rendezvous',steps:[here,run(first.c+' invite'),'go:free','go:quay','affairs:out'],check:c=>c.f.people.c.travel}
]
