// A timed invitation starts only on accepting a specific time. No world tick.
// Each boarder keeps a separate promise. The record doubles as the waking epilogue.
import {keys,sweet,holder,nameOf} from './people.mjs'
import {secondDate,secondTask,secondTime,secondOffer} from './second.mjs'
const invitation={
 c:{
   place:'still',where:'Stillwater',event:'The other widower',
   call:'A little notice printed on the back of a laundry bill.\n\n“Could we meet at the landing? My name is Jake One. You’ll know me by the very great likeness I bear to the man at your side. I was married to Rulf too.”\n\nCaz has been carrying it for two days with his thumb across the last word.',
   early:'Jake is on the same bank as the two of you. He has brought a bottle and three chairs. He could indeed be Caz’s brother, except for the ears. He is thirty years older than Caz.\n\n“Share a drink? I’ve come to ask which of us Rulf’s going to sit with in the evenings.”',
   later:'Caz and Jake have settled things with a little table of dates and places. You are struck by the number of Thursdays the two men have given up, every one for a year. Rulf used to have his bath on a Thursday.',
   miss:'You see him put a third glass away under a seat. Caz has let the man pour him a drink and talk for a little. He’s signed over every evening of the week to the older man.',
   escort:'Jake borrows your companion for a word in private. He was in the room when Rulf died. “I put the two of them in the bed together. I made it look as if I worked there.”',
   end:'The other widower'
 },
 l:{
   place:'glass',where:'the Glass Marches',event:'A face in stone',
   call:'Liv woke with her hand shaking. When it stopped she woke you to tell you she was going to give up work before it began again. In the morning she corrects the story. “I’m going to let a pupil finish a figure for me. I’d like somebody to sit for it. I’d like it to be you.”',
   early:'You go out into a field of bright grass with a girl of twenty-six who has made more money from carving buttons than Liv has from a lifetime of epitaphs. “You get to pick which one,” she says. There are three of you in the field.',
   later:'Under an awning on a piece of ground that seems to be all sky Liv and her pupil are working in shifts. The girl does the fine cuts. Liv has taken to signing the base as soon as she starts a piece, before she has time to lose her nerve.',
   miss:'Liv’s pupil has sat for the figure herself. The face has been deliberately left blank. “We spent a long while arranging your hands,” says the girl. “I was surprised at what she could remember.”',
   escort:'There’s another reflection in the grass. This one is holding your hand. It would be possible to carve two figures from the same block.',
   end:'The last sitting'
 },
 p:{
   place:'spire',where:'Twelve Towers',event:'An intimate column',
   call:'Somebody is selling little accounts of the Last Room in the arcades. You recognise the cover by the arrangement of the pillows. Pip asks you up to the printer’s. “I did write about us. I thought it was going to be something you could put in a drawer.”',
   early:'There are three proofs on the table. On the first the names are imperfectly disguised. The second is more explicit about people’s habits. The third is blank. The pressman wants your answer while the ink is still wet.',
   later:'The pressman is folding the first sheets. Your name has been changed. A description of the way you put a shoe on is so terribly exact you have to look down to see if it’s still there.',
   miss:'Pip is sitting alone at a table covered in copper coins. The first edition has sold out. Your name appears twice in the introduction. “I sat here,” Pip says. “It was all I could think to do.”',
   escort:'Your visitor takes a copy off the top. “You do that,” comes a voice from behind it. “The thing with the shoe.”',
   end:'What we said in bed'
 }
}

const reaction=(c,k)=>{
 const t=c.f.people[k].trial
 if(k==='c')return t.letters?'You remember the torn tickets for the resort. Jake has the other halves in his waistcoat.':'You remember two torn tickets. He has the same little white flecks of paper on his sleeve.'
 if(k==='l')return t.hammer?'The hammer she’ll invent when she’s older would be a great help here.':t.touch?'You remember how well she did with clay and a blindfold.':'You know the shape the figure would have taken thirty years from now.'
 return t.board?'Pip remembers giving the people in the stories seats on the editorial board. “I was easier to live with then.”':'The little gold rings on the printer’s table are the same ones you remember selling for the paper all those years ago.'
}
const present=(c,k,a)=>a.escort?nameOf(a.escort)+' is coming with you. ':'You mean to go alone. '
const clock=(c,a)=>a.due-c.hour>=0?(a.due-c.hour)+'h to meet':'late by '+(c.hour-a.due)+'h'
function occupied(c,j){
 return keys.some(k=>{
   const a=c.f.people[k].appointment
   return a&&(a.stage==='again'?j===k:(a.due||a.stage==='here')&&(j===k||j===a.escort))
 })
}
const together=(c,k)=>keys.filter(j=>j!==k&&c.f.people[j].end&&c.f.people[j].end!=='old friends'&&!occupied(c,j))
const dateText=(c,k,a)=>invitation[k].where+' · '+clock(c,a)+'. '+present(c,k,a)
export function appointments(c){
 const list=[]
 for(const k of keys){
   const a=c.f.people[k].appointment
   if(a?.stage==='again')list.push(secondTime(c,k,a,invitation[k].where))
   else if(a?.due)list.push(nameOf(k)+' at '+dateText(c,k,a))
   else if(a?.stage==='here')list.push('Finish the meeting with '+nameOf(k)+' in '+invitation[k].where+'.')
   else if(a?.stage==='decide')list.push('A talk with '+nameOf(k)+' at Cuplight.')
 }
 return list.join(' ')
}
export function abroadScene(c){
 const k=keys.find(k=>invitation[k].place===c.at&&c.f.people[k].appointment?.stage==='here')
 if(!k)return
 const a=c.f.people[k].appointment,d=invitation[k]
 return d.event+' · '+(a.missed?d.miss:a.delay?d.later:d.early)+'\n\n'+reaction(c,k)+(a.escort?' '+d.escort:'')+(a.remark?'\n\n'+a.remark:'')
}
const visits={
 c:[
  ['chair','Set a chair for Rulf','Ask the dead man himself.','Rulf comes over in his stockings. He puts a finger to his lips. Jake leans so far forward he is in danger of going in. “You both look very well,” says the dead man. “Has there been any news of the dog?”'],
  ['two','Ask the men to speak to each other','Let the dead keep their privacy.','They begin with what they have in common. The expense of two burials for a man who went into one grave. The amount of money a certain little dog can get through in the course of a month. Each has a portrait of the animal.'],
  ['shoe','Go in search of the bath attendant','A witness can remind him of Jake.','He remembers the two men in the bed and a third man laid out asleep on the floor, his good suit under his head. “He was still there when I came back to turn the room round.”']
 ],
 l:[
  ['look','Choose the face you see in the glass','Your own idea of your face.','The girl brings an empty frame. You look through it. Then you tell her what to cut away. When you think you’ve finished, she has a whole sheet of things you were wrong about.'],
  ['blind','Let Liv find your face by touch','Trust her hand.','She works blindfold. As long as she keeps talking, the shaking in her hand is so slight you could mistake it for the marking of time. You begin to ask her questions about the work. She tells you what she hates about it.'],
  ['double','Sit with your visitor','Two figures will have to lean against one another.','The pupil is quite bossy about whose shoulder goes where. The two of you get a fit of the giggles and the girl turns out to have a great gift for carving teeth.']
 ],
 p:[
  ['cut','Cut every line you recognise','A private edition for you alone.','You take a knife and cut small slits through the page, up and down. The pressman goes out for a drink. Pip helps you find the last few. You are left with an excellent description of the curtains.'],
  ['print','Let the first account stand','Bring the fee back together.','Pip is very good at getting the last penny out of a man who has more than he can use. You leave with enough copper to pay for a week under a dry roof.'],
  ['answer','Set a second column beside it','Right of reply, with room for another witness.','When the two columns are put side by side the only time you agree is when you are describing the weather. The pressman wants a title for the thing.']
 ]
}
function canThird(k,r,a,c){
 if(k==='c')return a.escort||c.done('vow:grave')||c.rank('heart')>=4
 if(k==='l')return a.escort
 return a.escort||c.has('ink')||r.trial.board||c.done('stage:memoir')
}
function thirdNeed(k){
 return ({c:'Bring a visitor, have lost Luc or reach Heart 4.',l:'Bring a visitor.',p:'Bring ink or a visitor, remember a board of runners or stage a memoir.'})[k]
}
export function meeting(c,add){
 const k=keys.find(k=>invitation[k].place===c.at)
 if(!k)return
 const r=c.f.people[k],a=r.appointment,d=invitation[k]
 if(!a)return
 if(a.stage==='again')secondTask(c,k,a,d,add)
 else if(a.due){
   const missed=c.hour>a.due
   add('arrive',missed?'Find '+nameOf(k)+' after the appointment':'Keep the appointment with '+nameOf(k),{hours:0,group:d.event,hint:dateText(c,k,a)},()=>{
     a.missed=missed;a.due=0;a.stage='here'
     c.log(abroadScene(c))
   })
 }else if(a.stage==='here'){
   if(k==='l'&&r.trial.hammer&&!a.tool)add('light','Recreate the little hammer',{hours:c.rank('craft')>=3?1:3,group:d.event,hint:'Liv can finish the piece herself.'},()=>{
     a.tool=true;a.remark='The old rhythm comes back to her at once.';c.log(a.remark)
   })
   const third=canThird(k,r,a,c)
   if(a.missed||a.delay)add('copyDate',({c:'Ask for the unwanted Thursdays',l:'Have the face left blank',p:'Paste a correction over the introduction'})[k],{group:d.event,hint:'Change the arrangement they made without you. Earn a little trust and a way to share the work.'},()=>{
     a.near='undo';a.stage='decide'
     c.xp('heart',2)
     c.log(({c:'It turns out neither man wanted the Thursdays. Each had got hold of the idea that the other was willing to make a sacrifice. They put you down as visitor for the first week in May.',l:'There is a faint scratch down the side of the stone. The pupil polishes it out. “Whoever comes to see the piece will have to bring a face along.”',p:'Pip supplies the glue. It takes most of a day to finish the work. On the last sheet you leave just your initials showing.'})[k]+' There’s something to talk about back at Cuplight.')
   })
   visits[k].forEach(([id,label,hint,text],i)=>{
     if((a.missed||a.delay)&&i===0)return
     add(id,label,{group:d.event,hint,disabled:i===2&&!third?thirdNeed(k):''},()=>{
       a.near=id;a.stage='decide'
       if(id==='print')c.give('coin',8)
       c.log(text+' “Let’s go back to Cuplight,” says '+nameOf(k)+'. “There’s one thing I want settled before we go anywhere else.”')
     })
   })
 }
}
const asks={
 c:'“He asked me just now whether I’d like to come and live with him in the winter. Jake, I mean. The house is very cold. He’s only got the one bed.”',
 l:'“I’ve been asked to send the figure to the exhibition under my name. I want to know whose work you think it is. I know whose body it is.”',
 p:'“Do you want me to tell you the truth? I sent it to him. I wanted somebody to know how happy I’d been. Now he wants another.”'
}
const future={
 c:[
  ['visit','Offer Jake the little room','Two widowers under one roof','Jake comes to stay. At first he will eat nothing from the table that has not been set aside specially for him. Then one morning he comes into the kitchen with an egg for everybody.'],
  ['winter','Let Caz go for the winter','An empty chair in winter','In winter there are letters. Many of them concern the cost of coal. There is one you keep by you for the single line in it about the smell of your hair.'],
  ['join','Make a third place by the fire','Three keys to the cold house','It takes a long time to find a way of living which suits all three of you. It turns out that the one thing Jake absolutely cannot do without is an hour alone with Caz after the dishes are put away.']
 ],
 l:[
  ['pupil','Put it in the pupil’s name','A pupil gets her first show','Liv goes on the first day and buys it. At the end of the week the girl has eleven orders. Two of them are from people who imagine they’re getting their buttons done.'],
  ['own','Send it in Liv’s name','A last work under her own name','The figure does well enough that people begin to ask for a second. Liv makes a very beautiful little sign that says no.'],
  ['open','Show it with a list of hands','A public studio','On the opening night Liv stands up in front of the figure to thank everyone who ever had to sit quite still while another person did their best to see them.']
 ],
 p:[
  ['lock','Have Pip promise to keep it private','A locked drawer','A little bureau. A lock selected with the greatest care. Every quarter the two of you go out and buy just enough clean paper to fill it.'],
  ['own','Write the next account together','Our own edition','For a long time the book gets no further than the first meeting. Then one afternoon you tell Pip what you really thought of the gold rings. In a fortnight you’ve got three chapters.'],
  ['room','Give the column to the people downstairs','The house column','The first number contains a very authoritative account of what it is like to be forty-seven and in love with somebody who is not in the least aware of it. You read it twice.']
 ]
}
function lastOption(k,r,a){
 if(a.near==='undo')return true
 if(k==='c')return a.near==='two'||a.near==='shoe'
 if(k==='l')return a.near!=='look'||a.tool
 return a.near==='answer'||r.trial.voice
}
function resolution(c,r,k,a,add){
 const group=invitation[k].event
 if(a.missed&&!a.talked){
   add('late','Ask what I missed',{group,input:{label:'What shall I say?',initial:'I should have told you I’d be late.',limit:90}},line=>{
     a.talked=true;a.explain=line||'I was late.'
     c.log('“'+a.explain+'”\n\n'+({c:'“What you missed was me sitting there wondering if I had to be kind to this fellow. I rather think I do.”',l:'“She sat quite still for an hour. I should like somebody to see that, the tremendous bloody effort it is to be a model.”',p:'“It would have been easier with you there. I want you to know that part.”'})[k])
   })
   return
 }
 if(a.missed&&!a.second)secondOffer(c,k,a,invitation[k],add,occupied(c,k),future[k][1][1])
 future[k].forEach(([id,title,result,text],i)=>{
   if(i===2&&!lastOption(k,r,a))return
   if(i===1&&a.second!=='kept'&&(a.missed||k==='l'&&!a.tool&&a.near!=='blind'))return
   const x=trade[k][i]
   add('life'+i,title,{group,hint:x[0]+' Keep the relationship.'},()=>{
     a.result=i;a.stage='settled';a.finish=result
     c.mark('life'+k+id,result)
     c.log(text+(r.line?' The words on the photograph come back to you. “'+r.line+'”':''))
   })
 })
 if(sweet(r))add('endlove','End the romance and part as friends',{group,hint:'Permanent. Relinquish shared mornings, free both of you to see others at Cuplight.'},()=>{
   a.stage='settled';a.finish='A parting';r.end='old friends';r.kind='friend'
   for(const j of keys){
     const plan=c.f.people[j].appointment
     if(plan?.stage==='plan'&&plan.escort===k)plan.escort=''
   }
   c.log('“I meant it,” '+nameOf(k)+' says. “What I told you in the room. I want you to remember I meant it.”\n\nYou will still have the same thirty-one years to look back on.')
   c.mark('ex'+k,'Parted from '+nameOf(k)+' at Cuplight')
 })
}
const trade={
 c:[
  ['Keep a seat for the two widowers.','Cook the Thursday dinner','Jake insists on washing up even though you all know it’s the part of the evening he dreads.',{bread:3,herb:2}],
  ['Receive winter letters from Caz.','Open the winter post','A postscript in a difficult hand asks you to send more candles.',{ink:2,oil:2}],
  ['Share the weekly housekeeping.','Divide the housekeeping','You are made to account for the cost of a very small plate with a picture of a swallow on it.',{coin:7,bread:1}]
 ],
 l:[
  ['Work with the new sculptor.','Help with a commission','One pair of small stone rabbits for a rich man’s garden. The girl makes a third, a tiny one to slip between them.',{ore:3,coin:3}],
  ['Keep the old workshop.','Cast a little hammer','Of all Liv’s tools this is the one that people seem to remember best.',{iron:2}],
  ['Give public lessons.','Sit for the pupils','They are more interested in the shape of your shoes than the rest of you put together.',{cloth:2,ink:1}]
 ],
 p:[
  ['Keep a private press.','Print a secret','You can recognise the peculiar white of your own paper on the other side of the room.',{ink:3}],
  ['Sell the new book.','Take the book to market','Pip always manages to sell one more copy than you thought you’d brought.',{coin:10}],
  ['Take subscriptions at the boarding house.','Collect for the house column','Someone pays in stamps and sugar. You keep the sugar.',{coin:5,bread:2}]
 ]
}
export function promiseScene(c){
 const r=holder(c),k=c.f.focus,a=r.appointment
 if(!a)return ''
 if(a.stage==='again')return secondTime(c,k,a,invitation[k].where)
 if(a.stage==='plan')return invitation[k].call+'\n\n'+present(c,k,a)+'Choose when to meet. Other appointments keep running.'
 if(a.due)return dateText(c,k,a)+' Going late changes what happens. You can still finish the story.'
 if(a.stage==='here')return 'Go back to '+invitation[k].where+' to finish the visit.'
 if(a.stage==='decide')return asks[k]+(a.missed&&!a.talked?' First, there is the question of why you were late.':'')
 if(a.stage==='settled')return a.finish+'. '+(a.next>c.hour?'Next visit in '+(a.next-c.hour)+'h.':'')
 return ''
}
export function promises(c,add){
 const r=holder(c),k=c.f.focus,a=r.appointment,d=invitation[k],group=d.event
 if(!a){
   add('letter','Read a new invitation · '+d.event,{hours:0,group,hint:'A waking affair at '+d.where+'. No clock until you agree a time.'},()=>{
     r.appointment={stage:'plan',escort:''};c.log(d.call)
   })
   return
 }
 if(a.stage==='plan'){
   for(const j of together(c,k))if(a.escort!==j)add('bring'+j,'Ask '+nameOf(j)+' to come too',{hours:0,group,hint:'They may be able to help.'},()=>{
     a.escort=j;c.log('“Yes, of course. I’ll find something clean.”')
   })
   if(a.escort)add('solo','Ask for privacy',{group,hours:0},()=>{a.escort='';c.log('This time it’ll just be the two of you.')})
   const busy=occupied(c,k)?k:a.escort&&occupied(c,a.escort)?a.escort:''
   for(const hours of [8,24])add('due'+hours,'Meet in '+d.where+' within '+hours+'h',{hours:0,group,disabled:busy?nameOf(busy)+' has another appointment. Finish that meeting first.':'',hint:hours===8?'Arrive before anyone makes a decision. Going late changes the meeting.':'Give them time to act on their own first. Going late changes the meeting.'},()=>{
     a.stage='booked';a.due=c.hour+hours;a.delay=hours===24
     c.log('You arrange a meeting in '+d.where+'. '+hours+' hours to keep the appointment. The journal will keep time.')
   })
 }else if(a.stage==='again')secondDate(c,k,a,d,add)
 else if(a.stage==='decide')resolution(c,r,k,a,add)
 else if(a.stage==='settled'&&a.result!=null&&!(a.next>c.hour)){
   const [,label,msg,pay]=trade[k][a.result]
   add('trade',label,{group,hours:3,hint:Object.entries(pay).map(([id,n])=>n+' '+c.item(id).name).join(', ')+'. Once every three days.'},()=>{
     a.next=c.hour+72;c.log(msg)
     for(const [id,n] of Object.entries(pay))c.give(id,n)
     c.xp(({c:'wild',l:'craft',p:'guile'})[k],2)
   })
 }
}
