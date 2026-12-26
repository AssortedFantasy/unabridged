// Developer tool. node game/gryphon/solve.mjs bells [star] [bind]
// Beam search for example lines on a new chart. No engine changes.
import {launch,leaps,step} from './flight.mjs'
import {charts} from './charts.mjs'
const [, ,key,...flags]=process.argv
const need=flags.includes('star'),bind=flags.includes('bind')
const d=charts[key]
const score=b=>b.hp*.55+b.down*2+(b.bonus?need?7:1:0)-b.enemy.reduce((n,e)=>n+e.hp*(e.lord?2:.2),0)
  -5*(b.cut.length+b.land.length+b.touch.length+b.gates.filter(p=>!b.p.includes(p)).length+(b.rescue?b.carrier<0?2:1:0))
let q=[[launch(d),'']]
for(let i=0;i<d.limit;i++){
  const next=new Map()
  for(const [b,path] of q)for(let k=0;k<b.p.length;k++)for(const inside of [false,true])for(const a of leaps(b,k,inside)){
    const {b:r,won,lost}=step({...b,inside},a)
    const route=path+(inside!==b.inside?' bend':'')+' '+(k?'t':'c')+a.end
    if(bind&&!r.prisoner&&!r.enemy.some(e=>e.lord))continue
    if(won&&(!need||r.bonus)){console.log(route,r.hp,r.prisoner,r.bonus);process.exit()}
    if(won||lost)continue
    const id=[r.p,r.land,r.touch,r.cut,r.carrier,r.rescue,r.bonus,r.enemy.map(e=>e.type+e.hp),r.fruit].join('/')
    if(!next.has(id)||next.get(id)[0].hp<r.hp)next.set(id,[r,route,score(r)])
  }
  q=[...next.values()].sort((a,b)=>b[2]-a[2]).slice(0,500)
}
console.log('No line found')
