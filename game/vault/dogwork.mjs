import {around,gate,pos,plus,addAll,intact,list,mood} from './rules.mjs'
import {names} from './underside.mjs'

// A whistle walk doubles as a blueprint for actual town services. Never
// strand freight when a player changes a route or recalls the dog.
export const jobs={
  fetch:['Basket','Pick up two goods at each stop. Return up to six to C1.'],
  post:['Wedge','Hold a cracked roof for an extra watch.'],
  pump:['Sponge','Absorb up to four water per trip, wring at C1.'],
  guard:['Alarm','Ambush invaders within one room for 3 on each watch.'],
  aid:['Nurse','Treat an injury or comfort the least happy local worker at a bed or job.'],
}
const here=d=>d.path[d.at]
function drop(f,d){
  addAll(f.stock,d.bag)
  d.bag={};d.water=0
}
function following(f,d){
  const next=(d.at+1)%d.path.length
  // Rails give one extra step when running through a cut room.
  const r=f.rooms[d.path[next]]
  return next&&intact(r)&&r.rails?(next+1)%d.path.length:next
}
export function dogGuard(f,i,next){
  return (f.kennel?.team||[]).filter(d=>d?.job==='guard'&&[i,...around(i)].includes(d.path[next?following(f,d):d.at])).length*3
}
export function dogWatch(f){
  const news=[]
  for(const [j,d] of (f.kennel?.team||[]).entries()){
    if(!d)continue
    const who=names[j],x=following(f,d)
    d.at=x
    const i=here(d),r=f.rooms[i]
    if(i===gate){
      if(list(d.bag))news.push(who+' delivered '+list(d.bag)+'.')
      drop(f,d)
    }
    if(!intact(r))continue
    if(d.job==='post'&&r.strain){r.strain=0;news.push(who+' braced '+pos(i)+'.')}
    if(d.job==='pump'&&r.wet&&d.water<4){
      const n=Math.min(2,4-d.water,r.wet)
      d.water+=n;r.wet-=n;news.push(who+' drank '+n+' water at '+pos(i)+'.')
    }
    if(d.job==='fetch'&&i!==gate){
      let cap=Math.min(2,6-Object.values(d.bag).reduce((a,b)=>a+b,0))
      for(const [k,n] of Object.entries(r.pile))if(n&&cap){
        const q=Math.min(n,cap)
        plus(d.bag,k,q);r.pile[k]-=q;cap-=q
      }
    }
    if(d.job==='aid'){
      const p=f.people.filter(p=>!p.away&&(p.job===i||p.bed===i||i===gate&&p.hurt)).sort((a,b)=>b.hurt-a.hurt||a.morale-b.morale)[0]
      if(p&&p.hurt){p.hurt--;news.push(who+' dressed '+p.name+'’s wounds.')}
      else if(p&&p.morale<10){mood(p,1);news.push(who+' found '+p.name+' at work.')}
    }
  }
  return news
}
export function report(f){
  return f.kennel.team.flatMap((d,j)=>d?[names[j]+' · '+jobs[d.job][0]+' at '+pos(here(d))+
    ' → '+pos(d.path[following(f,d)])+' next'+(d.water?' · water '+d.water:'')+
    (list(d.bag)?' · '+list(d.bag):'')]:[]).join('\n\n')
}
export const trail=path=>path.map(pos).join(' → ')
function closed(route){
  const path=route.slice()
  // A dog can find the way home by the same trail. Collars jump over
  // intervening rooms, including a hand pulling everyone straight to C1.
  if(path.at(-1)!==gate)path.push(...path.slice(0,-1).reverse())
  if(path.at(-1)===gate&&path.length>1)path.pop()
  return path
}
export function planText(f){
  const k=f.kennel
  return [report(f),'Setting a route for '+names[k.slot]+'. Runs once per watch before roofs and water. Dogs squeeze through stone but work only in open rooms. A rail skips its square. A dead end retraces its steps.',
    'New patrol · '+trail(k.path)+'.',k.team[k.slot]?'In service · '+trail(k.team[k.slot].path)+'.':''].filter(Boolean).join('\n\n')
}
export function plan(c,add){
  const f=c.f,k=f.kennel,i=k.path.at(-1),slot=k.slot,d=k.team[slot]
  const pick=(id,label,hint,fn,group='Lay a patrol')=>add('tin'+id,label,{hint,hours:0,group},fn)
  if(k.done.includes('frost'))pick('change','Set up '+names[1-slot],'Keep this draft.',()=>{
    k.slot=1-slot;c.log(names[k.slot]+' sits down beside the map.')
  })
  if(k.path.length<29)for(const n of around(i)){
    const r=f.rooms[n]
    pick('room'+pos(n),'Add '+pos(n),!intact(r)?'Squeeze through. No work here.':r.rails?'Rail · skip.':(r.site||'Open floor')+(r.wet?' · water '+r.wet:'')+(r.strain?' · cracked':''),()=>{
      k.path.push(n);c.log('A pin at '+pos(n)+'.')
    })
  }
  if(k.path.length>1){
    pick('back','Pull the last pin','',()=>{k.path.pop();c.log('Last stop · '+pos(k.path.at(-1))+'.')})
    pick('reset','Start again at C1','Keep current service.',()=>{k.path=[gate];c.log('Rind clears the pins.')})
  }
  for(const [j,path] of k.last.entries())if(path.length>1)pick('trace'+j,'Copy '+names[j]+'’s last rescue',trail(path),()=>{
    k.path=path.slice();c.log('Soot comes off the rubber paws. You press the tracks onto the map.')
  },'Saved tracks')
  if(d)pick('recall','Recall '+names[slot],'Unload the basket immediately.',()=>{
    drop(f,d);k.team[slot]=null;c.log(names[slot]+' trots in with a great many burrs.')
  },'Dog service')
  const path=closed(k.path)
  for(const [id,[label,hint]] of Object.entries(jobs)){
    if(id==='aid'&&!k.done.includes('heart')||id==='guard'&&!k.done.includes('bolt'))continue
    pick('duty'+id,names[slot]+' · '+label,hint+' First stop '+pos(path[following(f,{path,at:0})])+'.',()=>{
      if(d)drop(f,d)
      k.team[slot]={path,at:0,water:0,bag:{},job:id}
      c.log(names[slot]+' takes the '+label.toLowerCase()+' and waits for the watch horn.')
    },'Dog service')
  }
}
