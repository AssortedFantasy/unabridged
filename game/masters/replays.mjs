import {rows} from './lamps.mjs'
export const a=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'masters:'+x)
export const door=a('@green @market @quay @free @mastersSmoke')
export const play=nums=>nums.map(i=>'masters:hit'+i)
const lesson=[door,a('lesson'),play([1,-2,1,-1,2,-2])]
const solves=rows.map((row,i)=>['masters:hour'+i,row.note.map(n=>'masters:flick'+n)])
const street=[lesson,a('back'),solves,a('street house2 house4 school ticket house3 house5 buns house4 house5 terrace house4 house5 sundayoff tank steppe chain picnic')]
const games=[[],[-4,-1,1,4,-2,3],[1,3,3,-1,-1,-3],[-4,-3,-3,3,-1,2],[-3,2,-1,1,-1,1],[2,-1,3,2,-2,-3],[-3,-1,-4,-1,-1,1],[4,-1,2,-3,3,-2]]
const choir=[[],games[1],[1,3,-3,-2,-3,-1],[-4,-1,-4,1,-2,-1],[-3,2,-1,-1,1,-1],games[5],games[6],games[7]]
const fixture=['masters:fixture',...Array.from({length:6},(_,i)=>c=>'masters:hit'+(c.f.cup.club===2?choir:games)[c.f.match.enemy][i])]
const league=[0,1,2].map(i=>[a('club'+i+' play'+(i*2+1)),play(games[i*2+1]),'masters:cup'+i,...Array(4).fill(fixture),'masters:stairs'])
export const tests=[
  {name:'lesson, resume and short shots',steps:[door,a('lesson swap2 swap0 rules close hit1 leave @free @mastersSmoke resume'),play([-2,1,-1,2,-2])],check:c=>c.f.games===1&&c.f.stock.includes('gilt')},
  {name:'treble with plain clay',steps:[door,'go:mastersClub',league],check:c=>c.done('masters:treble')&&c.has('mastersMoth')},
  {name:'seven hours',steps:street,check:c=>c.f.day&&c.f.clean.length===7&&c.has('mastersLamp')&&c.has('mastersHour')&&c.has('mastersStrip')},
  {name:'borrow and undo',steps:[lesson,a('back hour1 loanclay flick2 undo quit hour0 flick1 flick1 wind coach coach')],check:c=>c.f.solved.includes(0)&&!c.f.clean.length},
  {name:'house board only',steps:[door,a('@mastersBench kit grind makegem makeoil makecloth bench set1 fitcat carve press3 rain fairs pair0 pin3 pin9 invite guest4'),play([2,-2,3,4,3,-2])],check:c=>!c.f.games&&c.f.rack[1]==='cat'&&c.at==='mastersBench'}
]
