// Shared physics for the wreck and the hunt. Resolve the leading edge first.
// Indices in p never change, including after rescue (position -1).
export const ways={n:'North ↑',s:'South ↓',w:'West ←',e:'East →'}
export const names={Y:'you',S:'passenger',O:'shot',F:'falcon',A:'float',X:'net',K:'key', '*':'seal','^':'teeth','=':'glass','#':'wall','~':'pitch'}
export function read(rows){
  const p=[], w=rows[0].length
  const tile=rows.join('').replace(/[YSOFA]/g,(x,i)=>{p.push([x,i]);return '.'})
  return {tile,p,w,got:false}
}
export const at=(b,i)=>String.fromCharCode(65+i%b.w)+(1+Math.floor(i/b.w))
export const index=(b,t)=>b.p.findIndex(([k,i])=>k===t&&i>=0)
export const won=b=>index(b,'S')===-1
export const occupied=(b,i)=>b.p.findIndex(x=>x[1]===i)
const vector={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]}
export function step(b,i,d,sign=1){
  const [x,y]=vector[d], j=i+sign*(x+y*b.w)
  return j<0||j>=b.tile.length||Math.abs(i%b.w-j%b.w)>1?-1:j
}
export function erase(b,i){b.tile=b.tile.slice(0,i)+'.'+b.tile.slice(i+1)}
export const copy=b=>({...b,p:b.p.map(pair=>[...pair])})
export function fall(old,d,pin=-1,air=false){
  const b=copy(old), {p,w}=b, events=[]
  let damage=0
  const [x,y]=vector[d], score=i=>x*(i%w)+y*Math.floor(i/w)
  const movers=[], floats=[]
  for(let j=0;j<p.length;j++)if(p[j][1]>=0&&j!==pin)
    (p[j][0]==='A'?floats:movers).push(j)
  movers.sort((u,v)=>score(p[v][1])-score(p[u][1]))
  floats.sort((u,v)=>score(p[u][1])-score(p[v][1]))
  const lose=loss=>({b,events,loss})
  for(const j of movers.concat(floats)){
    const [k,start]=p[j]
    if(start<0)continue
    let i=start
    for(;;){
      const to=step(b,i,d,k==='A'?-1:1)
      if(to<0)break
      const t=b.tile[to], target=occupied(b,to), loc=()=>at(b,to)
      if(t==='#'||t==='='&&k!=='O')break
      if(target!==-1){
        const hit=p[target][0]
        if(hit==='F'&&'OYA'.includes(k)){
          p[target][1]=-1
          events.push('Falcon down '+loc())
        }else if('YS'.includes(hit)&&(k==='F'||k==='O'&&i!==start)){
          if(air&&hit==='Y'){
            p[j][1]=-1
            damage+=2
            events.push((k==='F'?'Falcon':'Shot')+' hits you '+loc())
            break
          }
          return lose((k==='F'?'Falcon takes ':'Shot crushes ')+names[hit]+' at '+loc())
        }else break
      }
      p[j][1]=i=to
      if(t==='^'){
        if(air&&k==='Y'){
          damage+=2
          erase(b,to)
          events.push('You tear through teeth '+loc())
          continue
        }
        if(k==='S'||k==='Y')return lose(names[k]+' fall on teeth at '+loc())
        p[j][1]=-1
        events.push(names[k]+' breaks on teeth '+loc())
        if(k==='O')erase(b,to)
        break
      }
      if(t==='='){erase(b,to); events.push('Glass breaks '+loc())}
      if(t==='~'){erase(b,to); events.push('Pitch catches '+names[k]+' '+loc());break}
      if((t==='K'||t==='*')&&k==='Y'){
        erase(b,to)
        if(t==='*')b.got=true
        events.push(t==='K'?'Net unlocked':'Seal found')
      }
      if(t==='X'&&k==='S'&&!b.tile.includes('K')){
        events.push('In the net '+loc())
        p[j][1]=-1
        break
      }
    }
  }
  // Lifting the lock also frees anybody already standing in a net.
  if(!b.tile.includes('K'))for(const a of p)if(a[0]==='S'&&b.tile[a[1]]==='X'){
    events.push('In the net '+at(b,a[1]))
    a[1]=-1
  }
  const idle=!events.length&&p.every((a,j)=>a[1]===old.p[j][1])
  return {b,events,idle,damage}
}

const glyph=t=>String.fromCharCode(t.charCodeAt(0)+0xfee0)
const alphabet='ABCDEFGH'
export function board(b,pin=-1){
  const lines=['　'+[...alphabet.slice(0,b.w)].map(glyph).join('')]
  const covered=[], tiles=[...b.tile]
  for(const [t,i] of b.p)if(i>=0){
    if(tiles[i]!=='.')covered.push(names[tiles[i]]+' under '+names[t]+' at '+at(b,i))
    tiles[i]=t
  }
  for(let i=0;i<tiles.length;i+=b.w)
    lines.push(glyph(''+(i/b.w+1))+tiles.slice(i,i+b.w).map(glyph).join(''))
  lines.push(Object.keys(names).filter(t=>tiles.includes(t)||b.tile.includes(t)).map(t=>t+' '+names[t]).join(' · '))
  if(covered.length)lines.push(covered.join(' · '))
  if(pin!==-1)lines.push('Fixed for next fall · '+names[b.p[pin][0]]+' '+at(b,b.p[pin][1]))
  return lines.join('\n')
}
export function forecast({b,events,loss,idle}){
  if(loss)return 'Fatal · '+loss+'.'
  if(idle)return 'Nothing moves.'
  return [...events,...b.p.filter(([k,i])=>'YS'.includes(k)&&i>=0).map(([k,i])=>k+' '+at(b,i))].join(' · ')
}
