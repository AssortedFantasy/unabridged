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
  {name:'two tables one reverse',steps:[door,a('@mastersClub club0 pair0 twinrules plate serve-1 reverse serve-1 serve-2 serve-4 serve-2 serve-4 pair1 serve1 reverse serve3 serve-3 serve-1 serve3 serve-4 pair2 serve2 serve2 serve3 serve1 serve2 serve-1'),'wear:mastersFork','masters:play1'],
    check:c=>c.f.pairs.length===3&&c.f.match.swaps===2},
  {name:'the pincushion',steps:[street,a('up @mastersClub club0 pair0 serve-1 reverse serve-1 serve-2 serve-4 serve-2 serve-4 pair3 serve4 serve-1 serve1 serve-2 reverse serve4 serve4')],
    check:c=>c.done('masters:party')&&c.has('mastersCushion')},
  {name:'blind tests and exact response',steps:[door,a('@mastersClub club1 sound probe3 listen sound probe0 listen probe6 listen sound probe2 listen play3 trumpet swap2 swap0 hit-4')],
    check:c=>c.has('mastersEar')&&c.f.match.heard&&!c.f.match.forecast&&c.f.match.shooters.join()==='0'},
  {name:'sing against three different victories',steps:[
    door,'masters:lesson',play([-1,-1,-2,-4,-2,1]),a('@mastersClub club2 echo file standin'),play([-1,-1,-2,-3,-4,-1]),
    a('sleeve hush stairs club0 play1'),play(games[1]),a('stairs club2 echo standin'),play([1,-1,-2,2,-4,3]),
    a('hush stairs club0 play2'),play(games[2]),a('stairs club2 echo standin'),play([1,2,2,-1,1,-1]),
    'wear:mastersBaton',a('glasshouse trumpet hit1 trumpet')],
    check:c=>c.done('masters:conductor')&&c.f.match.forecast[1]&&c.f.savedPlate.opponent===0},
  {name:'lesson, resume and short shots',steps:[door,a('lesson swap2 swap0 rules close hit1 leave @free @mastersSmoke resume'),play([-2,1,-1,2,-2])],check:c=>c.f.games===1&&c.f.stock.includes('gilt')},
  {name:'recut a fair during choir rehearsal',steps:[lesson,a('@mastersClub club2 echo glasshouse leave @mastersSmoke @mastersBench carve fairs pair2 pin4 pin11 resume')],
    check:c=>c.f.board.fair.slice(0,2).join()==='4,11'&&c.f.match.t.board.fair.slice(0,2).join()==='3,9'},
  {name:'treble with plain clay',steps:[door,'go:mastersClub',league],check:c=>c.done('masters:treble')&&c.has('mastersMoth')},
  {name:'seven hours',steps:street,check:c=>c.f.day&&c.f.clean.length===7&&c.has('mastersLamp')&&c.has('mastersHour')&&c.has('mastersStrip')},
  {name:'borrow and undo',steps:[lesson,a('back hour1 loanclay flick2 undo quit hour0 flick1 flick1 wind coach coach')],check:c=>c.f.solved.includes(0)&&!c.f.clean.length},
  {name:'house board only',steps:[door,a('@mastersBench kit grind makegem makeoil makecloth bench set1 fitcat carve press3 rain fairs pair0 pin3 pin9 invite guest4'),play([2,-2,3,4,3,-2])],check:c=>!c.f.games&&c.f.rack[1]==='cat'&&c.at==='mastersBench'}
]
