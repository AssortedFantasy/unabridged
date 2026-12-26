const letters='ABCDE'
const x=i=>i%5,y=i=>Math.floor(i/5)
export const coords=i=>letters[x(i)]+(y(i)+1)
export const at=s=>letters.indexOf(s[0])+5*(Number(s[1])-1)
export const cells=s=>s?s.split(' ').map(at):[]
const vectors=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]
const same=(a,b)=>a.every((p,k)=>p===b[k])
const good=(x,y)=>x>=0&&y>=0&&x<5&&y<5
const move=(i,dx,dy)=>good(x(i)+dx,y(i)+dy)?i+dx+5*dy:-1
export const side=i=>i===0?'L':'R'
export function current(s,w){
  if(w.pin||!s.tide||w.t%3!==2)return 0
  return s.tide[Math.floor(w.t/3)%s.tide.length]==='>'?1:-1
}
export function choices(s,w){
  const a=w.lead,p=w.feet[1-a],wind=current(s,w)
  const next=vectors.map(([dx,dy])=>move(p,dx,dy)).filter(i=>i!==-1&&i!==w.feet[a])
  next.push(w.feet[a])
  return next.map(i=>{
    const feet=w.feet.slice()
    feet[a]=i
    if(feet.some(j=>s.holes.includes(j)))return null
    const drift=!!wind&&!feet.some(j=>s.grips.includes(j))
    const end=drift?feet.map(j=>move(j,wind,0)):feet
    if(end.some(j=>j<0||s.holes.includes(j)))return null
    const stamp=same(end,s.marks[w.k]),k=w.k+Number(stamp)
    const won=k===s.marks.length
    const t=w.t+1
    return {i,drift,stamp,won,state:{feet:end,lead:1-a,t,k,pin:false,used:w.used||w.pin,swapped:w.swapped}}
  }).filter(Boolean)
}
export function course(marks,tide='',holes='',grips=''){
  return {marks:marks.map(cells),tide,holes:cells(holes),grips:cells(grips)}
}
export const initial=()=>({feet:cells('B5 C5'),lead:0,t:0,k:0,pin:false,used:false,swapped:false})
