// Contraband grows on public travel. Three kinds of animals eat different
// roads. They can break a scheme wide open or ruin a room for a particular
// person. The smuggler's own path parcel is never consumed here.
import {folk,owner,taste,rank,steal,act,menu,page,job,award,seen} from './common.mjs'
import {weather} from '../weather/climate.mjs'
const mounts=['school','tide','ash','wire']
const wet=['quay','coast','fen','under','still','jade','rim','ink','bone']
const earth=['woods','mine','vine','pass','frost','fell','steppe','ruin','glass','orchard','high']
const animals={
  tide:['Tin octopus','fish','Water or rain','spite','One suckered arm goes under the door. There is a shriek and another shriek in a much lower register. For several minutes you hear the steady fall of objects being taken from a shelf and hurled at a wall.'],
  school:['Educated louse','bread','Towns and other dry rooms','vanity','It sits up on its hind legs and plays a tiny air on the fiddle. Nobody has ever seen a crowd gather in quite such a horrible way round a hairstyle.'],
  ash:['Kiln toad','ore','Upland, forest and mine roads','fear','The creature bolts from its wrapper like a cork out of a bottle. With one long lick it turns a yard of wallpaper into a luminous message of impending disaster.'],
  wire:['Money spider','ink','Every third distinct road','greed','A pleasant spill of gold. A man who has always believed in the possibility of a quick fortune goes down on hands and knees. Now the gold is going up the wall. Now it is going into his boots.']
}
const classes=(c)=>{
  const k=c.at,a=[]
  if(wet.includes(k)||weather(c).wet)a.push('tide')
  if(earth.includes(k))a.push('ash')
  if(!wet.includes(k)&&!earth.includes(k))a.push('school')
  return a
}
const animal=k=>animals[k][0]
const packet=c=>!!c.state.flags.path?.packet
const capacity=c=>2+Math.floor(Math.max(0,c.trait('haul'))/2)
export function feed(c,action,prev){
  const f=c.f
  if(job(c)!=='salt'||!f.cargo.length||prev.at===c.at||!folk[c.at])return
  const crossing=classes(c)
  for(const egg of f.cargo){
    if(egg.trail.includes(c.at)||egg.size>=5)continue
    egg.trail.push(c.at)
    const tr=egg.kind==='wire'?(egg.trail.length-1)%3===0:crossing.includes(egg.kind)
    if(tr){
      const n=packet(c)?2:1
      egg.size=Math.min(5,egg.size+n)
      if(egg.size===5)c.log('In the middle of the road you feel something restless between your shoulder blades. '+animal(egg.kind)+' is full grown.')
    }
  }
}
export function manifest(c){
  const f=c.f
  if(f.page!=='zoo')return
  const local=classes(c).map(animal).join(', ')
  return 'A smuggler’s live cargo. Size up to five. New stops grow the animal matching that road by one, twice as fast with your sealed parcel. The spider counts every third new stop. Here · '+(local||'dry stone')+'.\n\n'+
    (f.cargo.map(egg=>animal(egg.kind)+' '+egg.size+'/5 · '+(egg.trail.length-1)+' stops since '+c.place(egg.trail[0]).name+' · likes '+animals[egg.kind][3]).join('\n')||'Nothing is moving under the coat.')+
    '\n\n'+folk[c.at][2]
}
export function beasts(c,add){
  const f=c.f,k=c.at,salt=job(c)==='salt'
  if(f.page==='here'){
    if(salt||f.cargo.length)menu(c,add,'zoo','Unwrap the live goods',f.cargo.length+' under the coat. Hatch, grow, sell or turn loose.','The smuggler')
    return
  }
  if(f.page!=='zoo')return
  const actn=act(c,add,'Contraband')
  for(const z of mounts){
    const [name,item,terrain,vice,log]=animals[z],egg=f.cargo.find(x=>x.kind===z)
    if(!egg){
      if(!salt)continue
      actn('hatch'+z,(z==='school'?'Hatch an ':'Hatch a ')+name.toLowerCase(),terrain+'. Likes '+vice+'. One per kind. Costs one '+c.item(item).name+'.',()=>{
        f.cargo.push({kind:z,size:1,trail:[k]})
        c.log('The end of the feeding spoon goes in red and comes out white. Something has taken even the paint. '+name+' · size 1.')
      },{cost:{[item]:1},disabled:f.cargo.length>=capacity(c)?'Your coat is full. Haul adds space.':''})
    }else{
      const easy=taste(k)===vice||!!f.angle[k],need=rank(k)+(easy?0:1)
      const sold=egg.size*3+Number(easy)*4
      const drop=()=>{f.cargo=f.cargo.filter(t=>t.kind!==z)}
      const skill=act(c,add,name+' · '+egg.size+'/5')
      if(!f.taken[k])skill('loose'+z,'Infest '+owner(k),'Need size '+need+'. Lift the local prize and leave a breeding colony.',()=>{
        drop();f.used['bug'+k]=z
        c.log(log)
        steal(c,k,'salt');c.xp('wild')
        if(!f.chits.includes(z))f.chits.push(z)
        if(f.chits.length>=3)award(c,'beast','Introduced three pests to high society','disHat')
        page(f,'here')
      },{disabled:egg.size<need?'Keep travelling or feed it.':''})
      if(egg.size<5)skill('feed'+z,'Feed the '+name.toLowerCase(),'One more size without travel.',()=>{
        egg.size++;c.log('A black tongue makes an affectionate circuit of your finger.')
      },{cost:{[item]:1}})
      skill('sell'+z,'Sell for '+sold+' coin','Three per size. A matching vice or opening adds four.',()=>{
        drop();c.give('coin',sold);f.shame+=Number(egg.size===5)
        c.log('The buyer gives the thing a good shake and listens to the contents. “Quiet,” he says with satisfaction. “The wife will never know.”')
      },{disabled:egg.trail[0]===k?'Sell away from the hatching place.':''})
    }
  }
}
export function infestation(c,add){
  const f=c.f,k=c.at,z=f.used['bug'+k]
  if(!z||f.used['rid'+k])return
  act(c,add,'Second visit')('vermin','Offer to get rid of the infestation','Seven coin and a sample from the nest.',()=>{
    f.used['rid'+k]=true;c.give('coin',7);c.give(animals[z][1],2)
    c.log('You whistle the tune the little beasts know from the rearing yard. Out they come in procession, ten small ones to every large. You gravely accept the fee and sell the procession to a rat catcher.')
  },{disabled:f.used['road'+k]?'':'Leave this place and return.'})
}
