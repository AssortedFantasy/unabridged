import {finish} from './office.mjs'


// Nimm. The coroner's cylinder records three different distances from the
// skin, and at three speeds. Unused witnesses still have things to say at
// the end. The court requires the name, moving part and intended audience.
const voices=['Melt’s great-aunt','The Tenant','A boy from Riding']
const speeds=['Slow the thread','Let it run','Race it']
const tracks=[
  [
    'A kitchen. A woman fighting with the lid of a jar. “My sister thinks the size of him means he ought to be working. If she saw him down on the beach, you know, making little hills and the moats round them. He’s just the same age as yours.”',
    '“I noticed a blister on the thumb. Something in it, darker than a seed. I’d been rubbing his back all night. He said the itch was terrible under the new district.” A long rustle. “I’ll show you.”',
    'A tiny sharp voice comes through the sound of scratching. “His age, his age, his age.” Then so high you almost miss it, “Write to the landlady. She can make them take the houses off.” You hear the little crack of a pen nib.'
  ],
  [
    '“I took dictation as usual at the window. They would send up parcels by means of a kite. Wonderful views, especially from the right. The left had a little wax in it and a great number of beds.”',
    '“I had a great deal of work. The back was getting worse, you see. I had to copy a petition onto something that would keep, so the landlady could hear it read when she came up.” The coroner asks to look at her hands. “It’s in my mouth.”',
    'A roughness like someone filing a nail. You can just hear the words. “Madam, your boy will die of the weight. Your boy will die. Your boy will die.” Someone is practising a petition. The last time through, someone else starts to say it too.'
  ],
  [
    '“I slept there as a rule. Under the eaves of the ear, where the noise from the street was modest. That night the house was so hot I went up the spiral and slept in one of her beds.” A yawn as long as a season in prison.',
    '“I knew old Nimm by her knock. Slow, quick, slow. I got out of bed to let her in. I could hear a little piping after her. It’s a good echo. I piped a little myself.”',
    'A little boy saying, “Your boy will die.” Someone in the bed beneath him stirs. “Mother?” says a voice deep enough to rattle the wall of the court. Then a great rolling sound, and the scream of hinges pulled out of the city gates.'
  ]
]
const answers=[
  ['Who came up with the petition?',['The creature under the nail','The lodger','The boy in the bed'],0,'Listen for the smallest voice in the scratching.'],
  ['Who was meant to hear it?',['A magistrate in Riding','The City Boy','The Boy’s mother'],2,'Who owns the house and the bed Nimm rents?'],
  ['Who repeated it into the ear?',['Nimm','Her young guest','The creature itself'],1,'Listen to the guest’s piping and who stirs underneath him.']
]
export function earScene(c) {
  const s=c.f.casebook
  if(!s)return 'On the floor of the chamber a snail is dragging itself round a spiral groove. Each time its tongue passes over a mark in the shell a dead person begins to speak. The coroner, deaf in both ears, is waiting with her pen.'
  if(s.right===3)return 'The coroner holds the nib above a clean sheet of paper. Below the desk, somebody is filling a sack with stones. That is what they do here when they bury a thing the living would like to go on hearing.'
  const heard=speeds.filter((_,i)=>s.heard.includes(s.voice*3+i))
  return 'Cylinder · '+voices[s.voice]+' · '+(heard.length?'heard '+heard.join(', '):'no speeds heard yet')+'. '+s.heard.length+'/9 fragments.\n\n'+answers[s.right][0]+' '+(s.clue?answers[s.right][3]:'Listen through the spiral or give your answer. Finish all nine fragments before the last answer to keep a copy.')
}
export function ear(c,add) {
  const f=c.f,s=f.casebook,group='The inquest'
  if(!s) {
    add('record','Take down the depositions',{group,hint:'Three witnesses, each recorded at three speeds. You can revise a mistaken answer.'},()=>{
      f.casebook={voice:0,right:0,heard:[],clue:false}
      c.log('“You can have the first two rows to yourself,” the coroner signs. “The murder was a long time ago. Nobody comes any more.” She hands you a pencil and a tuning fork. “Give me facts first. Blame last.”')
    })
    return
  }
  if(s.right<3) {
    voices.forEach((name,i)=>{
      if(s.voice!==i)add('voice'+i,'Turn to '+name,{group,hours:0},()=>{
        s.voice=i
        c.log('The snail turns slowly in your hand. '+name+' takes a deep breath.')
      })
    })
    speeds.forEach((label,i)=>{
      const index=s.voice*3+i
      add('speed'+i,label+(s.heard.includes(index)?' again':''),{group,hours:s.heard.includes(index)?0:1},()=>{
        c.log(tracks[s.voice][i])
        if(!s.heard.includes(index))s.heard.push(index)
        if(s.heard.length===9&&c.mark('heard','Heard the entire original inquest')) {
          c.give('shDeposition'); c.xp('lore',2)
          c.log('You oil the last corner of the shell. The snail eats its way through the tape twice and drops a little copy of the whole inquest into your hand.')
        }
      })
    })
    const [question,options,right,clue]=answers[s.right]
    options.forEach((answer,i)=>add('say'+i,answer,{group:question,hours:0,disabled:s.heard.length<3?'Hear at least three fragments':''},()=>{
      if(i!==right){
        s.clue=true
        c.log('The coroner shakes her head. “It doesn’t fit. '+clue+'”')
      } else {
        s.clue=false
        c.log('“'+answer+',” she mouths, and writes it down with a flourish. '+(s.right===2?'“Now look me in the eye. Whom do we blame?”':answers[s.right+1][0]))
        s.right++
      }
    }))
    return
  }
  add('fault','Name the builders of Riding',{group,hint:'Hold the city liable. The families pay a fine in ink. Lose the original recording.'},()=>{
    c.give('ink',5)
    finish(c,'ear','fine','Held a city answerable for the life beneath it','The first fine arrives in a barrel much too big to get through the door. It sits there while the coroner spends nineteen years, as the court counts time, writing to each of the people who built a wall or laid a brick. The last letter is to her mother. There is a little ink left at the bottom for you.')
  })
  add('pardon','Return an open verdict',{group,hint:'Preserve the recording for other hearings. Listen at the Lettered Coast for a daily lesson.'},()=>{
    finish(c,'ear','open','Left the great inquest open','“There’s a matter of rent,” the coroner signs. She pays it herself. Then for the first time in a thousand years she takes off the heavy black wig. “I have been coming in every morning to see if he might be brought back. I suppose I’ll be coming in tomorrow.”')
  })
  add('witness','Let the dead hear the evidence',{group,disabled:!c.has('shDeposition')?'Hear all nine fragments before answering the last question':'',hint:'Leave a copy for the Boy. Gain his childhood whistle for use in a church.'},()=>{
    c.give('shWhistle')
    finish(c,'ear','witness','Gave the Boy his own account','You turn the snail over. In the bed beneath the bed a child listens to the whole thing lying very still. “Did she get the letter?” he asks. The coroner nods. You hear an immense and ragged sigh. Something small and hard shoots out of the dark. A whistle, little enough for someone learning to use a spoon.')
  })
}

// Six contracts, four rival households. At each lot the high bidder spends
// their offer. A holder may opt out, so passing burns rival capital. Winning
// an adjacent gift sometimes reduces a later offer. No real coin at risk.
const bidders=[
  ['Nib','The cobbler with two sets of hands, one pair good, the other uncommonly beautiful. Wants the garden, sleep and his Sunday.'],
  ['Orla','A cook with a bread oven on wheels. “A person must not be tied down. Of course the furniture must be.” Wants the bed and road most of all.'],
  ['Hen','A younger sister of a much richer sister. Needs the name for business and the garden for her dahlias.']
]
const lots=[
  ['Bed','Each night he sleeps with both hands under his cheek, facing the door.',[1,4,2]],
  ['Garden','A pear tree, a broken spade. The first bite of each fruit is his.',[5,1,4]],
  ['Name','The right to sign the marriage entry. A whole page has been left for the signatures.',[0,3,6]],
  ['Sunday','His services from dawn to the end of the day. No duty more onerous than the turning of a wheel.',[5,2,2]],
  ['Road','The right to leave him, with the use of his fine pair of grey mules.',[1,6,3]],
  ['Sleep','The right to the company of his dreams. A train goes through to the country where he was young.',[4,0,2]]
]
const combinations=[
  [0,5,'Keep his nights','Each spouse visits once in a dream. Get a blanket that produces cloth whenever you rest at the inn while vowed.'],
  [1,3,'Keep his Sundays','One day in seven belongs to him. Grow fruit in his garden at the Yearwood.'],
  [2,4,'Send him away by name','Give him back his name and the right to leave. Receive a gem and a precedent for community of goods.']
]
const owns=(s,i)=>s.won[i]===3
function prices(s){
  return lots[s.round][2].map((n,i)=>Math.min(6,s.bank[i],Math.max(0,n+s.raise[i])))
}
function high(s) {return Math.max(...prices(s))}
const market=c=>c.done('heist:trial')||c.state.bag.heistPardon||c.rank('guile')>=4
function open(c) {
  c.f.auction={round:0,cash:market(c)?14:12,bank:[8,9,9],raise:[0,0,0],won:[],peek:false,known:[],trade:false}
  c.log('Dowry is sitting on a bench, polishing the sole of one boot against the other. The auctioneer stands on a cushion to look him in the eyes. “The man cannot possibly keep all his promises. We begin the disposal of his day.” You receive a saucer of white beans. Each house has its own, smaller saucer. Highest bid pays in full. Ties go to the oldest bidder, which is always you according to the papers.')
}
export function coinScene(c) {
  const s=c.f.auction
  if(!s)return 'The chapter house of the Poor Relations contains an absurd number of doors. Through each, at the same moment, the same thin young man comes in holding a different bunch of wildflowers. In the middle of the hall they push him onto a bench.'
  const held=lots.filter((_,i)=>owns(s,i)).map(([name])=>name)
  const status='Yours · '+(held.join(', ')||'nothing')+' · '+s.cash+' beans. '+bidders.map(([name],i)=>name+' '+s.bank[i]).join(' · ')+'.'
  if(s.round===6)return status+' The auctioneer is gathering up the beans.'
  const [name,desc]=lots[s.round]
  return status+'\n\n'+name+' · '+desc+' '+(s.peek?'Bids · '+prices(s).join(', ')+' in seating order.':'Bid up to six. Ties favor you. Read the households or pay a bean to see all offers.')+' Pairs to aim for · Bed & Sleep, Garden & Sunday, Name & Road.'
}
export function coin(c,add) {
  const f=c.f,s=f.auction,group='Poor Relations'
  if(!s) {
    add('auction','Take your place at the wedding sale',{group,hint:'12 bidding beans. Gain two more with a court pardon, the heist inquiry or Guile 4. You can replay until you choose a settlement.'},()=>open(c))
    return
  }
  add('rerun','Return the promises and start again',{group,hours:1},()=>open(c))
  if(s.round===6) {
    const have=s.won.filter(i=>i===3).length
    if(!s.trade && have)for(const [i,[name]] of lots.entries())if(!owns(s,i)){
      const seller=s.won[i],want=lots.findIndex((lot,j)=>owns(s,j)&&lot[2][seller]>=3)
      if(want>=0)add('barter'+i,'Trade '+lots[want][0]+' to '+bidders[seller][0]+' for '+name,{group:'One private exchange',hours:0,hint:'The eldest promise they value at three or more. One exchange only.'},()=>{
        s.won[i]=3;s.won[want]=seller;s.trade=true
        c.log('They spit on their palms. The promise passes across warm as a little cake.')
      })
    }
    combinations.forEach(([a,b,label,hint],i)=>{
      add('settle'+i,label,{group,hint,disabled:owns(s,a)&&owns(s,b)?'':'Need '+lots[a][0]+' and '+lots[b][0]},()=>{
        if(i===0)c.give('shBlanket')
        if(i===2)c.give('gem')
        finish(c,'coin',['bed','sunday','name'][i],['Shared Dowry’s dreams','Won Dowry a day of rest','Gave Dowry the means to leave'][i],[
          'He lies down here in the middle of the dirty floor. Orla rolls up her coat for his head. You get out of bed one night to find a man in a fruit picker’s apron standing in your room, hat in hand. “My appointment,” he says. You find him a chair. You hear them talking in a happy undertone until daybreak.',
          'The two of you go to see the tree. An old grey pear as tall as a house, with just the one pear left on it. “Don’t you dare,” he says. You sit on the wall for the afternoon, watching the wasps enjoy themselves.',
          'His name, which you are surprised to learn, is Sid. He whistles to the grey mules. They know it very well indeed. As the first of them goes by he drops a little white stone in your hand. “Show the others,” he says. “If you can go, you can always come back.”'
        ][i])
      })
    })
    return
  }
  bidders.forEach(([name,text],i)=>{
    if(s.known.includes(i))return
    add('readbid'+i,'Sit beside '+name,{group,hours:0,hint:'Hear their interests and their current bid.'},()=>{
      s.known.push(i)
      const offer=prices(s)[i]
      c.log(text+' '+name+' has '+offer+(offer===1?' bean':' beans')+' in hand.')
    })
  })
  if(!s.peek)add('peek','Inspect all three hands',{group,hours:0,hint:'Pay a bean.',disabled:s.cash>0?'':'Out of beans'},()=>{
    s.peek=true;s.cash--
    c.log('You turn the spoon over. The polished bowl shows a row of open hands.')
  })
  for(let bid=0;bid<=Math.min(6,s.cash);bid++) {
    add('bid'+bid,bid?'Bid '+bid:'Pass',{group:'Auction',hours:0},()=>{
      const top=high(s)
      const i=bid&&bid>=top ? 3:prices(s).indexOf(top)
      const label=lots[s.round][0]
      if(i===3) {
        s.cash-=bid
        c.log('You keep '+label+' for '+bid+'. The groom gravely initials your wrist.')
      } else {
        s.bank[i]-=top
        c.log(bidders[i][0]+' keeps '+label+' for '+top+'. The beans go into the soup pot.')
      }
      s.won.push(i);s.round++;s.peek=false
      // A win blunts ambition for one lot. A losing rival who was in
      // contention bids harder. Limited hands keep these effects bounded.
      s.raise=s.raise.map((_,j)=>i===j?-1:lots[s.round-1][2][j]>=4?1:0)
    })
  }
}

// An open verdict preserves missed testimony. The sand hearings never
// alter the original record or award the copy needed at the inquest.
const visitors=[
  'The witness today is the Boy’s cousin. She brings a drawing of him in a very small hat. “No, that’s the right size. When he’d outgrown a thing he used to keep it about him.”',
  'A bricklayer coats his palms in wet sand. One over another he stacks them until they reach his chin. “You did know there was a boy?” the clerk asks. “Oh yes. We were trying to get a roof over him.”',
  'A grey nurse asks the coroner for a hand with her tape measure. Together they go a good half mile along the wet sand. “Now,” she says, “if you’d just give me a pin. That’s where his foot came to last June.”'
]
export function inland(c,add) {
  if(!c.f.order||c.f.tithe===c.day)return
  if(c.at==='ink'&&c.done('shrine:open'))add('lecture','Attend the inquest on the sand',{group:'Temple gifts',hint:'Gain 2 lore and 1 heart. One temple gift per day.'},()=>{
    c.f.tithe=c.day;c.xp('lore',2);c.xp('heart')
    const s=c.f.casebook
    const day=s.hearings||0
    const missed=tracks.flatMap((lines,v)=>lines.flatMap((text,i)=>s.heard.includes(3*v+i)?[]:[voices[v]+' · '+speeds[i]+'\n\n'+text]))
    c.log(day<missed.length?'The coroner puts the shell to the sand. “There was a passage you missed.”\n\n'+missed[day]:visitors[(day-missed.length)%visitors.length])
    s.hearings=day+1
  })
  if(c.at==='orchard'&&c.done('shrine:sunday'))add('pear','Shake the old pear tree',{group:'Temple gifts',hint:'Take provisions equivalent to three bread and two herbs. One temple gift per day.'},()=>{
    c.f.tithe=c.day;c.give('bread',3);c.give('herb',2)
    c.log('Someone has already taken a bite of the largest. You can see where a tooth is missing.')
  })
}
