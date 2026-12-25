// The Long Freeze. A former conscript can choose whether to pursue Kest.
// Crossing the line under arms is a permanent risk. No timers before opting in.
import {sites,study,work,react} from './mud/ground.mjs'
const trail=['green','market','quay','free','court','ruin','pass','market']
const person=(c,f)=>c.place(trail[Math.floor((c.hour-f.start)/5)%trail.length]).name
const where=(c,f)=>trail[Math.floor((c.hour-f.start)/5)%trail.length]
const hour=(c,f)=>5-(c.hour-f.start)%5
const watches=['the door','the ridge','the dry ditch','the old mill','the frozen ford']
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
 if(c.at!==where(c,f))return
 if(!f.speak)add('speak','Ask him how he sleeps',{group,hours:0},()=>{
   f.speak=1
   c.log('“On my right. My hip goes if I sleep on the other side.”\n\nHe means it. He doesn’t know you. Then you tell him when it was, and he tries to put his hand on your arm.\n\n“Christ. We were magnificent.”')
 })
 if(!f.dog)add('tail','Keep him in sight',{group,hours:3,hint:'Watch for a weakness. The major keeps moving.'},()=>{
   f.dog=1;c.xp('guile',2)
   c.log('He walks as if there’s something hanging off his belt. By the time he gets to the very slight incline at the far end you know it’s the right leg. He turns that foot outwards to get up a stair.')
 })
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
   c.log('She is waiting where she said she would be. She will not come inside. So you stand in the mud and the rain and say what you did. You get to the end. She says, “Again.”\n\nWhen she has it, every word of it by heart, she goes.')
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
function scene(c){
 const f=c.f
 if(c.at==='mudYard')return 'Kest has '+f.blood+' health. Guard '+f.stance+'. Pressure '+f.pressure+'. '+(f.beat>3?'He is fighting to kill.':'After four exchanges he will strike harder.')+' If you spend time, he escapes and you must track him down again.'
 if(f.hunt&&!f.end&&!f.stuck&&where(c,f)===c.at)return 'Major Kest is here. He is due to leave in '+hour(c,f)+'h.'
 if(c.past==='siege'&&c.at==='inn'&&!f.saw)return 'The man drinking at the window was supposed to have died at Asch.'
 return study(c)
}
function actions(c,add){
 const f=c.f
 work(c,add);winter(c,add)
 if(f.turn&&f.turn!==c.at&&sites[c.at])add('return','Double back to '+c.place(f.turn).name,{hours:0,group:'Travel'},()=>{
   c.move(f.turn);f.turn='';c.log('You put a spur to the horse. The way back is still open.')
 })
 if(f.end==='company'&&sites[c.at]&&!f.draft.includes(c.at))add('draft','Take a man for the major',{group:'The Long Freeze',hours:3,hint:'Get 18 coin for a recruit. Each district can be pressed once.'},()=>{
   f.draft.push(c.at);c.give('coin',18)
   c.log(f.draft.length===1?'You buy him two rounds, and then you put the coin in his hand. It’s only when he sees the men behind him that he realizes what he’s taken.':'You get his boots, his name and most of his teeth. He’ll be on the road before dawn.')
 })
}
const start=['path:past','path:pastsiege','path:trainblade','path:takeedge','mud:face','mud:winter','mud:hunt','go:green']
export default {
 id:'mud',title:'The Long Freeze',needs:['path'],
 guide:{at:'inn',text:'One winter under arms. Meet an officer you thought was dead. Blade callings also read the ground for work.'},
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
   if(f.end==='company')return 'Kest pays for recruits, one per district.'
   if(f.end||!f.saw)return
   if(f.hunt)return f.stuck?'Two men in a yard.':'Major Kest is at '+person(c,f)+' for '+hour(c,f)+'h. He walks the green, market, ferry, Lorn, court, keep, pass and market, then repeats.'
   return 'Decide what to do about Kest at the Fox or on the green.'
 },
 tests:[
   {name:'No sleeping through a duel',steps:[start,'mud:cut','mud:low','rest'],check:c=>c.at==='green'&&!c.f.stuck&&!c.f.end&&where(c,c.f)==='market'},
   {name:'Track him down after losing the yard',steps:[start,'mud:cut','mud:high','rest','go:market','mud:cut'],check:c=>c.at==='mudYard'&&c.f.blood===12&&c.f.beat===0&&c.f.stuck==='market'},
   {name:'revenge',steps:[start,'mud:cut','mud:throw','mud:low'],check:c=>c.f.end==='dead'&&c.has('mudBelt')&&!c.has('knife')},
   {name:'join up',steps:[start,'mud:speak','mud:believe','mud:edge','mud:draft'],check:c=>c.f.draft.length===1&&c.has('mudCord')},
   {name:'another winter',steps:['path:past','path:pastsiege','path:trainblade','path:takeward','mud:face','mud:winter','mud:hunt','go:green','mud:tail','mud:confess','mud:ward'],check:c=>c.f.end==='truth'&&c.f.guard===1},
   {name:'scar',steps:[start,'mud:cut',...Array.from({length:3},()=>c=>'mud:'+c.f.stance)],check:c=>c.f.end==='wound'&&c.at==='inn'},
 ]}

