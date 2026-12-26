import {beginDance} from './moor.mjs'
import {business,roomText} from './tenants.mjs'

export const houses=['Wick','Peck','Drum']
const sites=['coast','still','court','high','vine','sky','glass','under']
const posts=f=>f.posts||['hallHill','hallHill','hallHill']
const missing=(c,i)=>posts(c.f)[i]==='royalPool'&&!c.items.royalLoop
const here=(c,i)=>missing(c,i)?'in transit':c.place(posts(c.f)[i]).name
function destinations(c){
 return c.f.roost&&c.done('royal:land')&&c.items.royalLoop?[...sites,'royalPool']:sites
}
export function villages(c){
 const f=c.f
 if(!f.thirteen)return 'The other thirteen pins are beginning to turn in their sockets. Each time Sal hears one she lifts a hand to her throat. Cross the moor in a single dance and visit every pin.'
 return 'Sal presides over a great household. Each small building has grown a door into the same pantry.\n\n'+houses.map((h,i)=>h+' · '+here(c,i)).join('\n')+(f.roost?'\nEdra has taught a young swan to walk the road to the Queens’ Pool.':'')
}
export function settle(c,add){
 const f=c.f
 if(!f.thirteen)add('doors','Dance the thirteen doors',{hint:'Step on all thirteen sites in one dance. Retry freely.'},()=>beginDance(c,1))
 if(!f.roost&&c.done('royal:land'))add('nest','Catch the nursery of Vair',{hint:'Three pairs of hinges, one cradle. Opens a route to the Queens’ Pool.'},()=>beginDance(c,2))
 if(f.thirteen)enter(c,add,'pantry','Visit the shared pantry',0)
 if(f.roost&&c.done('royal:land')&&c.items.royalLoop)add('swan','Ride to the Queens’ Pool',{hours:0},()=>{c.move('royalPool');c.log('The little bird knows the path by the white shells in the heather.')})
}
function enter(c,add,id,text,i){
 add(id,text,{hours:0,group:'Button Hill',hint:'Move a house, visit the other doors or ask after the tenants.'},()=>{
   const f=c.f
   f.posts??=['hallHill','hallHill','hallHill'];f.room=i;f.posting=false
   c.move('hallRooms');c.log('The pantry door opens the wrong way. On the other side you can hear Sal counting out the spoons.')
 })
}
export function pantryText(c){
 const f=c.f,i=f.room
 return houses.map((h,j)=>(i===j?'Open · ':'')+h+' at '+here(c,j)).join('\n')+'\n\n'+(f.posting?'Choose where to take '+houses[i]+'. Its old door will move with it. The stairs back to Sal are permanent.':roomText(c,i))
}
export function pantry(c,add){
 const {f,at}=c
 if(!f.thirteen)return
 if(at!=='hallRooms'){
   if(at==='hallHill')return
   const i=posts(f).indexOf(at)
   if(i>=0)enter(c,add,'enterRoom','Enter '+houses[i]+'’s pantry',i)
   return
 }
 const i=f.room
 const group='Shared pantry'
 add('kitchen','Go down to Button Hill',{hours:0,group},()=>{f.posting=false;c.move('hallHill');c.log('Sal has put a cushion on the lowest step.')})
 if(f.posting){
   add('leavePost','Leave the house where it is',{hours:0,group},()=>{f.posting=false;c.log('The floorboards settle again.')})
   for(let id of ['hallHill',...destinations(c)])if(id==='hallHill'?f.posts[i]!==id:!f.posts.includes(id))add('post'+id,'Walk to '+c.place(id).name,{group:'Move '+houses[i],hours:3,hint:'Move the door and stay inside.'},()=>{
     f.posting=false;f.posts[i]=id
     c.log(['The weathercock speeds round and round until it lifts the little church clear of the ground.','A faint scurry under the floor and the clank of a shovel in the oven. The bakehouse gets up to go.','The staircase comes up like a measuring tape. The tower walks in great dignified strides.'][i]+' When the door opens again you are at '+here(c,i)+'.')
   })
   return
 }
 for(let j=0;j<3;j++)if(i!==j)add('room'+j,'Visit '+houses[j],{group,hours:0,hint:here(c,j)},()=>{f.room=j;c.log('The pantry turns on a single large nail.')})
 add('post','Move '+houses[i],{group,hours:0,hint:'Give this house a different address.'},()=>{f.posting=true;c.log('You pull the travelling cord.')})
 if(f.posts[i]!=='hallHill'&&!missing(c,i))add('door','Step out at '+here(c,i),{hours:0,group},()=>{c.move(f.posts[i]);c.log('The welcome mat wipes its feet on you as you leave.')})
 business(c,add,i)
}
