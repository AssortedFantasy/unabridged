export const local=s=>s.split(' ').map(x=>'village:'+x)
const start=['go:green','go:villageEnd','village:start']
const skip=local('pass56 pass56')
export const tests=[
  {name:'The first fortnight',steps:[start,local('time pass14 pass14 lane book dead grave1 wake')],check:c=>c.done('village:birth')&&c.done('village:ada')&&c.done('village:burial')&&c.f.day===15},
  {name:'Wedding before the bells',steps:[start,local('register see8 talk pair tie10 match bells')],check:c=>c.done('village:hurd')&&c.f.people[8].mate===10},
  {name:'A new trade',steps:['go:green','go:market','buy:salt','buy:salt','go:green','go:villageEnd',local('start street yard2 see9 talk trade teachhawk lane time pass1 lane register see9 trade teachhawk')],check:c=>c.f.people[9].trade==='hawk'&&c.done('village:career')},
  {name:'Years in the book',steps:[start,'village:time',skip,skip,skip,skip],check:c=>c.f.day===225&&c.f.lost>=1&&c.f.born>=1&&Number.isFinite(c.f.fund)}
]
