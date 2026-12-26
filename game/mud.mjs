// The Long Freeze. A former conscript can choose whether to pursue Kest.
// Crossing the line under arms is a permanent risk. No timers before opting in.
import {sites,study,work,react} from './mud/ground.mjs'
const trail=['green','market','quay','free','court','ruin','pass','market']
const person=(c,f)=>c.place(where(c,f)).name
const where=(c,f,ahead=0)=>trail[Math.floor((c.hour+ahead-f.start)/5)%trail.length]
const hour=(c,f)=>5-(c.hour-f.start)%5
// A warning permanently takes this district off the company roll, even
// if the player later takes Kest's cord. mud:empty ends the pursuit.
const warnings={
 green:['Teach the saucepan knight his trick','She puts a pebble in a boy’s hand and tells him he belongs to her now. There is a long argument. They are still arguing when their fathers come out to fetch them.'],
 market:['Have Nan ring her bell','She puts a penny under an upturned cup. One touch on the cup and she rings the bell. Every cloth merchant on the row has a cup out by the time you leave.'],
 quay:['Put the ferryman on notice','He spits in his palm and holds it out to you. “Drop it in.” You drop a penny. He tips it into the water. “Hope he’s got a lot of those.”'],
 free:['Send the message up the seven stairs','The couriers take it in turns to shout down. By the time it reaches the top step the major has a face like a ferret and a purse made from a human ear.'],
 court:['Ask the old kings what counts as consent','“He must ask first,” says one. The other kings stare. “Well, we could have done,” he says. The clerk has it down in writing.'],
 ruin:['Show the squires how the press works','A dozen boys practise opening their fists behind their backs. A dozen small silver noises go rolling down the stairs.'],
 pass:['Stop the first drove coming through','A drover whistles once. Four dogs sit up. The next time the major reaches for his purse he will have to do it very slowly.']
}
const warned=f=>f.warned||[]
function muster(c,add,group){
 const f=c.f,next=where(c,f,5),towns=warned(f)
 if(c.at===next&&!towns.includes(next)){
   const [label,text]=warnings[next],known=!!f.work[next]
   add('warn',label,{group,hours:known?0:1,hint:'Warn this district before Kest arrives. You can never recruit here.'+(known?' Your old contacts spread the word.':'')},()=>{
     f.warned=[...towns,next]
     c.log(text+'\n\n'+(towns.length===2?'Three districts now. Enough people to call him out at his next muster.':'Districts warned · '+f.warned.length+'.'))
   })
 }
 if(towns.length>=3&&where(c,f)===c.at)add('empty','Call the roll for him',{group,hours:0,hint:'End the pursuit in public. Gain one rescue against a fatal blow per district warned ('+towns.length+').'},()=>{
   f.end='empty';f.guard+=towns.length;c.mark('empty','Gave the major an empty company')
   c.log('“Company, fall in.”\n\nYou still have the voice. Out of the crowd come the people you sent for. One from each place, each with a penny. You have them stand with their backs to the major.\n\n“Open order.”\n\nThey open their hands. A small rain of silver. He waits until everyone has gone before he stoops to pick it up.\n\nThey take it in turns after that to watch out for you.')
 })
}
const death=['His face comes apart. The one sound he makes before he drops is so ridiculous you find yourself looking round for somebody to laugh with.',
 'You do not have to close his eyes. He has had them shut for most of it.',
 'He drags you right down to the ground with him. His mouth goes on working for a time. There’s nothing left in him to say.']
const debts=[
 ['ward','Stand between them','You were bringing up the rear when the major went in. You could see the light rise over the orchard wall. You had your shield in front of your face. You could have sheltered someone.'],
 ['wolf','Follow the hoofprints','You got there first. The horses were from his own string, every one of them. He must have known how it would end when he ordered the remounts.'],
 ['edge','Find the wages','The usual half-pay chit. No money until the job is done. You remember exactly when you cashed it.']
]
function winter(c,add){
 const f=c.f,group='The Long Freeze'
 if(c.past!=='siege')return
 if(!f.saw){
   if(c.at==='inn')add('face','Look at the man by the window',{group,hours:0},()=>{
     f.saw=true
     c.log('He used to wear his moustache down over his mouth. His teeth are black.\n\n“Good morning, Major.”\n\nHe starts. Then he is up and out of the house, overturning a bench in his hurry, and you are standing at the window behind him with both hands in fists.')
   })
   return
 }
 if(f.end)return
 if(!f.hunt){
   if(c.at!=='inn'&&c.at!=='green')return
   const d=debts.find(([k])=>c.job===k)
   if(!f.memory)add('winter',d?.[1]||'Remember the barn',{group,hours:0},()=>{
     f.memory=true
     c.log((d?.[2]||'The first firepot was thrown by your lieutenant. You passed it up to him.')+'\n\nFifty-one dead in the barn at Asch, of whom nineteen were in uniform. You were outside opening the line to let the major through. He was the last man out. He held a door shut with his shoulder while the others tried to open it.\n\nYou have had plenty of time to picture a meeting with him. This was never how it began.')
   })
   if(!f.memory)return
   add('let','Watch him go',{group,hours:0,hint:'Let the major leave your life forever.'},()=>{
     f.end='gone';c.log('His hat bobs above the heads of the men in the road. Lower and lower down the hill. You watch until you have to guess at which of them it is.');c.mark('gone','Saw a man leave')
   })
   add('hunt','Go after Kest',{group,hours:0,hint:'He walks between the green, market, ferry, Lorn, court, keep and pass. No time limit. You can turn back before attacking.'},()=>{
     f.start=c.hour;f.hunt=true
     c.log('You can’t do it in the inn. You get your things together and take the old army way round, making the best use of cover. By the well you see him.')
   })
   return
 }
 if(f.stuck){
   if(f.stuck===c.at)add('leave','Put away the knife',{group,hours:0},()=>{
     f.stuck=''; f.start=c.hour;c.log('He gets away on a borrowed horse. You find the animal on the green with a piece of its lip torn off.')
   })
   if(c.at!=='mudYard')return
   duel(c,add)
   return
 }
 if(f.dog)muster(c,add,group)
 if(c.at!==where(c,f))return
 add('enough','Let Kest walk away',{group,hours:0,hint:'End the pursuit for good.'},()=>{
   f.end='gone';c.mark('gone','Saw a man leave')
   c.log(f.beat!=null?'You find yourself looking for a wall and a gate. You turn around. All the way back you are opening and closing your hand.':'He stops to empty a stone out of his shoe. When he starts off again you stay where you are.')
 })
 if(!f.speak)add('speak','Ask him how he sleeps',{group,hours:0},()=>{
   f.speak=1
   c.log('“On my right. My hip goes if I sleep on the other side.”\n\nHe means it. He doesn’t know you. Then you tell him when it was, and he tries to put his hand on your arm.\n\n“Christ. We were magnificent.”')
 })
 if(!f.dog){
   const tail=add('tail','Keep him in sight',{group,hours:3,hint:'Watch for a weakness and learn his recruiting round.'},()=>{
     f.dog=1;c.xp('guile',2)
     if(stop!==c.at)c.move(stop)
     c.log('For half a street you put the hitch in his walk down to the weight of his belt. Then he comes to a single step. He has to turn his right foot out and swing the whole leg round to get it up.')
     c.log('A woman is keeping pace with you. “I got out through the hayloft at Asch,” she says. “I’ve a question for the one who held the shield.”\n\nAhead, the major is buying a man a drink. “Watch. He’ll slip a penny into his hand. Now he can swear the man took the king’s pay.” She has his route by heart. “Get to his next stop first. Warn three districts and we’ll have enough people for a muster of our own.”')
   })
   // Use the actual duration, including any discounts on a timed action.
   const stop=where(c,f,tail.hours)
   if(stop!==c.at)tail.hint+=' Follow him to '+c.place(stop).name+'.'
 }
 if(f.speak)add('believe','“We were magnificent.”',{group,hours:0,hint:'Enlist with Kest. You can never challenge him again.'},()=>{
   f.end='company';c.give('mudCord')
   c.log('You try it in the old cadence. It feels shockingly good. He looks you in the face. You can see your old life coming for you as plainly as if it were a dog at the trot.\n\nThe two of you go to look for recruits.')
   c.mark('company','Under arms again')
 })
 if(f.dog&&c.job==='wolf')add('cripple','Run him down with your horse',{group,hours:1,hint:'Leave him in the road. End the pursuit here.'},()=>{
   f.end='heel';c.mark('heel','At a gallop')
   c.log('He gets his hands up to the bridle, but it’s no use. The hoof goes through his knee. You don’t check your pace. Someone behind you is screaming for help.')
 })
 if(f.dog&&c.job==='ward')add('confess','Tell it to a survivor instead',{group,hours:2,hint:'Leave the major for good. Bear the weight of your own actions.'},()=>{
   f.end='truth';c.mark('truth','Said it aloud');c.xp('heart',8)
   c.log('“Which way were you facing?”\n\nYou raise your arm to show her how you held the shield.\n\n“In words,” she says. “I can’t take your arm home to my sister.”\n\nYou tell her where the fire was and which way you were facing and who there was room for under the shield. You get to the end. She says, “Again.”\n\nWhen she has it, every word of it by heart, she goes.')
 })
 add('cut','Catch him alone in a walled yard',{group,hours:0,hint:'Risk death. If you fall here, he escapes for good and leaves a lasting wound (−2 Might). You may flee. Spending time lets him get away.'},()=>{
   f.stuck=c.at; f.blood=12; f.beat=0; f.pressure=0; f.stance='low'
   c.move('mudYard')
   c.log('You come out of the shade and close the door with your shoulder.\n\n“Ah,” he says.\n\nThe blade in his hand is about the length of a man’s forearm. He has had a lot of practice with it.')
 })
}
function duel(c,add){
 const f=c.f,group='Close work'
 const angry=f.beat>3
 const block=f.stance==='low'?'high':'low'
 const strike=(at)=>{
   const n=at===block?Math.max(2,4+Math.floor(c.rank('blade')/3)+(f.dog&&at==='low'?3:0)-f.pressure):0
   const blow=Math.max(1,(n?4:9)+f.pressure+(angry?3:0)-c.trait('speed'))
   add(at,'Cut '+at,{group,hours:0,hint:(n?'Deal '+n+'. ':'He has it covered. ')+'Risk '+blow+' damage if he lives.'},()=>{
     f.blood-=n
     if(f.blood<=0){
       c.log(c.pick(death));c.xp('blade',9);c.mark('cut','Asch, answered')
       c.give('mudBelt');f.end='dead';c.move(f.stuck);f.stuck=''
       return
     }
     c.hurt(blow)
     f.pressure=Math.min(4,f.pressure+1)
     f.stance=c.pick(['low','high'])
     f.beat++
     c.log(n?'You feel the resistance. He leans into you and slides his own blade in under the arm.':'You hit the flat of his blade. He draws it straight back past your face.')
   })
 }
 strike('low');strike('high')
 add('feint','Give ground and draw him out',{group,hours:0,hint:'Remove all pressure. He raises his guard. Risk 2 damage.'},()=>{
   f.pressure=0; f.stance='high'; f.beat++
   c.hurt(2);c.log('He lurches after you, chin up, right knee turned out. It is two inches from the point of your knife.')
 })
 if(c.job==='edge'&&c.has('knife'))add('throw','Throw the belt knife',{group,hours:0,cost:{knife:1},hint:'Pin his arm. Reduce him to 1 health. No counter.'},()=>{
   f.blood=1;f.stance='high';f.pressure=0
   c.log('They taught you to hold it by the blade for this. He is pinned like a beetle to the gate.')
 })
 add('flee','Roll under the gate',{group,hours:0,hint:'Escape, even now.'},()=>{
   c.move(f.stuck);f.stuck='';f.start=c.hour;c.log('You have grit up one side of your face. You are alive. He goes to ground on the green.')
 })
}
// The boat sails on the fourth enlistment, never on the world clock.
// Leaving the company at the quay ends recruiting without reopening the duel.
function company(c,add){
 const f=c.f,group='The Long Freeze'
 if(f.end!=='company')return
 const n=f.draft.length, pending=n>0&&!f.passenger
 if(pending&&c.at==='quay'){
   if(!f.tarn)add('tarn','Meet your first recruit under the gangplank',{group,hours:0},()=>{
     f.tarn=true
     c.log('The man you took at '+c.place(f.draft[0]).name+' is on his knees beside a pile of boots. Tarn Balve. By the time you remember his name he’s got the two of yours off.\n\n“Never fitted soldiers before,” he says. “Forty-eight pairs. Half of them with bunions. See what you can do about getting me off this boat, will you? They won’t argue with that cord.”\n\nOn the bench beside him is the paper you signed. It hasn’t gone aboard yet. The quartermaster will take your fee back for one name. For the whole sheet he wants your warrant.')
   })
   else{
     add('fee','Buy Tarn out',{group,cost:{coin:18},hint:'Return one fee. Tarn goes home. You keep the warrant and can still recruit.'},()=>{
       f.passenger='free';c.mark('free','Bought Tarn Balve out of the company')
       c.log('He counts the money before handing it over. “You got all that for just me?” The quartermaster bites the last penny. Tarn walks off the quay in his socks. Look for him at '+c.place(f.draft[0]).name+'.')
     })
     add('paper','Trade the lanyard for the whole roll',{group,cost:{mudCord:1},hint:'Free all '+n+' and quit for good. Keep the money. No more recruits.'},()=>{
       f.end='quit';f.passenger='free';c.mark('roll','Broke the company’s muster')
       c.log('The quartermaster slips the cord over his own head and has you tie the knot for him. You take the list down the line. '+(n===1?'One man to find.':n+' men to find. The last one refuses to believe you until you rip his name off the sheet.')+'\n\nTarn takes the bootmaker’s last with him. You will find him again at '+c.place(f.draft[0]).name+'.')
     })
   }
 }
 if(sites[c.at]&&!f.draft.includes(c.at)&&!warned(f).includes(c.at)){
   const share=f.passenger==='sailed',price=share?12:18
   add('draft','Take a man for the major',{group,hours:3,hint:'Get '+price+' coin. Each district can be pressed once.'+(n===3&&pending?' The boat will sail with Tarn on board. Future fees fall to 12.':share?' Six go to Tarn.':'')},()=>{
     f.draft.push(c.at);c.give('coin',price)
     if(!n)c.log('You buy him two rounds, and then you put the coin in his hand. It’s only when he sees the men behind him that he realizes what he’s taken.\n\nTarn Balve will be fitting boots at Orr Ferry until you sign a fourth man. He wants a word.')
     else if(n===3&&pending){
       f.passenger='sailed';c.mark('boat','Sent the first four downriver')
       c.log('The boat goes down on the evening tide. On the next pay chit there are two names. Tarn gets six pennies out of every fee for fitting the boots. He’s written you a receipt on the back of a pattern for a left sole.')
     }else c.log(share?'You measure his feet for Tarn. He tells you his own father used to do that with a bit of string.':'You get his boots, his name and most of his teeth. He’ll be on the road before dawn.')
   })
 }
}
function warning(c,f){
 const next=where(c,f,5),towns=warned(f)
 return 'Next muster in '+hour(c,f)+'h · '+c.place(next).name+(towns.includes(next)?' (warned).':c.at===next?'. You can warn them here.':'. Get there first to warn them.')+' '+towns.length+' warned.'+(towns.length>=3?' Call the roll when you meet Kest.':' Warn three to call him out.')
}
function scene(c){
 const f=c.f
 if(f.end==='company'&&f.draft.length&&!f.passenger&&c.at==='quay')return 'Tarn Balve is fitting boots under the gangplank. The boat sails with four recruits. '+f.draft.length+' names on the roll.'
 if(f.end==='company'&&warned(f).includes(c.at))return 'People here know the trick with the penny. You warned them yourself.'
 if(c.at==='mudYard')return 'Kest has '+f.blood+' health. Guard '+f.stance+'. Pressure '+f.pressure+'. '+(f.beat>3?'He is fighting to kill.':'After four exchanges he will strike harder.')+' If you spend time, he escapes and you must track him down again.'
 if(f.hunt&&!f.end&&!f.stuck&&where(c,f)===c.at)return 'Major Kest is here. '+(f.dog?warning(c,f):'He is due to leave in '+hour(c,f)+'h.')
 if(f.dog&&!f.end&&!f.stuck&&where(c,f,5)===c.at)return warning(c,f)
 if(c.past==='siege'&&c.at==='inn'&&!f.saw)return 'The man drinking at the window was supposed to have died at Asch.'
 return study(c)
}
function actions(c,add){
 const f=c.f
 work(c,add);winter(c,add)
 if(f.turn&&f.turn!==c.at&&sites[c.at])add('return','Double back to '+c.place(f.turn).name,{hours:0,group:'Travel'},()=>{
   c.move(f.turn);f.turn='';c.log('You put a spur to the horse. The way back is still open.')
 })
 company(c,add)
 if(f.passenger==='free'&&!f.shoes&&c.at===f.draft[0])add('shoes','Let Tarn mend your boots',{group:'The Long Freeze',hours:2,hint:'Earn one intervention against a fatal blow.'},()=>{
   f.shoes=true;f.guard++
   c.log('“Try the other one.” You have been standing on one leg in his doorway for the better part of an hour. He taps a tack in with the handle of a kitchen knife. “I’d have gone if they’d asked me.”\n\nA man waiting his turn has heard the whole story. He’ll stand a watch for you.')
 })
}
const start=['path:past','path:pastsiege','path:trainblade','path:takeedge','mud:face','mud:winter','mud:hunt','go:green']
export default {
 id:'mud',title:'The Long Freeze',needs:['path'],
 guide:{at:'inn',text:'Choose “One winter under arms” as your past in Training. Look at the man by the window. Blade callings also offer work.'},
 init:()=>({saw:false,memory:false,hunt:false,start:0,speak:0,dog:0,stuck:'',end:'',work:{},guard:0,count:[0,0,0],turn:'',fees:0,draft:[]}),
 places:{mudYard:{name:'The yard at the back',links:[],desc:'A high wall, a gate with a gap under it. Two men, their feet planted well apart.'}},
 items:{
   mudBoss:{name:'Lacquered shield boss',desc:'The green of the old regiment.',slot:'offhand',traits:{guard:2,heart:1},tags:'metal shield'},
   mudSpur:{name:'Silver spur',desc:'Several pairs of boots have worn away on this spur.',slot:'feet',traits:{speed:4,stealth:1},tags:'metal silver'},
   mudGrip:{name:'Notched hilt',desc:'Each notch a paid engagement.',slot:'offhand',traits:{blade:2,might:2},tags:'wood tool'},
   mudCord:{name:'Regimental lanyard',desc:'The men who recognize the twist get out of the way.',slot:'charm',traits:{might:4,blade:1},tags:'cord'},
   mudBelt:{name:'Kest’s belt',desc:'Black hoghide lined with gilt wire.',slot:'body',traits:{speed:1,blade:2,guard:1},tags:'leather armor'}
 },scene,actions,
 after(c,a,previous){
   react(c,a,previous)
   const f=c.f
   if(previous.at!=='mudYard'||!f.stuck||!c.hp||(!a.hours&&c.at==='mudYard'))return
   // The yard has no public road. Leaving by someone else's means also
   // releases the quarry without pulling the player back from a new place.
   if(c.at==='mudYard')c.move(f.stuck)
   f.stuck='';f.start=previous.hour
   c.log('For an instant you have to take your eyes off him. His coat is in your hand and the gate is swinging open. Pick up his trail at '+person(c,f)+'.')
 },
 bonuses(c){if(c.f.end==='wound')return {might:-2}},
 defeat(c,at){if(at==='mudYard'){c.f.end='wound';c.f.stuck='';c.log('You remember him probing between your tendons with the point. You never see him again. Your left hand will never close properly.')}} ,
 journal(c){
   const f=c.f
   if(f.passenger==='free'&&!f.shoes)return 'Tarn is back at '+c.place(f.draft[0]).name+'. Take him your boots.'
   if(f.end==='company')return f.draft.length&&!f.passenger?'Meet Tarn at Orr Ferry before signing a fourth recruit. '+f.draft.length+'/4 on the roll.':'Kest pays '+(f.passenger==='sailed'?12:18)+' coin for recruits, one per district.'+(warned(f).length?' Warned districts refuse.':'')
   if(f.end||!f.saw)return
   if(f.hunt)return f.stuck?'Two men in a yard.':'Major Kest is at '+person(c,f)+(f.dog?'. '+warning(c,f):' for '+hour(c,f)+'h.')+' He walks the green, market, ferry, Lorn, court, keep, pass and market, then repeats.'
   return 'Decide what to do about Kest at the Fox or on the green.'
 },
 tests:[
   {name:'Follow across the five-hour turn',steps:[start,'wait','mud:tail'],check:c=>c.f.dog&&c.at==='market'&&c.at===where(c,c.f)},
   {name:'Word spreads through old contacts',steps:[start,'wait','mud:tail','go:quay','mud:edge','mud:warn'],check:c=>c.f.warned[0]==='quay'&&hour(c,c.f)===2},
   {name:'An empty company',steps:[start,'wait','mud:tail',['quay','free','court'].map(k=>['go:'+k,'mud:warn','wait','wait','wait']),'mud:empty'],check:c=>c.done('mud:empty')&&c.f.guard===3&&c.at==='court'},
   {name:'They remember your warning',steps:[start,'wait','mud:tail','go:quay','mud:warn','go:market','mud:speak','mud:believe','mud:draft','go:quay'],check:c=>c.f.warned[0]==='quay'&&c.f.draft[0]==='market'},
   {name:'The boots left on the quay',steps:[start,'mud:speak','mud:believe','mud:draft','go:market','mud:draft','go:quay','mud:tarn','wear:mudCord','mud:paper','go:market','go:green','mud:shoes'],check:c=>c.f.end==='quit'&&!c.has('mudCord')&&c.f.guard===1&&c.f.draft.length===2},
   {name:'A single name',steps:[start,'mud:speak','mud:believe','mud:draft','go:market','go:quay','mud:tarn','mud:fee','mud:draft'],check:c=>c.f.passenger==='free'&&c.f.end==='company'&&c.f.draft.length===2},
   {name:'The fourth name',steps:[start,'mud:speak','mud:believe','mud:draft','go:market','mud:draft','go:quay','mud:draft','mud:tarn','go:coast','mud:draft','go:quay','go:market','go:green','go:inn','mud:draft'],check:c=>c.done('mud:boat')&&c.count('coin')===96},
   {name:'A change of heart',steps:[start,'mud:cut','mud:flee','mud:enough'],check:c=>c.done('mud:gone')&&!c.f.stuck},
   {name:'No sleeping through a duel',steps:[start,'mud:cut','mud:low','rest'],check:c=>c.at==='green'&&!c.f.stuck&&!c.f.end&&where(c,c.f)==='market'},
   {name:'Track him down after losing the yard',steps:[start,'mud:cut','mud:high','rest','go:market','mud:cut'],check:c=>c.at==='mudYard'&&c.f.blood===12&&c.f.beat===0&&c.f.stuck==='market'},
   {name:'revenge',steps:[start,'mud:cut','mud:throw','mud:low'],check:c=>c.f.end==='dead'&&c.has('mudBelt')&&!c.has('knife')},
   {name:'join up',steps:[start,'mud:speak','mud:believe','mud:edge','mud:draft'],check:c=>c.f.draft.length===1&&c.has('mudCord')},
   {name:'another winter',steps:['path:past','path:pastsiege','path:trainblade','path:takeward','mud:face','mud:winter','mud:hunt','go:green','mud:tail','mud:confess','mud:ward'],check:c=>c.f.end==='truth'&&c.f.guard===1},
   {name:'scar',steps:[start,'mud:cut',...Array.from({length:3},()=>c=>'mud:'+c.f.stance)],check:c=>c.f.end==='wound'&&c.at==='inn'},
 ]}

