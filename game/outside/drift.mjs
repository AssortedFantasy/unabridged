// A second, optional population on the same circumference. They are
// sampled after *each* expanded gesture, not once per shorthand route.
// Their positions survive backing out of the country. Rewinding a physical
// change rewinds them too, but not encounters already made permanent.
import {mod,read,bits,bright,glyph,join,view,compass,signs,saveRim,rollBack,etch,scribe,
  fill,range,fragment,pressure,prior,can,opened,enter,copy,faces} from './base.mjs'
const chords=[1,3,9]
const start=(f,n)=>({x:mod(f.p+[6,-12,27][n],81),d:[-1,1,-1][n]})
const newBrood=f=>({bodies:range(3).map(i=>start(f,i)),t:0})
const centre=(f,b)=>mod((b.x-f.p)*f.hand,81)
const drift=(f,x,d)=>mod(x+d,81)
const turn=(f,b,i)=>{
  const n=f.axis[b.x],r={...b}
  if(n===1)r.d*=-1
  const length=chords[mod(i+Number(n===2))]
  r.x=drift(f,b.x,r.d*length)
  return r
}
const groups=['⊕','◈','⊿']
const dots=(b,i)=>bright(i)+' '+signs(bits(b.x,4))+' '+(b.d<0?'◁':'▷')
function nextBodies(f,bodies){
  const next=bodies.map((b,i)=>turn(f,b,i))
  for(const [i,b] of next.entries()){
    if(next.some((other,k)=>k!==i&&other.x===b.x))b.d*=-1
  }
  return next
}
const overlay=(f,q)=>q.bodies.map((b,i)=>{
  const d=centre(f,b)
  return d===0?bright(i):d<5?'▷'+d:d>76?'◁'+(81-d):'·'
}).join(' ')
export function advance(f,t=1){
  if(!f.school||f.heldStill)return
  const h=f.school
  for(let beat=0;beat<t;beat++){
    h.bodies=nextBodies(f,h.bodies);h.t++
  }
}
export const proximity=f=>f.school&&!f.heldStill?overlay(f,f.school):''
const present=(f,b,i)=>b.x===f.p&&read(f)===i
export const resonances=f=>f.caught?.filter(Boolean).length||0
function meet(c,i){
  const f=c.f,s=f.school
  f.caught[i]=true
  s.bodies[i]=start(f,i)
  c.give('otGrain',2)
  c.xp(['wild','heart','lore'][i],2)
  etch(c,[
    'The pale thread moves across the field of vision. Its end has gone through the centre of the eye. The other end is still far off.',
    'A smell of wet metal. For an instant the moving body is hard enough to leave parallel grooves in your palm.',
    'There is no sensation of impact. All the nearer lines turn in the same direction. Much later a second displacement passes under them.'
  ][i])
  if(resonances(f)===3){
    c.mark('drift','● ∩ ▲ ∩ ■')
    etch(c,'⋈　⊗')
  }
}
export function hear(c,add){
  const f=c.f
  if(!f.school||f.heldStill)return
  const signal=scribe(add,'⋈')
  f.school.bodies.forEach((b,i)=>{
    if(!f.caught[i]&&present(f,b,i))signal('catch'+i,'⋈　'+bright(i),()=>meet(c,i))
  })
}
// The hand has the shape of the work it has done. Each profession changes
// an actual operator. New professions can add a gesture without changing
// the population rule. Nothing here reads a player name or mutable prose.
const marks={
  clock:['Ⅰ　Ⅰ　Ⅰ','Three displacements without translation',f=>advance(f,3)],
  join:['⊞　9 + 9','Exchange the two adjoining groups of nine',f=>{
    for(let i=0;i<9;i++)swap(f,i,i+9)
  }],
  waste:['○　←　…','Gather the nearest mark ahead into the centre',f=>{
    const j=range(80).map(i=>i+1).find(i=>read(f,i))
    if(j)swap(f,0,j)
  }],
  palm:['●　│　○','Take the centre mark under the other side',f=>{
    const old=read(f)
    f.axis[f.p]=f.hidden||0;f.hidden=old
  }],
  salt:['●　⇄　＋27','Carry the centre through a third of the circumference',f=>{
    swap(f,0,27);f.p=mod(f.p+27*f.hand,81)
  }],
  barter:['▲　⇄　■','Exchange the second and third moving bodies',f=>{
    ;[f.school.bodies[1],f.school.bodies[2]]=[f.school.bodies[2],f.school.bodies[1]]
  }],
  ward:['⋈　▷ │','Turn all approaching points away',f=>{
    for(const b of f.school.bodies) b.d=mod(b.x-f.p,81)<=40?1:-1
  }],
  wolf:['◁　⋈　▷','Cross to the nearest moving point without consuming a beat',f=>{
    f.p=f.school.bodies.slice().sort((a,b)=>distance(f,a)-distance(f,b))[0].x
  }],
  edge:['←　×　→','Reverse the short section about the cut',f=>{
    for(let i=1;i<=4;i++)swap(f,-i,i)
  }],
  field:['○○○　＋','Gather three adjacent marks into a single remainder',f=>{
    f.axis[f.p]=mod(read(f,-1)+read(f)+read(f,1))
    f.axis[mod(f.p-1,81)]=0;f.axis[mod(f.p+1,81)]=0
  }],
  bear:['⋈　…　×','Advance until one point returns here, up to eighty-one steps',f=>{
    for(let i=0;i<81;i++){
      advance(f)
      if(f.school.bodies.some(b=>b.x===f.p))break
    }
  }],
  ford:['≈　⋈','Turn along the only point that travels by nines',f=>{
    const b=f.school.bodies[2]
    f.p=b.x;f.hand=b.d
  }],
  folio:['⊞　＋27','Copy nine marks to a corresponding position',f=>{
    for(let i=-4;i<=4;i++)f.axis[mod(f.p+(i+27)*f.hand,81)]=read(f,i)
  }],
  glass:['○△□　⇄　□△○','Invert the pale and the rectangular in this window',f=>{
    for(let i=-4;i<=4;i++)f.axis[mod(f.p+i,81)]=2-f.axis[mod(f.p+i,81)]
  }],
  oracle:['⋈　◇ → ●','Advance to the first possible direct contact, up to twenty-seven steps',f=>{
    for(let i=0;i<27;i++){
      if(f.school.bodies.some((b,j)=>present(f,b,j)))break
      advance(f)
    }
  }],
  hand:['← ＋ →','Move each neighbouring mark one place inward',f=>{
    swap(f,-1,0);swap(f,1,0)
  }],
  house:['⋈　│','Place all three bodies on the nearest threshold',f=>{
    const at=f.mouths[f.back]??0
    for(const b of f.school.bodies)b.x=at
  }],
  oath:['⋈　↑↓','Keep the body at hand fixed for one movement of the others',f=>{
    const old=f.school.bodies.map(b=>({...b}));advance(f)
    old.forEach((b,i)=>{if(b.x===f.p)f.school.bodies[i]=b})
  }]
}
function swap(f,i,j){
  const x=mod(f.p+i*f.hand,81),y=mod(f.p+j*f.hand,81)
  ;[f.axis[x],f.axis[y]]=[f.axis[y],f.axis[x]]
}
function distance(f,b){
  const a=centre(f,b)
  return Math.min(a,81-a)
}
export function tideView(c){
  const f=c.f,s=f.school
  if(!s)return join([compass(f),'○　→　Ⅰ\n△　⇄　Ⅰ\n□　→　Ⅲ','Three traces crossing the circumference. Each moves when the nearest surface moves. The traces continue while you look away.'])
  const next=nextBodies(f,s.bodies)
  const v=s.bodies.map((b,i)=>{
    const z=dots(b,i)+'　'+glyph(f.axis[b.x])
    const show=can(c,['hiss','pair','knee'][i])||c.wears('otVein')
    return z+(show?'　→ '+dots(next[i],i):'')+(f.caught[i]?' ◆':'')
  })
  return join([
    compass(f)+'　'+fragment(f),v.join('\n'),overlay(f,s),
    '○　→　Ⅰ\n△　⇄　Ⅰ\n□　→　Ⅲ\nⅠ   Ⅲ   Ⅸ   Ⅰ',
    'A point touching a triangle recoils. A square stretches the next displacement to the next interval in the cycle. Points landing on the same mark all recoil.',
    f.heldStill?'⋈　│':'',
    c.job&&marks[c.job]?marks[c.job][0]:'',
    resonances(f)===3?'⋈　⊗':''
  ])
}
export function tides(c,add){
  const f=c.f,s=f.school
  const button=scribe(add,'⋈')
  if(!s){
    button('startTide','⋈ ＋',()=>{
      f.school=newBrood(f);f.caught=fill(3,false);f.heldStill=false
      // A roll back across the creation of the bodies only rewinds matter.
      c.log(tideView(c))
    })
    return
  }
  button('quiet',f.heldStill?'⋈　▷':'⋈　│',()=>{
    f.heldStill=!f.heldStill;c.log(f.heldStill?'⋈　│':'⋈　▷')
  })
  button('resetTide','⟲　⋈',()=>{f.school=newBrood(f);c.log(overlay(f,f.school))})
  if(!f.heldStill){
    const action=(id,label,func,hint='')=>button(id,label,()=>{
      saveRim(f)
      func(f)
      etch(c,compass(f)+'　'+fragment(f)+'　'+overlay(f,f.school))
    },f.audio?hint:'')
    action('beat','⋈　Ⅰ',v=>advance(v))
    action('count','⋈　Ⅸ',v=>advance(v,9))
    // A still hand can mark the surface without moving the bodies.
    action('stay','↻ │',v=>{v.axis[v.p]=mod(v.axis[v.p]+1)})
    const job=marks[c.job]
    if(job)action('hand',job[0],job[2],job[1])
    if(f.undo.length)button('reverse','⟲　1',()=>{rollBack(f);etch(c,fragment(f))})
    hear(c,add)
  }
}
