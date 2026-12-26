// The wheel keeps its last angle. A city with berth -1 is still moving,
// 0..3 founded on the ground, 4 at its star, 5 on a common chain, 6 beached.
import {towns,partner} from './war.mjs'
import {won} from './winter.mjs'
export const names=towns.slice(4)
export const wishes=[3,1,2,0]
const plea=[
  'Pera of Apples has tucked her skirt between her knees to stop rising pears going up it. “Mews has the last sea egg. Put our trees under it, it’ll have plenty to eat when it hatches.”',
  '“Kilns,” says the blind groom, Tor. “Horses that turn a wheel all their lives have a terrible time of it in an open field. Give them some clay to tread.”',
  'Every house in Crown sends a singer. Hundreds of them just stand there in silence. One boy steps forward to touch the blue cloth of Choir on your map.',
  'Old Mother Tag wants to put her ships on the ice at Peg. “Lucky thing about an upside-down well,” she says, “is you can get to the bottom quite easily. And see what fell in.”'
]
const stations=['Peg','Kilns','Choir','Mews','blue star','common chain','ice beach']
export const where=s=>stations[s.berth]
const air=s=>s.berth===-1
const ground=(f,i)=>partner(f,4+i)
const vel=v=>v>0?'↓'+v:v<0?'↑'+(-v):'still'
const match=(s,i)=>s.berth===wishes[i]
const total=f=>f.sky.filter(air).length
const height=s=>s.h-s.v
export function beginFall(c){
 const f=c.f
 f.sky=[5,8,9,6].map((h,i)=>({h,v:[1,2,2,3][i],berth:-1,damage:0}))
 f.pulse=1;f.work=[];f.sel=0
 f.heat=Math.min(10,f.heat+2)
 c.log('Edra cuts the seams of the tent. A city is falling toward you so fast that the lamp posts appear to be lengthening in the street. You can hear a woman upstairs calling her husband to look.\n\n“Three armies,” says Edra. “Give them ropes.”\n\nAsh can brake one fall, Hearth can shoot a city up, Fawn can exchange the motion of two. Send a city back to the star at height 12, join two in the air, or land on an empty site at speed 1 or 2.')
}
function next(f,i){
 const s=f.sky[i],h=height(s),j=ground(f,i)
 if(h>=12)return {berth:4,damage:0}
 if(h>0)return {berth:-1,damage:0}
 if(f.sky.some(v=>v.berth===j))return {berth:6,damage:2}
 return {berth:j,damage:s.v>2?1:0}
}
const state=(s,i)=>where(s)+(s.damage?' · needs repair':match(s,i)?' · request met':'')
function preview(f,i){
 const s=f.sky[i],n=next(f,i)
 return air(n)?'height '+height(s)+' '+vel(Math.min(3,s.v+1)):'settle at '+state(n,i)
}
export function skyText(f){
 const i=f.sel
 const rows=f.sky.map((s,j)=>(i===j?'► ':'')+names[j]+' · '+(!air(s)?state(s,j):s.h+' '+vel(s.v)+' over '+towns[ground(f,j)]+' → '+preview(f,j)))
 return ['Fall '+f.pulse+' of 9 · heat '+f.heat+'/10 · ready '+(f.hosts.filter((h,j)=>!f.work.includes(j)).map(h=>h.name).join(', ')||'none'),rows.join('\n'),
 'Land at speed 1–2 on an empty site, rise to 12 or chain a pair at equal height. After each fall speed increases one toward the ground (max 3). Sites turn Peg → Kilns → Choir → Mews → Peg.',
 'Requests · '+names.map((n,j)=>n+' at '+towns[wishes[j]]).join(', ')+'.'+(f.pulse===9?' All still in flight after this fall go to the ice beach.':'')].join('\n\n')
}
const crash=[
 'Pera organizes her neighbours in long lines with baskets to catch the bruised fruit.',
 'One immense link has fallen across a stall. Tor is talking the horses through their first backwards steps.',
 'The palace has folded up like a fan with the royal family still in it.',
 'The mainmasts lie in a heap, each pointing to its own patch of sea.'
]
function report(c,i){
 const s=c.f.sky[i],n=names[i]
 c.log(n+' · '+state(s,i)+'. '+(s.damage?crash[i]:s.berth===4?'Every pane in the city fills with blue light. One by one they go out until only the morning star is left.':s.berth===5?'Two hundred fathoms of iron ladder unroll from the eaves.':match(s,i)?'Your petitioners are waiting, their petitions folded into little birds.':'The first to cross the line are the dogs. They meet in an explosion of dust.'))
}
function finish(c){
 const f=c.f
 f.finished=true;f.sel=0
 const safe=f.sky.filter(s=>!s.damage).length
 c.xp('craft',safe+1)
 c.mark('fall','Brought four cities through the fall')
 if(safe===4){
   c.give('bannerCoil');c.mark('soft','Brought down the wheel without breaking a house')
 }
 if(f.sky.every(match))c.mark('four','Fulfilled the four petitions of the falling cities')
 if(f.sky.every(s=>s.berth===4))c.mark('return','Pushed a whole kingdom back to its star')
 if(f.sky.every(s=>s.berth===5))c.mark('hold','Set four towns at anchor in the sky')
 c.log('You wait for the next turn of the sky. It never comes. Edra walks a little way out on the snow and bends from the waist. The Regent bows too. It takes you a minute to understand that she is being sick.\n\n'+safe+' of four cities through intact.'+(safe===4?' Edra gives you the coil from the very top of the tent.':' The companies have stayed on to help with repairs.'))
}
function fall(c){
 const f=c.f
 for(const [i,s] of f.sky.entries())if(air(s)){
   Object.assign(s,next(f,i))
   s.h=height(s);s.v=Math.min(3,s.v+1)
   if(air(s)&&f.pulse===9){s.berth=6;s.damage=2}
   if(!air(s))report(c,i)
 }
 f.angle=(f.angle+1)%4;f.pulse++;f.work=[]
 if(!total(f))finish(c)
 else{
   if(!air(f.sky[f.sel]))f.sel=f.sky.findIndex(air)
   c.log('A quarter turn. Snow falls the right way for a moment. The crews take up the slack.')
 }
}
export function skyActions(c,add){
 const f=c.f,i=f.sel,s=f.sky[i],n=names[i]
 const ready=j=>!f.work.includes(j)
 if(ready(0)){
   for(const [id,title,v,cost] of [['slow','Brake',Math.max(-4,s.v-2),1],['run','Pay out',Math.min(3,s.v+2),-2]]){
     if(v===s.v)continue
     add(id,title+' '+n+' · '+vel(v),{group:'Ash',hours:0,hint:cost>0?'One heat to slow by 2.':'Gain up to two heat by speeding the fall by up to 2.',disabled:f.heat<cost?'Need one heat':''},()=>{
       s.v=v;f.heat=Math.min(10,f.heat-cost);f.work.push(0)
       c.log('The hemp smokes. '+n+' now '+vel(v)+'.')
     })
   }
 }
 if(ready(1)){
   const cost=f.peace==='storm'?2:3
   if(s.v!==-4)add('up','Launch '+n+' · ↑4',{group:'Hearth',hours:0,hint:'Set upward speed to four. Spend '+cost+' heat.',disabled:f.heat<cost?'Need '+cost+' heat':''},()=>{
     s.v=-4;f.heat-=cost;f.work.push(1)
     c.log('A white flash. For half a breath the mountains have two shadows.')
   })
   add('bellows','Stoke the dragon stove',{group:'Hearth',hours:0,hint:won(f,0)?'Uhna fills the stove.':'Recover four heat.'},()=>{
     f.heat=won(f,0)?10:Math.min(10,f.heat+4);f.work.push(1)
     c.log('Hearth gets all six bellows going. The snow curls away from the stove in a ring.')
   })
 }
 for(const [j,v] of f.sky.entries())if(i!==j&&air(v)){
   if(ready(2)){
     if(v.v!==s.v)add('swap'+j,'Exchange speeds with '+names[j],{group:'Fawn',hours:0,hint:n+' takes '+vel(v)+', '+names[j]+' takes '+vel(s.v)+'.'},()=>{
       const old=v.v;v.v=s.v;s.v=old;f.work.push(2)
       c.log('The elk run the ropes round one another. The weight of one city lifts another.')
     })
     if(s.h===v.h){
       const cost=f.peace==='truce'?0:2
       add('join'+j,'Chain '+n+' to '+names[j],{group:'Fawn',hours:0,hint:'Keep both aloft forever. '+cost+' heat.',disabled:f.heat<cost?'Need two heat':''},()=>{
         s.berth=v.berth=5;s.twin=j;v.twin=i;f.heat-=cost;f.work.push(2)
         report(c,i);report(c,j)
         if(!total(f))finish(c)
         else f.sel=f.sky.findIndex(air)
       })
     }
   }
   add('sky'+j,'Take the ropes of '+names[j],{group:'Choose a city',hours:0,hint:plea[j]},()=>{
     f.sel=j;c.log(plea[j])
   })
 }
 if(won(f,2)&&!f.net&&s.v!==0)add('net','Cast the net over '+n,{group:'Reserve',hours:0,hint:'Once. Halt this city at its current height. Gravity resumes after the next fall.'},()=>{
   f.net=true;s.v=0;c.log('The whole city sways in the golden net. All its doors bang shut.')
 })
 if(c.done('host:postmirror')&&!f.reflected)add('reflect','Slip the wheel back',{group:'Reserve',hours:0,hint:'Once. Move all sites beneath the cities back one step without falling.'},()=>{
   f.reflected=true;f.angle=(f.angle+3)%4
   c.log('The rookery window opens in the clouds. A mirror image of yesterday’s sky slips into place.')
 })
 if(c.state.bag.kiteGlass&&!f.spark)add('spark','Crack a Lightning root',{group:'Reserve',cost:{kiteGlass:1},hours:0,hint:'Once during the fall. Set heat to ten and refresh Hearth.'},()=>{
   f.spark=true;f.heat=10;f.work=f.work.filter(j=>j!==1)
   c.log('A green flame races the length of the rope. You can see all the way to the sea.')
 })
 add('fall','Let the wheel fall',{group:'Descent',hours:2,hint:'Resolve every forecast. Each army can work again.'},()=>fall(c))
 add('appeal','Hear the petitions',{group:'Descent',hours:0},()=>c.log(plea.join('\n\n')))
}
