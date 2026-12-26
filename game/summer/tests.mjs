export const start=['go:green','go:woods','go:fell','go:summerHouse','summer:join']
export const course=k=>['summer:years','summer:year'+k]
const first=course('first')
export const tests=[
 {name:'Lift a red kite at the bell',steps:[start,'summer:linen',first,'summer:lift'],check:c=>c.f.egg.home==='fell'&&c.count('summerPin')===1&&c.done('summer:clean')},
 {name:'Put the last spark out by hand',steps:[start,first,'summer:callwet','summer:wetfell','summer:quench'],check:c=>!c.f.run&&c.f.best.first===3},
 {name:'Hands of the bell',steps:[start,first,'summer:callcart','summer:cartfell','summer:detail','summer:wait','summer:wait','rest','rest','rest'],check:c=>!c.f.run&&c.f.land.fell==='meadow'&&c.f.lives===1},
 {name:'Birds can wait while the world turns',steps:[start,first,'summer:pause','rest','rest','go:fell','summer:resume','summer:callwet','summer:wetfell','summer:quench'],check:c=>c.done('summer:clean')&&c.at==='fell'},
 {name:'Ash to foundations',steps:[start,first,'rest','rest','rest','summer:aid','summer:salvage','summer:rebuild'],check:c=>c.f.land.fell==='town'&&!c.f.ruins.fell},
 {name:'Meet the twins',steps:[start,first,'summer:callwet','summer:wetfell','summer:quench','summer:sleep',course('twins'),'summer:march','summer:steppass'],check:c=>c.f.run.id==='twins'&&c.at!=='summerHouse'}
]
