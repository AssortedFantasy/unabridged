const a=(...steps)=>steps.map(x=>'aqueduct:'+x)
const to='go:aqueductOffice',row='go:aqueductRow',sea='go:aqueductSea'
const start=['go:green','go:market','go:quay','go:free','go:spire',to,...a('sign')]
const connect=a('line1','parent','fromSnow','pipe','useclay','back')
const open=[start,connect,...a('ring','crew','post0to0','back','ring')]
const skilled=[open,row,...a('school','visit0','shelf','row','visit2','bank','row','visit3','weir','row'),to]
export {a,to,row,sea,start,connect,open,skilled}
const strokes=(route,keys)=>a('launch'+route,...[...keys].map(k=>'oar'+({n:'north',s:'south',e:'east',w:'west',b:'brake',c:'coast'}[k])))
export const firstTrip=[skilled,sea,strokes('knock','nesennc')]
const family=[firstTrip,strokes('mother','enebeswnwe')]
const chain=[...a('raise'),strokes('chain','senesees')]
const latch=strokes('latch','ecesnwweesn')
// Screen both cloudy sources, branch the Folds intake off Jacks and
// reserve space in the trunk for Broth by bringing a crew to its back door.
export const design=[skilled,...a(
  'line0','pipe','useclay','back',
  'line3','pipe','useclay','back',
  'line4','parent','fromPickle','pipe','useclay','back',
  'line1','parent','via4','kit','fitbed','back',
  'line5','parent','via0','pipe','useclay','kit','fitvent','back',
  'crew','post0to-2','post1to5','back'
)]
const masters=[design,...a('ring','ring','ring','ring','ring'),row,...a('bonds','visit1','catch','row','visit4','drum','row'),to,
  ...a('line0','kit','fitbed','back','ring'),sea,strokes('knock','nesennc'),chain,row,...a('visit5','steam','row'),to]
const desk=(...ids)=>ids.map(k=>'fen:'+k)
const post=(loads,path)=>desk('mailletters',...loads.split(' ').map(x=>'load'+x),'maildesk','castpost',...path.split(' ').map(x=>'post'+x))
const highRoad=[firstTrip,to,'go:spire','go:free','go:quay','go:market','go:green','go:woods','go:fen','go:fenLock','go:fenLane','fen:slipway','go:fenSlip','fen:seedpost',
  post('onion','ford fair pool home'),desk('mailgrow','reedlot1','reedplant','reeddesk'),
  post('wage ferry','ford crane spit crane fair crane fair pool bell home'),
  desk('mailgrow','reedlot2','reedplant','reeddesk','mailfleet','hitch2','maildesk'),
  post('sky','sky rain school sea spit rain sky home'),'go:fenLane','fen:slipway']
export default [
  {name:'Nell keeps her route in a saved drawing when Fern trains',steps:[open,sea,strokes('knock','nesennc'),strokes('mother','enebeswnwe'),latch,...a('home'),to,...a('crew','post1to4','back','plans'),{id:'aqueduct:save0',answer:'Nell'},row,...a('school'),to,...a('read0')],check:c=>c.f.plan.crew[2]===4&&c.f.plan.crew[1]===-1},
  {name:'a living main from the fourth slip',steps:[highRoad,row,...a('root2'),to,...a('line4','parent','fromReed','back','ring')],check:c=>c.done('fen:airmail')&&c.f.reed.code==='LKOLOK'&&c.f.dry[4]===0},
  {name:'switch keel',steps:[highRoad,...a('launchmother','oareast','oarveer','recall','through')],check:c=>c.at==='fenLane'&&c.has('fenKeel')},
  {name:'holiday',steps:[masters,row,...a('visit2','joint','row'),to,...a('line0','pipe','useshell','back','line5','pipe','useelm','back','line3','pipe','useelm','back','line4','pipe','useshell','kit','fitstill','back','line1','pipe','useelm','kit','fitbare','back','crew','post0to-1','post1to-1','back','charter','holiday')],check:c=>c.f.holiday&&c.f.union},
  {name:'printing presses',steps:[masters,...a('line0','pipe','useshell','kit','fitbare','back','line5','kit','fitwheel','back','crew','post1to1','back','charter','power')],check:c=>c.f.power},
  {name:'register',steps:[design,...a('charter','register')],check:c=>c.has('aqueductSlate')},
  {name:'economy',steps:[design,row,...a('visit2','joint','row'),to,...a('line3','pipe','useelm','back','line1','pipe','useelm','back','line5','pipe','useelm','back','charter','cheap')],check:c=>c.f.cheap},
  {name:'every climate',steps:[design,...a('ring','ring','ring','ring','ring','ring'),row,...a('keys')],check:c=>c.f.clear===6&&c.has('aqueductKey')},
  {name:'house on the eel run',steps:[family,latch,chain,strokes('choir','seencwnnsewsec'),...a('run')],check:c=>c.f.end==='run'&&c.has('aqueductGlass')},
  {name:'sky source',steps:[family,chain,...a('sky'),to,...a('line5','parent','fromRoof','kit','fitvent','back','ring')],check:c=>c.f.end==='sky'&&!c.f.dry[5]},
  {name:'third crew',steps:[family,latch,...a('home'),to,...a('crew','post2to4')],check:c=>c.f.plan.crew[2]===4},
  {name:'cup record',steps:[firstTrip,...a('raise','raise'),strokes('race','eneessnswwewnnnsss')],check:c=>c.done('aqueduct:cup')&&c.f.best===18},
  {name:'snow main',steps:open,check:c=>c.f.open&&c.f.proved[2]&&c.f.proved[0]&&c.f.proved[3]&&c.f.wins===2},
  {name:'horse at the trough',steps:skilled,check:c=>c.f.project[3]==='weir'&&c.f.school},
  {name:'pressure break',steps:[start,...a('line1','parent','fromSnow','back','ring'),row,...a('iris')],check:c=>c.f.iris&&c.f.lake===1&&c.f.dry[1]===1},
  {name:'arrears and the fever round',steps:[start,...a('crew','post0to0','back','ring','ring'),row,...a('visit0','relief')],check:c=>!c.f.dry.some(Boolean)},
  {name:'restore saved plan',steps:[start,connect,...a('plans'),{id:'aqueduct:save0',answer:'Sunday'},...a('reset','plans','read0','ring')],check:c=>c.f.wins===1&&c.f.book[0].name==='Sunday'},
  {name:'waxed yoke',needs:['fen'],steps:['go:green','go:woods','go:fen','go:fenLock','go:fenRafts','fen:cut','go:fenLock','go:fen','go:woods',...start,row,...a('wax')],check:c=>c.f.school&&!c.has('fenWax')}
]
