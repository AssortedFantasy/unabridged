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
const acts=s=>s.split(' ').map(x=>'inn:'+x)
const bench=[tap,'inn:bench']
tests.push(
  {name:'Both stoves',seed:2,steps:[tap,acts('shift start pourmilk pourmalt stir servelin serveros pourapple servejaw pourmalt stir servereed')],check:c=>c.done('inn:shift')&&c.count('coin')===19},
  {name:'A wedding and a letter',steps:['go:green','spin','spin','go:market','buy:ore','buy:rope','go:green','go:inn',bench,acts('sitlin hello gift date rise back bones game1 facelin bet0 fold back'),'go:inn','go:green','go:market','go:pass','go:ruin',acts('trylin1 chooselin1'),'go:pass','go:market','go:quay',acts('meetlin'),'go:market','go:green','go:inn',tap,acts('bench sitlin love home back house letter'),'go:inn','go:green','rest','rest','rest',acts('pull read')],check:c=>c.done('inn:wedding')&&c.has('innLatch')&&c.f.letters===1},
  {name:'Camp visitor after supper',steps:[tap,acts('toast guestBook spoons back bench sitnet hello secret rise back'),'go:inn','go:green','rest'],check:c=>c.f.visits===1&&c.has('herb')},
  {name:'Siblings of Tern',steps:['go:green','go:market','buy:oil','buy:ink','go:green','go:inn',bench,acts('sitros hello gift secret rise sitreed hello gift secret rise twins')],check:c=>c.done('inn:twins')&&c.has('gem')}
)
const solve=c=>'inn:say'+[0,1,2,3].find(i=>c.f.gossip.claims.filter(a=>a.includes(i)).length===2)
const truth=[tap,acts('gossip rumour1'),solve,acts('whisper'),c=>'inn:word'+c.f.whisper.last,acts('behind knock'),'go:inn','go:green','go:market','go:quay',acts('scoutquay'),'go:free',acts('scoutfree'),'go:quay','go:market','go:green','go:inn',tap]
const jars=[truth,acts('raid deck6 lootjars deck3 lootkit deck0 land')]
tests.push(
  {name:'Two tongues and a fox',steps:[jars,acts('cub cloak promise0'),'go:inn','go:green','spin','go:woods',acts('hunt keep')],check:c=>c.has('innCub')&&c.f.delivered[0]===0&&c.f.risk===2},
  {name:'The private table and a second mould',steps:[truth,acts('raid deck6 lootjars deck7 deck8 lootproof deck7 deck6 deck0 land copies')],check:c=>c.done('inn:copies')},
  {name:'Rumour on a wager',steps:[tap,acts('gossip rumour1'),solve,acts('rumour1 count'),solve],check:c=>c.count('coin')===14&&c.f.right===2}
)
const walk=s=>s.split(' ').map(x=>'go:'+x)
const run=(n,way,there=[],home=way.split(' ').slice(0,-1).reverse().join(' '))=>['inn:promise'+n,walk('inn green '+way),there,'inn:keep',home?walk(home):[],walk('green inn innTap')]
tests.push({
  name:'The six households and the snug',
  steps:[truth,acts('raid deck6 lootjars deck7 deck8 lootproof deck7 deck6 deck0 land copies'),
    'go:inn','go:green','spin','spin','spin','go:inn',tap,
    run(0,'woods',['wood']),run(1,'market pass ruin'),run(2,'woods fen under'),'inn:conceal',
    walk('inn green market'),'buy:ink','buy:oil','buy:rope',walk('green inn innTap'),
    run(3,'vine'),run(4,'market quay free'),'inn:conceal',run(5,'market pass high'),
    'inn:brother',walk('inn green market pass ruin'),'inn:look',walk('pass market green inn innTap'),'inn:safe'
  ],check:c=>c.done('inn:cover')&&c.has('innSmall')&&c.trait('sail')===1
})
