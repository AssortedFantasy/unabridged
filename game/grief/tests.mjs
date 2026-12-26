const plan=(...parts)=>parts.flat(Infinity).flatMap(s=>s.split(/\s+/).filter(Boolean).map(k=>k[0]==='@'?'go:'+k.slice(1):k.includes(':')||k==='rest'?k:'grief:'+k))
const start='@green @market @quay @grSteps knock carry sit small plain mick send crowd'
const week='pageshift actmend actpot actget pagecompany guest pagetable'
const paid=week+' turn'
const hard='@green @market @quay @grSteps knock cash sit small chair mick slow private turn'
const boat='owner sound'
const home='wheel tour'
const school='letter teen'
const both='sum answer wife'
const year='morning low'
const date='hoop dance supperNote sunday'
const book='boots pay hands'
const last='balance family'
const makePath='stock planpath mark6 mark2 mark5 mark3 mark4 mark4 cut'
const neighbour=[start,paid,boat,'sell',paid,home,'ownRoom pageshift actpot pagecompany guest']
const jill='@green @market buy:cloth @green @woods @fell @haGate hall:back hall:eye @haForge hall:wage @haRoot @haByre hall:lamb @haRoot @haFair hall:pins @haRoot hall:own hall:wall hall:boy hall:wake hall:field '+[...'NEWWESENWSSNN'].map(d=>'hall:roll'+d).join(' ')+' hall:sea @fell @woods @green @market @quay @coast hall:coat hall:glove @quay'
const brothers=[jill,start.slice(start.indexOf('@grSteps')),'turn @grSteps @quay @coast speak brother mickFriend @quay @grSteps @grTable',boat,'sell turn @grLoft jill @grTable',home,'ownRoom turn',school,'river turn',both,'names turn',year,'riverDay turn',date,'space turn',book,'brothers @grSteps @quay']
const whole=[start,'pagepay storefoodbread storefoodbread pagetable',paid,'@grSteps lodge @grTable',boat,'sell',paid,
 home,'homeWork @grYard',makePath,'wear:grRule @grTable',paid,
 school,'river',paid,both,'names',paid,year,'riverDay',paid,date,'space',paid,book,'cuts',paid,last,'old',paid]
const harness='@grSteps net loom pick1 pick2 pick3 pick4 cutNet runlatch pullleftBack pullright lower'
const sunday=[harness,'runblue pullleft pullswap pullrightBack lower replyLine0 runbreakfast pullleft pullright lower runwage pullleftBack pullright lower',
  'runwork pullleft pullrightBack pullleft pullright pullleftBack pullrightBack lower replyLine1 relief covermay coverbess covermay coverself covertib coverbess signRoster',
  'rundate pullleft pullleftBack pullleft pullleft pullright pullright lower replyLine0']
export default [
 {name:'A horse on two wheels',steps:plan(start,harness,
   'offLine @quay @market @green @woods @fell @red @bonfireYard bonfire:dance bonfire:taste bonfire:step5 bonfire:gather bonfire:step4 bonfire:taste bonfire:step3 bonfire:grow6 bonfire:wheel bonfire:taste',
   'bonfire:lift bonfire:out @red @fell @woods @green @market @quay @grSteps bonfire:daypenny bonfire:answer0 net runmare pullright pullswap pullblack pullrightBack lower sedge bonfire:dance bonfire:sun bonfire:lift bonfire:skyDoor'),
   check:c=>c.done('grief:canopy')&&c.at==='griefLines'&&c.state.flags.bonfire.path==='410'&&c.has('grRoll',3)},
 {name:'Rig and take apart a pulley',steps:plan(start,'@grSteps net loom plainNet runlatch mapNet pullright undoNet pullleftBack offLine net pullright lower offLine @grTable turn',boat,'sell @grSteps net runboat pullleft pullleft pullrightBack pullleft pullleftBack lower runbreakfast brakeNet mapNet pullleft resetNet cancelNet'),check:c=>c.done('grief:weave')&&c.done('grief:line')&&!c.f.net.run},
 {name:'A whole Sunday',steps:plan(start,sunday,'corner runstrike pullswap pullright pullright pullleft lower lateLine covermay coverbess covermay covercrew coverself coverbess coverself covercrew signRoster'),check:c=>c.done('grief:lantern')&&c.done('grief:six')&&c.f.week.used===-1&&c.has('griefPeg')},
 {name:'The second bed',steps:plan(whole,sunday,'runreturn pullleft pullrightBack pullrightBack lower corner'),check:c=>c.done('grief:slippers')&&c.has('griefShoes')},
 {name:'Two sets of boots',steps:plan(brothers,'watchBoard @grSteps @grTable @grLoft firstBook'),check:c=>c.f.jill&&c.f.boots&&c.done('grief:reader')&&c.done('grief:board')&&!c.f.todo.includes('board')},
 {name:'The youngest hand',steps:plan(brothers,'wallBoard @grSteps @grTable turn'),check:c=>c.f.boy==='board'&&c.f.wallBoard&&c.f.ch===8},
 {name:'Pass the bowl',steps:plan(neighbour,'twoPots pagetable turn'),check:c=>c.f.exchange==='pot'&&c.f.week.food===1},
 {name:'Letters under the fence',steps:plan(neighbour,'twoBooks pageshift actboy @grLoft firstBook'),check:c=>c.f.exchange==='letters'&&c.done('grief:reader')},
 {name:'The boy’s version',steps:plan('path:past path:pastfield path:trainwild path:takefield',start,'story pageshift otherWork pagetable turn',boat,'sell turn',home,'ownRoom turn',school,'city turn',both,'names turn garble printIt @grLoft firstBook'),check:c=>c.done('grief:picture')&&c.done('grief:reader')},
 {name:'The kitchen',steps:plan(whole,'loaf supper @grLoft snooze @grTable mealgrRoll rest rest rest mealgrRoll doorKey annual otherBoy @grSteps @quay watchman meetAgain @grSteps @grTable allow light'),check:c=>c.done('grief:even')&&c.done('grief:family')&&c.done('grief:morning')&&c.f.table==='kitchen'},
 {name:'The next person',steps:plan(hard,boat,'retain turn',home,'ownRoom turn',school,'city turn',both,'margin turn',year,'breakDay turn',date,'free turn',book,'toy turn',last,'new turn supper bedroom rest rest rest bedroom doorKey @grSteps settle @grTable @grLoft snooze'),check:c=>c.f.shorts>2&&c.f.table==='bed'&&c.has('grCoat')&&c.done('grief:home')&&c.done('grief:lodger')&&c.has('grRoll')},
 {name:'The other houses',steps:plan(start,'turn @grSteps near @quay @coast speak brother mickFriend @quay @grSteps @grTable',boat,'sell turn',home,'ownRoom turn',school,'city turn',both,'names turn',year,'riverDay turn hoop dance @grSteps @quay @free shopgirl credit glass mum why combine wear:grBrooch @court @still trip see seeds @court @ruin church @pass @market @green race short @grLoft homeward @grTable @grSteps @quay @market @green @inn music'),check:c=>c.f.music&&c.f.homeward&&c.done('grief:light')&&c.done('grief:two')},
 {name:'The working boat',steps:plan(hard,boat,'retain @grSteps @quay lesson @grSteps @grTable @grYard planstrake mark7 mark1 mark5 mark3 mark5 mark2 mark1 cut @grTable @grSteps @quay launch @market @pass @mine bell'),check:c=>c.done('grief:launch')&&c.f.bell},
 {name:'Stools',steps:plan(start,'@grYard porter tally stock plangrStool mark3 rub mark5 mark3 mark5 mark3 mark4 mark4 cut @grTable @grSteps @quay @market delivergrStool delivergrStool'),check:c=>c.f.delivered&&!c.has('grStool')},
 {name:'The book',steps:plan(whole,'@grSteps @quay @market @green primer @market @quay @grSteps @grTable @grLoft firstBook wear:grRead inventory'),check:c=>c.done('grief:reader')&&c.wears('grRead')},
]


