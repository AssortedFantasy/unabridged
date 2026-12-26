const test=(name,path,check)=>({name,steps:path.trim().split(/\s+/).map(x=>x.startsWith('@')?'go:'+x.slice(1):
 x.includes(':')||['rest','wait'].includes(x)?x:'mirror:'+x),check})
const start='@green @market @pass @ruin @glass @miStair look'
const man=start+' cover oath honest'
const penny=man+' @miBank mint'
const bridle=' writsaddle head tail strike head head head strike edge strike'
const purse=' writwages strike tail edge strike head strike head head strike'
const grave=' writfuneral tail strike head head head strike head head strike edge strike'
const horse=' drawer @miStair stable rideJob '+'222213144003'.split('').map(n=>'stride'+n).join(' ')+' appeal mare wish '
const vote='@miStair invite danceVeil wearSun danceFig dancePike wearHare danceReed draw'
const four=man+' @miBank bank numbers sale blamePike burn walkVeilhand kissVeil @miLodge salute call sal switch cut switch thrust switch ghost @miBar otter string open shoes @miFruit lace strike @miStair @miLodge drill @miStair @miFruit vote peaceFig switch @miBar switch @miBank peaceReed switch @miStair'
const duo=man+' @miFruit lace tithe vote @miBar otter string sink @miStair'
const river='down below rowbird rowalone rowdog rowbird rowbell rowalone rowbird friday cry turn returned up call'
const bedroom=duo+' invite danceFig wearHound danceVeil wearSun dancePike wearHare danceReed vanish pass'
const viol=start+' duck oath enemy switch @miBank bank numbers till blameReed blameFig bribe steal walkVeiltue kissVeil @miFruit lace float call @miBar chain @miFruit vote @miStair invite danceVeil wearSun danceReed dancePike danceFig loose @miBank trystVeil @miStair law21 swords @miBank loveVeil '
const winter='@miStair @miBar riskReed @miFruit saveFig @miStair switch '+river
export const tests=[
 test('Two witnesses in one coat',man+' @miBank bank numbers sale call switch till blamePike underwrite @miLodge @miBar otter string sink @miStair invite switch dancePike switch danceFig danceVeil danceReed claimPike',
   c=>c.f.insured&&c.f.defendant==='Pike'&&c.f.secrets.Pike&&c.f.heat===4),
 test('Caught in the payroll, invited back by Linn',penny+' writsaddle head head head head head head drawer @miLodge sleeve @miBank mint writsaddle purse5 strike receipt',
   c=>c.f.penny.sign.length===1&&c.f.penny.at===5&&c.f.penny.edges===2&&c.f.penny.hides===2),
 test('One hoofprint in water',penny+bridle+purse+' drawer @miStair stable rideTuesday stride2 cutRein yard stable hoofprint',
   c=>c.f.ride.rider==='Tuesday'&&c.f.ride.unhorse&&c.f.ride.step===0&&c.f.ride.shield===2),
 test('A letter after the parting',bedroom+' '+river+' movecitizen switch judge @miBank mint'+bridle+purse+horse+'pleapair postscript',
   c=>c.done('mirror:foal')&&c.done('mirror:citizen')),
 test('Gown’s post',penny+bridle+purse+horse+'pleapost yard wear:mirrorNight expressPike collectPost expressReed deliver collectPost expressPike deliver expressFig collectPost expressVeil deliver collectPost expressFig deliver freight',c=>c.has('mirrorNight')&&!c.has('mirrorGown')&&c.done('mirror:route')&&c.has('ink',2)),
 test('Both horses testify',penny+bridle+purse+horse+'pleapair',c=>c.has('mirrorSpur')&&c.has('mirrorNight')&&c.has('mirrorGown')&&c.done('mirror:appeal')),
 test('Back wages buy a mare',penny+bridle+purse+horse+'pleabuy',c=>c.has('mirrorGown')&&!c.has('mirrorNight')&&c.count('coin')===12),
 test('Three accounts and six friendly pockets',penny+bridle+purse+grave+' drawer slip @miLodge sleeve @miStair stableBoy alias @miFruit icing @miBar wetFeet',
   c=>c.f.aliases.length===6&&c.done('mirror:farthing')&&c.has('mirrorBox')),
 test('A soldier rides in','path:past path:pastsiege '+bedroom,c=>c.f.cabinet.includes('Pike')&&!c.f.cabinet.includes('Fig')),
 test('A clerk takes the same job','path:past path:pastcell path:trainguile path:takepalm '+bedroom,c=>c.f.cabinet.includes('Veil')&&c.f.nightWork==='cut'),
 test('No winter errands',bedroom+' '+river+' movecitizen switch judge',c=>c.done('mirror:citizen')&&!c.f.wins.Fig),
 test('Ink for the ferries after the parting',bedroom+' '+river+' movecitizen switch judge @miBar riskReed jobReed @miStair @miBank riskVeil reliefVeil jobVeil @miStair @miBar reliefReed',
   c=>c.f.relief.Reed&&c.f.relief.Veil&&!c.has('ink')&&!c.has('fish')&&c.f.wins.Reed==='risk'),
 test('Abolition and four seals',four+' call explain forgive papers '+vote.slice(9)+' @miBank trystVeil @miStair law01 law11 law21 forcePike forceReed giveFig audit pass @miBank loveVeil vowVeil @miLodge savePike @miBar riskReed @miFruit saveFig @miStair '+river+' movecitizen switch abolish @miBar ring ring @miStair @miBank visit',
   c=>c.done('mirror:free')&&c.done('mirror:union')&&c.done('mirror:winter')&&c.hp===20&&c.has('miBell')),
 test('The arrow and the passage',duo+' invite wearHound dancePike danceReed danceFig danceVeil cross hands @miLodge riskPike @miBank riskVeil @miFruit riskFig @miStair down below tame rowdog rowalone rowbell rowalone rowbird friday call switch returned up call movecitizen switch judge',
   c=>c.done('mirror:citizen')&&c.has('miDart')&&c.done('mirror:prince')),
 test('A perfect measure',duo+' invite danceFig wearHound danceVeil wearSun dancePike wearHare danceReed vanish law22 switch hands',
   c=>c.done('mirror:parliament')&&c.f.heat===0),
 test('Veil’s copy',viol+'vowVeil '+winter+' movecitizen switch judge',
   c=>c.done('mirror:citizen')&&c.f.vows.tue==='Veil'),
 test('A berth given back',viol+winter+' moveroad @miBank vowVeil @miStair switch judge',
   c=>c.done('mirror:citizen')&&!c.done('mirror:road')&&c.f.vows.tue==='Veil'),
 test('Cavalry and coffins',start+' point oath staff @miFruit lace float @miBar fake otter string sink @miFruit vote @miStair invite wearHound danceReed wearSun danceFig dancePike danceVeil loose law01 law11 swords @miLodge savePike @miBank saveVeil @miFruit saveFig @miStair '+river+' movewhole switch judge',
   c=>c.done('mirror:whole')),
 test('The voyage',start+' duck oath enemy @miFruit lace strike @miStair @miLodge rush @miBar otter string open @miFruit vote @miStair invite danceReed danceFig dancePike danceVeil loose swords @miLodge savePike @miBank saveVeil @miFruit saveFig @miStair '+river+' moveroad switch judge',
   c=>c.done('mirror:road')),
 test('Sworn to Linn',man+' @miLodge salute call sal switch parry switch thrust walkPikehand kissPike @miBar otter string sink @miStair invite dancePike veil danceFig danceVeil danceReed loose @miLodge trystPike @miStair swords @miLodge lovePike vowPike jobPike @miBank riskVeil jobVeil @miFruit saveFig jobFig @miBar riskReed jobReed @miStair '+river+' movecitizen switch judge @miLodge visit',
   c=>c.done('mirror:vowPike')&&c.has('iron')),
 test('An orchard',duo.replace('vote @miBar','vote walkFighand kissFig @miBar')+' invite danceFig wearHound dancePike wearSun danceVeil danceReed draw @miFruit trystFig @miStair hands @miFruit loveFig vowFig',
   c=>c.done('mirror:vowFig')&&c.f.witness),
 test('Separate errands',man+' switch @miBank switch @miFruit lace tithe vote switch @miStair @glass',
   c=>!c.f.tue&&c.f.solo.miBank===2&&c.at==='glass')
]
