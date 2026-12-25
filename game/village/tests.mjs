export const local=s=>s.split(' ').map(x=>'village:'+x)
const start=['go:green','go:villageEnd','village:start']
const skip=local('pass56 pass56')
export const tests=[
  {name:'The first fortnight',steps:[start,local('time pass14 pass14 lane book dead grave1 wake')],check:c=>c.done('village:birth')&&c.done('village:ada')&&c.done('village:burial')&&c.f.day===15},
  {name:'Wedding before the bells',steps:[start,local('register see8 talk pair tie10 match bells')],check:c=>c.done('village:hurd')&&c.f.people[8].mate===10},
  {name:'A new trade',steps:['go:green','go:market','buy:salt','buy:salt','go:green','go:villageEnd',local('start street yard2 see9 talk trade teachhawk lane time pass1 lane register see9 trade teachhawk')],check:c=>c.f.people[9].trade==='hawk'&&c.done('village:career')},
  {name:'Years in the book',steps:[start,'village:time',skip,skip,skip,skip],check:c=>c.f.day===225&&c.f.lost>=1&&c.f.born>=1&&Number.isFinite(c.f.fund)}
]
tests.push(
  {name:'A public workshop and two makers',steps:[start,local('time pass14 pass14 lane office projects planshop propose canvass bench0 canvass bench1 canvass bench2 vote stock stock build lane time pass14 pass14 lane coop drawmud')],check:c=>c.done('village:shop')&&c.has('fish')},
  {name:'A carrier takes lodgings',steps:[start,local('coop recruit hiredriver bed0')],check:c=>c.f.people[17].trade==='driver'&&c.f.fund===3}
)
const beginHouse=['go:green','bake','spin','go:market','buy:salt','buy:herb','go:green','go:villageEnd',local('start home rent lane register see9 gift offersalt lane home love ask9')]
const outing=local('outing4 lane time pass1 lane home outing0 lane time pass1 lane home outing1 marry')
tests.push(
  {name:'First baby at Long Cottage',steps:[beginHouse,outing,'village:care','go:green','spin','go:villageEnd',local('expect lane time pass14 pass14 pass7 lane home'),c=>'village:family'+c.f.family[0],local('parent0')],check:c=>c.f.spouse===9&&c.f.keeps.length===1&&c.done('village:parent')&&c.f.people[c.f.family[0]].parents.includes(9)},
  {name:'A youth leaves the parish list',steps:[start,local('home rent care foster16 family17 parent0 rooms lane time'),skip,skip,local('lane home family17 parent1')],check:c=>c.done('village:grown')&&c.f.people[17].raised},
  {name:'A dinner on the road',steps:['go:green','go:market','buy:salt','go:green','go:villageEnd',local('start home rent kitchen putbread finishPotsalt wrap')],check:c=>c.has('villageLunch',2)}
)
