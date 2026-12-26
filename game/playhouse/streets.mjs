// The eighth stair. A character only tries something new when arriving alone.
// One shared roll of film for the two walkers. No time passes until exposure.
import {cast} from './blocking.mjs'
export const sites=['Yacht','Back kitchen','Kite rail','Guardroom','Public bath','Empty plinth','Bunkhouse','Wake','Newspaper']
export const needs=['','home','freedom','trouble','strangers','freedom','home','strangers','trouble']
export const lanes=[[1,4,5,8],[0,2,5],[1,3,6],[2,4,7],[3,0,8],[0,6,1],[5,7,2],[6,8,3],[7,0,4]]
export const habits=['trouble','strangers','home','freedom','trouble','home']
const paths=[[3,6],[4,2],[1,7],[8,2],[5,3],[4,6]]
export const pairNo=(i,j)=>i*(11-i)/2+j-i-1
export function start(ids,tastes,extra=false){
  return {ids,asks:ids.map(i=>[habits[i],tastes[i]]),pos:[0,0],got:[0,0],history:[],limit:8+Number(extra)}
}
export function ways(g,k){
  const x=g.pos[k], path=paths[g.ids[k]]
  return path.includes(x)?[...lanes[x],path.find(y=>y!==x)]:lanes[x]
}
export function foot(g,k,to){
  const pos=g.pos.slice(),got=g.got.slice()
  const event=g.asks[k].indexOf(needs[to])
  if(to!==g.pos[1-k]&&event!==-1)got[k]|=1<<event
  pos[k]=to
  return {...g,pos,got}
}
export const together=g=>g.got[0]===3&&g.got[1]===3&&g.pos[0]===g.pos[1]
export function show(g,k){
  return cast[g.ids[k]]+' at '+sites[g.pos[k]]+' · '+g.asks[k].map((n,i)=>(g.got[k]&(1<<i)?'✓ ':'… ')+n).join(', ')
}
// Invoked only on a hint. At most 9*9*4*4 distinct states.
export function route(g,target=-1){
  const seen=new Set(),q=[[g,[]]]
  for(let n=0;n<q.length;n++){
    const [s,steps]=q[n]
    if(together(s)&&(target<0||s.pos[0]===target))return steps
    if(steps.length+g.history.length>=g.limit)continue
    for(let k=0;k<2;k++)for(const to of ways(s,k)){
      const t=foot(s,k,to),id=t.pos.join('')+t.got.join('')
      if(!seen.has(id)){seen.add(id);q.push([t,[...steps,[k,to]]])}
    }
  }
}

