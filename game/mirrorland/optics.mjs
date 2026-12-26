// Directions are headings, clockwise from north. A ray can split but each
// (colour, square, heading) is explored at most once. Keep the directed edges
// for migration, pilgrimages and the battles under the glass.
export const cells = 'A1 B1 C1 A2 B2 C2 A3 B3 C3'.split(' ')
export const names = ['plain','rising /','falling ＼','fork /','fork ＼']
export const symbols = ['·','/','＼','Y/','Y＼']
export const hues = ['dark','gold','blue','both']
export const dirs = ['north','east','south','west']
export function step(i,d){
  if([i<3,i%3===2,i>5,i%3===0][d])return -1
  return i+[-3,1,3,-1][d]
}
export const neighbors = cells.map((_,i)=>dirs.map((_,d)=>step(i,d)).filter(j=>j>=0))
function shine(board,i,d){
  const edges=cells.map(()=>[]), seen=new Set(), ports=[], hit=[], branches=[]
  function ray(i,d,path){
    const part=path?['from '+path.at(-1)]:[]
    branches.push(part)
    while(i>=0){
      const key=4*i+d
      if(seen.has(key)){
        part.push('↩'+cells[i])
        return
      }
      seen.add(key)
      part.push(cells[i])
      if(!hit.includes(i))hit.push(i)
      const kind=board[i], bend=kind%2?d^1:d^3
      function leave(h){
        const next=step(i,h)
        if(next>=0){
          if(!edges[i].includes(next))edges[i].push(next)
        }else{
          const port=dirs[h]+' '+cells[i]
          if(!ports.includes(port))ports.push(port)
        }
        return next
      }
      if(kind>=3){
        const split=leave(bend)
        if(split>=0)ray(split,bend,part)
        else branches.push([cells[i]+' ↗ '+dirs[bend]])
      }
      if(kind===1||kind===2)d=bend
      i=leave(d)
      if(i<0)part.push(dirs[d])
    }
  }
  ray(i,d)
  // A repeated state can be a merge. Only a reachable directed cycle
  // sustains a whirlpool. Nodes on crossing paths don't exchange beams.
  const loops=new Set()
  for(const start of seen){
    const queue=[start], walked=new Set()
    while(queue.length){
      const k=queue.pop()
      if(walked.has(k))continue
      walked.add(k)
      const p=k>>2, h=k%4, kind=board[p]
      const options=kind?[kind%2?h^1:h^3]:[h]
      if(kind>=3)options.push(h)
      for(const dir of options){
        const j=step(p,dir)
        if(j<0)continue
        const v=4*j+dir
        if(v===start)loops.add(start>>2)
        if(!walked.has(v))queue.push(v)
      }
    }
  }
  return {edges,ports,hit,loops:[...loops],path:branches.map(p=>p.join(' → ')).join(' · ')}
}
export function light(board){
  const gold=shine(board,3,1),blue=shine(board,1,2)
  const tones=cells.map((_,i)=>Number(gold.hit.includes(i))+2*Number(blue.hit.includes(i)))
  const flow=cells.map((_,i)=>[...new Set([...gold.edges[i],...blue.edges[i]])])
  return {gold,blue,tones,flow,whirl:[...new Set([...gold.loops,...blue.loops])]}
}
export function route(r){
  return 'Gold   '+r.gold.path+'\nBlue   '+r.blue.path+
    (r.whirl.length?'\nWhirlpool   '+r.whirl.map(i=>cells[i]).join(' '):'')
}
// Households change boats where rays cross. Returns the nearest matching pane.
export function down(flow,start,match){
  const q=[start],seen=new Set(q)
  for(const i of q)for(const j of flow[i]){
    if(seen.has(j))continue
    if(match(j))return j
    seen.add(j)
    q.push(j)
  }
  return -1
}
