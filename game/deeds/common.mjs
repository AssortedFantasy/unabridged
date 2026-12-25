// Tenant ownership survives a change of residents. The box belongs to this
// address, not the player's estate. The first odd penny goes to the manager.
import {tile,relate,mark} from './base.mjs'
import {first} from './people.mjs'

export const allocation=(h,n)=>h.tenure==='trust'?Math.floor((n+Number(!!h.odd))/2):0
export function setAside(h,n){
  const share=allocation(h,n)
  if(h.tenure==='trust'){
    h.odd=!!((n+Number(!!h.odd))%2)
    h.box=(h.box||0)+share
  }
  return share
}
const plans={
  mend:['Keep a repair fund','Two coin mend one point of wear. Occupied rooms come first.'],
  wage:['Support low earners','Pay one coin each to households with less than three in savings, poorest first.'],
  street:['Feed the street','Spend up to four coin each week on meals for neighbours. Counts towards county relief.']
}
const budget=h=>h.budget||'mend'
export function commonText(h){
  const [name,hint]=plans[budget(h)]
  return 'The housing trust owns this address. You split receipts equally, including arrears and deliveries. The next odd coin goes to '+(h.odd?'the tenants':'you')+'.'+
    '\nTenants’ box · '+(h.box||0)+' coin. '+name+'. '+hint+
    '\nAfter upkeep the householders mend occupied rooms at three or four wear before funding anything else. Unspent coin stays here.'
}
export function decide(c,add,h){
  for(const [key,[name,hint]] of Object.entries(plans))if(key!==budget(h))
    add('fund'+key,name,{group:'Tenants’ box',hint},()=>{
      h.budget=key
      c.log('The keys go round the table. One stays with you. The smallest, for the money box, goes back on a string round the treasurer’s neck. '+hint)
    })
}
export function distribute(c,h,entries){
  const rooms=h.plan.filter(r=>r?.lease)
  const worst=h.plan.filter(r=>r?.wear).sort((a,b)=>Number(!!b.lease)-Number(!!a.lease)||b.wear-a.wear)
  const urgent=worst.filter(r=>r.lease&&r.wear>=3)
  const before=h.box
  for(const r of budget(h)==='mend'?worst:urgent){
    if(h.box<2)break
    h.box-=2
    r.wear--
    entries.push('tenants mended '+tile(h.plan.indexOf(r)))
    if(r.lease&&r.wear===3){
      relate(c,r.lease.who,1)
      c.log(first(r.lease.who)+' walks across the new boards twice. The second time is to carry the bed back in.')
    }
  }
  if(!urgent.some(r=>r.wear>=3)){
    if(budget(h)==='wage'){
      for(const r of rooms.sort((a,b)=>a.lease.purse-b.lease.purse)){
        if(!h.box||r.lease.purse>=3)break
        r.lease.purse++;h.box--
        entries.push(first(r.lease.who)+' received 1')
      }
    }else if(budget(h)==='street'&&h.box){
      const n=Math.min(4,h.box)
      h.box-=n;c.f.relief+=n
      entries.push('tenants fed '+n+' neighbours')
    }
  }
  if(h.box<before&&mark(c,'box','Saw the first payment from a tenants’ fund'))
    c.log('When you call for the accounts the treasurer brings two books. Inside the second cover is a list of everyone allowed to open the box. Your name is absent.')
  entries.push('tenants’ box '+h.box)
}
