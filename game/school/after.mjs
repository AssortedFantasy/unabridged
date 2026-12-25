// Pear Court after the first class. These are visits along one of Lorn's
// old roads. Age belongs to the school’s story, never to unrelated timers.
import {lives,names,qualified,roll,material,earn,weatherAt} from './night.mjs'
import {weather} from '../weather/climate.mjs'
import {unpaid,bondHeld} from './receipt.mjs'

export const oldItems={
  scNotch:{name:'A notch in the harbour roll',desc:'Pell will take you with the working crew from Rimhaven to Orr Ferry or back.',slot:'charm',traits:{sail:2,luck:1}},
  scLadle:{name:'Fara’s ladle',desc:'The handle fits into the lid of a cookpot, leaving both hands free. Work at the communal stove on Brackenford Green.',slot:'tool',traits:{craft:1,warmth:2}},
  scCase:{name:'Dove’s travelling case',desc:'A folding desk and a list of people who will accept service in person.',slot:'back',traits:{lore:2,rain:1}},
  scWeb:{name:'A porter’s harness',desc:'Bram’s last pattern. The straps turn with your shoulders.',slot:'back',traits:{haul:3,might:2,dig:1},tags:'garment'},
  scStrip:{name:'An orchard strip',desc:'Isel’s assignment of a narrow piece of the harvest to the night table. Collect your share in the Yearwood.',slot:'offhand',traits:{wild:1,sight:2}}
}
const tokens=Object.keys(oldItems)
const files=[
  {
    subject:'A launch out of season',
    open:['A line of oyster hands in patched jerseys is waiting for Pell to put on his glasses and read the order aloud. All the boats are to go out, even the ones with opened seams.',
      'Pell’s boat has been out of the water for a month. One more week and the bank gets the house. He can tell you down to the penny what the trip would be worth.'],
    problem:'A loose plank at the bow has taken the end off a man’s thumb. The man has been promised a place for his daughter if he says the boat is sound. “You taught me how to read a contract,” Pell says. “What do you do when every word of it is true?”',
    acts:[
      ['Crawl underneath with the carpenter','craft','focus','wood','The carpenter lets you put a shoulder to the plank. Both of you see daylight. He marks the spot with a dab of white paint.'],
      ['Call the hands ashore one at a time','heart','speech','food','A woman in a mended blue coat sits outside with a kettle and keeps the foreman away. There are three other injuries.'],
      ['Take a sounding at the inner bar','wild','sail','rope','At low water a rowboat could reach the beds inside the bar. The catch would cover groceries. It would not meet a mortgage.']
    ],
    decisions:[
      ['Refuse the launch','The boats all stay up on their wheels. Half the hands take to the mud with baskets. Pell misses the first payment.','The man gets a pension for the thumb. His daughter signs on in the yard, where the roof leaks but the floor stays still.'],
      ['Buy time with a shore crew','They hire two little boats to work the inside beds. Pell carries the account over to the next season.','The shore crew gets a contract of its own. The bank finally has to learn the names of the people working on the mud.']
    ],
    later:['Pell has spent eighteen years keeping a list of unsafe boats. His own is the first name on it. He has a job for you on the committee that will hear his appeal.',
      'The shore crew now owns most of the harbour. A row of cousins who have always done the work without papers is waiting for a hearing. Pell’s son has been turning them away.'],
    aged:[
      ['Apply the old rule to Pell’s household','Pell sits very still. Before you leave he takes the pencil from your hand and draws a firm line through the exemption himself.'],
      ['Give the cousins the launch office','“I was hoping to leave it to him,” Pell says. He puts the keys into a girl’s hand. “No, mind, there’s one you have to jiggle.”']
    ]
  },
  {
    subject:'The short measure',
    open:['Fara has cut her hair to the level of the chin. There is grey in it already. Six cooks are trying to agree on a price for supper while a line forms under the trees.',
      'The shop has two windows and a painted sign of a loaf. Fara’s brother serves through the left window. He has lately taken to weighing out the family portions before opening the other.'],
    problem:'The miller has delivered short again. For a month Fara has made up the difference with her own money. Now she wants you to count the bowls. She knows the answer. She needs someone to say it in front of the others.',
    acts:[
      ['Test the scales against the weights','craft','focus','metal','The weights are true. The bottom of the scoop lifts up under a full load and settles again when it is emptied.'],
      ['Feed the queue from the staff pot','heart','warmth','grain','People who have eaten at the green all winter make room for the cooks. Fara has forgotten what her own broth tastes like.'],
      ['Compare the two sets of receipts','lore','sight','paper','In the mill copy every child is counted as a full bowl. At the kitchen they get half. The difference was supposed to pay for firewood.']
    ],
    decisions:[
      ['Replace the miller with the kitchen shift','The miller’s boy turns up for work on the first morning. He gets the same rate as everyone else. The new grinding hours start at four.','The cooks get the extra work written into their pay. Nobody goes back to counting children as fractions.'],
      ['Put a cook on the miller’s bench','The cook has to go into the mill at dawn and still turn up for the dinner shift. For the first week Fara goes herself.','An independent weight is fixed above the hopper. For the first time the flour comes in as white as the sacks.']
    ],
    later:['The new rota was drawn up for women half Fara’s age. She can no longer do the early turn. Two of the others have started sleeping in the flour store.',
      'Fara’s brother has died. The person keeping the mill straight these days is his youngest son. He has been offered a place at the college and has not told her.'],
    aged:[
      ['Buy an extra morning of rest','A chalk mark appears against the name of every cook who has worked in the room for ten years. Fara gets her morning back. She spends it feeding the birds.'],
      ['Find a younger person a way out','She had the college letter in her pocket all the time. You stand together at the cart until it turns the corner. “I suppose I could go too,” she says.']
    ]
  },
  {
    subject:'The man on the wrong page',
    open:['Dove has made the journey to the coast with a bag of unanswered letters and the key to the court stationery cupboard. She still calls everybody sir.',
      'Dove has taken a posting by the water. There is a clerk at the door who knows the names of all her friends and, briefly, looks you over.'],
    problem:'A sailor has spent seven years on a prison hulk in the name of a man who died on the first voyage. The court will acknowledge the time served. It will not restore his name while the widow is drawing relief.',
    acts:[
      ['Take a cast of the muster roll','lore','focus','wax','A thin strip lifts off the old page. The same thumb signed both lines. The cast fits a dent in the old captain’s writing block.'],
      ['Bring the widow to the pier','heart','speech','tea','She recognises the sailor. He was the one who tried to get her husband out of the water. She sits with him until the afternoon shift changes.'],
      ['Walk out to the hulk at low tide','wild','sight','rope','On the side of the ship are seven bands of pale paint. Seven times a man had to stand here and give the wrong name.']
    ],
    decisions:[
      ['Return the name in open court','The widow has no income for three weeks. Every morning the sailor sits in front of the office until someone agrees to see her.','The clerk posts both orders together. Dove has them framed on the same piece of card.'],
      ['Keep a second roll at the landing','The widow goes on drawing her money. The sailor gets a letter of introduction in his own name, good for travel up and down the coast.','The letter is recognised at every customs house west of the river. Other names come out of the woodwork.']
    ],
    later:['Dove has been asked to produce the old orders again. This time the court wants a list of everyone who signed for money. She has begun taking letters out of their frames.',
      'The second register fills a whole room. The last clerk who could read the old coast hand is in poor health. Dove has a daughter who reads it easily and wants nothing to do with it.'],
    aged:[
      ['Give the families their pages back','They come one by one. An old woman folds hers lengthwise and tucks it into her hat. The room looks larger with every visit.'],
      ['Keep a school of copyists','The girl comes to the first meeting. She sits in the back, listening to another voice speak the words she heard for years over supper.']
    ]
  },
  {
    subject:'The load test',
    open:['Bram’s hair has almost all gone. There is a fresh stripe of grease across the top of his head where he ducked under the crossbar. He is the oldest man in the porters’ hall.',
      'A boy on a ladder hands Bram the tools in a particular order. Every so often he gives the wrong one and waits for Bram to notice.'],
    problem:'The new cargo baskets can carry twice the old weight. The foundry wants to pay by the trip. A porter who cannot put a full load together in the time it takes the basket to rise will be dropped from the shift.',
    acts:[
      ['Ride with the timed load','craft','haul','ore','Three quarters of the way up the guide wheel snags on a burr. Eating into the rim of the wheel is a piece of the last basket.'],
      ['Measure the carry to the lift','wild','speed','wood','The farthest cellar is four minutes from the loading stage. In the rain it takes six. On the office map the two doors touch.'],
      ['Read the new rates in the mess','lore','speech','paper','The new rates describe the job as a seated occupation. No one speaks for a little while. Someone brings in a chair.']
    ],
    decisions:[
      ['Set a base rate by the hour','Several of the quick men hand back their badges and go over to the next house. The others have time to put down a basket and go to the privy.','A test rider is paid to make the trip empty every morning. It takes about the same time as a prayer.'],
      ['Keep the piece rate and split it equally','For the first time people from the loading stage come down to help trim the loads. They have plenty to say about how it should be done.','Bram posts the map of the cellars above the scales. The far door becomes a job shared by everyone in turn.']
    ],
    later:['Bram can’t get up the access ladder any more. The new mechanic wants his badge. He has brought the little folding chair you saw on the first visit.',
      'The porters have voted against taking on any more slow hands. Bram put the question to the floor himself. The first name on the list of slow hands is his.'],
    aged:[
      ['Make a paid job of passing on the work','The boy from the ladder has a son of his own helping at the stage. He gives Bram the wrong spanner on purpose and waits.'],
      ['Make room for the people coming in','Bram hands over the badge. You have to walk with him for quite a long way before he decides where to go.']
    ]
  },
  {
    subject:'The last row of pears',
    open:['Isel makes the circuit each summer with a small iron pot and a ledger. The pot sits comfortably in the crook of her arm. The book is getting heavy.',
      'Isel’s niece keeps the pay office now. She has struck two families off the harvest list for being late and is waiting for someone to challenge the ruling.'],
    problem:'In the Yearwood a poor season can last the length of a wall. One row has not borne in twelve years. The hands who worked it are old now. The fund recognises years of harvest, not years of work.',
    acts:[
      ['Count the grafts under the bark','wild','sight','herb','There is a thin ridge in the bark for every graft that took. In one place you can read a whole lifetime with the flat of your thumb.'],
      ['Check the orchard books','lore','focus','ink','In the oldest hand every operation has a small fee beside it. Half the entries disappeared when pay moved over to the end of the season.'],
      ['Hold the supper in the bare row','heart','speech','food','You bring plates to the people who have to sit on the ground. Someone has laid a place, unasked, for the owner.']
    ],
    decisions:[
      ['Buy the missing years from the fund','There will be no new subscriptions next spring. There is enough this winter for all the old hands. Isel takes the money round herself.','The entries under the bark are accepted as proof of time served. The missing fees go back into the fund.'],
      ['Give a share to every winter hand','The first payment is small. Two women who have never seen their names in the book ask Isel to read the lines aloud again.','The young crews keep up the grafting through a hard winter. Two of the trees bear a little fruit in the spring.']
    ],
    later:['Isel’s niece has a daughter. There are not enough seasons in the fund for her to join. The little girl is walking down the row counting the grafts.',
      'The bare row has borne at last. The hands want to sell the ground under it. It is their first chance to own a place in the valley and the last place on the hill where you can sit out in the heat.'],
    aged:[
      ['Keep a strip in common','The trees on the strip are white with spring. The child has a place on the books and a tree to sit under.'],
      ['Sell the ground to those who worked it','Isel signs the deeds in a thick black hand. She lives long enough to be invited in through every new front door.']
    ]
  }
]
const outcome=(y,i)=>y.people[i].future
const request=(y,i)=>files[i].open[y.people[i].job-1]
const arrived=(y,i)=>!!outcome(y,i)
const alumni=y=>qualified(y).filter(i=>arrived(y,i))
const elders=y=>alumni(y).filter(i=>y.people[i].elder>=0)
const here=(c,y)=>qualified(y).find(i=>lives[i].dest===c.at)
const limit=(c,i)=>{
  const a=weather(c,lives[i].dest)
  return 5+Number(c.f.yard.people[i].trust>=3)+Number(c.done('guild:roads'))-Number((a.wet&&c.trait('rain')<1)||(a.frost&&c.trait('warmth')<1))
}
const contacts=[
  ['monk:oarship','Dry ferry crew'],
  ['inn:feast','Fox and Firkin kitchen'],
  ['bar:charter','Last Court connections'],
  ['fire:smith','Nail Row smiths'],
  ['guild:family','Guild household']
]
function effort(c,i,j){
  const [,skill,trait,tag]=files[i].acts[j],y=c.f.yard,p=y.people[i]
  const rank=c.rank(skill),worn=c.trait(trait)
  const base=3-Number(p.skill[j]>=4||p.job===j+1)
  const kit=material(c,[tag])[0]
  return {time:Math.max(1,base-Math.floor((rank+worn)/3)),kit,skill,trait}
}
const help=c=>c.f.yard.late
function midView(c,i){
  const y=c.f.yard,g=help(c),a=files[i],p=y.people[i]
  return names[i]+', age '+(lives[i].years+9)+' • '+a.subject+'\n\n'+request(y,i)+'\n\n'+a.problem+'\n\nHours left '+g.time+' • Evidence '+g.facts.length+'/3. '+(g.facts.length>=2?'You can press for a lasting settlement.':'Choose now or collect two pieces of evidence for a stronger settlement.')+' A useful supply cuts one hour. The school can pay for an extension.'
}
function mid(c,add,i){
  const y=c.f.yard,g=help(c),a=files[i],p=y.people[i]
  a.acts.forEach(([label,,,tag,line],j)=>{
    if(g.facts.includes(j))return
    const {time,kit,skill,trait}=effort(c,i,j)
    for(const use of kit&&time>1?[false,true]:[false]){
      const h=use?time-1:time
      add('fact'+j+(use?'with':''),label+(use?' • '+c.item(kit).name:''),{group:'Evidence',hours:h,cost:use?{[kit]:1}:{},disabled:h>g.time?'Too late.':'',hint:skill+' and '+trait+' reduce hours.'+(use?'':' A '+tag+' supply can help.')},()=>{
        g.time-=h;g.facts.push(j);c.xp(skill);c.log(line)
      })
    }
  })
  const [mark,contact]=contacts[i]
  if(!g.called&&g.facts.length<3){
    const friends=c.done(mark),fee=friends?0:3
    add('extend','Ask for a second shift',{hours:2,group:'Evidence',hint:'Gain 3 case hours. '+(friends?contact+' will cover.':'Costs three school coin.'),disabled:y.balance<fee?'School cannot afford a shift.':''},()=>{
      g.called=true;g.time+=3;y.balance-=fee;c.log(friends?'Old connections hold. '+contact+' send a relief shift that night.':'Three coins go from the till straight into the hands of a messenger. The next shift arrives after dark.')
    })
  }
  a.decisions.forEach(([label,line,more],k)=>{
    const solid=g.facts.length>=2
    add('decide'+k,label,{group:'What to do now',hours:2,hint:(solid?'Evidence secures better terms.':'You have little evidence.')+(p.job===k+1?' They agree.':' You are challenging their old decision.')},()=>{
      p.future={decision:k,strong:solid,found:g.facts.slice()}
      y.petition+=Number(solid);earn(y,i,p.job===k+1?1:-1)
      y.late=null;c.give(tokens[i]);c.xp('heart',2)
      c.log(line+(solid?' '+more:'')+'\n\n'+names[i]+' hands you something to keep. '+c.item(tokens[i]).name+'.')
      c.mark('nine'+i,'Returned to '+names[i]+' after nine years')
    })
  })
}
function late(c,add,i){
  const y=c.f.yard,a=files[i],p=y.people[i]
  a.aged.forEach(([label,line],k)=>{
    const family=p.future.decision===k,price=family?0:Math.max(0,4-Math.floor((c.rank('heart')+p.trust)/2))
    add('lifetime'+k,label,{hours:4,group:names[i]+' • an old decision',hint:(family?'Confirm the earlier settlement.':'Change the earlier settlement.')+(price?' Transition costs '+price+' school coin.':'')+(k?' Gain public trust.':' Gain three school coin.'),disabled:price>y.balance?'Not enough school coin.':''},()=>{
      p.elder=k
      y.balance+=k?-price:3-price;y.petition+=k;y.late=null
      c.log(line+'\n\n'+(p.future.strong?'They have kept the papers from your first visit. The writing looks smaller than you remember.':'“I’ve sometimes wondered,” '+names[i]+' says, “what would have happened if we had stayed another hour.”'))
      c.mark('old'+i,'Stood beside '+names[i]+' at the end of a working life')
      if(elders(y).length===2)c.log('A notice at the door of Pear Court asks you to attend the vote on the building.')
    })
  })
}
function labelAge(y,i){return y.age===2&&arrived(y,i)}
export function localOldScene(c){
  const y=c.f.yard,g=y.late
  if(!g||lives[g.id].dest!==c.at)return
  if(!g.elder)return midView(c,g.id)
  const i=g.id
  return names[i]+', age '+(lives[i].years+27)+'\n\n'+files[i].later[y.people[i].future.decision]+'\n\nThe school has '+y.balance+' coin. Strong friendships and Heart reduce the cost of changing course.'
}
export function studentsAway(c,add){
  const y=c.f.yard
  if(!y.age)return
  const i=here(c,y)
  if(i!==undefined){
    const p=y.people[i],elder=labelAge(y,i)
    if(y.late?.id===i){
      if(y.late.elder)late(c,add,i)
      else mid(c,add,i)
      return
    }
    if(!y.late&&(!arrived(y,i)||elder&&p.elder<0))add('return'+i,'Call on '+names[i]+' • '+(elder?'twenty-seven years':'nine years'),{hours:1,group:'Pear Court',hint:elder?'An old friend needs your judgement.':limit(c,i)+' working hours. Weather, trust and Guild roads affect your time.'},()=>{
      y.late={id:i,elder,called:false,time:limit(c,i),facts:[]}
      c.log(elder?files[i].later[p.future.decision]:request(y,i))
    })
    if(arrived(y,i)&&(c.has('scLatch')||c.state.bag.mkLetter)&&y.day!==c.day)add('lodge','Stay in the night room',{group:'Pear Court',hours:c.state.bag.mkLetter?3:6,hint:'Once daily across the network. Recover full health and one bread. Porter letters halve the time.'},()=>{
      y.day=c.day;c.heal(c.maxHp);c.give('bread');c.log('The cot is made up with a folded sheet between mattress and wall to hide the gap. An old friend has left a piece of bread under a plate.')
    })
    if(arrived(y,i)&&p.call!==c.day&&i!==0&&!unpaid(c.f,i)){
      const [label,skill,goods,amount]=[
        [],['Work at Fara’s stove','heart','bread',3],['Take a copy for Dove','lore','ink',2],['Share a shift on the lift','craft','iron',2],['Gather the school’s pears','wild','herb',3]
      ][i]
      add('local'+i,label,{group:'Pear Court',hours:p.elder===0?1:3,hint:'Once daily. '+amount+' '+c.item(goods).name+(p.elder===1?' and 3 coin.':'.')},()=>{
        p.call=c.day;c.give(goods,amount);c.xp(skill)
        if(p.elder===1)c.give('coin',3)
        c.log(['','An hour before the pots come off, Fara tests the bread with the side of her finger.','You take a pile of unclaimed letters down to the store and come back with ink.','The lift beds in on the landing above you. You can hear the whole mechanism rest.','At the end of the row you stop to gather herbs for the stew.'][i])
      })
    }
  }
  if(c.has('scNotch')&&['rim','quay'].includes(c.at)&&!unpaid(c.f,0)){
    const k=c.at==='rim'?'quay':'rim'
    add('oyster','Sail with Pell to '+c.place(k).name,{hours:1,group:'Pear Court'},()=>{
      c.move(k);c.log('It is a working trip. By landfall there is a fine white line across each finger from pulling on wet rope.')
    })
  }
}


const past=[
  ['Kit','“I used to go to a funeral and know exactly what was required of me. On Tuesday it was my brother. I had packed three different pairs of gloves.”',
    'You offer to take the next job in her place. On the way out, she puts her head briefly against the door jamb, where nobody else will see.'],
  ['Sedge','His sister sends the mail up in a barrow. He can no longer see the writing in the folds. “You can read them if you promise not to tell me what happened after they got there.”',
    'For a summer you read the names of towns to him. He has been to almost every one, or pretends he has.'],
  ['Malva','“I put so many doors in the place nobody can find their way out.” She tries a key in the desk. “I could have put in some chairs.”',
    'The two of you make chairs of different heights. Malva chalks the seat level on the wall each time a visitor sits down comfortably.'],
  ['Odo','There is a photograph of his mother on the table. He has much the same shape of face now. “How is it that she looks so young?”',
    'You pack two sandwiches and walk with him to the bottom of the steps. He eats his, then yours. “It’s been a while since anyone made me one.”']
]
const ballot=[
  ['Public beds','Keep a room for people who have nowhere to go after a hearing.','The woman who turns the key at night moves her bed downstairs so she can hear the bell.'],
  ['Paid instruction','Keep the teachers on wages and leave the school in their hands.','Everyone who had been obliged to stay late to finish the accounts takes a key home.'],
  ['Retired hands','Keep the pension promise to the night shift.','A treasurer with one good eye learns to recognise the old hands by their tread on the iron stairs.']
]
function costs(c){
  const y=c.f.yard
  return [
    Math.max(2,7-Number(y.policy==='open')*2-Number(y.room.includes(3))-Number(c.done('guild:refuge'))-Number(c.done('monk:common'))),
    Math.max(2,7-Number(y.policy==='fees')*2-Number(y.room.includes(2))-Number(c.rank('lore')>=5)-Number(c.f.verdict==='compact')),
    Math.max(2,7-Number(y.policy==='fund')*2-Number(y.charter==='shares')-Number(c.done('bar:counsel'))-Number(c.rank('heart')>=5))
  ]
}
const continuing=y=>alumni(y).length>=2&&!y.late
const complete=y=>elders(y).length>=2&&!y.late
const firstVote=[
  ['open','Keep an open door','Give the street committee a seat. The school gives up two coin and gains three public trust. Beds cost two less in old age.'],
  ['fees','Take paying boarders','Eight coin for the school. Two public trust lost. A paid staff costs two less in old age.'],
  ['fund','Settle a pension fund','Three coin for the fund, which pays out at retirement. Pensions cost two less in old age.']
]
const status=y=>qualified(y).map(i=>names[i]+' • '+lives[i].whereNext+' • '+(!arrived(y,i)?'first visit':y.people[i].elder>=0?'settled':y.age===1?'visited':'return')).join('\n')
const aftercare=y=>y.vote.map(i=>ballot[i][0]).join(' / ')
export function olderScene(c){
  const f=c.f,y=f.yard
  if(y.age===0)return 'The fourth stair is one of the old roads. On the upper landing a notice board has nine years of school accounts nailed to it. Time spent in the rest of the world still passes at the ordinary rate.\n\nClimb the stair to finish the first class. This ends recruitment, case work and appointments here. '+roll(y).filter(i=>!y.people[i].job).map(i=>names[i]+' leaves without a place.').join(' ')
  const title='School funds '+y.balance+' • Public trust '+y.petition+' • Director '+(y.leader<0?'vacant':names[y.leader])
  if(y.late)return title+'\n\nReturn to '+names[y.late.id]+' in '+lives[y.late.id].whereNext+'. You can raise school funds here before going back.'
  if(y.done)return title+'\n\nThe first lease is over. '+aftercare(y)+' survive.\n'+status(y)
  if(y.age===1){
    const a=y.leader>=0?'The appointment has been made. Decide how the school will pay its way.':continuing(y)?'Two people who came in to learn are willing to take your place. Choose one, then decide how to pay for it.':'Two students have to send word before the meeting. Find them where they work now.'
    return title+'\n\n'+a+'\n'+status(y)
  }
  const text=complete(y)?'The lease expires on Friday. Reserve money for the work you want to survive. A trusted school can ask the district for matching funds.':'Meet at least two of the old hands again before arranging the last budget.'
  return title+'\n\n'+text+'\n'+status(y)+'\n\nReserved • '+(aftercare(y)||'nothing')+'.'
}
function support(c,add){
  const y=c.f.yard
  if(y.done)return
  const tools=c.trait('focus')+c.rank('craft'),w=weatherAt(c)
  add('repairshift','Repair desks for the parish',{hours:Math.max(2,7-Math.floor(tools/2))+Number(w.wet&&!c.trait('rain')),group:'Reserve',hint:'Earn two school coin. Craft and focus save time.'},()=>{
    y.balance+=2;c.log('You plane the blotches out and fit a fresh length of wood to the back of the worst bench. The smallest pair of initials you leave intact.')
  })
  add('transfer','Put three coin in the reserve',{hours:0,cost:{coin:3},group:'Reserve'},()=>{
    y.balance+=3;c.log('The district clerk writes your name down twice. Once for the donation and once to remind himself to send you a receipt.')
  })
  if(y.age===2&&y.petition>=3)add('match','Claim matching funds',{hours:c.rank('lore')>=4?1:3,hint:'Trade three public trust for four school coin.',group:'Reserve'},()=>{
    y.petition-=3;y.balance+=4;c.log('You go through the old cases with the clerk. Each family found by the surveyor means another penny in the tin.')
  })
}
function finalBudget(c,add){
  const f=c.f,y=f.yard,fee=costs(c)
  for(const [i,[label,hint]] of ballot.entries()){
    if(y.vote.includes(i))continue
    add('save'+i,label+' • '+fee[i],{group:'The new lease',hours:0,hint,disabled:y.balance<fee[i]?'Need more school funds.':''},()=>{
      y.vote.push(i);y.balance-=fee[i];y.account.push(fee[i]);c.log('You reserve '+fee[i]+' for '+label.toLowerCase()+'.')
    })
  }
  if(y.vote.length){
    add('recount','Take back the last allocation',{group:'The new lease',hours:0},()=>{
      c.log('You draw a line through '+ballot[y.vote.pop()][0].toLowerCase()+'.');y.balance+=y.account.pop()
    })
    add('seallease','Sign over the school',{hours:3,group:'The new lease',hint:'Final. Only the reserved services survive. Keep all student contacts.'},()=>{
      y.done=true;c.give('scStool');c.mark('bequest','Passed Pear Court to the next generation')
      c.log(y.vote.map(i=>ballot[i][2]).join('\n')+'\n\n'+[
        'The lodgers carry their beds down to the street themselves.',
        'Lessons move to Sunday. Those who can afford the evening off take a turn in the chair.',
        'There is no money for the pension. On the last night the cooks pass a basket down both sides of the table.'
      ].filter((_,i)=>!y.vote.includes(i)).join('\n'))
      c.log(names[y.leader]+' catches you watching the door. “Come back and sit with us,” they say, and press a little stool into your hands.\n\nOn the way home you pass a woman and a boy carrying a broken school desk up the steps between them. There is a fresh split in the wood where someone has taken off the back. You show them how to go up backwards. It helps.')
    })
  }
}
function ongoing(c,add){
  const y=c.f.yard
  if(y.day===c.day)return
  if(y.vote.includes(0))add('nightroom','Sleep in the public room',{hours:6,hint:'Rest fully and pack two meals. Uses this day’s support.',group:'New lease'},()=>{
    y.day=c.day;c.heal(c.maxHp);c.give('bread',2);c.log('One night between clean sheets. In the morning the smell of frying onions brings you all the way downstairs.')
  })
  if(y.vote.includes(1))add('lecturer','Give a visiting lesson',{hours:3,disabled:bondHeld(c.f)?'Release the pension bond.':'',hint:'Earn six coin and 2 Lore experience. Uses this day’s support.',group:'New lease'},()=>{
    y.day=c.day;c.give('coin',6);c.xp('lore',2);c.log('Someone in the back has a question you cannot answer. You promise to be back next week.')
  })
  if(y.vote.includes(2))add('pension','Collect a half pension',{hours:0,disabled:bondHeld(c.f)?'Release the pension bond.':'',hint:'Four coin for old service. Uses this day’s support.',group:'New lease'},()=>{
    y.day=c.day;c.give('coin',4);c.log('The coins are warm from the pay clerk’s hand. The envelope is the kind you used to buy out of your own wages.')
  })
}
export function older(c,add){
  const f=c.f,y=f.yard
  if(!y.age){
    add('later','Climb nine years up the stair',{hours:4,hint:'Final for this class. Only appointed students keep a connection with the school.'},()=>{
      y.age=1;y.page='';y.visit=-1;y.work=[]
      c.log('You put a hand on the rail and climb. The nail you drove in on the first morning comes out under your palm. Nine years of rain have worked it loose.\n\n'+qualified(y).map(i=>names[i]+' is a '+lives[i].careers[y.people[i].job-1]+' in '+lives[i].whereNext+'.').join('\n'))
      c.give('scLatch')
    })
    return
  }
  if(y.done)return ongoing(c,add)
  support(c,add)
  if(y.late)return
  if(y.age===1){
    if(!continuing(y))return
    if(y.leader<0){
      alumni(y).forEach(i=>add('director'+i,'Give '+names[i]+' the keys',{hours:2,group:'The new director',hint:y.people[i].job===1?'Their supporters bring two public trust.':'Their employers add four coin.'},()=>{
        y.leader=i
        if(y.people[i].job===1)y.petition+=2;else y.balance+=4
        c.log(['Pell has to clear the table twice to find a place to sit.','Fara goes straight to the basin and puts water on to boil.','Dove asks to see the old attendance books.','Bram tries both ends of the table before taking a chair.','Isel begins by sending for her niece.'][i]+'\n\n“You can stay if you want,” '+names[i]+' says. You had not expected to be asked.')
      }))
      return
    }
    firstVote.forEach(([k,label,hint],i)=>{
      const fee=[2,-8,3][i]
      add('plan'+i,label,{group:'The next eighteen years',hint:hint+' Advance to year 27.',hours:6,disabled:y.balance<fee?'Not enough reserve.':''},()=>{
        y.balance-=fee;y.policy=k;y.age=2
        if(i===0)y.petition+=3
        if(i===1)y.petition=Math.max(0,y.petition-2)
        if(i===2)y.balance+=6
        c.log('There are eighteen winters in the space between two landings. At the top, an old person on the other side of the stair window raises a hand to greet you. You raise yours at the same time.')
      })
    })
    return
  }
  past.forEach(([name,text,reply],i)=>{
    if(y.consult.includes(i)||f.bond[i]<2)return
    add('oldfriend'+i,'Take tea with '+name,{group:'Old classmates',hours:2,hint:'A visit builds public trust.'},()=>{
      y.consult.push(i);y.petition+=2;c.xp('heart')
      c.log(text+'\n\n'+reply)
    })
  })
  if(complete(y))finalBudget(c,add)
}
export function futureNote(y){
  if(y.late)return 'Find '+names[y.late.id]+' in '+lives[y.late.id].whereNext+'.'
  if(y.done)return ''
  if(y.age===1&&continuing(y))return 'Choose the next director at Pear Court.'
  if(y.age===2&&complete(y))return 'Prepare the new lease in Pear Court.'
  return 'Call on two former pupils. '+status(y).split('\n').join('. ')
}

