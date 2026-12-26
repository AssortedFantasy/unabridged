import {towns,houses,streetPlans} from './streets.mjs'
import {signed,meets,tip} from './gait.mjs'
import {walk,walkerScene,begin,yellow} from './walker.mjs'

// parishes[i] stores the house index that won that one permanent contract.
// The houses themselves return to the street and can take more work.
export const wardInit=()=>({
  walk:null,trials:[],paces:[],mementos:[],parishes:towns.map(()=>-1),
  stopsSeen:[],quickRoads:[],homes:[0,2,1],porch:-1,streetName:'Turnpike Row',streetTalk:false
})
const positions=['Rear','Centre','Front']
const weight=(h,m)=>h===7?m:houses[h][1]
const listing=(ids,m=2)=>ids.map((h,i)=>positions[i]+' '+houses[h][0]+' '+weight(h,m)).join(' · ')
const bias=(ids,m=2)=>weight(ids[2],m)-weight(ids[0],m)
const seated=w=>w.now.order||w.cargo.homes
const local=f=>f.parishes.slice(0,6).filter(id=>id>=0).length
const access=(c,i)=>i<=2||i===6&&c.items.machineTin&&c.done('machine:relief')||i<6&&local(c.f)>=2
const quick={hours:0,group:'Number Forty'}
function road(f,s=f.walk.now){
  const w=f.walk,r=towns[w.no],mass=bias(s.order||w.cargo.homes,s.mass)
  return {...r,bias:mass,wind:s.mirror?r.wind.map(x=>-x):r.wind,
    pace:r.pace+Number(w.cargo.homes.includes(1))+Number(f.parishes[0]===1),
    plan:!bias(w.cargo.homes)&&!s.mirror?streetPlans[w.no]:null}
}
export function wardScene(c){
  const f=c.f,w=f.walk
  if(w){
    if(w.kind==='test')return 'Return to the buckle works to finish the current survey.'
    return listing(seated(w),w.now.mass)+(w.now.mirror?' · wind reflected':'')+'\n'+walkerScene(c,road(f))
  }
  return f.streetName+' · '+local(f)+' of six local parishes open.\n'+listing(f.homes)+'. Cargo '+signed(bias(f.homes))+'.\n\n'+
    (f.porch>=0?'Choose a house for the '+positions[f.porch].toLowerCase()+'. A house already aboard will swap places.':
      'Carry at least one requested house. Award one permanent contract at the far end. Cargo adds front weight minus rear weight to the load. Swap houses during the crossing while balanced.'+
      (local(f)<2?' Two local contracts open the high roads.':''))
}
function settle(c,r,choice){
  const f=c.f,w=f.walk,s=w.now,i=w.no
  if(f.parishes[i]===-1){
    f.parishes[i]=choice[0]
    c.mark('street'+i,choice[1]);c.give('coin',8);c.xp('heart',2)
    c.log(choice[3]+' Eight coin for the house. You can now ride between Number Forty and '+c.place(r.at).name+'.')
    if(i===6){
      c.mark(choice[0]===6?'lesson':'mistakes',choice[1])
      c.log('The women go upstairs to show Sen how it’s done.')
    }
    if(w.cargo.homes.includes(2)){c.give('bread',5);c.log('Five loaves from the kitchen.')}
    if(w.cargo.homes.includes(4)){c.heal(c.maxHp);c.log('The surgery brings you back to full health.')}
    if(local(f)===3&&!f.keys){
      c.give('engineerKeys');f.keys=true;c.mark('keys','A front door in three parishes')
      c.log('Three little keys hung on a common ring. Run the teeth along your knuckles. For an instant the road in your head forks three ways.')
    }
    if(local(f)===6)c.log('All six local parishes have taken root. The old man has gone upstairs in Number Forty. He wants you to see the view.')
  }else c.log('The dogs know Marguerite even if she comes dressed in a different row of houses.')
  if(!f.stopsSeen.includes(i)&&s.calls.includes(r.extra)){
    f.stopsSeen.push(i);c.give('gem')
    c.log('You stop at the little shed marked '+r.extra+'. A glazier has put a cut stone aside as a present for the street.')
  }
  if(!f.quickRoads.includes(i)&&s.steps<=r.pace){
    f.quickRoads.push(i);c.give('iron');c.log('One bar of iron left in the wear allowance.')
  }
  f.walk=null
}
function moveHouses(c,add){
  const f=c.f,w=f.walk,s=w.now,h=seated(w),r=road(f),group='On the street'
  const move=(id,label,next,hint)=>{
    const nr=road(f,next)
    add('ward'+id,label,{group,hours:0,hint,disabled:tip(nr,next)},()=>{
      w.history.push([id,s])
      if(w.history.length>36)w.history.shift()
      w.now=next;c.log(label+'. '+hint)
    })
  }
  for(const [i,j] of [[0,1],[1,2],[0,2]]){
    const order=h.slice();order[i]=h[j];order[j]=h[i]
    if(bias(order,s.mass)===r.bias&&!h.includes(7))continue
    move('swap'+i+j,'Swap '+houses[h[i]][0]+' and '+houses[h[j]][0],{...s,order},'New cargo '+signed(bias(order,s.mass))+'.')
  }
  if(h.includes(7))for(const mass of [0,2,4])if(mass!==(s.mass??2))
    move('mass'+mass,'Set Traveller weight to '+mass,{...s,mass},'New cargo '+signed(bias(h,mass))+'.')
  if(h.includes(5)||f.parishes[3]===5)move('glass',s.mirror?'Restore ordinary wind':'Turn the wind round',{...s,mirror:!s.mirror},'Reverse every wind sign, including this position.')
  if(h.includes(3)||f.parishes[4]===3)for(const mark of [...r.stops,r.extra]){
    if(+mark.slice(1)===s.x&&!s.calls.includes(mark))move('ring'+mark,'Ring at '+mark,{...s,calls:s.calls.concat(mark)},'Make this call without stepping on its pin.')
  }
  if(meets(r,s)){
    if(f.parishes[w.no]>=0)add('landStreet','Bring the street home',{...yellow,hours:2},()=>settle(c,r))
    else for(const choice of r.choices){
      const [id,label,hint]=choice
      add('landHouse'+id,label,{group:'New parish',hours:2,hint:hint+' Permanent contract. The house itself comes back.',disabled:h.includes(id)?'':'No '+houses[id][0]+' aboard.'},()=>settle(c,r,choice))
    }
  }
  walk(c,add,r,null)
}
function prepare(c,add){
  const f=c.f,slot=f.porch
  if(slot<0){
    for(let i=0;i<3;i++)add('porch'+i,positions[i]+' · '+houses[f.homes[i]][0],{hours:0,group:'Arrange the houses',hint:houses[f.homes[i]][2]},()=>{
      f.porch=i;c.log('The wheels go under the house. Where do you want it?')
    })
    return
  }
  houses.forEach(([name,n,desc],i)=>{
    if(i===6&&!c.done('machine:sea0'))return
    if(i===7&&!(f.tube?.supper&&f.tube.charter==='road'))return
    if(f.homes[slot]===i)return
    const order=f.homes.slice(),j=order.indexOf(i)
    if(j!==-1)order[j]=order[slot]
    order[slot]=i
    add('home'+i,name+' · weight '+n,{...quick,hint:desc+' Cargo '+signed(bias(order))+'.'},()=>{
      f.homes=order;f.porch=-1;c.log('You put the '+name+' on its mark. '+desc)
    })
  })
  add('homeKeep','Cancel change',quick,()=>{f.porch=-1;c.log('The jacks come down.')})
}
function welcome(c,add){
  const f=c.f
  if(!f.streetTalk)add('houses','Call at Number Forty',{...quick,input:{label:'Name the moving street',initial:'Turnpike Row',limit:32}},answer=>{
    f.streetTalk=true;f.streetName=answer||'Turnpike Row'
    c.log('“There used to be a man in this house,” says the man in his socks. “Mowed the lawn. Helped out at church. Sensible sort of chap. Then he got it into his head to take his neighbours for a walk.”\n\nYou sit in the back garden watching the houses go by on little iron rollers. “I’m still the same man,” he says, as though he is not quite sure. You help him screw the plate marked '+f.streetName+' to the garden gate.')
  })
  add('houseRules','Read the moving orders',quick,()=>{
    c.log('Carry three houses, one per position. Front weight minus rear weight shifts the load on every step. Swap houses en route to get the balance you need. Kitto’s plans assume equal weights at the ends. For example, put the Smithy at the rear and the School at the front, with any other house in the middle.\n\nAt the far end give one house a permanent contract to open a parish. Only the staff move in. The house goes home with the street. Bring both contenders to leave your choice open. You can return for missed calls or pace medals.')
  })
  if(local(f)===6&&!f.roof)add('roof','Go upstairs in Number Forty',{hours:2},()=>{
    f.roof=true;c.give('engineerDoor')
    c.mark('roof','A street with a sea view')
    c.log('You put your head out of the skylight. The beast is gone. You are looking down on six small huddles of lights in fields of brown. A road of single lights leads from one to the next.\n\nKitto hands you his field glass. One of the lights has stopped to let its dog out. The houses have learnt to walk on their own.')
    c.log(!f.act?'“Do tell the assembly,” says the old man. “Before they go making any arrangements.”':
      f.proposals[1]===1?'Down in the plain you see the first houses of the old city flashing their windows in welcome. The little ones are on the last steep slope home.':
      f.proposals[1]===2?'At the halfway point a great knot of houses has collected to see the children cross safely between towns. A flying school waves the rest through.':
      'A house on wheels is showing a new little house how to take the pitch of the spine on a steep hill. The little one keeps falling over. It gets up.')
    c.log('The old man unscrews his front door and gives it to you. It fits in the palm of your hand. You can set it up at every parish to get home to Number Forty in an instant.')
  })
}
export function wardActions(c,add){
  const f=c.f,w=f.walk
  if(w){if(w.kind==='street')moveHouses(c,add);return}
  const editing=f.porch>=0
  if(!editing){
    welcome(c,add)
    towns.forEach((r,i)=>{
      if(!access(c,i))return
      const built=f.parishes[i]>=0
      const house=built?houses[f.parishes[i]][0]:r.choices.map(([id])=>houses[id][0]).join(' or ')
      const able=built||r.choices.some(([id])=>f.homes.includes(id))
      const hint=built?[f.stopsSeen.includes(i)?'Extra called.':'Extra '+r.extra+'.',f.quickRoads.includes(i)?'Pace won.':'Pace still open.'].join(' '):
        r.choices.map(([id,,benefit])=>houses[id][0]+': '+benefit).join(' ')
      add('district'+i,r.title+' · '+house,{hours:0,group:built?'Revisit':'New contracts',hint,disabled:able?'':'Carry '+house+'.'},()=>{
        f.walk=begin(i,'street',{homes:f.homes.slice()});c.log(r.scene)
      })
      if(built)add('rideWard'+i,'Ride to '+c.place(r.at).name,{group:'Parish services',hours:f.roof?0:1},()=>{
        c.move(r.at);c.log('Marguerite folds the steps out in '+r.title+'.')
      })
    })
  }
  prepare(c,add)
}

const indexes=Object.fromEntries(towns.map((t,i)=>[t.at,i]))
export function parish(c,add){
  const i=indexes[c.at]
  if(i===undefined||c.f.parishes[i]<0)return
  const h=c.f.parishes[i],group=towns[i].title
  add('rideBack','Ride to Number Forty',{hours:c.f.roof?0:1,group},()=>{
    c.move('engineerStreet');c.log('A moving doorstep meets your foot halfway.')
  })
  if(i===1&&h===2)add('ladle','Eat at the lock canteen',{group,hint:'Recover 8 health and take a loaf.'},()=>{
    c.heal(8);c.give('bread');c.log('Bread in the soup and a loaf in your pocket. The cook sends his love.')
  })
  if(i===1&&h===4)add('bathe','Take a blue tile bath',{group,hint:'Full health.'},()=>{
    c.heal(c.maxHp);c.log('In the round mirror over the taps you look a good deal younger.')
  })
  if(i===2&&h===3)add('splice','Splice the old ropes',{group,hint:'One coil of rope.'},()=>{
    c.give('rope');c.log('The young woman walks the length of the splice, backwards, to test it.')
  })
  if(i===4&&h===4)add('sickStar','Take a little starlight',{group,hint:'Three measures of lamp oil.'},()=>{
    c.give('oil',3);c.log('A row of bright spots swims on the surface of the oil. The janitor covers the jar with a clean cloth.')
  })
  if(i===5&&h===2)add('preserve','Put summer by',{group,cost:{herb:2},hint:'Bake three loaves.'},()=>{
    c.give('bread',3);c.log('You slice the day thin and lay it between the layers of dough.')
  })
}
