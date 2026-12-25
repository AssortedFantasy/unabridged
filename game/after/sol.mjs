// The Copper Delve inquiry. The book is a key item, never taken from the
// player. Records stand even after a settlement. The letter may be refused.
export const openCase=()=>({appeal:false,interview:[],transcript:[],accounting:'',signed:false,reply:'',writ:'',bond:'',loom:0})
const sources=[
  ['afterHall','wages','Check the wage slips','Eight hands on the night turn at a coin a head. Nine coins out of the till. The ninth is entered as a payment to the man who rents the lamps. He died the year before Sol took up the job.','The pay envelope went out under the name of a dead lampman.'],
  ['afterMarket','tag','Trace the brass check','You ask who traded a copper check for a pair of socks. The constable empties a little cloth pouch on the counter. Number 53 is warm. “Man said his feet were cold. I could see that.”','The check in Sol’s own pocket is missing. The constable has number 53.'],
  ['afterBridge','widow','Talk to the dinner carrier','“Two tins, both full. He made me take one back.” The carrier leans against the hot brick. “He said the new boy was sick and didn’t want it.” She makes you write that down exactly.','There were two dinners. A new hand on the third floor was ill.'],
  ['afterRow','marks','Find the man with the old tattoo','Hob knows the numbering system without looking. “You put the district in the tens and the floor in the units. That was the company rule until they started letting the check numbers go with the job instead of the man.”','On the old checks the tens place was the district. The units were the level.']
]
const hearing=[
  ['Which job should have received the extra envelope?',['Lamp hire','Timekeeper','Cage boy'],1,'Nine coins went out. The lampman no longer lived to collect. Who kept the book?'],
  ['What floor did the timekeeper work?',['Third','Fifth','Seventh'],0,'The check is 53. Floor numbers go at the right.'],
  ['What do the two dinners prove?',['Two men ate','Sol ate twice','Only that two tins came down'],2,'Be precise about what the witness saw.']
]
export function solText(c) {
  const f=c.f
  if(!f.appeal)return
  if(!f.signed && c.at==='afterCourt') {
    const q=f.transcript.length
    return 'The entry for Sol Vell, timekeeper, gives no employer. His widow cannot collect an hour’s pay. His book gives the job title.\n\n'+(q<3?'Question '+(q+1)+' · '+hearing[q][0]:'You have proved his place on the roll. Sol wants you at Tarry Row before you sign.')+'\n\n'+sources.map(([p,key,,,summary])=>f.interview.includes(key)?summary:'Ask at '+c.place(p).name+'.').join('\n')
  }
  if(c.at==='afterRow' && !f.signed && f.transcript.length===3) return 'On the top stair is a man with two left boots on. One is split up the side. He is holding a folded letter very tightly.'
}
export function solLead(c) {
  const f=c.f
  if(!f.appeal)return
  if(f.signed && !f.reply) return 'Find Dene at the Fox and Firkin.'
  if(f.reply && !f.bond) return 'Tell Sol what Dene said at Tarry Row.'
  if(!f.signed) return f.transcript.length===3?'Find Sol at Tarry Row.':'Prove Sol’s employment in the Court of Open Wills.'
}
export function sol(c,add,desk) {
  const f=c.f
  if(!c.state.bag.deepBook)return
  const a=desk(c,add,'The missing timekeeper')
  if(!f.appeal) {
    if(c.at==='afterCourt') a('sol','Lay Sol’s paybook on the bench',{hint:'Seek a certified record for Copper Delve.'},()=>{
      f.appeal=true
      c.log('“The dead don’t earn wages,” says the clerk. You open the book at the last page. “Ah,” she says. “Is anyone going to mind if he comes off the relief roll?”')
    })
    return
  }
  if(!f.signed) {
    for(const [where,key,label,text] of sources) {
      if(c.at===where && !f.interview.includes(key)) a('check'+key,label,{season:true,hint:'Put this statement on the record.'},()=>{
        f.interview.push(key);c.log(text)
        c.xp('lore')
      })
    }
    if(c.at==='afterCourt' && f.transcript.length<3) {
      const n=f.transcript.length
      const [,choices,answer,hint]=hearing[n]
      const expert=c.rank('lore')+c.trait('focus')>=4 || c.done('deep:lifted')
      for(let i=0;i<choices.length;i++) a('swear'+i,choices[i],{season:true,hint:expert?hint:'An error sends you back for a correction.',disabled:f.interview.length>=2 || expert?'':'Hear two witnesses or reach lore plus focus 4'},()=>{
        if(i!==answer) {
          f.transcript.pop()
          c.log('The clerk strikes out the last line too and hands you the paper. “If I ever get drowned in a shaft I hope I get somebody who was listening.” '+hint)
        } else {
          f.transcript.push(i)
          c.log(['“Timekeeper.” She gives the word room on either side.','She turns to the third floor. There is a damp little patch where a name was washed out.','“Good. That is as far as the evidence will carry us.” The clerk gives you a room number in Tarry Row.'][n])
          c.xp('lore',2)
        }
      })
      if(c.done('deep:accord') || c.rank('heart')+c.trait('speech')>=6) a('jury','Bring the other shifts in to swear',{season:true,hint:'Take a collective statement instead.'},()=>{
        f.transcript=[1,0,2]
        c.log('At the third name the clerk puts down her pen. There are men still coming in from the street. “Enough. He was employed by them.” She hands you a room number at Tarry Row.')
      })
    }
    if(c.at==='afterRow' && f.transcript.length===3) {
      const sign=key=>{
        f.accounting=key
        f.signed=true
        c.give('afterProof');c.give('afterLetter')
        c.mark('sol','Restored Sol Vell to the wage roll')
        c.log('You put a name to the blank. He puts a cross beside it. “There’s no need to take your hat off,” he says. “You’ll want this, and I’d take it very kindly if you could deliver the letter.”')
      }
      a('levy','Transfer Sol off the relief roll',{hint:'His wage claim stands. Pay for his room from Aul’s budget.',price:4},()=>{
        sign('paid')
        c.log('He hides the rent receipt inside the split boot. “She won’t have to come here and ask for anything now.”')
      })
      a('ask','Let the former crew take care of Sol',{hint:'His wage claim stands. Use three votes or a home at Tarry Row.',disabled:f.public>=3 || f.placed.length?'':'Need three votes or settle a household'},()=>{
        if(!f.placed.length) f.public-=3
        sign('crew')
        c.log('The crew pass a hat. Someone puts in a brass token. Sol rubs it with the heel of his hand and the first thing he says is “That bastard still owes me money.”')
      })
      a('detach','Sign only for the hours',{hint:'His wage claim stands. Sol loses his room for now.'},()=>{
        sign('poor')
        c.log('He goes upstairs for his coat. There is a scuffle. The man who comes down in front of him is dragging an iron bedstead out through the door.')
      })
    }
    return
  }
  if(!f.reply && c.at==='inn') {
    a('letter','Give Dene the letter in private',{hours:1,cost:{afterLetter:1}},()=>{
      f.reply='private'
      c.log('“He writes such rubbish,” she says. She has got about halfway through it. You put a hand over your eyes. The paper makes the sound of someone crumpling it and opening it up again.\n\n“Tell him Ena got the latch open with her left hand today. Tell him to stop worrying about us.”')
    })
    a('read','Read the letter aloud to Dene',{hours:1,cost:{afterLetter:1},hint:'Sol describes his last shift.'},()=>{
      f.reply='open'
      c.log('Dene says she’s out of practice. You read. Sol writes that he let the new lamp boy go home sick. Recorded him as present so he could take the pay. Went to the third floor alone and when he heard the slab come down, put the lamp out.\n\n“Would he have heard us if we’d gone back?” Dene says. You have to tell her that he might.')
    })
  }
  if(f.reply && !f.bond && c.at==='afterRow') {
    a('reply','Bring Sol his wife’s answer',{season:true},()=>{
      f.bond='spoken'
      c.log(f.reply==='private'?'When you have finished he asks you to describe every step she took from the table to the stairs. He has not seen his wife walk away from him for a long time.':'Sol lets you get as far as the lamp. “She’ll have read the rest,” he says. “Did she read where I put the key?”')
      c.log('You walk with him as far as the door of the copper shop. He asks you to wear a locket until he gets home, and for the first time it seems to occur to him that he won’t.')
      c.mark('answer','Took an answer back across Stillwater')
      c.give('afterLocket')
    })
  }
  if(f.accounting==='poor' && c.at==='afterRow') a('rentSol','Rent a bed for Sol',{price:3,hint:'Find him a permanent room.'},()=>{
    f.accounting='paid';f.public+=2
    c.log('He has been sleeping at his desk. Under the papers there is a pillow made out of a rolled-up pair of socks.')
  })
}
