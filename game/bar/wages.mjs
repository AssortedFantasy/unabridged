// A passenger can leave a list before reaching safety.
// Civil file and criminal referral are independent of the eight crown cases.
// The other adventures supply evidence without being required to open a claim.
import {ally,grudge,influence,study,tools,fingers,hasItem,company} from '../heist/ledger.mjs'
export const chamber='barPay'
export const payInit=()=>({
  opened:false,stage:0,studied:[],papers:[],claim:[0,0,0],clauses:[],original:false,trust:0,decision:'',
  purse:0,shares:[0,0,0,0],warrant:'',extras:0,settled:false,letters:false,names:false
})
const f=c=>c.f.civil
const heads=['Standing','Fraud','Violence']
const points=ns=>heads.flatMap((h,i)=>ns[i]?[h+' +'+ns[i]]:[]).join(', ')
const evidence=(c,id,n,txt)=>{
 const x=f(c)
 x.papers.push(id)
 x.claim=n.map((v,i)=>x.claim[i]+v)
 c.log(txt+' '+points(n)+'.')
 c.xp('lore')
}
const records=[
 {
  place:'quay',id:'port',title:'Find Edie Swan on the water stairs',
  ask:'The woman who used to mind Edie’s daughter has given notice that she must pay the full rate from Monday. There is a new company rule against two women sharing one room with a child.',
  work:'You sit with the little girl while Edie works her second shift. She sorts pebbles in two cups, one large, one small. She says the big cup is what you have to give the man first.',
  deft:'You ask Edie to show you the cups. It is a good deal easier for her to tell you this way. At first you can’t make the numbers come out. The girl puts a small pebble into the big cup and they do.',
  qual:c=>influence(c)>=3||ally(c,0)||c.done('heist:trusted'),hint:'Heart + speech 3, Ris or the confidence of the shifts.',
  note:'Edie lists the names of all seventeen women who pay full rent for half a bed.',score:[3,1,0]
 },{
  place:'free',id:'bank',title:'Call at Cress’s private bank',
  ask:'The bank occupies the top two floors of a linen shop. It lends money to lodging houses against the names of their oldest residents. Debts left behind by the dead are particularly welcome.',
  work:'You sit through two days of sales. A boy with blue fingers draws lines on a piece of cloth to keep the lots separate. When you ask what happens if a resident should leave, the cloth goes back in the drawer.',
  deft:'You bring a piece of cloth already ruled with the bank’s columns. The usher puts you through as the agent of a foreign house with money to invest.',
  qual:c=>fingers(c)>=4||hasItem(c,'silkDeed')||ally(c,3)||c.done('spy:rank0'),hint:'Guile + stealth 4, Ninth ward deed, Renn or White rank.',
  note:'The same twelve debts were offered as security to five banks. A sale clerk certifies the lot numbers.',score:[0,3,0]
 },{
  place:'still',id:'cold',title:'Ask the keeper of the cold room',
  ask:'The city stores the effects of the unclaimed dead in a room as cold as the vault beneath it. The porter collects the contents of the pockets, a task for which the court provides one glove.',
  work:'You ask the porter to let you help. On the fourth tray you find a length of white measuring tape stuck fast in a splinter of wood.',
  deft:'A glance at the nail holes in the trays shows where the numbers were moved. You go straight to the wooden one with a recent knot of thread in the bottom.',
  qual:c=>study(c)>=3||tools(c)>=4||c.done('host:returns')||c.done('wanted:deputy'),hint:'Lore + focus 3, craft + focus 4, a deputy or a return from service.',
  note:'A driver recorded weight and height between nine and ten. The boy on the tray died at noon. Someone had ordered his coffin while he was still calling for water.',score:[0,1,3]
 },{
  place:'ink',id:'runner',title:'Recover the ferry messenger’s letter',
  ask:'A messenger has given the printer a statement for publication in the event of his disappearance. He still comes to the print shop every morning to show his face.',
  work:'For a week you take breakfast at the printer’s counter. By the last day the messenger is bringing you the second half of his newspaper. At the bottom he has written a name.',
  deft:'You show him a list of people who have survived a public charge. He reads it several times, giving particular attention to the entries with a new occupation.',
  qual:c=>influence(c)>=5||c.done('press:appeal')||c.done('spy:welcome')||hasItem(c,'pressCard'),hint:'Heart + speech 5, a newspaper appeal, an open shelter or a press card.',
  note:'The messenger saw Cress take a coin from a man in a blue coat and send three men to stop a traveller at the gate. His account places Cress at the scene.',score:[1,0,2]
 }
]

const law=[
  ['bar:law6','Cite the right to down tools',[2,0,0],'Lady Flint’s own order bears the line that matters. The debt stops running at the gate.'],
  ['heist:record','Call for the original book',[0,2,1],'Selve holds the open pages up to the light. The shadow of the clerk’s writing has run through to the next shift.'],
  ['spy:list','Submit Oll’s list',[2,1,0],'The parish messenger ties each name to a claim for unpaid wages.'],
  ['spy:arrived0','Hear a gate witness in safety',[1,0,2],'A statement arrives in a women’s hand sewn to the inside of a petticoat. Each stitch is sealed at both ends.'],
  ['press:rent','Apply the parliamentary rent order',[1,2,0],'The clerk reads the schedule twice. On the second reading a man leaves by the side door.'],
  ['silk:union','Take the collective petition',[2,0,0],'The mill sends its night committee under the eyes of a party of armed constables. Every member signs.'],
  ['wanted:acquitted','Require the bounty record',[0,0,2],'The district clerk brings out the books closed to every applicant who still has a price on their head.'],
  ['heist:gaol','Obtain Orde’s original duty roll',[0,0,1],'Orde keeps a rough copy of every return he ever made. The dates of the blankets agree with the dates on the trays.']
]
const clauses=[
 // name, cost, pot change in ten-coin lots, approval text
 ['Publish the register',-2,1,'A list in the papers brings in more claims. Recovery men will know where to look for the witnesses. Selve −2.'],
 ['Seal the witnesses',2,0,'The names stay out of the register. The road to safety becomes easier. Selve +1.'],
 ['Accept a receiver',-2,-1,'Renn administers the houses and takes one share. Ris −2. Renn +2.'],
 ['Pass the houses to the tenants',3,-1,'The tenants buy their own lease with one share. An ordinary bed is safe at the market.'],
 ['Recover the bank deposit',3,3,'Three extra shares. Requires four points of fraud.'],
 ['Set aside prosecution',-3,2,'The directors release two more shares in return for Cress’s immunity. Final.'],
 ['Take the rent in arrears',1,2,'Two additional shares from the rent account. Requires four points of standing.'],
 ['Keep the little rooms open',1,-1,'A sick room in each house survives the sale. The parish receives one share less.']
]
const oppose=[1,0,3,2,-1,-1,-1,-1]
const active=(c,i)=>f(c).clauses.includes(i)
const cash=c=>3+f(c).clauses.reduce((v,i)=>v+clauses[i][2],0)
const demand=c=>f(c).clauses.reduce((v,i)=>v+clauses[i][1],0)
const offer=c=>{
 const x=f(c)
 return Math.min(6,Math.floor((x.claim[0]+x.claim[1])/2))
        +Number(influence(c)>=4)+Number(fingers(c)>=6||c.done('bar:silk'))+Number(c.done('heist:trusted'))
        -Number(grudge(c,0))-Number(c.done('heist:broker'))
}
const vote=c=>cash(c)>=2&&offer(c)>=demand(c)
const signable=c=>f(c).claim[0]>=2&&f(c).claim[1]>=2
const category=c=>f(c).claim.map((n,i)=>heads[i]+' '+n).join(' · ')
const benefits=['Wage packets','Sick benefit','Flight money','Counsel’s fee']
const uses=[
  '3 shares clear all claims. The gate dividend counts as 3. Win a union card that supplements public day work.',
  '2 shares fund the clinic. Keeping the little rooms open counts as 1. Collect a medical bag at the office.',
  '2 shares fund safe passage. Unlock two free travel warrants for the kitchen at Twelve Towers.',
  'Up to 2 shares. Keep 10 coin for each.'
]
const readyForCustody=c=>f(c).claim[2]>=4&&(!c.done('heist:broker')||f(c).claim[1]>=5)
const delivered=c=>f(c).shares.map((n,i)=>n+(i===0&&c.done('heist:common')?3:i===1&&active(c,7)?1:0))
const left=c=>f(c).purse-f(c).shares.reduce((v,n)=>v+n,0)
const due=c=>f(c).warrant==='pending'
const chapter=c=>[
 'Secure 2 standing and 2 fraud to negotiate. Seek 4 violence for a criminal referral. Sources in the journal. Take your time.',
 'Draft a settlement. Terms with a negative cost free bargaining power. Both parties need two or more shares on the table. Signing freezes your evidence.',
 'Settle the prosecution. Then distribute each ten-coin share. The gate money and little rooms count even if you allocate nothing.',
 'The window is closed. You can still read the account.'
][f(c).stage]

export function chamberText(c){
 const x=f(c)
 if(!c.f.joined)return 'Swear in at the Court of Three Kings before taking the union brief.'
 if(!x.opened)return '“He had a number on his jacket,” says a short woman in the doorway. “I want to make it harder for the next man to put a number on a boy.” A wages petition from the lodging houses at Rook Row. You can take it whether or not you have worked there.'
 const text=[category(c),chapter(c)]
 if(x.stage===0)text.push('Taken · '+(x.papers.join(', ')||'none')+'. Gate dividend '+(c.done('heist:common')?'paid':'outstanding')+'.')
 if(x.stage===1)text.push('Bargaining power '+offer(c)+' · Terms cost '+demand(c)+' · Fund '+cash(c)+' shares. '+(vote(c)?'Can sign.':'Revise the draft.'))
 if(x.stage>=1)text.push('Terms · '+(x.clauses.map(i=>clauses[i][0]).join(', ')||'Cash only')+'.')
 if(x.stage>=2)text.push('Cress · '+x.warrant+'. Unallocated '+left(c)+'. '+benefits.map((name,i)=>name+' '+delivered(c)[i]).join(' · '))
 if(company(c))text.push(company(c))
 return text.join('\n\n')
}
export function civilLead(c){
 const x=f(c)
 if(!x.opened||x.settled)return
 const missing=records.filter(r=>!x.papers.includes(r.id)).map(r=>c.place(r.place).name)
 return 'Wages Office at the Three Kings · '+(x.stage===0&&missing.length?'Find statements at '+missing.join(', ')+'.':chapter(c))
}
function approve(c){
 const x=f(c)
 x.purse=cash(c);x.stage=2
 if(active(c,0))c.mark('register','Published the names of the workers')
 if(active(c,1))c.mark('seal','Kept the gate witnesses under seal')
 if(active(c,2))c.mark('receiver','Put Renn in charge of the rents')
 if(active(c,3))c.mark('leases','Bought the lease for the tenants')
 x.warrant=active(c,5)?'immune':'pending'
 c.log('Cress has brought a man to sign for him. The man watches his face after each stroke of the pen. At the end a clerk from the bank lays '+x.purse+' packets on the counter, ten coin to a packet.')
 if(active(c,0))c.log('Three copies go straight to a collector at the back of the room. He folds the pages very neatly and goes out without a word.')
 if(active(c,1))c.log('The women sign with initials inside small squares. The originals are put behind a plate in the wall of the court.')
 c.xp('heart',2)
}
function distribute(c){
 const x=f(c),[pay,clinic,flight,fee]=delivered(c)
 x.stage=3;x.settled=true
 if(pay>=3){
   c.mark('paid','Cleared the debt to the workers')
   c.give('barCard')
   c.log('The union secretary fills out a card for you. “Put it where a man can see it. He’ll know what rate to pay.”')
 }else c.log('The pay queue breaks up as the penny box goes round. Nobody makes a scene. Two women sit on a step for a long time afterwards.')
 if(clinic>=2){
   c.mark('clinic','Secured a sick room for the quarter')
   c.give('barKit')
   c.log('Anise brings you the medical bag the district bought her. She hasn’t got the use of both hands any more. “Open it every day,” she says. “You want to know where everything is in the dark.”')
 }else c.log('The landlord puts a chain across the door of the sick room. Someone has cut a little hole in the corner to let the cat out.')
 if(flight>=2){
   c.mark('travel','Endowed a passage fund')
   c.give('barOrder',2)
   c.log('Two books of tickets for the road. The clerk opens both to the first page to show where a witness may put a thumbprint in place of a name.')
 }
 if(fee){c.give('coin',fee*10);c.log('You take your fee of '+fee*10+' coin.')}
 c.mark('wages','Settled the Rook Row wage dispute')
 c.xp('lore',2)
}
export function wages(c,add){
 const x=f(c),g='The wages petition'
 if(!c.f.joined)return
 if(c.at!==chamber){
   if(!x.opened||x.stage!==0)return
   const r=records.find(s=>s.place===c.at&&!x.papers.includes(s.id))
   if(!r)return
   const fast=r.qual(c)
   add('visit'+r.id,r.title,{group:g,hours:fast?2:12,hint:r.hint+' With none of these the long inquiry takes 12 hours.'},()=>{
     evidence(c,r.id,r.score,r.ask+' '+(fast?r.deft:r.work)+' '+r.note)
   })
   return
 }
 if(!x.opened){
   add('petition','Take the Rook Row petition',{group:g},()=>{
     x.opened=true
     c.log('“Ada Merrow. My brother Oll put his pay by for his passage, then he disappeared. When they sent back his things there was a single shoe in the bag and no money. Cress said we could be thankful for the shoe.”')
     c.log('The petition bears a dozen different names in the same hand. You need a living claimant and evidence of fraud. A criminal charge will require separate proof of violence.')
   })
   return
 }
 if(!x.stage){
   if(c.has('heistPass')&&!x.papers.includes('ticket'))add('ticket','File a red lodging ticket',{group:g,cost:{heistPass:1},hint:'2 standing.'},()=>evidence(c,'ticket',[2,0,0],'The agent repossessed the room two days before the ticket fell due.'))
   if(c.has('heistPage')&&x.papers.filter(k=>k==='tally').length<2)add('tally','Tender a duplicate wage page',{group:g,cost:{heistPage:1},hint:'2 fraud. Up to two pages.'},()=>evidence(c,'tally',[0,2,0],'A company stamp on a false name. The other side objects. The judge asks to see the stamp on the objection.'))
   if(ally(c,2)&&!x.papers.includes('Selve'))add('selve','Take Selve’s evidence',{group:g,hint:'1 standing, 1 fraud.'},()=>evidence(c,'Selve',[1,1,0],'Selve lays three receipts for the same bed side by side.'))
   law.forEach(([key,title,ns,msg],i)=>{
     if(c.done(key)&&!x.papers.includes(title))add('rule'+i,title,{group:'Prior decisions',hint:points(ns)},()=>evidence(c,title,ns,msg))
   })
   add('draft','Open talks with the bank',{group:g,hours:0,disabled:signable(c)?undefined:'2 standing and 2 fraud.',hint:'You may return to evidence before signing.'},()=>{
     x.stage=1
     c.log('The directors offer 30 coin for a clean discharge. A tall man in a wet coat keeps pulling the sleeves over his wrists. He is here to put a price on silence.')
   })
   return
 }
 if(x.stage===1){
   clauses.forEach(([name,cost,n,desc],i)=>{
     const on=active(c,i), rival=oppose[i]
     add('clause'+i,(on?'Remove · ':'')+name,{group:'Proposed terms',hours:0,hint:'Cost '+cost+' · Fund change '+n+'. '+desc,disabled:i===4&&x.claim[1]<4?'Need 4 fraud.':i===6&&x.claim[0]<4?'Need 4 standing.':undefined},()=>{
       x.clauses=x.clauses.filter(k=>k!==i&&k!==rival)
       if(!on)x.clauses.push(i)
       c.log((on?'Struck out. ':'Added to the draft. ')+name+'. '+(on?'':desc))
     })
   })
   add('recall','Gather more testimony',{group:g,hours:0},()=>{
     x.stage=0
     c.log('The men from the bank take their lunches in the passage. Your draft stays on the table.')
   })
   add('sign','Execute the settlement',{group:g,hours:3,disabled:vote(c)?undefined:'Reduce the demands or raise the fund to two shares.',hint:'Final. No further testimony. '+(active(c,5)?'Cress goes free.':readyForCustody(c)?'A referral is possible.':'Insufficient proof to arrest Cress.')},()=>approve(c))
   return
 }
 if(due(c)){
   add('remand','Ask for a warrant against Cress',{group:g,hint:'Renn −2, Orde +2. The recovery men lose their paymaster.',disabled:readyForCustody(c)?undefined:'Need 4 violence. If you gave Cress the book, also need 5 fraud.'},()=>{
     x.warrant='held'
     c.mark('custody','Had Cress held for the gatehouse deaths')
     c.log('When the guard arrives Cress takes off his spectacles, folds them and feels for a pocket to put them in. He is still doing it when Ada steps up and takes them from his hand. “You’ll want them for the hearing.”')
   })
   add('stay','Stay the charge for a deposition',{group:g,hint:'One more share for the fund. Cress stays at liberty. The recovery men remain active.'},()=>{
     x.purse++;x.warrant='at liberty'
     c.log('Cress gives up the deposit on the gatehouse as a sign of good faith. He swears to name the men who carried his orders. The first three are dead.')
   })
   return
 }
 if(x.stage===2){
   benefits.forEach((kind,i)=>{
     if(left(c)>0&&(i!==3||x.shares[i]<2))add('fund'+i,'Add to '+kind,{group:'Distribution',hours:0,hint:uses[i]},()=>{
       x.shares[i]++
       c.log('One share for '+kind.toLowerCase()+'. '+uses[i])
     })
     if(x.shares[i])add('undo'+i,'Take back from '+kind,{group:'Distribution',hours:0,hint:'Return a share to the pool.'},()=>{
        x.shares[i]--
        c.log('You put the wrapping back on the ten coins.')
     })
   })
   add('distribute','Pay out the fund',{group:g,hint:'Final. Unmet needs will stay unmet.',disabled:left(c)?'Allocate all shares first.':undefined},()=>distribute(c))
   return
 }
 add('mail','Read Ada’s letter',{group:g,hours:0},()=>{
   c.log(c.done('spy:arrived0')?'“Oll is living near a bakery now. He wrote to say he wakes up to the smell. Imagine! He’s trying to get me to go and live with him. I don’t know what to tell him.”':c.done('spy:taken0')?'“Somebody knew the house where Oll was staying. We’ve been to the prison and they’ll let us take him a bit of food on Wednesdays. I have never seen a man so ashamed to eat.”':'“When they told me about the shoe I went looking for the other one. It was in the room at Twelve Towers. He was there. Ask at the travellers’ kitchen.”')
 })
}
export function practice(c,a){
 if(!c.wears('barCard')||!['spin','bake','ore','salt','oil','wood','herb'].includes(a.id))return
 c.give('coin',2)
 c.log('The foreman sees your union card. Two more coin come out of a separate drawer.')
}
