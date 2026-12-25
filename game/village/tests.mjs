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
tests.push(
  {name:'Ada’s last afternoon',steps:[start,local('stories readmalt paper ada em offer sharebeer last')],check:c=>c.has('villageMalt',2)&&c.done('village:housebeer')},
  {name:'Fifth chair',steps:['go:green','bake','spin','go:villageEnd',local('start register see8 talk pair tie10 match bells lane register see11 gift offercloth lane stories readbirds peg carter letter pack daughter table')],check:c=>c.done('village:five')},
  {name:'A door in the night',steps:[start,local('register see16 talk lane stories readnight round hook names'), 'go:green','go:market','buy:oil','go:green','go:villageEnd','village:nightly'],check:c=>c.has('villageBell')},
  {name:'Strike kitchen',steps:[start,local('stories readshirts order union feed others won')],check:c=>c.done('village:union')},
  {name:'A better lock',steps:[start,local('register see9 talk lane stories readclem charge snuff'), 'go:green','go:market','buy:salt','go:green','go:villageEnd',local('lane register see9 gift offersalt lane stories clem hear expose')],check:c=>c.f.people[9].trade==='smith'&&c.has('villageLatch')},
  {name:'All five in eight strokes',steps:['go:green','go:woods','wood','go:green','go:villageEnd',local('start stories readwater rise float launch pier2 aboard pier0 aboard land pier4 aboard pier1 aboard land pier3 aboard land')],check:c=>c.done('village:all')&&c.has('villageBoat')&&c.f.made.drain}
)


