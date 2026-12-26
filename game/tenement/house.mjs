// Seats are addresses (front, yard) from bottom to top. All other indexes
// identify people, so a favour, friendship or held errand moves with them.
import {dinnerNeed} from './ferry.mjs'
import {guestNeed,gifts} from './guests.mjs'
import {works} from '../wright/local.mjs'
export const home='tenementYard'
export const people=[
  ['Eska','letter writer','company','trade','quiet'],
  ['Dar','night smith','lift','quiet','company'],
  ['Una','dumpling seller','meals','lift','water'],
  ['Tess','washer','quiet','sun','water'],
  ['Rook','dancing master','trade','meals','company'],
  ['Len','pigeon racer','water','lift','sun']
]
export const ids=[0,1,2,3,4,5]
export const name=i=>people[i][0], gift=i=>people[i][2]
export const floor=s=>Math.floor(s/2)
export const landing=s=>['Shop','Bridge','Loft'][floor(s)]
export const room=s=>landing(s)+(s%2?' yard':' front')
export const base=s=>[s%2?'quiet':'trade',['lift','company','sun'][floor(s)]]
export const addr=(f,i)=>f.order.indexOf(i)
export const mate=(f,i)=>f.order[addr(f,i)^1]
export const pair=(a,b)=>a<b?''+a+b:''+b+a
export const links=(f,i)=>ids.filter(j=>j!==i&&f.friends[pair(i,j)])
export const nextDoor=(f,i,j)=>mate(f,i)===j||Math.abs(addr(f,i)-addr(f,j))===2
export const reach=(f,i)=>ids.filter(j=>i!==j&&f.rest[j]&&(nextDoor(f,i,j)||f.friends[pair(i,j)]))
export const addTin=(f,n)=>{f.tin=Math.min(30,f.tin+n)}
export const cap=(n)=>Math.min(3,Math.max(0,n))
export const initial=()=>({
  signed:false,week:0,page:'table',who:0,order:[2,5,1,4,0,3],tin:2,rest:ids.map(()=>2),
  fittings:ids.map(()=>''),notes:[],friends:{},help:[],guest:'',history:[],undo:[],
  events:[],extra:null,good:ids.map(()=>0),feasts:0
})
// Extra room demands are fixed when the table clears. Movement cannot pass
// a sick child or a business rush to somebody else's family.
const weather=[
  ['The council fills the fountains with live carp. The pipes keep choking on scales.','water',[0,1,4,5]],
  ['The cheap seats come out of the opera house. Two hundred people need somewhere to dance.','trade',[1,2,3,5]],
  ['A cold year in the vineyards. The new arrivals need a square meal before anything else.','meals',[0,1,3,5]],
  ['It is the first week of auditions. The rejected drummers return to the streets to practise.','quiet',[2,3,4,5]],
  ['The porters are teaching the little ones to swim. Each child must be watched by two pairs of eyes.','company',[2,3,5]],
  ['A royal engineer has lifted four steps out of every flight to see how they work.','lift',[0,1,3,4]],
  ['The high windows have fogged over. A black rind forms on the last of the bread.','sun',[0,1,2,4]]
]
export const forecast=f=>f.extra===null?'An ordinary supper.':weather[f.extra][0]+' Extra '+weather[f.extra][1]+' for '+weather[f.extra][2].map(name).join(', ')+'.'
export const wants=(f,i)=>[...new Set([...people[i].slice(3),guestNeed(f,i),...dinnerNeed(f,i),f.extra!==null&&weather[f.extra][2].includes(i)?weather[f.extra][1]:null].filter(Boolean))]
export const shape=(c,i)=>{
  const f=c.f,s=addr(f,i),needs=wants(f,i),supply={}
  const put=(k,why)=>{if(k&&!supply[k])supply[k]=why}
  for(const k of base(s))put(k,'flat')
  for(const k of f.fittings[s].split('/'))put(k,'fitting')
  for(const [kind,k] of [['water','water'],['lift','lift'],['garden','meals'],['shelter','quiet']]){
    if(works(c,kind,home)>floor(s))put(k,'Open Bench')
  }
  // Personal outcomes can transform the local economy.
  for(const j of [i,...reach(f,i)]){
    if(j!==i)put(gift(j),name(j))
    if(f.boon[j])put(f.boon[j],name(j))
    for(const k of gifts(f,j))put(k,name(j))
  }
  for(const x of f.help)if(x.i===i)put(x.k,'you')
  put(f.guest,'supper')
  for(const k of f.commons)put(k,'house custom')
  const miss=needs.filter(k=>!supply[k]),gain=miss.length===0?1:miss.length===1?0:-1
  const rest=cap(f.rest[i]+gain)
  return {s,needs,supply,miss,gain,rest}
}
export const score=c=>ids.map(i=>shape(c,i))
const shared=(f,i)=>[...new Set([gift(i),f.boon[i],...gifts(f,i)].filter(Boolean))]
export const line=(c,i)=>{
  const {s,miss,rest}=shape(c,i),r=c.f.rest[i]
  return room(s)+' · '+name(i)+' '+(r?'('+shared(c.f,i).join(', ')+')':'(shut)')+' · '+(miss.length?'lacks '+miss.join(', '):c.f.tin<30?'+1 tin':'full')+' · strength '+r+(rest!==r?' → '+rest:'')
}
export const detail=(c,i)=>{
  const {s,needs,supply}=shape(c,i)
  return name(i)+' · '+people[i][1]+' · '+room(s)+' · strength '+c.f.rest[i]+'/3. '+(c.f.rest[i]?'Gives '+shared(c.f,i).join(' and ')+'.':'Door shut. Help to reopen it.')+'\n'+
    needs.map(k=>k+' — '+(supply[k]||'missing')).join(' · ')+'.\n'+
    'Flat has '+base(s).concat(c.f.fittings[s]||[]).join(', ')+'. Across the landing with '+name(mate(c.f,i))+'. Friends anywhere — '+(links(c.f,i).map(name).join(', ')||'none yet')+'.'
}
export const summary=c=>{
  const f=c.f,ready=score(c).filter(x=>!x.miss.length).length
  return 'Supper '+(f.week+1)+' · tin '+f.tin+'/30 (+'+Math.min(ready,30-f.tin)+') · favours left '+(Math.max(0,favours(c)-f.help.length))+(f.guest?' · all have '+f.guest:'')+'. '+forecast(f)
}
export const board=c=>summary(c)+'\n'+c.f.order.map(i=>line(c,i)).join('\n')
export const favours=c=>2+Number(c.job==='house'||c.rank('heart')>=5||c.f.extraHand)
export function settle(c,after){
  const f=c.f,results=score(c),full=ids.filter(i=>!results[i].miss.length)
  const ready=ids.filter(i=>results[i].rest&&results[i].miss.length<2)
  const turn=[]
  if(full.length===6){
    f.feasts++
    if(c.mark('feast','Set a full table at Basket End')){c.give('tenementLadle');turn.push('Una puts the ladle into your hands. The others tap the rims of their bowls with their spoons.')}
  }
  for(const i of full)f.good[i]++
  for(const i of ids){
    if(f.rest[i]&&!results[i].rest)turn.push(name(i)+' takes extra work. Door shut.')
    if(!f.rest[i]&&results[i].rest)turn.push(name(i)+' has time for the others again.')
    f.rest[i]=results[i].rest
    const j=mate(f,i),k=pair(i,j)
    if(i<j&&ready.includes(i)&&ready.includes(j)&&!f.friends[k]&&!f.notes.includes(k)){
      f.notes.push(k);turn.push('Stay for the washing up with '+name(i)+' and '+name(j)+'.')
    }
  }
  const earned=Math.min(30-f.tin,full.length)
  addTin(f,earned)
  f.week++
  f.history.unshift('Supper '+f.week+' · '+(full.length?full.map(name).join(', '):'none')+' had enough · +'+earned+' tin. '+turn.join(' '))
  f.history.length=Math.min(4,f.history.length)
  c.log(f.history[0])
  after(c,results)
  f.help=[];f.guest='';f.undo=[];f.extra=null
  if(f.week>=2&&f.week%4!==0){
    if(!f.events.length)f.events=weather.map((_,i)=>i)
    f.extra=f.events.splice(c.rand(f.events.length),1)[0]
  }
  c.heal(3+full.length)
}
export function choose(c,add,k,label,page,hint='',change=()=>{},group='Basket End'){
  add(k,label,{hours:0,hint,group},()=>{change();c.f.page=page;c.log(label+'.')})
}
export const back=(c,add)=>choose(c,add,'table','Back to supper','table')
export function knock(c,add){
  const f=c.f
  for(const i of f.order){
    const {miss}=shape(c,i)
    choose(c,add,'visit'+i,name(i)+' · '+people[i][1],'visit',
      (miss.length?'Needs '+miss.join(' and ')+'. ':'Ready for supper. ')+
      (f.acts[i]===0?'Meet them.':f.acts[i]===4?'News waiting.':f.rest[i]?'Gives '+shared(f,i).join(' and ')+'.':'Take their second shift to reopen.'),
      ()=>{f.who=i},'Knock on a door')
  }
}
const task={
  quiet:'Keep the cart boys down the street',sun:'Turn the mirrors on the drying line',
  water:'Carry a bucket from the lower spring',company:'Sit in for an absent friend',
  meals:'Take a shift behind the stove',lift:'Put your shoulder to the barrow',trade:'Call up customers from the arcade'
}
export function tend(c,add,i){
  const f=c.f,{miss}=shape(c,i)
  if(!f.rest[i])add('open','Work their second shift',{group:'Lend a hand',hours:3,hint:'Reopen the door at strength 2. Restore help to neighbours.'},()=>{
    f.rest[i]=2;c.log('You sign the foreman’s slate with a cross. '+name(i)+' comes home in time to be of some use.');c.xp('heart',1)
  })
  for(const k of miss)add('help'+k,task[k],{group:'Lend a hand',hint:k+' for '+name(i)+' until supper.',disabled:f.help.length>=favours(c)?'All favours in use. Release one or serve supper.':''},()=>{
    f.help.push({i,k})
    c.log(name(i)+' can count on '+k+' tonight.')
  })
  for(const h of f.help.filter(h=>h.i===i))add('free'+h.k,'Release favour · '+h.k,{group:'Lend a hand',hours:0},()=>{
    f.help.splice(f.help.indexOf(h),1);c.log('You take the peg down.')
  })
  choose(c,add,'shift','Trade flats with another household','move','Preview the new arrangement. Undo until supper.',()=>{},'Their flat')
  choose(c,add,'fit','Improve '+room(addr(f,i)),'fit','One fitting per address. It stays when the family moves.',()=>{},'Their flat')
}
const changed=(f,i,j)=>{
  const a=addr(f,i),b=addr(f,j)
  f.order[a]=j;f.order[b]=i
}
export function move(c,add){
  const f=c.f,i=f.who
  for(const j of f.order.filter(j=>j!==i)){
    const trial={...f,order:f.order.slice()}
    changed(trial,i,j)
    // Projected view keeps the real context's methods and cross-module reads.
    const p=Object.create(c,{f:{value:trial}})
    const n=score(p).filter(r=>!r.miss.length).length
    add('swap'+j,'Swap with '+name(j)+' · '+room(addr(f,j)),{hours:0,group:'Moving day',hint:'Would fill '+n+' of 6 places. '+line(p,i)+'. '+line(p,j)+'.',disabled:f.undo.length===8?'Undo a swap or serve supper.':''},()=>{
      changed(f,i,j);f.undo.push([i,j]);f.page='table'
      c.log('The house goes round in its socks. '+name(i)+' takes '+room(addr(f,i))+', '+name(j)+' takes '+room(addr(f,j))+'.')
    })
  }
  back(c,add)
}
export function undo(c,add){
  const f=c.f
  if(f.undo.length){
    const [i,j]=f.undo.at(-1)
    add('undo','Undo swap · '+name(i)+' and '+name(j),{hours:0,group:'Basket End',hint:'Roll back the last move. Fittings stay at their addresses.'},()=>{
      changed(f,i,j);f.undo.pop();c.log('You put the trunks back.')
    })
  }
}
const build={
  quiet:'Double shutters',sun:'A wide tin reflector',water:'A spring pipe',lift:'A hoist',
  meals:'A bread oven',company:'A covered stoop',trade:'A call bell to the street'
}
export function improve(c,add){
  const f=c.f,s=addr(f,f.who),cost=c.rank('craft')>=4||c.job==='join'?4:6
  const install=(k,label,n,more='')=>{
    if(f.fittings[s]===k)return
    add('set'+k.replace('/',''),label+' · '+k,{hours:2,hint:n+' tin. '+more+(f.fittings[s]?'Replaces '+f.fittings[s]+'.':''),group:'Fittings',disabled:f.tin<n?'Need '+n+' tin.':''},()=>{
      f.tin-=n;f.fittings[s]=k;c.xp('craft',1);f.page='visit'
      c.log(room(s)+' has '+k+' now. You sweep the shavings into the stove.')
    })
  }
  for(const [k,label] of Object.entries(build))if(!base(s).includes(k))install(k,label,cost)
  if(c.tagged('furnishing').length)install('quiet/company','Copy the '+c.item(c.tagged('furnishing')[0]).name,2,'Keep the original. ')
  choose(c,add,'return','Back to '+name(f.who),'visit')
  back(c,add)
}
export function pantry(c,add){
  const f=c.f
  if(!f.guest)for(const [k,t,cost] of [
    ['meals','Cook a thick bread pudding',{bread:1}],['water','Pass the collecting buckets',{rope:1}],
    ['quiet','Hang blankets on the rail',{cloth:1}],['sun','Light the drying room',{oil:1}],
    ['lift','Pay the chair gang',{coin:2}],['trade','Print a street bill',{ink:1}],['company','Invite the old porters to tea',{herb:1}]
  ])add('share'+k,t,{cost,group:'One treat each supper',hint:'Everyone has '+k+' until supper.'},()=>{
    f.guest=k;c.log('You can count on '+k+' at all six doors tonight.')
  })
  if(f.tin<30)add('chore','Scour the city baths',{hours:3,group:'House money',hint:'Add 3 tin to the house fund, up to 30.'},()=>{
    addTin(f,3);c.log('Halfway through you find a great white carp floating in the milky water. Its mouth goes round in indignation as you lift it into the cold plunge.')
  })
  if(f.tin>=3)add('bake','Bake for the morning market',{hours:2,group:'House money',hint:'3 tin for 2 bread and 2 coin.'},()=>{
    f.tin-=3;c.give('bread',2);c.give('coin',2);c.log('You sell the good ones and take two sticks with long black blisters for your breakfast.')
  })
  back(c,add)
}
