import {parties,faces,places,name,compact,members,law,support,nextTerm,rollText,founding,districts,forecast} from './board.mjs'

// Ordinary votes offer two incompatible texts. The losing text can come
// back in a later parliament. Neither an abstention nor a tie changes the
// existing settlement. Negotiated riders survive future changes of law.
export const acts=[
  {
    issue:'The measure of bread',lean:'01001',
    story:'The house at Gate ward weighs out the Crown’s bushel with the lid down, the men at the cooperage with the grain heaped over the rim. At dusk they stop a cart and overturn it in the lane. A boy sits down in the grain and begins to eat.\n\n“Where do you send his mother for more?” asks Sal.',
    bills:[
      ['endow','Endow the existing houses','A stipend to the Six. They gain two influence, issue two sacks of rice at each vote and Aday grants +1 Spirit.','The bearer’s book has a line for baptism. It is not supposed to be used. The little boy’s mother keeps a strip of wet paper with a smudge on it in case they ask.'],
      ['granary','Keep a public oven','Fed wards reduce want by one more. Your ration batches increase by one.','The first oven is built much too high, for the convenience of a very tall man at the cooperage. You see a mother standing her boy on her feet to reach it.']
    ],
    amend:['Let the patient set the measure','hearth','The committee agrees to let anyone who has waited in line that day turn the scales round. Gain four rations.','pgLoaf',4]
  },
  {
    issue:'Who carries arms',lean:'00111',
    story:'Two carters have been beaten at the turnpike. The men they accuse stand at the rail with exactly the same broken lips. They say they had been instructed to levy an extra toll, and bring a sealed warrant. The seal is good. It is the same one on the free burial slips.',
    bills:[
      ['warrant','Issue warrants for the night watch','Kneelers gain two influence. Fear falls by one in their wards and in protected wards, rises by one elsewhere. Patrol commissions need no iron. Nel grants +1 Sight.','The warrant has a space at the bottom for names. A sergeant holds his pen between his teeth while he feels for the ridge in a man’s coat where a knife would be. The coat is his own brother’s.'],
      ['jury','Submit each arrest to a local jury','Protected wards reduce fear by one more. Witness sheets replace the cash bail for a hearing.','An apprentice on the jury is asked to look the toll keeper in the eye. She looks at the thumb resting on the little scale. “I can’t go back and work for him,” she says afterwards. “Not now.”']
    ],
    amend:['Name the unarmed escorts','steps','The names go up in the watch house, in a hand big enough for the road. Receive a pair of dressings.','pgSalve',2]
  },
  {
    issue:'First rights at harvest',lean:'11010',
    story:'A newcomer is entitled to take a sheaf behind each reaper, according to the last harvest book. Someone has amended the word newcomer to neighbor. Two large families have spent the summer in tents beyond the ditch, waiting to see which sort of people they are.',
    bills:[
      ['glean','Open the stubble to all','Threshers gain two influence. Newcomers can bring in two rations each term in Press lane. Pollen grants +1 Wild.','The first sheaf is carried in on a hundred backs. They have the law now. There is not quite enough in the field for another week.'],
      ['cottages','Let out cottages with garden ground','Reduce want by one in the four wards burdened with food costs. Pay fewer boards for ovens.','An agent sets the tenancies at nine years. You stay up late watching him do the sums. The agent’s own son is getting married in nine years.']
    ],
    amend:['Reserve the orchard for widows','flour','You find room in the old wood for a clause in a modern hand. Two copies are made for you.','pgPage',2]
  },
  {
    issue:'Lessons at the door',lean:'00110',
    story:'The school teaches letters in the order of the morning responses. A cooper’s daughter is stopped after the sixth line because the seventh would oblige her to say a thing she knows to be untrue. She has a very good hand. The teacher waits outside the door with her.',
    bills:[
      ['common','Hire a second teacher at each school','School wards reduce want by one. A lesson costs only one light.','The girl comes home well able to calculate the interest on her father’s loans. For several weeks the school has trouble getting him to come to meetings.'],
      ['printing','Issue free primers','Thursday gains two influence. Public testimony costs one sheet less. Lench grants +1 Craft.','The books come by the hundred. The first page is a picture of an open road. The girl colors in the picture with a pencil cut down the middle to make two.']
    ],
    amend:['Pay the teacher while she waits','coal','A week’s wage. The teacher closes her fingers over the money and gives you back the cost of the lights.','pgTaper',4]
  },
  {
    issue:'The sixpenny rate',lean:'10001',
    story:'The road treasurer has found that abolishing the charge on the sick would cost sixpence on every hearth. He holds up a coin the size of his thumbnail. “Surely,” he says. Three people get to their feet at once.',
    bills:[
      ['fund','Fund traveling relief','One extra commission per term.','The first relief cart is out before the seals are on the book. In the yard it passes a man carrying two geese under one arm, going to market to find the money for the rate.'],
      ['fees','Keep payment at the gate','New patients get a bed from local funds. At the start of each term receive six coin for the work.','An entry in the day book for a warm bed, and beside it another in the same hand for the sale of the warm coat in which the patient arrived.']
    ],
    amend:['Waive the rate for the winter walkers','ridge','The walkers give you an old bale of wool and promise nothing in return.','pgPatch',3]
  },
  {
    issue:'The oath of office',lean:'00111',
    story:'At last the delegates consider the words spoken at this very table. To whom will the next eight answer? The chaplain has been working on an oath without a god in it. A young man objects that he believes in several and is quite prepared to swear to all of them.',
    bills:[
      ['altar','Preserve the oath at the altar','Hearths may send a sworn proxy. A pledged Kneeler or Six Houses ward can also carry its own chair’s unpledged neighbor with it on a close vote.','There is an evening procession. Some of the people carrying lights for it will never sit at the table. They say the wax is paid for by the inch.'],
      ['word','Accept the bare word','Alis grants +1 Lore. A pledged Thresher or Thursday ward can also carry its own chair’s unpledged neighbor with it on a close vote.','The delegates say their own names, one by one. The chaplain, who has worked here for forty years, writes them down. He spells the youngest man’s name wrong, and they have to begin again.']
    ],
    amend:['Allow a witness from the far coast','salt','There is a long delay while a foreign word is explained to the clerk. You learn it too. Take the old delegate’s slate.','pgSlate',1]
  }
]
export const docket=f=>acts[f.term%acts.length]
export const needed=f=>f.shifts?'':'No commissions left. Convene the Road Meeting at the hospice.'
export function alignment(f,k) {
  const d=f.towns[k]
  if(d.voice!==-1)return d.voice
  if(d.chair===4 && f.floor>=0)return f.floor
  // Hunger and intimidation occasionally put constituents at odds with
  // a party's default position. They can always be visited or approached.
  const issue=f.term%6
  if(d.want>=4 && (issue===0||issue===2))return issue===0?1:0
  if(d.fear>=4 && issue===1)return 0
  return Number(docket(f).lean[d.chair])
}
export function tally(f){
  const votes=places.map(k=>alignment(f,k))
  const side=votes.filter(n=>n===0).length
  let proxy=''
  if(side>=3&&side<=5) {
    outer:for(const k of places) {
      const d=f.towns[k]
      if(d.voice<0||d.chair===4||!(d.chair<2?law(f,'altar'):law(f,'word')))continue
      for(const j of districts[k][1]){
        const other=f.towns[j]
        if(other.voice<0&&other.chair===d.chair&&alignment(f,j)!==d.voice) {
          votes[places.indexOf(j)]=d.voice
          proxy=name(k)+' carries '+name(j)
          break outer
        }
      }
    }
  }
  const n=votes.filter(v=>v===0).length
  const score=[n,8-n]
  if(n===4 && (f.seat==='lodgers'||f.seat==='rotate'&&f.motion>=0)) {
    const poor=votes.filter((v,i)=>f.towns[places[i]].want>=3)
    const cast=f.seat==='rotate'?f.motion:Number(poor.filter(v=>v===0).length<=poor.length/2)
    score[cast]++
    proxy+=(proxy?' · ':'')+'Ninth seat · '+(cast?'second':'first')
  }
  return {votes,score,winner:score[0]===score[1]?-1:Number(score[0]<score[1]),proxy}
}
const words=['First','Second']
export function voteStatus(f) {
  const {score,proxy,winner}=tally(f)
  return score.join(' to ')+(proxy?' · '+proxy:'')+' · '+(winner===-1?'tie, existing law stands':docket(f).bills[winner][1]+' leads')+'.'
}
export function parliament(c) {
  const f=c.f,m=docket(f)
  if(f.nav==='map')return 'Term '+(f.term+1)+' · '+f.shifts+' commissions. District rolls show the next turnover and neighboring pressures. One delegate per ward.\n\n'+places.map(k=>compact(f,k)).join('\n')
  if(f.nav==='laws')return 'Passed · '+(acts.flatMap(a=>a.bills.filter(b=>law(f,b[0])).map(b=>b[1]+'. '+b[2])).join('\n')||'No laws yet.')+'\n\nAmendments kept · '+(f.riders.map(i=>acts[i].amend[0]).join(', ')||'none')+'. '+f.harm+' recorded crises.'
  if(f.nav==='parties')return 'Four traditions compete for the rented hearths. A fifth can join by charter. Everyone can share a table without swearing to the beliefs of the household.\n\n'+members(f).map(i=>parties[i]+' · '+places.filter(k=>f.towns[k].chair===i).length+' seats. '+founding[i][2]).join('\n')
  if(f.nav==='read') {
    const {weight}=forecast(c,f.focus)
    return rollText(c,f.focus)+'\n\nLinked wards · '+districts[f.focus][1].map(name).join(', ')+'. Influence · '+members(f).map(i=>parties[i]+' '+weight[i]).join(', ')+'. Highest gains a hearth. The incumbent wins ties. A local campaign with relief and protection can win two.'
  }
  if(f.nav==='lobby')return voteStatus(f)+' '+f.shifts+' commissions left. Visit any district to negotiate a pledge before voting.\n\n'+places.map((k,i)=>name(k)+' · '+parties[f.towns[k].chair]+' · '+words[tally(f).votes[i]]+(f.towns[k].voice>=0?' (pledged)':'')).join('\n')
  if(f.nav==='finish')return voteStatus(f)+'\n\nThe vote ends the term. Without relief, want rises. Fear grows under hardship or intimidation. Want or fear of five means a crisis each term. Review the district rolls to see the expected changes under current law. The new law takes effect immediately.'
  return 'Term '+(f.term+1)+' · '+m.issue+' · '+f.shifts+' commissions left. '+voteStatus(f)+'\n\n'+m.story+'\n\n'+m.bills.map((b,i)=>words[i]+' · '+b[1]+'. '+b[2]).join('\n')
}
function vote(c) {
  const f=c.f,m=docket(f),result=tally(f),i=f.term%6
  f.bills.push(result.winner)
  if(f.bills.length>12)f.bills.shift()
  if(result.winner===-1) {
    c.log('Four for each text. The clerk goes round once more with a blunt pencil, waiting for somebody to interrupt her. Nobody does. The old arrangement stands.')
  } else {
    const [key,label,,end]=m.bills[result.winner]
    f.enacted=f.enacted.filter(k=>!m.bills.some(b=>b[0]===k))
    f.enacted.push(key)
    c.mark(key,label)
    c.log(result.score.join(' to ')+'. '+label+'. '+end)
  }
  if(f.leaflet&&!f.riders.includes(i)) {
    f.riders.push(i)
    c.give(m.amend[3],m.amend[4])
    c.log(m.amend[2])
  }
  if(law(f,'fees')){c.give('coin',6);c.log('Six coin from the week’s beds.')}
  if(f.seat==='guardian'){c.give('pgLoaf',2);c.log('The guardian releases two rations.')}
  if(law(f,'endow')){c.give('pgRice',2);c.log('Two sacks of rice from the Six Houses.')}
  nextTerm(c)
  if(f.term===6) {
    c.give('pgPaper')
    c.mark('parliament','Sat a full Road Meeting')
    c.log('The clerk sands your copy of the circular. On the back is a second list in a hand you know. These are the people who had no hearth to vote from. There is room at the foot for the names of their representatives. Return to the hospice court to settle their claim. Future meetings may revise any of the six laws.')
  }
  f.nav=''
}
function branch(c,add,k,label,hint='') {
  if(c.f.nav===k)return
  add('nav'+k,label,{group:'Road Meeting',hours:0,hint},()=>{
    c.f.nav=k;c.log(parliament(c))
  })
}
export function debate(c,add) {
  const f=c.f,m=docket(f),group='Road Meeting'
  branch(c,add,'','Read the two texts')
  if(f.nav!=='') {
    if(f.nav==='finish')add('vote','Take the vote and close the term',{group,hours:4,hint:'Each district changes, then commissions renew. Return to the texts to postpone.'},()=>vote(c))
    if(f.nav==='map')for(const k of places)add('inspect'+k,'Roll of '+name(k),{group:'District rolls',hours:0,hint:c.place(k).name+' · '+parties[f.towns[k].chair]},()=>{
      f.focus=k;f.nav='read';c.log(parliament(c))
    })
    if(f.nav==='read')branch(c,add,'map','Other rolls')
    if(f.nav==='parties'){
      for(const [i,[title,text]] of founding.entries())add('history'+i,faces[i]+' on the '+title,{group:'Political traditions',hours:0},()=>{
        c.log('“'+text+'”')
      })
      if(!f.admit)add('admit','Register your own congregation',{group,hours:1,disabled:c.done('shrine:founder')?'':'Write a rule in the Chapter House of the Division.',hint:'Add a fifth party. Gain two hearths in each district where you founded a house, and at the toll bar.'},()=>{
        f.admit=true
        for(const k of places)if(k==='pass'||c.state.flags.shrine?.houses?.includes(k))support(f.towns[k],4,2)
        c.mark('seated','Won recognition for a fifth tradition')
        c.log('“One qualification,” the clerk says. “You can vote as you please but the roll has to be kept in public. No private instructions.” Maya gives you a look. She has already sent several.')
      })
    }
    if(f.nav==='lobby'){
      const group='On the floor'
      const {votes}=tally(f)
      for(const i of [0,1]) {
        if(f.seat==='rotate'&&f.motion!==i)add('motion'+i,'Ninth seat · '+words[i],{group,hours:0,hint:'Cast a vote in the event of a tie.'},()=>{
          f.motion=i;c.log('You take the chair beside the clerk. '+voteStatus(f))
        })
        if(f.admit&&f.floor!==i)add('floor'+i,'Direct your delegates · '+words[i],{group,hours:0,hint:'Applies only to unpledged members of your own congregation.'},()=>{
          f.floor=i;c.log('Maya turns her pencil over. '+voteStatus(f))
        })
        // A neighbour can already be voting with us by proxy. Target the
        // first actual opponent and show any shift in proxy or ninth seat.
        const k=places.find((k,j)=>f.towns[k].voice<0&&votes[j]!==i)
        if(!k)continue
        const rate=Math.max(1,3-Number(c.rank('lore')>=4)-Number(law(f,'printing')))
        const after=voteStatus({...f,towns:{...f.towns,[k]:{...f.towns[k],voice:i}}})
        add('move'+i,'Win '+name(k)+' for the '+words[i].toLowerCase()+' text',{group,cost:{pgPage:rate},disabled:needed(f),hint:'One commission. Lore 4 and free primers each save a sheet, minimum one. After the pledge · '+after},()=>{
          f.shifts--;f.towns[k].voice=i;c.xp('lore',2)
          c.log('The delegate takes a handkerchief out of his sleeve and wipes his spectacles. “Where did you find all these people?” '+voteStatus(f))
        })
      }
      if(!f.leaflet&&!f.riders.includes(f.term%6)) {
        const [label,mark,text]=m.amend
        add('amend',label,{group,disabled:c.done('pilgrim:'+mark)?'':'Complete '+roadNames[mark]+' first',hint:'Add a rider, even on a tie. '+text},()=>{
          f.leaflet=true;c.log('You read the words aloud twice. On the second reading the clerk crosses out the condition on the first page. The rider will stand whatever the vote.')
        })
      }
    }
    return
  }
  branch(c,add,'lobby','Inspect votes and lobby…','Spend commissions and testimony to secure pledges. Returning pilgrims can add riders.')
  branch(c,add,'map','Read district rolls…','See who is hungry or afraid, where to go and how support spreads. These forecasts use the present law.')
  branch(c,add,'parties','Hear the four traditions…','History, politics and the admission of a new church.')
  branch(c,add,'laws','Consult the statute book…')
  branch(c,add,'finish','Consider closing the term…','Only the vote advances politics. Leave the house freely to prepare.')
}
export const roadNames={hearth:'The Cold Hearths',steps:'The Forty-four Steps',flour:'The Orchard of Plenty',coal:'The Lamps Below',ridge:'The Winter Burials',salt:'The Salt Wives'}
