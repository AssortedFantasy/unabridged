import {farm} from './farm.mjs'
import {piers,point,band,voyages,origin,docked,wet,wind,start,advance,legal} from './sky.mjs'
export const skyport='fossilRiver'
export const skyPlace={name:'The High River',links:[],desc:'A raft on a deep blue current of air. A shower of stones falls up past the gunwale.'}
export const riverInit=()=>({pilot:start(0),route:[-1,-1,-1,-1],berths:[0],chart:false,cash:[false,false,false,false]})
export const skyItems={
  fossilCoat:{name:'Mail coat of the upper air',slot:'body',traits:{warmth:2,guard:2,sail:1},tags:'garment wool cloth',desc:'Four undeliverable letters stitched under the collar. The wind keeps turning you towards the wall.'},
}
const canSail=c=>c.f.tar&&c.f.fire||c.done('history:minute')||c.done('history:keeper')
const finished=f=>!f.route.includes(-1)
const limit=(c,k)=>voyages[k].turns+Number(c.done('history:keeper'))+Number(c.trait('sail')>=2)+Number(c.f.roof===3)
const courses=r=>voyages[r.job].ends.map(([n,s])=>point(n)+' · '+s).join(' / ')
const land=r=>docked(r)&&wet(r)
const reach=r=>land(r)&&voyages[r.job]?.ends.some(e=>e[0]===r.x)
function cargo(c){
  const f=c.f,r=f.pilot
  if(r.job<0){
    const jobs=voyages.flatMap((v,k)=>f.route[k]<0?[point(v.from)]:[])
    return jobs.length?'Freight waiting at '+jobs.join(', ')+'.':'Four freight lines open. Visit their new ports for a share of the cargo.'
  }
  const v=voyages[r.job]
  return [v.name+' · '+(r.time-r.turn)+' strokes left. '+v.rule,courses(r),r.job===3&&!r.low?'The tow still needs to dip.':''].filter(Boolean).join('\n')
}
export function riverScene(c){
  const f=c.f,r=f.pilot
  if(f.chart)return ['Positions run 0 to 8 and wrap. Choose the new height and move by its wind. Only adjacent heights. Water low +1, middle −2, high +3. A cargo changes the winds. Sail 2, a flying kitchen and helping Lye in the Cabinet of Use each buy another stroke.',
    ...piers.map((p,i)=>point(i)+(origin(i)>=0&&f.route[origin(i)]<0?' · load '+voyages[origin(i)].name:'')+(f.berths.includes(i)?' · peg':'')),cargo(c)].join('\n')
  return ['At '+point(r.x,r.h)+'. Change height, then drift. Bearings wrap from 8 to 0. Dock at matching height.',
    docked(r)?piers[r.x][2]:'The nearest landing is '+point(r.x)+'.',cargo(c)].join('\n\n')
}
function landBoat(c,p){
  const f=c.f
  if(p.job>=0&&p.turn===p.time&&!reach(p)){
    f.pilot=start(voyages[p.job].from)
    c.log('The watch drum sounds. You throw out the great hook. The current carries the boat right back to the loading platform. The cargo is safe.');return
  }
  f.pilot=p
  const peg=docked(p)&&!f.berths.includes(p.x)&&p.job<0
  if(peg)f.berths.push(p.x)
  c.log((peg?'You drive in a return peg at ':'You are abreast of ')+point(p.x,p.h)+'.')
}
function done(c,j,p){
  const f=c.f
  f.route[j]=p
  const [x,,service,text]=voyages[j].ends[p]
  c.log(text+(c.items.hsMap?'\n\nThis line can bring '+service+' to a street in the Unbuilt Town above the Cutting.':''))
  f.pilot=start(x)
  if(!f.berths.includes(x))f.berths.push(x)
  c.mark('freight'+j+p,voyages[j].ends[p][1]);c.xp('heart',2)
  if(finished(f)){
    c.mark('river','Reopened the High River')
    c.give('fossilCoat')
    c.log('All four lines at once. For the first time the river runs the whole way round the hill. The postman appears out of the morning moving backwards on his horse. He hangs his coat over the rail. “They’ll be looking for a pilot in the town at the Cutting,” he says. “Take this. The springs leak.”')
  }
}
const shares={food:['bread',6],water:['fish',5],heat:['oil',5],beds:['cloth',5],roads:['rope',4],voice:['ink',4]}
function market(c,add){
  const f=c.f,r=f.pilot
  if(!docked(r))return
  const k=origin(r.x)
  if(k>=0&&f.route[k]<0){
    const v=voyages[k]
    add('load','Take aboard · '+v.name,{hint:limit(c,k)+' strokes. '+v.rule+' '+courses({job:k})},()=>{
      f.pilot={...start(r.x),job:k,time:limit(c,k)};c.log(v.intro)
    })
  }
  for(const [j,p] of f.route.entries())if(p>=0&&!f.cash[j]){
    const [x,,type]=voyages[j].ends[p]
    if(x!==r.x)continue
    const [item,n]=shares[type]
    add('share'+j,'Take your share · '+n+' '+c.item(item).name,{hours:0},()=>{
      f.cash[j]=true;c.give(item,n);c.log('A piece of the going trade. The quartermaster licks her thumb and puts a mark beside your name.')
    })
  }
}
export function riverActions(c,add){
  const f=c.f,r=f.pilot
  if(c.at===farm){
    if(c.done('history:flying')&&c.items.hsMap)add('toTown','Sail to the Unbuilt Town',{group:'Travel'},()=>{
      c.move('hsTown');c.log('On the third swell the town comes down to meet you.')
    })
    if(!canSail(c))return
    add('raft','Board a raft on the High River',{hint:'Carry freight above the clouds. Choose new ports for four lines.'},()=>{
      c.move(skyport);c.log('A length of rope rises into the air, belaying itself neatly around the nearest horn.')
    })
    return
  }
  if(c.at!==skyport)return
  add('chart',f.chart?'Put away the pilot':'Read the river pilot',{hours:0,hint:'Landing addresses and freight rules.'},()=>{
    f.chart=!f.chart;c.log('An eel swims up the margin of the page.')
  })
  if(f.chart)return
  add('tow','Return to Spillway Farm',{group:'Travel',hint:'Leave the raft here with the cargo aboard.'},()=>{
    c.move(farm);c.log('Wax takes the other end of your line. You slide down a mile of rope so fast you leave smoke in the air.')
  })
  if(r.job<0)market(c,add)
  else{
    if(reach(r)){
      const v=voyages[r.job],p=v.ends.findIndex(e=>e[0]===r.x)
      add('deliver',v.ends[p][1],{hint:'Permanent. Open a '+v.ends[p][2]+' line here. Give up the other destination for this cargo.'},()=>done(c,r.job,p))
    }
    add('unload','Haul back to the loading platform',{hint:'Cancel this run. Keep the freight available.'},()=>{
      f.pilot=start(voyages[r.job].from);c.log('The cargo is back on the pier where it started.')
    })
  }
  if(r.job<0||r.turn<r.time)for(let h=0;h<3;h++)if(legal(r,h)){
    const p=advance(r,h),v=wind(r,h)
    add('sail'+h,'Take '+band[h]+' wind ('+(v>0?'+':'')+v+')',{group:'Take a stroke',hint:'To '+point(p.x,h)+(p.job>=0&&p.turn===p.time&&!reach(p)?'. Out of strokes. Return to sender.':'')},()=>landBoat(c,p))
  }
  if(r.job<0)for(const i of f.berths)if(i!==r.x||!docked(r)){
    add('wire'+i,'Winch to '+piers[i][0],{group:'Return pegs',hint:point(i)},()=>{
      f.pilot=start(i);c.log('The cord goes taut. You step off at '+piers[i][0]+'.')
    })
  }
}
