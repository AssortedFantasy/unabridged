import {ward,names,move,reputation,friend,influence,social,price,stable} from './town.mjs'
import {companion} from './faces.mjs'

// An assembly is disposable. Laws, relationships and office survive the
// session. The next Speaker comes from the bench with the most subscribers.
export const bills={
  open:['Passage for dependants','One more passenger place, cheaper tickets and free dependent travel for friends. Owners recover a two-coin levy on imported cargo.',
    [-3,0,3,1],'The third bench sends a boy down to the chain to tell the crowd. The clerks break open a second box of blue paper.','The chain lifts on a single file of people. A family of five goes back to wait for the next tide.'],
  wage:['The night penny','One more coin for every day job. Coin passage costs one more to cover the new wages.',
    [-2,3,1,-1],'The penny is struck with a little sun on its reverse so nobody can pretend to have paid it with an ordinary bit of tin.','The men go down to work carrying exactly the money they came up with.'],
  rent:['Price the beds','Lower the rent and purchase cost at the Eight Doors. Each paying lodger contributes a coin less.',
    [-2,-1,3,2],'A little square label with a fixed price goes up on every door on Narrow Hill, even some doors with nothing behind them yet.','The landlords stand together in the shade doing sums in little boxes on a scrap of slate.'],
  voice:['A seat for the unregistered','A permanent address is optional for citizenship. The newcomers demand public services from the keeper of the hospital.',
    [-2,-1,2,0],'The clerk sharpens the point at both ends and asks the first person to take a seat. It is a child with a piece of paper and a question from her mother.','The clerk draws a black line through the column for addresses at sea.'],
  tithe:['Take a farthing at market','Two coin for the hospital at each public vote, plus a market levy on traders. Unlock the inshore ward.',
    [0,-2,0,3],'A nurse holds out a spoon for the first farthing. The second one is nailed over the door.','A woman from the hospital puts her plans for the new ward back in their paper tube.']
}
const issues=[
  ['The west wind tears the sail loft off the hill.','Repair the lofts',{wood:1},'keel','Reroute the crews','hand'],
  ['At dawn twenty tramps are discovered living in an empty church.','Open a second room',{bread:1},'lamp','Find work at the walk','hand'],
  ['The ditches at the foot of Narrow Hill are full of ash.','Pay the sweepers',{coin:2},'table','Ask the owners to send their teams','keel'],
  ['A little girl from Tarsa has taken the last place in the school.','Set up a teaching table',{ink:1},'table','Call in the hospital sisters','lamp']
]
const party=i=>names[i]
const choice=(a,b)=>a===b?'all':'majority'
function clout(c,k){
  const f=c.f
  const speaker=Number(f.chair===k)
  const sum=influence(f,k)+(f.papers[k]||0)+Number(f.member===k)*2+speaker+Number(f.captain===k)*3
  return sum
}
function votes(c){
  const f=c.f,b=f.bill,g=bills[b.key]
  return Object.fromEntries(names.map((k,i)=>{
    const base=g[2][i]*(b.repeal?-1:1),reason=clout(c,k)
    const support=Math.min(4,Math.floor(reason/3))
    const score=base+support+(b.box[k]||0)+Number(companion(c,'court'))+Number(f.chair===k&&f.speaker)
    return [k,score]
  }))
}
export const tally=c=>{
  const f=c.f
  if(!f.bill)return 'Speaker · '+ward[f.chair]+'. '+reputation(f)+'.\nLaw · '+(Object.keys(bills).filter(k=>f.laws[k]).map(k=>bills[k][0]).join(', ')||'old charter')+'.'
  const b=f.bill,r=votes(c)
  return (b.repeal?'Repeal · ':'Pass · ')+bills[b.key][0]+'. '+bills[b.key][1]+'\n'+names.map(k=>ward[k]+' '+(r[k]>=1?'yes':'no')+' ('+r[k]+')').join(' · ')+
    '. Needs three yes at 1 or more. Division in '+Math.max(0,b.due-c.hour)+'h.'
}
export function vote(c){
  const f=c.f,b=f.bill,yes=votes(c)
  const seats=names.filter(k=>yes[k]>=1),won=seats.length>=3,g=bills[b.key]
  c.log('The bell rings for '+g[0]+'. '+seats.length+' in favour, '+(4-seats.length)+' against. '+(won?'Carried.':'Defeated.'))
  if(won){
    f.laws[b.key]=!b.repeal
    f.passed++
    c.xp('guile',2)
    c.log(g[b.repeal?4:3])
    if(!b.repeal&&Object.keys(bills).every(k=>f.laws[k]))c.mark('charter','Carried the five articles of the new charter')
  }
  for(const k of names){
    const a=g[2][names.indexOf(k)]*(b.repeal?-1:1)
    move(f,k,Math.sign(a)*(won?1:-1))
  }
  if(f.laws.tithe)f.alms+=2
  f.papers={}
  f.bill=null
  f.sessions++
  f.cool=c.hour+12
}
function elect(c){
  const f=c.f,a=f.run
  const returns=Object.fromEntries(names.map(k=>[k,Math.max(0,clout(c,k)+a.votes[k]+(k===a.side?2:4))]))
  const winner=[...names].sort((k,j)=>returns[j]-returns[k]||names.indexOf(k)-names.indexOf(j))[0]
  const ours=returns[a.side]===returns[winner]
  f.chair=ours?a.side:winner
  f.speaker=ours
  f.captain=ours?a.side:''
  f.run=null
  f.polls++
  f.cool=c.hour+12
  f.papers={}
  c.log('Names signed at the election. '+names.map(k=>ward[k]+' '+returns[k]).join(' · ')+'.')
  if(ours){
    c.mark('speaker','Took the Speaker’s hammer at Weighwater')
    c.give('portSash')
    c.log('The bench creaks as your neighbours sit down. You turn the little hammer over and see one hundred and nine careful cuts in the handle, spaced out like the teeth of a comb. The last Speaker hands you a knife.')
  }else c.log('The '+ward[winner]+' put a new Speaker in the chair. It takes half the evening to collect the pins from the rosettes before everybody goes home.')
}
export function civicTick(c){
  const f=c.f
  if(f.bill&&f.bill.due<=c.hour)vote(c)
  if(f.run&&f.run.due<=c.hour)elect(c)
}
export function laws(c,add){
  const f=c.f,b=f.bill
  const act=(id,label,o,fn)=>add(id,label,{group:'Council floor',...o},fn)
  if(f.run)return campaign(c,add)
  if(!b){
    for(const [key,[title,hint]]of Object.entries(bills)){
      const fee=f.speaker||f.citizen?0:2
      act('law'+key,(f.laws[key]?'Repeal · ':'Propose · ')+title,{hours:0,cost:fee?{coin:fee}:{},hint:hint+' Vote in 48 hours or call early.',
        disabled:f.cool>c.hour?'Next session in '+(f.cool-c.hour)+' hours.':undefined},()=>{
        f.bill={key,repeal:!!f.laws[key],due:c.hour+48,box:{},used:[]}
        c.log('The two sides sit with their backs to the light. '+tally(c))
      })
    }
    return
  }
  for(const k of names){
    if(b.used.includes(k))continue
    const addressee={keel:'cole',hand:'darm',table:'ava',lamp:'toma'}[k]
    const amount=2+Number(social(c)>=4)+Number(friend(f,addressee)>=3)
    act('speech'+k,'Address the '+ward[k],{hours:3,hint:'Add '+amount+' to this bench. A friend on the bench and a strong voice each add one.'},()=>{
      b.used.push(k)
      b.box[k]=(b.box[k]||0)+amount
      c.log({
        keel:'You are offered a seat with one leg a little shorter than the others. By the time you find a folded paper for it the whole room is listening.',
        hand:'The first question is how much time you have spent at the walk. The second is what it did to your boots.',
        table:'A small girl under the feet of the crowd repeats the last three words of every sentence in a curious high voice. The people at the back begin to hear you.',
        lamp:'They know roughly what the proposal will cost. One of them is keeping a list of the names of the people who will pay for it.'
      }[k])
    })
  }
  if(!b.used.includes('whip'))act('whip','Show the petition to the bench',{cost:{portPaper:1},hint:'One point for every bench.'},()=>{
    b.used.push('whip')
    for(const k of names)b.box[k]=(b.box[k]||0)+1
    c.log('From hand to hand until there is a thumb mark at each corner. The last man insists on reading all the way to the bottom.')
  })
  act('divide','Call an immediate vote',{hours:0,hint:'The law changes immediately if the motion succeeds.'},()=>vote(c))
}
export const registerScene=f=>'Citizenship · '+(f.citizen?'registered':'not registered')+'. Bench · '+(ward[f.member]||'none')+'. '+reputation(f)+'. Office · '+(f.speaker?'Speaker':'none')+'.'
export function elections(c,add){
  const f=c.f
  if(f.bill||f.run)return laws(c,add)
  const act=(id,label,o,fn)=>add(id,label,{group:'Register',...o},fn)
  if(!f.citizen)act('roll','Enter the roll of citizens',{hours:2,hint:'Six daily deliveries per market. Citizens bring motions free and may stand for office.',
    disabled:!stable(c)&&!f.laws.voice?'Rent a room or pass the unregistered seat law.':f.jobs<3&&!f.permit?'Work three shifts or win an import permit.':f.secrets.length<2?'Go walking with two neighbours who trust you.':undefined},()=>{
      f.citizen=true
      c.give('portCitizen')
      c.mark('citizen','Entered the roll of Weighwater')
      c.log('You sign for a pail and a strip of red cloth. On the first night of a fire you must bring the former full and the latter tied round your sleeve. A crowd on the step has come to see you do it.')
    })
  for(const k of names)if(k!==f.member){
    act('join'+k,'Join the '+ward[k],{disabled:influence(f,k)<2?'Raise standing here to 2.':undefined,hint:'Switching loses 1 with your old bench. Adds two subscribers to this one.'},()=>{
      if(f.member)move(f,f.member,-1)
      f.member=k
      c.log('They make room at the end. You take the smallest of the stools.')
    })
  }
  if(f.citizen&&f.member)act('stand','Stand for Speaker',{hours:0,hint:'Poll in 72 hours. Your bench must have at least as many subscribers as any other. Replaces the current Speaker.',
    disabled:f.cool>c.hour?'Session adjourned for '+(f.cool-c.hour)+' hours.':undefined},()=>{
      f.run={side:f.member,due:c.hour+72,used:[],votes:Object.fromEntries(names.map(k=>[k,0]))}
      c.log('A chair goes out under the arch, and next to it a second one so anyone who disagrees with you can sit there in comfort.')
    })
  if(!f.permit)act('permit','Apply for the import seal',{cost:{coin:price(c,7)},disabled:friend(f,'vez')<3&&!f.citizen&&f.exams.mar<3?'Bring the bond clerk to 3 trust, a reader’s stamp in Mard or citizenship.':undefined,
    hint:'Better prices on trade and passenger slips.'},()=>{
      f.permit=true
      move(f,'keel')
      c.log('The seal is tied round your neck and you are walked to the door by the customs officer. In the street he offers to buy it back from you for half what you paid.')
    })
}
export function campaign(c,add){
  const f=c.f,a=f.run
  const act=(id,label,opts,fn)=>add(id,label,{group:'Election',...opts},fn)
  for(const k of names)if(!a.used.includes(k)){
    const n=2+Number(social(c)>=4)+Number(companion(c,'court'))
    act('stump'+k,'Go door to door · '+ward[k],{hours:6,hint:'Win '+n+' subscribers. A rival will gain one if you canvass their streets.'},()=>{
      a.used.push(k)
      a.votes[a.side]+=n
      if(a.side!==k)a.votes[k]++
      c.log('At the first door someone is feeding a baby and at the last someone is laying out the dead. In between, '+n+' new signatures in your book.')
    })
  }
  if(!a.used.includes('paper'))act('sheet','Send a sheet round the city',{cost:{portPaper:1},hours:2,hint:'Three more signatures.'},()=>{
    a.used.push('paper')
    a.votes[a.side]+=3
    c.log('The last copy goes into a pot house window where it will stay for most of the year, holding the glass together.')
  })
  act('poll','Wait for the poll',{scheduled:true,hours:Math.max(0,a.due-c.hour),hint:pollText(c)},()=>c.log('You take a seat on the top step and wait for the counters.'))
}
export function pollText(c){
  const a=c.f.run
  return 'Polling in '+(a.due-c.hour)+'h. '+names.map(k=>ward[k]+' '+Math.max(0,clout(c,k)+a.votes[k]+(k===a.side?2:4))).join(' · ')+'. Standing for '+ward[a.side]+'.'
}
export function chamber(c,add){
  const f=c.f
  if(!f.speaker||f.lastIssue===c.day)return
  const [text,label,cost,k,l,y]=issues[f.issues%issues.length]
  for(const [i,[title,pay,seat]]of [[label,cost,k],[l,{},y]].entries()){
    add('issue'+i,title,{group:'Chair’s business',hint:text+' Gain 2 with the '+ward[seat]+', lose one with the other side.',cost:pay},()=>{
      move(f,seat,2)
      move(f,i?k:y,-1)
      f.lastIssue=c.day
      f.issues++
      c.give('coin',4)
      c.log('Your order goes out in triplicate, one for each side and one to hang on the arch. Collect four coin as Speaker.')
      if(f.issues===4)c.mark('sessions','Answered four public petitions')
    })
  }
}

