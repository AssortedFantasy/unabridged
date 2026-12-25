// One voluntary call at a time. Six watches of 4h in actual world time.
// Dispatch snapshots names and posts, never weather. Weather, public deeds
// and aid branches are queried at each boundary. The forecast and the
// actual shift use the same capacity(). No rolls or whole-world scans.
import {weather} from '../weather/climate.mjs'
import {built,bonus,bond,free} from './common.mjs'
import {drill,kitTraits,stations} from './kit.mjs'
import {allies,places} from './calls.mjs'
import {responded,postSkill,together} from './lives.mjs'
export const shift=4
export const scale=c=>3+Number(built(c,'stables'))+Number(c.f.rank>=2)
export const branches=c=>Object.values(c.f.calls).filter(x=>x.scheme)
export const roads=c=>branches(c).filter(x=>x.scheme==='road')
export const houses=c=>branches(c).filter(x=>x.scheme==='house')
export const echoes=(c,s)=>Math.min(2,roads(c).filter(r=>places[r.at].support===s).length)

export const count=(r,k)=>r.cases.filter(p=>p.place===k).length
export const active=r=>r.cases.filter(p=>p.place<3)
export const label=(r,p)=>places[r.at].names[p.id]
export function base(c,k,s){
  const sum=[[1,3],[0,2],[2,3]][s].reduce((n,i)=>n+bonus(c,k,i),0)
  const trust=Number(c.f.people[k].bond>=4)
  return 2+Math.floor(sum/3)+drill(c,k,s)+postSkill(c,k,s)+trust
}
export function auto(c){
  const candidates=free(c),crew=[]
  for(const s of [0,1,2]){
    candidates.sort((a,b)=>base(c,b,s)-base(c,a,s))
    if(candidates.length)crew.push(candidates.shift())
  }
  return crew
}
export function plan(c,at,crew){
  const work=places[at].work
  return {
    at,crew:[...crew],post:crew.map((_,i)=>i%3),hours:crew.map(()=>[0,0,0]),last:crew.map(()=>-1),tired:crew.map(()=>0),
    turn:0,next:c.hour+shift,started:c.hour,priority:3,bank:[0,0,0],cover:0,shored:false,
    cases:[0,1,2,3].map(id=>({id,place:0,hit:Number(id===3),need:work.map((v,i)=>v+(id===i?2:0))})),
    visited:false,messages:[],field:[],weather:[],
  }
}
function shelter(c,r,i,kind){
  const h=c.f.people[r.crew[i]],g=kitTraits(h.kit)
  if(r.cover>0)return 3
  if(kind==='frost')return (g.warmth||0)+(g.vigor?2:0)+Number(h.end>0)
  if(kind==='wet')return (g.haul||0)+(g.guard||0)+Number(h.office||false)
  if(kind==='fog')return (g.sight||0)+(g.focus||0)
  if(kind==='heat')return (g.might||0)+(g.stealth||0)+Number(h.end>0)
  return 0
}
export function sky(c,r,n=r.turn){
  const w=weather(c,r.at,r.started+shift*(n+1))
  const bad=w.frost?'frost':w.heat?'heat':w.wet?'wet':w.fog?'fog':''
  const at={fog:0,frost:2,heat:1,wet:1}[bad]
  return {w,bad,at,n:w.storm?2:bad?1:0}
}
export function capacity(c,r){
  const site=places[r.at],front=sky(c,r)
  const reinforcements=allies(c,r.at)
  const local=[0,1,2].map(s=>echoes(c,s)+reinforcements.filter(x=>x[1]===s).length)
  if(r.bell)local[1]+=3
  const jam=!r.shored&&(r.turn===1||r.turn===3)
  const efforts=r.crew.map((k,i)=>{
    const s=r.post[i]
    const tired=Number(!r.warm&&r.tired[i]>=2&&s===r.last[i])
    const wet=s===front.at?Math.max(0,front.n-shelter(c,r,i,front.bad)):0
    return Math.max(0,base(c,k,s)+Number(together(c,k,r.crew))-tired-wet)
  })
  const power=local.map((extra,s)=>Math.max(0,efforts.reduce((n,v,j)=>n+(r.post[j]===s?v:0),extra)-(jam&&s===site.jam?2:0)))
  return {efforts,power,local,jam,front}
}
export const describe=(r,p)=>label(r,p)+' — '+(p.place===4?'lost':p.place===3?'safe':stations[p.place]+' '+p.need[p.place]+(p.hit?' · injured':''))
const trial=p=>p.hit?1:0
export function labour(r,s,amount){
  // Immediate work and watch work both support the queue. Unused effort
  // becomes preparation (at most four), so shelter can set up before arrivals.
  let left=amount+r.bank[s],notes=[]
  const here=r.cases.filter(p=>p.place===s).sort((a,b)=>Number(b.id===r.priority)-Number(a.id===r.priority)||trial(b)-trial(a)||a.id-b.id)
  for(const p of here){
    if(!left)break
    const use=Math.min(left,p.need[s]);left-=use;p.need[s]-=use
    if(!p.need[s]){
      p.place++
      if(!s)notes.push(label(r,p)+'. '+places[r.at].find[p.id])
      else notes.push(label(r,p)+(s===2?' made it under cover.':' — through the cordon.'))
    }
  }
  r.bank[s]=Math.min(4,left)
  return notes
}
export function danger(r,step){
  const risky=active(r).filter(p=>p.place<step)
  const names=[]
  for(const p of risky){
    if(p.hit){p.place=4;names.push('Lost — '+label(r,p)+'.')}
    else{p.hit=1;names.push('Injured — '+label(r,p)+'.')}
  }
  return names
}
export function outcome(r){
  const safe=count(r,3),lost=count(r,4),left=4-safe-lost
  return {safe,lost,left,summary:safe+' safe, '+left+' stranded, '+lost+' lost'}
}
function finish(c,r,when){
  const f=c.f,a=outcome(r),at=r.at,site=places[at]
  const notes=[site.name+' — '+a.summary+'.',...r.cases.map(p=>describe(r,p)+(p.place<3?' · stranded':''))]
  const result=f.calls[at]={
    at,...a,crew:[...r.crew],saved:r.cases.filter(x=>x.place===3).map(p=>p.id),
    last:r.cases.filter(x=>x.place===4).map(p=>p.id),unpaid:true,when,due:when+24,scheme:'',
    account:notes.join('\n'),field:r.field,weather:r.weather,messages:r.messages.slice(-6),
  }
  if(r.crew.length){
    for(const k of r.crew)bond(c,k,1+Number(a.safe===4))
    responded(c,r,result)
  }
  c.mark('call'+at,'Answered the call at '+c.place(at).name)
  if(a.safe===4)c.mark('safe'+at,'Brought everyone home from '+site.name)
  if(r.visited)c.mark('hands'+at,'Worked on the ground at '+site.name)
  c.log('End of the watch at '+c.place(at).name+'. '+notes.join(' ')+' The report is at the guild.')
  f.watch=null;f.wire=false;f.band=''
  if(f.page==='watch')pauseAtEnd(f,at)
}
function pauseAtEnd(f,at){f.page='aftercare';f.file=at}
export function effort(c,s,n,line){
  const r=c.f.watch,notes=labour(r,s,n)
  const text=line+' +'+n+' '+stations[s]+'. '+notes.join(' ')
  r.messages.push(text);c.log(text)
  endIfClear(c,r)
}
export function endIfClear(c,r){if(!active(r).length)finish(c,r,c.hour)}
function conclude(c,r,dry=false){
  const {power,front,jam}=capacity(c,r)
  r.previous=power
  const report=[]
  // Worker operations run from Shelter back to Search. A family cannot
  // skip across two posts in one automatic round.
  for(const s of [2,1,0])report.push(...labour(r,s,power[s]))
  for(const [i,s] of r.post.entries()){
    r.hours[i][s]++
    r.tired[i]=s===r.last[i]?r.tired[i]+1:1
    r.last[i]=s
  }
  r.turn++;r.cover=Math.max(0,r.cover-1);r.weather.push(front.w.kind)
  if(r.stay===r.turn)report.push('The order holds. No injuries.')
  else if(!(r.turn%2))report.push(...danger(r,r.turn/2))
  const status='Watch '+r.turn+' at '+c.place(r.at).name+'. '+front.w.kind+'. Work '+power.join('/')+'. '
  const line=status+(jam?places[r.at].danger+' ':'')+report.join(' ')
  r.messages.push(line)
  if(!dry&&report.length)c.log(line)
  if(!active(r).length||r.turn===6){
    if(!dry)finish(c,r,r.next)
  }
  else r.next+=shift
}
export function forecast(c,source){
  const r=structuredClone(source),lines=[]
  while(active(r).length&&r.turn<6){
    const before=r.cases.map(p=>p.place===4?2:p.hit)
    conclude(c,r,true)
    const {summary}=outcome(r)
    const danger=r.cases.filter(p=>p.place===4?before[p.id]!==2:p.hit&&!before[p.id])
    lines.push('Watch '+r.turn+' · '+r.weather.at(-1)+' · '+summary+'.'+danger.map(p=>' '+label(r,p)+(p.place===4?' lost.':' injured.')).join(''))
  }
  return lines.join('\n')+'\n\n'+r.cases.map(p=>describe(r,p)).join('\n')
}
export function pass(c,from,to){
  while(c.f.watch&&c.f.watch.next<=to)conclude(c,c.f.watch)
}
