// Rook Row pay office. The till holds the net amount on the official
// schedule. A successful challenge frees a fictitious payee’s allotment.
// Keep each window open while comparing claimants, even across trips.
import {row,ally,grudge,fingers,influence,tools,study,hasItem} from './ledger.mjs'
export const yard='heistYard'
const person=(name,wage,rent,claim,check,paid,short,falseName=false)=>({name,wage,rent,claim,check,paid,short,falseName})
const shifts=[
 {
   title:'The cable crew',opening:'A bookkeeper in a clean apron hands you a drawer of coins. “Company rents every bed within walking distance of the docks. Lodging comes off first. Mister Cress counts the drawer after every four names. If you see a name twice I expect there’ll be two men called that.”',
   reveal:'The rent for a berth comes to twice the cost of the entire room because someone is sleeping there while the night crew work. A third shift of four hours has been added in the margin.',
   clue:'The loaders have a brass tally for every sling. One number on this page has already been turned in for scrap.',
   queue:[
    person('Edie Swan',5,2,'A wet hem is tacked up with pins. She asks for a length of paper to wrap her coins. “There’s a gap down the boards where I live.”','Tally 92. She turned in ninety-two on Wednesday. The foreman remembers because she gave him a hard time about the pin on the hook.','She takes the rent money straight to a woman waiting outside with her daughter. The woman nods and hands over the girl.','“Tomorrow,” she says to the woman waiting outside. The little girl is already on her way down the street.'),
    person('M. Pigeon',6,1,'His wife has come to fetch the pay. She gives you his number without looking at the slip. “Seventy-six. He’s keeping the winch warm.”','Tally 76 was melted into the new winch bracket before the first shift began. The claimant has eight identical wedding rings in the pocket of her skirt.','She tears the false slip twice across and gives you a small, almost friendly, smile.','She goes straight through to the private office. You hear the money hit the bottom of a tin.','ghost'),
    person('Wol Nair',4,2,'There is a livid scar across his chest. He has a little parcel for the man who comes on after him. “It’s his dinner. I always put him in an egg.”','The dinner parcel is warm. He and the other man sleep in the same bed twelve hours apart. Each pays for a room. Tally 14, in his hand.','He has enough now to give up one night. He can sit up with his friend and eat the egg himself.','He counts his money without changing expression. The man behind him asks if he might have the egg.'),
    person('Tabby North',3,1,'The girl looks about fourteen. “No, I’m twenty, that’s just my coat. We all got them out of a box from the school.”','Tally 13. A photograph of the first cable gang shows her in the same coat. The men on either side of her have gone grey.','She tucks the whole wage into her boot. For a long time afterwards you see her on the early ferry in a new brown coat.','She lays a penny by for a stamp. “If I could get back what I’ve written asking after the money I’d be rich.”')
   ]
 },{
   title:'The lime wash',opening:'The second line consists of people washing the floors of the isolating sheds. A third of each pay packet goes to the company doctor. He comes on alternate Saturdays.',
   reveal:'A person who dies in a company bed is charged to the end of the month. Beside one name the clerk has written “Too far gone, take out into the yard.” No one has signed beneath it.',
   clue:'You have already paid the cable crew for the entire night. There is only one way between the two sheds and at midnight the bridge was up.',
   queue:[
    person('Dain Poke',5,2,'He smells so strongly of lime that your eyes water. “I’d like the doctor’s money in a separate bag. I can’t read the figures.”','The doctor’s assistant recognises his bandages. He was brought in after midnight with the bridge still up.','He can afford the green ointment at the apothecary. You see him at the window trying to explain which parts of his hands still hurt.','A little dust comes off his sleeve as he brushes his eyes. He stores his coins in a bag with the doctor’s name on it.'),
    person('Rue Court',4,1,'“No relation to the lady with the tree.” She laughs and shows you a set of very beautiful false teeth. “My own were giving me no end of trouble.”','The fire book records her on the lime floor before the bridge went up. A little thumbprint in white is still visible in the spine.','She buys a jar of jam, sits on a bench in the daylight and eats it on its own, straight from the jar.','Her teeth go to the pawnbroker. He rinses them very carefully in a saucer before putting a value on them.'),
    person('Pat Winter',5,2,'A young man in an old woman’s shawl. His fingers are clean. “I do the windows. It pays extra if you do the outside too.”','A man with clean hands could have worked above the lime. The night watch has written his name on the permit to use the roof ladder.','He hands the landlord two pennies in front of you and demands a receipt. You hear them talking all the way out to the street.','“The rent for the glass is extra,” he says. “It’s on the other side of the sheet.” You turn it over. It is.'),
    person('E. Swan',7,1,'A voucher on a long pole is pushed through the grille. The man with the pole claims to be collecting on behalf of someone with a rash.','The booking is for Edie Swan, tally 92, first hour after midnight, on the far side of the open bridge. You have her unbroken shift in the cable book.','The man draws in the pole. The document comes off in your hand. Under a layer of white dust the signature reads G. Cress.','The pole withdraws and reappears at the next window with a fresh piece of paper fastened to the end.','ghost')
   ]
 },{
   title:'The rear gate',opening:'Cress has sent his own people for payment. The ones who work the gate carry a length of white tape to measure the bodies they take out. No tape is wasted on a person still breathing.',
   reveal:'Here is where the money goes. A subscription, a private room at a bank in Lorn and the names of three men in the gatehouse. They are paid by the piece for returning a runaway. They get more if there is no need for a hearing.',
   clue:'A gate keeper must take an oath in his own name. You can see the original three thumb marks in the gate book. All three were taken from the right hand.',
   queue:[
    person('The night superintendent',7,1,'A small man in a collar too large for him. “My oath is in there somewhere. Ask your superior.” He holds his right hand tucked under his arm.','The cuff has never been cut open. He has been without his right hand since birth. Under the stiff collar he wears Cress’s family colours.','The man drops the collar on the floor. It has been held together with a strip from a child’s shoe.','On his way out he goes through a door with a brass plate reading Proprietor.','ghost'),
    person('Queen Croft',4,2,'“What do you want to know? I carry one end. If we have to get someone down the stairs, I go first.”','An oath in a broad right thumb. There is a cut in the middle where her husband bit her the day she took the job. He was the first one she carried.','She puts the tape across the desk. “Find someone else for tonight.”','She buys a little tin of blacking for her boots. “Never touch anyone’s face with your hands. You can get the marks out of a boot.”'),
    person('Lunt',5,1,'“I’m on the gate. I could use a new string for the bell. Sometimes it takes a minute to get someone down there in the dark.”','The gate book has him on duty every night someone disappeared. He gets twice the going rate in a second packet. His right thumb fits.','Lunt opens the purse so you can see there is still plenty of room. “I expect there’ll be something for me at the other window.”','He looks puzzled, then remembers what this money is for. He has not been short of anything for years.'),
    person('Anise Bell',3,2,'A woman who might be old or might be very tired. She is still holding a pail of water in each hand. “Can you do mine quickly? They’ve a lad outside on the stones.”','The water is warm. She makes the third right thumb mark on the page. It fits over a stain which goes right through to the board.','She can take the lad home in a cart. She asks you to get out of the window and lift. You get out and help her.','She sets down both pails. “He was speaking when I came in. Perhaps you’ll tell them that.”')
   ]
 }
]
const net=p=>p.wage-p.rent
export const yardInit=()=>({shift:0,opened:false,slot:-1,balance:0,checked:[],line:[],trust:0,proof:0,suspicion:0,help:0,
                             advanced:false,omitted:false,settled:'',destiny:'',ghosts:0,lost:0,duty:false})
const open=c=>c.f.circle.ties.some(a=>a.stage===3)
const sOf=c=>c.f.yard
const who=x=>shifts[x.shift]?.queue[x.slot]
const done=x=>x.line.filter(Boolean).length===4
const threshold=c=>4+Number(ally(c,1))+Number(c.wears('heistBuckle'))
const freeLook=c=>study(c)>=4||fingers(c)>=5||hasItem(c,'pressCard')||ally(c,2)
const base=c=>Number(grudge(c,2))+Number(grudge(c,3))
export const yardScene=c=>{
 const f=sOf(c),s=shifts[f.shift]
 if(!open(c))return 'The clerk wants a name on the long bench at Rook Row to vouch for you. Complete one errand there.'
 const header='Workers paid in full '+f.trust+' · False claims stopped '+f.ghosts+'/3 · Surviving pages '+f.proof+' · Withheld '+f.lost+' coin.'
 if(!s)return [header,f.settled?'Book · '+f.settled:'The pay book is on the desk. Decide who gets the names.',f.destiny?'Chest · '+f.destiny:'There is a chest in the gatehouse with 30 coin in it. Decide where the money goes.'].join('\n')
 if(!f.opened)return header+'\n\n'+s.opening
 const p=who(f)
 return [s.title+' · Surplus '+f.balance+' · Scrutiny '+f.suspicion+'/'+threshold(c)+' · Processed '+f.line.filter(Boolean).length+'/4.',
   'Settle a real wage in full out of the surplus. Each queue has one false claimant. Strike that claim to keep the net pay in the drawer. At the scrutiny limit Cress seizes this page at the shift’s end.',
   s.clue,p?p.name+' · Gross '+p.wage+', rent '+p.rent+', net '+net(p)+'. '+p.claim:'',
   p&&f.checked.includes(f.slot)?p.check:'',header].filter(Boolean).join('\n\n')
}
function decide(c,mode){
 const x=sOf(c),p=who(x)
 if(mode==='strike'){
   x.balance+=net(p)
   if(p.falseName){
     x.ghosts++
     x.suspicion=Math.max(0,x.suspicion-1)
     c.log(p.paid)
     c.xp('guile',2)
   }else{
     x.suspicion+=2
     x.lost+=p.wage
     c.log('You draw a line across a genuine name. The argument runs on until the man at the gate sends someone to take the claimant out into the yard.')
   }
 }else if(mode==='full'){
   x.balance-=p.rent
   if(!p.falseName){
     x.trust++
     c.log(p.paid)
   }else{
     x.suspicion++
     c.log(p.short+' You have paid the clerk a bonus out of his own money.')
   }
 }else{
   if(!p.falseName)x.lost+=p.rent
   c.log(p.short)
 }
 x.line[x.slot]=mode
 x.slot=-1
}
function final(c,add){
 const x=sOf(c),group='The gatehouse'
 if(!x.settled){
   add('book','Hand the book to the workers',{group,hint:'Keep the names available in the wages court. Selve +2.'},()=>{
     x.settled='with the workers'
     c.mark('record','Kept the Rook Row pay book')
     c.give('heistPage',2)
     c.log('It takes seven hours for the men to read their names and make corrections. At the bottom of one page, in a space left blank for thirty years, the name of a baby is written in pencil.')
   })
   add('sellBook','Give Cress the original',{group,hint:'Take 18 coin. Orde −2. Lose the original in court. Copies still count.'},()=>{
     x.settled='returned to Cress'
     c.give('coin',18)
     c.mark('broker','Let Cress have his book')
     c.log('Cress takes the book home to his wife. The following Sunday you see her at the market selling neat little paper bags with the corners turned in.')
   })
   return
 }
 if(!x.destiny){
   add('dividend','Distribute the gate money',{group,hint:'Ris +2, Renn −2. The wages court can credit 30 coin to the claim. Keep a ticket for every three people paid in full.'},()=>{
     x.destiny='divided among the claimants'
     const n=Math.floor(x.trust/3)
     if(n)c.give('heistPass',n)
     c.mark('common','Shared out the gatehouse money')
     c.log('You pay each person who comes to the grille. Those who get there too late are given a number and a place by the fire. By morning the queue has become a meeting.')
   })
   add('cut','Split the chest with Renn',{group,hint:'Take 20 coin. Ris −3, Renn +2. The court must find the missing money.'},()=>{
     x.destiny='shared with Renn'
     c.give('coin',20)
     c.mark('cut','Took a cut of the gate money')
     c.log('Renn counts his ten very carefully. “If I were you I’d go round and change some of those,” he says. A woman on the other side of the grille has recognised a penny drilled for a string.')
   })
   return
 }
 if(!x.duty)add('memorial','Go to the evening meeting',{group,hours:3,hint:'Hear what happened on the last night. Opens a lead on the pay clerk.'},()=>{
   x.duty=true
   if(x.trust>=6&&x.ghosts===3)c.mark('trusted','Won the confidence of the three shifts')
   c.mark('yard','Worked through the Rook Row payroll')
   c.log(x.trust>=6?'Nine chairs have been set out for the witnesses. When you enter, someone carries a tenth through from the bar.':'You stand outside and listen through a chink in the shutters. The speaker keeps dropping her voice.')
   c.log('“His name was Oll Merrow. We thought he’d gone to his sister. She thought he was with us. When they made us carry the lad off the stones he had Oll’s jacket on, and the address of a safe lodging at Twelve Towers in the pocket.”')
   c.log('Look for the wages office off the Court of Three Kings and the travellers’ kitchen at the Window Baths.')
 })
}
export function payroll(c,add){
 const x=sOf(c),s=shifts[x.shift],group='Pay window'
 if(!open(c))return
 if(!s)return final(c,add)
 if(!x.opened){
   add('shift','Take the window · '+s.title,{group,hours:1,hint:'Open a shift of four claims. You may leave and come back at any time.'},()=>{
     x.opened=true;x.checked=[];x.line=['','','',''];x.suspicion=base(c);x.help=0
     x.balance=0;x.advanced=x.omitted=false
     c.log(s.opening)
   })
   return
 }
 if(done(x)){
   add('close','Turn the drawer over to Cress',{group,hint:'A surviving page goes into your bag. Any surplus goes to the next shift’s dependants.'},()=>{
     const intact=x.suspicion<threshold(c)
     if(intact){
       x.proof++
       c.give('heistPage')
       c.xp('lore')
     }
     c.log(s.reveal+' '+(intact?'You take a duplicate of the wage page.':'Cress takes both copies, holding them up to the light one on top of the other.'))
     if(x.balance>=2){
       c.give('heistPass')
       c.log('A family rents a room with the surplus. They send you the red counterfoil.')
     }
     x.shift++;x.opened=false
     c.give('coin',3)
     c.log('Three coin for working the window.')
   })
 }else if(x.slot<0){
   s.queue.forEach((p,i)=>{
     if(!x.line[i])add('claim'+i,'Hear '+p.name+' · '+net(p)+' due',{group,hours:0,hint:p.claim},()=>{
        x.slot=i
        c.log(p.claim)
     })
   })
 }else{
   const p=who(x)
   if(!x.checked.includes(x.slot))add('read','Check the claim',{group,hint:freeLook(c)?'No scrutiny.':'Adds one scrutiny. Lore + focus 4, guile + stealth 5, a press card or Selve avoids it.'},()=>{
     x.checked.push(x.slot)
     if(!freeLook(c))x.suspicion++
     c.log(p.check)
   })
   add('strike','Strike the name',{group,hint:'Recover '+net(p)+' coin for the drawer. A correct call removes one scrutiny. Error costs two scrutiny and denies all pay.'},()=>decide(c,'strike'))
   add('payout','Pay the whole wage',{group,hint:'Spend '+p.rent+' of the surplus. A real claimant keeps the rent.',disabled:x.balance<p.rent?'Need more surplus.':undefined},()=>decide(c,'full'))
   add('regular','Withhold the rent',{group,hint:'Pay '+net(p)+' as instructed. No change to the surplus.'},()=>decide(c,'normal'))
   add('defer','Ask them to wait',{group,hours:0},()=>{
     x.slot=-1
     c.log('They make room for the next person at the window.')
   })
 }
 const extra='Business on the side'
 if(!x.advanced&&!done(x))add('own','Make up a shortfall',{group:extra,cost:{coin:3},hint:'Put 3 of your own money in the drawer. Once per shift.'},()=>{
   x.balance+=3;x.advanced=true
   c.log('The drawer sticks. You ease out the last half inch with the edge of a penny.')
 })
 if(x.suspicion&&!x.omitted){
   const skill=influence(c)>=4||fingers(c)>=4||ally(c,1)||c.done('press:immunity')
   add('dispute','Divert the inspector',{group:extra,cost:skill?{}:{heistWax:1},hint:'Clear 2 scrutiny once a shift. Speech or stealth with matching rank 4, Orde or parliamentary immunity saves the wax.'},()=>{
     x.omitted=true;x.suspicion=Math.max(0,x.suspicion-2)
     c.log('A dispute over the dispatch seal takes Cress into another room.')
   })
 }
}
