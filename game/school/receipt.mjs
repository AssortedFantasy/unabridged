import {calls} from './calls.mjs'
import {names,earn} from './night.mjs'

// The original call, not the best result or the most recent replay, is
// what the family lived through. Their written record can also keep a
// former pupil in paid work. One family may set the rules for the whole file.
export const receiptDefaults=()=>({redress:null,sealDay:0})
export const receiptItems={
  scCopy:{name:'Counterpart of the night register',desc:'A section cut from one long sheet and kept by a person named on it. Read against the other half to check both edges.',slot:'offhand',traits:{focus:2,heart:1}},
  scToken:{name:'Journeyman’s tally',desc:'A finger of horn, split along its length. The other half pays one person to speak for themselves at the Last Court.',slot:'tool',traits:{guile:1,lore:1}}
}
const files=[
  {at:'market',title:'an old tool roll',person:'Willa',kin:'her father',proof:'a line on an inventory',
    seen:[
      'The extra winter cost her a place on the line of cabinet makers at the market. She makes packing boxes now. They pay by the dozen.',
      'The saw went with the next apprentice. Willa bought it back with six mornings of work when the shop closed.',
      'Her father got the saw back in time to use it. Willa says the first thing he cut with it was a new lid for the tool chest.'],
    wound:'The notch you recorded proves who owned the saw. It also proves which apprentice broke the terms of her indenture. The employers’ society has ordered a copy.',
    ask:'“Can you say it was ours without saying it was me?”',
    open:'She brings her tool roll to the market gate. The new custodian recognises the notch in the saw. He asks to see her indenture before he will let her join the line.',
    hidden:'Her father’s initials remain on the tool. Willa lays a row of hinges out on the new bench. On Saturday she will take her own apprentice.'},
  {at:'green',title:'a kitchen list',person:'Mara',kin:'the families upstairs',proof:'a receipt for eight pots',
    seen:[
      'One of the women who was there remembers how a spoon at the far side of the pot looked through the soup.',
      'All eight kitchens ate. Three families went up in the rent book. Two moved on that winter.',
      'You gave out every portion without taking a single name. The clerk copied the house number from the back of the first ticket.' ],
    wound:'The house has been sold. The new owner is claiming eight sets of arrears. Your report is the only written evidence that there were ever eight households.',
    ask:'“Will the court take eight pots to mean eight families?”',
    open:'At the next rent day a man in a black cap knocks on every door. There is an argument about whether a family can be said to live in a passage.',
    hidden:'The court has a receipt for food prepared. Nobody has a count for the rooms. In the autumn, a carpenter comes to put a window in the passage.'},
  {at:'still',title:'two names on a death plate',person:'Hay',kin:'the other widow',proof:'a second cup in the porter’s book',
    seen:[
      'She learnt of the burial from the man who came to take away the bed. It was raining on the day, he thought.',
      'Hay got in. The other woman sat in the yard and counted the loads of washing that went by on the way to the river.',
      'Each saw the other cry. Each saw the little scar. They lived in adjoining rooms for the last part of the winter.'],
    wound:'A second marriage disqualifies both women from the widow’s quarter. The steward has sent to Lorn for the number of cups used in the room.',
    ask:'“Tell me what the boy who brought the cups put in his book.”',
    open:'An agent at the quarter writes across two applications in a single stroke. Hay and the other widow walk back along the water as if they had nowhere to be.',
    hidden:'Nobody in the quarter sees the two women together. They leave the letters behind the loose brick by the fruit stall.'},
  {at:'spire',title:'the dye works insurance sheet',person:'Mel',kin:'the night worker',proof:'a second payroll mark',
    seen:[
      'Mel has a good pair of boots now. When the three of you stop in a doorway she shows you how each heel has been built up to take the weight.',
      'The night woman was admitted to a room in the hospital as a visitor. She stayed there that way for three weeks.',
      'The insurance office paid both shift workers. Mel still has one half of the letter. The woman on nights has the rest.'],
    wound:'The inspector has come back for the name of the woman on nights. The contractor says she left another household still owing him a season.',
    ask:'“Can you let him see the shift and leave her out of it?”',
    open:'The office acknowledges the second wage. The new inspector waits under the awning outside the dye works until the next shift changes.',
    hidden:'The inspector gets a notice about the mill. At the foot of the paper where the contractor expected a name he finds the hours of work.'},
  {at:'quay',title:'a ferry manifest',person:'Mick',kin:'his mother',proof:'a child’s drawing of the landing',
    seen:[
      'He remembers the second night on the bench, when somebody put a whole blanket round him, shoes and all.',
      'His mother kept going down to the old landing by mistake for a year afterwards. She would get all the way to the water before she remembered.',
      'He had forgotten the end of that day until his mother described the way you came down the landing with him balanced on one hip.'],
    wound:'The new boatman wants to use Mick’s drawing in an advertisement. A mark in the corner gives the address of the house his mother went to considerable trouble to leave.',
    ask:'“Could you give it back to me? I think I could do a better one now.”',
    open:'The new master has it printed on the back of every ticket. Mick begins to take the long way home after work.',
    hidden:'He makes a new picture. All the children are there, in hats. There is nothing in the corner except the river.'},
  {at:'court',title:'the wall at the prison',person:'Vetch',kin:'his daughter',proof:'the line of years on the wall',
    seen:[
      'His daughter took a washing job across town. He took her shift on the steps. His hands still come together on his knee as if there were a pole between them.',
      'There is a patch of lime on the stair the size of a man’s body. A dark line comes up through it in the rain.',
      'The superintendent came out. Vetch watched him go all the way down the steps, counting under his breath.'],
    wound:'A new steward has read the list of descendants. He says a release valid for the father cannot be held to extend to the next generation.',
    ask:'“Could she be my child and still not be anybody’s servant?”',
    open:'The steward goes through the packet line by line. In the margin he writes, to be reviewed upon the death of the present holder.',
    hidden:'The only name the office can find is that of a man dead for thirty years. Vetch calls for his daughter after the late shift to tell her in person.'}
]
const welcome={
  siege:['You still stop just outside the width of a door, clear of the swing of it. Somebody inside has noticed. “Are you here with the guard?” You have to ask the person standing behind you to go away before the door will open.','One family member stays out of the room. The porter will vouch for you.',0,1],
  mill:['You lift the handle before you turn it. The sag of the upper hinge is in the grain of the door. The repair has held just long enough to get a chair up against it. “I could use another pair of hands,” someone inside says.','You find the false back of the record box.',1,0],
  field:['You knock at the side door, the one with two sets of marks from a harvest bargain cut into the post. There is no need to explain how you know to use it. They invite you to stay to the end of the meal.','An extra question over supper.',1,0],
  chart:['The house number in the margin is on the other side of the lane. You pace the frontage a second time and find a stoop half a step from the party wall. The room above it belongs to both houses.','You can use the old address as evidence.',0,1],
  court:['You know the family by the third line of a song somebody starts humming as they make tea. They used to sit at the back of the hall by the band. The door opens wide before you can give your name.','A relative offers private testimony.',1,0],
  cell:['The reply comes under the door. A scrap of the official blue paper you spent years trying to forget. On the back somebody has written your former title and put a line through it. “At least you know what they do with these.”','You can identify the office stamp. They want an admission before a private conversation.',0,1]
}
const workshop={
  ward:['Stand between the queue and the door','People coming up behind you slow to walking pace. The two women at the table have a minute to speak without having to ask for it.','privacy'],
  wolf:['Carry the summons back yourself','The district office is surprised to see it before the afternoon post. You sit on the step until somebody writes down the order of arrival.','copy'],
  edge:['Lay your old retainer on the desk','The young man with the black case knows the clerk who witnessed your pay. You let him say the name aloud. The clerk agrees to sign for the visit.','copy'],
  folio:['Copy only the column of hours','The column stands perfectly well on its own. There is a limit to what another reader can learn from the flourish at the foot of a page.','cut'],
  glass:['Hold both sheets against a window','On the desk they look like duplicates. Up at the window the figures are a little higher on the second copy. Someone has been through the file before you.','copy'],
  oracle:['Read the marks on the binding','The clerk has been practising a new date with the point of a pin. You show the others where to look. He puts the old date back.','copy'],
  join:['Make a divided drawer','The office has one key and the family another. As long as it stays in its frame nobody can tip the drawer out to see both halves.','cut'],
  waste:['Bring back the waste paper','Under the clean sheets in the bin you find the blotter with all the names picked out backwards. There is half a minute in which you can change your mind. You tear it into strips.','privacy'],
  clock:['Prove when the hatch was shut','The minute hand on the public clock jumps. The office one goes round smoothly. You can tell by the order of the ink strokes which it was the witness saw.','copy'],
  palm:['Pick out your own receipt','Your fingers recognise the thickness of good Lorn paper. You hand the clerk the one page in his pocket that belongs to you. He has a job to explain what it was doing there.','privacy'],
  salt:['Send the packet out with the salt','At the kitchen entrance you meet the woman from the gate, off duty and in her own clothes. She can carry the private half as far as the next county.','cut'],
  barter:['Call the debt in on both sides','The agent comes out into the yard. You make him read the figures back to you before you let him agree to the balance.','copy'],
  field:['Take a statement over the stubble','The gleaners saw the whole thing from the far side of the fence. They will speak if nobody comes into the field to count them.','privacy'],
  bear:['Keep the door until morning','Sometime in the small hours the family gets down off the bed and comes to sit with you. The words come easier in the dark.','privacy'],
  ford:['Make a second landing','At the low steps the papers can be handed to a traveller from the other bank. In the morning the family holds the original in their own hands.','cut'],
  hand:['Ask who sat with the sick','The woman who changed the sheets has the dates, in the small careful hand of someone who expected to have to give an account.','copy'],
  house:['Give the witness a room of their own','When you go to collect the key the paper is waiting for you under the door. It bears two different hands.','privacy'],
  oath:['Attest to what you saw alone','You take an oath as to the work performed. Then you take a second oath that there are questions you have no right to answer. The clerk lays down his pen.','cut']
}
const wish=d=>files[d.id]
const original=f=>f.yard.book.filter((a,i,b)=>b.findIndex(x=>x.id===a.id)===i)
const recap=d=>['Unresolved on the first visit.','Minimum service on the first visit.','Every request met on the first visit.'][d.grade]
const home=(c,d)=>c.place(wish(d).at).name
const student=d=>names[d.worker]
const options=d=>d.kind==='cut'||d.split
const seen=d=>d.seen
const strong=d=>d.private&&d.proof&&options(d)
const key='scYard'
function begin(c,r) {
  const y=c.f.yard,a=files[r.id],workers=r.workers??r.team,w=workers.find(i=>y.people[i].job)??workers[0]
  c.f.redress={id:r.id,grade:r.grade,worker:w,place:'family',stage:0,private:false,proof:false,split:false,promised:false,
    used:[],hours:0,kind:'',record:'',decision:'',ready:0,seen:false,admit:false}
  c.log('“Dear '+c.name+',\n\nYou may not remember me. I remember the name on your receipt. Please come and get it. I don’t want it in the house.”\n\n'+a.person+' • '+c.place(a.at).name+'.\n\nYou find '+student(c.f.redress)+'’s reference for this call stapled to the duplicate. An office has asked to see the entire file.')
}
function door(c,d){
  const o=welcome[c.past]||['Someone comes to the door twice, once to look and once to make sure the latch is set. Finally there is a scraping of chairs and they let you in.','They will tell you the story themselves.',0,0]
  d.private=!!o[2];d.proof=!!o[3]
  d.hours=3+Number(c.past==='field')+Number(c.f.yard.people[d.worker].trust>=4)
  d.stage=1;d.past=c.past
  c.log(o[0]+'\n\n'+wish(d).seen[d.grade]+' '+wish(d).wound+'\n\n'+wish(d).ask+' '+o[1])
}
function admission(c,d,line) {
  d.admit=true;d.private=true
  d.record=line||'The copy in my hand is the one I made.'
  c.log('You write “'+d.record+'” and sign your own name beneath it.\n\n'+wish(d).person+' waits for the ink to dry before folding it away. “There. Now you have something here too.”')
}
function ask(c,add,d){
  const a=wish(d),f=c.f,p=f.yard.people[d.worker]
  if(!d.stage){
    add('knock','Knock on '+a.person+'’s door',{group:'The first receipt',hours:1,hint:'Hear what happened after the school left.'},()=>door(c,d))
    return
  }
  const choice=(k,label,n,hint,fn,input)=>{
    if(d.used.includes(k))return
    add('redress'+k,label,{hours:n,group:'Before the messenger leaves',input,hint,disabled:n>d.hours?'No time.':''},value=>{
      d.used.push(k);d.hours-=n;fn(value)
    })
  }
  if(!d.admit)choice('admit','Put your own part in writing',1,'Earn a private statement. The family keeps your signed words.',value=>admission(c,d,value),{label:'What do you acknowledge?',initial:'I made the copy. I did not ask where it might go.',limit:120})
  if(!d.private&&d.past!=='cell')choice('tea','Wait for '+a.kin,Math.max(1,3-Math.floor((c.rank('heart')+c.trait('speech'))/3)),'Take private testimony. Heart saves time.',()=>{
    d.private=true
    c.log(a.person+' puts the kettle back on. By the time you leave you have heard the whole story from the people named in it.')
  })
  if(!d.proof)choice('proof','Read the references together',p.trust>=3||c.rank('lore')>=4?1:2,'Find independent proof of the work.',()=>{
    d.proof=true;c.log('The school copy mentions '+a.proof+'. So does the little slip '+student(d)+' keeps in the back of the wage book.')
  })
  if(!d.split)choice('divide','Make a divided copy',c.rank('craft')+c.trait('focus')>=4?1:2,'Cut the sheet along the fold. Craft saves time.',()=>{
    d.split=true;c.log('You cut between the hours and the names. At every change of hand you let the scissors wander. Fitted together the edges will vouch for one another, even in the dark.')
  })
  const trade=workshop[c.job]
  if(trade&&!d.kind)choice('craft',trade[0],1,({copy:'Independent proof.',cut:'Separate the private record.',privacy:'Private testimony.'})[trade[2]],()=>{
    d.kind=trade[2]
    if(d.kind==='copy')d.proof=true
    if(d.kind==='privacy')d.private=true
    c.log(trade[1])
  })
  if(!d.split&&c.done('monk:houses'))choice('road','Entrust the second copy to the night porter',0,'Separate public and private records. The house will hold a copy.',()=>{
    d.split=true;c.log('An envelope is tied up in a folded towel and put under the night porter’s pillow. A receipt for it comes back on the next pole.')
  })
  add('sendback','Bring the matter to the school',{group:'The first receipt',hours:0,hint:strong(d)?'Enough for a protected public record.':'The first reference and the family’s privacy may conflict.'},()=>{
    d.place='hearing';c.log('Before you go, '+a.person+' asks the same question again. '+a.ask+' Return to Pear Court in Lorn.')
  })
}
function hearing(c,add,d){
  const y=c.f.yard,p=y.people[d.worker],a=wish(d)
  function decide(k,line){
    d.place='post';d.decision=k;d.ready=c.hour+24
    if(k==='open'){
      y.balance+=5;y.petition=Math.max(0,y.petition-2)
      p.trust=Math.min(5,p.trust+1)
    } else if(k==='tear'){
      p.trust=Math.max(0,p.trust-2);y.petition+=2
    } else if(k==='divide'){
      y.petition+=1;c.give('scCopy')
    } else {
      p.trust=5;d.promised=true;c.give('scToken')
    }
    c.log(line+'\n\nThere will be an answer at Pear Court tomorrow. The clerk winds a new ribbon round the packet.')
    c.mark('file'+k,'Answered the request for the first receipt')
  }
  add('public','Give the office the full register',{group:'Custody of the file',hint:'Gain five school coin and keep the reference. Put the family on record. Lose two public trust.'},()=>{
    decide('open','You break the wax on the register. '+student(d)+' is able to show where the work was done and for whom. The office pays an inspection fee. Next to the clerk, a young man quietly makes a list of the other names.')
  })
  add('returnpaper','Hand the file to '+a.person,{group:'Custody of the file',hint:'Protect the household. Lose two trust with '+student(d)+'. This pupil can no longer demonstrate or draw late fees unless you secure another reference.'},()=>{
    decide('tear','You pull out the staple. It leaves two neat little holes in '+student(d)+'’s piece of paper. “Then what am I to say I was doing all that time?”')
  })
  add('splitfile','Keep the working hours and release the rest',{group:'Custody of the file',hint:'Protect both parties. It takes their consent to put the file together again.',disabled:!strong(d)?'Needed private testimony, independent proof and divided custody.':''},()=>{
    decide('divide','The clerk asks '+student(d)+' for the hours. Then, out of habit, for the names. “You’ll have to ask '+a.person+'.” He waits, pen in the air. From the other end of the table comes a small, perfectly audible “No.” He enters the hours.')
  })
  if(d.admit)add('stand','Stake your own wages on the reference',{group:'Custody of the file',hint:'Keep both protected. Your testimony replaces the file. The district takes your Pear Court teaching pay and pension until you clear a 9 coin bond.'},()=>{
    decide('stand','“I can vouch for the work.” The clerk asks you to sign the wage book under '+student(d)+'’s name. He slips a sheet of copying paper underneath. Your signature comes through clear and blue on the bond.')
  })
}
function letter(c,d){
  const a=wish(d),lost=d.decision==='tear'
  d.place='closed';d.seen=true
  c.log((d.decision==='open'?a.open:a.hidden)+'\n\n'+(lost?student(d)+' has been taken off the paid rota until the office receives another reference. You can stand another shift together at Pear Court.':d.decision==='stand'?'The district accepts your word. Under it, in red, a sum of nine coin has been entered against your pension.':student(d)+' has been admitted to the district roll.')+
    (d.record?'\n\nAt the foot of the letter, in a hand other than yours, the words have been copied back. “'+d.record+'”':''))
}
export const bondHeld=f=>f.redress?.promised
export const unpaid=(f,i)=>f.redress?.decision==='tear'&&f.redress.worker===i&&!f.redress.restored
export function receiptScene(c){
  const d=c.f.redress
  if(!d)return
  const a=wish(d)
  if(d.place==='family'&&d.stage===1&&c.at===a.at)return a.person+' • '+d.hours+' hours until the messenger leaves.\n'+a.wound+'\n'+a.ask+'\n\nPrivate testimony '+(d.private?'✓':'–')+' • Independent proof '+(d.proof?'✓':'–')+' • Divided custody '+(options(d)?'✓':'–')+'. All three protect the family and the pupil without a bond.'
  if(c.at===key&&d.place==='hearing')return a.person+' has asked to have '+a.title+' removed. '+student(d)+' needs the reference to stay in work. '+recap(d)+'\n\n'+(d.record?'“'+d.record+'”\n\n':'')+a.ask
}
export function receipt(c,add){
  const f=c.f,y=f.yard,d=f.redress
  if(!y.age)return
  if(!d&&c.at===key&&!y.late){
    const first=original(f).sort((a,b)=>a.grade-b.grade)[0]
    if(first)add('receipt','Read the letter under the rent book',{hours:0,group:'The first receipt',hint:'Return to '+calls[first.id].person+' after the first visit. Your later attempts do not undo it.'},()=>begin(c,first))
    return
  }
  if(!d)return
  if(d.place==='family'&&c.at===wish(d).at){ask(c,add,d);return}
  if(c.at!==key)return
  if(d.place==='hearing')hearing(c,add,d)
  if(d.place==='post')add('reply','Wait for the reply',{hours:Math.max(0,d.ready-c.hour),scheduled:true,group:'The first receipt'},()=>letter(c,d))
  if(d.place==='closed'){
    if(d.promised)add('settle','Release your pension bond',{group:'The first receipt',cost:{coin:9},hours:1,hint:'Restore access to your pay.'},()=>{
      d.promised=false;c.log('The clerk rules out the red figure. Your name stays on as witness.')
    })
    if(unpaid(f,d.worker))add('standin','Stand a shift with '+student(d),{group:'The first receipt',hours:c.rank('heart')>=5?6:10,hint:'Restore the worker to the paid rota with a new reference.'},()=>{
      d.restored=true;earn(y,d.worker,1);c.log('You go down the stairs and back up again with three heavy baskets of folded washing. With every trip '+student(d)+' lets you carry a little more. At the end of the shift the laundress signs a clean piece of paper.')
    })
  }
}
export function receiptNote(c){
  const d=c.f.redress
  if(!d)return ''
  if(d.place==='family')return 'Bring the first receipt to '+wish(d).person+' at '+home(c,d)+'.'
  if(d.place==='hearing'||d.place==='post')return 'Return to Pear Court in Lorn for the hearing and reply about '+wish(d).title+'.'
  if(d.promised||unpaid(c.f,d.worker))return 'Pear Court • '+(d.promised?'Pension bond outstanding.':'A pupil needs a new reference.')
  return ''
}

