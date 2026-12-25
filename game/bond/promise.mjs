// The word entered by the player is private. The companion sets the concrete
// terms. Only a new work bargain creates a debt, never a confidence or old save.
import {friend,cast,affection} from './company.mjs'
const terms={
 hester:['inn','Keep the tea table clear',1,'You have read as far as the price of an ox in the previous reign when she puts out a hand and pushes your cup towards you. There is a skin on the tea. She has had time to finish hers while it was hot.'],
 nico:['market','Let Nico do the bargaining',2,'It takes a while to get the dealer to address himself to the man buying the saw. Twice you have to walk away entirely. Coming back the second time you find the pair of them sitting side by side on a bale, taking turns to set the teeth.'],
 lua:['quay','Interpret for Lua',2,'Lua has a story to tell the boatman. There are great gaps while you hunt for the words. The two of them lean across you, grinning at the exact same moments, and wait.'],
 sen:['woods','Carry the doctor’s case',3,'For once the doctor has both hands free. By the time you reach the bend in the track she has gone up a tree. “My first patient,” she says, pointing to the rag grown halfway into the wood.'],
 sella:['green','Take the small part',2,'Your one line is “Coming, Mother.” You get it wrong four times. On the fifth you find out why Sella wanted an audience before she tried the end. A man with a loaf under his arm is weeping openly.'],
 moth:['market','Take a turn at the soup stall',2,'Moth sits at the end of the counter while you work. He has three bowls in a row. He takes his time about the last, drawing your hands with a crust dipped in the dregs.'],
 joa:['quay','Stand watch over the money',3,'A long string round your wrist goes in among the money and out again, over the edge of the quay. The tide turns. From below comes the sound of a very happy person teaching a dog to swim.'],
 linn:['pass','Take the rear guard',3,'You count them twice and there’s still one missing. Linn, in her shirtsleeves, is up on the bank lying flat on her back. She raises one finger to be counted.'],
 lace:['green','Get breakfast for Lace',1,'You spend a long time turning the pan until the butter runs right through to the edge. In the morning Lace gets the bit of fried bread with the hole in it and puts it up to her eye to see who made it.'],
 viol:['market','Keep the books for a morning',3,'At every other line there is a little loop of the pen meaning that person must have longer to pay. There is one page made up entirely of little loops. You copy it out in full.'],
 tuesday:['inn','Sit for a pair of portraits',2,'You swap stools halfway through. When the drawings are held up to the light you see that Tuesday has remembered the scar under your chin. In their own picture they have put a couple of hairs there instead.']
}
export const atOdds=p=>p.broke||p.returnDue==='late'
export function termsAt(c){
 const [at,label,hours]=terms[c.f.active]
 return label+' · '+c.place(at).name+' · '+hours+'h'
}
export function owed(c){
 const p=friend(c.f)
 if(p.returnDue==='owed'||p.returnDue==='late')return termsAt(c)+'. Under Talk on the road.'+(p.returnDue==='owed'?' Before the next job.':' Work, lessons and advanced talents suspended.')
 return ''
}
export function breakWord(c){
 const p=friend(c.f)
 if(p.returnDue!=='owed')return
 p.returnDue='late'
 affection(p,-2)
 c.log('“'+p.promised+'.” '+cast[c.f.active].name+' gives you back your own words. “That’s the last job I’m doing till you’ve had your turn.” '+owed(c))
}
export function giveTime(c,add){
 const p=friend(c.f),late=p.returnDue==='late'
 if(!late&&p.returnDue!=='owed')return
 const [at,label,hours,text]=terms[c.f.active]
 add('returnTime',label,{hours,group:'The things you owe',hint:(late?'Make good on the overdue promise.':'Keep your word. Gain 2 trust.')+' “'+p.promised+'”',disabled:c.at===at?'':'At '+c.place(at).name+'.'},()=>{
   p.returnDue=late?'mended':'kept'
   if(!late)affection(p,2)
   c.log(text+(late?'\n\nIn the book beside your promise, a date. A line through the date and today’s date underneath.':''))
 })
}
