// After count. No change to the fate of Jill, Crook or Hare's End.
// hall:triplets unlocks a cradle for the dive at Vair. hall:thirteen ends the
// new tetherings, hall:roost establishes the fourth homestead (needs Vair).
import {dance,showDance,beginDance} from './moor.mjs'
import {villages,settle} from './rooms.mjs'

const names=['Wick','Peck','Drum','Noll']
const mass=[1,2,3,1]
const fresh=()=>({pos:[-3,3,-2,1],born:[],steps:0})
const sign=x=>x>0?'+'+x:String(x)
function pull(pos){return pos.reduce((n,x,i)=>x===null?n:n+x*mass[i],0)}
function limit(c){
 const f=c.f
 return 3+(f.glove||f.deed||f.silent||c.state.bag.royalLoop?1:0)
}
function state(c){
 const b=c.f.beam,s=b.pos
 return 'The roof pivots at 0. Pull = weight × position, added across the roof. Keep it within ±'+limit(c)+'. A slide onto another rider trades places. Lift each baby at 0 with pull within ±1. First out leads the dance.\n\n'+[0,1,2,3].map(i=>names[i]+' ('+mass[i]+') · '+(s[i]===null?'in arms':sign(s[i]))).join('\n')+'\nPull '+sign(pull(s))+' · '+b.steps+' slides.'+(b.born.length?' Free · '+b.born.map(i=>names[i]).join(', ')+'.':'')
}
const babies=[
 'A little blue church with a gilt weathercock on its head. It turns over and shows you its foundation stone. On it, in green ink, is the word WICK.',
 'A bakehouse all covered over in flour. It opens and closes its shutters, making a sharp, hungry noise. Noll calls it Peck. It sucks his beak with every appearance of satisfaction.',
 'A three-storey tower, red as a boiled leg of ham. There is something beating hard inside it. The mother takes one look at your face and says, “I should have called that one Drum.”'
]
function labour(c,add){
 const f=c.f,b=f.beam
 for(let i=0;i<4;i++){
   const p=b.pos[i]
   if(p===null)continue
   if(!p&&i!==3)add('out'+i,'Catch '+names[i],{group:'Below the eaves',hours:0,disabled:Math.abs(pull(b.pos))>1?'Bring pull within ±1 first.':''},()=>{
     b.pos[i]=null;b.born.push(i);c.log(babies[i])
     if(b.born.length===3){
       f.litter=b.born;f.beam=null
       c.xp('craft',2);c.give('hallCradle');c.mark('triplets','Delivered the three houses of Button Hill')
       c.log('The three of them pile up in their mother’s lap. It is the first time in a hundred years she has had one.\n\n“Name’s Sal,” she says. “And I need somebody who knows how to make those legs go.” Noll gives you the little roof to keep.')
     }
   })
   for(let d of [-1,1]){
     const j=p+d
     if(Math.abs(j)>3)continue
     const pos=b.pos.slice(),other=pos.indexOf(j)
     if(other>=0)pos[other]=p
     pos[i]=j
     const after=pull(pos)
     add((d<0?'l':'r')+i,names[i]+' to '+sign(j)+(other>=0?' · trade with '+names[other]:''),{group:'Slide along the roof',hours:0,hint:'Pull '+sign(after)+'.',disabled:Math.abs(after)>limit(c)?'Pull '+sign(after)+' would tip the roof.':''},()=>{
       b.pos=pos;b.steps++
       c.log(names[i]+' slides to '+sign(j)+'. '+(Math.abs(after)<=1?'For a moment Sal can breathe.':after>0?'The right eaves bite into the peat.':'The left eaves bite into the peat.'))
     })
   }
 }
 add('startover','Set the roof back',{hours:0,hint:'Put all three back and try another birth order.'},()=>{f.beam=fresh();c.log('Sal draws in one very long breath and all the little houses skitter back up under the slates.')})
}
export function litterScene(c){
 const f=c.f
 if(c.at==='haGate'&&f.count&&!f.beam&&!f.litter)return 'Noll has brought news. One of the other houses on Houndfell is in labour.'
 if(c.at!=='hallHill')return
 if(f.beam)return state(c)
 if(f.march)return showDance(c)
 if(!f.litter)return 'There are four lumps under the roof. The smallest sneezes. Noll is the first to emerge. “Cantilever birth,” he says. “Lovely when it goes well.”'
 if(!f.walkers)return 'Born in order · '+f.litter.map(i=>names[i]).join(', ')+'. All three have legs, little black boots, and no idea what to do with them.'
 return villages(c)
}
export function track(c){
 const f=c.f
 if(f.beam)return 'Button Hill at the wedding gate · balance the roof for Sal.'
 if(f.march)return 'Button Hill · '+(f.march.kind===0?'Find the three boots.':f.march.kind===1?'Loosen the thirteen pins.':'Bring down the royal nursery.')
 if(f.litter&&!f.walkers)return 'At Button Hill, call a walking lesson for the little houses.'
 if(f.walkers&&!f.thirteen)return 'From Button Hill set the houses dancing past the thirteen doors.'
}
export function litterActions(c,add){
 const {at,f}=c
 if(at==='haGate'&&f.count){
   add('button',f.litter?'Visit the triplets on Button Hill':'Follow Noll to the house in labour',{group:'Button Hill'},()=>{
     c.move('hallHill')
     if(f.beam||f.litter){c.log('A narrow track of white chimney dust leads back to Sal.');return}
     c.log(f.silent?'Page forty-three of Crook’s book is still wet. A sketch of a roof with a pivot through it. He has left the names of the triplets blank.':f.deed?'From behind the front door comes a sound like a man clearing his throat. A bent nail slips out under the door, pointing the way.':f.sea?'Jill’s footprints fill with rain behind you. Noll jumps the puddles in the shape of her toes.':f.ash?'There is a good stretch of road where neither of you can think of anything to say. Then Noll hears a cry and sets off at a dead run.':'Noll flies ahead, lands and waits. At the third stop he is so impatient he walks back to fetch you.')
   })
 }
 if(at!=='hallHill')return
 add('gate','Walk down to the wedding gate',{group:'Travel'},()=>{c.move('haGate');c.log('The track is full of small black boot prints.')})
 if(f.beam)return labour(c,add)
 if(f.march)return dance(c,add)
 if(!f.litter){
   add('deliver','Crawl under the swinging roof',{hint:'Balance its riders to catch the babies. No time limit.'},()=>{
     f.beam=fresh()
     c.log('An eye opens in the old limewash. “They were supposed to come one by one,” says a woman. “Could you let them down gently? I’d give my right gable to have them all.”\n\nNoll steps out on the tiles as a counterweight. '+(limit(c)>3?'A second support steadies the roof.':'The whole house tips to the right and a shower of little painted plates goes down the hill.'))
   })
   return
 }
 if(!f.walkers)add('lesson','Call the walking lesson',{hint:'Teach a three-part dance. Retry freely.'},()=>beginDance(c,0))
 else settle(c,add)
}
