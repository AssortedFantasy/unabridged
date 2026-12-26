// The six rooms are a ring. Moves, orders and the displayed preview all use
// the same pure function; only ringing the bell commits the result.
import {sites} from './waters.mjs'
export const rooms=['Bow','Claw','Hold','Screw','Bilge','Gun']
export const verbs=['Brace','Haul','Refill','Drive','Pump','Shoot']
export const total=w=>w.reduce((a,b)=>a+b,0)
export function trimmed(a){
  const w=a.water.slice()
  if(a.trim!==-1){
    const i=a.trim
    if(w[i]){
      w[i]--
      w[(i+1)%6]++
    }else w[i]=1
  }
  return w
}
export function incoming(a){
  const seq=sites[a.site].attack, beat=(a.clock+seq.length-(a.echo?1:0))%seq.length
  const [t,hit]=seq[beat]
  return [(t+(a.roll?2:0))%6,hit+(a.site==='throat'&&beat%2?2:0)+(a.deeps?1:0)]
}
export function allowed(a,i,w){
  if(w[i]>=3)return 'Flooded'
  if(i===2&&a.tank===0)return 'Tank empty'
  if(i===5&&!a.life)return 'Clear water'
  if(i===1&&a.haul>=sites[a.site].need)return 'Already aboard'
  return ''
}
function flood(w,i,n,both){
  for(let j=0;j<n;j++){
    let t=i
    for(let step=0;step<6&&w[t]===3;step++)t=(t+(both&&j%2?5:1))%6
    if(w[t]<3)w[t]++
  }
}
export function effects(a,i,w){
  const boost=Number(!!w[i])
  return [
    'Stop '+(2+boost)+' incoming water.'+(a.pilot==='min'&&boost?' Drain all rooms by 1.':''),
    '+'+(1+boost+Number(a.jesses))+' haul.',
    '+5 air. Use a tank of '+a.tank+'.',
    '+'+(2+boost)+' distance before drag.',
    'Drain every room by '+(a.valve&&!a.drained?2:1)+'. Spend 1 extra air.',
    'Deal '+(boost?4:2)+' damage.'+(boost?' Vent 1 water.':'')
  ][i]
}
export function turnBell(a){
  const w=trimmed(a),[i,force]=incoming(a)
  const active=a.orders.filter(j=>!allowed(a,j,w)),doing=j=>active.includes(j)
  const b={...a,water:w,clock:a.clock+1,bells:a.bells+1,orders:[],trim:-1,roll:false,tab:''}
  const z=sites[a.site], log=[]
  const drain=n=>{for(let j=0;j<6;j++)w[j]=Math.max(0,w[j]-n)}
  const guard=doing(0)?(w[0]?3:2):0
  let impacts=0
  b.air--
  if(doing(2)){b.air+=5;b.tank--}
  if(doing(1)){
    b.haul+=1+Number(!!w[1])+Number(a.jesses)
    if(b.haul>=z.need){
      b.cache=[...a.cache,a.site]
      b.haul=z.need
      if(a.pilot==='ilsa')b.air+=2
      log.push('Cargo secured')
    }
  }
  if(doing(3))b.dist+=2+Number(!!w[3])
  if(doing(5)){
    b.life=Math.max(0,b.life-(w[5]?4:2))
    if(a.pilot==='till')b.dist++
    if(w[5])w[5]--
    else if(a.site==='pike'){flood(w,5,2,false);log.push('Ricochet')}
    if(!b.life){b.kills++;log.push(z.beast+' down')}
  }
  if(doing(4)){
    drain(a.valve&&!a.drained?2:1)
    b.drained=true
    b.air--
  }
  if(a.pilot==='min'&&guard===3)drain(1)
  if(b.life){
    if(a.site==='garden'&&doing(3))b.dist--
    if(a.site==='coins'&&!guard||a.site==='light'&&doing(1))b.air--
    let n=force
    if(a.site==='keel'&&doing(4))n+=2
    if(a.site==='boiler'&&doing(5))n*=2
    const left=Math.max(0,n-guard)
    flood(w,i,left,a.site==='wife')
    impacts+=left
    if(a.site==='oars'&&doing(1)){flood(w,1,2,false);impacts+=2}
  }
  if(a.pilot==='bo'&&!a.lung&&w.includes(3)){
    b.lung=true
    w[w.indexOf(3)]=0
    b.air+=2
    log.push('A lung opens')
  }
  if(a.roll)b.rolls--
  if(a.echo){b.echo=false;b.chimes--;b.clock--}
  if(a.deeps&&!a.echo&&b.clock%3===0){flood(w,(i+3)%6,1,false);log.push('A seam opens aft')}
  const full=w.filter(n=>n===3).length
  b.air-=full
  if(impacts)log.push(impacts+' water in')
  if(full)log.push('Flooding costs '+full+' air')
  const failure=b.air<=0?'Out of air':total(w)>=a.cap?'Foundering':''
  const arrived=b.dist>=z.distance
  const note=[b.air+' air',total(w)+' water',b.dist+'/'+z.distance+' run',b.haul+'/'+z.need+' haul',b.life?'foe '+b.life:'clear',...log,failure||arrived&&'Dock'].filter(Boolean).join(' · ')
  return {b,note,failure,arrived}
}
export function deck(a){
  const z=sites[a.site],w=trimmed(a),[i,n]=incoming(a)
  return [z.name+' · Bell '+(a.clock+1),a.clock?'':z.text,
    'Air '+a.air+' · Water '+total(w)+'/'+a.cap+' · Run '+a.dist+'/'+z.distance+'\nHaul '+a.haul+'/'+z.need+' · '+z.target,
    a.life?z.beast+' · '+a.life+' life · '+n+' water → '+rooms[i]+'. '+(z.rule||''):'Clear water. Safe to work while you have air.',
    rooms.map((name,j)=>name+' '+w[j]+(a.orders.includes(j)?' ✓':'')).join(' · '),
    a.tab==='manual'?'Set orders and ring. Water 1 or 2 boosts most orders. At 3 a room floods, stops working and costs another air each bell. Water spills clockwise. Lose the load at zero air or '+a.cap+' water.\n\nBefore work, trim one room. Flood a dry one by 1, or move 1 water to the next room. Work happens before attacks. Drive out to dock and bank or press on. A full haul must leave the launch at a dock to count.':'',
    a.tab==='trim'?'Pick a room. The list shows water after your current trim. Changing the trim clears your orders.':'',
    a.orders.length?'Next bell · '+turnBell(a).note:'Choose up to '+(a.third?'three':'two')+' orders, then ring.'
  ].filter(Boolean).join('\n\n')
}
export function helm(c,add,a,ring){
  const group='Pressure launch'
  const action=(key,label,hint,fn,disabled='',section=group,hours=0)=>add('b'+key,label,{group:section,hours,hint,disabled},fn)
  if(a.tab==='trim'){
    rooms.forEach((r,i)=>{
      const n=(i+1)%6
      action('valve'+i,a.water[i]?r+' → '+rooms[n]:'Admit water · '+r,'Move 1 water before orders.',()=>{
        a.trim=i;a.orders=[];a.tab='';c.log('A little water in the sight glass.')
      },a.water[i]&&a.water[n]===3?'Next room full':'')
    })
    action('undo','Cancel trim','Restore original water and clear orders.',()=>{
      a.tab='';a.trim=-1;a.orders=[];c.log('You close the valve.')
    })
    return
  }
  const w=trimmed(a)
  rooms.forEach((name,i)=>{
    const picked=a.orders.includes(i)
    action('order'+i,(picked?'Cancel · ':'')+verbs[i]+' · '+name,effects(a,i,w),()=>{
      if(picked)a.orders.splice(a.orders.indexOf(i),1)
      else a.orders.push(i)
      c.log(a.orders.length?'Standing orders · '+a.orders.map(j=>verbs[j]).join(', '):'All hands standing by.')
    },picked?'':allowed(a,i,w)||(a.orders.length>=(a.third?3:2)?'All orders set':''))
  })
  action('ring','Ring the bell',turnBell(a).note,ring,'',group,1)
  action('trim','Trim a tank','Flood a dry room by 1 or move 1 clockwise. Free once per bell.',()=>{a.tab='trim';c.log('The wheel spins down to a stop.')},'','Ballast')
  if(a.rolls>0)action('roll',a.roll?'Level out':'Roll the launch · '+a.rolls,'Merlin engine. Shift incoming water two rooms clockwise.',()=>{
    a.roll=!a.roll;c.log(a.roll?'Nell pushes the little lever marked DOWN.':'The ladder goes back under your feet.')
  },'','Ballast')
  if(a.chimes>0)action('echo',a.echo?'Let the clock go':'Ring backwards · '+a.chimes,'Use the previous attack instead. Hold the attack clock for one bell.',()=>{
    a.echo=!a.echo;c.log(a.echo?'Cold bronze against your temple. The last note runs backwards.':'The pressure gauge ticks on.')
  },'','Ballast')
  action('manual',a.tab==='manual'?'Close the manual':'Read the launch manual','Water, flooding and docking.',()=>{
    a.tab=a.tab==='manual'?'':'manual';c.log('The corners are soft from use.')
  },'','Ballast')
}

