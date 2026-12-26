import {tally,titles,houses,names} from './ring.mjs'
import {wedding,weddingScene,weddingLead} from './wedding.mjs'
// Index by guest. Evidence sits at a fixed palace, witnesses at the final
// posts from the bells. A private witness stays in office. A summons makes
// their deposition admissible but disqualifies them from the next government.
const cases=[
 ['I heard no confession that morning. Only the bells.','chapel wax','Dark wax from the confession grille. An impression of a little reed whistle. Someone with a bird in their care went to confession.','Sev sets his great thumb on the mark. “It is a mortal sin to put one soul at the mercy of another. I said to her, Are you quite certain the cord is tight? She said it was.”','Sev knew of the cord at first light.'],
 ['The killing flight was loosed by a poacher on the ground.','fletching','On the first swan’s neck, the white flights of a Fort arrow. A stamp in the likeness of two crossed swords.','“It was to put the bird to sleep. On my honour, I fired where I had been told, low in the neck and away from the big vein. I saw the queen fall myself.” Dara looks down at her fingers. One of them is missing a nail.','Dara fired a Fort arrow into the swan.'],
 ['I signed no hunting order. My mother heard my vows.','yellow seal','A ring bearing the royal initial. Yellow sealing gum under the bezel. Exactly the gum on an unsigned order to the archers.','“I meant to bring the swan down for one night, while everyone slept. Dara and I had a chaplain waiting at the wall. We would have been married before the others woke.” Rin puts the ring in her mouth. She cannot think where else to hide it.','Rin ordered a sleeping arrow to land for a secret marriage.'],
 ['I never put a hand on her.','red thread','A red thread of living silk. Prick one end and a drop of blood stands out on the other. A note in Lark’s hand asks the goosegirl to bring a length at dawn.','“She was going to have a bad tooth out of the swan. Asked to take the hurt herself. I bound neck to neck. Then I went straight to confession, like a fool. Only one other person knew.” Edra twists the cord between her fingers until it sings.','Edra joined their wounds and told her confessor.'],
 ['The arrow glass went up full of poppy. I saw to it myself.','order for violet','A bill for six measures of widow’s violet. Delivery to the baker before second light. Enough to kill an army. The buyer has paid in consecrated silver.','“Violet. Yes. To put down a sick bird, he told me. The man came round in a white habit and showed me the queen’s seal. He took the poppy away in the glass tube and brought it back full of violet.” Malk sits down suddenly on a sack of oats.','A man in a white habit switched the poppy for poison after confession.']
]
// physical clue keyed by palace: Abbey wax, Fort fletching, Crown seal, Mews thread, Ovens bill
const exhibits=[0,1,2,3,4]

const ally=(f,i)=>f.sent.some(k=>k.includes(i))
const admitted=f=>f.depo.filter(x=>x==='open').length
const safe=(f,i)=>!f.wreck.includes(i)&&f.drop!==i
const visitor=(f,i)=>tally(f.plan).post.indexOf(i)
const statements=f=>exhibits.filter(i=>f.depo[i]).map(i=>names[i]+' ('+f.depo[i]+') · '+cases[i][4]).join('\n')
// Track Lark's pin. Transfer on the second meeting of a pair only.
export function pin(plan){
 let carrier=3,rows=[]
 for(let i=1;i<=7;i++){
   const t=tally(plan.slice(0,i)),pass=t.cross.filter(k=>t.count[k]===2)
   rows.push(i+' · '+(pass.map(k=>names[k[0]]+' ↔ '+names[k[1]]).join(', ')||'—'))
   const pair=pass.find(k=>k.includes(carrier))
   if(pair)carrier=Number(pair.replace(String(carrier),''))
 }
 return {carrier,rows}
}
function record(f){
 const t=tally(f.plan)
 return exhibits.map(i=>houses[t.post.indexOf(i)]+' · '+names[i]+' · '+(f.depo[i]||'unheard')+(ally(f,i)?' · letter':'')).join('\n')
}
export function casebook(c){
 const f=c.f
 if(f.panel==='pin')return 'Lark’s last wish rides in Edra’s pin. It started on Edra. Each pair exchanged pins the second time they met, and never again. These are the exchanges, in order. Who has her pin now?\n\n'+pin(f.plan).rows.join('\n')
 if(f.panel==='trial')return 'The charge is deliberately killing Lark, knowing the cord would carry a wound. Name the person who meant her death.\n\n'+statements(f)
 if(f.panel==='ruling')return 'Sev’s name is on the order. '+admitted(f)+' public depositions. '+titles[f.ruler]+' won the bells.\n\n'+statements(f)
 if(f.panel==='proof')return names[f.ask]+' says, “'+cases[f.ask][0]+'”\n\nMatch the lie to an exhibit. You can still choose how to use it.'
 if(f.panel==='witness')return cases[f.ask][2]+'\n\nAn open summons puts the witness out of office. Keeping the statement private saves their career. You need three public statements to hold a trial.'
 if(f.panel==='book')return 'Exhibits\n'+(f.found.map(i=>cases[i][2]).join('\n')||'None yet.')+'\n\nEvidence\n'+(statements(f)||'No statements yet.')
 if(f.verdict)return (f.ride||f.lessonBoard?'':outcomes[f.verdict].after+'\n\n')+weddingScene(c)
 return 'Examine the palaces and test each witness’s story against an exhibit. A sent letter can buy a private account directly. Three public statements allow a trial. Private witnesses keep office.\n\n'+record(f)+'\n\nExhibits · '+(f.found.map(i=>cases[i][1]).join(', ')||'none')+'.'
}
function back(c,add){
 add('poolback','Back to the willow',{hours:0},()=>{c.f.panel='';c.log('Hara is putting new laces in her shoes.')})
}
function swear(c,i,how){
 const f=c.f
 f.depo[i]=how;f.panel=''
 c.xp(how==='open'?'guile':'heart',1)
 c.mark(how+i,(how==='open'?'Summoned ':'Kept faith with ')+names[i]+' at the Queens’ Pool')
 c.log(cases[i][3]+(how==='open'?'\n\nA clerk takes the witness’s chain of office.':'\n\nHara turns her back until you have sealed the paper.'))
 if(i===f.ruler&&how==='open'){
   c.log([
     'The white canons file after Sev. The widows have brought their own bench.',
     'Dara drops the keys of the Fort into the lap of a man with a wooden knee. “You’ve been after my chair. Here it is.”',
     'Rin keeps one hand on the chair. A woman from the fish market sits on it till she lets go.',
     'One of the ground nest keepers catches Edra by the sleeve. “Shall we still call you Highness?” “If you want me to drop an egg.” She hands over the keys.',
     'The guild deputation turns round in the doorway. Five women who came to sweep the hall take the oven bench.'
   ][i])
 }
 if(f.depo.every(Boolean))c.log('Edra has remembered a last instruction. “There’s a note in my pin. I put it there myself. At the bridges you trade pins the second time you meet somebody. Find mine before the prior does.”')
}
const outcomes={
 bench:{name:'Put Sev on trial before the five palaces',after:'The five palaces have benches on the hill. Even the crowned head must come down and sit on one when a bell rings.',text:'They keep the old man out under the sky until he admits it. “I had a promise of my own. The flock was to come home before the last ground nest hatched. It is seven hundred years since I set foot here.” Hara takes him up to the nest. There are five tiny birds there, just out of the shell. She makes him stay to feed them.'},
 queen:{name:'Restore Hara and burn the testimony',after:'For the first time, Vair has a court both on the ground and in the air.',text:'Hara goes up the ladder with a carrying basket on her back. On every third step she turns round to show the people Lark’s portrait. By the time she reaches the throne the last of the papers is white ash. Sev goes into exile alone.'},
 exile:{name:'Smuggle the witnesses and Hara out',after:'There is no palace guard at the pool. The ground nests are in the care of strangers.',text:'The black horses of the prior splash about the lake shallows for three days. By then Hara and her friends are in a hired cart on a good dry road with two miles to go to a hot meal. She still sends you news by the smaller birds.'},
 regent:{name:'Take the regency with Sev’s secrets',after:'Petitions come by the basket. The newest is a request to give the swans Sundays off.',text:'“Will half a crown do?” Sev asks. You shake your head. His hands tremble a little as he places the circlet on your head. Every time you move your jaw the hinges bite into your temples.'}
}
function ruling(c,add){
 const f=c.f,n=admitted(f)
 for(let key of Object.keys(outcomes)){
   const o=outcomes[key]
   const req=key==='bench'&&n<3?'Three open statements.':key==='regent'&&n>2?'Three private witnesses to back you.':key==='queen'&&f.depo[2]!=='private'?'Rin must have kept office.':''
   const hint={bench:'Earn the prior’s spade and 12 coin.',queen:'Earn the face veil and a right of passage.',exile:'Take 20 coin and the ground nest routes.',regent:'Wear the divided crown. Receive 12 coin.'}[key]
   add(key,o.name,{disabled:req,hint:'Final. '+hint},()=>{
     f.verdict=key;f.panel=''
     c.mark(key,o.name);c.xp('heart',2)
     if(key==='bench'||key==='regent')c.give('coin',12)
     if(key==='exile')c.give('coin',20)
     else c.give(({bench:'royalSpade',queen:'royalVeil',regent:'royalCrown'})[key])
     c.log(o.text)
   })
 }
}
export function hear(c,add){
 const f=c.f
 if(f.panel)back(c,add)
 if(f.panel==='book')return
 if(f.panel==='proof'){
   const i=f.ask
   for(let j of f.found)add('show'+j,'Show the '+cases[j][1],{hours:0,hint:cases[j][2]},()=>{
     if(i!==j){c.log(names[i]+' looks you in the eye. “What has that got to do with what I said?”');return}
     f.panel='witness';c.log('The witness glances at the open door. Hara puts her hand on the latch.')
   })
   if(ally(f,i))add('favour','Cash in the letter privately',{hint:'Keep this witness in office. No exhibit required.'},()=>swear(c,i,'private'))
   return
 }
 if(f.panel==='witness'){
   add('open','Summon in public',{hint:'Admissible in court. Costs their office.'},()=>swear(c,f.ask,'open'))
   add('quiet','Swear to keep this private',{hint:'Keep their office. Unavailable for trial.'},()=>swear(c,f.ask,'private'))
   return
 }
 if(f.panel==='pin'){
   for(let i of exhibits)add('pin'+i,'Ask '+names[i]+' for the pin',{},()=>{
     if(i!==pin(f.plan).carrier){f.missed=true;c.log('Inside the pin is a little wad of wool, still warm from the wearer’s skin. Try tracing it again.');return}
     f.pin=true;f.panel=''
     if(!f.missed){c.give('gem');c.mark('trace','Followed Lark’s pin without a mistake')}
     c.log('Inside the pin, wrapped round its spring, is a letter in Lark’s hand. “If anything goes wrong I wish the birds to go free. I have told no one of the transfer but my girl. She will tell the man who hears her sins.” On the back is the name of a buyer and a price in silver, written backwards in fresh ink.')
   })
   return
 }
 if(f.panel==='trial'){
   for(let i of exhibits)add('charge'+i,'Name '+names[i],{},()=>{
     if(i!==0){c.log(['','“The marshal didn’t know the shot was poison.”','“Rin wanted a sleeping bird.”','“Edra knew nothing of the arrow.”','“Malk believed the bird would die. Who told him?”'][i]);return}
     f.panel='ruling';f.solved=true
     c.log('Hara smooths the paper against the lake. In the reflection you read the name of the man who bought the poison. The order was written on top of Lark’s last wish. “Sev,” says Hara. “He has been promising to bring the birds home since before my mother was born.”')
   })
   return
 }
 if(f.panel==='ruling')return ruling(c,add)
 if(f.verdict){
   wedding(c,add)
   if(f.verdict==='queen'||f.verdict==='exile')for(let id of ['still','high','court']){
     add('ride'+id,'Fly to '+c.place(id).name,{hours:0,group:'Ground nests'},()=>{c.move(id);c.log('The swan settles on its breast to let you slide off into the grass.')})
   }
   return
 }
 for(let i of exhibits){
   if(!safe(f,i)||f.found.includes(i))continue
   add('seek'+i,'Search '+houses[i],{group:'The five palaces'},()=>{
     f.found.push(i);c.log(cases[i][2])
   })
 }
 for(let i of exhibits){
   if(f.depo[i])continue
   const h=visitor(f,i)
   add('ask'+i,'Question '+names[i]+' at '+houses[h],{group:'Under the willow',hours:0,hint:'“'+cases[i][0]+'”',disabled:f.wreck.includes(h)?'Clear the wreck first.':!f.found.length&&!ally(f,i)?'Search a palace first.':''},()=>{
     f.ask=i;f.panel='proof';c.log('“'+cases[i][0]+'”')
   })
 }
 add('book','Review exhibits and statements',{hours:0},()=>{f.panel='book';c.log('A little ink has run at the edges of the paper.')})
 if(f.depo.every(Boolean)){
   const next=f.solved?'ruling':f.pin?'trial':'pin'
   add(next,{ruling:'Decide who rules Vair',trial:'Name the author of the murder',pin:'Trace Edra’s pin'}[next],{hours:0},()=>{f.panel=next;c.log('Hara signals for the doors to be closed.')})
 }
}
export function lead(c){
 const f=c.f
 if(f.verdict)return weddingLead(c)
 return 'Queens’ Pool, Houndfell · '+(f.solved?'Choose a government.':f.pin?'Name Lark’s killer.':f.depo.every(Boolean)?'Trace Edra’s pin.':f.depo.filter(Boolean).length+'/5 statements, '+admitted(f)+' open. Search palaces for exhibits.')
}
