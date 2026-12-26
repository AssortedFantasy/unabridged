// After the film verdict, each court loop drives a separate capstan.
// Calling one portrait spends the two adjacent licences and advances
// only that loop. Base strides are always available for every verdict.
import {cast} from './verdict.mjs'

const legs=[
 {to:'clock',name:'The blind platform',length:14,beats:8,stops:[2,4,8,12],need:3,wind:[1,0,-1,0],bog:[3,7,12],
  brief:'A train has arrived in the small hours between Tuesday and Wednesday. The railway has bricked up the platform. At the scale you’re working on, the station is only a matchbox. Lift three lots of passengers out with the toe of your boot.',
  finds:['The first woman up has a string bag full of counterfeit sunsets. She offers you one. It stains the inside of the cab a deep, lightless red.',
   'A porter. In the pocket of his uniform is a timetable running through until the year the sea boils.',
   'Two elderly honeymooners and a very new kitten. It attacks the big brass thumb on the end of the hoist.',
   'Three white horses alone in a cattle wagon. Ten opens the doors. Their hooves strike little blue sparks on the floor.'],
  home:'A man on the platform takes out a watch. The shadow of the Knee races across its face. All at once it’s Wednesday.'},
 {to:'sky',name:'Haul the piano',length:18,beats:10,stops:[2,5,9,11,16],need:4,wind:[-1,-1,1,2,0],bog:[2,7,13,16],
  brief:'The hauliers at the Blue Stair are out on strike. They’ve refused to take anything else up until the employer agrees to send a hundred years of lost cargo back down. Gather four loads on the way up. Each pickup weighs down that side by one.',
  finds:['A piano the size of a castle. The steel toe makes a sound so deep you can feel your molars turning in their sockets.',
   'The carved figurehead of a cloud, thick with birds. The air above it is full of beaks and the colour of an old bruise.',
   'Lead sheets holding a list of things that may be permitted in heaven. There is a great deal of white space.',
   'A crate full of spare husbands. They press close to the bars to ask about the results of the cup final.',
   'The little end of a ladder whose other end is in use. Sid tears a ticket and staples it to the bottom rung.'],
  home:'By the time you reach the picket the stairs are jammed with downward traffic. The last piece to come down is a small brown parcel, marked in pencil TO MOTHER. The men take off their hats.'},
 {to:'under',name:'Wade the Lantern Sea',length:21,beats:11,stops:[3,6,11,14,17,20],need:5,wind:[2,0,-2,1,-1,1],bog:[3,6,9,12,15,18],
  brief:'The black water has gone solid under a troop of whalers. Get five crews off before the tide turns. The shadow of the city moves on its own here. Every third step must clear its fingers by striding at least two.',
  finds:['Oarsmen clothed entirely in candle drippings. They roll their eyes as you heave them up to the warm cabin.',
   'A man with a gun. A woman with a pair of gloves. A bottle of something green and moving.',
   'The captain’s dog carries a small gold sickle. He will not let you touch it.',
   'Three cooks, each claiming responsibility for the wreck. Their hats are of different regiments.',
   'There is a baby in the bottom of this boat. At the sight of you he offers to sell you a map.',
   'The old lady who comes up last has a line about her waist. It’s fast to your own ankle. She declines to explain.'],
  home:'The thing under the ice matches you step for step. At the shore it stops. One human arm, of monumental size, comes up through the dark. You wave. It takes the better part of a minute to wave back.'}
]
const gifts=[
 'Sid bridges soft ground','Ramona catches a fall','Ten lends a fourth pace',
 'Lettice cancels wind','Papa Or steadies one point','The Knee can change feet'
]
const boot=x=>x===1?'right':'left'
const missed=(f,i)=>legs[i].stops.filter(x=>!f.passengers[i].includes(x))
const sign=x=>x>0?'+'+x:String(x)
const bank=x=>x===0?'level':Math.abs(x)+' '+boot(Math.sign(x))
const actors=(f,r)=>f.loops.map((loop,i)=>loop[r.reels[i]])
function power(f,r){
 if(r.call===null)return []
 const actor=actors(f,r)[r.call]
 return [actor,f.gifts[actor]]
}
function project(f,r,n){
 const p=legs[r.n],a=power(f,r)
 const end=r.at+n,extra=(p.bog.includes(end)&&!a.includes(0)?2:0)+(r.n===1&&p.stops.includes(end)?1:0)
 const foot=r.swap?-r.foot:r.foot
 let tilt=r.tilt+foot*(n+extra)+(a.includes(3)?0:p.wind[r.t%p.wind.length])
 if(a.includes(4))tilt-=Math.sign(tilt)
 const caught=Math.abs(tilt)>4&&a.includes(1)
 if(caught)tilt=0
 return {tilt,foot,caught,end,stop:p.stops.indexOf(end),blocked:r.n===2&&(r.t+1)%3===0&&n<2}
}
function captions(f,r){
 return actors(f,r).map((a,i)=>(r.call===i?'▶ ':'')+cast[a].name+' · '+[a,f.gifts[a]].map(b=>gifts[b]).join(', ')).join('\n')
}
export function walkScene(c){
 const f=c.f,r=f.walk
 if(!r)return ['At the bottom of the stair, Sid is lighting a little fire under the heel of a wooden leg.','The littlest city is learning to walk by standing on the biggest city’s toes.','The foundry runs through the night. By morning a brand new foot, pink and brittle, protrudes from the hillside.'][f.gifts[5]/2]+
  ' Each film loop turns a capstan on the bridge. You can walk a second foot to a far road and leave it there as a public lift.'+
  (f.anchor?' Lift down to '+c.place(f.anchor).name+'.':'')+
  (f.routes.length?'\n\n'+f.routes.map(i=>legs[i].name+' · '+(missed(f,i).length?'still waiting at '+missed(f,i).join(', '):'public lift installed')).join('\n'):'')
 const p=legs[r.n], todo=p.stops.filter(x=>x>r.at), unserved=missed(f,r.n).filter(x=>!r.got.includes(x))
 return p.name+' · '+r.at+' of '+p.length+' · '+(p.beats-r.t)+' steps left · lean '+bank(r.tilt)+' · next foot '+boot(r.swap?-r.foot:r.foot)+'\n'+
   'A right stride adds its length to lean, a left stride subtracts. Wind adds '+sign(p.wind[r.t%p.wind.length])+' now, '+sign(p.wind[(r.t+1)%p.wind.length])+' next. Beyond four either way you fall.'+
   '\n\nAboard '+r.got.length+'/'+p.need+' · pickups ahead '+(todo.join(', ')||'none')+' · soft ground adds two to that foot at '+(p.bog.filter(x=>x>r.at).join(', ')||'no more stops')+'.'+
   (r.n===1?' A pickup adds one to that foot.':r.n===2?' Clear two or more on every third stride.':'')+
   (f.passengers[r.n].length?'\nPermanent lift · '+(!missed(f,r.n).length?'installed':unserved.length?'still need '+unserved.map(x=>x+(x<r.at?' (passed)':'')).join(', '):'finish this crossing to install')+'.':'')+
   '\n\nCall one pair of rights before a stride to use both, then that loop advances. Plain strides leave the loops alone.\n'+captions(f,r)
}
function march(c,n){
 const f=c.f,r=f.walk,p=legs[r.n],m=project(f,r,n)
 r.at=m.end;r.t++;r.tilt=m.tilt;r.foot=-m.foot;r.swap=false
 if(r.call!==null){
   r.reels[r.call]=(r.reels[r.call]+1)%f.loops[r.call].length
   r.call=null
 }
 if(Math.abs(m.tilt)>4){
   f.walk=null;c.log('The river on the dashboard flows the wrong way up the map. One long scream in the streets below. The safety line catches you. Try again from the bridge.');return
 }
 if(m.caught)c.log('Ramona dives out the window. At the very last instant the safety line tightens. The city comes upright with a great cough of grey smoke.')
 if(m.stop>=0){r.got.push(m.end);c.log(p.finds[m.stop])}
 else c.log('The '+boot(m.foot)+' foot lands at '+m.end+'. '+(r.tilt?'Leaning '+bank(r.tilt)+'.':'Both needles point to heaven.'))
 if(r.at===p.length&&r.got.length>=p.need){
   f.walk=null;f.anchor=p.to
   c.log(p.home+' The foot stays. You can climb between here and '+c.place(p.to).name+' until you put it somewhere else.')
   const left=f.passengers[r.n]
   const finished=missed(f,r.n).length>0
   for(const x of r.got)if(!left.includes(x))left.push(x)
   if(finished&&!missed(f,r.n).length){
     c.log('Every last landing has been served. The city votes to install a permanent passenger lift at '+c.place(p.to).name+'.')
     c.mark('lift'+r.n,'Permanent lift at '+c.place(p.to).name)
   }
   if(!f.routes.includes(r.n)){
     f.routes.push(r.n);c.mark('giant'+r.n,p.name);c.xp('craft',2);c.give('coin',9)
     if(f.routes.length===3){
       c.mark('tall','Taught a city to walk');c.give('chromeStill')
       c.log('The pilot can go home by herself. The last thing to come down from the bridge is a parcel the size of a matchbox. Inside it two plumb lines hang side by side, perfectly still.')
     }
   }
 }else if(r.t>=p.beats||r.at===p.length||r.got.length+p.stops.filter(x=>x>r.at).length<p.need||r.n===2&&r.at===p.length-1&&(r.t+1)%3===0){
   f.walk=null;c.log('The pilot light turns blue. '+(r.t>=p.beats?'Out of time.':r.n===2&&r.at===p.length-1?'Only one pace left where the shadow needs two.':'Too many pickups left behind.')+' The city takes a great step back over its own footprint. Your old lift is still in place.')
 }
}
export function lifts(c,add){
 const f=c.f
 if(!f.anchor)return
 legs.forEach((p,i)=>{
   if(c.at!=='chromeKnee'&&c.at!==p.to)return
   if(f.anchor!==p.to&&missed(f,i).length)return
   const to=c.at===p.to?'chromeKnee':p.to
   add('foot'+i,'Foot lift to '+c.place(to).name,{hours:0,group:'Travel'},()=>{
     c.move(to);c.log('The heel comes up very slowly. The doors open level with the pavement.')
   })
 })
}
export function bridge(c,add){
 const f=c.f,r=f.walk
 if(!r){
   legs.forEach((p,n)=>{
     if(n>f.routes.length)return
     add('walk'+n,p.name+' · '+c.place(p.to).name,{hint:p.brief},()=>{
       f.walk={n,at:0,got:[],t:0,foot:1,tilt:0,reels:f.loops.map(()=>0),call:null,swap:false}
       c.log(p.brief+'\n\nReach '+p.length+' in '+p.beats+' steps. All the tilted signs in the city are connected to the two needles under your hands.')
     })
   })
 }else{
   const p=legs[r.n],a=power(f,r)
   for(let n=1;n<=Math.min(p.length-r.at,a.includes(2)?4:3);n++){
     const m=project(f,r,n)
     const pickup=m.stop<0?'':!f.passengers[r.n].includes(m.end)?' · lift':' · lift again'
     add('pace'+n,'Stride to '+m.end+pickup+' · '+(Math.abs(m.tilt)>4?'fall':bank(m.tilt)),{
       hours:0,hint:m.caught?'Ramona will catch you and reset lean.':'Advance '+n+' on the '+boot(m.foot)+' foot.',disabled:m.blocked?'Clear the shadow with a longer stride.':''},()=>march(c,n))
   }
   actors(f,r).forEach((actor,i)=>{
     const p=f.gifts[actor],cancel=r.call===i
     add('call'+i,(cancel?'Stand down ':'Call ')+cast[actor].name+' + '+cast[p].name,{hours:0,group:'Capstans',hint:gifts[actor]+'. '+gifts[p]+'.'},()=>{
       r.swap=false;r.call=cancel?null:i;c.log(cancel?'The speaking tube goes quiet.':gifts[actor]+'. '+gifts[p]+'. The city waits for you to step.')
     })
   })
   if(a.includes(5))add('feet','Lead with '+boot(r.swap?r.foot:-r.foot),{hours:0,group:'Capstans'},()=>{
     r.swap=!r.swap;c.log('The muscles tense. Hot water spurts out of the washers along the promenade.')
   })
   add('mooring','Recall the foot',{hours:0,hint:'Abandon this crossing. Keep your old lift.'},()=>{f.walk=null;c.log('The foot comes down in yesterday’s boot print.')})
 }
 add('ground','Return to the station',{hours:0,group:'Travel',hint:'Keep your place on the bridge.'},()=>{c.move('chromeKnee');c.log('You ride down the banister to the ticket hall.')})
}
