import {stops,gateActions,gateScene} from './gates.mjs'
import {people} from './people.mjs'

const work=[
  ['a floured boy','three sacks of flour','a millstone on a barrow'],
  ['a cooper','a barrel of pressings','the tasting committee'],
  ['a fruit porter','a bride with a goose','a brass bed on end'],
  ['a waiter on skates','a cauldron of tripe','a wedding cake'],
  ['a laundress','a great wet bolster','a hot copper'],
  ['a paper girl','a typecase','a man chained to his press'],
  ['a convalescent','a nurse with a chair','the whole night shift'],
  ['a terrified tenor','half a stage horse','a kettle drum and crew'],
  ['a string seller','a kite in its case','a pilot and his wings']
]
const aid=[
  'Lolo packs an extra space into each car.',
  'Orsa gives you four extra bells before closing.',
  'Kemp sends Lob on ahead. +1 tip per on-time rider.',
  'Vey can swap the two loads once at any height, free of charge.',
  'Odo starts the shift with 8 extra steam.',
  'Dott can fire the boiler twice instead of once.'
]
const floor=(r,i)=>i?10-r.a:r.a
const weight=(r,i)=>r.cars[i].reduce((t,o)=>t+o.w,0)
const tip=(r,o)=>r.time<=o.by?o.fare+(r.crew===2?1:0):1
const ticket=o=>o.name+' → '+o.to+' ('+o.w+' wt · by '+o.by+')'
const spot=(r,i)=>'AB'[i]+' at '+floor(r,i)+' '+stops[floor(r,i)]+' · '+weight(r,i)+'/'+r.cap+' · '+(r.cars[i].map(ticket).join(', ')||'empty')
const route=(r,q)=>q.from+' '+q.name+' → '+q.to+' · '+q.w+' wt · by '+q.by+(r.drill?'':' · '+tip(r,q)+'d')
function job(c,r,from){
  const to=c.pick(c.f.stops.filter(n=>n!==from)),w=1+c.rand(3)
  const gap=Math.abs(to-from)
  r.wait.push({from,to,w,name:work[from-1][w-1],fare:1+Math.ceil(gap/3)+(w===3?1:0),by:r.time+Math.abs(from-5)+gap+2+c.rand(5)})
}
function open(c,drill,charter){
  const f=c.f,k=f.crew
  const r=f.run={a:5,cars:[[],[]],wait:[],time:0,crew:k,drill,charter,
    cap:4+(k===0?1:0)+(f.rack?1:0),limit:(drill?14:18)+(k===1?4:0)+(f.bell?2:0),
    steam:14+(k===4?8:0)+(f.flue?4:0),fire:k===5?2:1,flip:k===3,delivered:0,earned:0,fast:0,express:0}
  if(drill){
    ;['a bargee and his infant','two cellarers','a fruit girl','the cake crew'].forEach((name,i)=>r.wait.push({from:i+1,to:5,name,w:[2,2,1,2][i],by:6+i*2,fare:2}))
    c.log('They lower a blue sheet down the shaft. Every two bells it takes another floor. Collect all four groups before the sheet reaches their feet. Bring everyone to 5.')
  }else{
    for(const n of f.stops)job(c,r,n)
    if(charter){
      r.wait.push({from:5,to:9,name:'the Fox supporters',w:3,by:6,fare:5,flag:true},
        {from:1,to:5,name:'the brewery dray',w:3,by:10,fare:6,flag:true},
        {from:9,to:1,name:'the losing side',w:2,by:17,fare:5,flag:true})
      c.log('Three charter tickets. Take the supporters up, the dray to the gallery and the losing side all the way down. The Firkin needs all three on time.')
    }else job(c,r,5)
    c.log('“Going up?” asks the first passenger. The second passenger would like a word with you too.')
  }
}
function end(c){
  const f=c.f,r=f.run
  f.run=null
  if(r.drill){
    if(r.delivered===4){
      c.give('coin',9);c.xp('heart',3)
      if(!c.done('ball:drill')){
        c.mark('drill','Above the blue line');c.give('ballBell')
      }
      c.log('You raise the blue sheet. There is real canal water at the foot of the shaft, glinting like oil. You hear the woman from the barge explain to the infant that this is how they’ll get out. Nine coin.')
    }else c.log('The sheet goes over the faces of the stand-ins. Nobody applauds. Tomorrow they will all be here to practise again.')
    return
  }
  const pay=Math.ceil(r.earned/2)
  if(pay)c.give('coin',pay)
  f.fares+=r.delivered
  f.record=Math.max(f.record,r.earned)
  c.log(r.delivered+' deliveries. '+r.fast+' on time. The house takes half the takings, rounding down. '+pay+' coin for you.')
  if(r.fast>=4){c.xp('craft',2);c.mark('line','A punctual service')}
  if(r.charter){
    if(r.express===3){
      c.mark('charter','The Firkin express')
      c.give('ballTicket')
      c.log('A woman in a fox mask punches three holes in your ticket and gives it back. “That’s good for a seat on the away coach. Tell them I sent you.”')
    }else c.log('The taproom cancel the rest of the booking. They’re willing to try again.')
  }
}
function arrive(c){
  const f=c.f,r=f.run
  for(let i=0;i<2;i++){
    const n=floor(r,i)
    for(const o of r.cars[i].filter(o=>o.to===n)){
      const value=tip(r,o)
      r.earned+=value;r.delivered++
      if(r.time<=o.by){r.fast++;if(o.flag)r.express++}
      c.log('At '+n+' you deliver '+o.name+(r.drill?'.':' · '+value+'d.'))
    }
    r.cars[i]=r.cars[i].filter(o=>o.to!==n)
    if(!r.drill&&f.stops.includes(n)&&!r.wait.some(o=>o.from===n)&&r.time<r.limit-1)job(c,r,n)
  }
  if(r.time>=r.limit||r.drill&&(r.delivered===4||r.wait.some(o=>r.time>o.by)))end(c)
}
function price(r,n){return (n-r.a)*(weight(r,0)-weight(r,1))}
function control(c,add){
  const f=c.f,r=f.run
  const local={hours:0,group:'Doors'}
  for(let i=0;i<2;i++){
    const n=floor(r,i)
    r.wait.forEach((o,k)=>{
      if(o.from!==n)return
      add('load'+i+'_'+k,'AB'[i]+' · Board '+o.name+' to '+o.to+' (#'+(k+1)+')',{...local,disabled:weight(r,i)+o.w>r.cap?'Too heavy':'',hint:route(r,o)},()=>{
        r.cars[i].push(o);r.wait.splice(k,1);c.log(spot(r,i))
      })
    })
    r.cars[i].forEach((o,k)=>{
      if(n===o.from)add('out'+i+'_'+k,'AB'[i]+' · Leave '+o.name+' (#'+(k+1)+')',{...local,hint:'Return to queue.'},()=>{
        r.cars[i].splice(k,1);r.wait.push(o);c.log(spot(r,i))
      })
    })
  }
  for(let n=1;n<=9;n++){
    if(n===r.a||!f.stops.includes(n)&&!f.stops.includes(10-n))continue
    const t=r.time+Math.abs(n-r.a),cost=price(r,n)
    const due=r.cars.flatMap((a,i)=>a.filter(o=>o.to===(i?10-n:n)))
    add('ride'+n,'A to '+n+' · B to '+(10-n),{hours:0,group:'Winch',
      hint:'Bell '+t+' · '+(r.steam-cost)+' steam left'+(due.length?' · Deliver '+due.map(o=>o.name).join(', '):''),
      disabled:t>r.limit?'After closing':cost>r.steam?'Fire the boiler or lighten the rising car':''},()=>{
      r.time=t;r.steam-=cost;r.a=n
      c.log('Bell '+t+'. A at '+n+', B at '+(10-n)+'. '+r.steam+' steam.');arrive(c)
    })
  }
  const help={group:'Shift',hours:0}
  if(r.fire>0)add('fire','Fire the boiler · '+r.fire+' left',{...help,hint:'+8 steam for one bell.'},()=>{
    r.fire--;r.steam+=8;r.time++;c.log('A bright roar. Bell '+r.time+'.');arrive(c)
  })
  if(r.flip)add('flip','Vey’s turntable',{...help,hint:'Swap the two loads now for free, once.'},()=>{
    r.flip=false;r.cars.reverse()
    c.log('Vey sets a key in a slot. The floors revolve. Everybody looks at their feet.');arrive(c)
  })
  add('stop','Close the lift',{...help,hint:r.drill?'End this drill.':'Collect '+Math.ceil(r.earned/2)+' coin. Leave unfinished journeys.'},()=>end(c))
}
export function liftScene(c){
  const f=c.f,r=f.run
  if(r)return [
    'Bell '+r.time+'/'+r.limit+' · '+r.steam+' steam · '+r.delivered+' delivered · '+(r.drill?'collect by deadline, all to 5':r.earned+'d'+(r.charter?' · '+r.express+'/3 charters':'')),
    spot(r,0)+'\n'+spot(r,1),
    'Queue · '+r.wait.slice().sort((a,b)=>a.from-b.from).map(o=>(o.flag?'★ ':'')+route(r,o)).join('\n'),
    'Stop to deliver. Each floor costs one bell. The weight difference costs steam going up and earns it when the heavier car descends.'+(r.drill?' Board each group by its listed bell.':' Late fares pay 1d.')
  ].join('\n\n')
  if(f.locks)return gateScene(f)
  return 'Open · '+f.stops.map(n=>n+' '+stops[n]).join(', ')+'. '+f.fares+' deliveries · record '+f.record+'d.\n\n'+(f.stops.length<3?'You need three open landings, including Wash, to carry passengers.':'Two cars hang on opposite ends of one rope. A at 1 puts B at 9. Start together on 5. The gallery pays half the takings, rounded up.')+(f.crew>=0?' '+aid[f.crew]:'')
}
export function liftActions(c,add){
  const f=c.f
  add('wash','Climb back to the laundry',{group:'Travel',hours:0,hint:'Keep your place.'},()=>{c.move('ballWash');c.log('You follow the rope into the light.')})
  if(f.run)return control(c,add)
  if(f.locks)gateActions(c,add)
  if(f.puzzle)return
  add('panel',f.locks?'Back to lift controls':'Release the landings',{hours:0},()=>{f.locks=!f.locks;c.log(f.locks?'You open the lock box.':'You take the brake in your right hand.')})
  if(!f.locks){
    if(f.stops.length>=3)add('shift','Run a passenger shift',{hours:3,hint:'Board any queue at your floor. Stop at the destination by the listed bell for full fare.'},()=>open(c,false,false))
    if(f.stops.length===9)add('drill','Run the flood drill',{hours:2,hint:'Four rescues against rising water. 9 coin for success.'},()=>open(c,true,false))
    if(f.stops.includes(1)&&f.stops.includes(9)&&(c.done('inn:coach')||f.fares>=5))add('charter','Take the Firkin charter',{hours:3,hint:'Carry three starred loads on time to earn an away ticket.'},()=>open(c,false,true))
    else add('plan','Read the Firkin booking',{hours:0,hint:'Needs 1 and 9, plus five deliveries or a coach trip at the Firkin.'},()=>c.log('The Fox and Firkin want to send their own supporters to the gallery. Get the Mud and Kites landings open and deliver five fares, or run their coach yourself.'))
    for(const i of f.friends)if(i!==f.crew)add('crew'+i,'Hire '+people[i].name,{group:'Crew',hours:0,hint:aid[i]+' Free until replaced.'},()=>{f.crew=i;c.log(aid[i])})
    if(f.crew>=0)add('solo','Work the lift alone',{group:'Crew',hours:0,hint:'Give your assistant the day off. Rehire them whenever you like.'},()=>{c.log(people[f.crew].name+' takes a paper and two plums and goes to sit by the well.');f.crew=-1})
    for(const [id,label,cost,hint] of [['rack','Extend both cars',{wood:1,rope:1},'+1 capacity each.'],['flue','Rivet a flue',{iron:1},'+4 starting steam.'],['bell','Muffle the bell',{cloth:1},'Two extra bells.']]){
      if(!f[id])add(id,label,{group:'Improvements',cost,hint},()=>{f[id]=true;c.log(label+'. '+hint)})
    }
  }
}
