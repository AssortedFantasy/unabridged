const past=['path:past','path:pastfield']
const play=ids=>ids.split(' ').map(k=>'hunger:'+k)
const winter=[
  'count scrape rob','coat scrape rafters','horse rafters rob','inside scrape rafters',
  'dogs scrape rob','same scrape rob','hare scrape rafters',
].map(week=>play('then '+week+' night'))
const start=[past,play('start trace'),'go:green',play('open trace'),winter]
export const tests=[
  {name:'The burning kitchen',steps:[start,'go:market','go:quay',play('open camp right fat black')],
    check:c=>c.done('hunger:black')&&c.f.house.week===7},
  {name:'Out of the wagon',steps:[start,'go:market','buy:rope','go:quay',play('open camp left lamp wake bind right drag river')],
    check:c=>c.done('hunger:river')&&c.has('hungerRing')},
  ...[['field','crust'],['ford','tide'],['bear','bed']].map(([job,echo])=>({
    name:'At Beck’s oven · '+job,
    steps:[past,'path:trainwild','path:take'+job,'hunger:start','go:green','bake'],
    check:c=>c.f.instinct.includes(echo),
  })),
  {name:'Sleep under ash',steps:[past,'path:trainwild','path:takebear',play('start then boards bank night')],
    check:c=>c.f.house.life[0]===4&&c.f.house.week===1},
  {name:'Net the overflow',steps:[past,'path:trainwild','path:takeford',play('start then count net night')],
    check:c=>c.f.boat&&c.f.house.dry===5},
]
