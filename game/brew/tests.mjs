import {draws,signsOf} from './signs.mjs'
export const b=(...ids)=>ids.map(k=>'brew:'+k)
export const home=['go:green','go:woods','go:fen','go:brewHouse']
export const start=[home,b('lesson','mud','air'),'go:brewStill']
export const mate=(a,d,...mods)=>b('pick'+a,'pick'+d,...mods,'fire')
export const pair=(a,d,...mods)=>mate(draws[a],draws.find(k=>signsOf[k][1]===d),...mods)
export const tests=[
  {name:'Self-taught at the garden bench',steps:[home,b('mud','air'),'go:brewStill',b('test',...draws.map(id=>'test'+id))],
    check:c=>!c.f.lesson&&draws.every(id=>c.f.known[id]&&c.count(id)===1)&&c.count('brewDross')===12},
  {name:'Leeches leave a supper belt alone',steps:[
    'go:coreBoar','boar:name','boar:seatmouth','boar:match','boar:eat0','boar:eat3','boar:eat8','boar:eat9','boar:eat13',
    'wear:coreBelt','go:inn',start,pair(1,0),pair(0,1),b('case','drinkbrewLeech','drinkbrewClover'),'rest','remove:coreBelt'],
    check:c=>c.f.heart.every(d=>d.n===5)&&c.hp===20&&c.maxHp===20},
  {name:'Five jobs before the shadow moves',steps:[
    'go:green','go:vine','go:steppe','go:sun','go:djinnKiln','djinn:accept','wear:djinnLamp','go:sun',
    'djinn:findswift','djinn:rub','djinn:wordwearswift','go:steppe','go:vine','go:green','go:inn',
    start,pair(2,3),b('case','drinkbrewSummer','shut'),'go:brewHouse','go:fen',Array(6).fill('herb')],
    check:c=>!c.f.heart[0]&&c.count('brewDross')===8&&c.has('herb',18)},
  {name:'The whites of the apron',steps:[start,pair(1,2),pair(0,5),'go:brewHouse','go:fen','go:woods','go:green','go:vine',
    'go:feastHouse','feast:sign','feast:seat0','go:feastHearth',b('case','drinkbrewWolf','drinkbrewBramble','shut'),
    Array(4).fill(['feast:addbread','feast:undo']),'feast:ask','feast:prepare','feast:cookfire'],
    check:c=>c.f.heart.every(d=>d.n===3)&&c.count('coin')===14&&c.count('herb')===4&&c.hp===17},
  {name:'Test a hare loaf and brew with the second',steps:['go:green','go:coreOven','oven:startbread','oven:shape0',Array(4).fill('oven:lip'),'oven:out',
    'go:green','go:inn',home,b('lesson'),'go:brewStill',b('test','shelf','testcoreHare','clear','pickcoreHare','shelf','pickbread','fire')],
    check:c=>c.f.known.coreHare&&!c.has('coreHare')&&c.has('brewClover',2)&&c.count('brewDross')===5},
  {name:'first marriage',steps:[start,pair(0,0),pair(0,1),b('case','drinkbrewClover','purge0','shut')],check:c=>c.has('brewRoot')&&c.done('brew:boil')&&!c.f.heart.some(Boolean)},
  {name:'a rainy day',steps:[start,pair(3,5),b('case','usebrewRain','shut')],check:c=>c.at==='brewHouse'},
  {name:'two wings',steps:[start,pair(3,4),pair(3,2),b('case','drinkbrewLeague','drinkbrewAlbatross','shut'),'go:brewHouse','go:fen'],check:c=>c.done('brew:lynx')&&c.has('brewOil',2)&&c.has('fish',4)&&c.f.heart[0].n===4},
  {name:'permanent winds',steps:[start,pair(3,1),'go:brewHouse','go:fen','go:woods','go:green',b('setbrewWind','reapbrewWind')],check:c=>c.at==='brewHouse'&&c.f.shrines.brewWind===c.day},
  {name:'sulphur by suggestion',steps:[start,b('index','tab4','solve04','fire')],check:c=>c.has('brewOrchard')},
  {name:'work by the hearth',steps:[start,pair(2,3),pair(2,1),b('case','drinkbrewSummer','drinkbrewSmith'),'go:brewHouse','go:fen','herb'],check:c=>c.has('brewOil')&&c.has('iron')&&c.has('herb',3)},
  {name:'a travelling furnace',steps:[start,pair(3,0),'go:brewHouse','brew:fitbrewSwift','go:fen','herb',b('case','field','test','testherb','clear','index','solve00','fire','shut')],check:c=>c.f.fitted.brewSwift&&c.f.known.herb&&c.has('brewRoot',2)}
]
const raised=(...is)=>b('reset',...is.map(k=>'fin'+k),'run')
const born=[start,pair(4,4),pair(1,2),'go:brewHouse','go:brewBird',b('fin2','fin4','run'),'go:brewHouse','go:brewNest',b('talk','body4','mind01','hatch0')]
const passage=(id,route,outcome)=>b('dive'+id,...Array.from(route,n=>'will'+n),outcome)
const choir=['04','42','241','210','015','05243'].map((row,i)=>passage(i,row,'kin'))
const teeth=['12','10','012','141','14','310'].map((row,i)=>passage(i,row,'meat'))
const live=[born,choir,{id:'brew:chooseName',answer:'Minnow'},'wear:brewVoice','brew:endtown','brew:walk']
tests.push(
  {name:'woman in a stone',steps:[start,pair(0,0),pair(1,1),pair(2,2),'go:brewHouse','go:brewBird',b('run','fin0','fin1','run'),raised(0,1,3),raised(0,1,2,4,5),raised(2,4),b('pupil')],check:c=>c.done('brew:pulse')&&c.done('brew:dam')&&c.done('brew:pupil')},
  {name:'bird on a spring',steps:[start,pair(1,1),pair(2,2),'go:brewHouse','go:brewBird',b('sky1','filter','run','wind'),Array(5).fill('rest'),'brew:trays'],check:c=>c.has('brewMoth',24)&&!c.f.bird.reel},
  {name:'the first series',steps:[start,pair(0,0),pair(1,1),pair(2,2),pair(3,3),pair(4,4),pair(5,5),'go:brewHouse',b('mud','air'),'go:brewStudy',b('sealself','series0'),'rest','brew:read','rest','rest',b('read','paper0')],check:c=>c.has('brewEye',2)&&c.f.beak.done.length===1&&!c.f.beak.queue},
  {name:'the six colonies',steps:[live,'go:brewHouse','brew:stock','go:fen','go:under','go:still',b('sister','plant','litter')],check:c=>c.done('brew:born')&&c.done('brew:kin')&&c.done('brew:language')&&c.f.child.name==='Minnow'&&c.wears('brewVoice')&&c.done('brew:town')&&c.done('brew:sister')&&c.done('brew:farhouse')},
  {name:'hunter of six houses',steps:[born,teeth,b('endflood','walk'),'go:brewHouse','brew:stock'],check:c=>c.done('brew:hunter')&&c.done('brew:flood')},
  {name:'tracing the lineage',steps:[live,'go:brewHouse','go:fen','go:woods','brew:trail0','go:green','go:market','go:quay','brew:trail5','go:coast','brew:trail1','go:quay','go:market','go:pass','brew:trail3','go:ruin','brew:trail4','go:pass','go:mine','brew:trail2','go:under','go:fen','go:brewHouse','go:brewNest','brew:trait2'],check:c=>c.done('brew:species')&&c.f.child.trait===2}
)
const series=i=>['go:brewHouse',b('mud','air'),'go:brewStudy',...(i?[]:b('sealself')),b('series'+i),'rest','rest','rest','brew:read']
tests.push({name:'the woman pouring',steps:[
  home,b('lesson','mud','air','mud','mud'),'go:brewStill',...Array.from({length:6},(_,i)=>pair(0,i)),
  ...Array.from({length:6},(_,i)=>series(i)),b('pension','stipend')
],check:c=>c.done('brew:square')&&c.has('brewFolio')&&c.done('brew:papers')&&c.f.beak.claim==='pension'})
tests.push({name:'inspection glasses',steps:[start,pair(4,1),'wear:brewPrism','go:brewHouse','go:brewBird','brew:all'],check:c=>c.trait('assay')===2&&c.f.bird.depth===8})

tests.push(
  {name:'a remembered eye',steps:[born,b('dive0','will4','will4')],check:c=>c.f.child.delve.song===5&&c.f.child.delve.known.includes(4)},
  {name:'Minnow reads a country',steps:[live,'go:brewHouse','go:brewMapRoom',b('maps','model0','doctor1','pipe1','unpour','doctor4','accentstrain','pipe0')],check:c=>c.f.country.game.ink===3&&c.f.country.game.helped&&c.f.country.game.links===1},
  {name:'go quiet between beats',steps:[born,b('dive0','will4','pause','will4','kin')],check:c=>c.f.child.gates[0]==='kin'})
