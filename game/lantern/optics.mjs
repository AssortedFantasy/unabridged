// Positions in saves are row-major, A1 = 0. A route on the stage is a
// sequence of poses (where your shadow lands each beat), not a command list.
export const at=s=>'ABCDE'.indexOf(s[0])+5*(Number(s[1])-1)
export const square=p=>'ABCDE'[p%5]+(1+Math.floor(p/5))
export const dirs=['North','East','South','West']
const delta=[-5,1,5,-1]
const step=(p,d)=>d===1&&p%5===4||d===3&&p%5===0?-1:p+delta[d]
const inside=(b,p)=>p>=0&&p<25&&b.tiles[p]!=='#'
const reflect=(t,d)=>t==='/'?d^1:t==='\\'?d^3:d
export const terms=['shade','light','crosslight']
export const level=n=>terms[Math.min(2,n)]
export const meets=(n,k)=>k===0?!n:n>=k
const lit=t=>'O+U'.includes(t)
export const flip={O:'o',o:'O','/':'\\','\\':'/',U:'u',u:'U'}
export const tide=b=>b.period>0&&(b.clock+1)%b.period===0
export const turnTile=(tiles,p)=>tiles.slice(0,p)+flip[tiles[p]]+tiles.slice(p+1)
export const echoAt=(b,k=b.clock)=>b.echo.length?b.echo[Math.min(k+b.offset,b.echo.length-1)]:-1

// Count distinct sources, including when a reflected ray crosses itself.
// rails[p] is a bitmap of directions with outgoing light, bidirectional.
export function optics(b) {
  const lux=Array(25).fill(0),rails=Array(25).fill(0)
  function cast(source,black) {
    if(b.tiles[source]==='#')return
    const seen=new Set([source])
    for(let d=0;d<4;d++){
      let p=source,u=d
      const path=new Set()
      while(!path.has(p*4+u)) {
        path.add(p*4+u)
        const q=step(p,u)
        if(!inside(b,q)) break
        seen.add(q)
        if(!black){rails[p]|=1<<u; rails[q]|=1<<(u^2)}
        p=q; u=reflect(b.tiles[q],u)
      }
    }
    for(const p of seen) lux[p]=black?0:lux[p]+1
  }
  for(let p=0;p<25;p++) if(lit(b.tiles[p])) cast(p,false)
  if(b.lamp>=0) cast(b.lamp,false)
  const echo=echoAt(b)
  if(echo>=0) cast(echo,b.negative)
  if(b.ink>=0) cast(b.ink,true)
  return {lux,rails}
}

// A rider follows one ray to its end. A shadow skips to the first patch of
// shade on the far side of a lit strip. Neither touches any intervening tile.
export function moves(b,{lux,rails}) {
  const out=[],p=b.pos
  for(let d=0;d<4;d++) {
    let q=step(p,d), u=d
    if(!inside(b,q))continue
    if(b.tiles[q]!=='~'||lux[q]) out.push({id:'walk'+d,to:q,label:dirs[d]})
    if(lux[p]) {
      const seen=new Set([p])
      let prev=p
      while(inside(b,q)&&lux[q]&&(rails[prev]&(1<<u))&&!seen.has(q)){
        seen.add(q)
        prev=q; u=reflect(b.tiles[q],u); q=step(q,u)
      }
      if(seen.size>2) out.push({id:'ride'+d,to:prev,label:'Ride '+dirs[d].toLowerCase()})
    } else if(lux[q]) {
      while(inside(b,q)&&lux[q])q=step(q,d)
      if(inside(b,q)&&b.tiles[q]!=='~')out.push({id:'skip'+d,to:q,label:'Skip '+dirs[d].toLowerCase()})
    }
  }
  return out
}

// Reverse breadth-first flood. On tied paths both breeds take the first
// step in compass order. A dark water square is never passable.
function hunt(b,lux) {
  const p=b.pos,bright=!!lux[p],queue=[p],dist=Array(25).fill(99)
  dist[p]=0
  for(let i=0;i<queue.length;i++)for(let d=0;d<4;d++){
    const q=step(queue[i],d)
    if(!inside(b,q)||dist[q]!==99||!!lux[q]!==bright||(!bright&&b.tiles[q]==='~'))continue
    dist[q]=dist[queue[i]]+1;queue.push(q)
  }
  const hits=[]
  b.foes=b.foes.map(([q,den,day])=>{
    if(day!==bright||dist[q]===99)return [q,den,day]
    for(let d=0;d<4;d++)if(dist[step(q,d)]<dist[q]){q=step(q,d);break}
    if(q===p){
      hits.push(day?'Shears':'Hound')
      return [den,den,day]
    }
    return [q,den,day]
  })
  return hits
}

export function begin(board,kit={}) {
  return {
    stage:board.id,tiles:board.rows.join(''),period:board.tide||0,
    pos:at(board.door),home:at(board.door),lamp:-1,ink:-1,
    goals:board.goals.map(([s,k],i)=>[at(s),k,i]),
    foes:(board.foes||[]).map(s=>[at(s),at(s),s.endsWith('+')]),
    beat:0,clock:0,limit:board.limit+(kit.extra||0),thread:(board.thread||3)+(kit.pad||0),
    act:kit.act||'',charges:kit.charges||0,still:0,
    echo:kit.echo||[],negative:!!kit.negative,trace:[at(board.door)],shift:kit.shift||0,offset:0,
    free:kit.free||0,quick:false,lace:false,hurt:0,
    tooth:!!kit.tooth,wall:-1,last:-1,
    weather:board.weather||'',gifts:kit.gifts||[],jumped:false,cut:false,
    bailiff:board.bailiff?at(board.bailiff):-1,cages:[]
  }
}

export function controls(b) {
  const list=moves(b,optics(b))
  for(let p=0;p<25;p++){
    const t=b.tiles[p]
    if('Oo/\\'.includes(t))list.push({id:'turn'+square(p),tile:p,
      label:(t==='O'?'Hood ':t==='o'?'Light ':'Turn to '+flip[t]+' at ')+square(p)})
  }
  list.push({id:'lamp',label:b.lamp<0?'Set lamp at '+square(b.pos):'Recall lamp from '+square(b.lamp)})
  if(b.act==='black')list.push({id:'ink',label:b.ink<0?'Set black sun at '+square(b.pos):'Lift black sun'})
  if(b.act==='hook'&&b.lamp>=0&&b.lamp!==b.pos)list.push({id:'hook',to:b.lamp,label:b.lamp===b.wall?'Pull down peak and return by hook':'Return by hook'})
  if(b.act==='ice'&&b.charges&&!b.still)list.push({id:'ice',label:'Freeze two beats'})
  if(b.echo.length&&b.shift&&b.clock+b.shift>=0&&b.clock+b.shift<b.echo.length)
    list.push({id:'shift',label:b.shift===1?'Advance double one mark':'Rewind double one mark'})
  if(b.tooth){
    if(b.wall>=0)list.push({id:'tooth',label:'Lower the peak at '+square(b.wall)})
    else if(b.last>=0&&b.tiles[b.last]==='.'&&b.last!==b.pos&&b.last!==b.home&&b.last!==b.bailiff&&!b.foes.some(([p,d])=>p===b.last||d===b.last))
      list.push({id:'tooth',label:'Raise a peak at '+square(b.last)})
  }
  if(b.gifts.includes('turnkey')&&!b.jumped&&inside(b,24-b.pos)&&b.pos!==12)
    list.push({id:'jump',label:'Turn over',to:24-b.pos})
  if(b.gifts.includes('shear')&&!b.cut&&b.foes.length)list.push({id:'shear',label:'Cut the hunters loose'})
  list.push({id:'pause',label:'Hold still'})
  return list
}

// The bailiff takes a shortest path across land and water, ignoring light.
// Crosslight bottles one of his two shadows before OR after his single step.
// Once a bottle has been filled, the same glass cannot hold the second.
function pursue(b,lux,events){
  if(b.bailiff<0)return
  const cage=()=>lux[b.bailiff]>=2&&!b.cages.includes(b.bailiff)
  if(!cage()){
    const queue=[b.pos],back=new Map([[b.pos,b.pos]])
    for(let i=0;i<queue.length&&!back.has(b.bailiff);i++)for(let d=0;d<4;d++){
      const q=step(queue[i],d)
      if(inside(b,q)&&!back.has(q)){back.set(q,queue[i]);queue.push(q)}
    }
    b.bailiff=back.get(b.bailiff)??b.bailiff
  }
  if(cage()){
    b.cages=[...b.cages,b.bailiff]
    events.push('Bottle a shadow at '+square(b.bailiff))
    if(b.cages.length===2)b.bailiff=-1
  }else if(b.bailiff===b.pos){
    b.thread--;b.hurt++
    events.push('Bailiff · lose 1 thread')
  }else events.push('Bailiff to '+square(b.bailiff))
}

// Resolve a beat identically for action previews, play, and route checking.
// Preview code must not write into the input board or its nested arrays.
export function play(before,move,board) {
  const b={...before},events=[],collected=[]
  const p=b.pos
  if(move.id==='jump')b.jumped=true
  if(move.id==='shear'){b.cut=true;b.foes=[]}
  if(move.to!=null){b.pos=move.to;b.last=p}
  // A buried hand lamp is dark. Hauling it up with Mull brings the peak
  // down in the same beat so the player never stands inside a wall.
  if(move.id==='tooth'||(move.id==='hook'&&b.wall===b.pos)){
    const q=b.wall<0?b.last:b.wall
    b.tiles=b.tiles.slice(0,q)+(b.wall<0?'#':'.')+b.tiles.slice(q+1)
    b.wall=b.wall<0?q:-1
  }
  if(move.tile!=null)b.tiles=turnTile(b.tiles,move.tile)
  if(move.id==='lamp'||move.id==='hook')b.lamp=b.lamp<0?p:-1
  if(move.id==='ink')b.ink=b.ink<0?p:-1
  if(move.id==='ice'){b.still=2;b.charges--}
  if(move.id==='shift'){b.offset=b.shift;b.shift=0}
  const instant=move.id==='ice'||move.id==='shift'||(b.quick&&b.free>0&&move.tile!=null)||
    (move.id==='lamp'&&before.lamp>=0&&b.gifts.includes('reel'))
  if(instant&&move.tile!=null){b.free--;b.quick=false}
  if(!instant){
    b.beat++
    if(!b.still){
      if(tide(b)){b.tiles=b.tiles.replace(/[Uu]/g,t=>flip[t]);events.push('Tide turns')}
      b.clock++
      if(b.weather==='spin'&&b.clock%3===0){
        b.tiles=b.tiles.replace(/[\/\\]/g,t=>flip[t]);events.push('Mirrors turn')
      }
      if(b.weather==='bell'&&b.clock%4===0){
        b.tiles=b.tiles.replace(/[Oo]/g,t=>flip[t]);events.push('Lamps reverse')
      }
    }
  }
  const {lux}=optics(b)
  if(b.tiles[b.pos]==='~'&&!lux[b.pos]) {
    b.thread--;b.hurt++
    b.pos=b.home
    events.push('Drowned · lose 1 thread, back to door')
  }
  if(!instant&&!b.still){
    if((b.weather==='heat'||b.weather==='frost')&&b.clock%4===0&&!!lux[b.pos]===(b.weather==='heat')){
      b.thread--;b.hurt++
      events.push('Squall · lose 1 thread')
    }
    const hits=b.foes.length?hunt(b,lux):[]
    if(b.weather==='pack'&&b.clock%2===0&&!hits.length)hits.push(...hunt(b,lux))
    if(hits.length){
      b.thread-=hits.length;b.hurt+=hits.length
      events.push(hits.join(' + ')+' · lose '+hits.length+' thread')
    }
    pursue(b,lux,events)
  }
  if(!instant&&b.still)b.still--
  if(!instant)b.trace=[...b.trace,b.pos]
  const shade=lux[b.pos]
  if(b.thread>0) {
    b.goals=b.goals.filter(([q,k,i])=>{
      if(q!==b.pos||!meets(shade,k))return true
      const goal=board.goals[i]
      if(goal[4]&&echoAt(b)!==at(goal[4]))return true
      collected.push(i);events.push(goal[2])
      return false
    })
    if(!b.lace&&board.lace&&b.pos===at(board.lace[0])&&meets(shade,board.lace[1])){
      b.lace=true;events.push('Pocket a length of lace')
    }
  }
  const won=b.thread>0&&b.goals.length===0&&b.bailiff<0&&b.pos===b.home
  const lost=b.thread<=0||(!won&&b.beat>=b.limit)
  if(won)events.push('Home safe')
  else if(lost)events.push(b.thread<=0?'Thread cut':'Out of beats')
  return {b,events,collected,won,lost,shade,instant,lux}
}
