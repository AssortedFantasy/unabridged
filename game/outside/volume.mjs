// The second scale reuses the very same 81 physical sites, indexed in three
// ways. The three experiments are jointly satisfiable. The ordinary paths
// through the pockets never depend on a particular choice of coordinates.
import {range,mod,fill,N,bits,signs,glyph,bright,join,chart,saveRim,rollBack,keep,undo,enter,scribe,etch,
  pressure,prior,can,opened,progress,faces,same,copy,allDepth} from './base.mjs'
import {joinCode,seams} from './ribbon.mjs'
const index=(x,y)=>mod(x,9)+9*mod(y,9)
const xy=n=>[n%9,Math.floor(n/9)]
const dots=i=>signs(bits(i,2))
const pin=i=>dots(xy(i)[0])+' ∶ '+dots(xy(i)[1])
const glyphs='◯△□'
export const deep=['otVane','otBody','otCavity']
const codeOf=k=>seams.find(o=>o.where===k)?.key||joinCode

// A register is always read against absolute position 0. Direction and
// phase of the ordinary reader never change the base of this chart.
function totals(axis){
  const v=range(3).map(()=>fill(9))
  for(const [i,n]of axis.entries()){
    const [x,y]=xy(i)
    for(const [d,key]of [x,y,(x+y)%9].entries())v[d][key]=mod(v[d][key]+n)
  }
  return v
}
const casts=[
  '111210000',
  '120112011',
  '100200012'
]
const sumMatch=a=>totals(a).map((v,i)=>v.join('')===casts[i])
const slices=[0,1,2]
const summit=(s,n)=>range(3).map(t=>n+27*t).map(i=>s[i])
const source='0122010201210012'
const base=()=>({pos:0,layer:0})
const headings=['→','↓','←','↑']
const vector=[[1,0],[0,1],[-1,0],[0,-1]]
const starts=[9,71,76]
const aims=[51,29,37]
function flyers(){
  return {rays:starts.map((at,i)=>({at,d:[0,2,3][i]})),n:0,tracks:starts.map(i=>[i]),still:[]}
}
const landed=s=>s.rays.map((r,i)=>r.at===aims[i])
function fly(s,axis,stall=-1){
  const found=new Map()
  for(const [i,p]of s.rays.entries()){
    if(i!==stall){
      const [x,y]=xy(p.at),[u,v]=vector[p.d]
      p.at=index(x+u,y+v)
      p.d=mod(p.d+([0,1,-1][axis[p.at]]),4)
    }
    s.tracks[i].push(p.at)
    if(s.tracks[i].length>15)s.tracks[i].shift()
    const old=found.get(p.at)
    if(old!=null){
      const a=s.rays[old]
      ;[a.d,p.d]=[p.d,a.d]
    }
    found.set(p.at,i)
  }
  s.n++
  return landed(s).every(Boolean)
}
function flight(axis){
  const s=flyers()
  for(let t=0;t<10;t++)fly(s,axis)
  return landed(s)
}
// The fourth view tests compatibility via a whole orbit, with no need
// to retain the gesture that found it in the third view.
function accepts(axis){
  return range(source.length-3).map(i=>{
    const n=Number.parseInt(source.slice(i,i+3),3)
    return summit(axis,n).includes(Number(source[i+3]))
  })
}
export const testsOn=f=>[sumMatch(f.axis),flight(f.axis),accepts(f.axis)]
const startMatter=()=>({stream:source.slice(0,3),sides:'',input:false})
const word=s=>s.stream.slice(-3)
const channel=s=>parseInt(word(s),3)
function flow(s,axis,k){
  // A road and a manual feed are the same operation in this history.
  keep(s)
  const i=channel(s)+27*k
  s.stream=(s.stream+axis[i]).slice(-36)
  s.sides=(s.sides+k).slice(-33)
  return i
}
const cycle=s=>{
  if(s.stream.length<30)return false
  const raw=s.stream.slice(-30)
  return raw.slice(0,3)===raw.slice(-3)&&new Set(range(27).map(i=>raw.slice(i,i+3))).size===27
}
export function moveMatter(c,a,prev){
  // The shell is optional. Only movement on ordinary roads steps it.
  const f=c.f
  if(!f.vaults.otCavity||!f.matter?.input||!a.id.startsWith('go:')||!c.wears('otEmpty')||prev.gear.body!=='otEmpty')return
  const m=f.matter,k=Number(m.input)-1
  flow(m,f.axis,k)
  c.log('⊙　'+signs(word(m)))
  if(cycle(m))markCycle(c)
}
const imprint=raw=>[...raw].map((n,i)=>[['focus','guard','might'],['speech','speed','sight'],['warmth','stealth','spirit']][i][n])
export function matterBonus(c){
  const m=c.f.matter
  if(!m?.input||!c.wears('otEmpty'))return
  return Object.fromEntries(imprint(word(m)).map(k=>[k,2]))
}
function markCycle(c){
  if(c.mark('allWords','⊙　27 ∶ 1')){
    c.f.fullOrbit=true
    c.give('otGrain',7)
    etch(c,'○○○　…　□□□　↺')
  }
}
const status=(f,k)=>faces[k]+(f.vaults[k]?' ◆':' ◇')
export function engrave(c,k){
  const f=c.f
  if(f.vaults[k])return
  f.vaults[k]=true
  const i=deep.indexOf(k)
  c.give('otGrain',3)
  c.xp(['craft','wild','lore'][i],3)
  if(k==='otVane')c.give('otCone')
  if(k==='otCavity')c.give('otEmpty')
  c.mark(['vane','body','cavity'][i],faces[k]+'　◆')
  const text=[
    'The nine filaments flatten. Each intersection goes through the thickness of the other eight. There is no longer a privileged side.',
    'The three wakes arrive as one. Their tips continue some way past the point at which they cease to be visible.',
    'A swelling on the surface. Inside is another swelling of exactly the same size. They come apart with a sound so low the ground moves.'
  ][i]
  etch(c,text+'\n'+status(f,k)+'　⊗　'+signs(joinCode))
}
export function openVault(c,k){
  const f=c.f
  if(!f.grid) f.grid=base()
  if(!f.flight)f.flight=flyers()
  if(!f.matter)f.matter=startMatter()
  f.knots[k]??=f.p
  enter(c,k)
}
const hole=(f,i)=>f.axis[i]
const marks=(arr)=>arr.map(x=>x?'◆':'◇').join('')
const plot=(c,f)=>{
  const a=f.axis,s=f.grid,view=totals(a)
  return join([
    status(f,'otVane')+'   '+pin(s.pos),
    chart(a,s.pos),
    view.map((line,i)=>{
      const dir=['↓','→','↙'][i]
      return dir+' '+signs(line)+'\n· '+signs(casts[i])+
        (can(c,'tooth')?'\n　'+marks(line.map((v,j)=>v===Number(casts[i][j]))):'')
    }).join('\n'),
    'A vertical displacement casts a line. One length remains in each of three directions. Three superposed lines leave no remainder.',
    f.vaults.otVane?'⊗　'+signs(joinCode):''
  ])
}
const move=(s,i,n=1)=>{
  const [x,y]=xy(s.pos),[a,b]=vector[i]
  s.pos=index(x+n*a,y+n*b)
}
function needle(c,add){
  const f=c.f,s=f.grid
  const hand=scribe(add,'＋ 9')
  headings.forEach((label,i)=>hand('drift'+i,label,()=>{
    move(s,i);c.log(pin(s.pos)+'　'+glyph(f.axis[s.pos]))
  }))
  for(const delta of [1,2]) hand('set'+delta,delta===1?'↻':'↺',()=>{
    saveRim(f);f.axis[s.pos]=mod(f.axis[s.pos]+delta)
    etch(c,pin(s.pos)+'　'+glyph(f.axis[s.pos]))
  })
  const put=scribe(add,'⊞')
  if(can(c,'cut')||can(c,'tooth')||f.vaults.otVane){
    // Triples of digits (x,y,value), or a single pair to position the cursor.
    // They can address the same site twice; the last mark there survives.
    put('print','x y　·　x y ○',raw=>{
      const source=raw.replaceAll('○','0').replaceAll('△','1').replaceAll('□','2').replace(/[ ,.;]/g,'')
      if(/^[0-8]{2}$/.test(source)){
        s.pos=index(Number(source[0]),Number(source[1]));c.log(pin(s.pos));return
      }
      if(!/^(?:[0-8][0-8][0-2]){1,48}$/.test(source)){c.log('×　00○　88△　24□');return}
      saveRim(f)
      for(let i=0;i<source.length;i+=3){
        s.pos=index(Number(source[i]),Number(source[i+1]));f.axis[s.pos]=Number(source[i+2])
      }
      etch(c,pin(s.pos)+'　'+glyph(f.axis[s.pos]))
    },'00○　88△　24□　　x →　y ↓',{label:'x y ○　 ·　00○　88△　24□',initial:'',limit:192})
  }
  if(can(c,'pair'))put('transpose','⊞ ⇄',()=>{
    saveRim(f)
    f.axis=range(N).map(i=>f.axis[index(...xy(i).reverse())])
    c.log(chart(f.axis,s.pos))
  })
  if(can(c,'knee'))put('shear','⊞ ↙',()=>{
    saveRim(f)
    f.axis=range(N).map(i=>{const [x,y]=xy(i);return f.axis[index(x+y,y)]})
    c.log(chart(f.axis,s.pos))
  })
  put('clearField','⊞ → ○ × 81',()=>{
    saveRim(f);f.axis=fill(N)
    c.log('⊞　'+signs('000000000'))
  },'⊞　× 81　⟲')
  if(sumMatch(f.axis).every(Boolean)&&!f.vaults.otVane)put('join','∥　◆',()=>engrave(c,'otVane'))
}
const moving=(c,f)=>{
  const s=f.flight
  const image=range(9).map(y=>range(9).map(x=>{
    const i=index(x,y),actors=s.rays.filter(r=>r.at===i)
    if(actors.length>1)return '✳'
    if(actors.length)return headings[actors[0].d]
    if(aims.includes(i))return bright(aims.indexOf(i))
    if(s.trace&&s.tracks.some(row=>row.includes(i)))return '∗'
    return ['·','↻','↺'][hole(f,i)]
  }).join(' ')).join('\n')
  return join([
    status(f,'otBody')+'　'+s.n+' / 10',
    image,
    s.rays.map((p,i)=>bright(i)+' '+pin(p.at)+' '+headings[p.d]+' → '+pin(aims[i])+(landed(s)[i]?' ◆':'')).join('\n'),
    '○ →　△ ↻　□ ↺',
    'At the instant of contact the surface below the point bends it. When two points intersect, their angles pass between them.',
    f.vaults.otBody?'⊗　'+signs(joinCode):''
  ])
}
function sparks(c,add){
  const f=c.f,s=f.flight, put=scribe(add,'⬡')
  const go=(n,stall=-1)=>{
    keep(s)
    for(let j=0;j<n;j++)if(fly(s,f.axis,stall))break
    c.log(s.n+'　'+s.rays.map(p=>pin(p.at)).join('　')+'　'+marks(landed(s)))
  }
  put('pulse','▷　1',()=>go(1))
  put('run','▷　10',()=>go(10))
  if(s.past?.length)put('back','⟲　1',()=>{undo(s);c.log(marks(landed(s)))})
  put('reseed','⟲　⬡',()=>{f.flight=flyers();c.log('⬡　0')})
  put('tracks','∗　…',()=>{s.trace=!s.trace;c.log('∗ '+(s.trace?'●':'○'))})
  if(pressure(c,'pair')===2||prior(c,'hiss')||tier3(c,'hiss'))s.rays.forEach((r,i)=>{
    put('hold'+i,'│ '+bright(i),()=>go(1,i))
  })
  if(opened(c,'knee')||c.wears('otSocket')){
    s.rays.forEach((r,i)=>scribe(add,'⊿')('pivot'+i,bright(i)+' ↻',()=>{
      keep(s);r.d=mod(r.d+1,4);c.log(bright(i)+' '+headings[r.d])
    }))
  }
  if(landed(s).every(Boolean)&&!f.vaults.otBody)scribe(add,'◆')('join','⬡　◆',()=>engrave(c,'otBody'))
}
const tier3=(c,k)=>c.f.depth[k]===3
function channels(c,f){
  const s=f.matter,n=channel(s)
  const found=s.stream.endsWith(source)
  const strings=summit(f.axis,n).map((d,i)=>bright(i)+'　'+pin(n+27*i)+'　'+(can(c,'lash')?glyph(d):'∶'))
  return join([
    status(f,'otCavity')+'　'+signs(word(s)),
    signs(source)+'\n'+signs(s.stream),
    strings.join('\n'),
    s.sides?'∶　'+signs(s.sides):'',
    'Three pits. In each, the same three cuts, folded into a different depth. The newest comes up through the mouth. The oldest is already beneath it.',
    found?'⊙ ◆':'',f.vaults.otCavity?'⊗　'+signs(joinCode):'',
    f.vaults.otCavity&&c.wears('otEmpty')?'↦　'+(s.input?bright(Number(s.input)-1):'·')+'　'+signs(word(s)):''
  ])
}
function cavities(c,add){
  const f=c.f,s=f.matter,put=scribe(add,'⊙')
  for(const k of slices){
    const n=channel(s)+27*k
    put('mouth'+k,bright(k)+'　↦',()=>{
      flow(s,f.axis,k)
      if(cycle(s))markCycle(c)
      c.log(pin(n)+'　'+signs(s.stream.slice(-4)))
    },pin(n))
    if(can(c,'lash')||pressure(c,'cut')){
      scribe(add,'⊞')('feed'+k,bright(k)+'　'+glyph(f.axis[n])+' ↻',()=>{
        saveRim(f);f.axis[n]=mod(f.axis[n]+1)
        etch(c,pin(n)+'　'+glyph(f.axis[n]))
      })
    }
  }
  if(s.past?.length)put('back','⟲　1',()=>{
    const input=s.input
    undo(s);s.input=input
    c.log(signs(s.stream))
  })
  put('reseed','⟲　⊙',()=>{f.matter={...startMatter(),input:s.input};c.log(signs(source.slice(0,3)))})
  if(s.stream.endsWith(source)&&!f.vaults.otCavity)put('join','⊙　◆',()=>engrave(c,'otCavity'))
  if(f.vaults.otCavity&&c.wears('otEmpty')){
    const voice=scribe(add,'⊙　↦')
    for(const k of slices){
      const next=word(s).slice(1)+f.axis[channel(s)+27*k]
      voice('carry'+k,'↦　'+bright(k),()=>{
        s.input=k+1
        c.log('⊙　'+signs(word(s))+'　↦ '+bright(k))
      },'On each road, advance this opening once. '+(f.audio?'Next road · +2 '+imprint(next).join(', +2 ')+'.':'The newest three marks alter the worn surface.'))
    }
    if(s.input)voice('mute','↦　×',()=>{s.input=false;c.log('⊙　×')})
  }
}
export function vaultView(c){
  const f=c.f
  return c.at==='otVane'?plot(c,f):c.at==='otBody'?moving(c,f):channels(c,f)
}
export function vaultActions(c,add){
  const f=c.f,nav=scribe(add,'↑')
  if(c.at==='otVane')needle(c,add)
  if(c.at==='otBody')sparks(c,add)
  if(c.at==='otCavity')cavities(c,add)
  if(f.undo.length)nav('unwrite','⟲　⊞',()=>{rollBack(f);etch(c,chart(f.axis,f.p))})
  for(const k of [...deep,'otBelow']){
    if(k!==c.at&&f.knots[k]!=null)nav('face'+k,'⇆　'+faces[k],()=>openVault(c,k))
  }
  nav('rise','↑　'+faces.otRim,()=>enter(c,'otRim'))
}
