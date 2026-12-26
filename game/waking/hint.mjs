import {slide} from './field.mjs'

// Search only when asked. A duet moves one pair at a time. Each axis
// costs at least the larger of that pair's distances on the two boards.
// Stop long searches and let the caller look back through the undo stack.
export function nextSlide(start,aim,mode){
  const targets=Object.entries(aim).map(([i,p])=>[+i,p%5,Math.floor(p/5)])
  if(targets.some(([i,x,y])=>(i>=4?mode==='hand':mode==='face')&&start[i]!==5*y+x))return
  function distance(pos){
    const cost=[0,0,0,0,0,0,0,0]
    for(const [i,x,y] of targets){
      const v=i%4,dx=Math.abs(pos[i]%5-x),dy=Math.abs(Math.floor(pos[i]/5)-y)
      cost[v]=Math.max(cost[v],mode==='step'?dx:+!!dx)
      cost[v+4]=Math.max(cost[v+4],mode==='step'?dy:+!!dy)
    }
    return cost.reduce((a,b)=>a+b,0)
  }
  const seen=new Map()
  let remaining=6000
  function search(pos,left){
    const d=distance(pos)
    if(!d)return true
    if(d>left)return false
    // Eight base-25 digits fit in an exact JS integer.
    const key=pos.reduce((a,b)=>25*a+b,0)
    if(seen.get(key)>=left)return false
    seen.set(key,left)
    remaining--
    for(let v=0;v<4&&remaining>0;v++)for(let dir=0;dir<4&&remaining>0;dir++){
      const after=slide(pos,v,dir,mode)
      if(after[v]===pos[v]&&after[v+4]===pos[v+4])continue
      if(search(after,left-1))return [v,dir]
    }
    return false
  }
  for(let depth=distance(start);depth<=24&&remaining>0;depth++){
    const first=search(start,depth)
    if(first)return first
  }
}
