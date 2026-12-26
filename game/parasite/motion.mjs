// The order of bodies is part of a scene. It is also the address space for
// an inherited hunting song. Index -1 means coast. No object here touches c.
export const verbs={
  stoop:['Stoop','go left 1'],
  climb:['Climb','go right 1'],
  dive:['Dive','go left 2'],
  leap:['Leap','go right 2'],
  root:['Root','stay put, immune even before your turn'],
  fold:['Fold','cross to the opposite tooth (1 ↔ 7, 2 ↔ 6, 3 ↔ 5)'],
  call:['Call','draw everyone else 1 toward you'],
  hiss:['Hiss','push everyone else 1 away from you, except on your tooth'],
  trade:['Trade','swap places with the next body, last with first. Fails against Root'],
  raft:['Raft','carry your whole tooth right 2, yourself included'],
  gulp:['Gulp','take your whole tooth left 2, yourself included']
}
export const word=v=>verbs[v][0]
export const glyph=i=>i<0?'·':String(i+1)
export const score=tape=>tape.map(glyph).join(' ')
export const listing=(s,p)=>s.cast.map(([name],i)=>name+' '+p[i]).join(' · ')
export const initial=(s,echo=null)=>({
  p:s.cast.map(a=>a[1]),v:s.cast.map(a=>a[2]),jaw:s.jaw,echo:echo?.jaw||'',t:0,spent:false
})
export function hunger(b,tape){
  const i=b.echo?tape[b.t%tape.length]:-1
  const v=b.v.slice()
  let jaw=b.echo
  if(i>=0) [jaw,v[i]]=[v[i],jaw]
  return {i,v,jaw}
}
const pin=n=>Math.max(1,Math.min(7,n))
const stride={stoop:-1,climb:1,dive:-2,leap:2}
// Each step gets its own frame so that rewinding removes absolutely everything,
// even a used-up nerve or a daughter’s change of appetite.
export function advance(b,tape,choice,mute=false){
  const first=mute?{v:b.v.slice(),jaw:b.echo}:hunger(b,tape)
  const {v}=first,p=b.p.slice()
  let jaw=b.jaw
  if(choice>=0) [jaw,v[choice]]=[v[choice],jaw]
  for(let i=0;i<p.length;i++){
    const a=v[i],here=p[i]
    if(stride[a]) p[i]=pin(here+stride[a])
    if(a==='fold') p[i]=8-here
    if(a==='trade'){
      const j=(i+1)%p.length
      if(v[j]!=='root') [p[i],p[j]]=[p[j],p[i]]
    }
    if(a==='call'||a==='hiss'||a==='raft'||a==='gulp'){
      for(let j=0;j<p.length;j++) if(v[j]!=='root'){
        const d=Math.sign(here-p[j])
        if(a==='call'||a==='hiss') p[j]=pin(p[j]+(a==='call'?d:-d))
        else if(!d) p[j]=pin(here+(a==='raft'?2:-2))
      }
    }
  }
  return {v,p,jaw,echo:first.jaw,t:b.t+1,spent:b.spent||mute}
}
