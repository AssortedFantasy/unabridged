import { towns,branches,chose,account,trust,unrest,trained } from './offices.mjs'
import { workers,plus } from './rules.mjs'
import { fleetWatch } from './freight.mjs'
import { season } from '../weather/climate.mjs'

// Treasury, wages and tolls settle after convoys every third horn. No deductions
// from personal inventory, including when the treasury cannot cover wages.
export const voters=L=>branches(L).filter(r=>(r.mode==='compact'||r.mode==='branch'&&r.trust>=5)&&r.anger<6)
const grants=L=>branches(L).filter(r=>r.mode==='grant')
export const constitutions={
  league:['League of kitchens','Two extra convoy slots. Refuses new grants. Each voting town adds one silver per assessment.'],
  empire:['Empire of the upper road','Double Crown tolls. Militia adds two defence for every two grants. Each assessment raises anger at every grant.'],
  company:['Chartered company','Every open company office adds five silver before wages. A high road with a passing loop represents an extra bed at Smallbeer.']
}
const laws={
  levy:['Pack tax','Two coin per open station to the treasury. Losing trust in towns without votes.'],
  day:['Eight-hour day','One silver to each open station. Remove two anger. Only the first available silver is spent.'],
  kit:['Standard gauge','Spend three silver for two fishplates each assessment.'],
  school:['Travelling school','Gain one drawing per trained agent.'],
  winter:['Winter kitchens','Each station supplies one meal. Three in winter.']
}
export const lineGuard=L=>L?.rule==='empire'?2*Math.floor(grants(L).length/2):0
export function charterBonus(c) {
  const L=c.f.line
  if(!L?.career)return
  if(L.career==='keeper')return {speech:1,haul:1}
  if(L.career==='marshal')return {guard:1,might:1}
  if(L.career==='teacher')return {focus:1,sight:1}
}
const sessions=[
  ['The empty company','A young man has brought the company colours back from the east. He says his father died on the road in the company’s service. The officers have checked every roll. There is no trace of his father or of the company he served in.',
    ['Recognise informal crews','widows','Immediate trust +1 everywhere. Give twelve silver.','You find the gang names on the backs of the pay slips. Row after row of people who were supposed to have hired themselves out for a day at a time, all their lives.'],
    ['Make a fresh muster','muster','Two arms for every grant. Every nonvoter gains one anger.','At the next assessment every worker signs for a weapon as well as a bowl. The young man puts the colours back in their case and asks for a job.']],
  ['A name for the living','Under the toll law a widow marrying away from her town loses her road pension. Under three of the old local codes she keeps the pension and loses her house. Quite a number of people have been perfectly content with things as they are. They come to the council with their rent books.',
    ['Give the pension in land','earth','Open four extra reserves across the first offices.','You start with the stone yards that nobody wants. The first tenants build a tea shed out of discarded sleepers and charge you double to drink in it.'],
    ['Replace the marriage clause','paper','Three drawings. Restore one trust in each office.','A thick scratch of black ink across a line of script. The clerk reads out the new rule but for the rest of the meeting you can hear people all round the room reading it for themselves.']],
  ['The other Smallbeer','A band of dwarves arrives from the west in a single cart. Their oldest woman gives the old gate greeting perfectly, right down to the obscene word at the end. They kept the western flour road open through the Reversal and now they want what is owed.',
    ['Offer a seat','seat','Voting towns send three silver apiece.','The old woman takes the chair meant for the speaker. You have the satisfaction of seeing that nobody else wants to tell her where to sit.'],
    ['Share the presses','mills','Receive one ware per office with a station building.','Each court casts a set of the little iron plates using its own mark. A month later the western cart is back and it takes you some time to realise it has come to collect rent.']]
]
export function politics(c) {
  const L=c.f.line,n=branches(L).length,seat=voters(L).length
  const subject=L.issue?sessions[Number(L.issue)-1]:null
  return [
    n+' offices · '+seat+' votes · '+grants(L).length+' Crown grants · '+L.money+' treasury. Wages and tolls in '+(3-L.round%3)+' watches. Anger at six closes a route until settled.',
    L.rule?constitutions[L.rule].join(' · '):'Call an assembly with three offices. Local compacts vote, company offices vote at five trust. Grants and picketed offices have no vote.',
    L.law?laws[L.law].join(' · '):'Choose a standing law for each assessment.',
    subject?subject[0]+'. '+subject[1]:'',
    L.career?'Your seat · '+L.career+'.':'A settlement with all seven offices, three council cases and a local decision at each office can confer a permanent title.'
  ].filter(Boolean).join('\n\n')
}
function resolve(c,key) {
  const f=c.f,L=f.line
  const offices=branches(L)
  if(key==='widows')L.money-=12
  if(key==='muster')plus(f.stock,'arms',2*grants(L).length)
  if(key==='earth')for(let n=0;n<4;n++)offices[n%offices.length].supply++
  if(key==='paper')plus(f.stock,'drawings',3)
  if(key==='seat')L.money+=3*voters(L).length
  if(key==='mills')plus(f.stock,'wares',offices.filter(r=>r.shop).length)
  for(const r of offices) {
    if(key==='paper'||key==='widows')trust(r,1)
    if(key==='muster'&&!voters(L).includes(r))unrest(r,1)
  }
}
export function council(c,add) {
  const f=c.f,L=f.line,open=branches(L),seat=voters(L).length
  if(!L.rule)for(const [key,[title,hint]] of Object.entries(constitutions)) {
    const why=open.length<3?'Connect three offices':key==='league'&&seat<3?'Need three local votes':
      key==='empire'&&grants(L).length<2?'Need two Crown grants':
      key==='company'&&open.filter(r=>r.mode==='branch').length<2?'Need two company offices':''
    add('rule'+key,title,{group:'Found the assembly',hours:4,hint:hint+' Permanent constitution.',disabled:why},()=>{
      L.rule=key;L.issue='1'
      c.log(key==='empire'?'There are two short flights of steps to the new throne. The step on the right is for petitioners. Nobody uses it that first morning.':
        key==='company'?'They bring the charter in a case of dark green hide. The shares are held in common until someone counts the seals and finds a majority of one.':
        'The first delegation brings pots and sits down by the oven. You start with a long discussion of the price of beans in winter.')
      c.mark(key,'Founded the '+title)
    })
  }
  if(L.issue) {
    const subject=sessions[Number(L.issue)-1]
    for(const [title,key,hint,text] of subject.slice(2))
      add('motion'+key,title,{group:subject[0],hours:2,hint,disabled:key==='widows'&&L.money<12?'Need twelve treasury':''},()=>{
        resolve(c,key);L.decisions.push(key);L.issue=''
        account(L,subject[0]+' · '+title+'.')
        c.log(text);c.xp('lore',2)
      })
  }
  if(L.rule&&L.decisions.length===3&&open.filter(r=>r.case).length===7&&!L.career) {
    for(const [key,title,hint] of [['keeper','Keep the common purse','Speech and haul +1'],['marshal','Take the road watch','Guard and might +1'],['teacher','Teach the next company','Focus and sight +1']])
      add('seat'+key,title,{group:'Life appointment',hours:3,hint:hint+' everywhere. Permanent.'},()=>{
        L.career=key
        c.log('There is a pause before the handing over of the keys. The person giving up the job stands very still. “It’s odd,” she says at last. “I meant to go on until I died.” She takes the long walk down to the yard alone.')
        c.mark('seat','Took a life seat in the council of the upper road')
      })
  }
  if(open.length)for(const [key,[title,hint]] of Object.entries(laws))if(L.law!==key)
    add('law'+key,title,{hours:0,group:'Standing law',hint},()=>{L.law=key;c.log('The new rule goes on the back of every assessment. '+hint)})
  if(L.law)add('repeal','Repeal standing law',{group:'Standing law',hours:0},()=>{L.law='';c.log('A clean line through the order.')})
}
function assess(c) {
  const f=c.f,L=f.line,start=L.money,open=branches(L),v=voters(L)
  let arrears=0
  for(const r of open) {
    if(r.shop==='clinic'){unrest(r,-1);trust(r,1)}
    if(r.anger>=6)continue
    if(r.mode==='grant') {
      L.money+=L.rule==='empire'?8:4;L.taxes++
      if(L.rule==='empire'||r.trust<5)unrest(r,1)
    }
    if(r.mode==='branch') {
      if(L.rule==='company')L.money+=5
      if(L.money>=2)L.money-=2
      else {unrest(r,2);arrears++}
    }
    if(r.mode==='compact'&&r.trust>=4)r.supply=Math.min(Math.max(r.supply,3),r.supply+1)
    if(L.rule==='league'&&v.includes(r))L.money++
  }
  if(L.law==='levy')for(const r of open){L.money+=2;if(!v.includes(r))trust(r,-1)}
  if(L.law==='day')for(const r of open)if(L.money){L.money--;unrest(r,-2)}
  if(L.law==='kit'&&L.money>=3){L.money-=3;c.give('vaultPin',2)}
  if(L.law==='school')plus(f.stock,'drawings',trained(L).length)
  if(L.law==='winter')plus(f.stock,'meals',open.length*(season(c)==='winter'?3:1))
  if(L.rule&&!L.issue&&L.decisions.length<3)L.issue=String(L.decisions.length+1)
  const delta=L.money-start
  return 'Surface assessment · '+(delta>=0?'+':'')+delta+' silver.'+(arrears?' Wages unpaid at '+arrears+' offices.':'')+(L.issue?' Council in session.':'')
}
export function lineWatch(c) {
  const L=c.f.line
  if(!L)return []
  L.round++
  for(const r of L.stations)r.sold={}
  if(chose(L,'clinic')) {
    const p=workers(c.f).find(p=>p.hurt)
    if(p)p.hurt--
  }
  const messages=fleetWatch(c)
  if(L.round%3===0&&branches(L).length) {
    const note=assess(c);account(L,note);messages.push(note)
  }
  const strikes=towns.filter((_,i)=>L.stations[i].anger>=6)
  if(strikes.length)messages.push('Pickets · '+strikes.map(t=>t.name).join(', ')+'. Visit Engineering.')
  return messages
}
