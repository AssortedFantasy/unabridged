// Shared language of the four fiefs. Indices line up across lands, gifts and stores.
// Royal IDs are numeric and never reused, including after an ancestor dies.
export const lands=['Greengold','The Spurs','Merrowick','Vesper']
export const places=['crownGold','crownSpurs','crownPort','crownVesper']
export const goods=['grain','knights','silver','stars']
export const gifts=['Sheaf','Sword','Ship','Star']
export const titles=['the Sower','the Lion','the Voyager','the Seer']
export const powers=[
  'Feed the horse lines. Riding to war costs no grain.',
  'Call the lion guard. +2 defence throughout the kingdom.',
  'Open the countinghouses. One extra order each council.',
  'Open the secret stair. Moving kin between fiefs costs no orders.'
]
export const seat='crownHall'
export const idName=(f,id)=>f.kin.find(p=>p.id===id)?.name||'the Commons'
export const person=(f,id)=>f.kin.find(p=>p.id===id)
export const living=f=>f.kin.filter(p=>p.age<70)
export const adult=p=>p.age>=18&&p.age<70
export const elder=f=>living(f).filter(adult).sort((a,b)=>b.age-a.age||a.id-b.id)[0]
export const ruler=f=>person(f,f.king)
export const partner=f=>{
  if(!f.bearer||f.ghost)return null
  const p=ruler(f),q=person(f,f.bearer)
  return p&&q&&adult(p)&&adult(q)&&p.land===q.land&&free(f,q.land)?q:null
}
export const reign=(f,i)=>(person(f,f.ghost)||ruler(f))?.gift===i||partner(f)?.gift===i
export const kinAt=(f,i)=>living(f).filter(p=>p.land===i)
export const dead=f=>f.kin.filter(p=>p.age>=70)
export const num=(n,word)=>n+' '+word
export const comma=a=>a.length?a.join(', '):'none'
export const describe=a=>comma(a.flatMap((n,i)=>n?[num(n,goods[i])]:[]))
export const treasury=f=>f.stock.map((n,i)=>num(n,goods[i])).join(' · ')
export const addGoods=(f,a)=>a.forEach((n,i)=>{f.stock[i]=Math.min(40,f.stock[i]+n)})
export const short=(f,a)=>a.some((n,i)=>n>f.stock[i])?'Need '+describe(a):''
export function pay(f,a){a.forEach((n,i)=>{f.stock[i]-=n})}
export const orders=(f,n=1)=>f.orders<n?'Need '+n+(n===1?' order':' orders')+' · divide the years for more':''
export function spend(f,a=[],n=1){pay(f,a);f.orders-=n}
export const status=(f,i)=>f.fiefs[i].taken?'held by the Hunt':f.fiefs[i].rebel?'for '+idName(f,f.fiefs[i].rebel):'free'
export const free=(f,i)=>!f.fiefs[i].taken&&!f.fiefs[i].rebel
export const summary=f=>f.orders+' '+(f.orders===1?'order':'orders')+' left · '+treasury(f)
export const quiet=(f,msg)=>{f.page='';f.selected=0;f.plan=[];f.war.gate=-1;return msg}
export const sub=(add,id,label,hint,act,group='High table',disabled='')=>add(id,label,{hours:0,group,hint,disabled},act)
export function tab(c,add,id,label,hint='',page=id,group){
  sub(add,id,label,hint,()=>{c.f.page=page;c.log(label+'.')},group)
}
export function back(c,add,id='back',label='Return to the high table'){
  sub(add,id,label,'',()=>c.log(quiet(c.f,'The pages clear the table.')), 'Council')
}
export function grant(c,id,mark,item){
  if(c.mark(id,mark)&&item)c.give(item)
}
export const scars=[
  'The corn stands stiff with rime. A girl sawing off an ear finds the saw teeth blunted.',
  'Two hundred lances have taken root in the breach. At dusk someone tries to pull one through from below.',
  'A hundred seals in little coats of mail sun themselves on the wreck of the mint.',
  'The windows look into an early winter. Along the lane the pink and gold angels lie folded like dead flies.'
]
export const peace=[
  'Children run behind the last reaper, trying to be taken up into the sky with the corn.',
  'There is always a spare horse at the bottom of the stair. Today it is a bay with an eye like a walnut.',
  'On the lowest quay a captain holds down a map with his bare feet. His entire fleet is putting out on it.',
  'From the stars set in the orchard wall come snatches of music and the chattering of teeth.'
]
