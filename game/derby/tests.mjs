const gate=['go:green','go:market','go:quay','go:free','go:spire','go:derbyRoof']
const d=(...a)=>a.map(x=>'derby:'+x)
const race=(n,s)=>d('heat'+n,...Array.from(s,x=>'ring'+x))
const open=[race(0,'012201'),race(1,'2331201'),race(2,'3221300'),race(3,'10123320')]
const pea=[d('cup0'),race(4,'01223310'),race(5,'11232300'),race(6,'23201130')]
const souls=[d('cup1'),race(7,'00311322'),race(8,'00131232'),race(9,'13123002'),race(10,'00113232')]
const tavern=[gate,'go:derbyKettle',d('racecard','back2','slip21','back2','slip2','turn','photo')]
export const tests=[
  {name:'The kettle pays twice',steps:tavern,check:c=>c.has('derbyGlass')&&c.f.singles===1&&c.f.net>0},
  {name:'Kett lends you the pencil',steps:[tavern,d('racecard','turn','photo','book'),...['012','012','02','03'].map(s=>d(...Array.from(s,i=>'quote'+i),'settle'))],
    check:c=>c.has('derbyPencil')},
  {name:'Moss takes back a note',steps:[gate,d('heat0','ring0','ring2','undo','cards','help','ring1','ring2','ring2','ring0','ring1')],
    check:c=>c.done('derby:first')&&c.f.best[0].y===40},
  {name:'Racing with the union',steps:[gate,open,pea,souls],check:c=>c.has('derbyClock')&&c.has('derbySilks')&&c.has('derbyCup')},
  {name:'Three generations down the tiles',steps:[gate,...Array.from({length:3},(_,i)=>['go:derbyLoft',i===2?d('pan'):[],d('pair1','teach','keep0','rear'+i),'go:derbyRoof',race(0,'012201')])],
    check:c=>c.done('derby:dynasty')&&c.has('derbyBand')}
]


