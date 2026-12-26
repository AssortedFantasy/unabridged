// Two walkers on opposite sides of a 4×4 sheet. Every departure writes
// on both sides. The reply is deterministic; no search runs in live play.
export const arms='NESW'
export const arrows='↑→↓←'
export const shape='○△□'
export const forms=[
  {sign:'◎',name:'Contact',goal:'meet',script:'WNW',limit:7,
    rows:['0000','0000','0000','0000'],
    words:'The hand meets no resistance from the underside. When you take it away there is a pressure from behind your own eyes.'},
  {sign:'⇆',name:'Exchange',goal:'pair',a:9,b:6,script:'copy',limit:10,
    rows:['0002','0100','0020','1000'],
    words:'In the joint between the two surfaces a little air has been caught. It carries both sets of footsteps.'},
  {sign:'⊠',name:'Enclosure',goal:'lock',script:'NNWS',limit:10,
    rows:['0010','0001','0100','0020'],
    words:'An indentation with the exact outline of a foot. Something braces itself against the other side of the print.'},
  {sign:'∴',name:'Three open eyes',goal:'eyes',eyes:[3,12,5],script:'hunt',limit:15,
    rows:['0100','0000','0010','0000'],
    words:'Three openings a long way apart. What you see through them is one continuous expanse of water. Something large has just come out of it.'},
  {sign:'⁝',name:'Alternation',goal:'relay',path:[1,10,12,6],script:'reverse',limit:12,
    rows:['0001','0100','0020','2000'],
    words:'Where your weight lifts, another weight settles. It keeps pace so closely that after a few steps the material seems to be at rest.'},
  {sign:'⟳',name:'Turn under',goal:'pair',a:12,b:2,script:'copy',spin:true,limit:12,
    rows:['0010','0000','0000','0200'],
    words:'The join in the centre comes loose. Through the gap the surface goes on for ever. On it, the feet of two small figures walking arm in arm.'},
]
export const at=(p,d)=>{
  if(d===0&&p<4||d===1&&p%4===3||d===2&&p>=12||d===3&&p%4===0)return -1
  return p+[-4,1,4,-1][d]
}
export const pos=i=>'ABCD'[i%4]+(1+Math.floor(i/4))
export const travel=(s,d,other=false)=>{
  const p=at(other?s.b:s.a,d)
  return p<0||s.grid[p]===(other?1:2)?-1:p
}
export const origin=g=>({grid:[...g.rows.join('')].map(Number),a:0,b:15,line:'',back:'',eyes:[...(g.eyes||[])],count:0})
const distance=(a,b)=>Math.abs(a%4-b%4)+Math.abs((a>>2)-(b>>2))
const dirs=[0,1,2,3]
function answer(s,d,script){
  if(script==='hunt'){
    const legal=dirs.filter(k=>travel(s,k,true)>=0)
    return legal.sort((i,j)=>distance(at(s.b,i),s.a)-distance(at(s.b,j),s.a))[0]??-1
  }
  const start=script==='copy'?d:script==='reverse'?(d+2)%4:arms.indexOf(script[s.line.length%script.length])
  if(start<0)return -2
  return dirs.map(i=>(start+i)%4).find(k=>travel(s,k,true)>=0)??-1
}
const spin=i=>({5:6,6:10,10:9,9:5})[i]??i
export function step(g,s,d,script=g.script){
  const a=travel(s,d)
  if(a<0)return
  const n={...s,grid:[...s.grid],a}
  n.grid[s.a]=(n.grid[s.a]+1)%3
  const other=answer(n,d,script)
  // A pin or borrowed rest doesn't open an escape route. Test for
  // enclosure at reply time, before the centre turns.
  const lock=other===-1||g.goal==='lock'&&other===-2&&dirs.every(i=>travel(n,i,true)<0)
  if(other>=0){
    n.grid[s.b]=(n.grid[s.b]+2)%3
    n.b=at(s.b,other)
  }
  n.line+=arms[d]
  n.back+=arms[other]||'.'
  if(g.spin){
    n.grid=s.grid.map((_,i)=>n.grid[spin(spin(spin(i)))])
    n.a=spin(n.a);n.b=spin(n.b)
  }
  if(g.goal==='eyes')n.eyes=n.eyes.filter(i=>i!==n.a)
  if(g.goal==='relay'&&g.path[n.count]===(n.count%2?n.b:n.a))n.count++
  if(g.goal==='eyes'&&n.a===n.b)n.end='caught'
  else if(g.goal==='meet'&&n.a===n.b||g.goal==='pair'&&n.a===g.a&&n.b===g.b||
    g.goal==='lock'&&lock||g.goal==='eyes'&&!n.eyes.length||g.goal==='relay'&&n.count===g.path.length)n.end='won'
  else if(lock)n.end='blocked'
  else if(n.line.length>=g.limit)n.end='spent'
  else if(dirs.every(i=>travel(n,i)<0))n.end='stranded'
  return n
}
