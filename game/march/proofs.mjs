const start=['go:green','march:ask','march:start']
const walk=steps=>steps.split(' ').map(id=>'march:'+id)
export const tests=[
  {name:'Leave the pack on its peg',steps:['go:green','go:woods','rest','go:fell','rest'],check:c=>!c.f.active&&c.f.body.food===100&&c.hp===20},
  {name:'A night under a roof',steps:[start,'rest',walk('pack viewwater0 well')],check:c=>c.f.body.water===100&&c.f.body.food===84},
  {name:'Across the fold',steps:[start,walk('pack enter0 stepW clueson stepW stepW stepW stepW stepS cluefire'),'rest',walk('stepE stepS sink lift stepE stepE bring')],
    check:c=>c.done('march:len')},
]
