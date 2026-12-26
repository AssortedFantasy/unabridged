const road='green market quay free spire ballWash'.split(' ').map(k=>'go:'+k)
const play=text=>[road,...text.split(' ').map(k=>k.includes(':')?k:'ball:'+(/^\d/.test(k)?'hit':'')+k)]
export const tests=[
  {name:'Study a cut, leave, return and close out Lolo',steps:play('quick study rules go:spire go:ballWash 7 4 1 1t 6 9 2t'),check:c=>c.f.w[0]===1&&c.f.played===1},
  {name:'Three long challenges for a room',steps:play('warm ladder jump 2t 3 4 2 1 7t 7 1 2 jump 1t 4 1 7 2 4 9 1 7t jump 4 1 7t 6 1 6 8 4 9'),check:c=>c.done('ball:crown')&&c.f.order[0]===6},
  {name:'Get the trundle bed and share the Plate',seed:8,steps:play('quick 4 2 8 1 people meet0 go:spire go:free errand go:spire go:ballWash bench cup pair0 round 6 1 7t 8 4 9 3t 2t 3 4 9 3t round 4 1 4 2 3 1 round 4 9 4t 1 5 1t 4 8 1 5 1t 4 8'),check:c=>c.f.champs.includes(0)&&c.has('ballPlate')},
  {name:'No earnings for a walkover',steps:play('ladder rank fold'),check:c=>c.count('coin')===12&&!c.f.played&&!c.f.match}
]
