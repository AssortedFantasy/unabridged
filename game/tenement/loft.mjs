import {name,addTin} from './house.mjs'
// A pigeon competes on three distinct legs per flight. Wind is printed before
// the player chooses a line. The bird returns even if the player is elsewhere.
const legs=['climb','coast','crowd']
const flyers=[
  ['Cinder',[3,2,1],'A red smudge on a white crop. Climbs a chimney like a spark.'],
  ['Jack',[1,3,2],'A thin bird with a double row of bars. Will ride the shoulder of a storm for an hour without beating a wing.'],
  ['Doctor',[2,1,3],'Somebody taught him to beg bread at the opera. He knows which ways through the crowds are still open.']
]
const routes=[
  ['free',[0,1,2],5,3,'A chimney, a quiet patch over the canal, then the windows.'],
  ['ink',[1,0,1],6,4,'Off the sea, up a great white cliff and over the quarry.'],
  ['brass',[2,0,2],7,5,'Through a crowd coming off shift, over the iron walls, between the towers.'],
  ['vine',[0,0,1],8,6,'Over two ridges and a long open millet field.'],
  ['still',[1,2,2],9,7,'Free air by the willows. The dead in the street have their own birds.'],
  ['rim',[2,1,0],10,8,'The fleet, the open bay and the long climb past the warehouses.']
]
export const loftInit=()=>({bird:-1,course:-1,band:'',wins:[],land:0,faster:false,spoil:'',choice:'',breed:[0,0,0],birdDay:0})
export const loftItems={
  tenementRing:{name:'Braided pigeon ring',desc:'The two ends of a straw are tucked into one another. Len’s mark for a bird with two homes.',slot:'charm',traits:{sight:2,wild:1},tags:'reed',value:15}
}
const skill=(f,p)=>flyers[p][1].map((n,j)=>n+Number(f.breed[p]===j+1))
const select=f=>f.course>=0?routes[f.course]:null
const pv=(c,i)=>c.place(routes[i][0]).name
const flight=c=>{
  const f=c.f,[,ls,,par]=select(f),str=skill(f,f.bird),band=f.band==='corn'?1:0
  const fast=(f.friends['05']?1:0)+Number(c.rank('wild')>=4||c.trait('sight')>=3)
  return Math.max(1,par+7-ls.reduce((n,i)=>n+str[i],0)-band-fast)
}
export function birdText(c){
  const f=c.f
  if(f.course<0)return ''
  const [k,,,par]=select(f)
  return flyers[f.bird][0]+' from '+pv(c,f.course)+' · '+(f.land?
    (c.hour>=f.land?'back at Basket End.':'returns in '+(f.land-c.hour)+'h.'):'release at '+c.place(k).name+'. '+flight(c)+'h, win in '+par+'h or less.')
}
export function loftView(c){
  const f=c.f
  return 'Len teaches the birds to get past the eagles the water company keeps in the towers. '+(f.wins.length?'Prize flights from '+f.wins.map(i=>pv(c,i)).join(', ')+'.':'Win on two courses for Len’s ring.')+
   '\n'+flyers.map(([k],p)=>k+(f.bird===p?' (picked)':'')+' · '+skill(f,p).map((v,i)=>legs[i]+' '+v).join(', ')).join('\n')+
   '\n\n'+(birdText(c)||'Choose a bird and a race. The three skills count in the order shown on each course. A total of seven wins. Corn, friendship with Eska and good eyesight or Wild can help.')
}
export function loft(c,add){
  const f=c.f
  if(f.land){
    const n=select(f)[2]
    add('timebird','Read the ring on the home perch',{hours:0,hint:f.faster?n+' coin and 2 tin.':'A race lesson and 1 tin.',disabled:c.hour<f.land?'Still flying.':''},()=>{
      if(f.faster){
        if(!f.wins.includes(f.course))f.wins.push(f.course)
        c.give('coin',n);addTin(f,2)
        c.log(flyers[f.bird][0]+' came in first. Len draws another little flight feather on his forearm with a pen.')
        if(f.wins.length===2&&f.acts[5]!==9){
          c.mark('loft','Won Len’s double');c.give('tenementRing');f.acts[5]=9;f.boon[5]='sun'
          c.log('He opens the top of the loft and the light pours down through the floorboards. “First time I let the birds go,” he tells you, “I couldn’t bring myself to watch. I was that sure they’d stay away.”')
        }
        if(f.wins.length===routes.length&&c.mark('cup','Won every flight home to Basket End')){
          c.give('coin',25);f.commons.push('water')
          c.log('The porters carry you down the stairs in a basket lined with beeswax. You get twenty-five coin and free water for life.')
        }
      }else{addTin(f,1);c.log('The bird made it safely home. Next time match the course or fill its crop before letting it fly.')}
      c.xp('wild',2);f.course=-1;f.land=0;f.band=''
    })
    return
  }
  flyers.forEach(([k,,desc],p)=>{
    if(f.bird!==p)add('bird'+p,'Take '+k,{hours:0,group:'Birds',hint:desc},()=>{f.bird=p;c.log(desc)})
  })
  if(f.bird<0)return
  if(f.course<0)routes.forEach(([,ls,n,par,d],i)=>{
    add('route'+i,pv(c,i)+(f.wins.includes(i)?' · won':''),{hours:0,group:'Courses',hint:ls.map(j=>legs[j]).join(' → ')+'. Win at '+par+'h for '+n+' coin. '+d},()=>{
      f.course=i;c.log(birdText(c))
    })
  })
  else{
    add('norace','Cancel this entry',{hours:0},()=>{f.course=-1;c.log('You keep the bird and the leg band.')})
    if(!f.band)add('corn','Give a handful of corn',{hours:0,cost:{bread:1},hint:'Shorten the flight by one hour.'},()=>{f.band='corn';c.log(birdText(c))})
  }
  if(f.wins.length>=2)legs.forEach((k,i)=>{
    if(f.breed[f.bird]!==i+1)add('train'+i,'Train for '+k,{hours:2,group:'Loft',hint:'Give this bird +1 in '+k+', replacing any previous training.'},()=>{
      f.breed[f.bird]=i+1;c.log('You work the little red flag until your arm aches.')
    })
  })
}
export function loftAway(c,add){
  const f=c.f
  if(f.land||f.course<0||select(f)[0]!==c.at)return
  const h=flight(c)
  add('loose','Release '+flyers[f.bird][0]+' for Basket End',{hours:0,hint:birdText(c)},()=>{
    f.land=c.hour+h;f.faster=h<=select(f)[3]
    c.log('The claws catch for one little instant on your cuff. A few turns of the wing and the bird is lost among a thousand of its kind. Check the perch at Len’s when you get home.')
  })
}
