import {vacancy} from './sim.mjs'
import {account} from './book.mjs'
export const local=s=>s.split(' ').map(x=>'village:'+x)
const start=['go:green','go:villageEnd','village:start']
const skip=local('pass56 pass56')
const walk=s=>s.split(' ').map(x=>'village:port'+x)
const clerks=walk('work Stand roof Stand friend Stand Place Road')
export const tests=[
  {name:'Ada’s tools skip a generation',steps:['go:green','go:woods','wood','go:green','go:villageEnd',
    local('start register see1 gift offerwood lane time pass14 pass14 lane book dead grave1 parcel3malt lane time pass7 lane register see3')],
    check:c=>c.done('village:parcel')&&c.f.graves.find(g=>g.id===1).taken&&c.f.people[3].trade==='scribe'&&
      c.f.people[3].keptTrade.origin==='Ada Soot'&&c.f.people[3].keptTrade.last===21&&c.f.jobs.malt>=1},
  {name:'A Sunday shift',steps:[start,'village:mile',walk('Writer Bag Copy Send'),clerks,
    local('lane coach driveWriter board0 roll1 roll0 payRoad caseStart casePost4 caseOffice'),
    local('driveFree roll1 caseRoad roll2 caseRoad roll3 caseRoad roll4 caseRoad portCancel driveFree roll5 roll6 caseRoad portCancel'),
    local('caseRead casePrivate caseLook0 caseLook1 caseLook2 caseLook3 caseLook4 caseLook5 caseDesk caseLine'),
    local('caseEvent0 caseEvent1 caseEvent2 caseEvent3 caseEvent4 caseEvent5 caseTest casesleep caseInscription caseOffice lane time pass7')],
    check:c=>c.done('village:sleepSunday')&&c.has('villageSeventh')},
  {name:'The last honeymoon',steps:[start,'village:mile',walk('Writer Bag Copy Send'),clerks,
    local('lane coach driveWriter board0 board7 roll1 board1 roll0 payRoad fitlamp driveWriter roll1 board0 roll3 roll6 roll5 roll0 payRoad ticket6 coachHome')],
    check:c=>c.at==='villageEnd'&&c.done('village:coach')&&c.done('village:roundWriter')&&!c.f.coach.rides},
  {name:'A room for Mica',steps:[start,'village:mile',walk('Water work Visit13 roof Visit5 friend Visit9 Bag Pour01 Pour12 Pour20 Pour12 Pour01 Pour12 Pour20 Fair Place Bed1')],
    check:c=>c.f.people[c.f.mile.done.Water.id].h===1&&c.done('village:mileWater')},
  {name:'The long cart',steps:[start,'village:mile',walk('Cook Bag Swap002 Swap012 Swap102 Swap112 Serve'),clerks,
    walk('Steps Bag Step0 Step2 Step1 Step3 Step2 Step4 Step3 Leave'),clerks,
    walk('Writer Bag Copy Send'),clerks,walk('Shroud Bag Hem2 FitMe Funeral'),clerks,local('lane time pass7')],
    check:c=>c.f.jobs.watch>=1&&c.has('villagePass')&&c.done('village:mileCook')},
  {name:'The first fortnight',steps:[start,local('time pass14 pass14 lane book dead grave1 wake')],check:c=>c.done('village:birth')&&c.done('village:ada')&&c.done('village:burial')&&c.f.day===15},
  {name:'The carrier cannot take the baby’s bed',steps:[start,local('coop recruit hiredriver bed4 lane time pass7 lane coop recruit hiredriver')],
    check:c=>c.f.day===8&&c.f.people[13].due===10&&vacancy(c.f,4)===0&&c.f.fund>=5},
  {name:'Wedding before the bells',steps:[start,local('register see8 talk pair tie10 match bells')],check:c=>c.done('village:hurd')&&c.f.people[8].mate===10},
  {name:'Harry and Bird move in together',steps:['go:green','bake','spin','go:villageEnd',
    local('start home rent lane register see10 gift offerbread lane home love ask10 outing0 lane time pass1 lane home outing2 lane time pass1 lane home outing3 marry family11')],
    check:c=>c.done('village:parent')&&c.f.people[11].parents.includes(0)&&c.f.family.includes(11)&&!vacancy(c.f,6)},
  {name:'A new trade',steps:['go:green','go:market','buy:salt','buy:salt','go:green','go:villageEnd',local('start street yard2 see9 talk trade teachhawk lane time pass1 lane register see9 trade teachhawk')],check:c=>c.f.people[9].trade==='hawk'&&c.done('village:career')},
  {name:'Years in the book',steps:[start,'village:time',skip,skip,skip,skip],check:c=>c.f.day===225&&c.f.lost>=1&&c.f.born>=1&&Number.isFinite(c.f.fund)}
]
tests.push(
  {name:'A public workshop and two makers',steps:[start,local('time pass14 pass14 lane office projects planshop propose canvass bench0 canvass bench1 canvass bench2 vote stock stock build lane time pass14 pass14 lane coop drawmud')],check:c=>c.done('village:shop')&&c.has('fish')},
  {name:'A carrier takes lodgings',steps:[start,local('coop recruit hiredriver bed0')],check:c=>c.f.people[17].trade==='driver'&&c.f.fund===3}
)
const beginHouse=['go:green','bake','spin','go:market','buy:salt','buy:herb','go:green','go:villageEnd',local('start home rent lane register see9 gift offersalt lane home love ask9')]
const outing=local('outing4 lane time pass1 lane home outing0 lane time pass1 lane home outing1 marry')
tests.push(
  {name:'First baby at Long Cottage',steps:[beginHouse,outing,'village:care','go:green','spin','go:villageEnd',local('expect lane time pass14 pass14 pass7 lane home'),c=>'village:family'+c.f.family[0],local('parent0')],check:c=>c.f.spouse===9&&c.f.keeps.length===1&&c.done('village:parent')&&c.f.people[c.f.family[0]].parents.includes(9)},
  {name:'A youth leaves the parish list',steps:[start,local('home rent care foster16 family17 parent0 rooms lane time'),skip,skip,local('lane home family17 parent1')],check:c=>c.done('village:grown')&&c.f.people[17].raised},
  {name:'A dinner on the road',steps:['go:green','go:market','buy:salt','go:green','go:villageEnd',local('start home rent kitchen putbread finishPotsalt wrap')],check:c=>c.has('villageLunch',2)}
)
tests.push(
  {name:'Ada’s last afternoon',steps:[start,local('stories readmalt paper ada em offer sharebeer last')],check:c=>c.has('villageMalt',2)&&c.done('village:housebeer')},
  {name:'Fifth chair',steps:['go:green','bake','spin','go:villageEnd',local('start register see8 talk pair tie10 match bells lane register see11 gift offercloth lane stories readbirds peg carter letter pack daughter table')],check:c=>c.done('village:five')},
  {name:'A door in the night',steps:[start,local('register see16 talk lane stories readnight round hook names'), 'go:green','go:market','buy:oil','go:green','go:villageEnd','village:nightly'],check:c=>c.has('villageBell')},
  {name:'Rill remembers her father',steps:['go:green','go:market','buy:ink','go:green','go:villageEnd',local('start time'),...Array(20).fill(skip),
    local('lane register see16 talk lane stories readnight round hook names families')],
    check:c=>c.f.people[15].dead&&c.f.made.garden&&c.state.log.some(row=>row.text.includes('Dad without waking him'))},
  {name:'Strike kitchen',steps:[start,local('stories readshirts order union feed others won')],check:c=>c.done('village:union')},
  {name:'A better lock',steps:[start,local('register see9 talk lane stories readclem charge snuff'), 'go:green','go:market','buy:salt','go:green','go:villageEnd',local('lane register see9 gift offersalt lane stories clem hear expose')],check:c=>c.f.people[9].trade==='smith'&&c.has('villageLatch')},
  {name:'All five in eight strokes',steps:['go:green','go:woods','wood','go:green','go:villageEnd',local('start stories readwater rise float launch pier2 aboard pier0 aboard land pier4 aboard pier1 aboard land pier3 aboard land')],check:c=>c.done('village:all')&&c.has('villageBoat')&&c.f.made.drain}
)


const labourer=['path:past','path:pastmill','path:traincraft','path:takejoin']
const voyage=['go:green','rest','rest','rest','go:villageEnd']
const joa=['go:green','go:vine','go:pairHall','pair:door','pair:work','pair:jo','pair:sober',
  'go:pairKitchen','pair:mo','pair:stand','pair:fat','go:pairLoft','pair:se','pair:act','pair:petal',
  'go:pairHall','pair:ready','pair:plan','pair:seatF','pair:seatM','pair:seatP','pair:seatJ','pair:seatS',
  'pair:serve','pair:sale','pair:walk','pair:friend','go:vine','pair:stop','go:green','pair:stop','go:market',
  'pair:stop',Array(22).fill('rest'),'pair:talk','pair:keep','go:green','go:vine','go:pairHall','pair:road','pair:stay']
tests.push(
  {name:'Ada’s coat and her stone',steps:['go:green','bake','spin','go:woods','wood','go:green','go:villageEnd',
    local('start home rent lane register see1 gift offerwood lane home love ask1 outing5 lane time pass1 lane home outing0 lane time pass1 lane home outing1 marry lane time pass14 pass14 lane home private'),
    {id:'village:coat',answer:'She won the first bout.'},local('rooms lane book dead grave1')],
    check:c=>c.done('village:widowed')&&account(c).includes('You married in Malt End')&&account(c).includes('She won the first bout.')},
  {name:'The boatman meets his match',steps:['path:past','path:pastfield','path:trainwild','path:takeford',joa.slice(0,joa.indexOf('pair:keep')+1),
    'go:quay','pair:swim','go:market','go:green','go:villageEnd',
    local('start stories readwater rise launch pier0 aboard land pier2 aboard pier3 aboard land joa pier1 aboard land')],
    check:c=>c.done('pair:swim')&&c.done('village:all')&&c.has('villageBoat')&&c.f.stories.water.beat===7},
  {name:'Joa returns a cottage key but the midwife still calls',steps:[joa,'go:vine','go:green','spin','go:market','buy:herb','go:green','go:villageEnd',
    local('start home rent invite care expect'),'go:green','go:vine','go:pairHall','pair:part',
    'go:vine','go:green','go:villageEnd',local('rooms lane time pass14 pass14 pass7 lane home love')],
    check:c=>!c.f.other&&c.f.family.length===1&&c.f.people[c.f.family[0]].otherParent==='Joa'&&c.done('village:parent')&&c.f.book.some(x=>x.includes('Joa gives back the key'))},
  {name:'A different name at the Firkin',steps:[labourer,'go:innTap','inn:old',{id:'inn:denypast',answer:'Giles'},'go:inn',start,local('entry sign show'),{id:'village:correct',answer:'Give both names if anybody asks.'}],check:c=>c.f.reform&&c.f.jobs.smith===1&&c.f.sign===c.name},
  {name:'Learning by demonstration',steps:[labourer,start,local('register see9 talk trade teachsmith lane time pass1 lane register see9 trade teachsmith')],check:c=>c.f.people[9].trade==='smith'&&c.has('iron')},
  {name:'The first due date',steps:[start,local('time firstDate firstDate')],check:c=>c.f.day===10&&c.done('village:birth')},
  {name:'Kept dates',steps:[beginHouse,outing,local('private agree7'),voyage,voyage,voyage],check:c=>c.f.kept===3&&c.has('villageNeedle')},
  {name:'Keep an eye on Elias and write to Clem',steps:[beginHouse,outing,local('lane register see12 watchFor lane time notify lane home'),
    'go:green','go:market','buy:ink',Array(21).fill('rest'),'village:address',{id:'village:postcard',answer:'The lamps are green here.'},
    'go:green','go:villageEnd',local('private waitUp showLetter')],check:c=>c.f.bookmark===12&&!c.f.people[12].posted&&c.f.box[0].includes('The lamps are green here.')},
  {name:'Two cards to choose from',steps:['go:green','bake','bake','go:villageEnd',local('start home rent care foster7 care foster16 lane time notify'),
    'go:green','go:market','buy:ink',Array(10).fill('rest'),'village:address',{id:'village:postcard',answer:'I found your button.'},
    'go:green','go:villageEnd',local('lane home family18 readCard')],check:c=>!c.f.people[17].posted&&c.f.people[18].readCard>0&&c.f.keeps[0].includes('I found your button.')},
  {name:'A letter from the road',steps:[beginHouse,outing,local('lane time notify lane home'),'go:green','go:market','buy:ink',Array(21).fill('rest'),{id:'village:postcard',answer:'I think of you at the market.'},'go:green','go:villageEnd',local('private waitUp showLetter')],check:c=>c.f.box.length===1&&c.f.lastSent>0},
  {name:'Household name and first chapter',steps:[start,local('home rent care foster1 family17'),{id:'village:nameChild',answer:'Evergreen'},local('parent0 rooms lane time homeDate homeDate lane home family17 parent1')],check:c=>c.f.people[17].name==='Evergreen'&&c.f.people[17].memories.join()==='0,1'},
  {name:'A child tells it differently',steps:[start,local('home rent care foster16 family17 fable rooms lane time chapterDate chapterDate lane home family17 askChild leaveIt')],check:c=>c.f.people[17].choice==='self'}
)
tests.push({name:'An unchanged story and a new apprenticeship',steps:[labourer,start,
  local('home rent care foster16 family17 fable parent0 rooms lane time chapterDate chapterDate lane home family17 askChild teachMe')],
  check:c=>c.f.people[17].trade==='smith'&&c.f.people[17].rank===3&&c.state.log.some(row=>row.text.includes('asked another question'))})

