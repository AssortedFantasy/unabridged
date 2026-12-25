const start=['go:green','march:ask','march:start']
const walk=steps=>steps.split(' ').map(id=>'march:'+id)
export const tests=[
  {name:'Leave the pack on its peg',steps:['go:green','go:woods','rest','go:fell','rest'],check:c=>!c.f.active&&c.f.body.food===100&&c.hp===20},
  {name:'A night under a roof',steps:[start,'rest',walk('pack viewwater0 well')],check:c=>c.f.body.water===100&&c.f.body.food===84},
  {name:'The second night on the ice',steps:[start,'go:market','go:pass','go:high','go:frost','rest','rest'],
    check:c=>c.at==='inn'&&c.f.active&&c.f.body.chill===0},
  {name:'Dry wrap before a lethal night',steps:[start,'go:market','buy:cloth','go:pass','go:high','go:frost','rest',walk('pack wrap')],
    check:c=>c.at==='frost'&&c.f.body.chill===50&&!c.has('cloth')},
  {name:'Across the fold',steps:[start,walk('pack enter0 stepW clueson stepW stepW stepW stepW stepS cluefire'),'rest',walk('stepE stepS sink lift stepE stepE bring')],
    check:c=>c.done('march:len')},
]
