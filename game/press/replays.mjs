// Replays run against actual proof, delivery and division rules.
const route=s=>s.split(' ').map(k=>'go:'+k)
const p=s=>s.split(' ').map(k=>'press:'+k)
const begin=[route('green market quay free spire ink pressRoom'),p('start')]
const into='go:pressBench',room='go:pressRoom'
const awaitPost=[p('print'),'rest']
const front=s=>p('compose file'+s)
const pair=[begin,into,p('asktally'),'go:ink',p('askbath'),room]
const first=[pair,front('votes'),p('head-1 usesole usetally usebath route0 runhand'),awaitPost]
const nell=[route('green market'),'buy:ink',route('quay free spire ink pressRoom'),p('start'),into,p('asktally'),'go:ink',p('askbath'),room,
  front('votes'),p('head-1 usetally usebath mask'),awaitPost,'go:ink',p('hearbath')]
const pavo=[route('spire'),p('askstrand'),route('ink pressBench'),p('askclerk')]
const poll=[first,'go:ink',p('asktide down askspout askrows up'),route('veil'),p('askeye'),route('ink pressBench'),p('askgear askoffer'),room,
  front('march'),p('usespout userows useeye'),awaitPost,front('flood'),p('usetide usegear'),awaitPost,p('retract'),into,p('vote')]
const rescue=[poll,p('billrent passrent rents'),'go:ink',p('down askhorns up asktrack'),route('still under'),p('askdiver'),route('still ink pressBench'),
  p('billimmunity passimmunity billopen passopen'),'go:ink',p('down')]
const allBefore=[pair,route('ink'),p('asktide'),route('spire'),p('askstrand'),route('brass'),p('askmould'),route('clock'),route('veil ink'),
  p('down askspout askrows up'),route('veil'),p('askeye'),route('clock'),p('askclock'),route('sky high'),p('askrain'),
  route('sky fell woods fen'),p('askbell'),route('under still court'),p('asktreaty'),route('free'),p('askbill'),route('spire ink pressBench'),
  p('askclerk askgear askorder askoffer'),route('ink'),p('askdeeds down askkey up'),route('spire'),p('askaide'),route('free'),p('askkin'),route('court still'),
  p('askdiary'),route('under bone jade'),p('askbank'),route('bone under still ink pressRoom')]
const report=(s,a)=>[front(s),p(a.split(' ').map(k=>'use'+k).join(' ')),awaitPost]
const government=[allBefore,report('votes','sole tally mould'),report('flood','tide gear rain'),report('loan','strand bill treaty'),into,p('vote')]
const launch=[p('war'),{id:'press:mast',answer:'Gravel and Bone'},{id:'press:pen',answer:'Dent'}]
const paper=[route('green market'),'exchange:enter','exchange:browse','exchange:list4','exchange:inspectexPaper','exchange:buy','exchange:exit']
const club=[paper,'buy:oil','buy:oil','buy:oil',route('quay free spire ink pressRoom'),p('start'),launch,p('targetjack startwar cluboil')]
const take=s=>p('target'+s+' startwar lie lie real lie own')
const allPapers=[begin,launch,take('jack'),take('lash'),p('targetrise startwar sellout buyrun lie real lie pulp profit inscribe')]
const complete=[government,room,p('askcellar askpartner'),into,p('askname'),route('ink'),p('down askhorns up asktrack'),route('veil'),p('askvisitor'),
  route('clock brass'),p('asktype askscale'),route('spire free court'),p('askfragment'),route('still'),p('askproof'),route('under'),p('askdiver'),
  route('still ink pressRoom'),report('captain','aide order diary'),report('fleet','bank kin deeds'),report('march','eye rows clock'),
  report('rights','writ fragment proof'),report('road','scale diver track'),report('type','type partner name'),into,p('billdeeds passdeeds billcharge passcharge billopen passopen'),
  'go:ink',p('down boat0 vent boat1 vent boat2 rescue up'),into,p('commune chair'),room,p('credit sell')]
export const tests=[
  {name:'Readers supplied while chasing a different paper',steps:[club,p('warback targetlash startwar'),route('ink spire brass'),'rest',p('redeemjack'),route('spire ink pressRoom'),p('warback targetjack real')],
    check:c=>!c.has('oil')&&!c.has('exPaper')&&c.f.divisions.jack.stake===3&&c.f.trust===3&&c.f.divisions.jack.articles[0].lead.includes('delivered')},
  {name:'The warehouse honours a bid after another clearing',steps:[club,route('ink spire brass'),'exchange:enter','exchange:browse','exchange:list1','exchange:inspectoil','exchange:lot3','exchange:store','exchange:clear','exchange:exit',p('releasejack')],
    check:c=>!c.has('oil')&&!c.state.flags.exchange.towns.brass.bin.oil&&c.count('coin')===3*c.f.divisions.jack.club.price&&c.f.divisions.jack.club.state==='kept'},
  {name:'A lie sets unpaid coupons alight',steps:[club,p('lie past0 real')],
    check:c=>c.f.losses===1&&c.f.divisions.jack.stake===1&&c.f.divisions.jack.articles[0].lead.includes('unpaid')&&!c.f.divisions.jack.articles[1].lead.includes('unpaid')},
  {name:'Nell writes the next sheet',steps:[nell,room,p('people rereadbath replybath back old archive1')],
    check:c=>c.done('press:replybath')&&c.f.issues[0].reply==='bath'&&c.f.seats[0]===-1&&c.f.trust===3&&c.f.issues[0].state==='upheld'},
  {name:'Pay for the tubs instead',steps:[nell,room,p('people mendbath back')],
    check:c=>c.f.replies.bath==='returned'&&!c.f.issues[0].reply&&c.f.seats[0]===0&&c.f.trust===3},
  {name:'Pavo heard about Nell',steps:['path:past','path:pastcell',nell,pavo],check:c=>!c.f.shelter.includes('clerk')},
  {name:'Pavo reads her reply',steps:['path:past','path:pastcell',nell,room,p('people replybath back'),'go:ink',pavo],
    check:c=>c.f.shelter.includes('clerk')},
  {name:'Door knocks default to the home ward',steps:[pair,front('votes'),p('head-1 safecopy runhand'),awaitPost],
    check:c=>c.f.seats[0]===-1&&c.f.seats[1]===-2},
  {name:'Win readers without swinging a vote',steps:[pair,front('votes'),p('safecopy runhand'),awaitPost],
    check:c=>c.f.seats[0]===1&&c.f.trust===5},
  {name:'A lifted name stays out of the supplement',steps:[pair,front('votes'),p('usesole usebath mask usebath'),awaitPost,p('latebath latetally defend')],
    check:c=>c.f.issues[0].mask&&c.f.burn.length===0&&c.done('press:votes')},
  {name:'Print both sides on the last day',steps:[begin,launch,take('jack'),p('targetjack past0 warback targetrise startwar real buyrun real real real free'),take('lash'),p('inscribe lastrivals')],check:c=>c.has('pressVisor')},
  {name:'Dirty empire',steps:[allPapers,p('lastempire last deskwar'),into,p('asktally'),'go:ink',p('askbath'),room,
    p('compose filevotes head-1 safecopy runextra print'),'rest'],
    check:c=>c.f.issues[0].outlets.length===2&&c.done('press:empire')&&c.done('press:votes')&&c.done('press:riot')&&c.f.company==='Gravel and Bone'},
  {name:'List of targets',steps:[allPapers,p('lastfury')],check:c=>c.done('press:fury')&&c.f.trust===0},
  {name:'Halt the night work',steps:[allPapers,p('lastquiet deskwar expressrise')],check:c=>c.at==='free'&&c.has('pressRail')},
  {name:'Another paper confirms the bath story',steps:[begin,launch,p('targetlash startwar noteswar'),
    route('ink spire'),p('doorlash'),route('ink pressRoom'),p('real buyrun real real real free deskwar'),
    'go:ink',p('askbath'),room,p('compose filevotes safecopy print'),'rest'],check:c=>c.done('press:votes')&&c.done('press:freelash')&&c.f.issues[0].mask},
  ...['field','siege'].map(past=>({name:'The same door · '+past,steps:['path:past','path:past'+past,begin,
    'go:ink',p('askbath'),room,launch,p('targetlash startwar')],check:c=>c.f.divisions.lash.stake===(past==='field'?2:0)&&c.f.shelter.includes('bath')===(past==='field')})),
  {name:'News of the woodcutters',steps:['go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window',
    'go:green','tell','go:market','buy:rope','go:green','go:woods','home',route('fen under still ink pressRoom'),
    p('start letters'),Array(3).fill('rest'),p('newscore_home againnews'),Array(9).fill('rest'),p('reply carry'),
    route('ink still under fen woods green'),p('deliver')],check:c=>c.done('press:letters')&&c.f.returned['core:home']>0},
  {name:'A story out of Hartwood',steps:['go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window',
    route('green market'),'buy:ink','buy:cloth',route('quay free spire ink pressRoom'),p('start'),into,p('asktally'),
    'go:ink',p('askbath'),room,front('votes'),p('wire wirecore:window head-1 usesole usetally usebath runextra preview'),awaitPost],
    check:c=>c.f.issues[0].wire==='core:window'&&c.f.seats.every(x=>x<2)},
  {name:'Ward petitions',steps:[poll,p('billiron canvass2 passiron')],check:c=>c.done('press:iron')},
  {name:'Stop the injunction',steps:[begin,front('votes'),p('head-1 usesole'),awaitPost,into,p('asktally'),'go:ink',p('askbath'),room,p('latetally latebath defend old archive1')],
    check:c=>c.done('press:appeal')&&c.done('press:votes')},
  {name:'Daily sheet and exposed witness',steps:[pair,front('votes'),p('head-1 usetally usebath mask preview'),awaitPost,p('people mendbath back')],
    check:c=>c.f.mended.includes('bath')&&c.done('press:votes')},
  {name:'Read the streets',steps:[begin,p('leads trackbath'),'go:ink',p('askbath'),room,p('job people savebath back'),front('votes'),
    p('head1 usesole usebath mask'),awaitPost,p('settle')],
    check:c=>c.f.burn.length===0&&c.f.issues[0].state==='settled'},
  {name:'Fleet takes the benches and the sea comes back',steps:[rescue,p('boat1 boat2 reset boat1 boat0 boat2 rescue up'),into,p('constitution')],
    check:c=>c.done('press:broken')&&c.done('press:fleetRule')},
  {name:'Dry ground',steps:[government,p('billiron passiron'),'go:ink',p('down askhorns metal up'),into,
    p('billimmunity passimmunity billclose passclose constitution'),'go:ink',p('down ride')],
    check:c=>c.at==='brass'&&c.done('press:captaincy')},
  {name:'Two governments',steps:[government,room,front('march'),p('head-1 useclock userows useeye route0 runhand'),awaitPost,into,
    p('again billdeeds leave')],
    check:c=>c.done('press:recall')&&c.done('press:vetch')},
  {name:'All evidence, all nine investigations and rotating chair',steps:complete,
    check:c=>c.f.know.length===36&&c.done('press:wards')&&c.done('press:brake')&&c.has('pressType')},
]
