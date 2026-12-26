// Every normal move uses the wind at its destination height. The line is
// a turn budget. Recompute from a short string so an undo restores catches,
// inertia and one-use tricks together, also after leaving and reloading.
export const charts=[
  [[1,0,-1,0,1],[3,2],[-1,4]],
  [[-1,-1,1,0,1],[-5,3],[2,4]],
  [[0,1,1,-1,-1],[4,3],[-2,5]],
  [[1,-1,0,1,-1],[-3,3],[4,4]],
  [[-1,0,1,1,-1],[-4,2],[5,5]],
  [[1,1,-1,-1,0],[5,2],[-4,5]],
  [[0,-1,1,-1,1],[-4,4],[4,5]]
]
export const fresh=()=>({x:0,y:0,v:0,hit:0})
export function flight(chart,state,stroke){
  const [wind,a,b]=charts[chart]
  let {x,y,v,hit}=state
  if(!y&&stroke!=='u')return
  if(stroke==='u'||stroke==='p')y++
  if(stroke==='d'||stroke==='q')y--
  if(y<1||y>wind.length)return
  if('udg'.includes(stroke))v=Math.max(-2,Math.min(2,v+wind[y-1]))
  else if(stroke==='t'){v=0;x-=Math.sign(x)}
  else if(stroke==='l'||stroke==='r')v=stroke==='l'?-1:1
  else if(stroke==='b')v=-v
  else if(stroke==='a'){x=0;v=0}
  else if(stroke==='j'){y=5;v=0}
  else if(stroke==='s'){y=1;v=0}
  else v=0
  x+=v
  if(Math.abs(x)>6)return
  if(x===a[0]&&y===a[1])hit|=1
  if(x===b[0]&&y===b[1])hit|=2
  return {x,y,v,hit}
}
export const fly=(chart,path)=>Array.from(path).reduce((s,id)=>flight(chart,s,id),fresh())
export const home=s=>s.y===1&&Math.abs(s.x)<=1
