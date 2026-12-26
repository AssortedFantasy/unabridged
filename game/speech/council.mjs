// Council is a recorded four-question debate. Language is portable. Standing
// is political capital and stays with the four districts. Only the signed
// result and promises made aloud survive a withdrawal.
import {names,modes,seats,detail,span,sign,projection,fluency,knownAs} from './voice.mjs'
import {cases,jobs,planks,resultKey,result,convert} from './rooms.mjs'
export const room=c=>cases.findIndex(q=>q.at===c.at)
const council='Floor of the meeting'
const deal='Terms of settlement'
const point='Points of order'
const more='Before the division'
const cross='Cross-question'
const pledge='Promises'
const jobsHere=['speechRoom','speechAlms','speechGate','speechChamber']
export const location=k=>jobsHere[k]
const sponsor=(k,i)=>cases[k].motions[i][1]
const requireNames=(k,i)=>names[sponsor(k,i)]
const signers=(d,v=d.votes)=>seats.filter(i=>v[i]>=d.goal[i])
const enough=(d,i)=>signers(d).includes(sponsor(d.k,i))&&signers(d).length>=3
const count=(d,n)=>d.lines.filter(i=>i===n).length
function addVotes(d,delta){
  d.votes=d.votes.map((v,i)=>v+delta[i])
}
export function standing(c,delta){
  const f=c.f
  f.trust=f.trust.map((v,i)=>span(v+delta[i],-3,3))
}
const owed = f=>f.debts.map((p,i)=>p?.state==='open'?i:-1).filter(i=>i>=0)
export const promised=(c,i)=>c.f.debts[i]?.state==='open'
export const dueText=c=>owed(c.f).map(i=>jobs[i].name+' · '+(c.f.debts[i].due-c.hour)+'h. '+jobs[i].hint).join(' ')
export function checkDebt(c,a){
  const f=c.f
  for(const i of owed(f)){
    const u=f.debts[i],j=jobs[i]
    if(c.hour<=u.due&&j.act.includes(a.id)){
      u.state='kept'
      c.xp('heart',2)
      c.give('speechToken')
      standing(c,seats.map(k=>k===i?2:0))
      c.log(j.kept+' '+names[i]+' standing +2. A meal token.')
      if(f.floor?.pledge===i)c.log('“Take this back with you.” A receipt signed by the '+names[i].toLowerCase()+'. At the vote they can lend a point of support to another delegation.')
      if(f.debts.every(d=>d?.state==='kept')) c.mark('kept','Kept the word given to every delegation')
    } else if(c.hour>=u.due){
      u.state='broken'
      standing(c,seats.map(k=>k===i?-2:0))
      c.log(j.broken+' A public promise broken. '+names[i]+' standing −2. The hearing will remember.')
      if(f.floor?.pledge===i){
        f.floor.votes[i]-=3
        c.log('Word gets back to the meeting before you do. The '+names[i].toLowerCase()+' withdraw the three points they gave you on trust.')
      }
    }
  }
}
const impact=[
  [[2,0,1,-1],[0,1,-1,2],[-2,0,-1,1]],
  [[1,-1,2,0],[0,2,-1,1],[0,1,-2,0]],
  [[1,0,2,-1],[1,0,-2,2],[-1,0,-3,1]],
  [[1,0,1,-1],[-1,1,-1,2],[0,0,-1,0]]
]
function book(c,k){
  const f=c.f,goal=seats.map(i=>5+Number(k===3)+Number(f.trust[i]<-1))
  const votes=seats.map(i=>span(f.trust[i],-1,2)+Number(knownAs(c,i).length>0)+
    Number(f.visit[k])+Number(f.claims[i]!==null)+Number(f.pact===i))
  const strength=1+Math.min(2,projection(c))+Number(c.rank('heart')>=4)
  f.floor={k,votes,goal,lines:[],given:false,read:false,spoke:false,spend:strength,focus:-1,expert:0,offered:false}
  f.begun[k]=true
  f.menu=''
  c.log(cases[k].open+'\n\nThree delegations must sign, including the sponsor of your motion. You can hear the proposals before you speak and choose between them after the fourth answer. A reply loses a point each time you use the same language again.')
}
const criticism=[
  'There’s a grumble by the wall. “You’ve told us that already. Give the other lot a turn.”',
  'A clerk starts to speak. The person next to him takes his sleeve and he sits down again.',
  'At the near end of the table a pencil stops. The woman holding it nods once and goes back to work.',
  'Two people in the door go out to repeat the argument to the people in the yard.'
]
function resolve(c,i){
  const d=c.f.floor,k=d.k,n=d.lines.length
  const [label,code,line,record]=cases[k].turns[n][2][i]
  const delta=convert(code), repeat=count(d,i)
  delta[i]+=Number(fluency(c,i)>=2)-repeat
  const j=delta.findIndex((v,a)=>a!==i&&v>0)
  if(fluency(c,i)>=3&&j!==-1)delta[j]++
  if(fluency(c,i)===4) delta[i]++
  if(d.focus!==-1)delta[d.focus]++
  if(d.expert===1) for(const m of seats) if(delta[m]<0)delta[m]=0
  return {label,delta,line,record}
}
function answer(c,i) {
  const f=c.f,d=f.floor
  const {delta,line}=resolve(c,i)
  const assent=signers(d)
  addVotes(d,delta)
  const first=signers(d).filter(n=>!assent.includes(n))
  const echo=first.length?first.map(n=>[
    'Marn reaches for the list. “That’ll do me. I can take that back to the gang.”',
    'Brother Cleve slides a white counter out of the cuff of his good coat.',
    'Sima looks round at the two carriers sitting behind her. One puts his thumb up. The other gives the same sign a little lower down.',
    'The clerk looks at the chairman, looks at the paper and makes a small mark in the margin.'
  ][n]).join(' '):criticism[span(delta[i]-1,0,3)]
  c.log('You · “'+line+'”\n\n'+echo+' '+detail(delta)+'.')
  d.lines.push(i)
  d.focus=-1
  d.expert=0
  if(d.lines.length===4){
    c.log('The door opens and the room gets a little cooler. '+signers(d).length+' delegation'+(signers(d).length===1?'':'s')+' ready to sign. '+(enough(d,0)||enough(d,1)?'You have the floor to move a resolution.':'The clerk leaves the book open for late signatures.'))
  }
}
function logMotion(c,k,i) {
  const q=cases[k]
  return i===2?q.settle[1]:q.motions[i][2]+' Sponsor · '+requireNames(k,i)+'.'
}
function agree(c,k,i){
  const q=cases[k],f=c.f,d=f.floor
  f.results[k]=i
  if(d)f.ledger[k]=d.lines.slice()
  f.floor=null
  f.menu=''
  f.begun[k]=true
  const choice=result(k,i)
  const words=i===2?q.settle[2]:'You · “'+q.motions[i][3]+'”\n\n'+q.motions[i][4]
  c.mark(resultKey[k][i],choice)
  c.xp(i===2?'guile':'heart',i===2?1:3)
  if(i!==2){
    c.give('speechToken')
  }
  if(k===0){
    if(i===2)c.give('coin',8)
    else c.give('speechBadge')
  }
  if(k===2){
    if(i===0)c.give('speechRoll')
    if(i===2)c.give('coin',12)
  }
  if(k===3){
    if(i===1)c.give('coin',15)
    if(i!==2) f.charter=[...f.draft]
    f.called=true
  }
  standing(c,impact[k][i])
  c.log(choice+'\n\n'+words+'\n\n'+detail(impact[k][i])+'. '+(f.trades?'Committee rates are on. Pause them at the workshop.':'Activate committee rates at the workshop.'))
  if(k===3){
    for(const p of f.charter||[]) c.log(planks[p][2])
    c.log('The boy who came to put out the lamps has something else for you. A folded blue sheet, served by hand, requiring you to give an account of your actions. The hearing is at the Last Court. Four people you know very well have been summoned too.')
  }
}
function retract(c){
  const d=c.f.floor
  c.f.floor=null
  c.log('You fold your paper and hand the chair a request to adjourn. Your named witnesses and public promises are still on the record. The next meeting will hear the motion from the beginning.'+(d.lines.length===4?' '+cases[d.k].veto:''))
}

export function debateScene(c){
  const f=c.f,d=f.floor
  if(!d||d.k!==room(c)) return
  const n=d.lines.length,turn=cases[d.k].turns[n]
  return (turn?turn[0]+' · '+turn[1]:'Choose a motion. The sponsor and at least two others must sign.')+'\n\n'+seats.map(i=>names[i]+' '+d.votes[i]+'/'+d.goal[i]+(signers(d).includes(i)?' ✓':'')).join(' · ')+
    '\n\n'+(n===4?'Division':(n+1)+'/4')+' · '+d.spend+' voice'+(d.focus===-1?'':' · facing '+names[d.focus])+(d.expert?' · objection entered':'')+
    '\n'+cases[d.k].motions.map(([m,i])=>m+' · '+names[i]).join(' / ')
}
function offer(c,i) {
  const d=c.f.floor,j=jobs[i]
  c.f.debts[i]={state:'open',due:c.hour+j.days*24}
  d.offered=true
  d.pledge=i
  d.votes[i]+=3
  c.log('You · “'+j.say+'”\n\n'+j.hint+' You have '+j.days+' days. '+names[i]+' +3 now. You can leave to do the work and return without adjourning. Keep your word before the vote and they can lend a point to another delegation. Break it and they withdraw their three points. You also lose 2 standing.')
}
// A receipt belongs to the debate where the promise was made. Lending
// can cost the original signature, even if it wins the sponsor.
function receipt(c,add){
  const d=c.f.floor,i=d.pledge
  if(d.lent||c.f.debts[i]?.state!=='kept')return
  const report=[
    '“We had to take a tuck in the apron.” Marn shows them the crooked seam. “Who do you think was wearing it?”',
    'Cleve has brought the dirty plates. “You’ll have to excuse me going home early. It’s my turn to wash.”',
    '“I sent the answer on to my brother,” says Sima. “He sent it back. He wanted you to see the date.”',
    'Holt unfolds the receipt. “I’ll swear to this one. Be a kindness if you’d put your name just under mine.”'
  ]
  for(const j of seats)if(j!==i&&d.votes[j]<d.goal[j]){
    const risk=d.votes[i]===d.goal[i]?' You’ll lose the '+names[i].toLowerCase()+' signature.':''
    add('vouch'+j,'Show the receipt to the '+names[j].toLowerCase(),{group:more,hours:0,
      hint:names[i]+' −1 · '+names[j]+' +1. Once this vote.'+risk},()=>{
      d.votes[i]--;d.votes[j]++;d.lent=true
      c.log(report[i]+' Someone from the '+names[i].toLowerCase()+' benches crosses the room to sit with the '+names[j].toLowerCase()+'. '+names[i]+' −1 · '+names[j]+' +1.')
    })
  }
}
function intervention(c,add){
  const f=c.f,d=f.floor,k=d.k
  if(!d.offered) for(const i of seats) if(!f.debts[i]) add('promise'+i,'Pledge · '+jobs[i].name,{group:pledge,hours:0,
    hint:names[i]+' +3 now. '+jobs[i].hint+' '+jobs[i].days+' days. Keep it before the vote to lend 1 support. Breaking it costs standing and may be read out later.'},()=>offer(c,i))
  if(f.proofs[k]&&!d.given){
    const [name,read,risk]=cases[k].evidence
    const offerProof=mask=>{
      c.log(read+'\n\n'+(mask?'You read it without the names. A few voices at the back want to know who supplied it.':risk+' '+cases[k].loss))
      d.given=true
      if(!mask) {
        f.exposed[k]=true
        f.proofs[k]=false
        standing(c,seats.map(n=>n===k?-1:0))
      }
      addVotes(d,seats.map(()=>mask?1:2))
    }
    add('cover','Withhold the witness’s name',{group:point,hours:0,hint:name+'. Every delegation +1. Protect your source.'},()=>offerProof(true))
    add('name','Put the original in evidence',{group:point,hours:0,hint:name+'. All +2. The source will face reprisals. Lose 1 '+names[k]+' standing. This evidence can only be named once.'},()=>offerProof(false))
  }
  if(!d.spoke&&f.claims.some(n=>n!==null)){
    for(const i of seats) if(f.claims[i]!==null){
      add('cite'+i,'Describe your work · '+names[i],{group:'First-hand knowledge',hours:0,hint:claimLines[i][f.claims[i]]+' '+names[i]+' +2, others +1 with Heart 4.'},()=>{
        d.spoke=true
        addVotes(d,seats.map(j=>i===j?2:Number(c.rank('heart')>=4)))
        c.log('You · “'+claimLines[i][f.claims[i]]+'”\n\n“That’s so,” someone says, very distinctly. The clerk looks up.')
      })
    }
  }
  if(!d.read){
    add('cite','Ask for the last minute',{group:point,hours:0,hint:'Spend 1 voice to give the weakest delegation 2 support. Free with Lore 4 or Focus 2.',
      disabled:!d.spend&&c.rank('lore')<4&&c.trait('focus')<2?'No voice left.':''},()=>{
      d.read=true
      if(c.rank('lore')<4&&c.trait('focus')<2)d.spend--
      const loss=d.votes.map((v,i)=>v-d.goal[i])
      const i=loss.indexOf(Math.min(...loss))
      d.votes[i]+=2
      c.log('The last part has to be read three times before the mistake is generally understood. It costs the clerk a new sheet of paper. '+names[i]+' +2.')
    })
  }
}
export function debate(c,add){
  const f=c.f,d=f.floor,k=d.k
  if(room(c)===k) {
    if(d.lines.length<4) {
      for(const i of seats){
        const {label,delta,line,record}=resolve(c,i)
        add('say'+i,label+' · '+modes[i],{group:council,hours:0,hint:'“'+line+'” '+detail(delta)+(record?' · On the record at the final hearing.':'')},()=>answer(c,i))
      }
      if(d.focus===-1&&d.spend) for(const i of seats) add('face'+i,'Face the '+names[i].toLowerCase(),{hours:0,group:cross,hint:'Spend 1 voice for +1 here on the next answer.'},()=>{
        d.spend--
        d.focus=i
        c.log('You step out from behind the chair and turn to the '+names[i].toLowerCase()+'. For the next few moments they’ll hear you clearly.')
      })
      if(!d.expert&&c.rank('guile')>=3&&d.spend) add('object','Rephrase the question',{group:cross,hours:0,hint:'Spend 1 voice. Prevent negative reactions to your next answer.'},()=>{
        d.expert=1
        d.spend--
        c.log('You ask to have the implied charge struck out. “I will answer what was asked.”')
      })
    } else {
      receipt(c,add)
      for(let i=0;i<2;i++) add('resolve'+i,cases[k].motions[i][0],{group:deal,hours:1,hint:logMotion(c,k,i)+' Permanent. '+detail(impact[k][i])+'. Rates available through the workshop.',
        disabled:enough(d,i)?'':'Win three including '+requireNames(k,i)+'.'},()=>agree(c,k,i))
    }
    intervention(c,add)
    add('motions','Read the two proposals',{group:point,hours:0},()=>c.log(cases[k].motions.map((m,i)=>m[0]+'. '+logMotion(c,k,i)+'\n“'+m[3]+'”').join('\n\n')))
  }
  add('adjourn','Adjourn the debate',{group:point,hours:0,hint:'Restart later. Public promises and exposed names stay on record.'},()=>retract(c))
}

// Store the variant number, not a copy of a repeated dialogue string.
export const claimLines=[
  ['I spent a turn setting up the slip. They had the line out while it was still dark.','I’ve worked for a piece rate. A loose belt can cost you your dinner.','I know what it costs to work in water. A pair of good boots every season, for a start.'],
  ['I was on the oven. We set extra dough out every day. It went before the bread we sold.','I’ve handed down a plate to somebody who hadn’t eaten that day. We didn’t have to know what he believed.','I held a hand while they took a bandage off. There’s no such thing as a stranger after that.'],
  ['I’ve taken a letter over that road on foot. Try it once with a child.','I’ve stood up in a room and asked people to believe somebody they’d never met. You have to get the little things right.','I can tell you exactly where that line runs. It crosses a house twice.','I wrote out the fire notice in both languages. One lot knew they could take a bucket. The others thought they had to wait for the watch.'],
  ['I paid for the paper we’re using. I can show you the bill.','I’ve had to persuade a clerk to enter something against the interest of his employer. He asked me to stay till he got home.','I’ve seen what a correction costs in a printed paper. It’s less than a lie costs the people who read it.','Holt made me put a date on every slip in my book. You can see down to the day when the money ran out.']
]
export function experience(c,a) {
  const f=c.f,id=a.id
  const jobs=[
    [['speech:rig'],['spin','silk:run1','silk:run3','ore','oil'],['fish','salt']],
    [['bake'],['silk:soup','speech:mealRun','stage:resident'],['kin:aid','speech:dress']],
    [['deliver'],['stage:open','song:perform'],['atlas:finish','atlas:mapvine'],['speech:sign']],
    [['buy:ink'],['heist:trial','bar:join'],['press:defend','press:job','stage:print'],['speech:audit']]
  ]
  for(const i of seats) if(f.claims[i]===null){
    const j=jobs[i].findIndex(ids=>ids.includes(id))
    if(j!==-1) {
      f.claims[i]=j
      c.log('First-hand knowledge for the '+names[i].toLowerCase()+' · “'+claimLines[i][j]+'”')
    }
  }
}

export function address(c,add,k){
  const f=c.f,q=cases[k]
  if(k<0||f.results[k]!==null)return
  if(k===3&&f.stoppage){
    add('stopped','Ask about the ferry',{group:council,hours:0},()=>c.log('Marn is still on the slip. Settle the stoppage at the Orr before electing the chair.'))
    return
  }
  if(k===3&&f.results.slice(0,3).includes(null)){
    add('order','Ask about the valley election',{group:council,hours:0,hint:'Settle the three local disputes first.'},()=>{
      c.log('“The office will take the roll when we have the accounts of the ferry, the kitchen and the gate. I’m still waiting on '+cases.slice(0,3).filter((_,i)=>f.results[i]===null).map(u=>u.title).join(', ')+'. ”')
    })
    return
  }
  if(k===3){
    planks.forEach(([name,hint],i)=>{
      const picked=f.draft.includes(i)
      add('plank'+i,(picked?'Strike · ':'Include · ')+name,{group:'Two instructions',hours:0,hint,disabled:!picked&&f.draft.length===2?'Strike an instruction first.':''},()=>{
        if(picked)f.draft.splice(f.draft.indexOf(i),1)
        else f.draft.push(i)
        c.log('Before the chair · '+(f.draft.map(i=>planks[i][0]).join(' and ')||'two blank spaces')+'.')
      })
    })
  }
  if(!f.visit[k]) add('listen','Meet the people outside',{group:council,hint:'Start the debate with +1 in every delegation.'},()=>{
    f.visit[k]=true
    c.log(q.brief)
    c.xp('heart')
  })
  if(!f.proofs[k]&&!f.exposed[k]) add('proof','Trace the paper trail',{group:council,hours:c.rank('lore')>=3?1:3,hint:'Gather evidence. You decide whether to protect the source.'},()=>{
    f.proofs[k]=true
    c.log(q.evidence[0]+'. '+q.evidence[2]+' Ask for leave to read it with the name covered if you’d rather keep the source safe.')
    c.xp('lore',2)
  })
  add('floor','Take the floor · '+q.title,{group:council,hours:2,hint:'Answer four questions. Three delegations must sign. Read both proposals inside. You may adjourn.',
    disabled:k===3&&f.draft.length<2?'Choose two instructions first.':''},()=>book(c,k))
  add('privateSettle',q.settle[0],{group:deal,hours:1,cost:k===1?{coin:6}:{},hint:q.settle[1]+' Ends this dispute permanently. '+detail(impact[k][2])+'.'},()=>agree(c,k,2))
}
