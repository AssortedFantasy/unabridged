import {weather} from '../weather/climate.mjs'
import {cheer,market,pay,place,start,t,wanted} from './sea.mjs'
import {materials,choices} from '../void/stock.mjs'

// Crew to whom a rescue on the Knife Tide means the loss of a livelihood.
// Outside the main expedition. The register is available on both shores.
const cases=[
  {
    name:'Merri Glass',need:'pay',
    letter:'Dear Master, I have received your letter which informs me of my drowning. I don’t know which woman you sent the money to as I am unmarried. My father would have taken it. Please do not make another payment to this address.',
    file:'Gunner. On the March pay sheet a black cross runs from the box for widow straight into the next man’s name. Next to it, RECEIVED IN PERSON, in a careful schoolroom hand.',
    question:'“It’s my hand. You get your wages if you sign the next sheet too. The one where you’ve drowned. Of course I signed.”',
    outcome:['Merri gets a berth on the public ferry. She asks the master if he plans to have her drowned at the end of the month. He looks horrified. She laughs all the way up the hill.','Merri counts out the money, hesitates and counts it again. “How do I know you’re not going to want it back?”']
  },
  {
    name:'Tannen and Will',need:'a house',
    letter:'These two boys are brothers. They have been put in separate wards on account of stealing from one another. Will would like to make clear that it is only stealing if you don’t put it back.',
    file:'The ship’s orphanage claims for seven children. In the back of the account are seven separate measurements for shoes. They are all the right foot of Tannen Fern.',
    question:'“When the man asked me how many brothers I had I said eight. Will said he could have kept going if he hadn’t had to think up the names. You got a cup of broth for every one.”',
    outcome:['They make their own sign for the shop. TANNEN AND BROTHERS. Over the first week six brothers turn up from neighbouring streets and apply for work.','They walk away with the money in seven different pockets so that they can practise picking one another’s. You make them promise to come back if they need more.']
  },
  {
    name:'Blade No. 2',need:'a voice',
    letter:'There is a person among those turned out by the Navy who has no legal existence. Until we can establish whether this individual is a member of the crew or a piece of equipment, please address correspondence to the undersigned, His Majesty’s Saw Works, Brackenford.',
    file:'The inventory lists two saw blades furnished by the works. Against the second blade somebody has written “Talks when nervous.”',
    question:'“I was fourteen. They had no more places for able seamen. There was a place for an apprentice but I would have had to pay for it. So here I am. Still in very good condition.”',
    outcome:['The judge mends the record. The new name takes up two lines. “Full wages?” asks the clerk. “Full wages,” says the judge, “with an allowance for sharpening.”','Blade signs for the purse with a wavy line like the cut of a saw. It takes you a moment to realise what he has drawn. It is a joke.']
  }
]
const ready=f=>f.wins||f.rescued||f.freed
const rows=f=>cases.map((x,i)=>x.name+' · '+(['uncalled','heard','reinstated','paid'][f.claim[i]])+(f.proofs.includes(i)?' · record found':'')).join('\n')
function visit(c,add){
  const f=c.f
  if(!ready(f))return
  if(c.at==='rim'||c.at==='market'){
    add('claims','Read the sailors’ claims',{hours:0,hint:'Three families from the Knife Tide have lost their names on the payroll.'},()=>{
      f.claimHome=c.at;f.activeCase=-1;c.move('tideClaims')
      c.log(f.called?'The clerk draws a line through yesterday’s date.':'“Are you the one that brought them back?”\n\nThe clerk is on his knees beside a young man trying to find a dry place among the files to put his bare feet. Behind him a whole line of people stand dripping quietly on the floor. “If you’re going to rescue anybody else, would you mind giving us some notice?”')
      f.called=true
    })
  }
  if(!f.called)return
  if(c.at==='tideHarbour'&&!f.proofs.includes(0))add('paybook','Find the gunner’s pay sheet',{hours:2},()=>{
    f.proofs.push(0); c.log(cases[0].file)
  })
  if(c.at==='tideMess'&&!f.proofs.includes(1))add('shoebook','Read the orphanage accounts',{hours:2},()=>{
    f.proofs.push(1); c.log(cases[1].file)
  })
  if(c.at==='quay'&&!f.proofs.includes(2))add('sawbook','Check the manifests for tools',{hours:2},()=>{
    f.proofs.push(2); c.log(cases[2].file)
  })
  if(f.ruling==='collective'&&c.at==='quay'&&f.reliefDay!==c.day)add('dividend','Meet the crew’s purse',{hint:'Daily benefit. Restore a berth and 2 spirit.'},()=>{
    f.reliefDay=c.day;f.stores.bag++;cheer(f,2)
    c.log('You walk along the row of beds. At the last one a man pulls you down by the collar. “You tell the boys,” he says, “I was wrong about the fund.”')
  })
}
function decision(c,i,money){
  const f=c.f
  if(money)pay(f,-3)
  f.claim[i]=money?3:2;f.activeCase=-1
  c.xp(money?'guile':'heart',2)
  c.log(cases[i].outcome[Number(money)])
}
function hearing(c,add){
  const f=c.f,i=f.activeCase
  if(i<0){
    cases.forEach(({name,letter,question},j)=>{
      market(c,add,'case'+j,'Read '+name,()=>{
        f.activeCase=j
        if(!f.claim[j])f.claim[j]=1
        c.log(letter+'\n\n'+question)
        if(!j&&c.past==='cell')c.log('On the schedule of widows you find an impatient little downward stroke where the clerk has run out of room to write the word UNPAID. You know how that was done. Once it was your job to get the month’s figures onto a single sheet. Merri has recognised you. “I knew you’d have been there.”')
        if(!j&&c.past==='siege')c.log('On the schedule of widows, the name of the fellow who relieved you at first light. An excellent sentry. Slept with his hands in his pockets to stop them closing up with the cold. “I know him,” you say, much too loudly. Merri turns round.')
        if(j===1&&c.past==='field')c.log('Before you can stop yourself you turn both bowls upside down to see what the kitchen paid for them. There was a period in your life when it was a matter of professional interest whether a bowl cost more than its contents.')
        if(j===2&&c.past==='mill')c.log('For a bad moment you can see exactly where the boss would have put this boy at the mill. A place behind the saw where the last boy lost two fingers.')
      })
    })
    if(f.claim.every(x=>x>=2)&&!f.ruling){
      const allies=f.claim.filter(x=>x===2).length
      add('collective','Create a sailors’ benefit society',{disabled:allies>=2?'':'Reinstate at least two claimants',hint:'Staff a sick berth daily at Orr Ferry. Receive the sailors’ seal.'},()=>{
        f.ruling='collective';c.give('tideSeal');c.mark('society','Gave the survivors a share in one another’s future')
        c.log('The clerk puts a box with a slit in it by the door. For the first month there is a crowd of people round it watching the money go in. After that most come in on their own, put in a little and go. You never see anyone take anything out. It takes you months to discover that there’s a second door.')
      })
      add('suit','Sue the prize court',{hint:'Receive 18 marks at the cost of your commission and 3 pursuit. Obtain the audit ledger.'},()=>{
        f.ruling='suit';f.letter=false;wanted(f,3);pay(f,18);c.give('tideAudit')
        c.mark('suit','Made the prize court pay for its missing crew')
        c.log('The three cases go forward as one. There is a great flurry of denials, two changes of minister, a letter signed only with a fork in the wax and an offer of settlement. Petty points with a wet finger to the omission of the usual clause forbidding publication. You keep the book.')
      })
    }
    add('leaveClaims','Step out of the registry',{hours:0},()=>{
      c.move(f.claimHome)
      c.log('You leave the door open to let the floor dry.')
    })
    return
  }
  const resolved=f.claim[i]>=2
  market(c,add,'file','Close this file',()=>{f.activeCase=-1;c.log('The clerk steadies the pile.')})
  if(resolved)return
  if(!i&&c.past==='cell'){
    add('admit','Admit your part in the list',{hint:'Reinstate Merri. The audit brings 2 pursuit. By testifying, obtain the other two records.'},()=>{
      c.log('The clerk shakes his head at you very slightly. You keep talking until he puts down his pen. “All right,” he says. “You can stop now.” His voice has gone small and high. “I’ll get the books.”')
      wanted(f,2);f.proofs=[0,1,2];decision(c,i,false)
    })
    add('bribe','Buy back the original sheet',{hint:'Spend 2 marks. Get Merri her wages without exposing the other cases.',disabled:f.chest<2?'Need 2 marks':''},()=>{
      pay(f,-2);c.log('The man comes to the door with it pressed inside a copy of the shipping forecast. He wants to know if the old gang will be at the wake on Friday. For the first time in years it occurs to you that you could go.');decision(c,i,false)
    })
  }
  if(!i&&c.past==='siege')add('sentry','Ask the old sentry to appear',{hours:4,hint:'Reinstate Merri. Earn a favour from the veterans.'},()=>{
    c.log('He arrives still in uniform. “I don’t mind being dead,” he says. “I do mind being down as having married this young lady. I have a wife in the west, and she has a brother.”')
    f.favors.push('Sentry');decision(c,i,false)
  })
  if(i===1&&(c.past==='field'||c.job==='house'))add('ration','Make the kitchen answer for the missing boys',{hint:'Reinstate the brothers. Recover two loaves.'},()=>{
    c.log('How many bowls? How much grain? How many cooks on the books? How many left hands in the daily wages? By the fifth question the orphan master has pushed back his chair.')
    c.give('bread',2);decision(c,i,false)
  })
  if(i===2&&(c.past==='mill'||c.job==='join'))add('indenture','Register an apprenticeship',{hint:'Carry Blade as a shipwright and reinstate him. Complete your copper refit for free.'},()=>{
    c.log('You turn your back on the inspector. “How many nails in a ship?” The boy studies the ceiling, trying to work out what a reasonable answer might be. “One more than you’ve got?” He’ll do.')
    if(!f.copper){f.copper=true;f.hull+=5}decision(c,i,false)
  })
  if(f.proofs.includes(i))add('reinstate','Present the missing record',{hint:'Win reinstatement for '+cases[i].name+'.'},()=>{
    c.log(cases[i].file);decision(c,i,false)
  })
  if(i===0)add('argue','Reconstruct the payroll',{hours:2,hint:'Use the duplicate signatures to win reinstatement.',disabled:c.rank('lore')+c.trait('focus')>=4?'':'Lore + Focus 4, or find the pay sheet at any fleet harbour'},()=>{
    c.log('You lay one payroll over the other and hold both to the window. When the sun comes out you see the same little hole in the same little g of Glass. The wet copy passed for an original.')
    decision(c,i,false)
  })
  if(i===1){
    const w=weather(c,f.claimHome),hard=w.storm||w.frost
    const cost=hard&&c.rank('craft')<3?2:1
    choices(c,add,{id:'makeBeds',label:'Make beds',options:materials(c,'cloth wool bedding fur textile',['cloth']),min:cost,hint:'Give the boys a permanent address. One cloth, fur or bedding. In frost or storms bring two or reach Craft 3.',group:'Orphans',hours:4,effect:()=>{
      c.log('With the beds the loft counts as a house. You give it a number and paint a postbox on the wall. A real postman puts his thumb through it next morning.')
      decision(c,i,false)
    }})
  }
  if(i===2)add('speakUp','Give evidence in person',{hours:2,hint:'Argue that a tool cannot put its own name to a statement.',disabled:c.rank('heart')+c.trait('speech')>=4||c.done('void:choir')?'':'Heart + Speech 4, the Lilt auctioneer, or find the cargo record at Orr Ferry'},()=>{
    c.log('You ask Blade to come up and read his own inventory. When he gets to the name of the inspector the inspector tries to stand up and call him a liar. You ask him if he often has this difficulty with his tools.')
    decision(c,i,false)
  })
  add('cash','Settle for 3 fleet marks',{hint:'Give up the claim for reinstatement. Final.',disabled:f.chest<3?'Need 3 marks':''},()=>decision(c,i,true))
}
export default {
  places:{tideClaims:place('Naval claims registry','Two clerks share one pair of spectacles. The one who has them reads out each case in a low voice while the other, who has a perfect hand, writes it down from memory.')},
  items:{
    tideSeal:{name:'Sailors’ seal',desc:'A little scene in copper. Six strangers lifting a boat together.',slot:'charm',traits:{heart:2,speech:1},tags:'metal copper'},
    tideAudit:{name:'The suppressed audit',desc:'A record of the costs of a typical naval victory, including the price of a great many coffins.',slot:'offhand',traits:{lore:1,guile:1,focus:1},tags:'book paper'}
  },
  init:()=>({claim:[0,0,0],activeCase:-1,proofs:[]}),
  scene(c){
    const f=c.f
    if(c.at==='tideClaims')return rows(f)+'\n\nFleet marks '+f.chest+'. '+(f.activeCase>=0?'Find the record '+['in any harbour on the Knife Tide','at the officers’ mess','at Orr Ferry'][f.activeCase]+', prove the case here or pay now.':'Reinstate two to found a benefit society. Resolve all three to close the register.')
  },
  actions(c,add){
    if(c.at==='tideClaims')hearing(c,add)
    else visit(c,add)
  },
  tests:[
    ...['cell','siege'].map((p,i)=>({name:'a witness from the '+p,steps:[t('path:past path:past'+p),start,t('cruise slaver gun load gun rescue back dock go:rim claims case0 '+(i?'sentry':'admit'))],check:c=>c.f.claim[0]===2&&(i?c.f.favors.length===1:c.f.proofs.length===3)})),
    {name:'a second door',steps:[start,t('cruise slaver gun load gun rescue back dock go:rim claims leaveClaims go:tideSlip embark mess shoebook up map port0 paybook chart deck dock go:rim go:coast go:quay sawbook go:market claims case0 reinstate case1 reinstate case2 reinstate collective leaveClaims wear:tideSeal go:quay dividend')],check:c=>c.f.stores.bag===1&&c.done('tide:society')},
    {name:'damages and costs',steps:[start,t('cruise dispatch chain in in board auction back dock go:rim claims case0 cash case1 cash case2 cash suit')],check:c=>c.has('tideAudit')}
  ]
}
