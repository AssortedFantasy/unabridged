const tap='go:innTap'
const dice=[tap,'inn:bones']
const start=i=>[dice,'inn:game'+i,'inn:bet1']
const draft=c=>'inn:die'+c.f.game.pool[0]
export const tests=[
  {name:'Towers through a long absence',steps:[start(1),draft,'inn:put0','inn:back','go:inn','rest',tap,'inn:bones',draft,'inn:put1',draft,'inn:put2'],check:c=>!c.f.game&&c.f.net===c.count('coin')-12},
  {name:'Apple or bust',steps:[start(0),c=>'inn:pick'+c.f.game.pool[0],c=>c.f.game?'inn:bank':'inn:back'],check:c=>!c.f.game&&c.f.net===-1},
  {name:'Toll on both sides',steps:[start(3),'inn:split0','inn:split0'],check:c=>!c.f.game&&c.count('coin')===12+c.f.net},
  {name:'A cup under each hand',steps:[start(2),'inn:turn','inn:lie',c=>c.f.game?'inn:fight':'inn:back'],check:c=>!c.f.game&&!!c.f.played.length}
]
