import {anchors,faces,edgeOf,tier,progress,keep,undo,scribe,enter,join,mod,signs,centre,range,pressure,prior,
  etch,saveRim,read,turn,cross,N,senses,allDepth,ids,frame} from './base.mjs'
import {tooth,pair,knee} from './hard.mjs'
import {cut,hiss,lash} from './soft.mjs'
import {seams,frond} from './ribbon.mjs'
export const chambers={tooth,pair,knee,hiss,cut,lash}
const dark=[
  ['A vertical grain. The whole surface seems jammed into the slit at the top.','Very far along the grain a tremor has started in two different places.','A row of deep holes opening exactly in time with the pressure.'],
  ['A fulcrum with two unbroken reflections.','In the gap behind the second one something long and flat has turned over.','The two sections leave each other by different sides of the join.'],
  ['The angle collapses. For a moment the three channels occupy less space than a point.','Each time the joint turns, one side of the world falls through a little further.','There is a dark fluid in the fifth angle. It climbs up the hollow of the joint without touching a wall.'],
  ['A standing wave appears in a place the two bands have not yet reached.','For a long interval the lower crest runs backward along its own wake.','One surface retains the passing wave long enough to split it again. The result is almost black.'],
  ['When the edges meet, the seam runs on past the material.','The interior has an unbroken edge. Its length cannot be reconciled with the length of the outer surface.','A minute depression in the plane. At the bottom of it the plane is intact.'],
  ['A fine burnt trace around the edge of the new tissue.','The lining climbs through the pores and hardens.','All three openings empty onto the same narrow strip of light. Whatever was on its other side has pulled away.']
]
export function arrive(c,k){
  const f=c.f
  if(!f.boards[k])f.boards[k]=chambers[k].create(0)
  enter(c,anchors[k].where)
}
export function pocketView(c){
  const f=c.f,k=edgeOf(c.at),m=chambers[k],s=f.boards[k]
  const d=tier(f,k),h=pressure(c,k)
  return join([
    centre(anchors[k].code)+'　'+progress(d)+'　'+(s.grade+1)+(prior(c,k)?' ∶':'')+(h?' '+(h===2?'◆':'◇'):''),
    m.view(s,c),m.solved(s)?'◆　'+anchors[k].sign+'　◆':'',
    s.fixed?dark[ids.indexOf(k)][s.grade]:'',
    d?frond(k,d):'',
    s.fixed?'↑　'+signs(m.shade(s)):''
  ])
}
const transfer=(f,k,s)=>{
  const material=chambers[k].shade(s)
  saveRim(f)
  for(const [j,u] of material.entries()){
    const at=mod(f.p+(j+1)*9*f.hand,N)
    f.axis[at]=mod(f.axis[at]+u)
  }
}
function set(c,k,s){
  const f=c.f
  if(s.fixed)return
  s.fixed=true
  const sig=anchors[k].sign
  const first=tier(f,k)<s.grade+1
  f.depth[k]=Math.max(s.grade+1,tier(f,k))
  if(first){
    c.xp(senses[k][0],3)
    if(s.grade===0){
      c.give(anchors[k].prize)
      c.mark(k,sig+'　◆◇◇')
    }else if(s.grade===1)c.give('otGrain',2)
    else {
      c.give('otGrain',3)
      c.mark(k+'3',sig+'　◆◆◆')
    }
    if(allDepth(f)===18)c.mark('all','◆ ◆ ◆   ◆ ◆ ◆')
  }
  etch(c,dark[ids.indexOf(k)][s.grade]+'\n'+frond(k,tier(f,k)))
}
export function pocket(c,add){
  const f=c.f,k=edgeOf(c.at),s=f.boards[k],m=chambers[k]
  const sig=anchors[k].sign
  const put=scribe(add,sig+'　'+(s.grade+1))
  const pad=scribe(add,'⋯')
  if(!s.fixed){
    if(m.solved(s))put('join','◆　'+sig+'　◆',()=>set(c,k,s))
    m.options(s,c,(id,label,fn,group,hint)=>{
      const button=group?scribe(add,group):put
      button(id,label,()=>{
        keep(s)
        const note=fn()
        c.log(note+(m.solved(s)?'　◆':''))
      },hint||'')
    })
    if(s.past?.length)pad('undo','⟲　1',()=>{undo(s);c.log(m.view(s,c))})
  }else{
    if(s.grade<2)put('further',sig+'　⇣　'+(s.grade+2),()=>{
      f.boards[k]=m.create(s.grade+1);c.log(m.view(f.boards[k],c))
    })
    put('press','⊞　'+signs(m.shade(s)),()=>{
      transfer(f,k,s)
      etch(c,signs(range(9).map(j=>read(f,(1+j)*9))))
    },'⊞　＋ 9')
    if(s.grade===2){
      const m=seams.find(v=>v.pair.includes(k))
      put('incise',faces[m.where]+'　'+centre(m.key),()=>{
        saveRim(f)
        for(const [i,n] of [...m.key].entries()) f.axis[mod(f.p+f.hand*(i-2),N)]=Number(n)
        enter(c,'otRim')
      })
    }
  }
  pad('reset','⟲　'+sig+'　'+(s.grade+1),()=>{
    f.boards[k]=m.create(s.grade)
    c.log('⟲ '+sig+' '+(s.grade+1))
  })
  if(tier(f,k)>0)for(const target of range(Math.min(tier(f,k)+1,3)))if(target!==s.grade&&(!s.fixed||target!==s.grade+1))
    pad('grade'+target,sig+'　'+(target+1),()=>{
      f.boards[k]=m.create(target)
      c.log('⟲ '+sig+' '+(target+1))
    },'⟲ '+sig)
  pad('rise','↑　'+faces.otRim,()=>enter(c,'otRim'))
}
