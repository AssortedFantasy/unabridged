// A calf swims one lane-change behind the pilot. Keep every field on r
// scalar so a steering preview cannot change the calf on the live raft.
// :school is the nursery milestone; :freeSong opens an optional Rill route.
import {lanes,gain} from './field.mjs'
const mouths=['reed','shell','fly']
const keys=['rise','sink','level']
const food=['reeds (+1)','shellfish (−1)','flies (0)']
const breed=['Willow ray','Iron ray','Coal ray','Reef choir']
const favor=[
  'Hungry snails make shells instead of breaking roots.',
  'Stoats without prey sleep curled round the anchor. Keep them without bites.',
  'Spend one bee amber automatically for four fullness when you would starve.',
  'The choir carries the pasture over two lanes at will. Feed a calf without moving by singing.'
]
const depthNames=['The milk sea','Winter in the shaft','The mouth of the pound']
export const podState=()=>({nursery:0,wards:['','','',''],guideRay:-1,freeSong:false,reef:0,wild:0})
export function guideText(f){
  if(f.guideRay<0)return ''
  return f.wards[f.guideRay]+' · '+favor[f.guideRay]
}
const shoal=(r,n)=>{
  const i=(n+Math.floor(n/3)+r.seed)%3
  const j=(i+(n%2?2:1))%3
  return [i,j,3-i-j]
}
const meadow=(r,n)=>shoal(r,n).map(i=>food[i]).join(' / ')
function glider(r){
  const k=Math.max(...keys.map(a=>r[a]))
  if(r.rise===r.sink&&r.rise===r.level)return 3
  return keys.findIndex(a=>r[a]===k)
}
function partial(r){
  return 'lift '+r.lift+'/5 · meals '+(r.rise+r.sink+r.level)+'/8 · songs '+r.songs+' · line '+r.strands+'/3'
}
function pattern(r){
  return r.tune.split('').map(i=>mouths[+i]).join('–')||'silent'
}
export function calfInfo(r){
  if(!r.nurse)return ''
  const n=r.ring+1
  const aside=r.pool===1?'At supper the cold takes one lift unless the calf eats flies.':r.pool===2?'The pound takes a strand at supper without a song.':'Sing with three different meals in a row to regain roots and line.'
  return [
    depthNames[r.pool]+' · '+r.child+' · '+partial(r)+'. Last meals '+pattern(r)+'.',
    'Reeds '+r.rise+' / shellfish '+r.sink+' / flies '+r.level+'. '+aside,
    'Move and feed from '+lanes[r.lane]+' · '+(r.bait>=0?food[r.bait]:food[shoal(r,n)[r.lane]])+(r.bait>=0?'. Lure set, even if you stay.':'. Stay to skip and centre.')+
      (n%12?' At '+(n+1)+' · '+meadow(r,n+1)+'.':'')
  ].join(' ')
}
// The pre-cross callback is also used for forecasts. A thrown line costs
// no health. The calf rejoins the older shoal and the run can continue.
export function nursingStep(old,lane){
  const n=old.ring+1,stay=lane===old.lane
  const meal=old.bait>=0?old.bait:shoal(old,n)[old.lane]
  return (r,hit,notes)=>{
    let song=false
    const feed=!stay||old.bait>=0
    r.bait=-1
    if(!feed){
      r.lift+=Math.sign(3-r.lift)
      r.tune=''
      notes.push('The little ray shelters in the wake and rights itself.')
    }else{
      r[keys[meal]]++
      r.tune=(r.tune+meal).slice(-3)
      r.lift+=[1,-1,0][meal]
      if(meal===0)gain(r,'grass',2)
      if(meal===1)r.shell++
      if(meal===2)gain(r,'belly',2)
      if(new Set(r.tune).size===3){
        song=true
        r.songs++
        r.strands=Math.min(3,r.strands+1)
        gain(r,'root',2)
        notes.push('Three notes in the water. Something as big as a hill rolls over in answer. +2 roots and a strand.')
      }
      if(r.tune==='000'){gain(r,'herd',2);notes.push('The reeds are heavy with eggs. Two snails.') }
      if(r.tune==='111'){r.gold+=2;notes.push('A vein of amber under the shell bed. Two pieces.')}
      if(r.tune==='222'){gain(r,'grass',3);notes.push('A thousand wings carrying seed. Three clover.')}
    }
    if(r.pool===1&&n%3===0&&(!feed||meal!==2)){
      r.lift--
      notes.push('Hoarfrost on its back. It drops a fathom.')
    }
    if(r.pool===2&&n%3===0&&!song){
      r.strands--
      notes.push('A weight comes up from underneath. One strand snaps in the jaws of the pound.')
    }
    if(r.lift>5||r.lift<1){
      r.strands--
      r.lift=3
      notes.push('At the end of its tether the calf jerks hard enough to part a strand.')
    }
    r.report=(feed?mouths[meal]:'skip')+(song?' · song':'')+' · '+partial(r)+'.'
    if(r.strands<=0){
      r.nurse=false
      r.report='Line parts. Lose this calf.'
      notes.push('A broad fin scoops the little ray away. It will go with the wild school now.')
    }
  }
}
export function broodJobs(c,job){
  const r=c.f.r
  if(!r.nurse)return
  const bait=(i,label,hint,k,count)=>job('lure'+i,label,hint+' Feed even while staying in this lane.',()=>{
    r[k]-=count;r.bait=i
    c.log('The calf comes to your hand. It will take '+food[i]+' this ring.')
  })
  if(r.grass>=3)bait(0,'Bunch reeds','−3 clover. Force reeds (+1 lift).','grass',3)
  if(r.shell>=2)bait(1,'Crack a mussel bed','−2 shells. Force shellfish (−1 lift).','shell',2)
  if(r.gold)bait(2,'Light a fly trap','−1 amber. Force flies (level).','gold',1)
  if(r.escort===3)job('chorus','Sing with the reef','Feed the current lane even if you stay.',()=>{r.bait=shoal(r,r.ring+1)[r.lane]})
}
const lore='Move to another lane and the calf eats from the one you left. Hold the lane to skip a meal, break the tune and move one lift toward centre. A lure forces a meal even if you stay.\n\nReeds raise lift and give two clover, shellfish lower lift and give one shell, flies hold lift and give two fullness. Outside 1–5 a strand breaks and lift resets to 3. Lose all three strands and the calf goes wild.\n\nThree different meals in a row make a song, restoring two roots and one strand. Sequences overlap. Three of a kind bring extra cargo. Reach the town with eight meals to raise a companion or let it go free. Equal numbers of all three grow a reef choir.'
export function explain(c,add){
  add('lullaby','How to raise a hornray',{hours:0,group:'The nursery'},()=>c.log(lore))
}
export function startPool(c,pool,name){
  const r=c.f.r
  Object.assign(r,{pool,nurse:true,child:name||'Minnow',lift:3,strands:3,rise:0,sink:0,level:0,songs:0,bait:-1,tune:'',race:false,task:'',pending:false})
  c.move('hungerpitFall')
  c.log([
    'Its entire body is translucent. When it eats, the shoots make a tiny green tree between the wings.',
    'The milk sea has frozen over. The calf’s first act is to knock its head on the ice. It looks up, reproachfully.',
    'The pound is almost the size of the pit. It breathes through a ring of pale holes in the gum. The nurserymen have cut off their bells and put felt in the rowlocks.'
  ][pool]+'\n\nYou have twelve rings. Move to feed from the lane you leave. Aim for eight meals. Keep lift in 1–5.')
}
export function settle(c){
  const r=c.f.r
  if(!r.nurse)return
  r.nurse=false
  if(r.rise+r.sink+r.level<8){
    c.log('The young ray is still small enough to ride under a sleeve. The town takes it in for another season.')
    return
  }
  r.pending=true
  c.log('You return to the town under your own small patch of sky. The speck you held in your hand has grown wings big enough to keep the rain off a street. A '+breed[glider(r)]+'.')
}
function pledge(c,wild){
  const f=c.f,r=f.r,k=glider(r)
  r.pending=false
  f.nursery++
  c.xp('heart',3)
  c.mark('school','Brought a young hornray to maturity')
  if(r.pool===2&&r.songs>=4){
    f.freeSong=true
    c.mark('freeSong','Put the pound to sleep')
    c.give('hungerpitConch')
    c.log('Down below, the immense jaws of the pound go slack at last. A dark sea goes pouring out of its throat. They have heard you singing all the way up at Rill. You bring back a trumpet the length of your arm.')
  }
  if(wild){
    f.wild++
    f.reef|=1<<k
    c.mark('shoal','Founded a wild nursery')
    c.log('You put the end of the line into the young ray’s mouth. It chews a long time before understanding. Then it is gone. The first wild children will visit the pasture every fourth ring in the deep.')
  }else{
    const last=f.wards[k]
    f.wards[k]=r.child
    f.guideRay=k
    c.log(r.child+' takes the other end of the line and holds it very still. At the rim you can call a companion to every new expedition. '+favor[k]+(last?' '+last+' goes to graze with the old ones.':''))
  }
}
// Free schools become permanent landmarks. Cashing a nursery raft before
// deciding its ward is allowed. The animal stays with the town.
export function poolChoices(c,add){
  const f=c.f,r=f.r
  if(r.pending){
    const k=glider(r)
    add('keepCalf','Call '+r.child+' to the Shears',{hint:breed[k]+'. '+favor[k]+(f.wards[k]?' Relieve '+f.wards[k]+'.':'')},()=>pledge(c,false))
    add('wildCalf','Let '+r.child+' follow the wild school',{hint:'Every fourth deep ring, permanently gain '+['two clover','a shell','two fullness','one root'][k]+'. Once per breed.'},()=>pledge(c,true))
    return
  }
  for(const [i,hint] of [
    'The calf follows you from lane to lane. Eight meals in twelve rings.',
    'At supper lose one lift unless the calf eats flies.',
    'The pound bites through one strand each supper without a song. Sing four to put it to sleep.'
  ].entries()){
    if(i>0&&f.nursery<i)continue
    add('pool'+i,'Enter '+depthNames[i].toLowerCase(),{group:'The nursery',hint,input:{label:'Name the calf',initial:['Minnow','Butter','Barley'][i],limit:24}},name=>startPool(c,i,name))
  }
  explain(c,add)
}
export function guides(c,add){
  const f=c.f
  for(let k=0;k<4;k++)if(f.wards[k]&&f.guideRay!==k){
    add('guide'+k,'Whistle for '+f.wards[k],{hours:0,group:'Deep companions',hint:favor[k]},()=>{
      f.guideRay=k;c.log(guideText(f))
    })
  }
  if(f.guideRay>=0)add('alone','Send the guide out to graze',{hours:0,group:'Deep companions',hint:'Travel without a ray until you call another.'},()=>{
    f.guideRay=-1;c.log('A shadow slips off the field and pours over the edge.')
  })
}
