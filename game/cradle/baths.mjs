import {stops} from './fairs.mjs'
import {lines,name,trades,prose} from './common.mjs'
// The bell advances once per ordinary move. Special gifts never ring it.
// Rehearsal is free. Only closing a stop commits its guest list and payout.
const who=['Left','Right']
const gift={
  hot:['Blacken the stove','Heat both tubs by one.'],
  rack:['Lift a tub onto the rack','Choose a tub to heat by two.'],
  screen:['Hang the painted screen','Serve one single guest within one degree of their request.'],
  time:['Negotiate closing time','Add two bells.'],
  cold:['Open the lock gates','Cool either tub by one.'],
  call:['Call the starlings','Choose one tub to copy the temperature of the other.']
}
export function bathState(f,i){
  const d=stops[i],q=lines(f.quilt)
  return {i,pool:[...d.pool],time:d.time+Math.min(2,q.bright)+(f.b>=8?1:0)+(f.rooms.includes('r')?1:0),
    fuel:d.fuel+Math.min(2,q.warm)+(f.rooms.includes('h')?1:0),
    seen:[],used:[],step:0}
}
const met=(s,g)=>g.need<0||s.seen.includes(g.need)
const match=(pool,w)=>w.length===1?pool.includes(w[0]):[...pool].sort().join()===w.join()
const hot=x=>Math.min(4,x)
const cool=x=>Math.max(0,x-1)
function ring(s){
  s.time--;s.step++
  const p=s.pool
  if(s.i===1&&!(s.step%3))p[0]=cool(p[0])
  if(s.i===2&&!(s.step%2))p[1]=hot(p[1]+1)
  if(s.i===5&&!(s.step%3))p.reverse()
}
export function bathScene(c){
  const f=c.f,s=f.bath,d=stops[s.i]
  return d.title+' · '+s.time+' bells left · '+s.fuel+' logs · '+s.seen.length+'/4 served\nLeft '+s.pool[0]+' · Right '+s.pool[1]+' · Range 0–4\n\n'+d.rule+' Every ordinary move rings once. Next bell '+(s.step+1)+'.\n\n'+d.line.map(({who,want,need,why},i)=>
    who+' · '+(s.seen.includes(i)?'served':want.join(' & ')+(need>=0&&!s.seen.includes(need)?' after '+d.line[need].who:'')+' · '+why)).join('\n')+
    '\n\nMatch the numbers exactly. Serve pairs together in either order. A used tub loses one degree unless stated. Serve two to move on, all four for a full house. Only settling makes this permanent.'
}
export function moves(f,s){
  const d=stops[s.i],p=s.pool,list=[]
  if(s.seen.length===4||!s.time)return list
  function move(id,label,run,extra='',free=false){
    const r={...s,pool:[...p],seen:[...s.seen],used:[...s.used]}
    run(r)
    if(!free)ring(r)
    list.push({id,label,r,extra,free})
  }
  function serve(i,j=-1,special=''){
    const g=d.line[i]
    move((special||'wash')+i+(j<0?'':j),(special?'Screen for ':'Bathe ')+g.who+(j<0?'':' · '+who[j]),r=>{
      r.seen.push(i)
      for(let k=0;k<2;k++)if((j===k||j<0)&&!(r.i===4&&k===0))r.pool[k]=cool(r.pool[k])
      if(special)r.used.push(special)
    },g.story,!!special)
  }
  for(const [i,g] of d.line.entries()){
    if(s.seen.includes(i)||!met(s,g)||!match(p,g.want))continue
    if(g.want.length===2)serve(i)
    else for(const j of [0,1])if(p[j]===g.want[0])serve(i,j)
  }
  for(const j of [0,1]){
    const k=1-j
    if(p[j]<4&&s.fuel)move('heat'+j,'Burn a log · '+who[j]+' +2',r=>{r.pool[j]=hot(p[j]+2);r.fuel--})
    if(p[j]>0&&p[k]<4&&(s.i!==3||s.fuel))move('pour'+j,'Move one · '+who[j]+' to '+who[k]+(s.i===3?' (1 log)':''),r=>{r.pool[j]--;r.pool[k]++;if(s.i===3)r.fuel--})
    if(p[j]>0)move('draw'+j,'Draw cold · '+who[j]+' to 0',r=>{r.pool[j]=0})
  }
  for(const k of ['n','p']){
    const id='gift'+k
    if(s.used.includes(id)||(f.pair<4&&s.used.some(x=>x.startsWith('gift'))))continue
    const kind=trades[f.careers[k]].gift,[label]=gift[kind],by=name(f,k)+' · '
    const act=(fn,j='')=>move(id+j,by+label+(j===''?'':' · '+who[j]),r=>{fn(r);r.used.push(id)},'',true)
    if(kind==='hot')act(r=>r.pool=r.pool.map(v=>hot(v+1)))
    if(kind==='time')act(r=>r.time+=2)
    if(kind==='screen')for(const [i,g] of d.line.entries()){
      if(!s.seen.includes(i)&&met(s,g)&&g.want.length===1)for(const j of [0,1])if(Math.abs(g.want[0]-p[j])<=1)serve(i,j,id)
    }
    for(const j of [0,1]){
      if(kind==='cold'&&p[j])act(r=>r.pool[j]--,j)
      if(kind==='rack'&&p[j]<4)act(r=>r.pool[j]=hot(p[j]+2),j)
      if(kind==='call'&&p[0]!==p[1])act(r=>r.pool[j]=p[1-j],j)
    }
  }
  if(!s.used.includes('log')&&f.jar>=2)move('log','Spend 2 savings for two logs',r=>{r.fuel+=2;r.used.push('log')},'',true)
  if(!s.used.includes('fan')&&f.b>=4)move('fan','Bena · Fan the fire',r=>{r.fuel++;r.used.push('fan')},'',true)
  if(!s.used.includes('aid')&&f.aid)move('aid','Borrow the night crew’s stove',r=>{r.time+=2;r.fuel++;r.used.push('aid')},'',true)
  return list
}
export function gifts(f){
  return ['n','p'].map(k=>name(f,k)+' · '+gift[trades[f.careers[k]].gift][1]).join('\n')+'\n'+(f.pair>=4?'Both can help once per stop.':'Choose one helper per stop until kinship 4.')
}
export function bathActions(c,add,close){
  const f=c.f,s=f.bath
  for(const {id,label,r,extra,free} of moves(f,s)){
    const service=r.seen.length>s.seen.length
    add(id,label,{hours:0,group:free?'Family help':service?'Bathers':'Stove and pipes',hint:(free?'Free. ':'')+'Next · '+r.pool.join(' / ')+', '+r.time+' bells, '+r.fuel+' logs.'},()=>{
      f.bath=r
      c.log(prose(f,extra||label+'.'))
    })
  }
  add('again','Rehearse from the start',{hours:0,hint:'Undo this stop, including savings spent.'},()=>{f.bath=bathState(f,s.i);c.log('You lay out the tickets again.')})
  add('close','Settle with '+s.seen.length+' guests',{disabled:s.seen.length<2?'Serve at least two guests.':'',hint:'This guest list is final. Earn 1 coin per guest.'+(f.rooms.includes('v')?' Printed tickets earn 2 more.':'')+(s.used.includes('log')?' Pay 2 savings.':'')},()=>{
    if(s.used.includes('log'))f.jar-=2
    c.give('coin',s.seen.length+(f.rooms.includes('v')?2:0));c.xp('craft',s.seen.length===4?2:1)
    close(c,s)
  })
}
