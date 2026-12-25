import {species,hearts,frames,moves,blushes} from './book.mjs'
import {pet,row,note,tag,studs,option,list,show,addPet,learn,fatigue,pedigree,nap,describeMove,book} from './life.mjs'

// Each parent contributes a frame and a heart. A hatchling expresses one
// of each, with the unused traits able to surface in later generations.
// The shell contains actual transmissions, so turning it never rerolls them.
function parents(f) {return [pet(f,f.eye),pet(f,f.other)]}
function pairs(p){return [[row(p),p.hidden[0]],[note(p),p.hidden[1]]]}
const options=(p,k,locks)=>pairs(p).map(([x,y],i)=>{
  const choice=locks[2*k+i]
  if(x===y||choice===1)return [x]
  if(choice===2)return [y]
  return [x,y]
})
function crosses(f){
  const data=parents(f).map((p,k)=>options(p,k,f.locks))
  const ids=new Set()
  for(const fr of data.flatMap(d=>d[0]))for(const ht of data.flatMap(d=>d[1]))ids.add(fr*6+ht)
  return [...ids]
}
const kind=g=>g.genes[g.body][0]*6+g.genes[g.voice][1]
function price(c) {
  const n=c.f.locks.filter(Boolean).length-Number(c.wears('mothCase'))
  return n>0?{mothDust:n}:{}
}
const eta=c=>Math.max(0,c.f.egg.due-c.hour)
const heritable=(f,g)=>[...new Set(g.parents.flatMap(id=>book(pet(f,id)).slice(2)))].filter(id=>id!=='s'+kind(g)&&id!=='a'+kind(g)%6)
export function quiltScene(c) {
  const f=c.f
  if(f.page==='partner')return tag(pet(f))+' · '+pedigree(pet(f))+'. Choose an awake partner at rank 1 or higher. Both parents keep their skills.'
  if(f.page==='pair'){
    const xs=crosses(f)
    return parents(f).map(p=>tag(p)+' · '+pedigree(p)).join('\n')+
      '\n\nEach gives one frame and one heart, picked at random from its visible and hidden traits. Pin a trait to guarantee it. After laying you choose which frame and heart show. The other two pass on hidden.\n\nPossible young — '+xs.map(i=>species[i].name+(f.album[i]?'':' (new)')).join(', ')+'.'
  }
  const g=f.egg
  if(!g)return 'Raise two awake familiars to rank 1. Choose the first here, or in the loft. A walk to the toll gate in the exercise yard earns rank 1.'
  const s=species[kind(g)],x=g.genes
  return s.name+' · '+frames[s.frame]+' / '+hearts[s.heart]+'. Hidden '+frames[x[1-g.body][0]]+' and '+hearts[x[1-g.voice][1]]+'. '+
    blushes[g.blush]+'. '+(g.memory?'Remembers '+moves[g.memory].name+'. ':'')+
    (eta(c)?'Ready in '+eta(c)+'h.':'Ready to hatch.')+'\n\n'+s.study+'\n\n'+
    'Roll to change the visible frame, sing to change the visible heart. Choose one additional family lesson before hatching.'
}
function restriction(c,p) {
  if(!p.rank)return p.name+' needs rank 1'
  if(p.stamped)return 'A patent seals '+p.name+'’s dreams'
  if(fatigue(c,p))return p.name+' asleep for '+fatigue(c,p)+'h'
  return ''
}
export function quilt(c,add) {
  const f=c.f,g=f.egg,nav=(...a)=>option(c,add,...a)
  if(f.page==='partner'){
    const p=pet(f)
    list(c,add,studs(f).filter(q=>q!==p).reverse(),q=>{
      nav('mate'+q.id,tag(q),'pair',()=>{f.other=q.id;f.locks=[0,0,0,0]},pedigree(q),restriction(c,p)||restriction(c,q),'Partners')
    })
    nav('loft','Visit the loft','loft',()=>{f.filter=-1})
    return
  }
  if(f.page==='pair'){
    const ps=parents(f)
    ps.forEach((p,j)=>pairs(p).forEach(([x,y],i)=>{
      if(x===y)return
      const index=j*2+i,labels=i?hearts:frames
      for(const [n,value]of [null,x,y].entries())if(f.locks[index]!==n)
        nav('lock'+index+n,n?'Pin '+labels[value]:'Release '+(i?'heart':'frame'),'pair',()=>{f.locks[index]=n},n?'One dust on laying.':'Random inheritance.','',p.name)
    }))
    add('lay','Lay the quilt between them',{hours:2,cost:price(c),hint:'Both parents sleep for 4h afterwards. Hatch in another 6h.'},()=>{
      const genes=ps.map((p,k)=>options(p,k,f.locks).map(vals=>c.pick(vals)))
      f.egg={parents:ps.map(p=>p.id),genes,body:0,voice:1,blush:c.pick(ps).blush,memory:'',due:c.hour+8}
      for(const p of ps){learn(c,p,1);nap(c,p,6)}
      show(f,'quilt');c.xp('heart',2)
      c.log('Under one corner of the quilt a small round dream lifts the linen. The parents draw straws to see who has to sit on it first.')
    })
    nav('partner','Choose another partner','partner')
    return
  }
  if(!g){
    list(c,add,studs(f).reverse(),p=>{
      nav('first'+p.id,tag(p),'partner',()=>{f.eye=p.id},pedigree(p),restriction(c,p),'First parent')
    })
    return
  }
  const turn=(id,label,key,hint)=>nav(id,label,'quilt',()=>{
    g[key]=1-g[key];if(!heritable(f,g).includes(g.memory))g.memory=''
  },hint)
  if(g.genes[0][0]!==g.genes[1][0])turn('roll','Roll to '+frames[g.genes[1-g.body][0]],'body','The other frame becomes hidden.')
  if(g.genes[0][1]!==g.genes[1][1])turn('sing','Sing for '+hearts[g.genes[1-g.voice][1]],'voice','The other heart becomes hidden.')
  for(const id of heritable(f,g))if(id!==g.memory)
    nav('memory'+id,'Teach '+moves[id].name,'quilt',()=>{g.memory=id},describeMove(id),'','Family lessons')
  for(const id of g.parents)if(g.blush!==pet(f,id).blush)
    nav('hum'+id,'Hum like '+pet(f,id).name,'quilt',()=>{g.blush=pet(f,id).blush},blushes[pet(f,id).blush],'','Temperament')
  if(eta(c))add('sit','Sit with the egg',{hours:eta(c)},()=>c.log('You put one finger against the shell. There is a very small answering tap.'))
  add('hatch','Hatch '+species[kind(g)].name,{hours:1,disabled:eta(c)?'Ready in '+eta(c)+'h':''},()=>{
    const generation=1+Math.max(...g.parents.map(i=>pet(f,i).generation))
    addPet(c,kind(g),g.blush,{hidden:[g.genes[1-g.body][0],g.genes[1-g.voice][1]],lesson:g.memory,parents:g.parents,generation,origin:'quilt'})
    f.egg=null;f.hatches++;show(f,'care');c.give('mothSilk');c.xp('craft',2)
    c.log('The shell comes off in one long curl of lunar silk. Both parents want the first turn at carrying the baby.')
    c.mark('hatch','Brought a new dream out of the quilt')
    if(generation>=3)c.mark('line','Raised a third generation in Moth House')
  })
}

