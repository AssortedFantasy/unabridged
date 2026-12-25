// The first three textures. Return operators, not scripts. A gesture is a
// mutation of the texture's private state. See pockets.mjs for transaction,
// rewind, projection back onto the outer surface and the next stratum.
import {range,fill,mod,signs,bright,glyph,frame,join,same,pressure,prior,sums} from './base.mjs'

const radii=[[0,1],[-1,0,1],[-3,0,1,3]]
function strike(s,d=1){
  const stencil=radii[s.grade]
  for(const dx of stencil){
    const at=mod(s.at+dx*s.h,s.row.length)
    s.row[at]=mod(s.row[at]+d)
  }
  if(s.grade===1)s.at=mod(s.at+2,s.row.length)
  if(s.grade===2){
    s.at=mod(s.at+s.h,s.row.length)
    s.h=-s.h
  }
}
export const needles=['11121','0020220','020012210']
export const tooth={
  create:grade=>({grade,row:fill(5+2*grade),at:0,h:1}),
  view(s,c){
    const near=pressure(c,'tooth')
    const head=range(s.row.length).map(i=>i===s.at?s.h===1?'▶':'◀':'·').join(' ')
    const weights=range(s.row.length).map(i=>radii[s.grade].some(d=>mod(s.at+d*s.h,s.row.length)===i)?'↻':'·').join(' ')
    return join([
      [...needles[s.grade]].map(glyph).join(' '),
      head+'\n'+s.row.map(glyph).join(' ')+'\n'+weights,
      near?needleHeat(s):'',
      s.grade?['','Under each tooth a small length of wet tissue. After a pressure, two spaces further on, it contracts.','Two tips of the same filament. When one retreats the other has already begun to press.'][s.grade]:''
    ])
  },
  options(s,c,put){
    for(const dir of [-1,1])put(dir===1?'r':'l',dir===1?'▷':'◁',()=>{
      s.at=mod(s.at+dir,s.row.length);return frame(s.row,s.at)
    })
    put('x','↻',()=>{strike(s);return frame(s.row,s.at)})
    if(pressure(c,'tooth')===2)put('backlash','↺',()=>{strike(s,2);return frame(s.row,s.at)})
    if(prior(c,'tooth'))put('still','↻ │',()=>{
      const {at,h}=s;strike(s);s.at=at;s.h=h;return frame(s.row,s.at)
    })
  },
  solved:s=>s.row.join('')===needles[s.grade],
  shade:s=>s.row
}
function needleHeat(s){
  return s.row.map((v,i)=>['●','·','∶'][mod(Number(needles[s.grade][i])-v)]).join(' ')
}

export const needles2=[
  {n:5,a:[0,4],b:[4,4],phase:0,walls:[[2,2]],aim:[[1,1],[3,1]]},
  {n:5,a:[0,2],b:[4,2],phase:0,walls:[[1,1],[1,3],[3,3]],aim:[[3,2],[1,0]]},
  {n:7,a:[1,5],b:[5,1],phase:1,walls:[[0,0],[2,1],[1,3],[4,3],[2,4],[5,4],[6,6]],aim:[[5,3],[2,3]]}
]
const moves=[[1,0],[0,1],[-1,0],[0,-1]]
const arrows=['→','↓','←','↑'],steps=['r','d','l','u']
function slide(a,m,n,walls){
  const b=[a[0]+moves[m][0],a[1]+moves[m][1]]
  if(b.some(i=>i<0||i>=n)||walls.some(v=>same(v,b)))return a
  return b
}
function double(s,i,locked=false){
  const p=needles2[s.grade]
  const a=slide(s.a,i,p.n,p.walls)
  const r=mod(2-i+s.phase,4)
  const b=slide(s.b,r,p.n,p.walls)
  s.note=[i===0?'→':arrows[i],arrows[r],a===s.a?'×':'·',b===s.b?'×':'·'].join(' ')
  // A single blocked face puts a quarter turn into the coupling.
  if(!locked&&s.grade&&((a===s.a)!==(b===s.b)))s.phase=mod(s.phase+(b===s.b?1:-1),4)
  if(s.grade===2&&same(a,b))s.phase=mod(s.phase+2,4)
  s.a=a;s.b=b
}
export const pair={
  create(grade){
    const {a,b,phase}=needles2[grade]
    return {grade,a:a.slice(),b:b.slice(),phase,note:''}
  },
  view(s,c){
    const p=needles2[s.grade]
    const matrix=range(p.n).map(y=>range(p.n).map(x=>{
      const q=[x,y]
      if(same(s.a,q)&&same(s.b,q))return '◆'
      if(same(s.a,q))return same(q,p.aim[0])?'◎':'●'
      if(same(s.b,q))return same(q,p.aim[1])?'▲':'■'
      if(p.walls.some(w=>same(q,w)))return '×'
      if(same(p.aim[0],q))return '○'
      if(same(p.aim[1],q))return '□'
      return '·'
    }).join('　')).join('\n')
    const shadow=pressure(c,'pair')?arrows.map((x,i)=>x+arrows[mod(2-i+s.phase,4)]).join('   '):'→  '+arrows[mod(2+s.phase,4)]
    return join([matrix,'● → ○     ■ → □\n'+shadow,s.note,
      s.grade?'There is one contact between the two. Press it against the edge. The second surface inclines by a quarter turn.':'',
      s.grade===2?'Where the points coincide, one goes through the other.':''])
  },
  options(s,c,put){
    steps.forEach((name,i)=>put(name,arrows[i],()=>{double(s,i);return s.note}))
    if(pressure(c,'pair')===2)put('rotate','■ ↻',()=>{
      s.phase=mod(s.phase+1,4);return '→  '+arrows[mod(2+s.phase,4)]
    })
    if(prior(c,'pair'))put('swap','● ⇄ ■',()=>{
      ;[s.a,s.b]=[s.b,s.a];return '■ ⇄ ●'
    })
  },
  solved:s=>same(s.a,needles2[s.grade].aim[0])&&same(s.b,needles2[s.grade].aim[1]),
  shade:s=>[...s.a,...s.b,s.phase]
}

// A 3-torus with framed seams. fwd, down and side form a signed basis.
// Coordinates can coincide without the transported frame agreeing.
const names=['','◯','△','□']
const direction=x=>(x<0?'−':'+')+names[Math.abs(x)]
const joint=s=>signs(s.r)+'   '+direction(s.fwd)+' ∶ '+direction(s.up)
export const goals=[
  [[[2,1,0],2,3]],
  [[[0,0,2],-3,1], [[2,0,0],-1,2]],
  [[[0,1,0],-3,1], [[2,1,0],2,1], [[1,2,0],2,-3]]
]
const target=s=>goals[s.grade][s.hits]
function touch(s){
  const g=target(s)
  if(g&&same(g[0],s.r)&&g[1]===s.fwd&&g[2]===s.up)s.hits++
}
function pivot(s,i){
  const {fwd:x,side:y,up:z}=s
  if(i===0){s.fwd=y;s.side=-x}
  if(i===1){s.fwd=-y;s.side=x}
  if(i===2){s.fwd=z;s.up=-x}
  if(i===3){s.fwd=-z;s.up=x}
  if(i===4){s.side=-z;s.up=y}
  if(i===5){s.side=z;s.up=-y}
}
function push(s,n=1,quiet=false){
  const k=Math.abs(s.fwd)-1
  const sign=Math.sign(s.fwd)*n
  const next=s.r[k]+sign
  s.r[k]=mod(next)
  s.bent=next<0||next>2
  if(s.bent&&s.grade&&!quiet){
    pivot(s,sign>0?4:5)
    if(s.grade===2){
      const a=(k+1)%3,b=(k+2)%3,t=s.r[a]
      s.r[a]=sign>0?s.r[b]:2-s.r[b]
      s.r[b]=sign>0?2-t:t
    }
  }
}
export const knee={
  create:grade=>({grade,r:[0,0,0],fwd:1,side:2,up:3,hits:0}),
  view(s,c){
    const g=target(s)
    const n=pressure(c,'knee')
    return join([
      '◯   △   □\n'+joint(s)+'   '+(s.bent?'⌒':'·'),
      g?'↓　'+joint({r:g[0],fwd:g[1],up:g[2]}):'◆',
      n?'↷ '+direction(s.side)+'   ↶ '+direction(-s.side)+'   ↑ '+direction(s.up)+'   ↓ '+direction(-s.up):'',
      goals[s.grade].map((_,i)=>s.hits>i?'●':'○').join(' '),
      s.grade?'Nowhere does the surface end. At the join, one face comes under the next. The angle persists.':'Three perpendicular channels. Two remain open behind the moving joint.',
      s.grade===2?'On each passage through a join the whole section turns with you.':''
    ])
  },
  options(s,c,put){
    const mutate=fn=>()=>{s.bent=false;fn();touch(s);return joint(s)+(s.bent?' ⌒':'')}
    put('x','⊿ →',mutate(()=>push(s)))
    ;['↷','↶','↑','↓'].forEach((letter,i)=>put(steps[[0,2,3,1][i]],letter,mutate(()=>pivot(s,i))))
    if(pressure(c,'knee')===2)put('hinge','∶ ↻',mutate(()=>pivot(s,4)))
    if(prior(c,'knee'))put('shield','⊿ │',mutate(()=>push(s,1,true)))
  },
  solved:s=>!target(s),
  shade:s=>[...s.r,Math.abs(s.fwd),Math.abs(s.up)]
}
