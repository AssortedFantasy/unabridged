import {balanceScene} from './balance.mjs'
const go='go:green go:market go:quay go:free go:court go:gaolSteps'.split(' ')
const g=s=>s.trim().split(/\s+/).map(k=>k[0]==='@'?'go:'+k.slice(1):k[0]==='!'?k.slice(1):'gaol:'+k)
const trial=(name,s,check)=>({name,steps:[go,g(s)],check})
const hide='inside corrupt silver silver silver hide close'
const head='spy toYard square work '+hide
const loft=head+' toWash swipe inside shop makeline close toMill swipe toYard swipe inside shop makehook close toMill hatch toLoft chain toBelly lead'
const door=loft+' dial pull0 pull0 pull0 pull2 turn'
const lower=' door '+hide+' dial zero cool pull0 pull1 pull1 land '
const tank='convict '+hide+' toYard swipe toMill swipe toYard toMess swipe inside import spoon inside shop makelamp makehook close drain toTank pipe'
const walk=(k,s)=>'cup'+k+' '+[...s].map(ch=>'link'+(ch==='h'?'h':(ch===ch.toUpperCase()?'e':'p')+ch.toUpperCase())).join(' ')+' sip '
const red='@gaolHouse @gaolMosaic porcelain '+walk('red','NEEEsseseeeW')
const dog=walk('dog','neeeseeWWssswww')
const rope=walk('rope','ESEEEENNwsswww')
const town=red+dog+rope+'hourdog keepHour hourrope keepHour '+walk('pall','SheeenneESSwwwwnnw')
export default [
  trial('tenants in the table',town+'deedborough cupTable',c=>c.done('gaol:house')&&c.has('gaolMug')&&c.f.cups.time===5),
  trial('paint a way through the dog',red+dog+walk('gate','EEEEEESWNESswwsswwwEEE')+'@gaolHouse @gaolSteps convict teaTime toYard toGate tooth',c=>c.done('gaol:waytooth')&&c.at==='gaolHouse'&&c.f.cups.time===1),
  trial('a new life and the old address',red+rope+'@gaolHouse @gaolSteps @court @free @quay findrope @free @court @gaolSteps @gaolHouse @gaolMosaic hourrope bothHour',c=>c.f.cups.time===0&&c.f.goods.line===4),
  trial('whistle and wheel',red+'cupwheel linkeS reverse saucer '+walk('wheel','SEEhEEsswWNNEEESENWWseenn')+walk('sky','Esseeeeeennnnw')+'hourwheel keepHour hoursky keepHour',c=>c.f.cups.time===3),
  trial('Over the heads of the night porters','convict toYard meetT swipe helpT joinT toMill swipe toYard toCell flue toFlue nails toWash sink toFlue toCell !rest !wait !wait !wait toFlue toWash cart',c=>c.at==='free'&&c.f.out.T==='cart'&&c.f.open.nails&&c.f.pledge.T==='secret'),
  trial('valise','spy inside corrupt silver close toYard swipe toWash swipe inside parcelwork exportgaolCane close out !wear:gaolCane',c=>c.trait('haul')>=2),
  trial('paid','convict piece piece piece release',c=>c.done('gaol:served')),
  trial('visitation',head+' out swear lawdoors',c=>c.f.law.doors),
  trial('charter',loft+' inside market club borrow expose close out swear lawcount lawdoors lawpay raid',c=>c.has('gaolSeal')&&c.at==='gaolGate'),
  trial('factor','spy '+hide+' toYard toBook swipe toYard toMess swipe inside market parcel close toYard swipe toMill swipe toYard !rest inside market parcel close out @gaolHouse cash',c=>c.has('gaolEye')&&c.has('coin',14)),
  trial('suspicion','convict toWash swipe swipe swipe',c=>c.at==='gaolCell'&&c.f.heat===1),
  trial('night watch','convict piece piece toWash work work toCell !rest release',c=>c.done('gaol:served')),
  trial('notary','spy '+hide+' toYard toMill meetM toBook swipe toMill helpM toBook deed out argueM @gaolHouse homeM @gaolSteps @court @free nextM',c=>c.has('gaolGap')),
  trial('caught','convict toWash !rest',c=>c.at==='gaolCell'&&c.f.cash===1),
  trial('descent',door+' marshal'+lower+'road1 lure road0 road2 road1 road2 road0',c=>c.has('gaolLink')&&c.f.out.M),
  trial('three landing parties without blind hours',loft+' return '+hide+' meetT helpT joinT toYard toMill toLoft toBelly dial pull0 pull0 pull0 pull2 turn camp0 camp1 camp2 door dial zero cool pull0 pull1 pull1 land lure lure',c=>c.f.wave.tricks===0&&c.f.camp.length===3),
  trial('the price of a year',loft+' return '+hide+' toMess swipe toYard toBook swipe toYard toMill swipe toLoft toBelly inside desk makemould close cast dial pull0 grease',c=>c.f.cover===3&&c.f.friction===0&&c.f.dials[0]===1),
  trial('the quarry before the mill',door+' marshal'+lower+'ward1 ward4',c=>balanceScene(c).includes('quarry lift: 2 places')),
  trial('grey coats over the cradles',door+' marshal'+lower+'ward1 beside5 split beside3 road0 road1 hold hold road2 lure road0 road1',c=>c.done('gaol:descent')&&c.has('gaolLink')),
  trial('little people',loft+' dial pull0 pull0 pull0 pull0 cool wake close out @gaolHouse !rest hearing years @gaolSteps spy',c=>c.done('gaol:farm')&&c.f.safe>c.hour),
  trial('pipe',tank+' empty ride mine viamine return out',c=>c.done('gaol:waymine')),
  trial('spillway',tank+' fill inside shop makefloat close ride dive',c=>c.done('gaol:waydive')),
  trial('washing','convict toYard meetT swipe helpT joinT toWash sink '+hide+' cart @court @gaolSteps @gaolHouse',c=>c.done('gaol:rescue')&&c.f.out.T),
  trial('a pardon after the pilot has moved','convict toYard meetT swipe helpT joinT '+hide+' toMess swipe toYard toBook swipe inside desk makeblank close toYard toWash list cart @quay @market !buy:cloth @quay @free @court @gaolSteps @gaolHouse homeT @gaolSteps argueT',c=>!c.f.claims.T&&c.f.after.T==='settled'&&c.state.log.at(-1).text.includes(c.place('quay').name)),
  trial('heather','convict '+hide+' toYard toMill swipe toYard swipe toWash swipe inside shop makehook makehook makeline close toMill hatch toLoft toShelf rope',c=>c.at==='fell'),
  trial('sky','spy '+hide+' toYard toMill swipe toYard swipe toWash swipe inside shop makehook makekite close toMill hatch toYard !rest !rest toMill toLoft toShelf kite',c=>c.at==='sky'),
  trial('guard','spy toMess meetB toYard toMill swipe toYard toMess helpB joinB '+hide+' toCell toWash swipe inside desk makecoat close toYard toGate army',c=>c.at==='court'&&c.f.out.B),
  trial('pass','spy '+hide+' toYard toBook swipe toYard toMess swipe inside import brass inside desk makeblank makepass close toYard !rest !rest toGate paper',c=>c.done('gaol:waypaper')),
  trial('ward','convict '+hide+' toYard toBook meetS toSick swipe toYard toWash swipe toYard toBook helpS joinS toYard toMess swipe inside desk makedrug makedrug close toSick death',c=>c.at==='still'&&c.f.out.S)
]




