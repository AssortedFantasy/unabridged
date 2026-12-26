// One stroke, including the forecast in each action, uses exactly this transition.
// 'trail' is site-specific. Riding has no effects on the outer world until landing.
export const beasts = ['Hare','Doe','Hound','Cat','Stag','Seal']
export const steps = [1,2,-1,0,3,-2]
export const signs = ['Milk','Key','Briar','Veil','Spur','Bell']
export const runes = [
  'Milk is harmless.',
  'Key opens every OTHER rider on its stone.',
  'Briar binds every OTHER rider there, beating Key.',
  'Veil stops Briar on its stone, even for its bearer.',
  'Spur doubles all companions’ next strides.',
  'Bell stops all companions’ next strides, beating Spur.'
]
export const mod = n=>(n+14)%7
export const stride = k=>steps[k]>0?'+'+steps[k]:String(steps[k])
export const saddle = k=>beasts[k]+' '+stride(k)
export function start(d,pins=0){
  return {t:0,trail:0,pins,r:d.riders.map(([name,s,k,l,o])=>({name,s,k,l,o:!!o,v:1}))}
}

// Swaps change possessions. Momentum belongs to a person and lasts one step.
export function play(d,b,what='go',i=0,j=0){
  const r=b.r.map(x=>({...x})), n={...b,r,t:b.t+1}
  if(what==='k'||what==='l') [r[i][what],r[j][what]]=[r[j][what],r[i][what]]
  if(what==='pin'){r[i].v=0;n.pins--}
  if(what==='team'){
    n.spare=false
    const k=r[i].k,l=r[i].l
    r[i].k=r[j].k;r[i].l=r[j].l;r[j].k=k;r[j].l=l
  }
  if(what==='wax'){n.spare=false;r[i].o=true}
  if(what==='pip'){n.spare=false;r[i].s=mod(-r[i].s)}
  if(what==='wave'){n.spare=false;for(const x of r)x.s=mod(x.s+1)}
  if(what==='flight'){n.spare=false;r[i].k=b.mount}
  if(what==='pet'){n.pet=-1;r[i].k=b.pet}
  if(what==='heart'){n.heart=-1;r[i].l=b.heart}
  if(what==='coat'){n.coat=-1;r[i].l=b.coat}
  for(const x of r){
    x.s=mod(x.s+steps[x.k]*x.v)
    x.v=1
  }
  d.land?.(n)
  for(const x of r){
    const met=l=>r.some(y=>y!==x&&y.s===x.s&&y.l===l)
    if(met(1))x.o=true
    if(met(2)&&x.l!==3&&!met(3)&&!(what==='wax'&&x===r[i]))x.o=false
    if(met(4))x.v=2
    if(met(5))x.v=0
  }
  d.score?.(n)
  return n
}
export function outcome(d,b,n){
  const msgs=[]
  n.r.forEach((x,i)=>{
    const old=b.r[i]
    if(x.o!==old.o)msgs.push(x.name+(x.o?' free':' bound'))
    if(x.v!==1)msgs.push(x.name+(x.v?' ×2':' held'))
  })
  if(n.trail!==b.trail)msgs.push(d.track(n))
  if(d.win(n))msgs.push('LAND')
  else if(n.t>=d.max)msgs.push('last stroke')
  return msgs.join(' · ')
}
export function preview(d,b,n){
  const changes=outcome(d,b,n)
  return n.r.map(x=>x.name+' '+x.s).join(' · ')+(changes?' → '+changes:'')
}
export function status(d,b){
  const lines=b.r.map(x=>x.name+' '+x.s+' · '+(x.o?'FREE':'bound')+' · '+saddle(x.k)+' · '+signs[x.l]+(x.v===1?'':x.v?' · next ×2':' · held'))
  const rules=[...new Set(b.r.map(x=>x.l))].sort().map(i=>runes[i]).join(' ')
  return [
    d.name+' · stroke '+b.t+'/'+d.max+(b.pins?' · '+b.pins+(b.pins===1?' pin':' pins'):'')+'\n'+d.goal+(d.track?' '+d.track(b)+'.':''),
    lines.join('\n'),
    'Stones 0–6 wrap around. Exchange two mounts or two badges before all move. Only landings count. '+rules
  ].join('\n\n')
}
