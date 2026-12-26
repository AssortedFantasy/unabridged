const walk=['go:green','go:vine','go:orchard','go:legacyHouse']
const L=s=>s.split(' ').filter(Boolean).map(x=>'legacy:'+x)
const dip=s=>('Enter '+s+' Out').split(' ').map(t=>'legacy:deep'+t)
const visit=(i,what)=>'map ward'+i+' '+what+i+' home'
const span=(n,before={},answer=i=>i%2)=>Array.from({length:n},(_,i)=>L([before[i]||'','answer'+answer(i),i%4===3?'will heir0':'age'].join(' ')))
export const tests=[
  {name:'A place beside the stove',steps:[walk,L('startwright'),span(4,{0:visit(0,'lift')}),
    L('elder inviteBack home answer0 age elder seeWard0 home answer0 age elder little home answer1 age wake fires answer1 will heir0')],
    check:c=>c.f.customs.includes('fires')&&c.f.witnesses.includes(0)&&c.f.work===4&&c.f.book[0].died&&!c.f.oldTrade},
  {name:'Years of air',steps:[walk,L('startwright'),span(20),L('depths'),
    dip('Go4 Go5 Take'),dip('Go4 Go5 Take Go1 Go0'),L('open0 deepChoice1'),
    dip('Go1 Go2 Go3 Go7 Take Go3 Go2 Go1 Go0'),L('open1 deepChoice1'),
    dip('Go4 Go8 Go12 Go16 Take Go12 Breathe Go8 Go4 Go0'),L('open2 deepChoice0'),
    dip('Go4 Go5 Go9 Go10 Go11 Go15 Breathe Go14 Take Unbolt Ride'),L('open3 deepChoice0'),
    dip('Go4 Go5 Go9 Go10 Go11 Go15 Breathe Go19 Take Go18 Unbolt Ride'),L('open4 deepChoice1')],
    check:c=>c.has('legacyApple')&&c.done('legacy:five')&&c.f.free},
  {name:'After the flood',steps:[walk,L('startscribe'),span(20),
   [0,1,2,3,4,5].map(i=>L(visit(i,'find'))),
   [0,1,2,3,4,5].map(i=>L(visit(i,'share')))],
   check:c=>c.has('legacyDeed')&&c.done('legacy:common')},
  {name:'Rose leaves the will behind',steps:[walk,L('startwright'),span(4),L('book read0 invite home'),
    'go:orchard','go:vine','go:green','go:villageEnd',
    'start mile portKin0 portBag portAlone portKeep portwork portStand portroof portStand portfriend portStand portPlace portBed3'.split(' ').map(s=>'village:'+s),
    walk,L('book read0 returnLetter')],
    check:c=>c.done('village:mileKin0')&&c.has('corePaper',2)&&c.f.book[0].returned&&!c.f.kin},
  {name:'Threads under the lake',steps:[walk,L('startsound'),span(2),L(visit(0,'find'))],check:c=>c.f.map[0]==='hold'},
  {name:'The house crosses the bed',steps:[walk,L('startwright'),span(20,
    {0:visit(0,'lift'),1:visit(1,'lift')+' deck pair01 home',2:'deck extend home',3:visit(2,'lift'),4:'deck extend home '+visit(3,'lift'),5:visit(0,'raft')+' '+visit(4,'lift'),6:visit(1,'raft')+' '+visit(5,'lift')},()=>2)],
   check:c=>c.done('legacy:century')&&c.has('legacySpoon')&&c.done('legacy:dry')},
  {name:'A child changes trade',steps:[walk,L('startscribe answer0 age family learn0host home answer1 age answer0 age answer1 will'),
    {id:'legacy:write',answer:'Be careful with the axe.'},L('heir0'),'wear:legacyKey'],
    check:c=>c.f.book[0].words==='Be careful with the axe.'&&c.f.trade==='host'&&c.f.kin==='wright'&&c.trait('heart')>=1}
]
