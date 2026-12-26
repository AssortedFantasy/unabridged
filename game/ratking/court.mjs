import {names,moves} from './gauntlet.mjs'
// Seat 1 calls for assent, seat 6 always opposes. Each other rat follows a
// beloved predecessor, contradicts an enemy or consults their own principles.
const loves = [3,4,0,2,5,1], hates=[5,2,4,1,0,3]
export const tandem = (seat,i)=>i>0 && loves[seat[i]]===seat[i-1]
const wants=[
  'Clip a purse off the last visitor and let them survive the room.',
  'Mint a coin against an already marked target.',
  'Hurt two or more visitors with one fall of stone.',
  'Send someone running with the funeral after at least two others have fled.',
  'Drive out at least two visitors with one performance.',
  'Reverse a line of two or more so someone with no trick or a tin hat now leads.',
]
const meals=[
  {
    food:'Chop has a little boy inside her apron. He is sitting very still and counting the empty purses. There is a pen of animals behind the kitchen, the most peculiar assortment you have ever seen. Many have collars.',
    secret:'“Everybody is expecting meat tonight. I’ve been keeping them on broth.” The boy turns the page of his book. “Since the old heifer calved,” he says.',
    back:['Buy oats from the purse. Hide the animals.','Chop teaches you how to make stock out of turnip peelings. The boy practices a cough to cover the sound of the cow.'],
    sell:['Sell tickets to the menagerie.','There is quite a run on the kitchen. The proprietors of two local inns come away with a forgotten dog and three sheep respectively. Chop will never speak to you of food again.'],
  },
  {
    food:'Slit makes a beautiful paper flower. Under a wing of his desk you find a press, a pot of glue and several hundred pictures of his father’s head in profile.',
    secret:'“He was the king, for an hour. Before they found five others small enough to fit. I should like there to be money with my father on it. Just once I should like to see his nose in a tart.”',
    back:['Take the new coin to market.','An old mouse squints at the coin and bites it. “Oh aye. Him. Used to come by on Thursdays for a shave.” Slit has to go outside for a bit.'],
    sell:['Bring the dies to the treasury.','A round file takes the nose clean off. It is important that the public understand the currency. The paper flower on your pillow is a briar.'],
  },
  {
    food:'Grout serves you the innards of a walnut. The little sawdust streets in the other half of the shell have names. He shows you the market and a school and the proposed line of a new canal.',
    secret:'“We keep losing streets into the throat. You go back to your old neighbourhood and there’s nothing but a big sigh coming up. I’ve had to put the people somewhere.” He hands you a lens. One of the inhabitants is calling for a cab.',
    back:['Give the shell its own district.','It fits comfortably inside the crook of a long-neglected elbow in the drain. The first boat is through by teatime.'],
    sell:['Let the rich look through the lens.','They pay very well to see a poor quarter from above. They like to read the washing lines. Soon the people down there start drying their clothes inside.'],
  },
  {
    food:'Widow sits with you on the edge of an open grave. She peels an apple down to six small teeth. You share them, taking turns.',
    secret:'“I have buried most of this king myself. They forget how old I am. Every time one dies we tie another in. But where do the old tails go?” You look at your feet. The rootlets projecting from the soil are pink and scaly.',
    back:['Help her groom the dead.','You comb for fleas in the long grass of the graveyard. Occasionally a root twitches under your hand, a reflex from some pleasant dream.'],
    sell:['Cut a sample for the university.','There is a small commotion underground. By the time you sit back the little white hand resting on yours has withdrawn.'],
  },
  {
    food:'Moth has hired the entire theatre. The house lights go down. A magnificently fat rat steps forward in a patched silk coat and asks if the baby has come.',
    secret:'The last act is long. At the end of it Moth takes off the fat suit. “I wrote a comedy about my father. I can’t tell if it’s any good. Nobody laughs at a king.”',
    back:['Sit in the seat by the draught and heckle.','It turns out the business with the mop is very funny. Moth takes a bow so low you have to disentangle a whisker from a nail.'],
    sell:['Publish the play as a true account.','The mop sells papers. Moth misses the funeral of an old friend for fear of being asked about the mop.'],
  },
  {
    food:'Kite boils her own egg in her helmet. Sitting under her bunk are five little helmets made from the heads of thimbles, all boiled to a shine.',
    secret:'“Here is the muster.” The names become smaller and smaller. At the bottom of the page they are written in an unsteady hand, as by a child. “The law says we may take them when they can sign. I’ve been teaching them to forget.”',
    back:['Blot the last page.','The smallest of the helmets becomes a flowerpot. Inside, a single green thread begins to uncoil.'],
    sell:['Turn in the muster for the bounty.','The recruiting sergeant has a trick with a plum. All the little ones queue up to see it. Kite sits down heavily and splits the shell of her egg.'],
  },
]
export const bills = [
  ['Long tails','One extra pull at entry, up to five.',[0,1,3],2],
  ['Open pockets','Double silver dropped or taken in the halls.',[1,2,5],4],
  ['The blindfold','Once per audience, let one visitor pass a room unharmed.',[0,3,4],3],
  ['The recess','Once per audience, undo the last unfinished room.',[2,3,5],3],
  ['Right of passage','Send a second boat below, with its own actions and hold.',[0,2,4],5],
  ['The old alphabet','Read the letters in the roots and disable a hazard below.',[1,4,5],5],
]
const index=[0,1,2,3,4,5]
export const braid=f=>f.seat.map((n,i)=>names[n]+(tandem(f.seat,i)?' ♥':'')).join(' › ')
export const doneMeals=f=>f.deals.filter(Boolean).length
export const solved=f=>f.winners.filter(x=>x>=0).length
export function vote(f,b) {
  const rows=[]
  f.seat.forEach((n,i)=>{
    const prev=f.seat[i-1], yes=rows.at(-1)?.yes
    const [v,why] = f.fix===n ? [true,'your demand'] : !i ? [true,'chair'] : i===5 ? [false,'opposition'] :
      loves[n]===prev ? [yes,'follows '+names[prev]] :
      f.speech[1]!==4 && hates[n]===prev ? [!yes,'defies '+names[prev]] :
      [bills[b][2].includes(n),'own vote']
    rows.push({n,yes:v,why})
  })
  return rows
}
export const votes=(f,b)=>vote(f,b).filter(v=>v.yes).length
const fee=(f,b)=>f.winners[4]===0?0:bills[b][3]
export function courtScene(f){
  const n=f.who
  switch(f.page){
    case 'seat': return 'From lip to tongue · '+braid(f)+'\n\nSwap any two. '+(f.speech[1]===4?'Since Wick untied the King, every rat after the first can recover a pull by scaring someone away. Rivals no longer contradict.':'A heart means a follower of the rat immediately ahead. If the follower sends anyone running you recover one pull.')+(f.bill>=0?'\n\n'+bills[f.bill][0]+' · '+votes(f,f.bill)+' yes.':' The braid also sets the order of votes.')+(n>=0?'\n\nMove '+names[n]+' to which seat?':'')
    case 'table': return 'Keep a secret for a loyal vote and a hand with the queue. Once per audience, an ally can reverse the line in their room for free. Selling a secret pays 8 silver and a royal breath. Both teach a new room trick. Earn invitations by finishing audiences.\n\n'+index.map(i=>names[i]+' · '+(f.deals[i]===1?'loyal':f.deals[i]===2?'sold out':f.ready[i]?'invitation waiting':wants[i])).join('\n')
    case 'dinner': return meals[n].food+'\n\n'+meals[n].secret+'\n\nEither choice permanently teaches '+names[n]+' this trick · '+moves[n][2]+'.'
    case 'bill': return bills[f.bill][1]+'\n\n'+vote(f,f.bill).map(({n,yes,why})=>names[n]+' · '+(yes?'yes':'no')+' ('+why+')').join('\n')+'\n\n'+(f.decisions[2]===2?'Three yes votes pass with the crown.':'Four yes votes pass a law.')+' Swap seats or call in one dinner debt. A purchased vote also changes what the next rat hears.'
    case 'laws':return (f.speech[2]===4?'Wick waived breath costs.':'One royal breath per law.')+' Turn every visitor away to get one.\n\nThe chair votes yes, the last rat no. Others follow a friend, contradict a rival or vote freely. A dinner ally or one bought vote can break any of these rules.'
  }
}
export function court(c,add,goto){
  const f=c.f, n=f.who
  const free={hours:0}
  if(f.page==='seat'){
    f.seat.forEach((id,i)=>{
      if(n===id)return
      const simulated = f.seat.map(v=>v===id?n:v===n?id:v)
      const after=n>=0&&f.bill>=0?votes({...f,seat:simulated},f.bill)+' yes after swap.':''
      add('seat'+id,(n<0?'Move ':'Swap with ')+names[id]+' · seat '+(i+1),{...free,hint:n<0?'Follows '+names[loves[id]]+(f.speech[1]===4?'':', defies '+names[hates[id]])+'. '+moves[id].slice(0,f.deals[id]?3:2).join(' / '):after},()=>{
        if(n<0){f.who=id;c.log(names[id]+' holds still.')}
        else{
          const j=f.seat.indexOf(n)
          f.seat[i]=n; f.seat[j]=id
          f.who=-1; c.log(braid(f))
        }
      })
    })
    if(n>=0)add('cancel','Leave the braid alone',free,()=>{f.who=-1;c.log('You let go.')})
    if(f.bill>=0)goto('bill','Return to the vote')
  }
  if(f.page==='laws')bills.forEach(([title,hint],i)=>{
    if(!f.laws[i])add('bill'+i,title+' · '+votes(f,i)+' yes',{hint,...free},()=>{f.bill=i;f.fix=-1;f.page='bill';c.log(title+'. '+hint)})
  })
  if(f.page==='bill'){
    const b=f.bill, cost=fee(f,b),air=Number(f.speech[2]!==4)
    add('pass','Enact for '+air+' breath and '+cost+' silver',{disabled:votes(f,b)<(f.decisions[2]===2?3:4)?'Need more yes votes.':f.air<air?'Turn everyone away for a breath.':f.cash<cost?'Short of silver.':''},()=>{
      f.cash-=cost; f.air-=air;f.laws[b]=true;f.bill=-1; f.page='';f.fix=-1
      c.log('Little hands go up. '+bills[b][0]+' passes. '+bills[b][1])
      c.xp('guile',2); c.mark('law'+b,bills[b][0])
    })
    goto('seat','Rearrange the vote')
    for(const {n:id,yes} of vote(f,b))if(!yes) {
      const price=f.deals[id]===1||f.speech[2]===4&&f.deals[id]===2?0:f.deals[id]===2?5:3
      add('fix'+id,'Secure '+names[id]+' · '+(price?price+' silver':'ally'),{...free,hint:'Replaces any other demand. No refunds.',disabled:f.cash<price?'Need more silver.':''},()=>{
        f.cash-=price; f.fix=id;c.log(names[id]+' will speak for you.')
      })
    }
  }
  if(f.page==='table')index.forEach(id=>{
    if(!f.deals[id]&&f.ready[id])add('eat'+id,'Dine with '+names[id],{...free,hint:moves[id][2]},()=>{f.who=id;f.page='dinner';c.log('A private table for two.')})
  })
  if(f.page==='dinner')for(const choice of ['back','sell']){
    const [label,result]=meals[n][choice], loyal=choice==='back'
    const voteCost=f.speech[2]===4?'Wick cleared the vote debt.':'Their vote now costs 5.'
    const deal=loyal?'Permanent ally. Free vote and free reversal in their room. One reversal per audience.':'Get 8 silver and 1 breath. '+voteCost
    add(choice,label,{hint:deal+(f.winners[4]===3?' Wren adds a breath.':'')},()=>{
      f.deals[n]=loyal?1:2;f.page='';f.who=-1
      if(!loyal){f.cash+=8;f.air++}
      if(f.winners[4]===3)f.air++
      c.xp(loyal?'heart':'guile',2)
      c.mark('dinner'+n,(loyal?'Kept ':'Sold ')+names[n]+'’s secret')
      c.log(result+'\n\n'+names[n]+' teaches you a trick. '+moves[n][2]+'.')
    })
  }
}


