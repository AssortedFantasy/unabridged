const start=['go:green','march:ask','march:start']
const walk=steps=>steps.split(' ').map(id=>'march:'+id)
const drive=[start,'go:vine','go:steppe',walk('pack enter3 drove stepE stepE stepE stepE')]
export const tests=[
  {name:'A steer bolts at dusk',steps:[drive,walk('stepE stepE auction')],check:c=>c.done('march:cattle')&&c.count('marchCurd')===5},
  {name:'Settle the drove and survey in the dark',steps:[drive,walk('hum survey stepE stepE auction')],check:c=>c.done('march:cattle')&&c.count('marchCurd')===6},
  {name:'The cattle wait off the public road',steps:[drive,'march:return'],check:c=>c.at==='steppe'&&c.f.herd.id==='E4'&&!c.f.herd.follow},
  {name:'Leave the pack on its peg',steps:['go:green','go:woods','rest','go:fell','rest'],check:c=>!c.f.active&&c.f.body.food===100&&c.hp===20},
  {name:'A night under a roof',steps:[start,'rest',walk('pack viewwater0 well')],check:c=>c.f.body.water===100&&c.f.body.food===84},
  {name:'The second night on the ice',steps:[start,'go:market','go:pass','go:high','go:frost','rest','rest'],
    check:c=>c.at==='inn'&&c.f.active&&c.f.body.chill===0},
  {name:'Dry wrap before a lethal night',steps:[start,'go:market','buy:cloth','go:pass','go:high','go:frost','rest',walk('pack wrap')],
    check:c=>c.at==='frost'&&c.f.body.chill===50&&!c.has('cloth')},
  {name:'Across the fold',steps:[start,walk('pack enter0 stepW clueson stepW stepW stepW stepW stepS cluefire'),'rest',walk('stepE stepS sink lift stepE stepE bring')],
    check:c=>c.done('march:len')},
]
