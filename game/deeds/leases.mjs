import {current,sites,site,arr,headcount,leaseAt,residents,vacant,active,staffed,count,tile,
  owned,relate,clamp,loc,credit,need,mark,reputation,nav,link,pages,free,households,letter} from './base.mjs'
import {comfort,effects} from './design.mjs'
import {people,first,staff} from './people.mjs'
import {gone} from './aftermath.mjs'
import {setAside,allocation} from './common.mjs'

export const contract=(who,rate,work=false)=>({who,rate,work,weeks:0,arrears:0,purse:1,hurt:0,anger:0,
  last:'',talked:-1,free:0,trial:false,shares:0,hearing:false,protected:0})
export const employed=(c,k)=>households(c).find(h=>h.staff.includes(k))
export const housed=(c,p)=>households(c).find(h=>leaseAt(h,p)>=0)
export const protectedTitle=h=>h.tenure==='trust'||h.projects.includes('ceiling')
export const breakCost=l=>Math.min(9,3+l.weeks)
export const destitute=(f,i)=>f.evicted.includes(i)
export const wage=(f,h,i)=>Math.max(1,people[i][2]+Number(count(h,'stove')>0)+
  Number(count(h,people[i][3])>0)+Number(f.cases[i]===1)+Number(h.projects.includes('road'))-
  Number(i===10&&f.cases[i]===2)*3)
const rateFor=(h,l)=>Math.min(l.rate,protectedTitle(h)?3:9)
export const dueRent=(f,h,l)=>Math.max(0,rateFor(h,l)-l.free)
export const roomOf=(c,h,p)=>tile(leaseAt(h,p))
const rows=(c,h)=>people.map((_,i)=>i).filter(i=>!gone(c,i)&&!housed(c,i)).sort((i,j)=>
  Number(destitute(c.f,j))-Number(destitute(c.f,i)) ||
  Number(j===sites[h.at][5])-Number(i===sites[h.at][5]) || i-j)
export function startLease(c,h,index,p,rate,work=false) {
  const f=c.f
  h.plan[index].lease=contract(p,rate,work)
  if(work && f.law==='guild') h.plan[index].lease.purse+=5
  const returning=destitute(f,p)
  f.evicted=f.evicted.filter(i=>i!==p)
  f.count++
  if(returning) {
    relate(c,p,2)
    mark(c,'return','Found a new home for a displaced household')
  }
  if(f.count===1) mark(c,'let','Gave a household the front door key')
  if(headcount(h)>=3) mark(c,'row','Kept three households under one roof')
  c.log(first(p)+' takes the key. Someone puts a nail through the doorframe for a coat. The room is occupied.')
}
export function release(c,h,index,bad) {
  const f=c.f,l=h.plan[index].lease,p=l.who
  if(bad) {
    relate(c,p,-3)
    f.evicted.push(p); reputation(f,-2); h.strife+=2
    mark(c,'displaced','Put a household out into the street')
    c.log('The barrow goes away with the bed on top. At dusk '+first(p)+' comes back for the bedding. Nobody has kept it dry.')
  } else {
    f.former[p]=h.at
    c.log(first(p)+' leaves the key on the hook. The patched walls tell you exactly where each picture hung.')
  }
  h.plan[index].lease=null
  h.notices=h.notices.filter(i=>i!==p)
}
export function living(c,h,l) {
  const f=c.f,p=l.who,i=leaseAt(h,p),r=h.plan[i]
  const quality=comfort(c,h,i).n
  const ask=dueRent(f,h,l)
  const limit=2+quality+Number(f.opinion[p]>=3)
  const wanted=people[p][3]
  const meets=!!count(h,wanted)
  return {quality,limit,ask,meets,desired:wanted,wage:Math.max(0,wage(f,h,p)-l.hurt),
    reason:!active(r)?'closed':ask>limit?'costly':quality<2?'bare':meets?'suitable':'ordinary'}
}
const terms=[['care','Work for a room',1,true],['low','Concession',2,false],['plain','Ordinary',4,false],['high','Premium',7,false]]
function welcome(c,h,p) {
  const f=c.f,[name,job,base,want,skill,text]=people[p]
  return name+' · '+job+' · goodwill '+f.opinion[p]+'\n'+text+'\nWage '+wage(f,h,p)+' (base '+base+'). Wants a '+({sick:'infirmary',common:'parlour',plot:'garden',bench:'workshop',stove:'kitchen',class:'schoolroom'}[want]||want)+'.'+
    (destitute(f,p)?' Needs emergency lodging.':'')+' Working lease: '+duties[skill]+'.'
}
const duties={
 repair:'a maintenance credit',fish:'a meal',sew:'a saleable good',cloth:'a saleable good',horse:'two coin in stable fees',
 teach:'an extra lesson',grain:'two meals',iron:'a maintenance credit',herb:'medicine',care:'medicine',trade:'two coin in stall fees',glass:'a saleable good'
}
export function tenantScene(c) {
  const f=c.f,h=current(c),p=f.who
  if(f.menu==='roster') return residents(h).length?residents(h).map(i=>{
    const l=h.plan[leaseAt(h,i)].lease
    return roomOf(c,h,i)+' · '+first(i)+' · '+rateFor(h,l)+' rent · '+l.arrears+' due · goodwill '+f.opinion[i]+(l.work?' · working lease':'')
  }).join('\n'):'No residents. Let an empty bedroom or keep it for your own use.'
  if(f.menu==='applicants') return 'Applicants for '+tile(f.room)+' · comfort '+comfort(c,h,f.room).n+'. A working tenant pays one coin and contributes labour. Each household can take only one lease at a time.'
  if(f.menu==='contract') return welcome(c,h,p)
  const l=h.plan[f.room].lease
  if(f.menu==='petition') return people[p][6]+'\n'+people[p][7]
  const v=living(c,h,l)
  return welcome(c,h,p)+'\n'+tile(f.room)+' · '+l.weeks+' weeks · '+v.reason+' · comfort '+v.quality+' · asks up to '+v.limit+
    ' · due '+v.ask+' · income '+v.wage+' · purse '+l.purse+' · arrears '+l.arrears+' · anger '+l.anger+'/4'+
    (l.protected?' · '+l.protected+' more weeks protected':'')+(l.hurt?' · lost wages '+l.hurt:'')+
    (l.shares?h.tenure==='trust'?' · shareholder':' · asked for a share':'')+
    (l.move?'\nMoved from '+tile(l.move.room)+' this week. On rent day they compare the new room with comfort '+l.move.quality+'.':'')+
    (l.last?'\n'+l.last:'')+(f.cases[p]?'\n'+people[p][f.cases[p]===1?9:11]:'')
}
function petition(c,add) {
  const f=c.f,h=current(c),p=f.who,data=people[p]
  const cost=Math.max(3,8-Math.floor(c.rank('heart')/2))
  for(const opt of [1,2]) {
    const fee=opt===1?cost:0
    add('case'+opt,data[opt===1?8:10],{group:'Decide once',hours:opt===1?3:8,
      hint:opt===1?fee+' coin from the estate. Raise the household’s weekly wage by one.':'Free. They contribute their trade under any lease.'+(p===10?' Marn loses three coin of salary.':''),
      disabled:need(f,fee)},()=>{
      credit(f,-fee); f.cases[p]=opt
      relate(c,p,opt===1?2:1); reputation(f,1)
      c.xp(opt===1?'heart':'craft',2); c.log(data[opt===1?9:11])
      if(p===5&&opt===2)c.log('Under Use the building, spend Osa’s lessons on classes or help the children win a vote at the ward table.')
      mark(c,'aid'+p,data[6]+' settled at '+sites[h.at][0])
      if(f.cases.filter(Boolean).length===4 && mark(c,'trusted','Answered four calls in the night')) {
        c.give('deedsBook'); c.log('Four households club together for a bound pocket ledger. Your initials are picked out in silver.')
      }
      if(f.cases.every(Boolean)) mark(c,'all','Made time for every household on the roll')
      nav(f,'tenant')
    })
  }
}
function changeRent(c,add,h,l) {
  const f=c.f,p=l.who,rate=rateFor(h,l)
  for(const n of [-1,1]) {
    if(rate+n<0 || rate+n>(protectedTitle(h)?3:9)) continue
    add(n<0?'cut':'raise',n<0?'Reduce rent to '+(rate-1):'Raise rent to '+(rate+1),{group:'Lease',
      disabled:n>0&&(l.protected||l.work)?'Protected or working lease':l.trial?'Already changed this week':'',
      hint:n<0?'Gain goodwill. One rent change per week.':'Lose goodwill. One rent change per week.'},()=>{
      l.rate=rate+n; l.trial=true; relate(c,p,-n)
      if(n>0) l.anger=clamp(l.anger+1,0,4)
      c.log('A figure in the margin. Both of you initial the change.')
    })
  }
  add('holiday','Waive the next rent',{group:'Lease',disabled:l.free||!l.rate?'Nothing due':'',hint:'Cover this week. Clear one point of anger.'},()=>{
    l.free=l.rate; l.anger=Math.max(0,l.anger-1)
    c.log('You draw a line through next week’s box.')
  })
  if(l.arrears) {
    add('pardon','Cancel '+l.arrears+' in arrears',{group:'Lease',hint:'Gain 2 goodwill and lose two points of anger.'},()=>{
      l.arrears=0;l.anger=Math.max(0,l.anger-2);relate(c,p,2)
      c.log('For a moment '+first(p)+' simply stands there, staring at the book.')
    })
    if(l.purse) {
      const amount=Math.min(l.purse,l.arrears)
      add('demand','Demand '+amount+' immediately',{group:'Lease',hint:'Take from savings. Lose 2 goodwill.'+(h.tenure==='trust'?' Tenants’ box gets '+allocation(h,amount)+'.':'')},()=>{
        l.arrears-=amount;l.purse-=amount;credit(f,amount-setAside(h,amount));relate(c,p,-2)
        c.log('You hear small change shaken out of a jar behind the door.')
      })
    }
  }
  if(!l.work && l.rate>=2) add('exchange','Offer a working lease',{group:'Lease',disabled:l.trial?'Already changed this week':'',
    hint:'One coin rent from now on. They contribute '+duties[people[p][4]]+'.'},()=>{
    l.work=true; l.rate=1; l.trial=true; relate(c,p,1); c.log('A time for work is written on the back of the lease.')
  })
}
export function tenants(c,add) {
  const f=c.f,h=current(c),i=f.room,p=f.who
  if(f.menu==='roster') {
    for(const q of residents(h)) link(c,add,'talk'+q,first(q),'tenant',people[q][1],'Households',{who:q,room:leaseAt(h,q)})
    vacant(h).forEach(n=>link(c,add,'let'+n,'Let '+tile(n),'applicants','Comfort '+comfort(c,h,n).n+'.','Empty bedrooms',{room:n}))
    if(!vacant(h).length) link(c,add,'beds','Design another room','layout','Build or repair bedrooms.','Empty bedrooms')
    return
  }
  if(f.menu==='applicants') {
    const list=rows(c,h)
    if(!list.length) add('full','Everyone has a room',{disabled:'The register is empty.'},()=>{})
    pages(c,add,list,q=>link(c,add,'ask'+q,first(q),'contract',people[q][1]+'. Expected income '+wage(f,h,q)+'.','Candidates',{who:q}))
    return
  }
  if(f.menu==='contract') {
    const q=comfort(c,h,i).n
    const max=Math.max(2,Math.min(wage(f,h,p)+1,q+3+Number(c.rank('heart')>=4)+Number(c.trait('speech')>=2)))
    const offers=protectedTitle(h)?[terms[0],terms[1],['plain','Ceiling rate',3,false]]:terms
    for(const [key,name,rate,work] of offers) add(key,name+' · '+rate+' coin a week',{group:'Offer a lease',hours:2,
      hint:work?'One coin plus '+duties[people[p][4]]+'.':'They need 2 coin for upkeep unless you provide food.',
      disabled:rate>max?'Applicant offers up to '+max:f.opinion[p]<-2&&rate>2?'Only emergency terms accepted':''},()=>{
      startLease(c,h,i,p,rate,work);nav(f,'tenant')
    })
    return
  }
  if(f.menu==='petition') return petition(c,add)
  const l=h.plan[i].lease
  if(!f.cases[p]) link(c,add,'case',people[p][6],'petition','They need help with a personal matter.','At home')
  if(l.talked!==h.weeks) {
    add('tea','Stay for tea',{hours:2,group:'At home',hint:'Gain goodwill and ease anger. Once a week, shared with relief.'},()=>{
      l.talked=h.weeks; relate(c,p,1); l.anger=Math.max(0,l.anger-1)
      c.log(first(p)+' takes down a second cup. '+(l.hurt?'The trouble began as a cough. The worst of it has been missing work.':
        l.arrears?'You talk a long time about money without mentioning the rent.':f.opinion[p]>2?'You have been coming long enough to know which chair sticks to the floor.':'The clock is fast. They keep it that way so they can have an extra minute in bed.'))
    })
    add('bread','Bring bread and remedies',{cost:{bread:1,herb:1},group:'At home',hint:'Restore health, 2 goodwill and 2 savings.'},()=>{
      l.talked=h.weeks;l.hurt=0;l.purse+=2;relate(c,p,2);c.log('You put the shopping down in the kitchen and leave the change on the sill.')
    })
  }
  changeRent(c,add,h,l)
  if(vacant(h).length) link(c,add,'transfer','Move them to another bedroom','move','Keeps terms and outstanding rent.','Moving')
  const cost=breakCost(l)
  add('release','Negotiate a departure',{group:'Moving',disabled:need(f,cost),hint:'Pay '+cost+' from the estate for moving. Write off debts.'},()=>{
    credit(f,-cost);release(c,h,i,false);nav(f,'roster')
  })
  add('evict','Serve notice',{group:'Moving',disabled:protectedTitle(h)||l.protected?'Lease protected':l.weeks<1?'First week protected':l.hearing?'Hearing pending':'',
    hint:'Ask the ward for possession. You can withdraw before the hearing.'},()=>{
    l.hearing=true;h.notices.push(p);nav(f,'roster')
    c.log('A copy goes to the clerk. Settle the hearing at the ward table.')
  })
}
export function move(c,add) {
  const f=c.f,h=current(c)
  const l=h.plan[f.room].lease
  const original=l.move||{room:f.room,quality:comfort(c,h,f.room).n}
  for(const i of vacant(h)) add('place'+i,'Move to '+tile(i),{group:'Transfer',hours:3,
    hint:'Comfort '+comfort(c,h,i).n+'. Compared with '+tile(original.room)+' ('+original.quality+') on rent day. Better gains goodwill, worse loses it.'},()=>{
    l.move=i===original.room?null:original
    h.plan[i].lease=l
    h.plan[f.room].lease=null
    nav(f,'tenant',{room:i}); c.log('It takes three trips to shift the furniture. The new key works on the first try.')
  })
}
export function staffScene(c) {
  const h=current(c)
  return 'Wages come from the estate before rent. A worker needs back pay before they work again. Three posts, plus one for a parlour.\n'+
    (h.staff.map(i=>staff[i][0]+' · '+staff[i][1]+' · '+staff[i][2]+'/week · owed '+(h.backpay[i]||0)).join('\n')||'No help hired.')
}
export function hiring(c,add) {
  const f=c.f,h=current(c),cap=count(h,'common')?4:3
  staff.forEach(([name,role,rate,benefit,quote],i)=>{
    if(gone(c,i+12)) return
    if(h.staff.includes(i)) {
      if(h.backpay[i]) add('dues'+i,'Pay '+name+' '+h.backpay[i]+' in arrears',{group:'Household',disabled:need(f,h.backpay[i])},()=>{
        credit(f,-h.backpay[i]);h.backpay[i]=0;c.log(name+' puts the money into an envelope for home.')
      })
      add('end'+i,'Dismiss '+name,{group:'Household',hint:'Pay one week of notice and clear back pay.',disabled:need(f,rate+(h.backpay[i]||0))},()=>{
        credit(f,-rate-(h.backpay[i]||0));h.backpay[i]=0;h.staff.splice(h.staff.indexOf(i),1)
        c.log(name+' goes with a reference and the money due.')
      })
    } else {
      const other=employed(c,i)
      add('hire'+i,name+' · '+role+' · '+rate+'/week',{group:'Hire',hint:benefit,
        disabled:other?'Works at '+sites[other.at][0]:h.staff.length>=cap?'No posts open':''},()=>{
        h.staff.push(i);h.backpay[i]=0; c.log(name+' takes the post. '+quote)
        if(h.staff.length===4) mark(c,'staff','Found work for four people under one roof')
      })
    }
  })
}
