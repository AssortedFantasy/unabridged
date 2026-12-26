const gate=['go:green','go:market','go:quay','go:free','go:spire','go:derbyRoof']
const d=(...a)=>a.map(x=>'derby:'+x)
const race=(n,s)=>d('heat'+n,...Array.from(s,x=>'ring'+x))
const open=[race(0,'012201'),race(1,'2331201'),race(2,'3221300'),race(3,'10123320')]
const pea=[d('cup0'),race(4,'01223310'),race(5,'11232300'),race(6,'23201130')]
const souls=[d('cup1'),race(7,'00311322'),race(8,'00131232'),race(9,'13123002'),race(10,'00113232')]
const tavern=[gate,'go:derbyKettle',d('racecard','back2','slip21','back2','slip2','turn','photo')]
const post=(i,s)=>d('post'+i,...Array.from(s,x=>'chime'+x))
const stairs=[gate,open[0],'go:derbyLoft',d('tostair'),post(0,'02'),post(1,'011120'),post(2,'111220'),post(3,'00202')]
const supper=[post(4,'12203302'),post(5,'311202112')]
const relays=['0113222320021110','0321132220111002','2301030021101212','2121101013020302','0113200222011013','0201132223211010']
const flight=(k,s)=>[d('launch'+k),...s.match(/../g).map(([j,i])=>[c=>'derby:'+(c.f.night.pick==j?'airhelp':'carry'+j),'derby:air'+i])]
const ranch=['go:green','go:market','go:pass','go:ranchYard','ranch:buyred','go:ranchChalk']
const redDog=['sse','swssww','wswnnn'].map((s,i)=>['ranch:drove'+i,...Array.from(s,k=>'ranch:sweep'+k)])
const chalkRoad=['go:ranchYard','go:pass','go:market',...gate.slice(2)]
const returnRoad=['go:spire','go:free','go:quay','go:market',...ranch.slice(2,4),'go:ranchChalk']
const hear=s=>d('hearing',...Array.from(s,i=>'witness'+i),s.length===2?'quiet':'publish')
const licensed=[tavern,d('racecard','turn','photo','book'),...['012','012','02','03'].map(s=>d(...Array.from(s,i=>'quote'+i),'settle'))]
export const tests=[
  {name:'Sell an uncertain forecast after six bells',steps:[gate,'go:derbyKettle',d('racecard','back2','slip21','turn','sell0','photo')],
    check:c=>c.f.net===2&&!c.f.forecasts&&c.count('coin')===14},
  {name:'Pass a letter from a borrowed pigeon',steps:[gate,open[0],'go:derbyLoft',d('tostair'),post(0,'02'),d('party','seat1','flier6','closeparty','post1','chime2','erase','quitpost')],
    check:c=>c.f.party[1]===6&&c.f.opened},
  {name:'Unpick all three official results',steps:[gate,open[0],open[1],'go:derbyKettle',hear('01'),hear('135'),hear('45'),d('racecard','back3','slip3','turn','photo')],
    check:c=>c.has('derbySlate')&&c.done('derby:terms')&&c.done('derby:ruling')&&c.f.net===0},
  {name:'The other bench',steps:[gate,open[0],open[1],'go:derbyKettle',hear('025'),hear('35'),hear('124')],
    check:c=>c.done('derby:justice')},
  {name:'The sky barley loan',steps:[ranch,redDog,chalkRoad,d('night'),flight(0,relays[0]),d('roof'),returnRoad,'ranch:sky0',chalkRoad,'go:derbyLoft',d('pair10','keep0','rear0')],
    check:c=>c.done('ranch:roof')&&c.f.coop[0].gift===10&&!c.has('derbyPacket')},
  {name:'A gate beneath every bed',steps:[stairs,d('stock','lane'),'ranch:buyred','go:ranchChalk','ranch:schoollane'],
    check:c=>c.at==='derbyStair'&&c.done('ranch:yard')},
  {name:'The express beaten six ways',steps:[gate,open[0],open[1],pea,d('night'),...relays.map((s,k)=>flight(k,s))],
    check:c=>c.done('derby:lastcart')&&c.has('derbySleeve')},
  {name:'Supper at the long table',steps:[stairs,d('mill','apart','stock'),supper,d('privacy'),post(6,'1200002012'),post(7,'0210002021112')],
    check:c=>c.has('derbyChair')&&c.done('derby:lane')},
  {name:'The public seating',steps:[stairs,d('cook','partners','market','milking'),supper,d('public','fromstair'),'go:derbyRoof',open[0]],
    check:c=>c.has('bread',3)&&c.done('derby:grandstand')},
  {name:'The kettle pays twice',steps:tavern,check:c=>c.has('derbyGlass')&&c.f.singles===1&&c.f.net>0},
  {name:'Kett lends you the pencil',steps:licensed,
    check:c=>c.has('derbyPencil')},
  {name:'Sunday window honours a book after leaving',steps:[licensed,d('sunday','quote0','drawbook'),'go:derbyRoof','go:derbyKettle','derby:paybook'],
    check:c=>!c.f.bank&&c.f.winner.includes('Sunday book')&&c.count('coin')===20+c.f.net},
  {name:'Buy out the pea union before the last two bells',steps:[licensed,d('sunday','quote1','drawbook','settleEarly1','paybook')],
    check:c=>!c.f.bank&&c.f.winner.includes('-1 coin')&&c.count('coin')===20+c.f.net},
  {name:'Moss takes back a note',steps:[gate,d('heat0','ring0','ring2','undo','cards','help','ring1','ring2','ring2','ring0','ring1')],
    check:c=>c.done('derby:first')&&c.f.best[0].y===40},
  {name:'Racing with the union',steps:[gate,open,pea,souls],check:c=>c.has('derbyClock')&&c.has('derbySilks')&&c.has('derbyCup')},
  {name:'Three generations down the tiles',steps:[gate,...Array.from({length:3},(_,i)=>['go:derbyLoft',i===2?d('pan'):[],d('pair1','teach','keep0','rear'+i),'go:derbyRoof',race(0,'012201')])],
    check:c=>c.done('derby:dynasty')&&c.has('derbyBand')}
]



