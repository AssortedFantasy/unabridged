// Each action uses the same projection as the hint. A lifted pan
// escapes this tick of heat. Fresh pans start cooking immediately.
const food=['sponge','syrup','custard']
const orders=[
  ['The summer kite',[4,2,1],8,'A kite in the shape of an enormous wide-eyed lemon. The little girls from the oyster sheds can’t keep an ordinary kite up in this weather.',
    'It goes up fast. Clary hangs on to the string, paying it out with a furious concentration. Up comes a bevy of gulls. By the time the string goes slack every girl on the beach has had a piece and three of the gulls are walking home.'],
  ['Gaby’s last tooth',[5,4,2],7,'The old champion wants a cake she can eat with a straw. And a very small hard toffee for the tooth still sitting tight in its socket.',
    'The old lady makes a hole in the top and draws a long draught of custard. Then she parks the toffee precisely on the surviving tooth. The crack is heard in the oyster beds. “Got the bugger.” She pays you with the money she’d saved for the dentist.'],
  ['A slice of the moon',[6,4,3],7,'The night fishermen want to be able to see what they’re eating. Clary’s putting in a little shine from the back of a mackerel.',
    'Six slices of moon sitting on the water. A low boat slips between them. The rowers lean out on alternate sides, each scooping up a wedge in a battered tin dish. You can see their teeth from here.']
]
const newPan=n=>({n,p:[0,0,0],h:[0,0,0],t:0,ice:false})
const remaining=r=>orders[r.n][2]-r.t+(r.ice?2:0)
const info=r=>food.map((k,i)=>k+' '+(r.p[i]===3?'ready':r.h[i]+'/'+orders[r.n][1][i]+['',' warm',' hot'][r.p[i]])).join(' · ')
function project(r,i,k){
  const a={...r,t:r.t+1,p:r.p.slice()}
  if(i<3)a.p[i]=k
  a.h=r.h.map((v,j)=>v+a.p[j]%3)
  const burnt=a.h.findIndex((v,j)=>v>orders[a.n][1][j])
  const win=a.p.every(v=>v===3)
  const fail=burnt>=0?'Burns the '+food[burnt]:!win&&!remaining(a)?'Too late':''
  return {a,win,fail}
}
export function kitchenScene(c){
  const r=c.f.bake,[name,,,order]=orders[r.n]
  return name+' · '+order+'\n\n'+info(r)+'. '+remaining(r)+(remaining(r)===1?' beat':' beats')+' left. One pan per ring. Every beat adds 1 on warm and 2 on hot, including the pan just put down. Lift a pan exactly on target to stop it cooking.'
}
export function kitchen(c,add){
  const f=c.f,r=f.bake
  if(!r){
    orders.forEach(([title,target,t,job],n)=>{
      if(!f.served.includes(n))add('order'+n,'Bake '+title,{group:'Clary’s stove',hint:job+' '+t+' beats. '+target.join(' / ')+'.'},()=>{
        f.bake=newPan(n)
        c.log('Two iron rings over a coke fire. Clary hands you three pans, a very long spoon and a painting of the finished article.')
      })
    })
    if(f.served.length===3)add('picnic','Split a cake on the dunes',{group:'Clary’s stove',cost:{bread:1},hint:'Turn bread into two light rations for the road.'},()=>{
      c.give('seasideSlice',2)
      c.log('She saws a loaf in two and shows you how to draw a little sponge through the grain with the point of a knife. The crust breaks with a tiny hollow pop.')
    })
    return
  }
  const act=(i,k,label)=>{
    const {a,win,fail}=project(r,i,k)
    add('pan'+i+k,label,{hours:0,hint:info(a)+(fail?' · '+fail+' (restart)':win?' · serve':'')},()=>{
      if(fail){
        f.bake=newPan(r.n)
        c.log((fail==='Too late'?'A gull takes the waiting plate.':'A small delicious cloud drifts out to sea.')+' Clary quietly starts another batch.')
      }else if(win){
        f.served.push(r.n)
        c.log(orders[r.n][4])
        c.give('coin',[3,7,10][r.n])
        c.give('seasideSlice',2)
        c.log('Clary saves you two pieces for the road.')
        if(f.served.length===3){
          c.mark('oven','Kept both rings going at Clary’s')
          c.log('She gives you the key to the picnic cupboard. Bring bread whenever you need a cake.')
        }
        c.xp('craft',2)
        f.bake=null
      }else{f.bake=a;c.log(info(a)+'.')}
    })
  }
  for(const [i,name] of food.entries()){
    if(!r.p[i])for(const k of [1,2])if(!r.p.includes(k))act(i,k,'Start '+name+' · '+['','warm','hot'][k])
    if(r.p[i]!==3&&r.h[i]===orders[r.n][1][i])act(i,3,'Lift the '+name)
  }
  if(r.p.some(k=>k===1||k===2))act(3,0,'Stir for one beat')
  if(!r.ice&&c.has('seasideSnow'))add('cool','Pack ice around the plate',{group:'Extra time',hours:0,cost:{seasideSnow:1},hint:'Two more beats this attempt. No heat.'},()=>{
    r.ice=true;c.log('A little barrel of winter on a very hot stove.')
  })
  if(r.t)add('fresh','Start this order again',{group:'Stove',hours:0},()=>{f.bake=newPan(r.n);c.log('The gulls line up for the scraps.')})
  add('leaveFire','Hand back the pans',{group:'Stove',hours:0,hint:'Abandon this attempt.'},()=>{f.bake=null;c.log('Clary puts the lid over the coals.')})
}
