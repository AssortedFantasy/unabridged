import {lastText} from './remains.mjs'
const past=['path:past','path:pastfield']
const play=ids=>ids.split(' ').map(k=>'hunger:'+k)
const winter=[
  'count scrape rob','coat scrape rafters','horse rafters rob','inside scrape rafters',
  'dogs scrape rob','same scrape rob','hare scrape rafters',
].map(week=>play('then '+week+' night'))
const start=[past,play('start trace'),'go:green',play('open trace'),winter]
export const tests=[
  {name:'One pan of soup at each stop',steps:[start,'go:market','go:quay',play('open camp left book camp right taste out camp right')],
    check:c=>c.hp===20&&c.f.fails===1&&c.f.raid.soup&&c.f.raid.left===8},
  {name:'An empty cart stays empty',steps:[start,'go:market','go:quay',play('open camp right right emptyCart out camp right right')],
    check:c=>c.done('hunger:free')&&c.f.raid.freed},
  {name:'One measure under the floor',steps:[past,play('start then boards scrape rafters night then salt scrape rafters night then horse night')],
    check:c=>c.f.house.dry===1&&!c.f.house.search},
  {name:'The fire banked in the coldest week',steps:[past,'path:trainwild','path:takebear',
    play('start then count scrape rafters night then deaf scrape rafters night then harness scrape rafters night then inside scrape rafters night then dogs bank fire night')],
    check:c=>c.f.house.life.every(n=>n===4)},
  {name:'Will remembers being pushed onto the door',steps:[past,play('start trace'),'go:green',play('open trace'),winter.slice(0,4),play('then dogs scrape turnip night'),
    play('then door3 scrape rafters night'),winter[6],'go:market','go:quay',play('open camp right fat black'),'go:coast','hunger:open'],
    check:c=>c.f.house.where[3]==='across'&&lastText(c).includes('pushed me')},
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
