const turn=s=>s.split(' ').map(w=>w[0]==='@'?'go:'+w.slice(1):'spy:'+w)
const start=turn('@green @market @quay @free @spire @spyWash bell')
const leak=[turn('@spire memory0 copy0 @spyWash @spyNarrow dory trace0 trace2'),c=>'spy:suspect'+c.f.plot.mole,'spy:amnesty']
const dance=turn('ball fourth step0 study hear leave ball step2 study hear leave ball step0 step1 study hear leave ball key')
const wire=turn('launch lane1 lane0 lane1 lane0 lane1')
const accord=turn('pay0 pay1 pay2')
const round=turn('map commit wait')
const duty=[start,turn('@spyDesk post4 pick1 dotake'),round,turn('post1 pick1 dotake'),round,turn('@spyWash run office office0 sell1 sell1 sell1 rank')]
export const tests=[
 {name:'the child and the crossing',steps:[start,leak,dance,wire,accord,'spy:share'],check:c=>c.done('spy:choir')&&c.has('spyBlue')},
 {name:'pay and promotion',steps:duty,check:c=>c.done('spy:rank0')},
 {name:'all three lives',steps:[start,turn('@spyRoom pass reply1 wear1 pass reply2 wear2 pass reply0 salary')],check:c=>c.done('spy:many')&&c.has('iron',2)},
 {name:'paid twice',steps:[start,turn('staff agent0 hard turn bail supper')],check:c=>c.done('spy:double')&&c.f.people[0].held<0},
 {name:'prepare a public treaty',steps:[duty,turn('home staff agent2 letter @spyDesk post4 pick2 dofor0 pick0 doguard'),round,turn('post3 pick2 dofor0 pick0 doguard'),round,turn('@spyWash home office office0 mandate')],check:c=>c.done('spy:law0')},
 {name:'a careful escort',steps:[start,turn('@spyDesk post2 pick0 doguard pick1 dotail'),round],check:c=>c.done('spy:tail')&&c.f.rivals[2].benched},
 {name:'last guest',steps:[start,leak,dance,wire,turn('walk0 walk1 walk2 trade @spyWash @spire @brass memory2 @spire @free memory3 @court memory5 @still @ink memory1 @veil memory4 @ink @spire @spyWash @spyNarrow knock sing')],check:c=>c.done('spy:fourth')&&c.has('spyCherry')&&c.f.lost===0}
]
