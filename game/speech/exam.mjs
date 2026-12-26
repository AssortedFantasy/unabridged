import {names,seats,sign} from './voice.mjs'
import {standing} from './council.mjs'
import {cases,result} from './rooms.mjs'

// Each petitioner has an interest even if you won the earlier votes. The
// question is what the advocate was entitled to do in the clients’ names.
const file=[
  {
    name:'Mary Harrow',headline:'Who spoke for Harrow?',
    account:[
      '“You say you won a day. I came to ask for five men and a boat hook. You made my husband’s last hour worth two pennies and now you’re looking at me as if I ought to be pleased.”',
      '“They put the names down in the evening. My husband was never there in the evening. He was on the other side of the water fetching the men who take the names.”',
      '“A man brought me this paper. There’s something on it about ‘full satisfaction’. I wanted to see the person who agreed that on my behalf.”'
    ],
    proof:'You lay out the orders to keep the lower boat free for the search. Mary runs the end of her finger over the dates, pressing quite hard on the last one.',
    own:'“I never asked you what you wanted the first night. I thought I knew. I hadn’t any business thinking that.”',
    blame:'“It was for Marn to put requests to me. I acted on what she chose to tell me.”',
    remedy:'A memorial morning at the ferry. Mary has the names of the boat crew cut into the steps where the water will take them first.',
    cost:{wood:1,rope:1}
  },{
    name:'Sister Ane',headline:'A question of consent',
    account:[
      '“They took my kitchen over on Tuesday. On Wednesday I had to ask a clerk for permission to go in for a nightdress I’d left on a peg.”',
      '“A call at home. You’ve been in this business long enough to know what happens when a man in a black coat stops at a person’s house and puts a mark on a piece of paper.”',
      '“Six little parcels bought off the books. In the annual return they’ll think we had a good enough winter to carry a surplus. I’ve put my name to a lie.”'
    ],
    proof:'The kitchen book is brought up, still smelling faintly of fat. The woman at the scales has written down every refusal and what was offered in its place. The clerk takes a new nib.',
    own:'“There’s a woman at a door, thinking what she ought to say to get her little bit of food. My share in that is mine.”',
    blame:'“I had Brother Cleve’s assurance that nobody would know what went on at the doorstep. There is the man you want.”',
    remedy:'Ane and the woman at the scales make a private cupboard by the road. A person can leave a little for the next one. It’s empty most mornings and kept very clean.',
    cost:{bread:3}
  },{
    name:'Cor Darr',headline:'What happened to the child?',
    account:[
      '“We kept our house all right. The boy who came out of those kennels has to go to the top of the road every morning till the watch is done asking him questions. Could you tell me the last day he has to do it?”',
      '“His father had a licence and a place big enough for two in the loft. It took the watch a minute to put him through. He was blue round the mouth by then.”',
      '“I went with the last cart. I put the boy under a rug. There was a woman in the road reaching out for him and we had to go on.”'
    ],
    proof:'A letter in two hands. “We have him with us. He’s eating now. He would like to see the man who said he could have a place at the ferry.” The chairman has it copied into the book, both hands separately.',
    own:'“I was afraid for him. I let that be the last thought I had about him for quite a long time. I could have gone and asked.”',
    blame:'“I had to rely on my interpreter. Miss Darr was much closer to the family than I could ever have been.”',
    remedy:'The boy comes in with a pair of harness straps he’s mended. There is a pay packet for him that night and a bed with the door on his side of it.',
    cost:{cloth:2}
  },{
    name:'Holt’s wife Nel',headline:'The price of the seat',
    account:[
      '“Is there a fare for the person who stays behind? Somebody still has to load the cart. Look at the time the last coach comes in and ask yourself who’s up with the fire.”',
      '“I have the expense book. There’s one entry I’d like the advocate to read out. It seems a good deal of money for folding a paper over and going home.”',
      '“My husband spent a year getting those people into a room. There was money there on the table. What part of it went back to the people who put it there?”'
    ],
    proof:'The allocation for travel is separate. You read the small print about the renewal of a lease. Before you’ve finished the clerk has sent a man to the door to stop Verran leaving.',
    own:'“I was happy enough to take a seat when there was one. I can scarcely tell you now that the expense of it came as a surprise.”',
    blame:'“Will you ask Mr Holt to display the accounts under his own signature? I’m obliged to say that I can’t speak for him.”',
    remedy:'Nel puts the second purse directly into the hands of the woman who keeps the fire. “You don’t have to give me a receipt,” she says, after a moment’s thought.',
    cost:{coin:6}
  }
]
const bench='Public examination'
const repair='Restitution'
const concl='Findings of the court'
const benefits=['the ferry agreement on day wages','the parish food agreement','the travellers’ market discounts','both instructions from Lorn']
const service=[
  ['Walk the bank with Mary','Mary carries a paper bag of little brass hooks. She makes you stop at every stair and scratch an arrow into the stone to show the way to the lower boat. At the last stair she takes your hand to steady it.'],
  ['Take Ane’s turn at the hatch','You slide the bowls through the hatch. After the first hour you stop trying to see who takes them. By the end of the evening you can tell by the sound which ones will come back for seconds.'],
  ['Escort Cor’s boy past the watch','On the first circuit of the yard he holds your hand. On the second he goes ahead with his tools. At dusk the watch insist on taking a description of the fellow hanging about. The boy dictates yours.'],
  ['Tend the fire for Nel','“You’ll have to listen for the slow one.” The last coach is very late. In the small hours you hear it come down the hill, one light tap among the heavier ones. The woman who usually keeps the fire comes off it in her best coat.']
]
function quote(f,k){
  const row=f.ledger[k]
  if(!row?.length)return ''
  const lines=row.map((i,j)=>cases[k].turns[j][2][i])
  const spoken=lines.find(p=>p[3])||lines[lines.length-1]
  return 'The clerk reads your words · “'+spoken[2]+'”'
}
function charge(f,k){
  const row=f.ledger[k]
  // A private settlement has no transcript. Its surcharge still applies.
  const marked=row?.some((i,j)=>cases[k].turns[j][2][i][3]===1)??false
  return 1+Number(f.results[k]===2)+Number(f.exposed[k]&&!f.fixed[k])+Number(f.debts[k]?.state==='broken')+
    Number(f.trust[k]<0)+Number(marked&&f.results[k]===1)
}
// Earlier private files could save an invalid balance as null.
const minutes=f=>Number.isFinite(f.minutes)?f.minutes:0
const missed=(f,k)=>k===0&&f.shiftLog&&!f.shiftLog.includes(8)
const needsMary=(f,k)=>missed(f,k)&&!f.relief[0]
function testimony(f,k){
  const q=file[k]
  const lines=[q.name+' · '+q.account[f.results[k]],quote(f,k)]
  if(k===0&&f.shiftLog)lines.push(missed(f,k)?
    f.relief[0]?'“I have the names now. We sat on the steps and wrote them down together.”':'“You had the slip that day. When the coat went under I was still waiting on the bank.”':
    'Mary sets a pencil and a halfpenny on the table. “What they found in the lining. It cost you a crossing to bring me those. You have my thanks for it.”')
  return lines.filter(Boolean).join('\n\n')
}
const costOf=(c,k)=>Math.max(0,charge(c.f,k)+2-support(c,k))
function support(c,k){
  const f=c.f
  return Number(f.claims[k]!==null)+Number(f.debts[k]?.state==='kept')+Number(f.visit[k])+Number(f.proofs[k])+
    Number(f.trust[k]>=2)+Number(f.fixed[k]||f.relief[k])+Number(k===0&&f.finding==='partners')+
    Number(c.done('stage:report'+k))+Number(k===0&&!!f.shiftLog?.includes(8))
}
function atCourt(c){return c.at==='speechInquiry'}
const next=f=>f.examination.filter(r=>r===null)
const paid=f=>f.examination.filter(r=>r==='admit').length
const betrayed=f=>f.examination.filter(r=>r==='pass').length
const identified=f=>f.exposed.filter((v,i)=>v&&!f.fixed[i]).length
const legal=c=>c.done('bar:admitted')||c.done('press:appeal')||c.done('heist:trial')||c.has('speechBook')
const broken=f=>f.debts.filter(p=>p?.state==='broken').length
function classify(f){
  if(betrayed(f)>1||broken(f)+identified(f)+Number(f.finding==='lockout')>=3)return 'barred'
  if(betrayed(f)||identified(f)||broken(f))return 'factor'
  if(paid(f)>0)return 'visitor'
  return 'delegate'
}
const outcomes={
  barred:['Removed from the roll','The order says you may still speak for yourself. All the other names have been cut from your warrant. Nobody so much as moves when the clerk asks if anybody wishes to object.\n\nThat night Marn comes to the room and takes away the chair you used to sit in. In the morning you see she’s put it outside under the eaves. There’s a woman sitting on it with a letter in her hand. She asks if you know how to read.',
    'Lose committee discounts and wages. Four local acts of restitution restore access, except to agreements from delegations you blamed.'],
  factor:['Retained by the factors','In the passage a man you never saw before says he’s been following your career for some time. “We can put you where you’d have the benefit of your abilities,” he says. You find yourself looking past him at the open door. None of the people you came with are left in the room.',
    'Take a factor’s papers and 18 coin. The delegations you blamed will have no further dealings with you.'],
  visitor:['Visitor to the four districts','Four times the judge makes you give the hours at which a person may call on you without an appointment. “You see,” she says, “it’s very well to accept responsibility. I want them to know where to take it.”',
    'You get a mutual aid pin. Each admission carries a personal obligation to make restitution.'],
  delegate:['Elected speaker of the day committee','The clerk closes the book with an apology for having to read so much of it aloud. You wait for him to carry it away.\n\n“It goes with the office,” he says, pushing it across to you.\n\nMary Harrow is first through the door. “I’m told they’ve put you in charge,” she says. “You’ll have to see me now.” She pulls up a chair. You open the book at the first clean page.',
    'Keep the original minutes. With committee rates active, every fourth day job earns a meal token.']
}
function judgment(c){
  const f=c.f,kind=classify(f)
  f.verdict=kind
  c.mark(kind,outcomes[kind][0])
  c.xp('lore',3)
  if(kind==='barred'){
    f.trades=false
  }
  if(kind==='visitor')c.give('speechPin')
  if(kind==='delegate')c.give('speechDocket')
  if(kind==='factor'){
    c.give('coin',18)
    c.give('speechBrief')
  }
  c.log(outcomes[kind].join('\n\n'))
  if(kind==='barred')readmit(c)
}
function readmit(c){
  const f=c.f
  if(f.restored||!f.relief.every(Boolean))return
  f.restored=true
  c.log('A note in the hand of the clerk. “At the request of four households the order of removal has been struck from the book.” Down one side, where he usually tries a new nib, somebody has written “We kept your chair.”\n\nYou can switch committee rates back on at the workshop. Any delegation you blamed still refuses you its terms.')
  c.mark('back','Earned readmission to the day committee')
}
function reply(c,k,a) {
  const f=c.f,q=file[k]
  f.examination[k]=a
  f.minutes=minutes(f)
  if(a==='prove') {
    f.minutes-=costOf(c,k)
    c.log(missed(f,k)?'You lay the list from the memorial steps beside the manifest. A space next to Harrow’s name records the tide at which the coat went under. Mary asks the clerk to leave that space in the copy.':q.proof)
  }
  if(a==='admit'){
    f.minutes++
    c.log('You · '+q.own+'\n\n'+(f.relief[k]?'The chair reads out the receipt for the help already given.':'The chair records a personal undertaking to make good.')+' The next witness can come in a little early. One extra minute.')
  }
  if(a==='pass'){
    f.minutes+=2
    standing(c,seats.map(i=>i===k?-6:0))
    c.log('You · '+q.blame+'\n\nThe attendant turns the person you named round to face the public seats. Two more minutes left for you. The '+names[k].toLowerCase()+' delegation walks out. They strike your name from '+benefits[k]+'.')
  }
  f.query=-1
}
export function examScene(c) {
  const f=c.f
  if(!atCourt(c))return
  if(!f.called)return 'The hearing will be called after the election in Lorn.'
  if(f.verdict)return outcomes[f.verdict][0]+'. '+(f.restored?'Your name has been put back on the roll.':outcomes[f.verdict][2])
  if(!f.heard)return 'A public account of the valley meetings. You will have '+(3+Number(legal(c))+Number(c.rank('lore')>=4)+Number(c.trait('focus')>=2))+' minutes for exhibits. Legal experience or a bound account book, Lore 4 and Focus 2 each give another minute.'
  const k=f.query
  return (k<0?'Four files · '+next(f).length+' unanswered':testimony(f,k))+
    '\n\n'+minutes(f)+' minutes · '+paid(f)+' admissions · '+betrayed(f)+' shifted burdens · '+broken(f)+' broken promises · '+identified(f)+' exposed without help.'
}
export function examine(c,add){
  const f=c.f
  if(!atCourt(c)||!f.called||f.verdict)return
  if(!f.heard){
    add('hear','Open the public examination',{group:bench,hours:2,hint:'You may visit witnesses before replying. Your answers are permanent.'},()=>{
      f.heard=true
      f.minutes=3+Number(legal(c))+Number(c.rank('lore')>=4)+Number(c.trait('focus')>=2)
      c.log('The chairman has a bundle of the slips you sent out to call the first meeting. She has a loaf of bread, too, which she puts on the table. “This is what an hour’s work here will buy you. I propose to keep looking at it as we go through the evidence.”')
    })
    return
  }
  if(!next(f).length){
    const kind=classify(f)
    add('judgment','Ask for judgment · '+outcomes[kind][0],{group:concl,hint:outcomes[kind][2],
      disabled:f.debts.some(u=>u?.state==='open')?'Settle your outstanding promises first.':''},()=>judgment(c))
    return
  }
  const k=f.query
  if(k<0){
    file.forEach((q,i)=>{
      if(f.examination[i]!==null)return
      add('file'+i,q.headline,{group:bench,hours:0,hint:result(i,f.results[i])+'. '+(needsMary(f,i)?'Mary needs a memorial at the ferry before you can offer proof.':'Proof costs '+costOf(c,i)+' minutes.')},()=>{
        f.query=i
        c.log(testimony(f,i))
      })
    })
    return
  }
  const cost=costOf(c,k),q=file[k]
  add('prove','Put the evidence in',{group:bench,hours:0,hint:cost+' minutes. Local visits, sources, first-hand work, kept promises, standing and restitution can reduce the cost.',
    disabled:needsMary(f,k)?'The search party never crossed. Make restitution at the ferry speaking room with wood and rope.':cost>minutes(f)?'Not enough time. Hear another file or visit the district.':''},()=>reply(c,k,'prove'))
  add('admit','Accept responsibility',{group:bench,hours:0,hint:q.own+(f.relief[k]?' Restitution already made.':' Suspend your access to '+benefits[k]+' until restitution.')+' Gain one minute.'},()=>reply(c,k,'admit'))
  add('pass','Shift the burden',{group:bench,hours:0,hint:q.blame+' Lose your access to '+benefits[k]+' permanently. Gain two minutes. Shifting twice costs your place.'},()=>reply(c,k,'pass'))
  add('close','Set this file aside',{group:bench,hours:0,hint:'Come back to this question later.'},()=>{
    f.query=-1
    c.log('You ask the attendant to keep a finger in the book.')
  })
}
export function makeGood(c,add,k){
  const f=c.f
  if(k<0)return
  if(f.exposed[k]&&!f.fixed[k])add('source','Find a place for your witness',{cost:{coin:5},group:repair,hours:3,hint:'Repair some of the damage of naming a source.'},()=>{
    f.fixed[k]=true
    standing(c,seats.map(i=>i===k?1:0))
    c.log(cases[k].amends)
  })
  if(!f.called||f.relief[k]||(f.verdict&&f.verdict!=='barred'&&f.examination[k]==='pass'))return
  const settle=line=>{
    f.relief[k]=true
    c.xp('heart',2)
    standing(c,seats.map(i=>i===k?1:0))
    c.log(line+(f.examination[k]==='admit'?' Your name goes back on the local list.':''))
    if(f.verdict==='barred')readmit(c)
  }
  add('relief','Make restitution · '+file[k].name,{cost:file[k].cost,hours:3,group:repair,hint:file[k].remedy},()=>settle(file[k].remedy))
  if(f.examination[k]==='admit')add('serve',service[k][0],{hours:8,group:repair,
    hint:'Work off your undertaking in person. Counts as restitution without supplies.'},()=>settle(service[k][1]))
}
export function fileName(i){return file[i].name}
