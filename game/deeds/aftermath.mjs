import {first,staff} from './people.mjs'
import {sites,letter,reputation,relate} from './base.mjs'

// Siege owns the single incident. Only the estate book changes the houses.
export function aftermath(c,a,old) {
  if(c.f.loss) return
  const r=c.state.flags.siege?.result
  if(!r) return
  const f=c.f,h=f.houses[r.home]
  if(!h) return
  f.loss={at:r.home,gone:r.dead.slice()}
  for(const [k,n] of Object.entries(r.spent)) h[k]=Math.max(0,h[k]-n)
  h.plan.forEach((room,i)=>{
    if(!room) return
    const damage=r.damage[i]
    if(damage>=3) {room.grade=1;room.wear=4}
    else room.wear=Math.min(4,room.wear+damage)
    const l=room.lease
    if(!l) return
    const p=r.folk.find(p=>p.id===l.who)
    if(!p) return
    if(p.dead) {
      room.lease=null
      h.notices=h.notices.filter(id=>id!==l.who)
      h.strife+=2
    } else {
      if(p.hp<=1) l.hurt=2
      if(p.out) relate(c,p.id,1)
    }
  })
  h.staff=h.staff.filter(i=>!r.dead.includes(12+i))
  if(r.dead.length) {
    for(const id of r.dead) if(id>=0) letter(f,(id<12?first(id):staff[id-12][0])+' · died at '+sites[h.at][0]+'.')
  } else if(r.saved) reputation(f,1)
}
export const gone=(c,k)=>!!c.f.loss?.gone.includes(k)
