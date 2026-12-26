// The probate bench is separate from the Eight and from the Wages Office.
// Holder indices Agnes, Will, Jory, Salt. Lands Tower, Mill, Garden, Quay.
// The matching is always reconstructed from the draft and public evidence.
// A sealed return fixes the awards even if evidence is later discovered.
export const desk='barReturn'
export const manors=['barBeacon','barWheel','barGarth','barLanding']
export const lands=['The Beacon','Flood Mill','The Garth','Salt Quay']
export const names=['Agnes','Will','Jory','Salt']
export const labels=['first','second','third','last']
export const people=[
  {full:'Agnes Twelve, the widow',age:69,wants:[2,0,3,1],
    plea:'“I want the place she is buried in. Among other things I would like to know roughly where I am going to be buried myself.” Agnes has brought her own chair and a jug of pear wine big enough for the bench.',
    strength:'Reinforce any bank by two feet for the whole flood.',
    paid:'Agnes pours a second cup of wine. She sets it down on the arm of her chair. For a moment you can almost see the hand that reaches for it.',
    hurt:'“You have given me the better part of a kingdom,” says Agnes. “I should like permission to go and sit in a corner of it, now and again.”'},
  {full:'Will Grey, the foster son',age:17,wants:[0,1,2,3],
    plea:'“We used to sit in that big window and drop stones. I counted to ten each time. She said one was the time you had to be afraid and the rest was all yours to do what you liked with.” He has a pocketful of little stones.',
    strength:'Run a siphon between any two places, up to four feet.',
    paid:'Will puts the little stones down in a ring like the walls of a new town. He moves one to make a gate.',
    hurt:'Will rubs out the line of his name with a thumb. It comes up black. “I thought I would be her son in the morning, too.”'},
  {full:'Jory Clay, reeve of the guild',age:33,wants:[1,0,2,3],
    plea:'“The eldest of the guild died at his post last week. There is room for his daughters to work there and I have made them both aprons.” Jory turns out a small sample of the linen. “Feel the weight of that.”',
    strength:'Work the pumps. Drain three feet from the guild holding.',
    paid:'“Both girls start on Monday.” Jory runs a length of linen down the table and with a stroke of the pen turns it into a deed.',
    hurt:'Jory measures the width of the grant with two fingers. “How much would it cost to rent this bit back to us?”'},
  {full:'Admiral Salt, the natural daughter',age:51,wants:[0,1,2,3],
    plea:'“She got me when she was eight years younger than I am now. She put me aboard at twelve and I never saw her out of uniform again.” “Give me anything on dry land.” On the table between you Salt lays an old woman’s slipper.',
    strength:'Open the outer gates. Drain three feet at the Beacon or Salt Quay.',
    paid:'Salt keeps the slipper. “You can have the family bible, lad,” she tells Will. “I have the bit with all the names in.”',
    hurt:'The admiral gets up to go. A whole row of sailors, most of them at least as old as she is, rise with her.'}
]
export const homes=[
  ['The Beacon','The river comes in under the tower in a white rush. At the foot of the tower is a door with a very small step down to the water. At the top is a mirror as big as a house.'],
  ['Flood Mill','Its wheels turn in opposite directions. A boy lies on the floor with his eye at a knothole, watching a field mouse make its way home across one of the great shafts.'],
  ['The Garth','Long grass and little yellow pears. There is a pear tree on every grave. The name of the woman who planted the orchard is missing from the row of slate tablets.'],
  ['Salt Quay','A row of lighters is tied up under a black and gold flag. The packet for the sea lies alongside, steam coming from her eyes.']
]
export const propertyPlaces=Object.fromEntries(manors.map((id,i)=>[id,{name:homes[i][0],links:[desk],desc:homes[i][1]}]))
export const standards=['Family','Possession','Need','Seniority','Ballot']
const priority=[
  // Nearest kin under the local entail for command, guild, home and sea.
  [[3,1,0,2],[1,0,3,2],[0,3,1,2],[3,0,1,2]],
  [[1,3,2,0],[2,1,0,3],[2,0,1,3],[3,2,1,0]],
  [[2,1,0,3],[1,2,3,0],[1,0,2,3],[0,2,3,1]],
  Array.from({length:4},()=>[0,3,2,1]),
  [[1,2,0,3],[3,2,1,0],[0,1,3,2],[2,3,0,1]]
]
export const reason=[
  'Local custom gives blood the command, the foster line the guild and the spouse the house.',
  'The steward counted nights under each roof. Locked doors count against the landlord.',
  'The paupers’ jury has ranked the losses from an eviction. They count a whole guild as one household.',
  'The oldest claimant has priority. The clerk has verified every birthday with the person who attended the birth.',
  'For the first time the people within the four boundaries get to vote. The returning officer has large ears and a good memory.'
]
export const view=(a,list=names)=>a.map(i=>list[i]).join(' › ')
export const ranks=(r,i)=>priority[r][i]
export function award(draft,reverse=false){
  // Deferred acceptance, one suitor at a time. Reversing the desks lets
  // holdings propose. In either orientation a displaced suitor retries.
  const owns=[-1,-1,-1,-1],next=[0,0,0,0],queue=[0,1,2,3],history=[]
  const estates=draft.map((r,i)=>ranks(r,i)), wishes=people.map(p=>p.wants)
  const [asks,holds,a,b]=reverse?[estates,wishes,lands,names]:[wishes,estates,names,lands]
  while(queue.length){
    const i=queue.shift(),j=asks[i][next[i]++],other=owns[j]
    if(other<0||holds[j].indexOf(i)<holds[j].indexOf(other)){
      owns[j]=i
      history.push(a[i]+' takes '+b[j]+(other>=0?' from '+a[other]:'')+'.')
      if(other>=0)queue.push(other)
    }else{
      queue.push(i);history.push(a[i]+' refused by '+b[j]+'.')
    }
  }
  const winners=reverse?[0,1,2,3].map(i=>owns.indexOf(i)):owns
  return {winners,history,approval:winners.map((p,i)=>3-people[p].wants.indexOf(i))}
}
export const rules=f=>f.draft.map(i=>standards[i]).join(' / ')
export const lines=({winners,approval})=>winners.map((p,i)=>lands[i]+' → '+names[p]+' · '+labels[3-approval[i]]+' choice · '+approval[i]+' writs').join('\n')
export const stat=f=>f.winners.map((p,i)=>lands[i]+' · '+names[p]+' · '+f.writs[i]+' writs').join('\n')
export const ndx=c=>c.f.probate
export const charter=c=>c.done('crown:laws')||c.done('bar:law7')||c.done('bar:register')
export const appeal=c=>c.done('crown:succession')||c.done('bar:law1')||c.done('bar:practice')
export const menu=(add,id,label,group,hint,fn,disabled='')=>add('will'+id,label,{hours:0,group,hint,disabled},fn)
export const official=(c,add,id,label,group,hint,fn,disabled='')=>add('will'+id,label,{hours:1,group,hint,disabled},fn)
export function probateInit(){
  return {phase:0,focus:-1,draft:[0,0,0,0],reverse:false,winners:[],writs:[],visits:[],original:[],bonds:[],boat:false,
    watch:0,levels:[0,0,0,0],banks:[3,3,3,3],used:[],compel:[],breach:[],saved:0,record:[],met:[],toggles:[],findings:[],law:'',aid:false,review:-1}
}
function first(c,add,f){
  official(c,add,'open','Open the will of Duchess Nell','Estate of the Four Gates','Hear the family and draft a law of inheritance. Separate from criminal briefs.',()=>{
    f.phase=1
    c.log('“I leave a piece to each,” reads Eel. “I have told all four that they shall have the best of it. In case of difficulty I refer them to the law.”\n\n“There is no law,” says Spoon. “Her late grace took the book out last week to mend a leak in the mill race.” Kit comes round the table and offers you his seat.')
    c.mark('justice','Sat in judgment at the Court of Three Kings')
  })
}
export function draftScene(c){
  const f=ndx(c),i=f.focus,proposal=award(f.draft,f.reverse)
  if(!f.phase)return 'The old duchess leaves four fiefs and four claimants. Each is sure of getting the best of it. The river outside is rising.'
  return (i<0?'One holding each. '+(f.reverse?'Places offer themselves to their first choice. A person keeps the best offer.':'People bid for their first choice. Each holding keeps the highest claimant under its rule.')+' Anyone displaced tries the next choice. Writs measure consent to flood orders.':
    lands[i]+' · '+standards[f.draft[i]]+' · '+view(ranks(f.draft[i],i))+'\n'+reason[f.draft[i]])+'\n\n'+lines(proposal)+'\n\n'+rules(f)
}
function family(c,add,f){
  people.forEach((p,i)=>menu(add,'hear'+i,p.full+' · '+p.age,'Hear the claimants',view(p.wants,lands)+'. '+p.strength,()=>{
    c.log(p.plea+'\n\n'+view(p.wants,lands)+'. '+p.strength)
  }))
}
export function drafting(c,add){
  const f=ndx(c)
  if(!f.phase)return first(c,add,f)
  const proposal=award(f.draft,f.reverse)
  if(f.focus>=0){
    const i=f.focus
    standards.forEach((s,k)=>{
      const updated=f.draft.slice();updated[i]=k
      const alt=award(updated,f.reverse)
      menu(add,'rule'+k,s+' · '+view(ranks(k,i)),'Priority at '+lands[i],reason[k]+' Award in land order · '+view(alt.winners),()=>{
        f.draft[i]=k;f.focus=-1
        c.log(reason[k]+'\n\n'+lines(alt))
      },k===4&&!c.done('crown:envoy'+i)&&!charter(c)&&!f.visits.includes(i)?'Visit '+lands[i]+' to take the poll.':'')
    })
    menu(add,'back','Leave the rule alone','Draft','',()=>{f.focus=-1;c.log('The clerk turns back a page.')})
    return
  }
  lands.forEach((s,i)=>menu(add,'edit'+i,s+' · '+standards[f.draft[i]],'Change one rule',view(ranks(f.draft[i],i)),()=>{
    f.focus=i;c.log('At '+s+' the present order is '+view(ranks(f.draft[i],i))+'.')
  }))
  menu(add,'trace','Read how the claims moved','Draft','Show every displacement in order.',()=>c.log(proposal.history.join('\n')))
  menu(add,'reverse',f.reverse?'Let claimants bid first':'Let places bid first','Draft','Reverse the two desks. This may change the outcome even under the same law.',()=>{
    f.reverse=!f.reverse;c.log(award(f.draft,f.reverse).history.join('\n'))
  },appeal(c)||f.visits.length>=2?'':'Walk two fiefs, rule on the dead marrying, hear eight cases or witness a royal succession.')
  official(c,add,'seal','Seal the four inheritances','Draft','Final. You can hear each owner at home before the flood. '+proposal.approval.reduce((a,b)=>a+b,0)+' writs in all.',()=>{
    f.phase=2;f.winners=proposal.winners;f.writs=proposal.approval;f.original=f.writs.slice()
    c.log(people.map((p,i)=>p.full+' · '+lands[f.winners.indexOf(i)]+'\n'+(f.writs[f.winners.indexOf(i)]>=2?p.paid:p.hurt)).join('\n\n'))
    c.log('A cup falls off the edge of the table. Through the window you can see the water halfway up the first step. “The heirs are here,” says the ferryman. “Who signs the orders now?”')
    c.mark('return','Divided the lands of Duchess Nell');c.xp('lore',2)
  })
  family(c,add,f)
}
