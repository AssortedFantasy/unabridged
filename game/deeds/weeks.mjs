import {current,sites,arr,clamp,sum,active,count,vacant,residents,waitingWeeks,staffed,leaseAt,headcount,fmt,adj,
  credit,need,owned,mark,reputation,letter,relate,nav,link,free,tile,households} from './base.mjs'
import {people,first,staff} from './people.mjs'
import {living} from './leases.mjs'
import {comfort,effects,venueIssue} from './design.mjs'
import {ownerWeek} from './market.mjs'
import {protectedSide} from './routes.mjs'
import {weather} from '../weather/climate.mjs'
import {setAside,distribute} from './common.mjs'

const events=[
  ['Regular business','The stalls open on time. No change to the accounts.'],
  ['School holidays','The children help with the garden. Two more meals if you have one.'],
  ['Fever in the street','Households without care lose two coin of income this week.'],
  ['Fair week','Visiting traders pay an extra coin for each good. More lodgers.'],
  ['The price of flour','Every household must spend an extra coin on food.'],
  ['The hiring fair','Day wages rise by two.'],
  ['Trade stoppage','Shops cannot open. A workshop can still build up stock.'],
  ['Paving the lane','Shops lose a sale. A delivery of timber leaves a little material for repairs.']
]
const nextEvent=h=>(h.weeks+Object.keys(sites).indexOf(h.at))%events.length
export const collection=h=>h.tenure==='credit'?Math.min(h.debt,3):0
export const weekEnd=(c,h)=>Math.max(h.closed+168,c.hour-336)
export const period=(c,h)=>Math.max(0,h.closed+168-c.hour)

function forecast(c,h) {
  const at=h.at,s=sites[at],end=weekEnd(c,h)
  const history=arr(7,i=>weather(c,at,end-i*24))
  const hard=history.filter(w=>w.storm||({cold:w.frost,dry:w.heat,water:w.wet,wind:w.wind>=3})[s[3]]).length
  return {hard,pressure:s[4]+Math.ceil(hard/2),event:nextEvent(h)}
}
function upkeep(c,h,e,period,entries) {
  const marks=[]
  // Wind and flood hit the rear row hardest. A neighbour protects a thin wall.
  for(let i=0;i<9;i++) {
    const r=h.plan[i]
    if(!r) continue
    const hazard=sites[h.at][3]
    const load=period.pressure+Number(i<3&&(hazard==='wind'||hazard==='water'))-e.protection
    const support=Number(adj(i).filter(j=>active(h.plan[j])).length>=3)+Number(protectedSide(h,i))*2
    const worn=(h.weeks+i)%5===4 || load>r.grade+support+(h.weeks+i)%3
    if(worn&&r.wear<4) {r.wear++;marks.push(tile(i))}
  }
  if(marks.length) entries.push('wear '+marks.join('/'))
  let repairs=h.maint+Number(staffed(h,0))
  while(repairs>0) {
    const urgent=h.plan.filter(r=>r?.wear>0).sort((a,b)=>b.wear-a.wear||Number(!!b.lease)-Number(!!a.lease))[0]
    if(!urgent) break
    urgent.wear--;repairs--
  }
  h.maint=Math.min(6,Math.max(0,repairs-Number(staffed(h,0))))
  const shut=h.plan.filter(r=>r?.wear>=4).length
  if(shut) {
    entries.push(shut+' shut')
    if(h.plan.some(r=>r?.wear>=4&&r.lease)) h.strife++
  }
}
function labour(c,h,p) {
  const f=c.f,l=h.plan[leaseAt(h,p)].lease
  if(!l.work && f.cases[p]!==2 || l.hurt>=2 || l.anger>=4) return 0
  switch(people[p][4]) {
    case 'repair':case 'iron': h.maint++;break
    case 'fish':h.food++;break
    case 'glass':case 'sew':case 'cloth':h.stock++;break
    case 'horse':case 'trade':return 2
    case 'teach':h.train++;break
    case 'grain':h.food+=2;break
    case 'care':case 'herb':h.medicine++;break
  }
  return 0
}
const policies={
  share:['Household first','Feed residents from stores. Keep up to twelve spare meals.'],
  sell:['Sell the surplus','Sell all meals for one coin apiece before residents eat.'],
  relief:['Open kitchen','Feed residents. Give up to four spare meals to the street and gain goodwill.']
}
export const attitude=h=>policies[h.policy][0]
function householdWeek(c,h,period,e,entries) {
  const f=c.f
  let fees=0,care=e.care+Number(f.law==='relief'),unhappy=0
  // Move the first place in line every week to distribute scarce food.
  const queue=residents(h)
  queue.push(...queue.splice(0,h.weeks%(queue.length||1)))
  for(const p of queue) {
    const i=leaseAt(h,p), r=h.plan[i], l=r.lease
    if(period.event===2 || l.hurt) {
      if(care>0) {care--;l.hurt=0}
      else if(h.medicine) {h.medicine--;l.hurt=0}
      else l.hurt=period.event===2?2:Math.max(0,l.hurt-1)
    }
    const v=living(c,h,l)
    if(l.move) {
      const change=Math.sign(v.quality-l.move.quality)
      if(change) {
        relate(c,p,change)
        entries.push(first(p)+(change>0?' settled in at ':' misses ')+tile(change>0?i:l.move.room))
      }
      l.move=null
    }
    const income=v.wage+(period.event===5?2:0)
    const meal=h.food>0?1:0
    h.food-=meal
    const food=2+Number(period.event===4)-meal
    const hungry=income+l.purse<food
    const after=Math.max(0,l.purse+income-food)
    const closed=!active(r)
    const claim=closed?0:v.ask
    const refuse=l.anger>=4 && !staffed(h,7) && !h.grace
    const amount=refuse?0:Math.min(after,claim+l.arrears)
    const fine=Number(staffed(h,7)&&amount===claim&&after>amount&&!closed&&claim>0)
    l.purse=after-amount-fine
    l.arrears+=claim-amount
    fees+=amount+fine
    const old=l.anger
    const raw=Number(hungry)+Number(v.ask>v.limit)+Number(closed)*2+Number(amount<claim)+fine
    const relief=Number(!raw&&v.quality>=2)+Number(h.grace>0)+Number(h.projects.includes('clinic')&&l.hurt)
    l.anger=clamp(old+raw-relief,0,4)
    if(l.anger>=3) unhappy++
    if(l.anger>old) relate(c,p,-1)
    else if(!raw && (v.meets||v.quality>=4||meal)) relate(c,p,1)
    if(l.hurt) h.sick++
    if(refuse && old>=4) mark(c,'strike','Faced a rent strike')
    l.weeks++; l.free=0;l.trial=false;l.protected=Math.max(0,l.protected-1)
    l.last='Week '+(h.weeks+1)+' · earned '+income+' · food '+food+' · paid '+(amount+fine)+
      (refuse?' · rent strike':'')+(closed?' · closed room':'')+(hungry?' · hungry':'')
    if(refuse||amount<claim||closed) entries.push(first(p)+(refuse?' on strike':closed?' displaced':' short '+(claim-amount)))
    if(l.weeks===4 && f.opinion[p]>=5 && !l.arrears && mark(c,'long','Kept a household happy for four weeks')) {
      c.give('deedsLoaf')
      c.log(first(p)+' leaves a round loaf wrapped in a damp cloth on the hall table. It has four little cuts on the top.')
    }
    if(l.weeks>=6&&f.opinion[p]>=4) {
      l.shares++
      if(l.shares===1) {
        const title=h.tenure==='credit'?'Clear the mortgage first. ':h.tenure==='tenancy'?'Buy the ground first. ':''
        letter(f,sites[h.at][0]+' · '+first(p)+(h.tenure==='trust'?
          ' has a share in the trust. On a tie at the ward table the shareholders have the casting vote.':
          ' asks for a share. '+title+'You can transfer the freehold at the ward table.'))
      }
    }
  }
  h.strife=clamp(h.strife+unhappy-Number(!unhappy&&headcount(h)>0)-Number(staffed(h,7)),0,9)
  h.grace=Math.max(0,h.grace-1)
  return fees
}
export function close(c,h) {
  const f=c.f,entries=[],before=f.reserve,period=forecast(c,h)
  const event=period.event
  const ended=weekEnd(c,h)
  if(waitingWeeks(c,h)>3) entries.push('older weeks waived')
  ownerWeek(c,h,entries)
  const payment=collection(h)
  if(payment) {
    const paid=Math.min(payment,f.reserve)
    h.debt-=paid;credit(f,-paid)
    entries.push('mortgage −'+paid)
    if(h.debt<1) {
      h.tenure='freehold';h.miss=0;mark(c,'clear','Cleared a mortgage')
      c.log('The last charge is crossed out. For the first time the whole sheet carries your name.')
    } else if(paid<payment) {
      h.miss++
      if(h.miss===2) c.log('The lender has stopped improvements. Clear a full instalment to lift the order.')
      entries.push('instalment short')
    } else h.miss=0
  }
  let wage=0
  for(const k of h.staff) {
    if(h.backpay[k]) continue
    const rate=staff[k][2]
    if(rate>f.reserve) {
      h.backpay[k]=rate; entries.push(staff[k][0]+' stood down')
      reputation(f,-1)
    } else {
      wage+=rate;credit(f,-rate);f.staffXP[k]++
      if(f.staffXP[k]===4) letter(f,staff[k][0]+' has a month’s service. Their trade can be passed on in a schoolroom.')
    }
  }
  if(wage) entries.push('wages −'+wage)
  const e=effects(c,h)
  let trade=e.trade
  h.stock+=e.stock
  h.food+=e.food+(event===1&&count(h,'plot')?2:0)
  h.train=Math.min(12,h.train+e.study)
  if(event===7) h.maint++
  for(const i of residents(h)) trade+=labour(c,h,i)
  if(h.policy==='sell') {trade+=h.food;h.food=0}
  const sold=event===6?0:Math.min(h.stock,Math.max(0,e.sales-Number(event===7)))
  h.stock-=sold
  trade+=sold*(1+Math.ceil(sites[h.at][2]/2)+Number(event===3)+Number(f.law==='import'))
  const issue=venueIssue(h,e)
  if(issue) entries.push('public use paused · '+issue)
  else if(h.venue==='inn') {
    const spare=vacant(h)
    const beds=Math.min(spare.length,1+Number(event===3)+Number(staffed(h,2)))
    trade+=sum(spare.slice(0,beds).map(i=>Math.min(6,1+comfort(c,h,i).n)))
    h.served+=beds;entries.push(beds+(beds===1?' lodger':' lodgers'))
    if(h.served>=6) mark(c,'lodgers','Made a living from the passing trade')
  } else if(h.venue==='hospital') {
    h.saved+=e.care;f.relief+=e.care
    entries.push('treated '+e.care+' patients')
    if(h.saved>=10) mark(c,'ward','Nursed ten patients back to work')
    reputation(f,1)
  } else if(h.venue==='college') {
    h.merits+=e.study
    entries.push('taught '+e.study+' pupils')
    trade+=Math.ceil(e.study/2)
    if(h.merits>=10) mark(c,'school','Kept a school in the neighbourhood')
  }
  const rent=householdWeek(c,h,period,e,entries)
  if(h.policy==='relief' && h.food) {
    const n=Math.min(4,h.food)
    f.relief+=n; h.food-=n; reputation(f,1)
    entries.push('fed '+n+' neighbours')
  }
  if(h.tenure==='trust') {
    const share=setAside(h,rent+trade)
    credit(f,-share)
    if(share)entries.push('co-op −'+share)
    if(headcount(h)) f.steward++
    if(f.steward>=5) mark(c,'cooperative','Saw five rent days through under common ownership')
  }
  credit(f,rent+trade)
  if(rent) entries.push('rent +'+rent)
  if(trade) entries.push('trade +'+trade)
  h.food=Math.min(12,h.food); h.stock=Math.min(12,h.stock);h.medicine=Math.min(12,h.medicine)
  upkeep(c,h,e,period,entries)
  if(h.tenure==='trust')distribute(c,h,entries)
  h.closed=ended;h.weeks++;f.months++
  h.ledger='Week '+h.weeks+' · '+events[event][0]+' · '+fmt(f.reserve-before)+' coin'+(entries.length?' · '+entries.join(', '):'')
  h.ledgers=[h.ledger,...h.ledgers].slice(0,4)
  if(h.strife>=4) { reputation(f,-1);letter(f,'A protest at '+sites[h.at][0]+'. Settle matters at the ward table.') }
  if(f.relief>=20) mark(c,'relief','Fed or cared for twenty neighbours')
  if(trade>=12) mark(c,'busy','Took twelve coin in weekly trade')
  if(f.reserve>=100) mark(c,'fortune','Kept a hundred coin in the estate account')
  if(!h.ledger.endsWith('coin')) letter(f,sites[h.at][0]+' · '+h.ledger)
  c.log(sites[h.at][0]+' · '+h.ledger)
}

export function weekScene(c) {
  const f=c.f
  if(f.menu==='money') return 'Estate account · '+f.reserve+' coin · purse '+c.count('coin')+' coin. The account covers every property. Rent and trade go here. Wages and mortgage payments come out before this week’s receipts. Nothing draws on your purse without your say.'
  const h=current(c),p=forecast(c,h),e=effects(c,h)
  const due=waitingWeeks(c,h)
  return 'Rent week '+(h.weeks+1)+' · '+(due?due+' complete, up to three settle':'closes in '+period(c,h)+'h')+' · estate '+f.reserve+' coin\n'+
    events[p.event].join('. ')+' Severe weather on '+p.hard+' days. Exposure '+p.pressure+', protection '+e.protection+'.\n'+
    'Due before rent: '+collection(h)+' mortgage, '+Math.max(0,(h.landlord?.rate||0)-(h.landlord?.credit||0))+' head rent, '+sum(h.staff.map(k=>h.backpay[k]?0:staff[k][2]))+' wages. Estimated weekly output: '+e.stock+' goods, '+e.sales+' sales capacity, '+(e.food+Number(p.event===1&&count(h,'plot')>0)*2)+' meals, '+e.study+' lessons, '+e.care+' care'+(f.law==='relief'?' plus 1 for residents':'')+'.\n'+
    'Stores: '+h.food+' meals, '+h.stock+' goods, '+h.medicine+' remedies, '+h.maint+' repairs. '+attitude(h)+'.\n'+
    (h.ledgers.join('\n')||'No rent collected yet.')
}
export function money(c,add) {
  const f=c.f
  for(const [into,n] of [[true,c.count('coin')],[false,f.reserve]]) {
    for(const amount of [...new Set([1,5,20,n])].filter(v=>v>0&&v<=n)) {
      add((into?'put':'draw')+amount,(into?'Deposit ':'Withdraw ')+amount,{...free,group:into?'Into estate':'To purse',cost:into?{coin:amount}:{}},()=>{
        credit(f,into?amount:-amount)
        if(!into) c.give('coin',amount)
      })
    }
  }
}
export function weekly(c,add) {
  const f=c.f,h=current(c)
  const left=period(c,h)
  add('close',left?'Stay until rent day':'Close one week',{group:'Accounts',hours:left,
    hint:left?'Advance '+left+' real game hours. Pay staff and mortgage, then collect rent.':'Use the current plan and terms. Older weeks beyond three are waived.'},()=>close(c,h))
  if(h.debt) {
    const amount=Math.min(h.debt,f.reserve)
    add('prepay','Pay '+amount+' off the mortgage',{group:'Accounts',disabled:amount?'':'Deposit coin first'},()=>{
      credit(f,-amount);h.debt-=amount
      if(amount>=3) h.miss=0
      if(!h.debt) { h.tenure='freehold';h.miss=0;mark(c,'clear','Cleared a mortgage') }
      c.log('The balance on the charge is '+h.debt+'.')
    })
  }
  link(c,add,'bank','Open estate account','money','Move money to or from your purse.','Accounts',{bankBack:'week'})
  for(const [id,[name,hint]] of Object.entries(policies)) if(id!==h.policy) add(id,name,{group:'Food policy',hint,...free},()=>{h.policy=id})
  for(const [id,amount,k] of [['wood',2,'maint'],['bread',2,'food'],['herb',2,'medicine']])
    add('stock'+id,'Store '+amount+' '+({maint:'repairs',food:'meals',medicine:'remedies'})[k],{group:'Supplies',cost:{[id]:1},
      disabled:h[k]>=12?'Full':''},()=>{h[k]=Math.min(12,h[k]+amount)})
}
