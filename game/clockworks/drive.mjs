// The Six Trees. Six teeth per watch. Copy only the exposed state (small flat
// tree records and scalar fields) so a forecast and a live run use the same rules.
import {decideHand} from './guest.mjs'
export const fruit=['pear','quince','medlar','cherry','fig','plum']
export const crops=[
  'Two fruit in autumn. Add one per neighbouring tree in summer that isn’t a pear. Two quinces count twice.',
  'Two fruit in autumn. Mice here die after feeding. Never infested by spread.',
  'Four fruit in winter. No summer setting. Keep the arm away in autumn if you want to wait.',
  'One fruit on entering summer, then two in autumn. Pick before advancing.',
  'Three autumn figs with a summer neighbour or a prop, one otherwise. Prop adds two as usual.',
  'Two autumn plums. The falling stones scare mice away from both neighbouring trees.'
]
export const seasons=['spring','summer','autumn','winter']
export const tools={
  T:['Turn','Move the season on one step. Unpicked fruit drops and draws mice.'],
  P:['Pick','Lift all ripe fruit without changing season.'],
  H:['Hoe','Clear the mice and replant any stump here.'],
  S:['Stake','Tie the boughs. Two extra fruit at next setting.'],
  C:['Call','The young cockatrice eats every mouse here. Each mouse gives one stone feather.'],
  D:['Double','Turn twice here. Fruit can fall between turns.'],
  L:['Lift','Pick ripe fruit and turn once. Works only on trees bearing fruit.'],
  J:['Jump','Pass without working.']
}
const modulo=n=>(n+6)%6
export const sprig=(v=0,s=0)=>({v,s,m:0,f:0,p:false})
export const stock=()=>({trees:[0,1,0,1,0,1].map(v=>sprig(v)),q:0,day:0,tooth:0,
  picked:[0,0,0,0,0,0],stone:0,years:0,fell:0,peak:0})
export const gear=()=>({tape:'GGO',keys:{R:'H1',B:'C1',Y:'S1',P:'D1',G:'T0',O:'P1'}})
const adj=i=>[modulo(i+1),modulo(i-1)]
function turn(t,b,note){
  const neighbours=adj(b.q).map(i=>b.trees[i])
  if(t.f){
    t.m+=Math.ceil(t.f/2)
    if(t.v===5)for(const n of neighbours)n.m=0
    note.push('dropped '+t.f)
    t.f=0
  }
  t.s=(t.s+1)%4
  if(t.s===0)b.years++
  const summer=neighbours.filter(n=>n.s===1)
  if(t.s===2&&t.v!==2){
    t.f=t.v===0?2+summer.filter(n=>n.v!==0).length:t.v===4?summer.length||t.p?3:1:2
  }else if(t.s===3&&t.v===2)t.f=4
  else if(t.s===1&&t.v===3)t.f=1
  if(t.f){
    t.f+=2*Number(t.p);t.p=false
  }
  note.push(seasons[t.s]+(t.f?' '+t.f:''))
}
function hit(b,cmd){
  const t=b.trees[b.q],note=[],op=cmd[0]
  if(op==='H'){
    if(t.s<0){t.s=0;note.push('replanted')}
    t.m=0
  }else if(op==='C'){
    note.push('ate '+t.m);b.stone+=t.m;t.m=0
  }else if(t.s<0)note.push('stump')
  else if(op==='S')t.p=true
  else if(op==='P'||op==='L'){
    note.push('picked '+t.f)
    b.picked[t.v]+=t.f
    const ripe=t.f;t.f=0
    if(ripe&&op==='L')turn(t,b,note)
  }else if(op==='T'||op==='D'){
    turn(t,b,note)
    if(op==='D')turn(t,b,note)
  }
  b.q=modulo(b.q+Number(cmd.slice(1)))
  return note.join(', ')
}
function dusk(b,rules){
  const spread=[],events=[]
  b.day++
  if(rules.swarm){
    const p=(rules.swarm[b.day-1]||0)-1
    if(p>=0&&b.trees[p].s>=0)b.trees[p].m+=2
  }
  for(const [i,t] of b.trees.entries()){
    if(t.s<0)continue
    if(t.m&&t.f){
      t.f--;t.m++;events.push((i+1)+' nibbled')
    }
    if(t.v===1)t.m=0
    if(t.m>=3){
      events.push((i+1)+' fell')
      b.fell++;spread.push(...adj(i));Object.assign(t,sprig(t.v,-1))
    }
  }
  for(const i of spread)if(b.trees[i].s>=0&&b.trees[i].v!==1)b.trees[i].m++
  b.peak=Math.max(b.peak,b.trees.filter(t=>t.f>0).length)
  return events.join(', ')
}
export const sum=a=>a.reduce((p,q)=>p+q,0)
// Under a second pawl, a punched reply from the Lower Bell can interrupt
// the printed strip. The ordinary strip keeps moving even on a diversion.
export const testsAtTree={
  ripe:['ripe fruit',t=>t.f>0],
  pests:['mice or stump',t=>t.s<0||t.m>0],
  snow:['winter',t=>t.s===3],
  leaf:['spring',t=>t.s===0],
  sun:['summer',t=>t.s===1],
  stake:['tied bough',t=>t.p]
}
export function drive(before,design,watches=1,rules={}){
  const b={...before,trees:before.trees.map(t=>({...t})),picked:[...before.picked]}
  const trace=[],totals=[]
  for(let w=0;w<watches;w++){
    for(let i=0;i<6;i++){
      if(design.guest){
        const {code,why}=decideHand(b,design.guest)
        trace.push((b.q+1)+' · '+why+' '+tools[code[0]][0]+' '+hit(b,code))
        continue
      }
      const aux=design.aux&&testsAtTree[design.test][1](b.trees[b.q])
      const k=aux?design.aux[b.echo||0]:design.tape[b.tooth],cmd=design.keys[k],where=b.q+1
      if(aux)b.echo=((b.echo||0)+1)%design.aux.length
      b.tooth=(b.tooth+1)%design.tape.length
      trace.push(where+' · '+(aux?'echo ':'')+k+' '+tools[cmd[0]][0]+' '+hit(b,cmd))
    }
    const end=dusk(b,rules)
    const recap='Watch '+b.day+' · '+sum(b.picked)+' picked · '+b.stone+' feathers · '+b.years+' years'+(end?' · '+end:'')
    trace.push(recap);totals.push(recap)
  }
  return {b,trace,totals}
}
export const moveName={'0':'stay','1':'right','-1':'left','2':'two right','3':'opposite'}
export const toolLabel=cmd=>tools[cmd[0]][0]+' '+moveName[cmd.slice(1)]
export function display(b){
  return b.trees.map((t,i)=>(i===b.q?'→ ':'')+(i+1)+' '+fruit[t.v]+' · '+(seasons[t.s]||'stump')+(t.f?' · '+t.f+' ripe':'')+(t.m?' · '+t.m+' mice':'')+(t.p?' · tied':'')).join('\n')
}
