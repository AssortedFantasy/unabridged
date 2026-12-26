import {speech,course} from './tongues.mjs'
import {books,catalogue} from './books.mjs'
const route=s=>s.split(' ').map(id=>'go:'+id)
const p=s=>s.split(' ').map(id=>'archive:'+id)
const foyer=route('green woods fen under still libHall arStacks')
const school='go:arEar',table='go:arTable',desk='go:arStacks'
const start=[foyer,school]
const answer=Array.from({length:3},()=>c=>{
  const {answers,data,l}=c.f.exercise
  const i=(data[1]?speech[l].order:[0,1,2]).find(n=>answers[n]==='-')
  return 'archive:word'+data[0][i]
})
const study=l=>[p('study'+l),...Array.from({length:3},()=>[p('lesson'),answer])]
const live=l=>[p('speak'+l),answer]
const venues=[study('bank'),study('sea'),study('pit'),route('arStacks libHall still'),live('bank'),
  route('ink'),live('sea'),route('spire brass'),live('pit'),route('spire free vine'),live('bank'),route('green'),live('bank'),
  route('market quay coast'),live('sea'),route('rim jade'),live('sea'),route('bone under'),live('pit'),route('mine'),live('pit')]
const reading=k=>[table,p('meet'+k+' private'),desk]
const bond=[foyer,p('shelfbotany openmud mark openreed mark'),'go:arBind',p('bindcloth'),'wear:arReader']
const cellar=route('arBind arCut'), street=route('arBind arStacks libHall still ink spire')
const returnTrip=route('spire ink still libHall arStacks arBind arCut')
const nine=[foyer,cellar,p('enter boxlash blackgone pin sides boxrise blackaudit pin runlash'),street,p('both'),
  returnTrip.slice(1),p('boxjack blackdry pin blackshaft pin runjack'),street,'go:brass',p('both'),returnTrip,
  p('hide boxrise blackcost pin sides boxjack blackheel pin flip runrise'),street,'go:free',p('both'),returnTrip]
const firstLie=[route('green market quay free spire ink pressRoom'),
  ['start','war','mast','targetjack','startwar','lie'].map(k=>'press:'+k),route('ink still libHall arStacks'),
  p('shelfletters opencloth openempty'),table,p('meetreporter')]
const confidence=[route('green'),'spin',route('market quay free spire ink pressRoom'),'press:start',
  route('ink still libHall arStacks'),p('themeNotice openprint'),table,p('meetreporter private')]
const slander=[route('arStacks libHall still ink pressRoom'),['war','mast','targetjack','startwar','lie'].map(k=>'press:'+k)]
const sellNames=[cellar,p('enter boxlash blackfly pin blackgone pin runlash'),street,p('betray'),route('ink still libHall arStacks arTable')]
const loan=[foyer,p('shelfletters opencloth'),table,p('meetsister private givecloth'),desk,'rest','rest',
  route('libHall still court free quay'),p('visitsister'),route('free court still libHall arStacks'),sellNames]
export const tests=[
  {name:'Sal borrows before the news arrives',steps:[foyer.slice(0,-1),
    ['casebowl','readbowl0','cite2','readbowl1','cite1','readbowl4','cite0','offerbowl','auctionbowl'].map(k=>'library:'+k),
    desk,p('themeStand opencakes'),table,p('meetferry private givecakes'),route('arStacks libHall still'),'rest','rest',p('clerkferry')],
    check:c=>c.done('library:doubt')&&c.done('archive:visitferry')&&!c.has('cloth')},
  {name:'One public question',steps:[foyer,sellNames,p('meetfather betrayguest meetsister bond private')],
    check:c=>c.f.expelled.length===1&&c.f.deposit.sister===9&&c.count('coin')===31},
  {name:'An introduction travels with the same book',steps:[loan,p('meetfather betrayguest meetboy refersister decline refersister givecloth')],
    check:c=>c.f.vouched.boy==='sister'&&!c.f.deposit.boy&&c.f.visits.boy.book===c.f.visits.sister.book},
  {name:'A confidence already heard',steps:[foyer,sellNames,p('meetfather private betrayguest')],
    check:c=>c.f.expelled.includes('father')&&c.count('coin')===54},
  {name:'Yesterday’s confidence',steps:[confidence,slander,route('ink still libHall arStacks arTable'),p('bond giveprint')],
    check:c=>c.f.deposit.reporter===9&&c.f.visits.reporter.book==='print'},
  {name:'The clerk’s share',steps:[confidence,p('giveprint'),slander,'rest','go:ink',p('clerkreporter')],
    check:c=>c.done('archive:visitreporter')&&!c.has('ink')},
  {name:'A plain wrapper',steps:[confidence,p('copyprint'),slander,'rest','rest','rest','go:ink',p('visitreporter')],
    check:c=>c.done('archive:visitreporter')&&c.has('ink')},
  {name:'Elver throws the book',steps:[firstLie,p('betrayguest')],check:c=>c.f.expelled.includes('reporter')&&c.done('archive:dealer')},
  {name:'Elver asks a price for silence',steps:[firstLie,p('bond private')],check:c=>c.f.deposit.reporter===9&&c.f.heard.includes('reporter')},
  {name:'A remembered passage',steps:[foyer,p('shelfletters opencloth openempty'),table,p('meetsister private fetchAsk givecloth')],check:c=>c.f.visits.sister.book==='cloth'},
  {name:'An old favourite comes back to hand',steps:[foyer,p('themeAsk opencloth openstreet opencloth aisle opencakes'),table,p('meetsister private fetchAsk givecloth')],
    check:c=>c.f.visits.sister.book==='cloth'&&c.f.read.length===3&&c.f.read.at(-1)==='cloth'},
  {name:'Miro writes in the margin after the parting',steps:[foyer,p('shelfletters opendelay opencloth'),'go:libHall',
    ['casebowl','readbowl0','cite2','readbowl1','cite1','readbowl4','cite0','printrelease'].map(k=>'library:'+k),
    desk,table,'rest','rest',p('meetfather private fetchWait readdelay')],
    check:c=>c.done('library:release')&&c.f.comments.join()==='delay'&&c.f.read.length===2},
  {name:'A veteran recognises a deserter',steps:['path:past','path:pastsiege',foyer,cellar,p('enter pin')],check:c=>c.f.pins[0]==='olive'},
  {name:'A singer under the bath',steps:['path:past','path:pastcourt',foyer,cellar,p('enter pin')],check:c=>c.f.pins[0]==='fly'},
  {name:'Photographs on the cylinder',steps:[nine,p('shaft'),'wear:arWeight'],check:c=>c.done('archive:shaft')&&c.done('archive:cutlash')},
  {name:'A price on a writer',steps:[foyer,cellar,p('enter boxlash blackfly pin blackgone pin runlash'),street,p('betray')],check:c=>c.done('archive:blood')},
  {name:'An interpreter in two editorial offices',steps:[start,study('bank'),route('arStacks libHall still'),live('bank'),
    route('court free vine'),live('bank'),'go:green',live('bank'),route('woods fen under still libHall'),
    'library:casewell','library:correspondwell',route('still ink pressRoom'),'press:start','go:ink','press:askbath','go:pressRoom',
    'press:compose','press:filevotes','press:usesole','press:usebath','press:translate','press:print','rest'],
    check:c=>c.done('press:votes')&&c.state.flags.press.burn.length===0&&c.state.flags.library.pins.well[1]===8&&c.done('library:reportwell')},
  {name:'Seat at the quay',steps:[foyer,reading('sister'),p('themeAsk opencloth mark'),table,p('givecloth'),desk,
    'rest','rest',route('libHall still court free quay'),p('visitsister')],check:c=>c.done('archive:visitsister')&&c.has('rope')},
  {name:'Three reading circles',steps:[foyer,reading('sister'),p('themeMake openlamp'),table,p('givelamp'),desk,
    reading('father'),p('index themeWait openstone'),table,p('givestone'),desk,
    reading('ferry'),p('index themeStand opencakes'),table,p('givecakes'),desk,'rest','rest',route('libHall still'),
    p('visitferry'),route('court free quay'),p('visitsister'),'go:market',p('visitfather')],check:c=>c.has('arBell')&&c.done('archive:listeners')},
  {name:'A private copy for Elver',steps:[route('green'),'spin',route('market quay free spire ink pressRoom'),'press:start',
    route('ink still libHall arStacks'),reading('reporter'),p('themeNotice openprint'),table,p('copyprint'),desk,
    'rest','rest','rest',route('libHall still ink'),p('visitreporter')],check:c=>c.done('archive:visitreporter')},
  {name:'Read and write back',steps:[start,p('studybank lesson word3 word3 primer supply lose'),venues,route('under still libHall arStacks arEar'),
    p('studybank'),route('arStacks libHall still'),p('daybank'),answer,'wear:arLexicon'],
    check:c=>c.done('archive:translator')&&course.every(l=>c.done('archive:'+l))&&c.f.paid.bank>0&&c.trait('speech')>=2},
  {name:'A spring book',steps:['go:green','spin','go:inn',bond,route('arStacks libHall still under fen'),p('almanac')],
    check:c=>c.has('herb',3)&&c.trait('wild')===1&&c.trait('craft')===1&&c.trait('focus')===2},
  {name:'All shelves',steps:[foyer,Object.entries(books).flatMap(([s,[,rows]])=>[
      p('shelf'+s),rows.map(([id])=>p('open'+id)),p('index')
    ]),'wear:arDesk'],
    check:c=>c.f.read.length===catalogue.length&&c.done('archive:full')&&c.wears('arDesk')}
]
