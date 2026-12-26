import {reward} from './law.mjs'
const route='go:green go:market go:wantedRoom wanted:sign'.split(' ')
const moves=s=>s.trim().split(/\s+/).map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('!')?k.slice(1):'wanted:'+k)
const test=(name,s,check)=>({name,steps:[route,moves(s)],check})
const payroll='@market !buy:wood !buy:oil viewhome viewstreet brigade viewcrew runbox bench @quay viewhome viewcrew grease @free viewhome viewcrew ticket @court viewhome viewcrew unlock'
const chase='viewhunt hunt0 @market viewhome viewhunt waitfor run pace0 pace1 pace2 pace3 handcuff'
const hearing='viewhunt hunt0 @market @green @inn viewhome viewhunt inquire @green viewhome viewhunt waitfor promise @market viewhome viewhunt'
const first='hire1 case enter to1 take to3 turn0 to4 take to3 to2 to0 out sell'.split(' ').map(k=>'heist:'+k)
const falseName='!path:past !path:pastcell @market !disgrace:openhere !disgrace:alias !disgrace:pastwidow !disgrace:scribe viewhome viewstreet threat viewhome viewcases writ1 viewalias blamemarket'
const laundry='@market @quay @free @court @gaolSteps !gaol:spy !gaol:inside !gaol:corrupt !gaol:silver !gaol:hide !gaol:inside !gaol:import !gaol:spoon !gaol:close !gaol:toWash !gaol:cut !gaol:cart'
const escapeAgain=' @court @gaolSteps !gaol:spy !gaol:toWash !gaol:inside !gaol:corrupt !gaol:silver !gaol:silver !gaol:silver !gaol:hide !gaol:close !gaol:cart'
const raid='@market @heistDen !heist:job1 !heist:hire1 !heist:case !heist:enter !heist:to1 !heist:wire !heist:to3 !heist:to4 !heist:take !heist:to3 !heist:to2 !heist:to0 !heist:out !heist:free !heist:hire2'
const liftBook=' !heist:enter !heist:call0 !heist:liftBook'
const emptyStable='@market @heistDen !heist:hire0 !heist:case !heist:enter !heist:to2 !heist:ward !heist:take !heist:to3 !heist:crack !heist:to4 !heist:take !heist:hide !heist:to3 !heist:to1 !heist:take !heist:to0 !heist:out'
export default [
  test('The mare brings the book out of the empty stable',emptyStable+' !heist:hire2 !heist:enter !heist:to2 !heist:call2 !heist:liftBook !heist:saddlebook !rest @market viewhome viewcases writ1 question inspect plead',c=>c.done('wanted:acquitted')&&c.state.flags.heist.reports===2&&c.state.log.some(x=>x.text.includes('next Thursday'))),
  test('A footstep and a book',raid+liftBook+' !heist:out @market viewhome viewcases writ1 question plead',c=>c.done('wanted:acquitted')&&c.state.flags.heist.bookFor===1&&!c.f.cases.length),
  test('A dropped book stays in the house',raid+liftBook+' !heist:dropbook !heist:out',c=>!c.state.flags.heist.bookFor&&c.f.cases[0]?.house==='The House of Sittings'),
  test('The witness stays away after the van',falseName+' writ1 question pressure !rest !rest',c=>c.f.cast.until<=c.f.now&&c.f.cases[0].pressure===4&&!reward(c.f,0)),
  test('The witness stays away after a confession',falseName+' writ1 question pressure ditch !rest',c=>!c.f.cast&&!reward(c.f,0)&&c.f.now>=c.f.cases[0].due),
  test('frozen face',falseName+' viewhome pause !rest !rest sign',c=>!!c.f.cast&&c.f.now<c.f.cast.until),
  test('fleeing rival',falseName+' !rest !rest spend @green @market viewhome viewcases sellname',c=>!c.f.rival&&c.f.cases.length===0),
  test('One town, two counters',falseName+' van spend @wantedRoom @market',c=>c.f.rival&&!c.f.rival.met),
  test('The hotel bill waits for the roll',falseName+' van spend @green viewhome pause @market sign',c=>c.f.rival?.met&&c.state.log.some(x=>x.text.includes('hotel bill'))),
  test('another life','!path:past !path:pastchart viewstreet dip !path:trainguile !path:takepalm !disgrace:openhere !disgrace:inspect !disgrace:liftLeft !disgrace:loose !disgrace:liftLeft !disgrace:loose !disgrace:liftLeft',c=>c.has('disXwantedRoom')&&!c.state.flags.disgrace.heard),
  test('two faces',falseName+' split',c=>c.done('wanted:mirror')&&c.f.cover===3&&!c.f.cast),
  test('rival',falseName+' van spend viewcases strike',c=>!c.f.rival&&c.has('disXmarket')),
  test('wrong self',falseName+' van @quay @free @court @gaolSteps !gaol:spy !gaol:toWash !gaol:inside !gaol:import !gaol:spoon !gaol:close !gaol:cut !gaol:inside !gaol:corrupt !gaol:silver !gaol:hide !gaol:close !gaol:cart',c=>c.done('wanted:two')&&c.has('disXmarket')),
  test('dispatch','@market !buy:salt !buy:cloth viewhome viewhouses lease rider @quay @free viewhome viewhouses lease @quay @market viewhome viewtrade pack1 wrapsalt viewtrade line viewhome viewhouses send !rest',c=>c.done('wanted:runner')&&!c.f.remote.length),
  test('evidence',hearing+' truth',c=>c.f.outcomes[0]==='trial'&&!c.f.traces[0].broken),
  test('The word goes round',hearing+' handcuff',c=>c.f.traces[0].broken==='hearing'&&c.f.trust[0]===-3&&c.count('coin')===22),
  test('No forwarding address',hearing+' handcuff @quay @free @court @gaolSteps petition0',c=>c.done('wanted:appeal0')&&c.f.traces[0].heard&&c.count('coin')===17&&c.f.trust[0]===-2),
  test('intercept the return leg','viewhunt hunt0 !rest !rest !rest waitfor',c=>c.f.now===28),
  test('lookouts catch the bailiff','viewhunt hunt2 @market @quay @free @court viewhome viewhunt lookouts run pace0 pace1 pace2 pace3 handcuff',c=>c.f.outcomes[2]==='cell'&&c.count('coin')===31),
  test('missed signal','viewhunt hunt2 @market @quay @free @court viewhome viewhunt lookouts !wait run',c=>c.f.chase?.gap===9),
  test('early lookouts','!path:past !path:pastmill !path:traincraft !path:takeclock !path:use viewhunt hunt2 @market @quay @free @court viewhome viewhunt lookouts !wait run',c=>c.f.chase?.gap===7),
  test('rackets','viewstreet threat @market @quay @free viewhome viewstreet threat @court viewhome viewstreet threat',c=>c.done('wanted:outlaw')&&c.done('wanted:fire')),
  {name:'old files',steps:['go:green','go:market','go:heistDen',first,'go:market','go:wantedRoom','wanted:sign','wanted:viewcases','wanted:writ1','wanted:question'],check:c=>c.f.cases.some(x=>x.source==='heist:sold0'&&x.work.word)&&c.state.log.some(x=>x.text.includes('Pike asks for a chair'))},
  test('caught sleeping at maximum heat','@market @heistDen !heist:case'+' !heist:enter !heist:to1 !heist:wire !rest'.repeat(3),c=>c.f.cases.length===1&&c.f.cases[0].severity===3),
  test('sealed letter','@market @quay @free @spire @spyWash !spy:bell @spire !spy:copy0',c=>c.f.cases[0]?.ward===5),
  test('trial','viewstreet dip viewhome viewcases writ1 inspect question brief plead',c=>c.done('wanted:acquitted')),
  test('sentence','viewstreet dip @market @quay @free @court @gaolSteps !gaol:surrender !gaol:piece !gaol:piece !gaol:release',c=>c.has('gaolPay')&&!c.f.cases.length),
  test('receipt while suspended','viewstreet dip @market @quay @free @court @gaolSteps !gaol:surrender pause !gaol:piece !gaol:piece !gaol:release @court sign',c=>c.has('gaolPay')&&!c.f.cases.length&&c.f.closed===1),
  test('second and third escape',laundry+escapeAgain+' viewhome pause'+escapeAgain+' sign',c=>c.f.cases.length===1&&c.f.cases[0].severity===4),
  test('payroll',payroll+' share',c=>c.done('wanted:steward')),
  test('All four receipts and the first audit','@market !buy:wood !buy:rope !buy:ink @pass viewhome viewstreet viewcrew hire0 @market viewhome viewstreet brigade viewcrew runbox driver @quay !fish viewhome viewcrew hire2 dock @free viewhome viewcrew hire1 docket @court viewhome viewcrew audit sendup profit',c=>c.done('wanted:auditor')&&c.has('wantedRing')&&c.f.ends.evidence===4&&c.f.cover===5),
  test('The pass goes on ahead of the coach','@market !buy:wood !buy:rope viewhome viewstreet threat viewcrew runbox climb repair viewhome viewcover fee viewhome viewcrew pilot @quay viewhome viewcrew ford',c=>c.f.job?.used.includes('watch1')&&c.f.job.alarm===3&&c.f.cover===0),
  test('purchase',payroll+' take',c=>c.done('wanted:owner')),
  test('refuge','viewhunt hunt0 @market @green @inn viewhome viewhunt inquire @green viewhome viewhunt waitfor protect @vine viewhome viewhouses lease viewhome viewhunt settle',c=>c.f.outcomes[0]==='shelter'),
  test('duty',chase+' viewhome viewbadge detail script track',c=>c.f.patrol?.hand),
  test('impound','viewtrade pack3 wrapbread wrapbread @market @quay @coast',c=>c.f.impound.length===1),
  test('frozen','viewstreet dip viewhome pause !rest sign',c=>c.f.now===1&&c.f.cases.length===1),
  test('cache','viewhouses lease rider @market @quay @free viewhome viewhouses lease @quay @market !buy:ink viewhome viewtrade pack5 wrapink viewhome viewhouses cache pickup0',c=>c.f.loads.length===1),
  test('tools','@market !buy:wood !buy:cloth viewhome viewstreet viewtools makewantedBoot !wear:wantedBoot',c=>c.trait('speed')>=2),
  test('deputy','viewhunt hunt0 @market viewhome viewhunt waitfor run pace0 pace1 pace2 pace3 handcuff',c=>c.done('wanted:deputy')),
  test('fine','viewstreet dip viewhome viewcases writ1 pay',c=>!c.f.cases.length),
  test('freight','viewtrade pack3 wrapbread viewhome viewcover fee fee @market @quay @coast @sun @high viewhome viewtrade hand0',c=>c.done('wanted:runner'))
]
