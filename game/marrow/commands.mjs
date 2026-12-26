import {rooms,directions,along,unit,clear,dist,face,reaches,walking,strength,seeing,singing} from './ward.mjs'
import {friends} from './wards.mjs'

// Choices are also used by focused route checks. No action can rearrange
// saved occupants, or put two units, even for an instant, on the same tile.
export function offers(b,kit){
  const a=[]
  for(const p of rooms)if(clear(b,p)&&walking(kit,b.you,p)){
    a.push({id:'to'+p,kind:'walk',p,label:'Step to '+p+(b.chimes.includes(p)?' · ring':'')})
  }
  for(const o of b.foes){
    const add=(id,kind,label,rest={})=>a.push({id,kind,label,i:o.id,...rest})
    if(seeing(kit,b,o)){
      directions.forEach((n,d)=>{
        const p=along(o.p,d)
        if(clear(b,p))add('push'+d,'push','Push '+o.name+' '+n+' to '+p+(p===b.gate?' · free':''),{p})
      })
      add('trade','trade','Exchange with '+o.name+(b.you===b.gate?' · free':''))
    }
    if(singing(kit,b,o)){
      for(const d of [1,-1])add(d===1?'right':'left','turn','Turn '+o.name+' to face '+directions[(o.d+d+4)%4],{d})
    }
    if(dist(b.you,o.p)===1)add('cut','snip','Cut '+o.name+' · '+strength(kit)+(strength(kit)>=o.hp?' breaks the cast':''))
    if(b.help&&kit.helper==='hook')add('ally','echo','Guide '+o.name+' straight into the gate')
  }
  a.push({id:'ward',kind:'shield',label:'Shield yourself · block 2 this volley'})
  if(kit.sew&&!b.used.includes('stitch'))a.push({id:'mend',kind:'stitch',label:'Mend the ward · add 1 life'})
  if(b.help&&kit.helper!=='hook')a.push({id:'ally',kind:'echo',label:friends[kit.helper][0]+' · once',note:friends[kit.helper][1]})
  if(b.bite)a.push({id:'sun',kind:'sun',label:'Spend the stolen instant',note:'Once per battle. Get an extra command before the volley.'})
  a.push({id:'fire',kind:'rest',label:'Let the volley fly now'})
  return a
}
export const loadout=k=>'Cast '+(2+Math.floor(k.armor/2))+' life · walk '+(k.spring>=4?'up to 2':k.spring>=2?'including diagonals':'one straight')+' · push or trade within '+reaches(k,'sight')+' · turn within '+reaches(k,'song')+' · cut '+strength(k)
export const order=s=>[
  'Keep homes and cast alive for '+s.turns+' rounds',
  s.chimes&&'ring '+s.chimes,s.keep&&'free '+s.keep,s.free&&'free '+s.free,
  s.empty&&'clear all shooters',s.kind&&'none may break'
].filter(Boolean).join(' · ')
