import {jobScene,jobJournal} from './caper.mjs'
const tap='go:innTap'
const role=(past,skill,job)=>['path:past','path:past'+past,'path:train'+skill,'path:take'+job]
const dice=[tap,'inn:bones']
const start=i=>[dice,'inn:game'+i,'inn:bet1']
const draft=c=>'inn:die'+c.f.game.pool[0]
const harvest=[start(0),'inn:pick2','inn:pick4','inn:pick6','inn:pick5']
export const tests=[
  {name:'Stop at seventeen before the bad throw',seed:4,steps:[harvest,'inn:bank'],check:c=>c.f.wins[0]===1&&c.count('coin')===13},
  {name:'Risk seventeen on the fifth basket',seed:4,steps:[harvest,'inn:shake'],check:c=>!c.f.game&&c.count('coin')===11},
  {name:'The crooked bell breaks a tie',seed:9,steps:[start(1),'inn:die1','inn:put0','inn:die5','inn:put1','inn:die5','inn:put2'],check:c=>c.f.wins[1]===1&&c.f.net===1&&c.count('coin')===13},
  {name:'Rehearse the opening and put the die back',seed:9,steps:[dice,'inn:game1','inn:bet0','inn:die1','inn:return','inn:die1','inn:put0'],check:c=>c.f.game.other.join()==='0,6,5'&&c.f.game.pool.length===3&&c.f.net===0},
  {name:'Towers through a long absence',steps:[start(1),draft,'inn:put0','inn:back','go:inn','rest',tap,'inn:bones',draft,'inn:put1',draft,'inn:put2'],check:c=>!c.f.game&&c.f.net===c.count('coin')-12},
  {name:'Apple or bust',steps:[start(0),c=>'inn:pick'+c.f.game.pool[0],c=>c.f.game?'inn:bank':'inn:back'],check:c=>!c.f.game&&c.f.net===-1},
  {name:'Toll on both sides',steps:[start(3),'inn:split0','inn:split0'],check:c=>!c.f.game&&c.count('coin')===12+c.f.net},
  {name:'A cup under each hand',steps:[start(2),'inn:turn','inn:lie',c=>c.f.game?'inn:fight':'inn:back'],check:c=>!c.f.game&&!!c.f.played.length}
]
const acts=s=>s.split(' ').map(x=>'inn:'+x)
const coach=s=>s.split(' ').map(k=>'inn:bus'+k)
const riders=[tap,'inn:coach',coach('seatnet seatoat seatlin')]
const startTrip=k=>coach('road'+k+' pourmilk pace2 pourapple pace2 pourmalt pace2')
const firstTrip=[riders,startTrip(0),coach('pace2 pace2 pace2')]
const herd=[firstTrip,startTrip(1),coach('choice0 pace2 pace2 pace2 pace1 pace2 pace2')]
const race=(id,tail)=>coach('race'+id+' pourmilk pace2 pourapple pace2 pourmalt pace2 '+tail)
tests.push(
  {name:'All five pub signs, including the Last House',steps:[firstTrip,coach('race'),
    race(0,'pace2 pace2 pace2 pace3'),race(1,'pace2 pace2 pace2 pull pace2 pace3'),
    race(2,'pace2 pace2 pace2 pace3 pace3 pace2'),race(3,'pace2 pace2 pull pace3 pace3 pace2 pace1 pace2'),
    race(4,'pace2 pace2 pace3 pace3 pace3 pull pace3 pace2')],check:c=>c.has('innReins')&&c.f.signs.length===5},
  {name:'Let the fox go and use the hat on another road',steps:[firstTrip,coach('race race0 pourmilk pace2 free race road0 pourmilk lend0 pace2')],check:c=>c.f.bus.served.includes('oat')&&c.f.freed.includes(0)&&!c.f.signs.length},
  {name:'Watch both mugs from the coach',steps:[firstTrip],check:c=>c.f.fans.join()==='net,oat,lin'&&c.f.trips===1&&c.done('inn:coach')},
  {name:'The coach waits while the team is away',steps:[riders,startTrip(0),'inn:back','go:inn','rest',tap,'inn:coach',coach('pace2 pace2 pace2')],check:c=>c.f.trips===1},
  {name:'The winter herd takes the fore seat',steps:[herd,coach('road1')],check:c=>c.f.bus.guard===1&&c.f.forks[1]===1},
  {name:'Set a table in every house',steps:[herd,startTrip(2),coach('pace1 choice1 pace2 pace2 pace2 pace2 pace2 pace2'),startTrip(5),coach('pace2 pace2 pace2 choice1 pace2 pace2 pace2 pace3 pace3')],check:c=>c.done('inn:wheels')&&c.has('innSign')&&c.f.forks[5]===2},
  {name:'Leave the old sign and turn back before sundown',steps:[firstTrip,startTrip(1),coach('choice1 quit')],check:c=>!c.f.forks[1]&&c.f.trips===1}
)
const bench=[tap,'inn:bench']
tests.push(
  {name:'Both stoves',seed:2,steps:[tap,acts('shift start pourmilk pourmalt stir servelin serveros pourapple servejaw pourmalt stir servereed')],check:c=>c.done('inn:shift')&&c.count('coin')===19},
  {name:'Serve the older stout first',seed:6,steps:[tap,acts('shift start pourmilk pourmalt drain0 pourmalt stir stir stir servenet servereed')],check:c=>c.f.shift.score===2},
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
tests.push(
  {name:'The cutters build a ship, the harvest lifts the moon, the cooper lights the city',
   steps:[jars,acts('cloak promise0 pair3 single pair2'),walk('inn green'),'spin','spin','spin',
    'go:woods','inn:keep',walk('fen under'),acts('keep carrier0'),walk('green inn innTap'),
    acts('conceal promise1 pair5'),walk('inn green market pass ruin'),'inn:keep',walk('pass high'),
    acts('keep carrier1'),walk('pass market'),'buy:ink',walk('green inn innTap'),
    acts('conceal promise3 pair4'),walk('inn green vine'),'inn:keep','go:free','inn:keep',
    'rest',acts('carrier3 carrier4')],
   check:c=>c.done('inn:cover')&&c.at==='free'&&c.f.carriers.flat().join()==='0,2,1,5,3,4'&&!c.f.risk},
  {name:'The Excise must give back the second jar and the cooper’s oil',
   steps:[truth,acts('raid deck1 deck2 lootmanifest deck5 deck8 deck7 deck6 lootjars deck0 land public promise3 pair4'),
    walk('inn green market'),'buy:ink',walk('green vine'),'inn:keep',walk('free court'),'inn:release',
    'go:free',acts('keep carrier3')],
   check:c=>c.at==='vine'&&c.f.carriers[0].join()==='3,4'&&c.f.risk===2&&c.f.sponsor===-1}
)
tests.push({name:'No fruit before planting',seed:2,steps:[tests.find(t=>t.name==='Both stoves').steps,walk('inn green market'),'buy:rope','buy:herb',walk('green inn innTap'),acts('taste plant')],check:c=>c.f.rounds===1&&c.f.plucked===1&&!c.has('innCordial')})
const run=(n,way,there=[],home=way.split(' ').slice(0,-1).reverse().join(' '))=>['inn:promise'+n,walk('inn green '+way),there,'inn:keep',home?walk(home):[],walk('green inn innTap')]
const seized=[jars,'inn:cloak',walk('inn green'),'spin',walk('inn innTap'),run(0,'woods',['wood']),run(1,'market pass ruin'),
  'inn:promise2',walk('inn green woods fen under'),c=>{
    if(!jobJournal(c).includes('boat seized'))throw Error('Missing seizure warning on the third delivery')
    return 'inn:keep'
  },walk('still court')]
const tide=i=>[walk('green market'),'buy:ink','buy:ink',walk('green inn innTap'),acts('bench sitreed hello gift date rise back'),walk('inn green market quay coast'),
  'inn:tryreed0','inn:choosereed'+i,walk('quay free'),'inn:meetreed',walk('quay market green inn')]
const dance=i=>[walk('green market'),'buy:wood','buy:herb',walk('green inn innTap'),acts('bench sitwar invite hello gift date rise back'),walk('inn green market pass mine under still'),
  'inn:trywar0','inn:choosewar'+i,walk('under mine pass market green'),'inn:meetwar']
tests.push(
  {name:'The false chart',steps:[tide(0),jars,acts('cloak conceal')],check:c=>!c.f.risk&&!!c.f.chartDay&&!c.has('cloth')},
  {name:'The public works seal',steps:[tide(1),seized,'inn:release'],check:c=>!c.f.risk&&c.count('coin')===18-2*c.item('ink').value},
  {name:'An old whistle',steps:[dance(0),Array(6).fill('rest'),walk('inn innTap'),acts('bench sitwar invite')],check:c=>c.f.invite.war===c.hour+48&&c.count('coin')===7},
  {name:'A door on the green',steps:[dance(1),'inn:garden'],check:c=>c.at==='still'},
  {name:'The signal buoy',steps:[walk('green market'),'buy:ore','buy:rope',walk('green inn innTap'),acts('bench sitlin hello gift date rise back'),walk('inn green market pass ruin'),acts('trylin1 chooselin0'),walk('pass market quay'),'inn:meetlin'],check:c=>c.f.scout.quay&&!c.f.scout.still}
)
tests.push(
  {name:'Work for the Excise even with money in hand',steps:[seized,'inn:workfine'],check:c=>!c.f.risk&&c.count('coin')===18&&c.f.delivered.length===3},
  {name:'Buy back the boat',steps:[seized,'inn:release'],check:c=>!c.f.risk&&c.count('coin')===15&&c.f.delivered.length===3}
)
tests.push({
  name:'The six households and the snug',
  steps:[truth,acts('raid deck6 lootjars deck7 deck8 lootproof deck7 deck6 deck0 land copies'),
    'go:inn','go:green','spin','spin','spin','go:inn',tap,
    run(0,'woods',['wood']),run(1,'market pass ruin'),run(2,'woods fen under'),'inn:conceal',
    walk('inn green market'),'buy:ink','buy:oil','buy:rope',walk('green inn innTap'),
    run(3,'vine'),run(4,'market quay free'),'inn:conceal',run(5,'market pass high'),
    'inn:brother',walk('inn green market pass ruin'),'inn:look',walk('pass market green inn innTap'),'inn:safe'
  ],check:c=>c.done('inn:cover')&&c.has('innSmall')&&c.trait('sail')===1&&jobScene(c).includes('his sister')
})
tests.push(
  {name:'A stranger’s coat',steps:[role('cell','guile','salt'),tap,'inn:old',{id:'inn:denypast',answer:'East'},'go:inn','go:green','go:market',acts('again corner'),{id:'inn:send',answer:'I could hear your heart.'},'inn:profession','go:green','go:inn',tap,'inn:own',Array(5).fill('rest'),acts('unseal shutter')],check:c=>c.f.word==='quiet'&&c.f.publicName==='East'&&c.has('innPacket')&&c.done('inn:returncell')},
  {name:'The south tower',steps:[role('siege','blade','ward'),tap,acts('old openpast'),'go:inn','go:green',acts('again settle0'),'go:inn',tap,'rest','rest',acts('unseal refuse')],check:c=>c.f.trust.oat===2&&c.done('inn:spare')},
  {name:'A third cup',steps:[role('mill','craft','join'),tap,acts('shift start line pourapple pourmilk pourmalt')],check:c=>c.f.shift.cups[2].age===1},
  {name:'Reading bones',steps:[role('chart','lore','oracle'),start(0),'inn:foretell',c=>'inn:pick'+c.f.game.pool[0]],check:c=>!c.f.game||c.f.game.read}
)
tests.push({name:'Two lives at one table',steps:[role('siege','blade','edge'),tests.find(t=>t.name==='A wedding and a letter').steps,acts('back old quietpast'),'go:inn','go:green',acts('again profession'),'go:inn',tap,acts('back heart notice listen confide room'),Array(6).fill('rest'),acts('welcome near remember')],check:c=>c.f.practice==='near'&&c.done('inn:lifenear')&&c.f.accused==='lin'})
