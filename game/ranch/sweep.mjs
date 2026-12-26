// White Drove training ground. Board cells are row-major, 0..24.
// Each sweep changes only the positions and the used bridge mask. A hold or
// solo order names an index into the printed stock, never a live herd ID.
export const directions={n:'North ↑',s:'South ↓',e:'East →',w:'West ←'}
const stride={n:-5,s:5,e:1,w:-1}
export const species={c:'cow',s:'ewe',g:'goat',r:'rabbit'}
export const square=x=>x<0?'in':String.fromCharCode(65+x%5)+(1+Math.floor(x/5))
export const where=(m,p)=>p.x.map((v,i)=>species[m.kinds[i]]+' '+square(v)).join(' · ')
export const closed=(m,p,x)=>m.board[x]==='#'||Boolean(p.broken&(1<<x))
export function parse(board){
  const pos=[],kinds=[]
  for(let i=0;i<board.length;i++)if(species[board[i]]){pos.push(i);kinds.push(board[i])}
  return {board,kinds,pos,pens:kinds.map(t=>board.indexOf(t.toUpperCase()))}
}
export const initial=m=>({x:m.pos.slice(),broken:0})
function near(x,d){
  if(x<0||d===-1&&x%5===0||d===1&&x%5===4)return -1
  const n=x+d
  return n>=0&&n<25?n:-1
}
export function sweep(m,p,order,mode='',target=-1){
  const d=stride[order],x=p.x.slice(),q={x,broken:p.broken}
  const indices=x.map((_,i)=>i).filter(i=>x[i]>=0&&(mode==='solo'?i===target:mode==='hold'?i!==target:true))
  indices.sort((a,b)=>Number(m.kinds[a]==='r')-Number(m.kinds[b]==='r')||d*(x[b]-x[a]))
  for(const i of indices){
    const kind=m.kinds[i],step=kind==='r'?-d:d
    for(let j=0;j<(kind==='c'?2:1)&&x[i]>=0;j++){
      let y=near(x[i],step)
      if(y>=0&&closed(m,q,y)&&kind==='g')y=near(y,step)
      if(y<0||closed(m,q,y)||x.includes(y))break
      if(m.board[x[i]]==='=')q.broken|=1<<x[i]
      x[i]=y===m.pens[i]?-1:y
      if(m.board[y]==='~')break
    }
  }
  return q
}
export const penAll=p=>p.x.every(x=>x===-1)
export const stateKey=p=>p.x.join(',')+':'+p.broken
