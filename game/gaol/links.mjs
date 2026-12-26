// Two-ended chain. Four positions are consecutive links, Eel to Pin.
// A submerged or barred link is safe once someone has led the chain in.
// Letters under links must still be readable, so render a separate key.
import {worker} from './portraits.mjs'
const D={N:[0,-1,'north'],E:[1,0,'east'],S:[0,1,'south'],W:[-1,0,'west']}
const col='ABCDEFGH'
const symbols={'.':'stone','#':'wall','~':'water','|':'grille',o:'pedal',I:'portcullis',X:'exit','*':'prisoner','+':'stolen hour','!':'weak tile'}
export function board(name,rows,links,limit,watch=[],story=''){
  const width=rows[0].length
  const parse=s=>col.indexOf(s[0])+(Number(s[1])-1)*width
  const point=n=>col[n%width]+(1+Math.floor(n/width))
  const cells=rows.join('')
  return {name,rows,cells,width,point,links:links.split(' ').map(parse),limit,watch:watch.map(parse),story}
}
export function fresh(d){return {pos:d.links,steps:0,falls:[],tick:0,loot:false,extra:false,alarm:0,done:false}}

const dog=(d,r)=>d.watch.length?d.watch[r.tick%d.watch.length]:-1
const tile=(d,r,i)=>r.falls.includes(i)?'#':d.cells[i]==='*'&&r.loot||d.cells[i]==='+'&&r.extra?'.':d.cells[i]
const exit=(r,d)=>r.loot&&(d.cells[r.pos[0]]==='X'||d.cells[r.pos[3]]==='X')
const gate=(r,d)=>r.pos.some(i=>d.cells[i]==='o')
// Forecast and effect use identical movement. No mutation of the old line.
export function turn(d,r,id,bonus={}){
  const side=id[0],eel=side==='e'
  let pos=r.pos,falls=r.falls,loot=r.loot,extra=r.extra,note=''
  if(side!=='h'){
    const [dx,dy]=D[id[1]],from=pos[eel?0:3],head=from+dx+dy*d.width,tail=pos[eel?3:0]
    if(head<0||head>=d.cells.length||Math.abs(head%d.width-from%d.width)>1)return
    const cell=tile(d,r,head)
    if(cell==='#'||head!==tail&&r.pos.includes(head))return
    if(cell==='~'&&!eel&&!bonus.boat)return
    if(cell==='|'&&eel&&!bonus.file)return
    if(cell==='I'&&!gate(r,d))return
    pos=eel?[head,...pos.slice(0,3)]:[...pos.slice(1),head]
    if(head!==tail&&d.cells[tail]==='!')falls=[...falls,tail]
    if(cell==='*')loot=true
    if(cell==='+')extra=true
    note=d.point(head)+' · '+symbols[cell]
  }
  const tick=r.tick+1
  const hit=d.watch.length>0&&pos.includes(d.watch[tick%d.watch.length])
  const done=exit({pos,loot},d)
  return {pos,falls,loot,extra,tick,steps:r.steps+1,alarm:r.alarm+Number(hit),done,note,hit}
}
export function moves(d,r,bonus={}){
  const out=[]
  for(const end of ['e','p'])for(const dir of Object.keys(D)){
    const id=end+dir,x=turn(d,r,id,bonus)
    if(x)out.push([id,x])
  }
  if(d.watch.length)out.push(['h',turn(d,r,'h',bonus)])
  return out
}
const abilities=c=>({
  file:c.wears('gaolFile')||c.f.bond.B>=2||worker(c.f.cups,'dog'),
  boat:c.has('gaolOar')||c.f.bond.T>=2||worker(c.f.cups,'rope'),
  hush:c.state.bag.hostagesLure||c.has('gaolBird')||worker(c.f.cups,'wheel')
})
const maxAlarm=c=>abilities(c).hush?3:2
function status(c,d,r){
  if(r.alarm>=maxAlarm(c))return 'The dog has the chain. Try again.'
  if(r.done)return 'Everyone is out.'+(r.extra?' You saved the stolen hour too.':' The stolen hour stays in the picture unless you try again.')
  if(r.steps>=d.limit)return 'The tea has gone cold. Try again.'
}
export function render(c,d){
  const u=c.f.cups,r=u.run,b=abilities(c),end=status(c,d,r)
  const current=dog(d,r),future=d.watch.length?d.point(d.watch[(r.tick+1)%d.watch.length]):''
  const note=future?' · Dog '+d.point(current)+' → '+future+' · Barks '+r.alarm+'/'+maxAlarm(c):''
  const covered=r.pos.filter(i=>tile(d,r,i)!=='.').map(i=>d.point(i)+' '+symbols[tile(d,r,i)]).join(', ')
  const key=[...new Set(d.cells)].filter(x=>x!=='.'&&x!=='#').map(s=>s+' '+symbols[s]).join(' · ')
  const wide=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+65248)).join('')
  const grid=d.rows.map((row,y)=>wide(String(y+1))+wide([...row].map((a,x)=>{
    const p=y*d.width+x,i=r.pos.indexOf(p)
    return i>=0?'E12P'[i]:tile(d,r,p)
  }).join(''))).join('\n')
  return d.name+' · '+r.steps+'/'+d.limit+' moves'+note+'\n'+(end||(!r.steps?d.story:''))+'\n\n　'+wide(col.slice(0,d.width))+'\n'+grid+
    '\n\n'+key+'\nEel '+r.pos.map(d.point).join(' — ')+' Pin'+(covered?' · Underfoot '+covered:'')+(d.cells.includes('I')?(gate(r,d)?' · portcullis OPEN':' · portcullis shut'):'')+
    '\n'+(r.loot?'Prisoner safe. Lead either end to X.':'Collect * and lead either end to X.')+(r.extra?' Stolen hour safe.':'')+' Eel leads in water. Pin leads through grilles.'+(b.file?' Eel can open grilles.':'')+(b.boat?' Pin can swim.':'')
}
export function linkActions(c,add,d,resolve){
  const u=c.f.cups,r=u.run,b=abilities(c),end=status(c,d,r)
  const group='The tea table'
  if(!end)for(const [id,s] of moves(d,r,b)){
    const eel=id[0]==='e',who=eel?'Eel':'Pin'
    const label=id==='h'?'Wait for the dog':who+' '+D[id[1]][2]+' → '+s.note
    const hint=[s.hit?'Bark!':'',s.loot&&!r.loot?'Rescue.':'',s.extra&&!r.extra?'Recover the hour.':'',s.falls.length>r.falls.length?'A tile will fall.':'',d.cells.includes('I')?(gate(s,d)?'Gate open.':'Gate closed.'):'',status(c,d,s)||''].filter(Boolean).join(' ')
    add('link'+id,label,{hours:0,group:id==='h'?group:'Lead with '+who,hint},()=>{
      u.path+=id==='h'?'h':eel?id[1]:id[1].toLowerCase()
      u.run=s
      c.log(label+'. '+hint)
    })
  }
  if(r.done&&r.alarm<maxAlarm(c))add('sip','Drink the tea',{group,hint:'Keep this rescue and end the crossing.'},()=>resolve(r))
  if(u.path)add('reverse','Take back one move',{group,hours:0,hint:'Undo a move, even after a bark or a fall.'},()=>{
    // Replaying a short string avoids storing a stack of maps. The kit in
    // hand can change while away, so permit already recorded terrain.
    u.path=u.path.slice(0,-1)
    let state=fresh(d)
    for(const ch of u.path)state=turn(d,state,ch==='h'?'h':(ch===ch.toUpperCase()?'e':'p')+ch.toUpperCase(),{boat:true,file:true})
    u.run=state;c.log('A little wave washes back over the picture.')
  })
  add('brew','Pour fresh tea',{group,hours:0,hint:'Restart this crossing.'},()=>{
    u.path='';u.run=fresh(d);c.log('The tea rises to the rim and the chain draws tight.')
  })
  add('saucer','Climb out of the picture',{group,hours:0,hint:'Discard the attempt. No losses.'},()=>{
    u.run=null;u.path='';c.log('Four little wet handprints on the table.')
  })
  add('chainHelp','Read the rules of the chain',{group,hours:0},()=>c.log('E and P are the two ends. Move either end and the rest slide after it. Step into the departing tail if it curls round. # is wall. The first link secures a crossing for the rest. Any link on o opens I for the next move. A weak tile falls when the chain leaves it. The dog barks if ANY link ends the move at its next stop.\n\nWear a Drawplate file or befriend Bennet for grilles, bring the Pilot’s oar or befriend Tern for water. A Clay sparrow or Trainer’s lure allows one more bark.'))
}


