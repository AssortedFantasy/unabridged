// Below the three large cavities, coincidence itself is traversable.
// Pinning can substitute ONE previously observed response at a time.
// Alternatively one material arrangement can satisfy all experiments.
import {mod,range,signs,bright,glyph,bits,join,saveRim,rollBack,can,opened,prior,tier,pressure,faces,
  scribe,enter,etch,chart,copy} from './base.mjs'
import {deep,testsOn,openVault} from './volume.mjs'
import {wideCode,underCode} from './ribbon.mjs'
const stamps=['otCone','otFin','otEmpty']
const inspect=(c,i)=>c.wears(stamps[i])||c.f.caught?.[i]||opened(c,['tooth','knee','lash'][i])||
  prior(c,['pair','hiss','cut'][i])||pressure(c,['tooth','knee','lash'][i])===2
const asMarks=list=>list.map(t=>t?'◆':'◇').join('')
function allTests(f){
  const test=testsOn(f)
  const raw=test.map(row=>row.every(Boolean))
  const solved=raw.map((v,i)=>v||f.clamp===deep[i])
  const done=deep.map(k=>!!f.vaults[k])
  return {test,raw,solved,done}
}
export function belowView(c){
  const f=c.f
  const {test,raw,solved,done}=allTests(f)
  const geometry=deep.map((k,i)=>faces[k]+'　'+(done[i]?'●':'○')+'　'+asMarks(test[i])+
    (f.clamp===k?' │':''))
  return join([
    ...geometry,
    '⊗　'+asMarks(solved),
    'The bottom is common to all three. A displacement of the upper sheet makes a hollow in the lower one. Through the hollow the upper side of the first sheet comes into view.',
    f.clamp?'One indentation has been left open. The face will keep it until another is made.':'',
    f.vaults.otBelow?'≀　'+signs(wideCode):'',
    f.concord?'●●●　↺　'+signs(underCode.slice(0,3))+' · · · ·':'',
    raw.every(Boolean)?'Three distant pressures meeting at a point smaller than any of them.':''
  ])
}
export function below(c,add){
  const f=c.f,{raw,solved,done}=allTests(f),put=scribe(add,'∶')
  for(const [i,k] of deep.entries()){
    if(f.knots[k]!=null)put('face'+k,'⇆　'+faces[k],()=>openVault(c,k))
    if(raw[i]&&done[i]&&inspect(c,i)&&f.clamp!==k)put('clamp'+i,'│　'+faces[k]+'　◆',()=>{
      f.clamp=k;c.log(faces[k]+' ┃')
    })
  }
  if(f.clamp)put('loose','│　×',()=>{f.clamp='';c.log('│ → ·')})
  if(solved.every(Boolean)&&done.every(Boolean)&&(!f.vaults.otBelow||!f.concord&&raw.every(Boolean))){
    scribe(add,'⊗')('join','⊗　◆◆◆',()=>{
      if(!f.vaults.otBelow){
        c.mark('coincide','∥ ∩ ⬡ ∩ ⊙')
        f.vaults.otBelow=true;c.give('otGrain',5);c.xp('lore',3)
        etch(c,'The point extends indefinitely on either side. Its width is unchanged.\n≀　'+signs(wideCode))
      }
      if(raw.every(Boolean)){
        c.mark('one','⊗　●●●')
        f.concord=true;c.give('otArc')
        etch(c,'Three thicknesses, one edge. The edge has come away in your hand.')
      }
    })
  }
  if(f.vaults.otBelow){
    // Exit material can be printed here using only the recorded agreement.
    // The wide entrance remains a physical pattern on the field.
    put('fold','↗　≀',()=>{
      saveRim(f)
      for(const [i,v]of [...wideCode].entries())f.axis[mod(f.p+(i-4)*f.hand,81)]=Number(v)
      enter(c,'otRim')
    },signs(wideCode))
  }
  put('rise','↑　'+faces.otRim,()=>enter(c,'otRim'))
}

// A solid with seven scales. Its 1,280,000,000 sites are implicit.
// Each coordinate is stored little-endian (a physical power of three).
export const order=7, side=3**order
const axes=['○','△','□']
const rowName=['●','▲','■']
export const addresses=[
  ['0200022','2002200','0022202'],
  ['2201202','0022021','2200122'],
  ['1020002','2022200','2202012'],
  ['0021021','1020022','0222100'],
  ['2201220','2212022','0122022'],
  ['2210220','0222102','1000201']
]
const grain=(n,i)=>Math.floor(n/3**i)%3
const read=n=>bits(n,order)
const outer=n=>parseInt(n,3)
const str=(xyz)=>xyz.map(v=>signs(read(v))).join(' ∶ ')
const positive=(a)=>a.every(v=>v>=0&&v<side)
export const inhabitable=a=>positive(a)&&range(order).every(k=>a.filter(n=>grain(n,k)===1).length<=1)
const bands=a=>range(order).map(k=>a.map(n=>grain(n,k)))
const align=(a,b)=>a.map((v,i)=>read(v).map((k,n)=>k===read(b[i])[n]))
const bracket=(a,b)=>align(a,b).map(r=>r.filter(Boolean).length)
const same=(a,b)=>a.every((v,i)=>v===b[i])
const stride=(a,i,d,span)=>a.map((n,k)=>k===i?mod(n+d*3**span,side):n)
const born=()=>({at:[0,0,0],exp:0,t:0,aim:0,trail:[],echo:[],sights:{},kept:[],mute:false})
export function outside(c){
  const f=c.f
  f.world??=born()
  f.knots.otSpace??=f.p
  enter(c,'otSpace')
}
const fmt=(a,q)=>read(a).map((x,i)=>i===order-q-1?bright(x):glyph(x)).join('')
const indices=(s)=>range(order).map(i=>i===order-s.exp-1?'◆':'·').join('')
// A resident surface has a fixed address. A second, moving one accompanies
// it, going through coordinate permutations. It can be caught independently.
const wander=(i,t)=>{
  let a=addresses[i]
  const r=mod(t+i,6)
  a=range(3).map(k=>a[mod(k+r)])
  if(r>=3)a=a.map(n=>[...n].reverse().join(''))
  return a.map(outer)
}
const echos=['⊕','◈','⊿','≈','⊞','∴']
const tenets=['tooth','pair','knee','hiss','cut','lash']
const shade=(s,p)=>s.at.map((v,i)=>v===p[i]?'◆':'◇').join('')
const point=k=>addresses[k].map(outer)
function plane(s,p,i,j){
  const box=range(3).map(y=>range(3).map(x=>{
    const b=stride(stride(s.at,i,x-1,s.exp),j,y-1,s.exp)
    if(x===1&&y===1)return '⊙'
    if(!inhabitable(b))return '×'
    if(same(b,p))return '◆'
    if(same(b,wander(s.aim,s.t+1)))return '◎'
    return '·'
  }))
  return box.map(r=>r.join(' ')).join('\n')
}
const senses=[
  'Three lines are each the outside of the other two. The substance between them is so thin that long passages can be seen inside it.',
  'There is a fall in the grain. From the edge it descends in steps. Nearer, each step divides into three equal steps.',
  'On the underside a motion goes precisely as far as your own. It arrives first.',
  'Long pale cylinders intersect in the dark. Now and again a section passes a great distance in front of its neighbours.',
  'An edge thinner than a filament has three whole faces, all visible from here.',
  'Matter passes in one direction only. Where two streams should meet there is a depression without a bottom.',
  'At this scale entire regions take on the appearance of a single fold. Beyond it, the same distance again.'
]
const returns=[
  'In the nearest open space an arc of moving splinters. Each keeps its distance from the next even at the inward turn.',
  'The white part travels against a background made of two dark parts. Closing one eye removes the nearer dark part and nothing else.',
  'A rigid projection has gone through a soft one. Neither changes shape. Behind the first a third extends into complete darkness.',
  'Small bubbles on the edge of the blank. Their combined volume is much greater than the substance of the bank.',
  'A broad strip separates into a fan of smaller ones. Between any two another can be distinguished.',
  'Against the hard part a deposit of thin wax. Below it something beats regularly, just out of phase with the pressure at your wrist.'
]
const events=[
  'Threads of matter have formed behind the moving sheet. A whole filament enters the opening with each successive twist.',
  'A long, apparent separation. The far end is the inside of the point at which it begins.',
  'For an instant all the projections become visible as filaments of one holding surface. Then one of them falls out of reach.',
  'The dark weight behind the surface rises past you. In the place it occupied, the impression of all three coordinates.',
  'At the finest scale, separate particles. At the next, the outlines of an immense polygon. The polygon has moved.',
  'An irregular pulse passes once round the margin. At this distance it takes almost no time.'
]
const skyFor=(c,k)=>pressure(c,tenets[k])||prior(c,tenets[k])||c.wears('otArc')
export function spaceView(c){
  const f=c.f,s=f.world,i=s.aim,p=point(i),other=wander(i,s.t)
  const n=bands(s.at).flat()
  const phase=mod(n.reduce((r,u,k)=>r+u*(k+1),0),returns.length)
  const strips=range(3).map(j=>rowName[j]+' '+fmt(s.at[j],s.exp)+'　↦　'+signs(read(p[j])))
  if(s.scan){
    return join([indices(s)+'　'+3**s.exp, ...range(3).map(k=>axes[k]+' / '+axes[mod(k+1)]+'\n'+plane(s,p,k,mod(k+1))),strips.join('\n'),
      '⋄　'+str(other),'◎　'+str(wander(i,s.t+1))])
  }
  const seen=range(6).map(k=>echos[k]+' '+(s.sights[k]?'●':'○')+(s.echo.includes(k)?'◆':'◇')).join('  ')
  return join([
    '≀　'+indices(s)+'　'+3**s.exp+'　∶ '+mod(s.t,6),
    strips.join('\n'),
    echos[i]+'　'+shade(s,p)+'　'+(skyFor(c,i)?bracket(s.at,p).join(' '):''),
    '◎　'+str(other)+'　'+shade(s,other),
    seen,
    same(s.at,p)?returns[i]:senses[s.exp],
    f.vaults.otSpace?'◁　'+signs(underCode.slice(0,4))+' · · ·':'',
    s.echo.length>=2?'· · ·　'+signs(underCode.slice(3))+'　◁':''
  ])
}
const trail=s=>{
  s.trail.push([s.at.slice(),s.exp,s.t])
  if(s.trail.length>28)s.trail.shift()
}
function shift(c,at,t=1){
  const s=c.f.world
  if(!inhabitable(at)){
    etch(c,'×　'+str(at));return
  }
  trail(s)
  s.at=at;s.t+=t
  const a=same(at,point(s.aim)),b=same(at,wander(s.aim,s.t))
  etch(c,str(at)+(a?'　'+echos[s.aim]:'')+(b?'　◎':''))
}
function capture(c,echo){
  const f=c.f,s=f.world,i=s.aim,sigil=echos[i]
  if(echo){
    s.echo.push(i);c.give('otGrain',2)
    if(s.echo.length===2)c.mark('second','◎ ∶ ◎')
    if(s.echo.length===6)c.mark('moving','◎ × 6')
  }else{
    s.sights[i]=true
    c.give('otGrain',3)
    if(Object.keys(s.sights).length===6)c.mark('distances','≀ × 6')
  }
  c.xp(['craft','guile','blade','wild','lore','heart'][i],2)
  etch(c,(echo?'◎　':'')+sigil+'\n'+(echo?events:returns)[i])
  if(!f.vaults.otSpace&&Object.keys(s.sights).length+s.echo.length>=3){
    f.vaults.otSpace=true
    c.mark('space','≀　●●●')
    if(!c.has('otArc'))c.give('otArc')
    etch(c,'The distance begins again at the point where it ended.\n◁　'+signs(underCode.slice(0,4))+' · · ·')
  }
}
// Some distant addresses have instruments of their own. Each depends on a
// different experience of the near surface, not a generic argument bonus.
function extended(c,add,s){
  const put=scribe(add,'◇')
  if(can(c,'tooth'))put('invert','○ ⇄ □',()=>{
    shift(c,s.at.map(n=>side-1-n))
  })
  if(can(c,'pair'))put('spin','● ▲ ■　↻',()=>shift(c,[s.at[2],s.at[0],s.at[1]]))
  if(can(c,'knee'))put('mirror','↔　≀',()=>shift(c,s.at.map(n=>parseInt(read(n).reverse().join(''),3))))
  if(can(c,'hiss'))put('swell','≀　▷',()=>{
    shift(c,s.at.map(n=>{const r=read(n);r.unshift(r.pop());return parseInt(r.join(''),3)}))
  })
  if(can(c,'cut'))put('drop','●　▲　■　…',text=>{
    const row=text.replaceAll('○','0').replaceAll('△','1').replaceAll('□','2').replace(/\s/g,'')
    if(!/^[012]{3}$/.test(row)){c.log('×　○△□');return}
    shift(c,s.at.map((n,i)=>n+(Number(row[i])-grain(n,s.exp))*3**s.exp))
  },'○△□　→　● ▲ ■',{label:'≀　○△□',initial:'',limit:9})
  if(can(c,'lash'))put('wait','·　≀',()=>shift(c,s.at))
}
export function space(c,add){
  const f=c.f,s=f.world,p=point(s.aim),q=wander(s.aim,s.t)
  const controls=scribe(add,'≀'),steps=scribe(add,'●　▲　■')
  if(!s.scan){
    for(let i=0;i<6;i++)if(i!==s.aim)scribe(add,'≈')('aim'+i,echos[i]+'　↦',()=>{
      s.aim=i;c.log(echos[i]+'　'+str(point(i)))
    })
    extended(c,add,s)
  }
  axes.forEach((g,i)=>{
    for(const d of [1,-1]){
      const b=stride(s.at,i,d,s.exp)
      const hint=opened(c,'hiss')||s.scan?(inhabitable(b)?'→ ':'× ')+str(b):''
      steps((d===1?'plus':'minus')+i,g+(d===1?' ＋':' −'),()=>shift(c,b),hint)
    }
  })
  controls('scaleUp','× 3',()=>{s.exp=mod(s.exp+1,order);c.log(indices(s)+' '+3**s.exp)})
  controls('scaleDown','÷ 3',()=>{s.exp=mod(s.exp-1,order);c.log(indices(s)+' '+3**s.exp)})
  controls('scope',s.scan?'⊞　×':'⊞　…',()=>{s.scan=!s.scan;c.log(indices(s))})
  if(s.trail.length)controls('undo','⟲　1',()=>{
    ;[s.at,s.exp,s.t]=s.trail.pop();c.log(str(s.at))
  })
  controls('blank','○ ○ ○　⟲',()=>{shift(c,[0,0,0]);s.exp=0})
  const meet=scribe(add,'●')
  if(same(s.at,p)&&!s.sights[s.aim])meet('contact',echos[s.aim]+' ◆',()=>capture(c,false))
  if(same(s.at,q)&&!s.echo.includes(s.aim))meet('echo','◎ ◆',()=>capture(c,true))
  if(s.sights[s.aim]&&skyFor(c,s.aim))meet('homing','↦　'+echos[s.aim]+' ●',()=>shift(c,p))
  controls('rise','↑　'+faces.otRim,()=>enter(c,'otRim'))
}
