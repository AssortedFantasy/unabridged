import {ids,kick,orders,resolve,plan,side,who,hulls,square,goal,forecast,tide,brief,waters} from './pitch.mjs'
import {sides,crew} from './club.mjs'

export const rules='Call one boat each beat. You see their order and move first. Attack the top goal and defend the bottom one. The higher score after twelve beats wins. Two goals end the match early. Against the Small Nails, play to one goal in eight beats. After a goal everyone is ready again and the side that conceded gets the ball.\n\nBump a rival to trade places and take any ball they carry. Bump the boat they called to cancel its order. Otherwise it still tries to move or pass. Pass along a clear row, column or diagonal. A boat that moved or passed rests next beat unless it’s a Dace. A resting boat can still catch and score.\n\nThe current moves boats after both orders, before checking goals. Boats swept off one edge reappear at the other. Each choice shows the result after all three steps.'
const names=boats=>boats.map((h,i)=>ids[i+3]+' '+hulls[h][0]).join(', ')
const dash=(p,i)=>p.spots.includes(i)?ids[p.spots.indexOf(i)]:'·'
export function chart(p){
  const g=s=>square(goal(p,s))
  const rows=['　 A │ B │ C']
  for(let i=12;i>=0;i-=3)rows.push((1+i/3)+'　'+[i,i+1,i+2].map(a=>dash(p,a)).join(' │ ')+(i===12?'　score at '+g(0):i===0?'　guard '+g(1):''))
  return rows.join('\n')
}
export function call(p,r){
  const t=forecast(tide(p)),u=forecast(tide(p,1))
  const resting=p.spent.filter(i=>i>=0).map(i=>ids[i])
  return (resting.length?'Resting · '+resting.join(', ')+'. ':'')+(r?who(p,r.i)+' calls '+brief(r):'They hold')+'. Then '+t+'. Next beat '+u+(waters[p.field].gates?', score at '+square(goal(p,0,1)):'')+'.'
}
const opposing=f=>plan(f.match.p,sides[f.match.i].style)
export function liveScene(f){
  const {p,i}=f.match
  const goalLine=p.score.join('–')+' vs '+sides[i].name+' · beat '+(p.beat+1)+'/'+(i?12:8)
  return goalLine+' · ball with '+who(p)+'\n'+chart(p)+'\n'+call(p,opposing(f))+'\n'+(i===0?'Numbers are yours. End each beat with the ball in B5 to score. Bump to swap and take the ball.':'You move first. Choices show the ball after their reply and the current.')
}
export function startGame(c,i,field=sides[i].pitch){
  const f=c.f,s=sides[i]
  const rematch=i&&f.won.includes(i)
  const k=rematch?c.rand(3):0
  const away=[...s.boats.slice(k),...s.boats.slice(0,k)]
  const p=kick(field,[...f.line,...away],s.first,rematch?c.rand(waters[field].tide.length):0)
  if(i===0)p.spots=[9,7,5,11,13,3] // Short throw-in. Show a three-stroke finish.
  f.match={i,p,tape:[],ask:false}
  c.log((field!==s.pitch?'The little stand has sent for '+s.name+' at '+waters[field].name+'.':rematch?'They’ve put out a new order of boats.':s.intro)+' '+names(away)+'.'+(i===0?' Hen points. “Get number 1 across to B4 first. Then pass up.”':''))
}
export function playText(p,m,r,result){
  const {q,reply,ring,finish}=result
  const describe=(o)=>{
    const name=o.i<3?crew[p.boats[o.i]]:ids[o.i]
    if(o.pass!=null)return name+' passes to '+ids[o.pass]
    if(o.target>=0)return name+' bumps '+ids[o.target]+' at '+square(o.b)
    return name+' rows to '+square(o.b)
  }
  const lead=m?describe(m):'You hold'
  const trail=reply?describe(reply):r?'their order dies':'they hold'
  return lead+'. '+trail[0].toUpperCase()+trail.slice(1)+'. '+(ring===-1?(side(p.ball)!==side(q.ball)?'Turnover! ':'')+'Ball with '+finish+'.':(ring===0?'Your goal! ':'Their goal. ')+finish+' rings the bell.')
}
export const outcome=({finish,ring})=>ring===-1?'ball '+finish.replace(' at ','/'):(ring?'they score':'you score')
function settle(c){
  const f=c.f,{p,i,tape}=f.match,s=sides[i]
  f.match=null
  const [a,b]=p.score,score=a+'–'+b,first=!f.won.includes(i)
  f.games++
  if(a===b){
    f.draws++
    c.log(score+'. Everyone gets their fare home. Hen takes her penny and bites down hard. “In my day we’d have made a week’s wages on this.”')
    c.give('coin')
    return
  }
  if(a<b){c.log(score+'. '+s.lose);return}
  f.wins++
  if(first)f.won.push(i)
  const pay=i===0?2:first?i===4?18:8:4
  c.give('coin',pay)
  c.xp(i===0?'heart':s.style==='bash'?'blade':'guile',first?2:1)
  c.log(score+'. '+s.win+' Your share is '+pay+' coin.')
  if(i)f.last={i,tape,boats:p.boats,offset:p.offset,field:p.field}
  if(i&&!c.done('regatta:strip')){
    c.mark('strip','Earned a strip at Nine Nails')
    c.give('regattaStrip')
    c.log('Your first senior win. Olive fits you for a strip like theirs, a red cross of webbing to take the weight of a rowing belt. Pull both buckles and you could hang off a mast.')
  }
  if(first&&(i===2||i===3))c.log((i===2?'Matel':'Cask')+' wants a word in the changing room.')
  if(first&&i===4){
    c.mark('cup','Won the Nine Nails cup')
    c.give('regattaCup')
    c.log('A silver cup with a dent in it. When Hen holds it up a song goes up from the terraces. “Hen for a penny, a penny for Hen!” She passes the cup on without drinking. Old Siro taps a little brass key against a tooth. “Time you had a look at our old match. Down in the fly room.”')
  }
  if(first&&i===5)c.mark('eye','Beat the Six O’Clock Bath in the Long Eye')
}
export function whistle(p,m,r,result){
  return (m?ids[m.i]+' '+brief(m):'Hold')+' · '+outcome(result)
}
export function coaching(c){
  const p=c.f.match.p
  c.log(rules+'\n\n'+names(p.boats.slice(3))+'.\n'+[...new Set(p.boats)].map(h=>hulls[h].join(' · ')).join('\n'))
}
export function live(c,add){
  const f=c.f,g=f.match,p=g.p,r=opposing(f),group='Touchline'
  if(g.ask){
    add('back','Play on',{hours:0,group},()=>{g.ask=false;c.log('Hen taps the gunwale. Ready.')})
    add('quit','Concede this match',{hours:0,group},()=>{
      f.match=null;f.games++
      c.log('You wave a towel. The loss goes on the board. The whole club comes round you, damp and patient, while the other side takes a bow.')
    })
    return
  }
  const moves=orders(p,0)
  for(const m of moves.length?moves:[null]){
    const result=resolve(p,m,r)
    const name=m?ids[m.i]+' '+crew[p.boats[m.i]]+' · '+hulls[p.boats[m.i]][0]+' at '+square(m.a):group
    add(m?.id||'drift',whistle(p,m,r,result),{hours:0,group:name},()=>{
      c.log(playText(p,m,r,result))
      g.tape.push(m?.id||'-')
      const q=g.p=result.q
      if(q.beat>=(g.i?12:8)||Math.max(...q.score)>=(g.i?2:1))settle(c)
    })
  }
  add('rules','Check rules and hulls',{hours:0,group},()=>coaching(c))
  add('ask','Signal a withdrawal…',{hours:0,group,hint:'Or just walk away. The match waits.'},()=>{g.ask=true;c.log('Concede for a loss?')})
}
