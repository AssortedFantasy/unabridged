const join=['go:green','go:cardsParlour','cards:join']
const act=s=>s.split(' ').map(k=>'cards:'+k)
const lesson=act('lesson rules return study return past return pick0 hand pick0 board0 pick0 board1 pick1 board0 pick1 board0 pick3 board1p pick1 board2 pick0 board0 pick1 board1p pick0 board2p')
export const tests=[
  {name:'album',steps:[join,act('album suitM cardM4 slot0 boxes save1 starter boxes load1')],check:c=>c.f.deck[0]==='M4'},
  {name:'lesson and print shop',steps:[join,lesson,act('press ink packI back album suitO cardO4')],check:c=>c.f.won.lesson&&c.f.album.includes('O4')&&c.at==='cardsParlour'},
  {name:'plate and concession',steps:[join,'go:green','go:market','buy:wood','go:green','go:woods','go:fell','cards:rubM19','go:woods',act('meetM17 concede cancel concede resign')],check:c=>c.f.album.includes('M19')&&c.at==='woods'&&!c.f.games}
]
