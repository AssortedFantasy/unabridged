// Private puzzle model. Cells use row-major offsets. The campaign owns rewards,
// hours and passengers. Nothing here touches the world or the random stream.
export const steps={n:[0,-1,'North'],e:[1,0,'East'],s:[0,1,'South'],w:[-1,0,'West']}
export const stepIds=Object.keys(steps)
export function chart(leg){
  const width=leg.rows[0].length, size=width*leg.rows.length
  const tiles=leg.rows.join('')
  const at=s=>tiles.indexOf(s)
  const all=s=>[...tiles].flatMap((x,i)=>x===s?[i]:[])
  const body=[...'123456789'].map(at).filter(i=>i>=0)
  return {...leg,width,size,tiles,body,start:at('@'),crates:all('O'),plates:all('P'),exit:at('X')}
}
export function begin(m,kit={}){
  const body=m.body.slice(0,m.body.length-(kit.short?1:0))
  return {body,foot:m.start,walk:m.start>=0,boxes:m.crates,holes:[],cargo:'',t:0,out:'',
    flip:(m.flip??1)+(kit.flip||0),still:kit.still||0,skin:kit.skin||0,
    shed:kit.shed||0,split:m.split||!!kit.split,chalk:!!kit.chalk,door:-1}
}
export function loc(m,i){return 'ABCDEFGH'[i%m.width]+(Math.floor(i/m.width)+1)}
export function neighbor(m,i,k){
  const [dx,dy]=steps[k],x=i%m.width+dx,j=i+dx+m.width*dy
  return x>=0&&x<m.width&&j>=0&&j<m.size?j:-1
}
const floor=(m,s,i)=>s.door===i?'.':s.holes.includes(i)?'#':m.tiles[i]
const occupied=(s,i)=>s.boxes.includes(i)||s.body.includes(i)||s.foot===i
export const open=(m,s)=>m.plates.every(i=>occupied(s,i))
function pass(m,s,i,who){
  if(i<0)return false
  const v=floor(m,s,i)
  if(v==='#'||v==='|'&&!open(m,s))return false
  if(who==='foot')return v!=='~'
  if(who==='worm')return v!==':'
  return '.PO@123456789'.includes(v)
}
function push(m,s,i,k){
  if(!s.boxes.includes(i))return true
  const j=neighbor(m,i,k)
  if(!pass(m,s,j,'box')||occupied(s,j))return false
  s.boxes=s.boxes.map(x=>x===i?j:x)
  return true
}
const unclaimed=(m,s,i)=>'abc*'.includes(m.tiles[i])&&!s.cargo.includes(m.tiles[i])
function take(m,s,i){
  if(!unclaimed(m,s,i))return false
  s.cargo+=m.tiles[i]
  return m.tiles[i]!=='*'
}
function fall(m,s,i){
  if(m.tiles[i]==='%'&&!occupied(s,i))s.holes=[...s.holes,i]
}
function burn(m,s,i){
  if(m.tiles[i]!=='!'||s.t%3)return true
  if(!s.skin)return false
  s.skin--
  return true
}
// A chasing head cannot push cargo and follows the shortest passable route.
// Breadth first, ties N E S W. A blocked beast stays and waits.
function hunt(m,s){
  const head=s.body[0],queue=[head],seen=new Map([[head,-1]])
  for(let ix=0;ix<queue.length;ix++){
    const i=queue[ix]
    for(const k of stepIds){
      const j=neighbor(m,i,k)
      if(seen.has(j)||!pass(m,s,j,'worm')||s.boxes.includes(j)||s.body.slice(0,-1).includes(j))continue
      const first=i===head?j:seen.get(i)
      if(j===s.foot){
        const tail=s.body.at(-1)
        s.body=[first,...s.body.slice(0,-1)]
        fall(m,s,tail)
        if(first===s.foot)s.out='swallowed'
        return
      }
      queue.push(j);seen.set(j,first)
    }
  }
}
function walk(m,s,k){
  const i=s.foot,j=neighbor(m,i,k)
  if(!pass(m,s,j,'foot')||!push(m,s,j,k))return false
  if(s.body.includes(j)){
    if(j!==s.body[0]&&j!==s.body.at(-1))return false
    if(m.hunt){
      if(j!==s.body[0])return false
      s.out='swallowed'
    }else{
      s.walk=false
      s.foot=-1
    }
  }else{
    s.foot=j
    if(!burn(m,s,j))return false
    take(m,s,j)
    if(m.hunt&&j===m.exit&&ready(m,s))s.out='X'
  }
  fall(m,s,i)
  if(m.hunt&&!s.out)hunt(m,s)
  return true
}
function slither(m,s,k){
  const j=neighbor(m,s.body[0],k),tail=s.body.at(-1)
  if(!pass(m,s,j,'worm')||s.foot===j||!push(m,s,j,k)||!burn(m,s,j))return false
  const grow=take(m,s,j)
  if(s.body.includes(j)&&(j!==tail||grow))return false
  s.body=[j,...(grow?s.body:s.body.slice(0,-1))]
  if(!grow)fall(m,s,tail)
  return true
}
export const ready=(m,s)=>[...(m.need??'a')].every(x=>s.cargo.includes(x))
export const berth=(m,s)=>!m.hunt&&s.foot<0&&ready(m,s)&&'XD'.includes(m.tiles[s.body[0]])
export function advance(m,state,key){
  if(state.out)return
  const s={...state,t:state.t+1}
  if(key.startsWith('draw')){
    if(!s.chalk||m.hunt)return
    const j=neighbor(m,s.walk?s.foot:s.body[0],key.slice(4))
    if(j<0||m.tiles[j]!=='#')return
    s.door=j;s.chalk=false
  }else if(key==='flip'){
    if(m.hunt||s.walk||!s.flip)return
    s.body=s.body.slice().reverse()
    if(!burn(m,s,s.body[0]))return
    s.flip--
  }else if(key==='shed'){
    if(m.hunt||s.walk||!s.shed||s.body.length<=2||!pass(m,s,s.body.at(-1),'box'))return
    s.boxes=[...s.boxes,s.body.at(-1)]
    s.body=s.body.slice(0,-1)
    s.shed--
  }else if(key==='switch'){
    if(m.hunt||s.foot<0)return
    s.walk=!s.walk
    s.t--
  }else if(key==='still'){
    if(!m.hunt||!s.still)return
    s.still--
    const tail=s.body.at(-1)
    if(tail===s.foot)return
    s.body=s.body.slice().reverse()
  }else if(key==='wait'){
    if(!m.tiles.includes('!')&&!m.hunt)return
    if(m.hunt)hunt(m,s)
  }else if(key.startsWith('off')){
    if(!s.split||s.foot>=0||m.hunt)return
    const j=neighbor(m,s.body[0],key.slice(3))
    if(!pass(m,s,j,'foot')||occupied(s,j)||!burn(m,s,j))return
    s.foot=j
    s.walk=true
    take(m,s,j)
  }else if(!steps[key]||!(s.walk?walk:slither)(m,s,key))return
  return s
}
export function options(m,s){
  const keys=[...stepIds]
  if(m.hunt)keys.push('still','wait')
  else {
    if(!s.walk)keys.push('flip','shed')
    if(m.tiles.includes('!'))keys.push('wait')
    if(s.foot>=0)keys.push('switch')
    else if(s.split)keys.push(...stepIds.map(k=>'off'+k))
    if(s.chalk)keys.push(...stepIds.map(k=>'draw'+k))
  }
  return keys.flatMap(key=>{
    const next=advance(m,s,key)
    return next?[[key,next]]:[]
  })
}
