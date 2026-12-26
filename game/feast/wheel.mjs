// Rehearsals have no world clock. A pan is covered the instant its recipe
// is complete. State consists only of the three cursors in a fixed score.
// Moves 0..2 name the searing pan. Moves 3..5 reverse the coupling.
// Moves 6..8 are solos by a visiting cook and advance just one ticket.
export const words={f:'fire',s:'steam',c:'cool'}
export const pans='ABC'
export function stations(move){
 if(move>=6)return ['···','···','···']
 return [0,1,2].map(i=>i===move%3?'f':(move+(move<3?1:2))%3===i?'s':'c')
}
export function change(score,pos,move){
 if(move===9)return pos.map((n,i)=>Math.min(score[i].length,n+1))
 const next=stations(move)
 return pos.map((n,i)=>{
  const want=score[i][n]
  if(!want)return n
  if(move>=6)return n+Number(move-6===i)
  if(next[i]===want)return n+1
  return next[i]==='f'&&want==='c'?Math.max(n-1,0):n
 })
}
export function at(score,seq){
 return seq.reduce((p,m)=>change(score,p,m),[0,0,0])
}
export const won=(score,pos)=>score.every((s,i)=>s.length===pos[i])
// One successor per vector. At most 7³ positions with our longest tickets.
// Also used for guaranteed beat limits on dishes devised in the kitchen.
export function solve(score,pos=[0,0,0]){
 const seen=new Set([pos.join()]),q=[[pos,[]]]
 for(let idx=0;idx<q.length;idx++){
  const [p,seq]=q[idx]
  if(won(score,p))return seq
  for(let move=0;move<3;move++){
   const v=change(score,p,move),k=v.join()
   if(seen.has(k))continue
   seen.add(k);q.push([v,seq.concat(move)])
  }
 }
 return null
}
