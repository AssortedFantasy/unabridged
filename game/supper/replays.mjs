const arrive=['go:green','go:market','buy:herb','go:quay','go:free','go:spire','go:supperKitchen','supper:open']
const run=s=>s.split(' ').map(x=>'supper:'+x)
const link=(k,d)=>run('host seat'+k[0]+' seat'+k[1]+' begin dish'+d+' pass'+k[0]+' pair'+k+' end')
const build=[link('01','toast'),link('14','rice'),link('45','fruit'),link('57','soup'),link('37','soup'),link('36','rice'),link('34','fruit')]
const send=(i,p,x='')=>run('job'+i+' '+[...p].map(v=>'to'+v).join(' ')+(x?' extra pack'+x:'')+' send')
const room=[arrive,build,run('window'),send(0,'01'),send(1,'0143'),send(2,'0145'),send(3,'0143','bread'),send(4,'014573'),send(5,'0145736'),send(6,'0145736','herb')]
const twice=(i,a,b)=>['rest','rest','rest',run('window twice'+i+' '+[...a].map(v=>'to'+v).join(' ')+' switch '+[...b].map(v=>'to'+v).join(' ')+' dispatch')]
const solo=(i,d,id)=>run('host seat'+i+' begin dish'+d+' pass'+i+' hear'+i+' end visit'+i+' look2 help'+id)
const gala=(k,seats,hear)=>run('gala'+k+' '+[...seats].map(x=>'seat'+x).join(' ')+' begin '+[...hear].map((x,i)=>'lead'+seats[i]+' hear'+x).join(' ')+' end')
const theatre=['go:green','go:vine','go:feastHouse','feast:sign','feast:seat0','go:feastHearth','feast:addbread','feast:addfeastCurd','feast:cookfire','feast:serve','go:feastRange','feast:play0','feast:beat0','feast:beat1','feast:curtain']
const plate=(m,a,b)=>['go:feastHearth','feast:add'+a,'feast:add'+b,'feast:cook'+m,'go:feastRange','feast:copy']
const script=['feast:compose',plate('ice','feastFig','feastGrape'),plate('pot','fish','herb'),plate('fire','bread','feastCurd'),{id:'feast:title',answer:'Young Comets'},'feast:premiere',...[...'01121220210'].map(x=>'feast:beat'+x),'feast:curtain']
const toCity=['go:feastHearth','go:feastHouse','go:vine','go:free','go:spire','go:supperKitchen']
const boarder=(i,method)=>['feast:seat'+i,'go:feastHearth','feast:ask','feast:prepare','feast:cook'+method,'feast:serve','go:feastHouse','feast:bed']
export const tests=[
 {name:'Second supper',steps:[arrive,link('01','toast'),run('host again begin dishtoast pass0 news01 end')],check:c=>c.has('oil')&&c.f.news.includes('01')},
 {name:'Two breakfasts at once',steps:[room,link('67','soup'),link('13','rice'),link('07','soup'),link('27','fruit'),link('46','rice'),twice(0,'0145','7362'),twice(1,'0143','5762'),twice(2,'5413','2760'),twice(3,'5462','1073')],check:c=>c.has('supperBell')&&c.f.shifts.length===4},
 {name:'Land yacht',steps:[arrive,link('07','soup'),run('walks day07'),'go:spire','go:free','go:quay','go:coast','go:rim',run('join snack load1 load2 load4 roll freight'),'wear:supperCart','supper:ride'],check:c=>c.at==='spire'&&c.done('supper:day07')},
 {name:'Travelling moon',steps:[arrive,link('16','rice'),run('walks day16'),'go:spire','go:free','go:vine','go:green','go:woods','go:fell','go:sky',run('join snack cord1 cord2 cord3 cord4 act cord0 cord3 cord4 act cord2 cord3 act house')],check:c=>c.has('supperMoon')},
 {name:'Royal supper',steps:[arrive,link('24','fruit'),run('walks day24'),'go:spire','go:free','go:court',run('join snack ask0 ask2 ask3 private shared')],check:c=>c.f.trips[24]==='proof'},
 {name:'A late witness',steps:[arrive,link('24','fruit'),run('walks day24'),'go:spire','go:free','go:court',run('join snack ask0 ask3 private elsewhere join ask2 shared')],check:c=>c.f.trips[24]==='proof'&&!c.done('supper:carver')},
 {name:'The carver on the mail road',steps:[arrive,link('24','fruit'),run('walks day24'),'go:spire','go:free','go:court',run('join snack call cancelOrder'),
   'go:free','go:vine','go:feastHouse','feast:sign',boarder(7,'fire'),'feast:favor0','rest','rest','feast:laundry',
   boarder(4,'pot'),'feast:pledge4','rest','rest',boarder(1,'pot'),'feast:pledge1','rest','rest',
   'go:feastHearth','feast:addfeastFig','feast:addfeastGrape','feast:cookice','feast:pack','go:feastHouse',boarder(7,'pot'),'feast:pledge7'],
   check:c=>c.done('supper:carver')&&c.done('feast:round')&&!c.has('feastLunch')},
 {name:'Hot springs',steps:[arrive,link('35','fruit'),run('walks day35'),'go:spire','go:free','go:vine','go:green','go:woods','go:fell','go:red',run('join snack look ring soak question shell bowl cream')],check:c=>c.has('supperSalve',3)},
 {name:'Stage the original on tour',steps:[theatre,script,toCity,'supper:open',gala('rise','0164','006'),gala('tour','0124','001'),['go:spire','go:free','go:vine','go:feastHouse','go:feastHearth','go:feastRange'],'feast:tourFee','feast:play1','feast:chorus'],check:c=>c.done('supper:tour')&&c.done('supper:rise')&&!c.has('supperBill')&&c.has('feastCurd',2)},
 {name:'Launching party',steps:[arrive,link('01','toast'),gala('launch','0127','000'),'wear:supperBoat',run('window job0')],check:c=>c.f.plan.boat},
 {name:'New line mid-plan',steps:[arrive,link('01','toast'),run('window job0 to1 gap meet4 dishrice pass1 pair14 end to4 send')],check:c=>c.done('supper:lis')&&c.f.lines.includes('14')},
 {name:'First guests',steps:[arrive,link('01','toast'),run('visit1 look4 helpirons'),'wear:supperIrons'],check:c=>c.trait('speed')&&c.f.lines.includes('01')&&c.f.invited.length===2},
 {name:'Kitchen key',steps:[arrive,solo(0,'soup','bench'),solo(1,'toast','boiler'),solo(2,'toast','shop'),solo(3,'fruit','quilt'),solo(4,'rice','stone'),solo(5,'fruit','catch'),solo(6,'rice','tour'),solo(7,'soup','glaze')],check:c=>c.has('supperKey')&&c.has('corePerch',2)&&c.has('supperTile')},
 {name:'Five at table',steps:[arrive,run('host seat0 seat1 seat2 seat3 seat5 begin dishtoast pass0 pair01 dishfruit pass2 pair35 end')],check:c=>c.has('supperPicnic')},
 {name:'Ninth window',steps:[room,run('up breakfast down')],check:c=>c.done('supper:room')&&c.has('supperHarness')&&c.has('supperPicnic')},
 {name:'Imported bread',steps:[arrive,run('host seat0 seat2 begin bag dishbread pass0 pair02 end')],check:c=>c.count('bread')===1&&c.f.invited.length===2}
]
