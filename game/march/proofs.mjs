const start=['go:green','march:ask','march:start']
const walk=steps=>steps.split(' ').map(id=>'march:'+id)
const drive=[start,'go:vine','go:steppe',walk('pack enter3 drove stepE stepE stepE stepE')]
export const tests=[
  {name:'bring Len to the charcoal burner before hearing a single clue',steps:['go:green','go:market','buy:cloth','go:green','march:ask','march:start','go:woods',walk('pack enter0 stepE stepE stepS stepS sink pack wrap viewclosed0 lift stepW stepN cluefire tend'),'rest'],check:c=>c.f.cabins.includes('0-B5')&&c.f.rescue.warm===10&&c.f.body.chill===0&&c.at==='marchPath'},
  {name:'reworking a staff cannot make an endless timber yard',steps:[start,'go:market','buy:wood',walk('pack viewwork0 viewbush0 craftBoard craftStaff craftBoard craftStaff craftBoard')],check:c=>c.count('marchBoard')===2&&c.state.xp.craft===1},
  {name:'the kettle and the iron dogs conserve metal',steps:[start,'go:market','buy:iron',walk('pack viewwork0 viewmetal0 craftPin craftPot craftPin craftPot craftPin')],check:c=>c.count('marchPin')===2&&c.state.xp.craft===1&&c.has('knife')},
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
