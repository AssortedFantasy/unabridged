// A visit to Evelin after hearing her terms or ending the original account.
// A consultation is a sequence over a fixed score. Undo and reload replay it exactly.
// vow:duet unlocks the second handle on a Cuplight run. vow:cress opens the baths.
import {patients,atEnd} from './patients.mjs'
import {rounds,consultation} from './rounds.mjs'
import {skill} from './country.mjs'

const place='free'
const house='The speaking room'
const sign=n=>(n>0?'+':'')+n
const cured=f=>f.clinic?.cases||{}
const known=f=>Object.keys(cured(f))
const home=f=>cured(f).home?.out
export const admit=f=>f.chapter==='after'||f.chapter==='summer'&&f.testimony
function table(c){
 const f=c.f,keys=['table','river','gate']
 if(c.state.flags.affairs?.dot?.kept?.length)keys.push('cup')
 if(f.chapter==='after'&&known(f).length>=2)keys.push('home')
 return keys
}
const opening=f=>f.testimony==='ash'?'I had agreed not to mention her name in a certain room. It seemed a rather poor excuse for avoiding her in all the others.':f.testimony==='truth'?'She had the old wedding paper folded in the pocket of her apron. The ink had been rubbed away just where the two of us had held it up to the light.':'“Evelin,” she said, and when I did not move, “the first Mrs Luc.” She put her hand out and waited, as if she had given me a thing to examine and would like to have it back.'
const extras={
 sing:['Sing a note for both of them','Restore the pulse to 4.','I gave them the note I used to give to the more timid sort of bride.'],
 hand:['Take their pulses in both hands','Restore the pulse to 4.','I made a little prison of my fingers for each wrist and held the two things prisoner until they were still.'],
 house:['Open the shutters','Restore both breaths.','I let the light in and stood looking over the rooftops as if I had never seen anything so interesting.'],
 oath:['Name an interval for consultation','Restore both breaths.','I wrote in my book, “At their own request.” It made them both laugh so much they had to stop.']
}
const guestNames={c:'Caz',l:'Liv',p:'Pip'}
const guestEffects={c:'Restore both breaths.',l:'Move the pulse to 2.',p:'Move the pulse to 6.'}
const guests=c=>Object.keys(guestNames).filter(k=>c.state.flags.affairs?.people?.[k]?.awake)
const finished=(v,p)=>p.lines.every((row,i)=>v.at[i]>=row.length)
export function recite(p,s){
 const v={at:[0,0],air:[2,2],pulse:p.start,joins:0,tie:false}
 for(const ch of s){
   if(ch==='r'||ch==='s'||ch==='h')v.pulse=4
   if(ch==='r'||ch==='o'||ch==='k'||ch==='c')v.air=[2,2]
   if(ch==='l')v.pulse=2
   if(ch==='p')v.pulse=6
   if(ch==='b'){
     if(p.tie.every((n,i)=>v.at[i]===n))v.tie=true
     v.at[0]++;v.at[1]++;v.air[0]--;v.air[1]--;v.joins++
   }
   if(ch==='0'||ch==='1'){
     const n=Number(ch)
     v.pulse+=p.lines[n][v.at[n]++][1];v.air[n]--;v.air[1-n]=Math.min(2,v.air[1-n]+1)
   }
 }
 return v
}
function next(v,p,i){
 const row=p.lines[i]
 const start=v.at[i]
 const rest=row.slice(start).map(([words,n],j)=>(p.tie[i]===start+j?'◆ ':'')+words+' ('+sign(n)+')')
 return p.names[i]+' · '+v.air[i]+'/2 breath · '+(rest.join(' / ')||'finished')
}
function reading(p,g){
 const v=recite(p,g.notes)
 if(finished(v,p))return 'Both have finished. '+(v.tie?'The diamond phrases sounded together. You can ask about the private agreement.':'The private agreement goes unheard. Try again if you wish.')+' Pulse '+v.pulse+'.'
 return 'Pulse '+v.pulse+'/7 · '+(2-v.joins)+' unisons left · '+(g.notes.includes('r')?'rest taken':'one rest left')+(v.tie?' · private agreement heard':'')+'.\n\n'+next(v,p,0)+'\n'+next(v,p,1)+'\n\nKeep the pulse from 1 to 7 as you finish both accounts. Speaking costs one breath. Listening restores one. In unison both spend breath and the pulse stands still. Try sounding the two ◆ phrases together.'
}
function book(c,add){
 const f=c.f,g=f.clinic,p=patients[g.pair],v=recite(p,g.notes)
 const write=(id,title,hint,ch,msg,disabled='')=>add(id,title,{group:house,hours:0,hint,disabled},()=>{
   g.notes+=ch
   c.log(msg)
 })
 if(finished(v,p)){
   add('duetFinish','Lift the gold off the instrument',{group:house,hint:'Commit this account and begin their follow-up.'},()=>{
     const k=g.pair
     g.cases[k]={tie:v.tie,last:g.notes.replace(/[^01b]/g,'').at(-1),pulse:v.pulse,out:'',part:0}
     g.pair='';g.notes=''
     c.give(v.tie?'vowSeal':'vowLace')
     c.mark('duet','Separated two voices in Evelin’s speaking room')
     c.mark('duet'+k,'Heard '+p.names.join(' and ')+' separately')
     c.log(p.result+(v.tie?'\n\n'+p.knot:'')+'\n\n'+p.promise)
     c.xp('heart',2);c.xp('lore',v.tie?2:1)
   })
 }else{
   const here=p.lines.map((a,j)=>a[v.at[j]])
   here.forEach((line,i)=>{
     if(!line)return
     const z=v.pulse+line[1]
     write('mouth'+i,p.names[i]+' · '+line[0],'Pulse → '+z+'. Other voice takes a breath.',String(i),p.names[i]+' · “'+line[0]+'”',
       !v.air[i]?'Out of breath.':z<1||z>7?'Pulse outside 1–7.':'')
   })
   if(here.every(Boolean)&&v.joins<2)write('both','Speak both phrases in unison','Pulse stays at '+v.pulse+'. Both spend one breath.','b',
     '“'+here[0][0]+'” · “'+here[1][0]+'”'+(p.tie.every((n,i)=>v.at[i]===n)?' They looked up, in the same instant, towards the end of the room where I was.':''),v.air.includes(0)?'Both need breath.':'')
   if(!g.notes.includes('r'))write('breath','Lift the bow and take a rest','Full breath for both. Pulse returns to 4. Once.','r','The room was suddenly full of all the little noises of the street below.')
   const job=skill(c)
   if(!/[shko]/.test(g.notes))write('calling',extras[job][0],extras[job][1]+' Once.',{sing:'s',hand:'h',house:'k',oath:'o'}[job],extras[job][2])
   if(!/[clp]/.test(g.notes))for(const k of guests(c))write('guest'+k,'Call on '+guestNames[k],guestEffects[k]+' One visitor per sitting.',k,{
     c:'He brought a little tray of something pale and very hot that we took in silence before the open window.',
     l:'She laid a great weight on the offending string. “That’s as low as it’s going to get.”',
     p:'Pip knew a thing or two about excitement. They leant over the box and whispered the name of the favourite.'
   }[k])
 }
 if(g.notes){
   add('retract','Undo the last beat',{hours:0,group:'Rehearsal'},()=>{g.notes=g.notes.slice(0,-1);c.log('I moved the little stop back a single notch.')})
   add('tune','Tune the box again',{hours:0,group:'Rehearsal',hint:'Start the same account from the first words.'},()=>{g.notes='';c.log('I took the strings up a little and asked them to begin again.')})
 }
 add('dismiss','Send them home until another day',{hours:0,group:'Rehearsal',hint:'Cancel this performance. You can start again.'},()=>{g.pair='';g.notes='';c.log('I was one of the first out of the room.')})
}
export function lesson(c){
 const g=c.f.clinic
 if(!g)return
 if(g.pair)return reading(patients[g.pair],g)
 const list=known(c.f).map(k=>patients[k].title+' · '+(g.cases[k].out||'follow up at '+patients[k].site))
 return ['Two strings share one little gold eye. When I speak into either mouthpiece the other answers in the voice of somebody much beloved and very badly needed.',...list,!home(c.f)&&!g.cases.home?'After ending my own account and hearing two others I can ask Evelin to sit with me.':''].filter(Boolean).join('\n')
}
export function nextLesson(c){
 const f=c.f,g=f.clinic
 if(!g)return admit(f)?'Evelin takes callers at her speaking room in Lorn.':''
 const todo=known(f).filter(k=>!g.cases[k].out)
 if(!admit(f))return ''
 return [(g.pair?'Resume '+patients[g.pair].title+' in Lorn.':''),
 todo.length?'Call at '+todo.map(k=>patients[k].site).join(', ')+'.':'',
 !home(f)&&!g.pair?'Return to Evelin in Lorn.':''].filter(Boolean).join(' ')
}
export function school(c,add){
 const f=c.f,g=f.clinic
 if(!admit(f))return false
 if(f.menu==='case'){
   consultation(c,add)
   add('hall','Back to my own account',{group:house,hours:0},()=>{f.menu='open';c.log('I shut the door quietly after me.')})
   return true
 }
 if(f.menu==='school'){
   if(g.pair)book(c,add)
   else{
     for(const k of table(c)){
       if(g.cases[k])continue
       const p=patients[k]
       add('listen'+k,p.title,{group:house,hours:0,hint:p.names.join(' and ')+'. Interleave two accounts.'},()=>{
         g.pair=k;g.notes=''
         c.log((k==='home'?atEnd[f.outcome]+'\n\n':'')+p.intro)
       })
     }
   }
   add('out','Leave the speaking room',{group:house,hours:0,hint:'Keep your place.'},()=>{
     f.menu='open';c.log('I went downstairs very quietly. One could hear each word through the floor.')
   })
   return true
 }
 if(c.at===place)add('school',g?'Return to the speaking room':'A difficult invitation from Evelin',{group:house,hours:0,hint:'Attend to two voices caught in a pearl. Pause and resume at any time.'},()=>{
   f.menu='school'
   if(!g){
     f.clinic={pair:'',notes:'',cases:{},visit:''}
     c.log(opening(f)+'\n\n“Every gold eye is a mouth,” she said. “I’ve got a little box with two strings in it. You can hear the words going in, each in the proper voice. If you would assist me I should like to try getting them out again.”')
   }else c.log('Two glasses of water. A small bowl of salt. A number of handkerchiefs. I knew where to find all the things we should need.')
 })
 if(g)rounds(c,add)
 return false
}
