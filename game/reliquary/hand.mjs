// The previews and actual turns share this simulation. No context or RNG in here.
// A finger acts at each point left by its predecessor. Damage resolves immediately,
// so a second Needle can find a different target under the wreckage of the first.
export const fingers={
  needle:['Needle','Fly to the next body or end wall. Hit for 2.'],
  knuckle:['Knuckle','Hit here for 1, shove 3, follow the victim. Collisions hurt both for 2.'],
  skip:['Skip','Jump 3 spaces through anything. Turn around on each bounce off a wall.'],
  nail:['Nail','Hit for 1. Pin the next action, or stop you firing next turn. One turn of immunity follows.'],
  hook:['Hook','Fly to the next body and pull it 4 spaces back. Follow it.'],
  eye:['Eye','Land on the furthest other body ahead, or the wall. Hit for 1.'],
  cuff:['Cuff','Hit everything here and one space either side for 3, even the shooter.'],
  twin:['Twin','Send the rest of the chain both ways from here. +1 heat.'],
  gust:['Gust','Shove each body ahead 2, furthest first. Collisions hurt both for 2.'],
  salt:['Salt','Leave a mine here. Anyone arriving sets it off for 4, with 2 to neighbours.'],
  thumb:['Thumb','Trade places with this body or empty space. Keep working at the old target site.'],
  ink:['Ink','Repeat the last finger including its heat. As the first finger, cancel the shot.'],
  joint:['Joint','Start again from the shooter, facing the same way. Raise a 2-point shield.'],
  coal:['Coal','Add 2 to each later blow this shot. Pay 2 shell once.'],
  kiss:['Kiss','Repair this body by 3. If the space is empty, repair yourself by 1. +1 heat.'],
  rasp:['Rasp','Saw through everyone ahead for 1. End at the wall facing back.'],
  pearl:['Pearl','Later fingers ignore patients, powder and tills when looking ahead. Splash and collisions still hurt them.'],
  spark:['Spark','Strike here for 2 per heat in your hand, then vent fully. Even a copy uses your heat.'],
  lamb:['Lamb','Build a 2-shell decoy here if empty. Sentries aim for decoys first.'],
  writ:['Writ','Aim a sentry’s next attack at a fellow sentry, if any remain. Sweeps still hit everyone. +1 heat.'],
}
export const name=k=>fingers[k][0]
export const chain=hand=>hand.map(name).join(' → ')||'empty hand'
export const end=11

// Name, shell, disposition, player-facing rule. Friends act after the player.
export const bodies={
  self:['You',15,0,''],
  dog:['Hound',4,-1,'Runs 2. Bites for 3 if it starts beside you.'],
  lead:['Porter',7,-1,'Advances 1. Punches for 4 and shoves 2 from next door.'],
  shoe:['Tap shoe',3,-1,'Slides 3. Kicks for 2 even after moving.'],
  dart:['Bow',4,-1,'Every even turn fires a Needle at the first body in your direction.'],
  long:['Stilt',5,-1,'Odd turns back away 2, even turns shoot for 4 through cover.'],
  maid:['Dresser',4,-1,'Repairs the most damaged sentry for 3, otherwise takes one step and stabs for 2.'],
  salt:['Miner',6,-1,'Retreats 2, leaving a mine behind. At the wall, fires a Hook then a Knuckle.'],
  copy:['Tracing hand',10,-1,'Every even turn fires the hand you currently wear, without overheating.'],
  gun:['Gun carriage',12,-1,'Every third turn rakes the whole lane for 4 except its own space. Otherwise backs away 1.'],
  fist:['Bell ringer',15,-1,'Alternates a Hook and a 4-point swing within 2 spaces. Shoves anyone struck 4.'],
  sentry:['Arm',8,-1,'Fires its listed fingers on even turns.'],
  helm:['Visor',6,-1,'Ignores finger blows facing right. Collision, vents and punches work. Walks 1 or stabs for 4.'],
  barb:['Urchin',5,-1,'Each finger hit draws 2 shell from the shooter, even a killing hit. Rolls 2 or bites for 3.'],
  jar:['Powder',1,0,'Bursts for 4 within two spaces.'],
  bed:['Bed',2,0,'Bring this patient up by clearing the lane with the bed intact.'],
  pot:['Till',2,0,'Break for 2 slip or pick the lock from next door for 6 coin. Clear the lane and ride the lift to keep the proceeds.'],
  lamb:['Decoy',2,0,'Draws sentry aim, even through cover.'],
  ally:['Attendant',6,1,'Fires its listed fingers every even turn toward the nearest sentry.'],
  cart:['Stretcher',8,1,'Walks right 1 each turn. Must reach 11 intact.'],
}
export const spawn=(k,x,extra={})=>({k,x,h:bodies[k][1],max:bodies[k][1],...extra})
export const title=a=>a.witness||bodies[a.k][0]
const place=(b,x)=>b.a.find(a=>a.h>0&&a.x===x)
const dist=(a,x)=>Math.abs(a.x-x)
export const bad=a=>a.h>0&&bodies[a.k][2]<0
const byPosition=b=>b.a.filter(a=>a.h>0).sort((a,z)=>a.x-z.x)
const valid=x=>x>=1&&x<=end
const note=(b,s)=>b.events.push(s)
const repair=(a,n)=>{a.h=Math.min(a.max,a.h+n)}
function strike(b,a,n){
  if(!a||a.h<=0)return
  if(a.shield){const k=Math.min(n,a.shield);n-=k;a.shield-=k}
  if(!n)return
  a.h=Math.max(0,a.h-n)
  if(a.h)return
  note(b,title(a)+' broke at '+a.x+'.')
  if(a.k==='jar'){
    for(const z of byPosition(b))if(dist(z,a.x)<=2)strike(b,z,4)
  }
  if(a.k==='bed')b.lost++
  if(a.k==='pot')b.loot+=2
}
function land(b,a){
  if(a.h<=0||!b.mines.includes(a.x))return
  b.mines=b.mines.filter(x=>x!==a.x)
  note(b,'Mine at '+a.x+'.')
  for(const z of byPosition(b))if(dist(z,a.x)<=1)strike(b,z,z===a?4:2)
}
function step(b,a,d,n,force=false){
  if(!d)return
  for(let i=0;i<n&&a.h>0;i++){
    const x=a.x+d,z=place(b,x)
    if(!valid(x)||z){
      if(force){strike(b,a,2);strike(b,z,2)}
      break
    }
    a.x=x;land(b,a)
  }
}
const safe=a=>['bed','jar','pot'].includes(a.k)
function fire(b,actor,d,hand){
  const origin=actor.k==='self'&&b.aim>=0?b.dogs[b.aim].x:actor.x
  let cursors=[{x:origin,d}],prev='',bonus=0,quiet=false
  const heat=n=>{if(actor.k==='self')b.heat+=n}
  if(actor.k==='self')heat(1)
  for(let key of hand){
    if(key==='ink')key=prev
    if(!key||actor.h<=0)break
    prev=key
    if(['twin','kiss','writ'].includes(key))heat(1)
    if(key==='coal'){strike(b,actor,2);bonus+=2;continue}
    if(key==='pearl'){quiet=true;continue}
    if(key==='twin'){
      cursors=cursors.flatMap(p=>[p,{x:p.x,d:-p.d}])
      continue
    }
    for(const p of cursors){
      if(actor.h<=0)break
      const ahead=byPosition(b).filter(a=>(a.x-p.x)*p.d>0&&!(quiet&&safe(a)))
      if(p.d<0)ahead.reverse()
      const wall=p.d>0?end:1
      const target=place(b,p.x)
      const hit=(a,n)=>{
        if(!a||!a.h||a.k==='helm'&&p.d===1)return
        strike(b,a,n+bonus)
        if(a.k==='barb'&&a!==actor&&n+bonus>0)strike(b,actor,2)
      }
      switch(key){
        case 'skip':
          for(let i=0;i<3;i++){
            if(!valid(p.x+p.d))p.d*=-1
            p.x+=p.d
          }
          break
        case 'eye':
        case 'needle':
        case 'hook':{
          const a=key==='eye'?ahead.at(-1):ahead[0]
          if(a&&key==='hook')step(b,a,-p.d,4,true)
          else hit(a,key==='eye'?1:2)
          p.x=a?.x??wall
          break
        }
        case 'knuckle':
          if(target){hit(target,1);step(b,target,p.d,3,true);p.x=target.x}
          break
        case 'nail':
          if(target){hit(target,1);if(!target.immune)target.pinned=true}
          break
        case 'gust':
          for(const a of ahead.reverse())step(b,a,p.d,2,true)
          break
        case 'cuff':
          for(const a of byPosition(b))if(dist(a,p.x)<=1)hit(a,3)
          break
        case 'thumb':{
          const x=actor.x
          actor.x=p.x
          if(target&&target!==actor){target.x=x;land(b,target)}
          land(b,actor)
          break
        }
        case 'salt':
          if(!b.mines.includes(p.x))b.mines.push(p.x)
          break
        case 'joint':
          p.x=actor.x
          actor.shield=(actor.shield||0)+2
          break
        case 'kiss':
          repair(target||actor,target?3:1)
          break
        case 'rasp':
          for(const a of ahead)hit(a,1)
          p.x=wall;p.d*=-1
          break
        case 'spark':
          hit(target,2*b.heat)
          b.heat=0
          break
        case 'lamb':
          if(!target){const a=spawn('lamb',p.x);b.a.push(a);land(b,a)}
          break
        case 'writ':
          if(target&&bad(target))target.turned=true
          break
      }
    }
  }
}

function choose(b,a){
  const nearest=arr=>arr.sort((v,w)=>dist(v,a.x)-dist(w,a.x)||v.x-w.x)[0]
  if(a.k==='ally'||a.turned){
    const friend=nearest(b.a.filter(v=>v!==a&&bad(v)))
    if(friend||a.k==='ally')return friend
  }
  return nearest(b.a.filter(v=>v.h&&v.k==='lamb'))||
    nearest(b.a.filter(v=>v.h&&['cart','ally','self'].includes(v.k)))
}
function act(b,a,hand){
  if(a.h<=0)return
  a.immune=!!a.pinned
  if(a.pinned){a.pinned=false;return}
  if(a.k==='cart'){step(b,a,1,1);return}
  const z=choose(b,a)
  if(!z)return
  const d=Math.sign(z.x-a.x),near=dist(a,z.x)<=1,even=b.turn%2===0
  const walk=n=>step(b,a,d,n)
  const shoot=h=>{a.turned=false;fire(b,a,d,h)}
  switch(a.k){
    case 'helm':
      if(near){strike(b,z,4);a.turned=false}else walk(1)
      break
    case 'barb':
    case 'dog':
      if(near){strike(b,z,3);a.turned=false}else walk(2)
      break
    case 'lead':
      if(near){strike(b,z,4);step(b,z,d,2,true);a.turned=false}else walk(1)
      break
    case 'maid':{
      const patient=!a.turned&&b.a.filter(v=>bad(v)&&v!==a&&v.h<v.max).sort((x,y)=>(y.max-y.h)-(x.max-x.h))[0]
      if(patient){repair(patient,3);break}
      walk(1)
      if(a.h&&dist(a,z.x)<=1){strike(b,z,2);a.turned=false}
      break
    }
    case 'shoe':
      walk(3)
      if(a.h&&dist(a,z.x)<=1){strike(b,z,2);a.turned=false}
      break
    case 'long':
      if(even){strike(b,z,4);a.turned=false}else step(b,a,-d,2)
      break
    case 'salt':
      if(valid(a.x-d)&&!place(b,a.x-d)){
        if(!b.mines.includes(a.x))b.mines.push(a.x)
        step(b,a,-d,2)
      }else shoot(['hook','knuckle'])
      break
    case 'dart':if(even)shoot(['needle']);break
    case 'copy':if(even)shoot(hand);break
    case 'ally':
    case 'sentry':if(even)shoot(a.hand);break
    case 'gun':
      if(b.turn%3===0){
        a.turned=false
        for(const v of byPosition(b))if(v!==a)strike(b,v,4)
      }else step(b,a,-d,1)
      break
    case 'fist':
      if(!even)shoot(['hook'])
      else for(const v of byPosition(b))if(a.h&&v!==a&&dist(v,a.x)<=2){
        a.turned=false;strike(b,v,4);step(b,v,Math.sign(v.x-a.x),4,true)
      }
      break
  }
}

// board.a[0] always identifies the player's clay shell, even in a loss preview.
export function resolve(current,cmd,hand){
  const b=structuredClone(current),you=b.a[0]
  b.events=[];b.turn++
  you.immune=!!you.pinned;you.pinned=false
  for(const a of b.a)a.shield=0
  const d=cmd.endsWith('L')?-1:1
  if(cmd.startsWith('fire'))fire(b,you,d,hand)
  else{
    b.heat=Math.max(0,b.heat-2)
    if(cmd.startsWith('step'))step(b,you,d,1)
    if(cmd.startsWith('run'))step(b,you,d,3)
    if(cmd.startsWith('swap')){
      const a=place(b,you.x+d)
      a.x=you.x;you.x+=d;land(b,a);land(b,you)
    }
    if(cmd.startsWith('dog')){
      const dog=b.dogs[+cmd.at(-1)],target=place(b,dog.x)
      if(cmd.startsWith('dogLift')){
        if(target.k==='bed'){b.saved++;note(b,'A bed goes up into the rafters.')}
        else {dog.cargo={...target};note(b,'The dog lifts '+title(target)+'.')}
        target.h=0
      }
      if(cmd.startsWith('dogDrop')){
        const a=dog.cargo
        dog.cargo=null;a.x=dog.x;b.a.push(a);land(b,a)
        note(b,'A delivery at '+dog.x+'.')
      }
      if(cmd.startsWith('dogGate')){
        const cart=b.a.find(a=>a.k==='cart')
        b.hinge=false
        cart.x=dog.x;land(b,cart)
        note(b,'The stretcher folds up and comes out of a little red door at '+dog.x+'.')
      }
    }
    if(cmd.startsWith('pick')){
      place(b,you.x+d).h=0
      b.purse=6
      note(b,'You lick the keyhole. The little tooth inside your tongue turns a quarter circle. Six pennies drop into your mouth.')
    }
    if(cmd.startsWith('jab')){
      const a=place(b,you.x+d)
      if(a){strike(b,a,2);step(b,a,d,1,true)}
    }
    if(cmd==='brace'){you.shield=2;b.heat=0}
    if(cmd==='statement'){
      const witness=b.a.find(a=>a.witness)
      witness.h=0;b.taken=true
      note(b,witness.witness+' presses a thumb into the wax and steps out.')
    }
  }
  for(const a of b.a.slice(1))if(bodies[a.k][2]!==0&&you.h>0)act(b,a,hand)
  if(b.turn%2===0){
    for(const a of byPosition(b))if(b.vents.includes(a.x))strike(b,a,3)
  }
  if(b.turn>b.limit){
    note(b,'The kiln closes. −4 shell.')
    you.h=Math.max(0,you.h-4)
  }
  for(const dog of b.dogs||[]){
    if(!valid(dog.x+dog.d))dog.d*=-1
    dog.x+=dog.d*2
  }
  const cart=b.a.find(a=>a.k==='cart')
  b.win=cart?cart.x===end:!b.a.some(bad)
  b.fail=!you.h||!!cart&&!cart.h
  b.a=b.a.filter(a=>a===you||a.h>0)
  return b
}

export function line(b){
  return Array.from({length:end},(_,i)=>{
    const x=i+1,a=place(b,x),floor=(b.vents.includes(x)?' vent':'')+(b.mines.includes(x)?' mine':'')
    return a||floor?x+(a?' '+title(a)+' '+a.h+(a.turned?' bound':'')+(a.pinned?' pinned':''):'')+floor:''
  }).filter(Boolean).join(' · ')
}
export function intent(a,b){
  const k=a.k,t=b.turn+1
  if(a.pinned)return 'pinned'
  const z=choose(b,a)
  if(!z)return 'idle'
  const target=' → '+title(z)
  if(['dart','ally','sentry','copy'].includes(k))return t%2?'load':'fire'+target
  if(k==='gun')return t%3?'retreat':'sweep all'
  if(k==='fist')return t%2?'hook'+target:'swing'
  if(k==='long')return t%2?'retreat':'fire'+target
  if(k==='maid'&&b.a.some(v=>bad(v)&&v!==a&&v.h<v.max)&&!a.turned)return 'mend'
  if(k==='salt')return 'mine or hook'
  return (dist(a,z.x)===1?'strike':'advance')+target
}
export function preview(old,b){
  const a=old.a[0],z=b.a[0]
  const harm=ar=>ar.a.reduce((n,v)=>n+(bad(v)?v.h:0),0)
  const dmg=harm(old)-harm(b)
  const diff=z.h-a.h
  const cart=b.a.find(v=>v.k==='cart')
  return [b.fail?'Breaks!':b.win?'Clear!':'',diff?'Shell '+(diff>0?'+':'')+diff:'',a.x!==z.x?'to '+z.x:'',
    dmg>0?'foes −'+dmg:dmg<0?'foes +'+(-dmg):'',b.lost>old.lost?'bed lost':'',
    b.loot>old.loot?'till +2':'',b.purse&&!old.purse?'till +6 coin':'',cart?'stretcher '+cart.h+' at '+cart.x:'','heat '+b.heat].filter(Boolean).join(' · ')
}
