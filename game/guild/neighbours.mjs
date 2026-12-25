// A former patient may work one later call. A stranded volunteer can
// return through outreach. The original report and death list never change.
import {places} from './calls.mjs'
import {active,labour,endIfClear,label} from './watch.mjs'

const priority=r=>active(r).find(p=>p.id===r.priority)||active(r)[0]
const advance=(r,p)=>{p.place++;return label(r,p)}
const work=(r,s,n)=>labour(r,s,n).join(' ')
const volunteers={
  green:[0,'Keep time on the pipes. End fatigue for this call.',r=>{
    r.warm=true
    return 'Peony plays a short tune for lifting and a very long one for putting down. By the third lift nobody has to call the count.'
  }],
  fen:[2,'Carry everyone waiting at the cordon straight to Shelter.',r=>{
    const lifted=active(r).filter(p=>p.place===1).map(p=>advance(r,p))
    return 'They bring the long reed mats from the barges. Each one holds a family. Through the cordon — '+lifted.join(', ')+'.'
  },r=>!active(r).some(p=>p.place===1)&&'Find a group ready for Carry'],
  free:[0,'Use the tenant roll. Find the missing group nearest to being found and the one furthest away.',r=>{
    const missing=active(r).filter(p=>!p.place).sort((a,b)=>a.need[0]-b.need[0])
    return 'Mina puts her thumb by the name on the last page. “They always leave us off the end.” Located — '+[...new Set([missing[0],missing.at(-1)])].map(p=>advance(r,p)).join(', ')+'.'
  },r=>!active(r).some(p=>!p.place)&&'Nobody missing'],
  court:[1,'Call and answer. Add 2 Search for each group still missing.',r=>{
    const n=2*active(r).filter(p=>!p.place).length
    return 'The choir leaves a rest at the end of each verse. Into it come the little noises of people trying to make themselves heard. '+work(r,0,n)
  },r=>!active(r).some(p=>!p.place)&&'Nobody missing'],
  under:[1,'Put down track. Prevent the local penalty and add 4 Carry.',r=>{
    r.shored=true
    return 'They put the line in by eye, driving two spikes in each sleeper. Somebody has brought along a little truck with a chair nailed to it. '+work(r,1,4)
  }],
  steppe:[0,'Pitch a buried tent. All groups awaiting Shelter are safe.',r=>{
    const housed=active(r).filter(p=>p.place===2).map(p=>advance(r,p))
    return 'Eke goes out of sight with a roll of felt under one arm. A minute later smoke comes out of the ground. Under cover — '+housed.join(', ')+'.'
  },r=>!active(r).some(p=>p.place===2)&&'Nobody waiting for Shelter'],
  frost:[1,'Harness the dogs. Advance the priority group one post and dress their injuries.',r=>{
    const p=priority(r);p.hit=0
    return 'Mary takes the lead dog aside. When she lets him off the trace he goes straight to the one they have been asking for. One post on — '+advance(r,p)+'.'
  }],
  sky:[2,'Open a schoolroom. Clear injuries of those already found, then add 5 Shelter.',r=>{
    for(const p of active(r))if(p.place)p.hit=0
    return 'Mrs Hands opens the medicine cupboard. Four children run off to fetch water. A fifth waits, very seriously, to have his broken arm signed. '+work(r,2,5)
  }],
  brass:[1,'Hitch both ponies. Spend all banked preparation on Carry, plus 5.',r=>{
    const n=5+r.bank[0]+r.bank[2];r.bank[0]=r.bank[2]=0
    return 'The horses know where to go by the smell of apples. The back half of a kitchen follows them out. '+work(r,1,n)
  }],
  jade:[0,'Signal through the weather. Protect every post for the remaining watches and add 3 Search.',r=>{
    r.cover=6-r.turn
    return 'Here a flash, there a flash. Through the murk the orchard knives pick out the edges of a safe path. '+work(r,0,3)
  }],
  ink:[3,'Follow the last wick. Move all injured groups one post.',r=>{
    const moved=active(r).filter(p=>p.hit).map(p=>advance(r,p))
    return 'The girl has put fresh oil in the lamp. Wherever she stops the bearers put down a blanket. One post further — '+moved.join(', ')+'.'
  },r=>!active(r).some(p=>p.hit)&&'Nobody injured'],
  orchard:[1,'Bridge two posts. Add 4 Search then 4 Carry.',r=>{
    return 'One ladder goes flat. The men turn the other on edge to give the children a railing. '+work(r,0,4)+' '+work(r,1,4)
  }],
  rim:[3,'Send the rescue launch. Bring the priority group straight to safety.',r=>{
    const p=priority(r);p.place=3
    return 'Grace comes in so fast the bow wave knocks the hats off the waiting crowd. Safe — '+label(r,p)+'.'
  }],
}
const name=a=>places[a.at].names[volunteers[a.at][0]]
export function offer(a){
  const [i,hint]=volunteers[a.at]
  if(a.last.includes(i))return ''
  if(a.helped)return name(a)+' went on to serve at '+places[a.helped].name+'.'
  if(!a.saved.includes(i)&&!a.reunited)return 'Still stranded — '+name(a)+'. Bring them home to gain their help on another call.'
  return 'Available for one later call — '+name(a)+'. '+hint
}
export function neighbours(c,add,r,menu){
  if(r.neighbour)return
  const available=Object.values(c.f.calls).filter(a=>!a.helped&&(a.reunited||a.saved.includes(volunteers[a.at][0]))&&!a.last.includes(volunteers[a.at][0]))
  if(!available.length)return
  if(!menu)return add('neighbours','Ask former patients for help',{hours:0,group:'Relief orders',hint:'One group per call. Each can serve once.'},()=>{c.f.band='neighbours'})
  for(const a of available){
    const [,hint,help,block]=volunteers[a.at]
    add('invite'+a.at,name(a),{hours:0,group:'Former patients',hint:hint+' Once only.',disabled:block?.(r)||''},()=>{
      a.helped=r.at;r.neighbour=a.at;c.f.band=''
      const line=name(a)+' from '+c.place(a.at).name+'. '+help(r)
      c.log(line);r.messages.push(line);endIfClear(c,r)
    })
  }
}
