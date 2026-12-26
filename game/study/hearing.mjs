// The final return. A settlement has four independent terms. Patrons vote
// from the actual terms, professional findings, private promises and deeds.
// No random rolls or automatic reputational costs.
import {ids,courses,title,count,menu} from './common.mjs'
const terms=[
  ['The list',[
    ['open','Print all twenty-seven names',-2,[1,1,-2,1,0,2],
      'Every family can draw against a name. Creditors may use the same list. Open the public reading stalls.'],
    ['kin','Issue household copies',-3,[2,0,2,-1,-1,-1],
      'Give each family a sealed copy only. The costs run high. The wax accounts remain private.'],
    ['shelf','Leave the register in court',0,[-2,2,0,0,1,-1],
      'No public copies. Hire a clerk to read the entries on request.']
  ]],
  ['Who pays',[
    ['rent','Charge the upland rents',6,[-2,1,2,1,1,0],
      'Fund relief from grazings on the old common. A disputed acre will be sold each winter.'],
    ['toll','Restore the river levy',7,[2,1,1,-3,1,-1],
      'Every boat owner contributes. Remission for a boat carrying a body or a midwife.'],
    ['levy','Recover the price of the bad iron',5,[1,-1,1,2,-3,2],
      'Hold the old partnership liable even though it has changed hands.']
  ]],
  ['Distribution',[
    ['coin','Pay arrears in coin',-4,[0,2,-1,2,1,0],
      'Immediate cash payments to the living. Families of the dead must apply to the court.'],
    ['beds','Maintain winter beds',-3,[1,-1,3,0,0,1],
      'Admit anyone with a scar from the lost ward. The young and unmarked will have to wait.'],
    ['repair','Pay for the river stair',-2,[1,1,-1,2,2,0],
      'Replace the stone landing and allow the old quarter to return by water. No individual relief.']
  ]],
  ['Custody',[
    ['families','Elect the surviving households',-1,[2,-2,2,-1,0,1],
      'Let family representatives issue the permits. Mandate ends when the last survivor dies.'],
    ['school','Keep the college responsible',0,[-1,1,0,0,1,2],
      'The college keeps the title deeds. A student must visit each of the six districts every winter.'],
    ['crew','Put the stair under the pilots',0,[0,0,1,2,-1,-2],
      'Turn custody over to river workers. The lower wharf takes the keys of the archive.']
  ]]
]
const district={
  survey:{
    line:'“My mother died in a house the survey says never stood there. I cannot argue with my own licence. I can make you look at it.”',
    town:'steppe',name:'The last fold',pledge:'Pay for a second chain and remeasure the common.',
    item:'rope',report:'A flock comes through the gap before the end peg is in. The men on the other side complain. For the first time you know which side is theirs.',
    reply:{
      coin:'One of the ewes has a fine blue string round her neck. “First thing I bought with my back pay,” says a woman on your side of the gap. She whistles to an ancient grey dog. “Go on after her, there’s a good lad.”',
      beds:'A shepherd pulls up his shirt to show the scar that will get him a place for winter. “Now have a look at the size of the bed I’d need.” He whistles up four dogs.',
      repair:'Bren has an order for twelve fleeces to pack the joints of the new landing. The address for delivery is his mother’s house. He asks to keep the wrapper.'
    },
    object:'stClay',deeds:['atlas:finish','deep:atlas']
  },
  law:{
    line:'“They say an act under colour of authority is a better kind of lie. Half the papers in my office are of that colour.”',
    town:'free',name:'The reading room',pledge:'Send a press proof outside the college.',
    item:'ink',report:'The printer has taken a slip of paper from the drawer. She holds it up to the window to check the light and finds a name on the other side.',
    reply:{
      coin:'“My father. They’re paying me to print the forms I have to fill in to get his wages.” She holds the slip to the light again. “I ought to do a good job of it.”',
      beds:'It belongs to the woman who took her into the ward as a baby. The printer has a bed ticket for her. On the back, in beautiful close-set type, are directions to her own front door.',
      repair:'She sets the name in capitals for a notice of the first sailing. The old ferryman has agreed to come out of retirement if he can have the afternoon boat.'
    },
    object:'stPounce',deeds:['library:editor','press:record','loop:witness']
  },
  ward:{
    line:'“There were twenty-seven households in the room. If there were only twenty beds you can put the difference on my account.”',
    town:'orchard',name:'The unnumbered bed',pledge:'Put a spare quilt by the ward door.',
    item:'cloth',report:'An old carer shows you the marks on the doorpost. The numbered beds were on wheels. The children’s beds were fixed to the floor.',
    reply:{
      coin:'He has brought his first pay packet back here unopened. The joiner wants half of it to take the bedsteads up. He wants the other half to put wheels on.',
      beds:'At the far end of the room a carpenter is taking the legs off a high cot. The girl whose scar got her the bed back is six feet tall.',
      repair:'For the first time in years the carer can get home by boat. He’s taking a cot down to the landing in pieces. His daughter is due any day.'
    },
    object:'stLinen',deeds:['kin:families','library:hospice','core:home']
  },
  tide:{
    line:'“Water came in by the old lock. The landing failed five minutes later. My father waited in the boat. He was paid by the hour.”',
    town:'quay',name:'The mooring',pledge:'Send bread down to the night boat.',
    item:'bread',report:'Along the wharf an apprentice walks the rope through his hands. He keeps one eye on the sky, exactly as Cam showed you.',
    reply:{
      coin:'The paymaster allows Cam’s father three hours for the rescue. The apprentice shows him the knot in the rope that marks high water. Very slowly the paymaster makes the three into an eight.',
      beds:'He puts a loop in the line at the height of a seated man’s shoulders. The night boat has a new duty, carrying people who can’t climb a ladder up to their winter beds.',
      repair:'The first boat comes in hard enough to make you wince. He gets a turn round a new stone post and checks her with a foot to spare. Cam applauds by knocking his iron cuff against the rail.'
    },
    object:'stMud',deeds:['reef:city','deep:river','fen:compact']
  },
  assay:{
    line:'“My brother’s initials are on the end of the broken bolt. A strike of the hammer meant he had weighed it. They told the families it meant he had sworn to its strength.”',
    town:'brass',name:'A bed in the iron row',pledge:'Replace a cracked rail at the counting house.',
    item:'iron',report:'Hale takes the stamp out of his coat pocket. From here the upright looks like a man trying to get his head above water.',
    reply:{
      coin:'His brother’s widow has received a summons to court to claim the arrears. She has asked Hale to go with her and leave the stamp at home.',
      beds:'He has the contract for the winter bedsteads. Every bar bears the weight in pounds, the initials of the tester and the words TRY IT YOURSELF.',
      repair:'Two bolts from the new landing lie in a vice. Hale has been asked to swear to their strength. He offers to break one and let the court watch.'
    },
    object:'stScale',deeds:['logic:charter','vault:union','logic:champion']
  },
  star:{
    line:'“The date of death makes a difference to the wages. There was a payment at noon. Most of the survivors remember seeing the sun go dark first.”',
    town:'clock',name:'Two entries for a girl',pledge:'Keep the lamp lit through a second reading.',
    item:'oil',report:'Ilse finds her two dates on a slate above the operator’s desk. The earlier one has been rubbed out. She asks for a cloth and begins work on the second.',
    reply:{
      coin:'The operator puts two envelopes on the counter. Ilse weighs them in her hands. “Well, whichever of us it was that worked the night shift, they owe her another penny.”',
      beds:'“One of you can have a bed,” says the operator. “Which one shall I put down?” Ilse has rubbed a hole clean through the cloth.',
      repair:'In the space below her name she chalks up the next train with a connection to the river stair. A porter comes over to ask if the line is really open all the way home.'
    },
    object:'stSoot',deeds:['loop:returned','words:graduate','after:raised']
  }
}
const copies={
  open:'The printer runs out of the letter E. Twenty-seven names come off the press. The last six are finished in a clerk’s fine hand.',
  kin:'One by one the old women come up to the grille. Empty spaces in the queue mark the families nobody could find.',
  shelf:'Vera carries the only clean copy upstairs under her arm. She makes a note to have the steps repaired before the winter.'
}
const beneficiaries={
  coin:'The paymaster puts a dish on each step of the stair. Some of the silver has gone black. It still rings true on the stone.',
  beds:'Between the lamps a line of folded beds goes slowly over the hill. Some were brought all the way from the old infirmary.',
  repair:'The first builders arrive before the committee rises. They have been camped on the bank across the river for over a month.'
}
const ready=c=>count(c.f.degrees)>=2
const selected=f=>terms.map(([,list],n)=>list[f.bill[n]])
const facts=c=>{
  const f=c.f,p=selected(f)
  const money=p.reduce((n,row)=>n+row[2],f.capital)
  const people=ids.map((k,i)=>{
    const d=district[k],external=d.deeds.some(mark=>c.done(mark))
    const raw=p.reduce((n,row)=>n+row[3][i],0)
    const qualification=Number(!!f.degrees[k])
    const help=(f.promises[k]?2:0)+Number(external)
    const evidence=Number(f.verdicts.survey==='tenant'&&k==='survey'||f.verdicts.survey==='parish'&&k==='ward')
    const boat=Number(k==='ward'&&['ward','both'].includes(f.verdicts.tide)||k==='tide'&&['mills','both'].includes(f.verdicts.tide))
    const agree=raw+qualification+help+evidence+boat
    return {agree,k,raw,qualification,external,help,evidence,boat}
  })
  return {money,people,votes:people.filter(q=>q.agree>=2).length}
}
const sign=n=>n>0?'+'+n:String(n)
const names=(k)=>courses[k].teacher
export function councilView(c){
  const f=c.f
  if(f.charter){
    const [a,,b]=f.charter
    return [copies[a],beneficiaries[b],
      'Enrolled · '+selected(f).map(row=>row[1]).join(' · '),
      'Follow the copies · '+ids.map(k=>(f.towns[k]?'✓ ':'')+c.place(district[k].town).name).join(', ')+'.',
      'The settlement supports an additional personal inscription. '+(f.charter[3]==='crew'?'Pilots provide a coast passage.':f.charter[3]==='families'?'Family copies confer a permanent point of heart.':'College custody confers a permanent point of lore.')
    ].join('\n\n')
  }
  if(!ready(c))return 'The court will only publish the western return on the authority of two disciplines.'
  const {money,people,votes}=facts(c)
  const roster=people.map(v=>names(v.k)+' '+sign(v.agree)+(v.agree>=2?' for':' against')+
    ' · terms '+sign(v.raw)+(v.qualification?' · licence +1':'')+(v.external?' · prior service +1':'')+(v.evidence?' · survey +1':'')+(v.boat?' · boat receipt +1':'')+(f.promises[v.k]?' · undertaking +2':''))
  const page=f.clause
  if(page!=null){
    const [name,list]=terms[page]
    return [name+' · '+money+' remaining, '+votes+'/6 in favour.',
      'Influence order · '+ids.map(names).join(' / '),
      ...list.map((row,i)=>(i===f.bill[page]?'Selected · ':'')+row[1]+' · fund '+sign(row[2])+'\n'+row[4]+'\nVotes · '+row[3].map(sign).join(' / '))
    ].join('\n\n')
  }
  return [
    'In the last year of the western levy the river broke into the lower infirmary. When the old roads opened, the college counted the dead. It found an empty ward. Six separate accounts still show the rent on twenty-seven beds.',
    'Vote on the return. Each person needs 2 points to assent. Secure four votes, with no deficit. Everything can change until the vote except funds contributed and undertakings given.',
    selected(f).map(([key,name,price],n)=>terms[n][0]+' · '+name+' ('+sign(price)+')').join('\n'),
    'Fund remaining · '+money+'   Contributions · '+f.capital+'   Votes · '+votes+'/6',
    roster.join('\n')
  ].join('\n\n')
}
export function council(c,add){
  const f=c.f
  if(f.charter||!ready(c))return
  const show=menu(add,'Settlement')
  if(f.clause!=null){
    const n=f.clause
    terms[n][1].forEach((row,i)=>show('clause'+i,row[1],row[4],()=>{
      f.bill[n]=i;f.clause=null;c.log(row[4])
    }))
    show('table','Return to the table','Leave the wording unchanged.',()=>{f.clause=null;c.log('The proposal stands.')})
    return
  }
  for(const [i,[name]] of terms.entries())show('article'+i,'Amend · '+name,'Compare the effect on the fund and on every witness.',()=>{
    f.clause=i;c.log('The clerk lays out three alternate wordings.')
  })
  const {money,votes}=facts(c)
  if(f.capital<4)add('pledge','Contribute to the fund',{group:'Settlement',cost:{coin:4},hours:0,hint:'Buy one point of public funds permanently. Up to four.'},()=>{
    f.capital++;c.log('The clerk has you count the coins out once more before you leave them.')
  })
  for(const k of ids){
    const d=district[k],teacher=names(k)
    if(!f.conversed[k])show('hear'+k,'Hear '+teacher,'Read the deposition before making an undertaking.',()=>{
      f.conversed[k]=true;c.log(d.line)
    },'','Depositions')
    else if(!f.promises[k]) add('back'+k,'Undertake for '+teacher,{group:'Undertakings',cost:{[d.item]:1},hint:d.pledge+' Secures two points of assent.'},()=>{
      f.promises[k]=true;c.xp('heart');c.log(d.pledge+' '+teacher+' initials the slip.')
    })
    else show('hear'+k,'Reread '+teacher,'',()=>c.log(d.line),'','Depositions')
  }
  add('vote','Put the settlement to a vote',{group:'Settlement',hours:3,
    disabled:money<0?'Deficit of '+(-money)+'.':votes<4?'Need '+(4-votes)+' more votes.':'',
    hint:'Permanent. Enact the four terms on the table, gain a bound register and another inscription slot.'},()=>{
    f.charter=selected(f).map(row=>row[0])
    c.give('stRegister');c.mark('return','Put the missing households back on the roll')
    c.xp('heart',3);c.xp('lore',2)
    c.log(votes+' hands go up. '+copies[f.charter[0]]+' '+beneficiaries[f.charter[2]])
    c.log('A clerk punches two holes in the back of the book and threads the corrections through. You are asked to carry a copy of the return to six places. The list is in the court record.')
  })
}
export function historyBenefits(c,apply){
  const act=c.f.charter
  if(!act)return
  if(act[3]==='school')apply({lore:1})
  if(act[3]==='families')apply({heart:1})
  if(act[3]==='crew')apply({sail:2})
}
export function legacy(c,add){
  const f=c.f,act=f.charter
  if(!act)return
  const [list,pays,share,custody]=act
  const key=ids.find(k=>district[k].town===c.at)
  if(key&&!f.towns[key]){
    const town=district[key]
    add('copy'+key,'Present the return · '+town.name,{group:'Western return',hint:'Hear the local response. Receive two reagents, one amber and access to the daily allowance here.'},()=>{
      f.towns[key]=true
      c.give(town.object,2);c.give('stAmber')
      c.log(town.report+'\n\n'+town.reply[share])
      if(count(f.towns)===6){
        c.mark('circulation','Traced the scattered survivors of the lower ward')
        c.give('stSilver',3);c.xp('heart',3)
        c.log('Below the twenty-seventh name, in fine blue chalk, a woman has written her daughter’s name and the date of her birth. She asks if the copies will all have to be printed over again. You tell her they will.')
      }
    })
  }
  if(key&&f.towns[key]&&f.dividend!==c.day){
    const choice={coin:['Draw the correction allowance',{coin:7}],beds:['Apply for a night bed',{bread:2,herb:1}],repair:['Use the stone landing',{rope:1,fish:2}]}[share]
    add('allowance',choice[0],{group:'Western return',hint:'Once across all offices per day. '+(share==='beds'?'Full recovery, two bread and a herb.':share==='coin'?'Seven coin.':'One rope and two fish.')},()=>{
      f.dividend=c.day
      if(share==='beds')c.heal(c.maxHp)
      for(const [id,n]of Object.entries(choice[1]))c.give(id,n)
      c.log('The quartermaster countersigns the paper. '+{rent:'A grazier’s red seal on the corner.',levy:'The iron partnership has stamped the receipt in protest.',toll:'The boatmen have paid this month in small change.'}[pays])
    })
  }
  if(custody==='crew'&&['quay','coast','rim','jade'].includes(c.at))for(const id of ['quay','coast','rim','jade'])if(c.at!==id)add('pilot'+id,'Sail under the return to '+c.place(id).name,{group:'Pilotage'},()=>{
    c.move(id);c.log('You show the copy with the pilot’s mark under the custody clause.')
  })
  if(list==='open'&&['market','court','free','ink'].includes(c.at))add('readNames','Read from the public register',{hours:3,group:'Western return',hint:'Earn 5 coin and one ink.'},()=>{
    c.give('coin',5);c.give('ink');c.xp('heart');c.log('At each name you wait for an answer. At the last, you close the book and wait a little longer.')
  })
  if(list==='kin'&&key&&f.towns[key])add('wrap','Make a sealed family copy',{group:'Western return',cost:{ink:1},hint:'Receive two papers of safe conduct.'},()=>{
    c.give('stSheet',2);c.log('You close the slip and sign across the join.')
  })
  if(list==='shelf'&&c.at==='court')add('rollcall','Sit as clerk of requests',{hours:3,group:'Western return',hint:'Earn 6 coin and two Lore experience.'},()=>{
    c.give('coin',6);c.xp('lore',2);c.log('The last request is to read the names out in order of age. It takes an hour to do it properly.')
  })
}
