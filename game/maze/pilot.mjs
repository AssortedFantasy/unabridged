import {options,ready,berth} from './burrow.mjs'
// A bounded breadth-first search for the navigation school and authors.
// "switch" is a command but costs zero beats. Count commands here.
export function pilot(m,start,goal,limit=3200){
  const q=[start],parents=[-1],moves=[''],seen=new Set()
  const steam=m.tiles.includes('!')
  let stopped=false
  for(let i=0;i<q.length&&i<limit;i++){
    const s=q[i]
    if(ready(m,s)&&(berth(m,s)||s.out)&&goal(s)){
      const path=[]
      for(let j=i;j>0;j=parents[j])path.push(moves[j])
      return path.reverse()
    }
    if(s.out||s.t>=100)continue
    for(const [k,next] of options(m,s)){
      if(q.length>=limit){stopped=true;break}
      const sig=[next.body.join('.'),next.foot,+next.walk,next.boxes.join('.'),next.holes.join('.'),
        [...next.cargo].sort().join(''),next.flip,next.still,next.shed,next.skin,next.door,steam?next.t%3:0,next.out].join('/')
      if(seen.has(sig))continue
      seen.add(sig)
      q.push(next);parents.push(i);moves.push(k)
    }
    q[i]=null
  }
  return stopped?null:false
}
