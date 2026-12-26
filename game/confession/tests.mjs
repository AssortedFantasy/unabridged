const script=s=>s.split(/\s+/).filter(Boolean).map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('!')?k.slice(1):'confession:'+k)
const start='@green @market @quay @free @spire @brass @confessionRoom take '
const quick='callm callm calln bench fileshift filesame seal '
const murder='callm callm calln bench filelife filesame seal '
const free='calln mix mixcut calln bench filefree filesame seal '
const cam=(s,...p)=>'cam '+[...s].map(k=>'stroke'+k).join(' ')+' '+p.map((j,i)=>'lap'+(i+1)+' edit'+j+' stroker').join(' ')+' roll '
const first=k=>cam('pdr'+k)+'replytruth '
const second=k=>cam('ddp'+k,2,4,3)+'replynone '
const third=k=>cam('dp'+k+k,4,3,2)
const full=(s,a,b,d)=>start+s+first(a)+second(b)+third(d)
const test=(name,s,check)=>({name,steps:script(s),check})
export default [
  test('A confidence broken after supper',full(murder,'b','w','w')+'replywitness tablen tablem tables leave landing archive shelfm readperfect calln calls down roof repairn',
    c=>c.f.company&&c.f.amends.length===3&&c.f.leave.includes('n')&&!c.f.lost.includes('n')),
  test('The operator puts the last two words back',start+murder+cam('drpw')+'replylie '+cam('ddpb',2,4,3)+'replysid '+third('b')+
    'replywalk tables leaks testify caseproof landing @brass @spire @free @court hearing',
    c=>c.f.onAir==='sid'&&c.done('confession:testify')&&c.done('confession:ban')&&c.count('coin')===12&&c.count('confessionBootleg')===1),
  test('Another affidavit does not silence the witness',full(murder,'b','b','w')+'replywitness leaks testify depose',
    c=>c.done('confession:correction')&&c.has('confessionCuff')&&!c.has('confessionBootleg')),
  test('Selling a call leaves an actual copy',full(quick,'b','w','b')+'replyown jobsky landing @brass @clock @sky answerjob1',
    c=>c.has('confessionBootleg')&&c.f.clients.sky==='copy'),
  test('A voice goes to court',full(murder,'b','w','w')+'replywitness depose caseproof tablem tables tablen leave leaks landing @brass @spire @free @court hearing',
    c=>c.done('confession:ban')&&c.has('confessionPlease')&&c.done('confession:table')&&c.has('confessionBootleg',3)),
  test('Two silences for a shop',full(quick,'b','w','b')+'replyown jobsky landing @brass @clock @sky answerjob0 @clock @brass @confessionRoom down roof collectjob',
    c=>c.done('confession:own')&&c.f.clients.sky==='safe'),
  test('A funeral under the drying lines',full(free,'h','h','h')+'replylet ritepear caseproof',
    c=>c.done('confession:free')&&c.done('confession:funeral')&&!c.f.leaks),
  test('A second wind',full(quick,'b','b','b')+'replywalk landing @brass @clock travelclock @sky @fell travelfell @woods travelwoods @fell @sky @clock @brass @confessionRoom down roof homeaway',
    c=>c.maxHp>=25&&c.done('confession:walk')),
  test('A confidence and the second spindle',start+'calls calln calls pickfirst callm calln mix mixseed calln askn archive shelfn readlesson',
    c=>c.f.leave.includes('n')&&c.f.lost.includes('n')===false),
  test('Transfer the inheritance, then melt the records',start+
    'calls calln calls calls calln calls calln archive shelfs readturn calln archive shelfn readbills calln mix mixseed bench fileowner filesame seal jig '+
    first('w')+'cam stroked stroked strokep strokeb auto roll replynell cam stroked strokep strokeh strokeh auto roll replylet destroy ritecoat',
    c=>c.done('confession:owner')&&c.f.negative==='melt'&&!c.has('confessionBox')&&c.f.affidavit),
  test('Charge the pianist with his permission',start+
    'calls calls callm calln mix mixbleed calls asks archive shelfm readline calls archive shelfn readnoise calln bench filelife filehouse seal',
    c=>c.done('confession:house')&&!c.f.lost.includes('s')),
]
