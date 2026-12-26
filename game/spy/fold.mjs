// A strip of six paper buildings, numbered in public post order. Each
// stack reads from the table up. Positive means the roof faces upwards.
export const fresh=()=>[[1],[2],[3],[4],[5],[6]]
const flip=a=>a.slice().reverse().map(x=>-x)
export function bend(paper,n,under){
 const left=n>0, count=Math.abs(n)
 const p=left?paper.slice():paper.slice().reverse()
 const stacks=p.slice(count)
 for(let i=0;i<count;i++){
   const turned=flip(p[count-i-1])
   stacks[i]=under?[...turned,...stacks[i]]:[...stacks[i],...turned]
 }
 return left?stacks:stacks.reverse()
}
export function doors(paper){
 const r={roof:[],cellar:[],chute:[]}
 for(const pile of paper)for(let i=1;i<pile.length;i++){
   const x=pile[i-1],y=pile[i]
   const pair=x*y>0?(x>0?[x,y]:[-y,-x]):[Math.abs(x),Math.abs(y)].sort((a,b)=>a-b)
   r[x*y>0?'chute':x>0?'roof':'cellar'].push(pair)
 }
 return r
}
export function mate(pairs,i){
 const pair=pairs?.find(p=>p.includes(i+1))
 return pair?pair[0]+pair[1]-i-2:-1
}
export const show=paper=>paper.map(stack=>stack.map(x=>Math.abs(x)+(x<0?'↓':'↑')).join('')).join('   |   ')
export const joins=d=>Object.entries(d).flatMap(([key,a])=>a.length?[key+' '+a.map(x=>x.join(key==='chute'?'→':'–')).join(', ')]:[]).join(' · ')
