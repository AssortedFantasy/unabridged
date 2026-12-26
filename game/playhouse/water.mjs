// In a cue xy, x is the verb (0..5 old, 6..11 new, 12..13 stagehands)
// and y is the object (6 for the bit of scenery). A subject may speak once.
// Smaller numbers mean nearer the surface. Each move is fully deterministic.
import {cast} from './blocking.mjs'
export const waters = ['Air','Flies','Boxes','Pit','Mud']
export const verbs = [
  ['absolves','Raise anyone else one level.'],
  ['carries','Go up one together from the same level.'],
  ['pursues','Join anyone else, anywhere.'],
  ['detonates','Launch someone here or one level away up two. Sink one yourself.'],
  ['serves','Swap places with anyone else.'],
  ['drowns','Sink one and pull anyone higher or level down with you.'],
  ['confesses to','Go down to join someone lower. Your old neighbours all rise one.'],
  ['scares','Chase everyone on a different level one step away from you.'],
  ['abandons','Leave anyone on your level. Jump to Air while they sink one.'],
  ['repairs','Bring anyone within two levels to your own position.'],
  ['invites','Bring everyone lower than the guest up to their level. You stay.'],
  ['resigns to','Give up your place to someone higher and push them to Mud. Rise to Air.'],
  ['hoists','Move anyone up one on the line. Uses your single stagehand cue.'],
  ['lowers','Move anyone down one on the line. Uses your single stagehand cue.']
]
export const key = v=>v>=12?6:v%6
export const subject=v=>v>=12?'Nella':cast[v%6]
export const words=(p,v,t)=>subject(v)+' '+verbs[v][0]+ ' '+(cast[t]||p.thing)
export function step(pos,v,t){
  const i=key(v), x=pos[i], y=pos[t], out=pos.slice()
  if(v<12&&i===t)return
  switch(v){
    case 0: case 12: out[t]--;break
    case 1: if(x!==y)return;out[t]--;out[i]--;break
    case 2: out[i]=y;break
    case 3: if(Math.abs(x-y)>1||!y)return;out[t]-=2;out[i]++;break
    case 4: out[i]=y;out[t]=x;break
    case 5: if(y>x||x===4)return;out[t]=out[i]=x+1;break
    case 6: if(y<=x)return;out[i]=y;pos.forEach((z,j)=>{if(j!==i&&z===x)out[j]--});break
    case 7: if(x===y)return;pos.forEach((z,j)=>{if(z===y)out[j]+=Math.sign(y-x)});break
    case 8: if(x!==y||!x)return;out[i]=0;out[t]++;break
    case 9: if(Math.abs(x-y)>2)return;out[t]=x;break
    case 10: pos.forEach((z,j)=>{if(j!==i&&z>y)out[j]=y});break
    case 11: if(y>=x)return;out[t]=4;out[i]=0;break
    case 13: out[t]++;break
  }
  for(let j=0;j<out.length;j++)out[j]=Math.min(4,Math.max(0,out[j]))
  if(out.some((z,j)=>pos[j]!==z))return out
}
export function recall(page,lines){
  let pos=page.pos.split('').map(Number)
  const said=[]
  for(const [v,t] of lines){pos=step(pos,v,t);said.push(key(v))}
  return {pos,said}
}
// Numeric depth, . for free, letters a..g to match that actor’s depth.
export function fits(pos,c){
  for(let i=0;i<7;i++)if(c[i]!=='.'&&pos[i]!==(c[i]<='4'?Number(c[i]):pos[c.charCodeAt(i)-97]))return false
  return true
}
export function changes(p,pos,out){
  return pos.flatMap((z,j)=>out[j]!==z?[(cast[j]||p.thing)+' '+waters[z]+' → '+waters[out[j]]]:[]).join(' · ')
}
export function limits(p,pos,cond){
  return cond.split('').flatMap((ch,i)=>{
    if(ch==='.')return []
    const target=ch<='4'?+ch:ch.charCodeAt(0)-97, level=ch<='4'
    const ok=pos[i]===(level?target:pos[target])
    return [(ok?'✓ ':'… ')+(cast[i]||p.thing)+(level?' in '+waters[target]:' with '+(cast[target]||p.thing))]
  }).join(' · ')
}
