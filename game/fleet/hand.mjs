// A registered foot carrier can bridge one missing connection after the
// first vehicle. x.hand removes the physical sack from automatic loading.
import {sparePlaces} from '../messenger/bags.mjs'
import {wallet,post} from './clock.mjs'
import {centre,date} from './land.mjs'
import {specials,handover} from './sorting.mjs'

export function footPost(c,add){
 const f=c.f,group='Express handover'
 for(const [i,x] of f.express.entries()){
   if(x.done||!x.deadline||!x.stage||x.vehicle>=0||x.walked||f.page==='sort'&&f.special!==i)continue
   const s=specials[i],from=s.path[x.stage],to=s.path[x.stage+1]
   if(x.hand){
     if(f.site===to)add('dropBag'+i,'Hand in '+s.label,{group,hours:0,
       hint:to===s.path.at(-1)?'Company receives '+(c.hour>x.deadline?Math.floor(s.fee/4):s.fee)+' coin.':'Leave it for the vehicle to '+centre(c,s.path[x.stage+2])+'.'},()=>{
       x.hand=false;x.walked=true
       const paid=handover(c,i,c.hour)
       if(paid)wallet(f,paid)
       post(f,s.label+' · by hand to '+centre(c,to)+(paid?' · received '+paid:''),c.hour)
       c.mark('foot','Carried an express bag between services')
       c.log('The little brass seal is cold against your palm. The postmaster heats it in his hands before he can work the catch.')
     })
     if(f.site===from)add('restoreBag'+i,'Put '+s.label+' back on the rack',{group,hours:0,hint:'Free the space and let a vehicle take this bag. The deadline stands.'},()=>{
       x.hand=false
       c.log('The porter puts the bag back at the head of the line.')
     })
   }else if(f.site===from){
     const why=!c.done('messenger:book')?'Register for the mainland post at the inn or the Lettered Coast.':
       f.express.some(b=>b.hand)?'Finish carrying the other express bag first.':sparePlaces(c)<1?'Free one hand post space.':''
     add('liftBag'+i,'Carry '+s.label+' to '+centre(c,to),{group,hours:0,disabled:why,
       hint:'One hand post space. Take it to the next carrier office yourself. Once per bag. Final deadline '+date(x.deadline)+'.'},()=>{
       x.hand=true
       c.log('The driver signs above you on the docket. “Whatever you do, don’t let them put it in the ordinary post.” Hand it in at the carrier office at '+centre(c,to)+'.')
     })
   }
 }
}
