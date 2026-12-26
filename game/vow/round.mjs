// The summer secret is out and the narrator has left the household.
// Preserve the beach outcome for Evelin. Only the public version travels.
// paid[i] keeps a troupe indoors. sung[i] is the hour a new verse first reached it.
import {lovers} from './hours.mjs'
import {singer} from './country.mjs'

const road=['green','market','quay','vine']
const places=['the Green','Cloth Market','Orr Ferry','the Red Cantons']
const troupes=[
 'The woman turning the rope was obliged to duck her head each time the children got to the part about me.',
 'Two blind fiddlers with a little dog to collect the money. The dog knew when to make his round from the swing of the last line.',
 'A young person in a very fine cloak. Twenty voices under the boards of the landing came in on the chorus.',
 'The pressers were singing it with one foot in the tub and one out. The effect was of an enormous heart missing every other beat.'
]
const other=f=>lovers[1-f.want]
const group='The price of the key'
const eligible=f=>f.published&&['alone','open'].includes(f.outcome)&&!f.dead
const index=c=>road.indexOf(c.at)
// Evaluate from the performances themselves so a week away costs no extra ticks.
function reached(r,hour){
 const sung=r.sung.slice()
 for(let i=0;i<road.length;i++){
   if(r.sung[i]===null)continue
   for(let d=1;d<road.length;d++){
     const j=(i+d)%road.length,t=r.sung[i]+6*d
     if(r.paid[j]||t>hour)break
     if(sung[j]===null||sung[j]>t)sung[j]=t
   }
 }
 return sung
}
const unresolved=(r,hour)=>reached(r,hour).map((v,i)=>v===null&&!r.paid[i]?places[i]:'').filter(Boolean)
export function priceLead(c){
 const f=c.f,r=f.round
 if(!eligible(f))return ''
 if(!r)return other(f)+' has left a music sheet for me at the Fox.'
 if(r.end)return 'Daily hour with '+other(f)+' · '+places.map((p,i)=>p+' ('+(r.paid[i]?'key':'seal')+')').join(', ')+'.'
 const left=unresolved(r,c.hour)
 if(!left.length)return 'Take the music back to '+other(f)+' at the Fox.'
 const i=index(c),arrival=reached(r,Infinity)
 const label=p=>{
   const t=arrival[places.indexOf(p)]
   return p+(t===null?'':' (correction in '+(t-c.hour)+'h)')
 }
 return 'Still singing the lie at '+left.map(label).join(', ')+'. A correction travels one stop every 6h until a private engagement stops it. The Green → Cloth Market → Orr Ferry → Red Cantons → Green.'+
   (i>=0&&left.includes(places[i])?' '+troupes[i]:'')
}
export function round(c,add){
 const f=c.f,r=f.round,i=index(c)
 if(!eligible(f)||r?.end)return
 if(!r){
   if(c.at==='inn')add('sheet','Read the music left by '+other(f),{group,hours:0,hint:'A request from the person we hurt.'},()=>{
     f.round={paid:road.map(()=>false),sung:road.map(()=>null)}
     c.log((f.want?'Sabine lay full length on the settle where I had expected to find the dog. She had put the broken comb in her hair.':'Luc had come without his stick. I had to wait for him to get his breath. He examined a small hole in the upholstery with the greatest attention.')+
       '\n\n“Will you be so good as to look at the last line?”\n\nAnd sixpence to the one who turned the key.\n\n“People keep offering me the money. I can’t buy a cabbage without somebody making me a present of sixpence.”'+
       (f.peace?' A little laugh, quickly suppressed. We had been friends of a sort once.':f.published==='told'?' “I was very grateful that you came to me yourself. I would rather you had told a few more people.”':' The old difficulty of looking at one another. “I did it by letter first. I addressed it to the wrong person.”')+
       '\n\nFour companies do the piece. I could hire them away to sing indoors till the fashion had passed. Or put my own letter to music, sign my name and tell the world who paid for the room.')
   })
   return
 }
 if(!unresolved(r,c.hour).length){
   if(c.at!=='inn')return
   const n=r.paid.filter(Boolean).length
   add('sixpence','Bring the music back to '+other(f),{group,hint:'Open daily visits along the road. A quiet house offers a key, a public one a thumb seal.'},()=>{
     r.end=n===4?'quiet':n?'mixed':'sung'
     c.mark('round'+r.end,['Put my love letter to music','Sent the singers indoors','Kept one part of the story back'][n===4?1:n?2:0])
     c.log('There was a sixpence folded up in the music. I put the little piece of money into the hand held out for it. '+(f.want?'Sabine took it to the gap in the teeth of her comb. A perfect fit.':'Luc took a turn round the yard tossing it up and catching it on the back of his hand. The first trick he had learnt since his illness.')+
       '\n\n'+(n===4?'“You let me keep the one thing I had left of the marriage. My absolute ignorance of the sort of letters you write.”':n?'“There’s a place I can go to hear you say it. There’s a place I can go when I can’t stand the sound of you.”':'“I have heard it twenty times. Not once have I been able to get past the first line without thinking, oh, you poor fool.”')+
       '\n\n“I should like to go for a walk,” '+(f.want?'she':'he')+' said. “I think I could bear the sight of you for an hour.”')
   })
   return
 }
 if(i<0||r.paid[i]||reached(r,c.hour)[i]!==null)return
 const shelter=()=>{
   r.paid[i]=true
   c.log(troupes[i]+'\n\nI secured them a season of private engagements. They were delighted to take the old thing out of their programme. I closed the door on the first rehearsal of a very long work about a fish.')
 }
 add('hire','Buy the singers a private engagement',{group,hours:1,cost:{coin:3},hint:'Keep both letters private here. Stops the travelling correction.'},shelter)
 if(c.has('vowLatch')||c.job==='house'||f.kept[c.at]?.length){
   const free=c.job==='house'||f.kept[c.at]?.length
   add('indoor',free?'Call in a favour for a private room':'Give the singers a spare room',{group,hours:1,cost:free?{}:{vowLatch:1},hint:'Shelter them here. No public reply can pass this door.'},shelter)
 }
 add('singBack',r.sung.some(v=>v!==null)?'Teach them my answer':'Sign my letter and put it to music',{group,hours:singer(c)?1:3,hint:'Publish your own words. Leave the reply private. The new verse travels on its own.'},()=>{
   r.sung[i]=c.hour
   c.log(troupes[i]+'\n\n“'+f.note+'”\n\nA little trouble with the scansion. I made up for it by the extraordinary ease with which my name went to the tune of the last line. I put in exactly who had got the room and how. I heard somebody trying it on the road to '+places[(i+1)%road.length]+'.')
 })
}

// All four engagements share the existing house cooldown.
export function concert(c,add){
 const f=c.f,i=index(c)
 if(!f.round?.end||i<0||f.reunion>c.hour)return
 const quiet=f.round.paid[i]
 add('walkOut','An hour on the road with '+other(f),{group,hours:1,hint:'Share the daily house visit. Recover 8 health and receive a '+(quiet?'spare latch key.':'thumb seal.')},()=>{
   f.reunion=c.hour+24
   c.heal(8)
   c.give(quiet?'vowLatch':'vowSeal')
   c.log(quiet?'The noise of the party came down to us through the upstairs windows. We had to lean quite close to make ourselves heard.':'There was a new verse. We managed to get out of earshot before the part in which the two of us are married to each other.')
 })
}
