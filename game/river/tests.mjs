const path=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.includes(':')?x:'river:'+x)
const yard=path('@green @woods @fen @under @still @riverYard')
const start=[yard,{id:'river:name',answer:'Cockle'}]
const crossing=(g,k=0)=>[0,1,2,3].map(x=>4*g+(x+k)%4)
const six=Array.from({length:6},(_,g)=>[
  ...[...crossing(g),g<2?24:(g-2)*4,g?(g-1)*4:25].map(i=>'river:v'+i),'river:keep'+g*4
])
const hymn=[start,six,path('poem book4 open')]
const perfect=path('aboard5 swim aim1 aboard4 swim aim0 aboard3 swim aboard2 swim aim4 aboard1 swim aboard0 swim wake')
export const tests=[
  {name:'six houses under six voices',steps:[hymn,perfect,path('dream0 yard visit')],check:c=>c.done('river:choir')&&c.done('river:full')&&c.has('riverEar')&&c.f.boat==='Cockle'&&c.at==='riverTown'},
  {name:'a last line can be unsung',steps:[start,path('roll close v0 v1 trim-1 v24 v25 undo undo clear'),six[0],path('trim2 v5 v4 v6 v24 v7 v0 keep5 out rewind erase1 v4 v5')],check:c=>c.f.history.length===1&&c.f.song.order[1]===5&&c.count('riverShaving')===1},
  {name:'a house on shore',steps:[hymn,path('learn learn aboard4 cover swim again aboard5 swim move5 to2 swim swim swim swim swim wake')],check:c=>c.done('river:born')&&!c.done('river:full')&&c.f.town.board[2]===5},
  {name:'second steering line',steps:[path('@green @market buy:rope buy:cloth @pass @mine @under @still @riverYard name out tow net back trim1 v2 v3 trim-1 v0 v1 v24 v25 keep2 trimback')],check:c=>c.f.net&&c.f.tow&&c.f.song.trim[0]==='back'}
]
