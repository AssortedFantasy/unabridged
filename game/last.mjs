// A continuation to The Brass Key, always reachable through the Keep.
// last:road0 .. road5 are crossings. last:last is any edition, last:wide
// the restored book, last:all every neighbour. f.saved and f.pairs are
// commitments; the King can cut only his own printed copies of the world.
import {roads,people} from './last/roads.mjs'
import {open,walk,passage} from './last/walk.mjs'
import {precedents,voices,voiceMenu} from './last/voices.mjs'
import {streets,streetMenu,chooseGuest,local} from './last/street.mjs'
import {regalia,audience,audienceScene,enter} from './last/king.mjs'
import {tests} from './last/tests.mjs'
import {drillScene} from './last/drums.mjs'
const hall='lastHall',group='The last road'
const count=obj=>Object.keys(obj).length
function record(f){
 return count(f.roads)+'/6 crossings · '+count(f.saved)+'/24 neighbours · '+count(f.proofs)+'/6 words.'
}
function chapter(c,add){
 const f=c.f
 for(const [i,r] of roads.entries()){
   if(i&&!f.roads[i-1])break
   const waiting=r.stops.filter(s=>s.who&&!f.saved[s.who]).map(s=>people[s.who][0])
   add('road'+i,r.title+(f.roads[i]?' · crossed':''),{hours:0,group,hint:(waiting.length?'Waiting · '+waiting.join(', ')+'. ':'')+(f.proofs[i]?'Word restored.':'Land on the binding for the missing word.')},()=>open(c,i))
 }
 add('back','Close the book',{group,hours:0},()=>{f.menu=''})
}
function actions(c,add){
 const f=c.f
 if(c.at==='inn'&&(f.open||c.done('key:house')||c.done('key:wake')||c.done('key:ride'))){
   const hint=f.walk?'Resume '+roads[f.walk.index].title+'. Your passengers kept their seats.':
     f.audience?'Return to the Short King’s question.':f.ribbon?'The King is keeping your place with a ribbon.':
     f.verdict?'Return to the arch to visit your neighbours or print another edition.':'The road the captains left behind.'
   add('door','Turn the brass key under the settle',{hours:0,group,hint},()=>{
     c.move(hall);c.log('There is a keyhole on the underside of the bench. When the lock turns the whole inn gets to its feet.')
   })
 }
 if(c.at!==hall){
   if(count(f.saved))local(c,add)
   return
 }
 add('home','Come out under the settle',{group:'Travel',hours:1,hint:'Return to the Fox and Firkin. Your page stays open.'},()=>{c.move('inn');c.log('You crawl out blinking into the warmth of the fire.')})
 if(!f.open){
   add('open','Read the notice of eviction',{group,hours:0},()=>{
     f.open=true
     c.log('“The King, being short of paper, has directed that all unnecessary places be taken out of the world. Please have your affairs in order by the time you reach the end of this sentence.”\n\nThe door bangs open. A little red soldier comes in driving an empty public house, with the reins in his teeth. “There’s room on the benches,” he says. “You drive. I’ll get out and walk.”')
   })
   return
 }
 if(f.audience)return audience(c,add)
 if(f.walk)return walk(c,add)
 if(f.menu==='roads')return chapter(c,add)
 if(f.menu==='voices')return voiceMenu(c,add)
 if(f.menu==='street')return streetMenu(c,add)
 if(f.menu==='guest')return chooseGuest(c,add)
 if(f.roads[5])add('king',f.ribbon?'Open the book at the ribbon':f.verdict?'Print another edition':'Pass under the uncut sheet',{group,hours:0,hint:'Visit the Short King. Your roads, neighbours and possessions stay with you.'},()=>enter(c))
 add('roads','Take up the reins',{group,hours:0,hint:'Follow six shrinking roads. Each crossing can be retried.'},()=>{f.menu='roads'})
 const n=count(precedents(c))
 add('book','Bring a page from your own life',{group,hours:0,hint:n+(n===1?' precedent':' precedents')+' from your deeds.'},()=>{f.menu='voices'})
 if(count(f.saved))add('street','Walk down the long street',{group,hours:0,hint:'Visit your neighbours. Ask one to guide the inn on its next crossing.'},()=>{f.menu='street';f.page=0})
 add('rules','Learn the gait of an inn',{group,hours:0},()=>c.log('Step one street or leap two for a meal. Skipped places pass behind you. The King cuts a numbered street after each stride or hold. Its neighbours close the gap. If the floor goes out under you, lose two spokes and the chance to board anyone there.\n\nGive people seats for free before you go on. Read the cost of each move. A broken last spoke ends an attempt. You need a new neighbour or the word from a binding to cross a new road. Guides take no seats. Ink lets you use the story you brought from home.'))
 if(f.verdict)add('reread','Read your last page again',{group,hours:0},()=>c.log(f.endtext))
}
export default {
 id:'last',title:'The Last Road',
 guide:{at:hall,text:'Drive the Fox and Firkin through six vanishing roads. Bring your own deeds to the court of the Short King.'},
 places:{lastHall:{name:'The arch of the Short King',desc:'A little stone arch on a white hill under the shadow of a pair of scissors. Beyond it, a long road with the print still wet.',links:['ruin']}},
 items:{
   lastMarch:{name:'Reed’s campaign drum',desc:'The inside is a little home for a cricket. You will never walk out of step again.',slot:'offhand',tags:'drum music wood',traits:{heart:2,speech:1,speed:1}},
   ...Object.fromEntries(Object.entries(regalia).map(([k,[name,slot,traits,desc]])=>[k,{name,slot,traits,desc,tags:'book paper'}])),
   lastTicket:{name:'Both halves of a ticket',desc:'Issued when two people who have lost one another cross together.',tags:'ticket paper'},
   lastLetter:{name:'An uncut word',desc:'A little block of pear wood with a whole word on the face of it, in reverse.',tags:'wood type'}
 },
 init:()=>({saved:{},pairs:{},proofs:{},roads:{},work:{},visit:{},endings:{},voice:'way'}),
 actions,
 scene(c){
   if(c.at!==hall)return drillScene(c)
   const f=c.f
   if(f.walk)return passage(c)
   if(f.audience)return audienceScene(f.audience)
   if(!f.open)return 'A brass key fits the empty space at the foot of the page.'
   return record(f)+'\n'+voices[f.voice][0]+' · '+voices[f.voice][1]+(f.guide?' Guide · '+people[f.guide][0]+'.':'')
 },
 journal(c){
   const f=c.f
   if(!f.open||f.verdict&&!f.walk&&!f.audience&&!f.ribbon&&!f.drums)return
   const next=f.walk?'Resume '+roads[f.walk.index].title:
     f.audience?'Finish your audience with the Short King':
     f.ribbon?'Open the King’s book at the ribbon':
     f.roads[5]?'Pass under the uncut sheet to meet the Short King':
     streets(f).length?'Take up the reins or visit the long street':'Take up the reins'
   const where=c.at===hall?'.':' at the arch under the inn settle or at Saint Orra’s Keep.'
   const march=f.drums?' Resume the last march at The two drums in the Fox and Firkin.':''
   return record(f)+' '+next+where+march
 },
 after(c,a,old){if(c.f.door&&old.at!==c.at)c.f.door=''},
 tests
}
