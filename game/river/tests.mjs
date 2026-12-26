const path=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.includes(':')?x:'river:'+x)
const yard=path('@green @woods @fen @under @still @riverYard')
const start=[yard,{id:'river:name',answer:'Cockle'}]
const crossing=(g,k=0)=>[0,1,2,3].map(x=>4*g+(x+k)%4)
const six=Array.from({length:6},(_,g)=>[
  ...[...crossing(g),g<2?24:(g-2)*4,g?(g-1)*4:25].map(i=>'river:v'+i),'river:keep'+g*4
])
const hymn=[start,six,path('poem book4 open')]
const perfect=path('aboard5 swim aim1 aboard4 swim aim0 aboard3 swim aboard2 swim aim4 aboard1 swim aboard0 swim wake')
const kite=(n,p)=>['river:kite'+n,...Array.from(p,x=>'river:fly'+x),'river:land']
const atlas=[path('work rig5'),kite(0,'uuguggurddd'),'river:sail1',kite(1,'uuuudggugdtdd'),'river:sail2',kite(2,'uuugluugtdddd')]
const across=path('landfall after:cross @afterHall @afterCourt @afterReed @afterBasin after:map0 after:swim3 after:swim7 after:award0')
const chart=(i,s)=>['after:map'+i,...Array.from(s,x=>'after:swim'+parseInt(x,16)),'after:award0']
const elected=g=>g*4+g%4
const families=Array.from({length:6},(_,g)=>[
  ...[...crossing(g,g%4),g<2?24:elected(g-2),g?elected(g-1):25].map(i=>'river:v'+i),
  {id:'river:carve',answer:'The window under the water '+g},'river:keep'+elected(g)
])
export const tests=[
  {name:'Give an answer the first word',steps:[start,six[0],path('recall1 recall0 recall3 trim2 v3 v7 roll close v4 v5 v6 v24 keep4 out book1 back')],check:c=>c.f.history[1].answer===3&&c.f.history[1].knots>=1&&c.f.history[0].heir===0},
  {name:'a city which can dance',steps:[start,families,path('open aboard3 swim town1 town-1 swim swim swim swim swim wake sail1 work rig1 kite1 flyu flyu flys stop landfall board')],check:c=>c.f.air.rig===1&&c.f.history[2].words==='The window under the water 2'&&c.done('river:born')},
  {name:'six houses under six voices',steps:[hymn,perfect,path('survey dream0 leaveBook yard visit')],check:c=>c.done('river:choir')&&c.done('river:full')&&c.has('riverEar')&&c.f.boat==='Cockle'&&c.at==='riverTown'},
  {name:'an atlas of seven skies',steps:[hymn,perfect,atlas,'river:sail3',kite(3,'uuuugtugddgrdd'),path('landfall board sail4'),kite(4,'uuggtuuduulgdddd'),'river:sail5',kite(5,'uugtuuudutdrddd'),kite(6,'uuuugtugggtdddd'),path('survey letter6 leaveBook')],check:c=>c.has('riverApple')&&c.has('riverKite')&&c.done('river:atlas')},
  {name:'a country answers the kite',steps:[hymn,perfect,atlas,path('sail1 sail0'),across,path('after:map1 after:reverse after:undoSwim after:tug0 after:tow3 after:backMap'),chart(1,'65984'),chart(2,'6abfe'),chart(3,'3765489a'),chart(6,'37ba95621048cdeabf'),path('after:embassy after:answerSky after:treaty0 after:treaty1 after:treaty2 after:treaty3 after:treaty4 after:treaty5 after:countyafterGate after:leave after:visitor board kite0 flyu flyp unwind flyu flyq stop')],check:c=>c.done('after:pouch')&&c.done('after:window')},
  {name:'a last line can be unsung',steps:[start,path('roll close v0 v1 trim-1 v24 v25 undo undo clear'),six[0],path('trim2 v5 v4 v6 v24 v7 v0 keep5 out rewind erase1 v4 v5')],check:c=>c.f.history.length===1&&c.f.song.order[1]===5&&c.count('riverShaving')===1},
  {name:'a house on shore',steps:[hymn,path('learn learn aboard4 cover swim again aboard5 swim move5 to2 swim swim swim swim swim wake')],check:c=>c.done('river:born')&&!c.done('river:full')&&c.f.town.board[2]===5},
  {name:'second steering line',steps:[path('@green @market buy:rope buy:cloth @pass @mine @under @still @riverYard name out tow net back trim1 v2 v3 trim-1 v0 v1 v24 v25 keep2 trimback')],check:c=>c.f.net&&c.f.tow&&c.f.song.trim[0]==='back'}
]
