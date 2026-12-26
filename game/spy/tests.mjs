import {deskScene} from './network.mjs'
const turn=s=>s.split(' ').map(w=>w[0]==='@'?'go:'+w.slice(1):'spy:'+w)
const start=turn('@green @market @quay @free @spire @spyWash bell')
const press=[start,turn('@spyDesk @spyPress foldL2 model')]
const ferries=turn('foldL1 under foldL2 under foldL1 foldR1')
const ship=[press,ferries,turn('model foldL1 foldL2 under foldL1 under foldR1 model'),ferries]
const mountain=[ship,turn('voyage loadShip0 loadShip1 sail1 loadShip2 sail2 cellar5 sail4'),
 turn('voyage loadShip1 sail3 loadShip2 roof6 sail5 loadShip3 cellar2 sail1'),
 turn('voyage loadShip0 sail5 sail4 loadShip3 hold4 roof5 cellar2 loadShip1 sail1 loadShip2 roof2')]
const leak=[turn('@spire memory0 copy0 @spyWash @spyNarrow dory trace0 trace2'),c=>'spy:suspect'+c.f.plot.mole,'spy:amnesty']
const dance=turn('ball fourth step0 study hear leave ball step2 study hear leave ball step0 step1 study hear leave ball key')
const wire=turn('launch lane1 lane0 lane1 lane0 lane1')
const accord=turn('pay0 pay1 pay2')
const round=turn('map commit wait')
const duty=[start,turn('@spyDesk post4 pick1 dotake'),round,turn('post1 pick1 dotake'),round,turn('@spyWash run office office0 sell1 sell1 sell1 rank')]
const charter=[duty,turn('home staff agent2 letter @spyDesk post4 pick2 dofor0 pick0 doguard'),round,turn('post3 pick2 dofor0 pick0 doguard'),round,turn('@spyWash home office office0 mandate')]
const oll=[start,turn('@spyKitchen stove guest0 travel stew @spyWash @spire @free talk @quay papers promise @market @green talk')]
const back=turn('@free @spire @spyWash @spyKitchen')
const shop=turn('@green @market')
const twoFees=[oll,turn('@market @quay'),back,turn('guest1 travel stew @spyWash @spire @ink quiet @still quiet refuse @court @free @quay @coast papers @quay'),
 back,turn('guest2 sellGuest guest3 sellGuest')]
const wagePage=[shop,'buy:rope',turn('@heistDen @heistRow'),'heist:bench0','heist:sign','heist:hear',
 turn('@heistDen @market @quay'),'heist:fast0',turn('@market @heistDen @heistRow'),'heist:stand','go:heistYard',
 'shift claim1 read strike claim0 payout claim2 payout claim3 payout close'.split(' ').map(k=>'heist:'+k)]
const eli=[mountain,turn('landkeep @spyDesk @spyWash staff agent1 hard @spyDesk @spyPress inquest cellar5 loadShip1 roof4 loadShip0')]
export const tests=[
 {name:'Two tails, one hunter',steps:[start,turn('@spyDesk post0 pick1 dotail pick0 dotail'),c=>{
   if(!deskScene(c).includes('Gannet seen · no patrol to follow'))throw Error('Promised one hunter to two tails')
   return 'spy:map'
 },turn('commit wait')],check:c=>c.f.sides[0].files===1&&c.f.success===1&&c.f.people[1].stress===2},
 {name:'Five letters in a four-letter box',steps:[start,turn('staff agent2 letter agent3 letter @spyDesk post3 pick3 dotake pick2 dotake pick1 dotake pick0 dotake'),c=>{
   if(!deskScene(c).includes('Ibis clear · box full'))throw Error('Did not reserve the first four letters')
   return 'spy:map'
 },turn('commit wait @spyWash @spire @free collect3')],check:c=>c.f.sides[0].files===4&&c.f.success===3},
 {name:'The billiard room',steps:[eli,turn('roof5 cellar2 roof1')],check:c=>c.done('spy:eli')&&c.f.crease.widow==='home'&&c.f.people[1].owed===-1},
 {name:'Folding all the rooms at once',steps:[eli,turn('cellar3')],check:c=>c.f.crease.widow==='line'&&c.f.sides[2].rep===2},
 {name:'A pension in blue chalk',steps:[eli,turn('roof5 sail6')],check:c=>c.has('spyChalk')},
 {name:'The first mailbags',steps:[mountain,turn('landkeep sailAgain1 loadShip0 sail3 sail2 sail3 loadShip2 sail2 cellar5 loadShip3 cellar2 sail1'),
   turn('mail0 loadShip0 sail1 loadShip1 sail6 roof3 cellar4 sail3 roof6 loadShip2 roof3 sail4'),
   turn('mail1 loadShip0 loadShip1 sail6 roof3 roof6 loadShip2 sail5 sail4'),
   turn('mail2 loadShip0 sail6 loadShip1 roof3 sail2 cellar5 loadShip2 sail4 sail3')],
   check:c=>c.done('spy:officer')&&c.f.sides[1].files===3&&c.f.alert===3&&c.f.crease.ports.length===3&&c.f.crease.ports[1].length===4},
 {name:'A mountain under silk',steps:[mountain,turn('landpark @spyDesk @spyWash mountain')],check:c=>c.at==='court'&&c.has('spyPip')&&c.has('spySilk')},
 {name:'A service lift in the wrong neighbourhood',steps:[press,turn('under foldL1 foldL2 under foldL1 foldR1 bind divert1')],check:c=>c.f.alert===1&&c.f.rivals[0].to===4},
 {name:'Railings at the Cradle',steps:[press,turn('foldL2 bind @spyDesk @spyWash @spire roof')],check:c=>c.at==='free'},
 {name:'Telegraph from another cellar',steps:[press,ferries,turn('bind @spyDesk post4 pick0 doguard map post1 pick1 dotake map commit wait')],check:c=>c.f.people[1].stress===1&&c.f.board[1].pouch.length===2},
 {name:'The name on the wage page',steps:[wagePage,turn('@heistRow @heistDen @market @quay @free @spire @spyWash bell @spyKitchen stove guest1 sellGuest @spyWash @spire @free @quay @coast tally')],
   check:c=>c.f.route.sold[1]==='tally'&&!c.has('heistPage')&&c.f.sides[1].rep===0&&c.done('spy:taken1')},
 {name:'Open the cells after the vans come in',steps:[start,turn('@spire @free copy3 copy3 @spire @spyWash staff agent1 hard @spyDesk post3 pick1 dotake map post0 pick0 dorescue'),round],
   check:c=>c.done('spy:cells')&&c.f.people[1].held===-1&&c.f.success===1&&c.f.report.some(line=>line.includes('Arrested by White'))},
 {name:'Empty cells and empty streets',steps:[start,turn('@spyDesk post4 pick0 dorescue pick1 dotail'),round],
   check:c=>!c.f.success&&!c.f.board[4].work&&c.f.people[0].stress===1&&c.f.people[1].stress===1},
 {name:'Oll gets a pair of shoes',steps:oll,check:c=>c.done('spy:arrived0')&&c.done('spy:list')},
 {name:'a kitchen with a future',steps:[twoFees,turn('repay2 repay3 welcome'),'wear:spyStove'],
   check:c=>c.done('spy:welcome')&&c.done('spy:reward')&&c.wears('spyStove')&&c.count('coin')===22},
 {name:'The little flat key',steps:[twoFees,turn('handOver @spyWash @spyDesk post1 pick1 dotake'),round],
   check:c=>c.done('spy:independent')&&c.done('spy:welcome')&&!c.has('spyStove')&&c.f.people[1].stress===2&&c.f.route.past.length===3},
 {name:'A name against a weight',steps:[twoFees,turn('repay2 @spyWash @spire copy0 @free @vine unseal3 @free @spire @spyWash @spyKitchen welcome')],
   check:c=>c.f.route.sold[3]==='file'&&c.f.sides[0].files===0&&c.f.sides[0].rep===-2&&c.has('spyStove')&&c.done('spy:taken3')},
 {name:'preparing the map',steps:[shop,'buy:wood',turn('@quay @free @spire @spyWash bell @spyDesk post0 prepescort pick1 dotail'),round],check:c=>c.done('spy:tail')&&c.f.people[1].stress===1&&c.f.support===null},
 {name:'the names travel first',steps:[oll,turn('@market @quay @free @court @barHall'),'bar:join','go:barPay','bar:petition','bar:rule2','bar:rule3'],check:c=>c.state.flags.bar.civil.claim[2]===2},
 {name:'the child and the crossing',steps:[start,leak,dance,wire,accord,'spy:share'],check:c=>c.done('spy:choir')&&c.has('spyBlue')},
 {name:'pay and promotion',steps:duty,check:c=>c.done('spy:rank0')},
 {name:'all three lives',steps:[start,turn('@spyRoom pass reply1 wear1 pass reply2 wear2 pass reply0 salary')],check:c=>c.done('spy:many')&&c.has('iron',2)},
 {name:'paid twice',steps:[start,turn('staff agent0 hard turn bail supper')],check:c=>c.done('spy:double')&&c.f.people[0].held<0},
 {name:'prepare a public treaty',steps:charter,check:c=>c.done('spy:law0')},
 {name:'a street number for Ben',steps:[charter,turn('home @spyNarrow dory trace1'),c=>'spy:suspect'+c.f.plot.mole,'spy:amnesty',dance,wire,turn('push0 pay1 pay2 public')],
   check:c=>c.done('spy:people')&&c.done('spy:accord')&&c.has('spyBlue')&&c.f.alert===0},
 {name:'a careful escort',steps:[start,turn('@spyDesk post2 pick0 doguard pick1 dotail'),round],check:c=>c.done('spy:tail')&&c.f.rivals[2].benched},
 {name:'last guest',steps:[start,leak,dance,wire,turn('walk0 walk1 walk2 trade @spyWash @spire @brass memory2 @spire @free memory3 @court memory5 @still @ink memory1 @veil memory4 @ink @spire @spyWash @spyNarrow knock sing')],check:c=>c.done('spy:fourth')&&c.has('spyCherry')&&c.f.lost===0}
]
