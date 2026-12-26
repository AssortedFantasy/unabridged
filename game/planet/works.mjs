import {sites,ring} from './world.mjs'
// The same masks that run the broken mill can take over the world's
// incoming light. Applied patterns are snapshots, not live references.
const plates=[[5,0,1],[0,2,4],[5,0,1]]
const start=[2,1,4]
const names=['Copper','Bone','Glass']
const count=r=>sites.map((_,i)=>plates.reduce((n,mask,j)=>n+Number(mask.includes(ring(i-r[j]))),0))
const standard=[3,2,1,0,1,2]
const aligned=f=>count(f.cams).every((v,i)=>v===standard[i])
const change=(r,i,d)=>{
  const out=[...r]
  out[i]=ring(out[i]+d)
  if(i===0)out[1]=ring(out[1]-d)
  if(i===1)out[2]=ring(out[2]+d)
  return out
}
export const works=()=>({cams:[...start],mill:null,fixed:false})
export function workshop(f){
  const user=f.cover==='mill'
  return [
    'A man in a yellow paper hat introduces himself as the noon shift. He keeps a little garden under the artificial sun. The carrots are black on one side and frozen on the other.',
    !f.fixed?'“I’ll cover for Tebb once you can give me an ordinary afternoon.” Match the incoming light. Turn copper and bone moves the other way. Bone drives glass the same way. Glass turns alone.':user?'Turn the shutters to design your own sunlight. Send it down the line to take effect next age.':'The first orange leaf is unfolding. The noon shift has agreed to act as a relief sun.',
    'Order from noon, heading east · A B C D E F\n'+plates.map((mask,j)=>names[j]+' · '+sites.map((_,i)=>mask.includes(ring(i-f.cams[j]))?'1':'–').join(' ')).join('\n'),
    'Incoming · '+count(f.cams).join(' ')+'\n'+(user?'In use · '+(f.mill||standard).join(' '):'Wanted · '+standard.join(' '))
  ].join('\n\n')
}
export function gears(c,add){
  const f=c.f
  if(f.fixed&&f.cover!=='mill')return
  names.forEach((name,i)=>{
    for(const d of [-1,1]){
      const next=change(f.cams,i,d)
      add('turn'+i+(d>0?'E':'W'),name+(d>0?' east':' west'),{hours:0,group:'Turn the shutters',hint:'Incoming · '+count(next).join(' ')},()=>{f.cams=next})
    }
  })
  add('reset','Reset shutters',{hours:0},()=>{f.cams=f.fixed?[0,0,0]:[...start]})
  if(!f.fixed)add('start','Start the noon shift',{disabled:!aligned(f)?'Match all six light levels.':''},()=>{
    f.fixed=true;f.spare=true;c.xp('craft',3)
    c.log('The carrots begin to cast a normal shadow. The man stuffs both pockets of your trousers with spare fuel. “Thanks for getting it working before the tomatoes.” Future launches carry two extra fuel.')
  })
  else add('use','Send the light to your world',{hint:'Apply this pattern before the next age. Reset and send again for normal light.'},()=>{
    f.mill=aligned(f)?null:count(f.cams)
    c.log('The message goes down the line. You feel the warmth rearranging itself on your skin.')
  })
}
