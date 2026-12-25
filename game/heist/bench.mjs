import {row,gear,uses,company,current,accounts,family,shopNames,signed,stateText,standing,ally,grudge,tools,influence,fingers,study,canCarry,wage} from './ledger.mjs'

const faces=[
 {
  place:'quay',item:'heistApron',cost:{cloth:2,rope:1},aid:'Double sling',mark:'dock',
  intro:'Ris has brought the foreman’s dog with her. It is large and lies down with a sigh between her feet. “Been three days since he asked for a feed. He’s waiting for my man to whistle him up for the shift.”',
  need:'Her husband went over the side of a timber lighter. The tally clerk put him down as having walked off the job. His wages and the value of his tools went against a broken cable. The lighter is still at Orr Ferry.',
  work:'Free the jammed timber sling',
  simple:'Hire six loaders to heave over the stern. Costs 4 coin.',
  long:'The loaders pay the line out by inches. Between the last two balks a man’s belt comes up, buckled through the bottom link of the sling.',
  quick:'Put a shoulder in with the loaders',
  trick:'With the men taking most of the strain you duck under the balks. The leather belt is cut through in two places. A little brass fitting has kept the two parts together.',
  proof:'A belt, a length of chain, the fellow at the winch. “We had to cut him loose,” says the lad. “The boss wouldn’t pay for another man to turn the drum. We had to choose between him and the rest of us.”',
  kind:'Put the winch boy on the books',
  right:'You find the boy a place well up the bank, patching the slings. He has a shake in one hand. Ris shows him how to brace it with the other. “You can give me his belt when you’re ready,” she says.',
  bad:'Sell the statement to the owners',
  wrong:'The owners take the boy on at half wages. On the settlement form beside his name is a little cross. It transfers the cost of the chain to Ris. The old dog finally eats something.',
  next:'Ris has taken over at the winch. She keeps a knife on a string round her neck. The dog sleeps on a folded jacket in the cab.'
 },{
  place:'still',item:'heistBuckle',cost:{iron:1,oil:1},aid:'Prison brass',mark:'gaol',
  intro:'Orde has a voice like two pieces of wood knocking together. “If you need a prisoner woken up for any reason, ask them their name. Most people in the lockup haven’t heard it in weeks.”',
  need:'A prisoner died of cold in the gatehouse while Orde was on watch. The dead man is across the water at Stillwater. Orde wants to know what he remembers before the inquest.',
  work:'Find the prisoner without a name',
  simple:'Pay a ferryman 4 coin to ask from door to door.',
  long:'The dead know him as the Quiet Tenant. They share a little stove in winter and each contributes a stick of elm at the turn of the year. He has put in enough to last until spring.',
  quick:'Recite the roll of the prison dead',
  trick:'When you come to the last name two men stand up. The older of the two looks frightened. He has been wearing the name only since yesterday.',
  proof:'“Orde brought the blankets,” the prisoner says. “He let us bid for them. I’d spent mine on a cup of broth. Write it down. Tell him I’m not interested in the money any more.”',
  kind:'Bring Orde in person to apologise',
  right:'Orde stands outside the man’s lodging until the lamps come on. Through the wall you hear him saying an amount, over and over. Finally the other man opens the door. “Come in and be warm.”',
  bad:'Read the statement to the widows',
  wrong:'A line of women forms outside the gatehouse. Each holds a square of woollen cloth in the crook of one arm. It takes the guard some time to understand what they’ve come for.',
  next:'Orde makes the rounds of the common lodging houses with a bundle of worn blankets. He has sewn his old number into each one.'
 },{
  place:'mine',item:'heistRule',cost:{wood:1,ink:1},aid:'Calibrated edge',mark:'letters',
  intro:'The clerk who draws up the debt papers at the yard comes in carrying three coats over one arm. “I get my pay in pledges,” says Selve. “If you’ve brought a coat I can change it for you.”',
  need:'Selve taught a class at Copper Delve. Six men came to the first lesson with a paper they wanted read. None returned for a second lesson. Follow their lamp numbers into the mine.',
  work:'Compare lamp numbers against the wall',
  simple:'Pay the old lamp boy 4 coin to find the ghost marks under the whitewash.',
  long:'The lamp boy goes up with a wet sponge. Under the whitewash he finds twelve numbers. Half of them carry a cross for death on the job. All twelve are still drawing pay.',
  quick:'Lift the top coat on oiled paper',
  trick:'You take a print of the wall, lay the two halves over one another against the light and find six identical signatures in six pairs of hands.',
  proof:'The six men were hired in the names of the dead. Since they cannot leave with a dead man’s discharge, they owe the price of their beds indefinitely. The papers are in Selve’s hand.',
  kind:'Give the men their true signatures',
  right:'The six come back for a second lesson. Four can write already. The other two take all night and half the morning about it. Selve stays until the last pen has been put away.',
  bad:'Keep the men on the old papers',
  wrong:'A single sheet with a line of figures on it passes into your hands. At the pay window the clerk tips half a dozen small envelopes into your open bag. They weigh almost nothing.',
  next:'The class has moved to a larger room with a window. Sometimes people stand outside in the light and correct the spelling backwards.'
 },{
  place:'coast',item:'heistGlove',cost:{cloth:1,salt:1},aid:'Salt-soft leather',mark:'pawn',
  intro:'Renn has a little hinged chair that fits in a coat pocket. He sets it down and stands at the bar the whole evening. “We had plenty of furniture once. That’s a sample.”',
  need:'A broker has disappeared with the contributions of thirty families to a burial club. Renn holds the paper on their homes. His sister is on the list. The broker was last seen at Shingle Bay.',
  work:'Search the auction of lost property',
  simple:'Bid 4 coin for a lot of old bags and belts.',
  long:'The bags are full of sea coal. In the lining of a belt you find a tiny table of rates and a claim bearing the signature of the missing man.',
  quick:'Get the auctioneer talking after lunch',
  trick:'The auctioneer knows the man well. He used to buy the effects of the drowned, looking for a purse or a slip of paper with the right sort of name on it.',
  proof:'The missing broker has claimed on his own funeral. Renn stood surety. In the man’s lodging you find him dressing for another auction with his beard off. He is very sorry to hear about Renn’s sister.',
  kind:'Make the broker sell his own house',
  right:'Renn pays the first instalment himself. His sister comes to the office with a little box of screws. Together they put a pair of chairs back together. They are both much too big for the room.',
  bad:'Take the burial club money to the parish',
  wrong:'The parish recovers most of the money. On the way out you see Renn’s sister trying to carry a chair in each hand. Her house has gone against the surety with the rest.',
  next:'Renn takes his sister to lunch every Wednesday. He sets the little chair out on the table so she will know which one is his.'
 }
]
const ready=(c,i)=>[
  c.trait('might')+canCarry(c)>=2||tools(c)>=3||c.has('rope')||c.done('silk:union'),
  influence(c)>=3||study(c)>=4||c.done('host:returns')||c.done('bar:won1'),
  tools(c)>=3||study(c)>=3||c.has('oil')||c.done('press:record'),
  influence(c)>=4||fingers(c)>=3||c.done('stage:house')||c.done('spy:leak')
][i]
const req=['Rope, might + haul 2, craft + focus 3 or the mill union.','Heart + speech 3, lore + focus 4, returned soldiers or Alba’s acquittal.','Oil, craft or lore + focus 3, or the complete newspaper record.','Heart + speech 4, guile + stealth 3, an established theatre or Dory’s leak.']
const places=faces.map(s=>s.place)
const tab=(c,i)=>c.f.circle.ties[i]
const active=a=>a.stage===1||a.stage===2
const closeText=(a,s)=>a.favour==='kept'?s.next:s.wrong
export function tieScene(c){
 const g=c.f.circle,i=g.seat
 if(i<0)return [
   'The four residents can introduce you to people in the courts, the baths and the thieves’ guild. Signing for a contact lets their opinion of you take effect. At 2 you have an ally. Below 0 you have an enemy. You may suspend the introduction here.',
   company(c), 'Finish one errand for access to the tally office. The paper on the wall lists each worker twice, once in black and again in red. The clerk calls the red ones travellers.'
 ].filter(Boolean).join('\n\n')
 const a=tab(c,i),s=faces[i]
 const old=accounts(c,i)
 return [
  family[i]+', '+shopNames[i]+'. '+(a.signed?stateText(c,i):'Suspended. Standing on signing '+(current(c,i)+a.good)+'.')+' '+uses[i],
  old.length?'Remembered · '+old.map(([n,m])=>(n>0?'+':'')+n+' '+m).join(', ')+'. Personal balance '+a.good+'.':'',
  a.stage===3?closeText(a,s):a.stage===2?s.proof:s.need
 ].filter(Boolean).join('\n\n')
}
export const tieLead=c=>c.f.circle.ties.flatMap((p,i)=>active(p)?[family[i]+' · '+(p.stage===1?c.place(places[i]).name:'Rook Row')]:[]).join(', ')

export function ties(c,add){
 const g=c.f.circle
 if(c.at!==row){
   const i=places.indexOf(c.at)
   if(i<0||tab(c,i).stage!==1)return
   const s=faces[i],a=tab(c,i)
   function learn(txt){
     a.stage=2
     c.log(txt+' '+s.proof+' Take word back to '+family[i]+' at Rook Row.')
     c.xp(['craft','heart','lore','guile'][i],2)
   }
   add('slow'+i,s.work,{group:'Rook Row',hours:4,hint:s.simple,cost:{coin:4}},()=>learn(s.long))
   add('fast'+i,s.quick,{group:'Rook Row',hint:req[i],disabled:ready(c,i)?undefined:req[i]},()=>learn(s.trick))
   return
 }
 const group='The long bench',i=g.seat
 if(i>=0){
   const a=tab(c,i),s=faces[i],name=family[i]
   add('bench','Back to the long bench',{hours:0,group},()=>{
     g.seat=-1
     c.log('Someone has chalked the names of the lodgers on the wall. There are twice as many names as beds.')
   })
   add('sign',a.signed?'Suspend the introduction':'Sign the introduction',{group,hours:0,hint:a.signed?'All help and grudges from this person stop until you sign again.':uses[i]},()=>{
     a.signed=!a.signed
     c.log(a.signed?'You sign. '+stateText(c,i)+'.':'Your two names are taken out of circulation. The debts remain.')
   })
   if(!a.stage)add('hear','Take on the errand',{group,hint:s.need},()=>{
     a.stage=1
     c.log(s.need)
   })
   if(a.stage===2){
     add('stand',s.kind,{group,hours:4,hint:'+2 personal standing. A keepsake and access to the tally office.'},()=>{
       a.stage=3;a.favour='kept';a.good+=2
       c.give('heistPass')
       c.mark(s.mark,'Stood by '+name+' in Rook Row')
       c.log(s.right+' You keep a red lodging ticket found among the papers.')
       c.xp('heart',2)
     })
     add('takeFee',s.bad,{group,hint:'Take 9 coin. −2 personal standing. Opens the tally office.'},()=>{
       a.stage=3;a.favour='crossed';a.good-=2
       c.give('coin',9)
       c.log(s.wrong+' You find your fee on the bar in the morning.')
       c.xp('guile',2)
     })
   }
   if(a.signed&&standing(c,i)<2&&!a.spoke){
     const easy=influence(c)>=4||c.done('bar:silk')||c.done('spy:retired')
     add('repair','Call a meeting with '+name,{group,hours:6,cost:easy?{}:{coin:6},hint:'Once only. Raise standing to 2. Meeting costs waived with heart + speech 4, counsel’s silk or three retired sources.'},()=>{
        a.good+=2-standing(c,i)
        a.spoke=true
        c.log('The chairs face one another across a small carpet. Someone you have never met speaks on your behalf. You spend longer on the walk home trying to remember their face than you spent in the room.')
     })
   }
   if(a.signed&&ally(c,i)&&!a.made){
     const own=tools(c)>=4
     add('fit','Commission '+gear[s.item].name,{group,hours:3,cost:own?s.cost:{...s.cost,coin:3},hint:gear[s.item].desc+' Craft + focus 4 waives the fee.'},()=>{
       a.made=true
       c.give(s.item)
       c.xp('craft',2)
       c.log('The maker puts your initials on the inside and leaves a space for the name of the next owner.')
     })
   }
   return
 }
 family.forEach((name,i)=>add('bench'+i,'Sit beside '+name,{hours:0,hint:shopNames[i]+'. '+uses[i],group},()=>{
   g.joined=true;g.seat=i
   c.log(faces[i].intro)
 }))
 if(!c.has('heistBag'))add('bag','Sew a clerk’s sack',{group,cost:{cloth:1,rope:1},hours:2,hint:'Wear on your back for 3 extra haul.'},()=>{
   c.give('heistBag')
   c.log('The hard base knocks against your spine. You adjust the rope and think of the distance between a back office and a pay window.')
   c.xp('craft')
 })
 add('wax','Boil dressmaker’s wax',{group,cost:{oil:1},hint:'An expendable alarm silencer or court seal. Craft + focus 3 doubles the batch.'},()=>{
   const n=tools(c)>=3?2:1
   c.give('heistWax',n)
   c.xp('craft')
   c.log('You draw '+n+' little cakes of wax from a shallow iron tray.')
 })
}
export function share(c,a){
 if(!c.wears('heistApron')||!['bake','spin','ore','oil','salt','wood'].includes(a.id))return
 const g=c.f.circle
 if(g.paidDay===c.day||!wage(c))return
 g.paidDay=c.day
 c.give('coin',wage(c))
 c.log('The loaders recognise the check on your apron and count out '+wage(c)+' coin from the common pool.')
}
