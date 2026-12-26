import {lastText} from './remains.mjs'
const past=['path:past','path:pastfield']
const play=ids=>ids.split(' ').map(k=>'hunger:'+k)
const winter=[
  'count scrape rob','coat scrape rafters','horse rafters rob','inside scrape rafters',
  'dogs scrape rob','same scrape rob','hare scrape rafters',
].map(week=>play('then '+week+' night'))
const start=[past,play('start trace'),'go:green',play('open trace'),winter]
const watch=[past,play('start trace'),'go:green',play('open trace'),'march:ask','march:start','go:woods']
const approach=['march:pack','march:viewrange0','march:viewhunt0','march:trail','march:run']
export const tests=[
  {name:'Nothing left to dress',steps:[watch,approach,'march:take'],check:c=>c.f.run&&!c.f.instinct.includes('root')&&!c.has('marchHaunch')},
  {name:'A dressed reed duck',steps:[watch,'go:fen',approach,'march:take'],check:c=>!c.f.run&&c.f.instinct.includes('root')&&c.has('marchHaunch')},
  {name:'The run under the hedge',steps:[watch,approach,'march:record','go:green','hunger:open',winter.slice(0,6),
    play('then run scrape night'),'go:market','go:quay','go:coast',play('open camp crawl emptyCart right lamp duck book right take')],
    check:c=>c.f.house.vow==='run'&&c.done('hunger:free')&&c.done('hunger:take')&&c.done('hunger:four')},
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

const post=[start,'go:woods',play('rill ora')]
const window=play('start then count scrape rafters outside night then coat scrape beg outside night then drag beg outside night')
tests.push(
  {name:'Three taps',steps:[past,window,winter.slice(3),'go:green','go:woods',play('rill ora shutter dispatchstone pull4 cord pull3')],
    check:c=>c.done('hunger:cord')&&c.f.cable.trip.called&&c.f.cable.trip.speed===3&&c.f.cable.trip.parcels===1&&c.done('hunger:four')},
  {name:'The third name',steps:[past,window,winter[3],play('then names night'),winter.slice(5),'go:green','go:woods',play('rill ora shutter')],
    check:c=>c.f.cable.metMin&&!c.f.cable.cord},
  {name:'Will’s empty bowl',steps:[past,play('start trace'),'go:green',play('open trace then mule rob empty bowl0 night then coat empty bowl0 bowl0 night then horse night then inside night then names night then same night then smuggle night'),
    'go:market','go:quay',play('open camp left lamp wake book master'),'go:market','go:green','hunger:open'],
    check:c=>c.done('hunger:master')&&lastText(c).includes('6 dry meals')},
)
const line=(id,strokes)=>['hunger:dispatch'+id,...[...strokes].map(s=>'hunger:pull'+s)]
const stone=line('stone','424313')
const kiln=line('kiln','15343430')
tests.push(
  {name:'Carrier on the water',steps:[post,stone,'hunger:bakeRye',line('night','3514343'),'hunger:rillOut'],
    check:c=>c.at==='woods'&&c.f.cable.safety===1&&c.has('hungerPulley')&&c.has('hungerRye',2)&&c.f.house.week===7},
  {name:'The kiln roll',steps:[post,stone,kiln,'hunger:rollpublic',line('cattle','3254321'),line('bones','52334242'),line('toll','4154'),'hunger:feeproof',
    play('pull4 pull4 pull3 pull3 pull1'),{id:'hunger:firstHouse',answer:'Kelp’s kiln'}],
    check:c=>c.f.cable.clean===5&&c.done('hunger:line')&&c.f.cable.levy==='proof'&&c.f.cable.name==='Kelp’s kiln'&&c.has('hungerBells')},
  {name:'Loaves for the line',steps:[post,stone,kiln,'hunger:rollprivate',line('furrow','42243033'),line('bread','3332253')],
    check:c=>c.f.cable.house==='furrow'&&c.f.cable.flour===14},
  {name:'Two snapped slats',steps:[post,line('stone','15'),line('stone','4'),'hunger:spilldown','hunger:rillOut','hunger:rill','hunger:recall',stone],
    check:c=>c.f.cable.slips===1&&c.f.cable.turns===1}
)

const fires=play('hearths order1 ember3 ember6 ember4 hearths order1 ember2 ember6 ember1 ember3 hearths ember0 ember0 order2 ember7 ember5 ember2')
tests.push({name:'Hot bricks',steps:[post,stone,line('night','3514343'),line('furrow','42243033'),line('toll','4154'),'hunger:feeproof',
  play('pull4 pull4 pull3 pull3 pull1 firstHouse'),fires],check:c=>c.done('hunger:fires')&&c.has('hungerTongs')&&!c.f.cable.fire})
