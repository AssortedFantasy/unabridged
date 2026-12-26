// A register has two layers. Keep a position flat so previews, a one-beat undo
// and saves all use precisely the same value. Index 0 = A1, index 15 = D4.
export const dirs = {west:-1,east:1,north:-4,south:4}
const names = {v:'soul',d:'skull',b:'bones',s:'guard',w:'dog','#':'wall','*':'gold',x:'pit',o:'gate','+':'latch','=':'grille'}
const cells = Array.from({length:16},(_,i)=>i)
export const active = r => cells.filter(i=>'vsw'.includes(r.u[i]))
export const loc = i=>'ABCD'[Math.floor(i/4)]+(1+i%4)
export const who = (r,i)=>names[r.u[i]]+' '+loc(i)
export const count = (s,ch)=>s.split(ch).length-1
const dist = (i,j)=>Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))
const neighbor = (i,j)=>j>=0 && j<16 && dist(i,j)===1
export function start(job,extra=0,will=1) {
  const map=job.map.join('')
  return {
    g:map.replace(/[vdswb]/g,'.'),u:map.replace(/[^vdswb]/g,'.'),
    turns:job.turns+extra,age:0,will,hold:-1,solo:-1,
    freed:0,muster:0,slain:0,gold:0,lost:0,escaped:0,quiet:0
  }
}
export function objective(job,r) {
  const goals=[]
  const add=(label,k,n)=>{if(n)goals.push([label+' '+r[k]+'/'+n, r[k]>=n])}
  const m=job.map.join('')
  add('Souls home','freed',count(m,'v')+count(m,'d'))
  add('Guards home','muster',job.guards)
  add('Dogs slain','slain',job.kill)
  add('Gold lifted','gold',job.gold)
  return {done:goals.every(g=>g[1]),label:goals.map(g=>g[0]).join(' · ')}
}

// A file moves from the leading end. Piles never block movement. Dogs hunt
// in reading order, once each, only after the common order has finished.
export function play(old,order) {
  const r={...old},u=[...r.u],g=[...r.g],events=[]
  const can=(i,j)=>neighbor(i,j)&&!'#='.includes(g[j])
  const battle=(i,j)=>{
    const pair=u[i]+u[j]
    if(pair==='sw'||pair==='ws'){
      u[i]='b';u[j]='b';r.slain++;events.push('guard spears dog at '+loc(j))
      return true
    }
    if(pair==='vw'||pair==='wv'){
      const v=pair[0]==='v'?i:j
      u[v]='d';r.lost++;events.push('soul bitten at '+loc(v))
      return true
    }
    return false
  }
  function walk(i,j) {
    if(!can(i,j)||battle(i,j)||!'.b'.includes(u[j]))return
    const a=u[i]
    // Pass through loose bones by carrying the pile back into the vacated grave.
    u[i]=u[j];u[j]=a
    if(g[j]==='o'){
      u[j]='.'
      if(a==='v'){r.freed++;events.push('soul home')}
      if(a==='s'){r.muster++;events.push('guard home')}
      if(a==='w'){r.escaped++;events.push('dog gets away')}
    }else if(g[j]==='x'){
      g[j]='.'
      if(a==='v'){u[j]='d';r.lost++;events.push('skull in pit '+loc(j))}
      else {u[j]='b';if(a==='w')r.slain++;events.push(names[a]+' falls at '+loc(j))}
    }else if(g[j]==='*'&&a!=='w'){
      r.gold++;g[j]='.';events.push('gold at '+loc(j))
    }else if(g[j]==='+'){
      for(const k of cells)if(g[k]==='+'||g[k]==='=')g[k]='.'
      events.push('grilles open')
    }
  }
  if(order==='raise'){
    for(const i of cells)if(u[i]==='d'||u[i]==='b')u[i]=u[i]==='d'?'v':'s'
    events.push('the dead rise')
  }
  if(order==='howl'){r.quiet=3;events.push('dogs lose the scent')}
  if(order==='cave'){
    for(const i of cells)if(g[i]==='#'){g[i]='.';u[i]='b'}
    events.push('walls crumble to loose bones')
  }
  if(order==='reap'){
    for(const i of cells)if(u[i]==='s'){
      for(const j of cells)if(neighbor(i,j)&&u[j]==='w'){
        u[j]='b';r.slain++;events.push('dog slain at '+loc(j))
      }
    }
  }
  if(order in dirs) {
    const d=dirs[order],line=active(r)
    if(d>0)line.reverse()
    if(r.solo>=0)r.will--
    for(const i of line)if(i!==r.hold&&(r.solo<0||r.solo===i)&&'vsw'.includes(u[i]))walk(i,i+d)
  }
  r.age++;r.turns--
  if(r.age%2===0&&!r.quiet){
    const dogs=cells.filter(i=>u[i]==='w')
    for(const i of dogs) {
      if(u[i]!=='w'||i===r.hold)continue
      const souls=cells.filter(j=>u[j]==='v').sort((a,b)=>dist(i,a)-dist(i,b))
      if(!souls.length)break
      const target=souls[0]
      const j=cells.find(k=>can(i,k)&&!['w','d'].includes(u[k])&&dist(k,target)<dist(i,target))
      if(j!==undefined)walk(i,j)
    }
  }
  r.hold=-1;r.solo=-1;r.quiet=Math.max(0,r.quiet-1)
  r.g=g.join('');r.u=u.join('')
  return {r,events}
}
export function picture(r){
  const rows=[]
  for(let a=0;a<16;a+=4){
    const row=cells.slice(a,a+4).map(i=>{
      const s=[names[r.u[i]],names[r.g[i]]].filter(Boolean).join('/')||'–'
      return (1+i%4)+' '+s+(r.hold===i?' (pinned)':r.solo===i?' (solo)':'')
    })
    rows.push('ABCD'[a/4]+'   '+row.join('  |  '))
  }
  return rows.join('\n')
}
export function forecast({r,events}){
  const list=active(r).filter(i=>'vw'.includes(r.u[i])).map(i=>who(r,i))
  return [...events,...list].join(' · ')||'No souls or dogs walking.'
}
