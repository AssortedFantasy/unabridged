// A missed meeting stays missed. One further promise can restore the
// settlement withheld in resolution(). The original escort has gone home.
import {nameOf} from './people.mjs'

const work={
 c:{
   task:'Stock the cold house',item:'affairsSpoon',
   ask:'“He’s asked me to go up for a look at the place. It’s the kitchen I dread. Can you get there ahead of us?”',
   tool:'You know just where the old spoon will reach in a pot deep enough to put up soup for a winter.',
   kept:'The only place in the house where the onions won’t freeze is under the bed. On their knees on the floor the two men consider the nets of little gold heads. Jake says, “You’ll have to come over and help us eat all this.”',
   missed:'There’s a net of onions hanging on your door. “Better take them in,” says Caz. “I’m staying here this winter.”'
 },
 l:{
   task:'Sit while Liv cuts a new head',item:'affairsThumb',
   ask:'“I want one go at the head myself. Hold a pose till the light goes and I’ll tell you whose work it is.”',
   tool:'The little marble thumb fits the hollow in her palm. You can see the point of the chisel come quite still.',
   kept:'You stand in the grass with a beetle going round inside your shirt. When Liv lets you go, there’s a second head on the bench. It has a very decided expression about the mouth. “That one,” says her pupil, “I won’t have anybody saying I did.”',
   missed:'The pupil has put the second block of stone back on the cart. On one side is a very fine tracing of your head in charcoal. It rubs off on your sleeve.'
 },
 p:{
   task:'Set the first page beside Pip',item:'affairsRing',
   ask:'“I won’t ever send anything in for you again. If we try another one I want us to set every word ourselves. Are you coming?”',
   tool:'With Milk’s ring on your finger it’s easy to keep the little sorts in line.',
   kept:'Pip has put a rule down the middle of the page. You set your side each, in silence. At the foot there’s a space one letter wide where the two of you can see straight through to each other.',
   missed:'The printer has sent the type back loose in a little box. Pip has taken out the pieces that spell your name.'
 }
}
const hours=(c,k)=>c.has(work[k].item)?3:6
const remaining=(c,k,a)=>a.until-c.hour-hours(c,k)
export function secondTime(c,k,a,where){
 const n=remaining(c,k,a)
 return work[k].task+' at '+where+' · '+(n<0?'Too late with the tools in hand. See '+nameOf(k)+' at Cuplight.':'Begin within '+n+'h to finish on time ('+hours(c,k)+'h work).')
}
export function secondOffer(c,k,a,d,add,busy,title){
 add('again',work[k].task+' · make another promise',{group:d.event,hours:0,
   disabled:busy?nameOf(k)+' is still at another appointment.':'',
   hint:'Finish at '+d.where+' within 12h. Takes 6h, or 3 with '+c.item(work[k].item).name+'. One chance to reopen “'+title+'”.'},()=>{
   a.stage='again';a.until=c.hour+12
   c.log(work[k].ask+'\n\n'+secondTime(c,k,a,d.where))
 })
}
function miss(c,k,a){
 a.second='lost';a.stage='decide'
 c.log('You read back what you said the first time. “'+a.explain+'”\n\n'+work[k].missed)
}
export function secondDate(c,k,a,d,add){
 add('withdraw',remaining(c,k,a)<0?'Hear how it went':'Tell '+nameOf(k)+' you can’t do it',{group:d.event,hint:'Give up the second chance and settle things here.'},()=>{
   if(remaining(c,k,a)<0)return miss(c,k,a)
   a.second='declined';a.stage='decide'
   c.log('“You said, ‘'+a.explain+'’ Well, you’ve told me this time.” A small space opens up on the bench beside you.')
 })
}
export function secondTask(c,k,a,d,add){
 const late=remaining(c,k,a)<0,t=hours(c,k)
 add('keep',late?'Read the message left by '+nameOf(k):work[k].task,{group:d.event,hours:late?0:t,
   hint:late?'Too late to finish. Return to Cuplight afterwards.':secondTime(c,k,a,d.where)},()=>{
   if(late)return miss(c,k,a)
   a.second='kept';a.stage='decide'
   c.mark('again'+k,'Kept a second promise to '+nameOf(k))
   c.log('You remember what you said last time. “'+a.explain+'”\n\n'+(t===3?work[k].tool+' ':'')+work[k].kept+'\n\nBack to Cuplight to settle things.')
 })
}
