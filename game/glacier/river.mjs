// Address a slab, never a coordinate. 0..8 run west to east, 9..17 return
// under the ice. A rider holds the same address until changing slabs.
export const speed=[0,1,2,-1,0], lanes=['South wall','Birch','Horse','Cloud','North wall']
export const loop=n=>(n%18+18)%18
export const lane=p=>Math.floor(p/18)
export const at=(p,t)=>loop(p+speed[lane(p)]*t)
export const x=i=>i<9?i:17-i
export const side=i=>i<9?'sky':'cave'
export const address=(l,i,t)=>18*l+loop(i-speed[l]*t)
export const loc=(p,t)=>lanes[lane(p)]+' '+(x(at(p,t))+1)+' '+side(at(p,t))
export const home=4, mill=18+4, kirk=36+7, herd=54+12, mouth=72+13
export const names={
  0:'Oven',4:'Whistle',8:'Shoal',10:'Rose',13:'Ferry',17:'Floodmark',
  18:'Dry dock',22:'Oil mill',24:'Boulder',26:'Lamp',29:'Orchard',32:'Tusk',34:'Boulder',
  36:'Boulder',38:'Tank',40:'Reindeer',43:'Kirk',45:'Tusk',48:'Boulder',50:'Lamp',52:'Salt',
  55:'Butcher',57:'Tusk',59:'Press',61:'Boulder',63:'Lamp',66:'Lost herd',69:'Boulder',71:'Boat',
  72:'Pass',76:'Cattle fair',80:'Horn',82:'Fountain',85:'Tongue',89:'School'
}
export const label=(p,cleared=[])=>cleared.includes(p)?'Gravel':names[p]||'Ice'
export const board=(t,cleared)=>{
  const line=(p,i)=>names[p]?label(p,cleared)+' '+(x(i)+1):''
  return ['sky','cave'].map((s,b)=>s+' · '+[0,1,2,3,4].map(l=>{
    const points=Array.from({length:9},(_,a)=>b?17-a:a).map(i=>line(address(l,i,t),i)).filter(Boolean)
    return lanes[l]+' — '+points.join(', ')
  }).join(' / ')).join('\n\n')
}
// Return only legal moves. Advance the belts AFTER the hop. The same moves
// power the pilot, ETA and player controls so equipment changes agree.
export function moves(p,t,skates,shaft,long=false,cleared=[]){
  const l=lane(p),i=at(p,t),out=[]
  function offer(k,j,id,text){
    if(k<0||k>4||j<0||j>17||side(j)!==side(i))return
    let q=address(k,j,t)
    if(label(q,cleared)!=='Boulder')out.push([id,text,q])
  }
  const east=i<9?1:-1
  for(let d of [-1,1]){
    offer(l+d,i,d<0?'s':'n',d<0?'South':'North')
    offer(l,i+d*east,d<0?'w':'e',d<0?'West':'East')
    if(skates||!speed[l])offer(l,i+d*east*2,d<0?'ww':'ee',d<0?'West two':'East two')
    if(long&&speed[l])offer(l,i+d*east*3,d<0?'www':'eee',d<0?'West three':'East three')
    if(skates)for(let a of [-1,1])offer(l+d,i+a*east,(d<0?'s':'n')+(a<0?'w':'e'),(d<0?'South':'North')+(a<0?'west':'east'))
  }
  out.push(['ride',speed[l]?'Ride one beat':'Wait one beat',p])
  if(shaft&&!speed[l]&&x(i)===4)out.push(['shaft','Ride the bucket',address(l,17-i,t)])
  return out
}
export function route(p,t,target,skates,shaft,face='',long=false,cleared=[]){
  const atGoal=(q,u)=>q===target&&(!face||face===side(at(q,u)))
  if(atGoal(p,t))return []
  const queue=[[p,[]]], seen=new Set([p*18+loop(t)])
  for(let i=0;i<queue.length;i++){
    const [q,path]=queue[i],u=t+path.length
    for(const m of moves(q,u,skates,shaft,long,cleared)){
      const k=m[2]*18+loop(u+1)
      if(seen.has(k))continue
      if(atGoal(m[2],u+1))return [...path,m]
      seen.add(k); queue.push([m[2],[...path,m]])
    }
  }
  return null
}
