// Bolster. A position is ready for the side in turn. No hidden history or RNG.
// 1 (rings) pushes rows, 2 (buttons) columns. Moves 0/1 are row 1
// right/left or column A down/up. Each successive pair works the next line.
export const laws={
  street:['Crow Court','Push to the first vacancy. Each bed pays 2, each enemy knocked off pays 1.'],
  river:['Washout','Push the entire line, empty squares and all. Beds pay 2, enemy falls pay 1.'],
  stair:['Front stairs','The four corner beds pay 4. Others pay 2. Enemy falls pay 1.'],
  moon:['Honeymoon','The centre bed pays 8. Others pay 2. Enemy falls pay 1.'],
  clock:['Night porter','After each button move, every outside square walks one step clockwise. Beds pay 2, enemy falls pay 1.'],
  cold:['Cold sheets','Beds cost you 2. You still earn 1 for each enemy knocked off. Highest score wins.'],
}
export const opening='0000012002100000'
export const moves=[0,1,2,3,4,5,6,7]
export const initial=(law='street',b=opening,left=16,turn=1)=>({b,left,law,turn,one:0,two:0,rest:-1,other:-1})
export const legal=s=>moves.filter(m=>(m>>1)!==s.rest)
const lines=moves.map(m=>[0,1,2,3].map(i=>4*(m>>1)+(m%2?3-i:i)))
const transpose=i=>4*(i%4)+(i>>2)
const paths=[[],lines,lines.map(l=>l.map(transpose))]
export const lineCells=(m,t)=>paths[t][m]
const rim=[0,1,2,3,7,11,15,14,13,12,8,4]
export const moveName=(m,t=1)=>t===1?String(1+(m>>1))+(m%2?'←':'→'):'ABCD'[m>>1]+(m%2?'↑':'↓')
export const glyphs=s=>Array.from(s,k=>'□○●'[k]).join(' ')
export const row=(s,m)=>glyphs(s.b.slice((m>>1)*4,(m>>1)*4+4))
export const diagram=s=>'   A  B  C  D\n'+[0,2,4,6].map(m=>String(1+m/2)+'  '+row(s,m)).join('\n')
export function shove(s,m){
  const b=s.b.split(''),t=s.turn
  let piece=String(t)
  for(const i of paths[t][m]){
    const old=b[i]
    b[i]=piece
    piece=old
    if(piece==='0'&&s.law!=='river')break
  }
  if(t===2&&s.law==='clock'){
    const last=b[rim[11]]
    for(let i=11;i>0;i--)b[rim[i]]=b[rim[i-1]]
    b[0]=last
  }
  return {b:b.join(''),turn:3-t,left:s.left-1,law:s.law,rest:s.other,other:m>>1,
    one:s.one+(t===1&&piece==='2'?1:0),two:s.two+(t===2&&piece==='1'?1:0)}
}
const beds=[0,1,2,4,5,6,8,9,10]
const weight=(law,i)=>law==='cold'?-2:law==='moon'&&i===5?8:law==='stair'&&i%2===0&&i!==4&&i!==6?4:2
function count(b,i,k){
  return (b[i]===k)+(b[i+1]===k)+(b[i+4]===k)+(b[i+5]===k)
}
export function tally(s,t){
  const owned=beds.filter(i=>count(s.b,i,String(t))>=3)
  const falls=t===1?s.one:s.two
  return {owned:owned.map(i=>'ABCD'[i%4]+(1+(i>>2))),falls,total:owned.reduce((n,i)=>n+weight(s.law,i),falls)}
}
export function score(s){
  return tally(s,1).total+'–'+tally(s,2).total
}
export const diff=s=>tally(s,1).total-tally(s,2).total

// Side-to-play evaluation. A choice of style changes what the opponent values
// before the bell, but everyone can count finished games.
const styles={
  novice:[0,0,1,1,1], // values early pairs as much as made beds
  shove:[0,.05,.16,.6,.65],
  wall:[0,.09,.33,.94,1.5],
  book:[0,.06,.28,.9,1.12],
  greedy:[0,0,0,1,1],
}
function value(s,style){
  const p=s.left?styles[style]:styles.greedy
  let n=(s.one-s.two)*(s.left&&style==='shove'?2.8:1)
  for(const i of beds)n+=weight(s.law,i)*(p[count(s.b,i,'1')]-p[count(s.b,i,'2')])
  return s.turn===1?n:-n
}
function search(s,d,a,b,style){
  if(!d||!s.left)return value(s,style)
  let best=-Infinity
  for(const m of moves){
    if((m>>1)===s.rest)continue
    const v=-search(shove(s,m),d-1,-b,-a,style)
    if(v>best)best=v
    if(v>a)a=v
    if(a>=b)break
  }
  return best
}
// Exact value for each root move. Used for the study table and problem press.
export function analyse(s,depth,style='book',start=0){
  return moves.map(i=>(i+start)%8).filter(m=>(m>>1)!==s.rest).map(m=>{
    return {m,v:-search(shove(s,m),depth-1,-Infinity,Infinity,style)}
  }).sort((a,b)=>b.v-a.v)
}
export const choose=(s,d,style='book',start=0)=>analyse(s,d,style,start)[0].m
