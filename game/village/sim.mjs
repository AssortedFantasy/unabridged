// Every elapsed day after enrolment is simulated, including journeys away.
// A year lasts four seasons. Weekly settlement uses today's job, roof and
// reserve, then neighbours can change jobs. Fates have no shared RNG cost.
import {season,weather} from '../weather/climate.mjs'
import {bornAtHome} from './home.mjs'
import {farewell} from './intimate.mjs'
import {open,age,alive,adults,person,closeness,join,edge,kin,houses,trades,traits,jobs,jobName,make,record,pick,roll,name,clamp,days,residents} from './common.mjs'
export const room=(f,h)=>h===6?(f.made.cottage?2+(f.made.loft?2:0):0):4+(f.made.homes?1:0)
// A booked cradle travels with the expectant parent. Cottage births
// have their own date, independent of the lane's autonomous matches.
export const bedsFor=p=>p.due?2:1
export const vacancy=(f,h)=>Math.max(0,room(f,h)-residents(f,h).reduce((n,p)=>n+bedsFor(p),0)-Number(h===6&&!!f.bairn))
export const dependants=(f,p)=>residents(f,p.h).filter(q=>age(f,q)<18&&q.parents.includes(p.id)&&
  !q.parents.some(k=>k!==p.id&&person(f,k)?.h===p.h))
const maxPop=f=>f.made.homes?27:23
const adult=(f,p)=>age(f,p)>=18
export const ready=(f,p)=>adult(f,p)&&!p.illness&&!p.grief&&!p.mate&&!p.suit&&!(p.stop>f.day)&&!p.ward&&!p.spouse&&!p.walking
export const compatible=(f,a,b)=>ready(f,a)&&ready(f,b)&&!kin(f,a,b)&&Math.abs(age(f,a)-age(f,b))<=18
export const same=(a,b)=>a.h===b.h||a.trade===b.trade
export function engage(f,a,b){
  a.suit=b.id;b.suit=a.id;a.date=b.date=f.day+4
  record(f,a.name+' and '+b.name+' are walking out. The banns come due on day '+a.date+'.')
}
export function apart(f,a,b,what){
  a.suit=b.suit=a.mate=b.mate=0
  a.stop=b.stop=f.day+21
  record(f,a.name+' and '+b.name+' '+what+'.',true)
}
export function wedding(c,a,b){
  const f=c.f
  a.suit=b.suit=0;a.mate=b.id;b.mate=a.id
  if(a.h!==b.h){
    if(vacancy(f,a.h)>=bedsFor(b)&&!residents(f,b.h).some(x=>!adult(f,x)&&x.parents.includes(b.id)))b.h=a.h
    else if(vacancy(f,b.h)>=bedsFor(a)&&!residents(f,a.h).some(x=>!adult(f,x)&&x.parents.includes(a.id)))a.h=b.h
  }
  f.weds++;join(f,a.id,b.id,2);a.wed=b.wed=f.day
  c.mark('wedding','Heard the bells for a wedding in Malt End')
  const meal=f.food>=3
  if(meal)f.food-=3
  record(f,a.name+' and '+b.name+' marry '+(meal?'over three long tables in the lane.':'in their working clothes before breakfast.')+(a.h!==b.h?' For now they keep separate doors.':''),true)
  if(a.id===8&&b.id===10||a.id===10&&b.id===8)c.mark('hurd','Saw Jo and Harry married')
}
function relation(c,a){
  const f=c.f,b=person(f,a.suit||a.mate)
  if(!b||b.id<a.id)return
  const love=closeness(f,a.id,b.id)
  if(a.suit){
    if(love<2)apart(f,a,b,'have called off the match')
    else if(f.day>=a.date&&!a.grief&&!b.grief)wedding(c,a,b)
    return
  }
  if(love<=-4){
    apart(f,a,b,'have parted, with two witnesses and a line drawn down the middle of the table')
    return
  }
  if(a.due||b.due||age(f,a)>49||age(f,b)>49||f.day%7||love<4||a.grief||b.grief||a.illness||b.illness)return
  const kids=alive(f).filter(p=>p.parents.includes(a.id)||p.parents.includes(b.id))
  if(kids.length>=3||kids.some(p=>age(f,p)<2)||alive(f).length>=maxPop(f))return
  const host=vacancy(f,a.h)>0?a:vacancy(f,b.h)>0?b:null
  if(!host||roll(f,6)>(f.rule==='hearth'?2:0))return
  host.due=f.day+21;host.other=host===a?b.id:a.id
  record(f,a.name+' and '+b.name+' are expecting a child on day '+host.due+'.',true)
}
function birth(c,p){
  const f=c.f,b=f.people[p.other],parents=[p.id,p.other]
  const line=[...new Set(parents.flatMap(i=>f.people[i]?.parents||[]))]
  const baby=make(f,p.h,0,{parents,line,nature:pick(f,[p.nature,b?.nature||p.nature,pick(f,Object.keys(traits))])})
  f.born++
  if(p.bundle||f.made.nursery||f.rule==='hearth'){baby.trust=2;baby.money=2}
  else if(!alive(f).some(q=>q.trade==='nurse'&&!q.illness))p.illness=5
  if(p.bundle){baby.blanket=p.bundle;baby.end+=28;f.flags.cradle=true}
  delete p.due;delete p.other;delete p.bundle
  c.mark('birth','Entered a birth in the book at Malt End')
  record(f,'A baby at '+houses[p.h]+'! '+p.name+' and '+name(f,parents[1])+' have a child, '+baby.name+'. '+(baby.blanket?'Your blanket covers the whole of the cradle.':'The midwife takes down the cleanest sheet.'),true)
}
function loss(c,p){
  const f=c.f,b=person(f,p.mate||p.suit)
  const kids=alive(f).filter(q=>q.parents.includes(p.id))
  const heir=b||kids[0]||alive(f).find(q=>q.id!==p.id&&q.h===p.h)
  const affection=p.trust
  const share=affection>=5?Math.floor(p.money/2):0
  const gift=trades[p.trade||p.last]?.[5]||trades[p.last]?.[5]||'herb'
  if(heir)heir.money+=p.money-share
  else f.fund+=p.money-share
  f.lost++;p.dead=f.day;p.lastAge=age(f,p)
  if(f.spouse===p.id){
    farewell(f,p)
    f.spouse=0;f.widow=p.name
    c.mark('widowed','Kept the house after a spouse died')
    record(f,'The hook by your door still holds '+p.name+'’s coat.',true)
  }
  if(f.walking===p.id){f.walking=0;f.dates=[]}
  if(b){b.suit=b.mate=0;b.stop=f.day+28}
  if(p.due&&b&&!b.due){b.due=p.due;b.other=p.id;if(p.bundle)b.bundle=p.bundle}
  if(f.chair===p.id)f.chair=0
  for(const q of alive(f)){
    if(q===b||q.parents.includes(p.id)||p.parents.includes(q.id)||closeness(f,p.id,q.id)>=5)q.grief=f.made.garden?4:8
    if(q.guardian===p.id)q.guardian=0
  }
  for(const k of Object.keys(f.links))if(k.split('-').includes(String(p.id)))delete f.links[k]
  const g={id:p.id,age:p.lastAge,day:f.day,name:p.name,job:p.trade==='elder'?p.last||'elder':p.trade,share,gift,friend:affection>=3,heir:heir?.name||'the lane',trust:affection}
  if(heir)g.heirId=heir.id
  f.graves.unshift(g)
  if(f.graves.length>24){
    const old=f.graves.pop()
    if(old.id>16&&!f.family.includes(old.id))delete f.people[old.id]
  }
  record(f,p.name+' died, aged '+p.lastAge+'. '+(heir?heir.name+' takes the key.':'A key goes on the nail in the common room.'),true)
  c.mark('loss','Marked a death in Malt End')
  if(p.id===1)c.mark('ada','Outlived Ada Soot')
}
export function work(f,p,key,level=1){
  if(trades[p.trade])p.last=p.trade
  p.trade=key;p.rank=level;p.hired=f.day;p.study='';p.lessons=0
  record(f,p.name+(key==='elder'?' has retired.':key==='none'?' has left work.':' is now a '+jobName(key)+'.'),true)
}
function birthday(f,p){
  const y=age(f,p)
  if(y===18){
    const job=p.study&&p.lessons>=2?p.study:traits[p.nature][2]
    work(f,p,job,clamp(1+Math.floor(p.lessons/2),1,4))
    if(p.ward){p.ward=false;p.raised=true;f.flags.grown=true}
  }
  if(y===70&&p.trade!=='elder')work(f,p,'elder',0)
  if(y<18&&p.study&&f.made.school)p.lessons=clamp(p.lessons+1,0,8)
  if([5,12,16,18,60,80,90].includes(y))record(f,p.name+' turns '+y+'.')
}
function meetings(c,at){
  const f=c.f,group=adults(f)
  if(group.length<2)return
  // Pairs meet at the same trade, in the lane, or round a common table.
  const x=pick(f,group),neighbours=group.filter(y=>x!==y&&same(x,y))
  const y=neighbours.length&&roll(f,2)?pick(f,neighbours):pick(f,group.filter(y=>y!==x))
  const sour=f.food<2||f.damage[x.h]>=3
  const delta=roll(f,6)<(sour?3:x.nature==='fierce'?2:1)?-1:1
  join(f,x.id,y.id,delta)
  if(compatible(f,x,y)&&closeness(f,x.id,y.id)>=5)engage(f,x,y)
  if(f.day%3===0)record(f,x.name+' and '+y.name+(delta>0?' shared '+pick(f,['a pipe at the gate.','the washing line.','a bowl of damsons.','the long walk to market.','a tune through the wall.']):' fell out over '+pick(f,['the ash heap.','an empty coal sack.','a debt at the Firkin.','a stray dog.','a length of wet washing.'])))
}
export function incoming(f,h,job,who){
  const p=make(f,h,18+roll(f,27),{trade:job})
  record(f,p.name+', a '+jobName(job)+', has taken a room at '+houses[h]+(who?' on a word from '+who:'')+'.',true)
  return p
}
function economy(c,at){
  const f=c.f,seasonName=season(c,at),everyone=alive(f)
  for(const r of Object.values(f.mile?.done||{}))if(!r.id)f.jobs[r.job]=clamp((f.jobs[r.job]||0)+r.rank,0,20)
  const adultsHere=everyone.filter(p=>adult(f,p))
  const kitchen=f.made.kitchen||c.done('key:wake')
  const pressure=seasonName==='winter'&&!f.made.stove
  let tax=0,total=0,paid=0,worked=0
  const demand=jobs.filter(k=>!adultsHere.some(p=>p.trade===k))
  const sunday=f.coach?.inquest?.result
  if(sunday==='sleep')for(const p of everyone){
    p.illness=Math.max(0,p.illness-2)
    p.grief=Math.max(0,p.grief-2)
  }
  if(sunday==='keep')for(const p of adultsHere)if(p.money<4)p.money+=2
  for(const p of adultsHere){
    const t=trades[p.trade]
    if(!t||p.illness||p.grief>=5)continue
    const wage=t[8]+Math.floor(p.rank/2)+(f.rule==='work'?1:0)+(f.made.shop?1:0)
    const charge=Math.min(wage,f.rate)
    tax+=charge;p.money+=wage-(f.cover?0:charge);worked++
    if(p.trade==='malt'||p.trade==='mud'||p.trade==='hawk')total+=2
    if(!f.jobs[p.trade])f.jobs[p.trade]=0
    const extra=Number(c.done('village:union'))+Number(p.trade==='malt'&&c.done('village:cooper'))+Number(p.trade==='watch'&&!!f.flags.company)
    f.jobs[p.trade]=clamp(f.jobs[p.trade]+p.rank+extra,0,20)
    if(p.keptTrade){
      const k=p.keptTrade.job
      if((f.jobs[k]||0)<20){
        f.jobs[k]=(f.jobs[k]||0)+1
        p.keptTrade.last=f.day
      }
    }
    if(p.rank<4&&roll(f,12)===0)p.rank++
    if(demand.length&&p.rank===1&&f.day-(p.hired||0)>21&&roll(f,15)===0)work(f,p,demand.shift())
  }
  f.fund=clamp(f.fund+tax,0,500)
  total+=(kitchen?3:0)+(f.made.field?5:0)+(f.rule==='bread'?3:0)+(c.done('feast:haven')?2:0)+(c.done('village:barrels')?2:0)
  f.food=clamp(f.food+total,0,80)
  for(const p of everyone){
    const expense=adult(f,p)?1+Number(pressure):0
    const cost=p.h===6||f.made.homes?0:Number(adult(f,p)&&p.trade!=='elder'&&f.day%14===0)
    if(cost&&p.money){p.money--;paid++}
    if(p.money>=expense)p.money-=expense
    else if(f.fund>=expense&&f.rule==='hearth')f.fund-=expense
    else if(expense&&f.food===0&&roll(f,4)===0)p.illness=3
    p.money=clamp(p.money,0,120)
  }
  const need=Math.ceil(everyone.length/(kitchen?4:3))+Number(pressure)*2
  f.food=Math.max(0,f.food-need)
  f.fund=Math.min(500,f.fund+paid)
  const empty=adultsHere.filter(p=>p.trade==='none'&&f.day-(p.hired||0)>=14)
  if(empty.length)work(f,empty[0],demand[0]||traits[empty[0].nature][2])
  if(f.rule==='work'&&f.fund>0)f.fund=Math.max(0,f.fund-worked)
  f.receipts.unshift('Day '+f.day+' · '+worked+' worked. Rates +'+tax+(f.cover?' (guaranteed)':'')+', rents +'+paid+', food +'+total+' / −'+need+'.')
  if(f.cover)f.cover--
  if(f.receipts.length>5)f.receipts.pop()
  if(f.day%14===0){
    const h=f.damage.indexOf(Math.max(...f.damage))
    if(f.fund>=3&&f.damage[h]&&f.rule==='roof'){f.fund-=3;f.damage[h]--}
    const free=houses.slice(0,6).map((_,i)=>i).sort((a,b)=>vacancy(f,b)-vacancy(f,a))[0]
    if(everyone.length<16&&vacancy(f,free)>0)incoming(f,free,demand[0]||pick(f,jobs),'the carters')
    if(f.made.school)for(const p of everyone)if(!adult(f,p)&&p.study)p.lessons=clamp(p.lessons+1,0,8)
    if(!f.food)record(f,'The meal bin is empty. Cold weather will keep people off work.')
  }
}
function day(c,at){
  const f=c.f
  f.day++
  bornAtHome(c)
  for(const p of alive(f)){
    if(p.grief)p.grief--
    if(p.illness)p.illness--
    if((f.day-p.born)%days===0)birthday(f,p)
    if(p.due&&f.day>=p.due)birth(c,p)
    if(f.day>=p.end){loss(c,p);continue}
    if(p.suit||p.mate)relation(c,p)
  }
  meetings(c,at)
  if(f.day%7===0)economy(c,at)
  const w=weather(c,'green',at+12)
  if(w.storm&&!f.made.drain&&roll(f,3)===0){
    const h=roll(f,f.made.cottage?7:6)
    f.damage[h]=clamp(f.damage[h]+1,0,4)
    record(f,'Storm damage at '+houses[h]+' ('+f.damage[h]+'/4).')
  }
  if(f.day%5===0&&alive(f).length){
    const p=pick(f,alive(f))
    if(!p.illness&&(f.damage[p.h]>1||w.frost||roll(f,4)===0)){
      p.illness=f.made.clinic?1:4;record(f,p.name+' is home sick for '+p.illness+' days.')
    }
  }
  if(f.day%days===1){f.terms++;record(f,'A new year at Malt End. '+alive(f).length+' names in the book.',true)}
}
export function tick(c,from,to){
  if(!c.f.day||Math.floor(from/24)===Math.floor(to/24))return
  const n=c.f.lost,b=c.f.born,w=c.f.weds
  for(let d=Math.floor(from/24)+1;d<=Math.floor(to/24);d++)day(c,d*24)
  if(c.at==='villageEnd'&&(n!==c.f.lost||b!==c.f.born||w!==c.f.weds))c.log('New entries in the family book. '+c.f.book.slice(0,2).join(' '))
}


