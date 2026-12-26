const arrive=['go:green','go:market','buy:herb','go:quay','go:free','go:spire','go:supperKitchen','supper:open']
const run=s=>s.split(' ').map(x=>'supper:'+x)
const link=(k,d)=>run('host seat'+k[0]+' seat'+k[1]+' begin dish'+d+' pass'+k[0]+' pair'+k+' end')
const build=[link('01','toast'),link('14','rice'),link('45','fruit'),link('57','soup'),link('37','soup'),link('36','rice'),link('34','fruit')]
const send=(i,p,x='')=>run('job'+i+' '+[...p].map(v=>'to'+v).join(' ')+(x?' extra pack'+x:'')+' send')
const room=[arrive,build,run('window'),send(0,'01'),send(1,'0143'),send(2,'0145'),send(3,'0143','bread'),send(4,'014573'),send(5,'0145736'),send(6,'0145736','herb')]
const solo=(i,d,id)=>run('host seat'+i+' begin dish'+d+' pass'+i+' hear'+i+' end visit'+i+' look2 help'+id)
const gala=(k,seats,hear)=>run('gala'+k+' '+[...seats].map(x=>'seat'+x).join(' ')+' begin '+[...hear].map((x,i)=>'lead'+seats[i]+' hear'+x).join(' ')+' end')
const theatre=['go:green','go:vine','go:feastHouse','feast:sign','feast:seat0','go:feastHearth','feast:addbread','feast:addfeastCurd','feast:cookfire','feast:serve','go:feastRange','feast:play0','feast:beat0','feast:beat1','feast:curtain']
const plate=(m,a,b)=>['go:feastHearth','feast:add'+a,'feast:add'+b,'feast:cook'+m,'go:feastRange','feast:copy']
const script=['feast:compose',plate('ice','feastFig','feastGrape'),plate('pot','fish','herb'),plate('fire','bread','feastCurd'),{id:'feast:title',answer:'Young Comets'},'feast:premiere',...[...'01121220210'].map(x=>'feast:beat'+x),'feast:curtain']
const toCity=['go:feastHearth','go:feastHouse','go:vine','go:free','go:spire','go:supperKitchen']
export const tests=[
 {name:'Stage the original on tour',steps:[theatre,script,toCity,'supper:open',gala('rise','0164','006'),gala('tour','0124','001'),['go:spire','go:free','go:vine','go:feastHouse','go:feastHearth','go:feastRange'],'feast:tourFee','feast:play1','feast:chorus'],check:c=>c.done('supper:tour')&&c.done('supper:rise')&&!c.has('supperBill')&&c.has('feastCurd',2)},
 {name:'Launching party',steps:[arrive,link('01','toast'),gala('launch','0127','000'),'wear:supperBoat',run('window job0')],check:c=>c.f.plan.boat},
 {name:'New line mid-plan',steps:[arrive,link('01','toast'),run('window job0 to1 gap meet4 dishrice pass1 pair14 end to4 send')],check:c=>c.done('supper:lis')&&c.f.lines.includes('14')},
 {name:'First guests',steps:[arrive,link('01','toast'),run('visit1 look4 helpirons'),'wear:supperIrons'],check:c=>c.trait('speed')&&c.f.lines.includes('01')&&c.f.invited.length===2},
 {name:'Kitchen key',steps:[arrive,solo(0,'soup','bench'),solo(1,'toast','boiler'),solo(2,'toast','shop'),solo(3,'fruit','quilt'),solo(4,'rice','stone'),solo(5,'fruit','catch'),solo(6,'rice','tour'),solo(7,'soup','glaze')],check:c=>c.has('supperKey')&&c.has('corePerch',2)&&c.has('supperTile')},
 {name:'Five at table',steps:[arrive,run('host seat0 seat1 seat2 seat3 seat5 begin dishtoast pass0 pair01 dishfruit pass2 pair35 end')],check:c=>c.has('supperPicnic')},
 {name:'Ninth window',steps:[room,run('up breakfast down')],check:c=>c.done('supper:room')&&c.has('supperHarness')&&c.has('supperPicnic')},
 {name:'Imported bread',steps:[arrive,run('host seat0 seat2 begin bag dishbread pass0 pair02 end')],check:c=>c.count('bread')===1&&c.f.invited.length===2}
]
