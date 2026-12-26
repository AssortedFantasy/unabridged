// A1 = 0. Skiffs 0–2 attack towards 5. An order stores a direction,
// not a destination. That lets a seven-hole paper tape work on any pitch.
export const ids='123WXY'
export const square=i=>'ABC'[i%3]+(1+Math.floor(i/3))
export const side=i=>i<3?0:1
const x=i=>i%3,y=i=>Math.floor(i/3)
const dist=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))
const left=(i,d)=>3*y(i)+(x(i)+d+3)%3
const vectors={u:[0,1],d:[0,-1],l:[-1,0],r:[1,0],a:[-1,1],b:[1,1],c:[-1,-1],e:[1,-1]}
const dirs=Object.keys(vectors)
const arrows={u:'↑',d:'↓',l:'←',r:'→',a:'↖',b:'↗',c:'↙',e:'↘'}
const project=(i,[dx,dy],n=1)=>{
  const a=x(i)+dx*n,b=y(i)+dy*n
  return a<0||a>2||b<0||b>4?-1:b*3+a
}

export const hulls={
  pike:['Pike','One or two straight. Cannot jump.'],
  crab:['Crab','One straight or diagonal.'],
  gull:['Gull','One straight. Can pass anywhere over heads.'],
  flea:['Flea','Row one straight and bump normally, or jump two straight over any skiff to an empty square.'],
  dace:['Dace','One straight. Never has to rest.'],
  bell:['Bell','One straight. Also scores from the square directly in front of an empty goal.']
}
// >3 means row 3 wraps to the right after BOTH orders, before scoring.
// ~ means half-turn around centre. * reverses the middle COLUMN.
export const waters={
  pen:{name:'The Calf Pen',tide:['-'],text:'Still water. Goals at B5 and B1.'},
  wash:{name:'The Wash',tide:['-','>3','-','<3'],text:'Row 3 washes back and forth every other beat.'},
  mill:{name:'Sickle Mill',tide:['>4','>2','>3','-'],text:'Three jets running right. One beat of slack.'},
  shoal:{name:'Nodding Buoys',tide:['<3','-','>3','-'],gates:'ABCB',text:'The goals wander A, B, C, B together.'},
  lock:{name:'The Split Lock',tide:['-','*','-','<4','>2'],text:'A wild sluice turns column B end for end on beat two of every five.'},
  eye:{name:'The Long Eye',tide:['>2','-','~','<4','-','-'],text:'The whole pitch spins half a turn on beat three of every six.'}
}
export function tide(p,delta=0){
  const t=waters[p.field].tide
  return t[(p.beat+p.offset+delta)%t.length]
}
export function drift(i,t){
  if(t==='~'||(t==='*'&&x(i)===1))return 14-i
  if(+t[1]===y(i)+1)return left(i,t[0]==='>'?1:-1)
  return i
}
export function forecast(t){
  if(t==='-')return 'still'
  if(t==='~')return 'spin all 180°'
  if(t==='*')return 'reverse column B'
  return 'row '+t[1]+(t[0]==='>'?' right':' left')+' (wrap)'
}
export function goal(p,s,delta=0){
  const g=waters[p.field].gates||'B'
  return (s?0:12)+'ABC'.indexOf(g[(p.beat+p.offset+delta)%g.length])
}
function face(p,s){
  p.spots=[3,1,5,11,13,9]
  p.ball=s?4:1
  p.spent=[-1,-1]
}
export function kick(field,boats,first=0,offset=0){
  const p={field,boats,beat:0,offset,score:[0,0]}
  face(p,first)
  return p
}

function line(p,i,k){
  if(p.boats[i]==='gull')return true
  const a=p.spots[i],b=p.spots[k]
  const dx=x(b)-x(a),dy=y(b)-y(a)
  if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return false
  for(let n=1;n<Math.max(Math.abs(dx),Math.abs(dy));n++){
    if(p.spots.includes(project(a,[Math.sign(dx),Math.sign(dy)],n)))return false
  }
  return true
}
export function orders(p,s){
  const out=[]
  for(let i=s*3;i<s*3+3;i++){
    if(i===p.spent[s])continue
    const hull=p.boats[i],a=p.spots[i]
    for(const d of dirs){
      if(hull!=='crab'&&dirs.indexOf(d)>3)break
      for(let n=1;n<=(hull==='pike'||hull==='flea'?2:1);n++){
        const b=project(a,vectors[d],n)
        if(b<0)break
        const target=p.spots.indexOf(b)
        if(target<0||side(target)!==s&&(n===1||hull!=='flea')){
          out.push({i,a,b,target,d,n,id:ids[i]+d+n})
        }
        if(target>=0&&hull!=='flea')break
      }
    }
    if(i===p.ball)for(let k=s*3;k<s*3+3;k++){
      if(k!==i&&line(p,i,k))out.push({i,a,b:p.spots[k],pass:k,id:ids[i]+'p'+ids[k]})
    }
  }
  return out
}
function order(p,m){
  if(!m)return
  p.spent[side(m.i)]=p.boats[m.i]==='dace'?-1:m.i
  if(m.pass!=null){p.ball=m.pass;return}
  if(m.target>=0){
    p.spots[m.target]=m.a
    if(p.ball===m.target)p.ball=m.i
  }
  p.spots[m.i]=m.b
}
export function brief(m){
  if(!m)return 'hold'
  return m.pass!=null?'pass to '+ids[m.pass]+' at '+square(m.b):
    arrows[m.d]+' '+square(m.b)+(m.target>=0?' · bump '+ids[m.target]:'')
}
export function caption(id){
  if(id==='-')return 'hold'
  return id[0]+(id[1]==='p'?' pass to '+id[2]:' '+arrows[id[1]]+id[2])
}
export function reflect(id){
  if(id==='-')return id
  const swap=k=>ids[(ids.indexOf(k)+3)%6]
  return swap(id[0])+(id[1]==='p'?'p'+swap(id[2]):({u:'d',d:'u',l:'r',r:'l',a:'e',b:'c',c:'b',e:'a'})[id[1]]+id[2])
}
export function who(p,i=p.ball){return ids[i]+' at '+square(p.spots[i])}
export function copy(p){return {...p,spots:p.spots.slice(),spent:p.spent.slice(),score:p.score.slice()}}
// Bumping a caller silences that order. Otherwise the caller aims along
// the announced line. A new obstruction can stop or intercept the stroke.
export function resolve(p,m,r){
  const q=copy(p)
  q.spent[0]=-1
  order(q,m)
  return answer(q,m?.target===r?.i?null:r)
}
// One rudder for the three boats of the packet team. They obey in shirt
// order. No recovery turn in this event. An obstructed stroke drops out.
export function flotilla(p,codes,r){
  const q=copy(p),moves=[]
  for(const id of codes){
    const m=orders(q,0).find(o=>o.id===id)
    if(!m)continue
    moves.push(m)
    if(m.target===r?.i)r=null
    order(q,m)
    q.spent[0]=-1
  }
  return {...answer(q,r),moves}
}
function answer(q,r){
  let reply=null
  if(r){
    const list=orders(q,1)
    reply=list.find(o=>o.id===r.id)
    if(!reply&&r.n===2&&q.boats[r.i]==='pike')reply=list.find(o=>o.i===r.i&&o.d===r.d)
  }
  // Recovery lasts a beat even if that side's next order is cut.
  q.spent[1]=-1
  order(q,reply)
  const t=tide(q)
  q.spots=q.spots.map(i=>drift(i,t))
  const s=side(q.ball),g=goal(q,s),b=q.spots[q.ball]
  const ring=b===g||q.boats[q.ball]==='bell'&&b===g+(s?3:-3)&&!q.spots.includes(g)
  q.beat++
  const finish=who(q)
  const end=q.spots
  if(ring){q.score[s]++;face(q,1-s)}
  return {q,reply,ring:ring?s:-1,finish,end,carrier:s,landing:b}
}

// Evaluate the position the opponent expects if the player does nothing.
// Public, committed orders make even the strongest side susceptible to a decoy.
function value(p,m,style){
  const {q,ring}=resolve(p,null,m)
  if(ring>=0)return ring===1?1000:-1000
  const s=side(q.ball),b=q.spots[q.ball],g=goal(q,s),d=dist(b,g)
  const drive=style==='rush'?18:12
  let v=(s?1:-1)*(110-drive*d+(q.spent[s]!==q.ball?7:0))
  for(let i=3;i<6;i++){
    const a=q.spots[i]
    if(i===q.ball)continue
    v-=dist(a,b)*(s?1:3)
    v+=a===goal(q,0)?(style==='guard'?23:9):0
    if(s&&line(q,q.ball,i))v+=Math.max(0,6-dist(a,g))*(style==='relay'?4:2)
    if(!s&&a===goal(q,1))v-=3
  }
  if(m.target>=0)v+=style==='bash'?18:3
  if(m.pass!=null)v+=style==='relay'?7:2
  const threats=orders(q,0)
  if(s&&threats.some(o=>o.target===q.ball))v-=style==='rush'?7:29
  if(!s&&threats.some(o=>o.b===goal(q,0)&&(o.i===q.ball||o.pass!=null)))v-=35
  return v
}
export function plan(p,style){
  let best=null,high=-Infinity
  for(const m of orders(p,1)){
    const v=value(p,m,style)
    if(v>high){best=m;high=v}
  }
  return best
}
