import {foot,ids,site,beats,spring,height,next,water,supplies} from './land.mjs'

export const climbInit=()=>({known:[],whole:[],line:-1,started:false,water:0,skin:false,hoist:false})

const ride=[
  'The stone fills with the deep tolling of a copper pot. A back like a barn roof comes up under your feet. You climb between two folds of hide.',
  'Two hooked claws close round the wall. You put an arm through the crook of the nearer one. It smells horribly of fish.',
  'A wing comes down so hard you can taste the dust through your scarf. You throw yourself flat in the trough behind the leading edge.',
]
const summit=[
  'The bell cow stops at the lip of the world. She has a hundred copper pipes down her neck and she blows them all. Down at the foot of the wall a little voice answers. She has come this far without her calf.',
  'The great hunter bends to crop the small pale flowers of the cliffs. They pour out of the slits in its jaw. In the fine mesh between its teeth one plump golden bee kicks and kicks.',
  'This high above the ground, you can see the mark of the fire that killed the birds. It goes clear across the country and out to sea. Under your hand a little egg rolls out of the feathers, into a pouch of warm skin.',
]
const trophies=['fossilPad','fossilFile','fossilCape']
const calls=['gather the two bells','bait the hunter','carry the swarm']
function arrive(c,i){
  const f=c.f
  c.move(ids[i])
  if(!f.known.includes(i)){
    f.known.push(i)
    if(i>=12&&!c.done('fossil:top')){
      c.mark('top','Rode a footprint to the top of the Running Wall')
      c.log('You draw level with the clouds. From here the entire wall looks like a plain at your feet. Three gullies full of animals, frozen in the act of running. A low bank of fire coming up behind. With the first drops of rain they will run again.')
    }
  }
}
function climb(c,i,k){
  const f=c.f,j=next(i,k)
  f.water-=water(i,k)
  f.line=i<0||f.line===k?k:-1
  c.log(ride[k]+' One stride to '+site(j)+'.')
  arrive(c,j)
  if(height(j)===5&&f.line>=0&&!f.whole.includes(k)){
    f.whole.push(k); c.give(trophies[k]); c.xp('wild',3)
    c.mark('line'+k,'Followed the entire '+beats[k]+' track')
    c.log(summit[k]+'\n\nA thin flake of the cast stays with you. You can '+calls[k]+' once each migration.')
  }
}
export function climbScene(c){
  const f=c.f,i=ids.indexOf(c.at)
  if(!f.started)return '“Mind your head.” An enormous black foot flashes past your ear. A muddy print high on the wall begins to drain.'
  if(c.at===foot&&f.hoist)return 'Return to a pegged ledge with a full skin. This breaks a continuous track. Next landings are in Bell, Shears, Kite order.'
  const line=f.line<0?'':f.whole.includes(f.line)?' · '+beats[f.line]+' track complete':' · '+beats[f.line]+' track '+height(i)+'/5'
  const detail=c.at===foot?'Follow one kind of track all five strides from the foot without using the basket to learn its call. Springs refill your water.'+(!f.ready?' The two halves of the house stand on eastern ledges 2 and 4.':''):''
  return [(i<0?'At the foot':'Terrace '+height(i)+'/5'+(spring(i)?' · spring':''))+' · water '+f.water+'/'+Math.max(f.water,supplies(c))+line,detail].filter(Boolean).join('. ')
}

export function climbActions(c,add){
  const i=ids.indexOf(c.at),f=c.f,cap=supplies(c)
  if(!f.started){
    add('meet','Take a water skin from the sawyer',{hours:0,hint:'Ride wet tracks up the cliff. Rappel back at any time.'},()=>{
      f.started=true; f.water=cap
      c.log('“Marit,” she says. Her hand is dry and hard as a hoof. “Give a print some water and the beast will take the next step. They ran across here when all this was flat. There’s a bell cow, a thing we call the shears and a big black kite.”\n\n“I’m looking for our Tab. Fourteen, curly hair, one bare foot. He was in the house when they blew the seam. If you see him will you tell him I’m down here?”')
    })
    return
  }
  if(i<0&&f.hoist){
    add('close','Step out of the basket',{hours:0},()=>{f.hoist=false;c.log('The brake bites.')})
    for(const j of [...f.known].sort((a,b)=>a-b)){
      add('hoist'+j,'Up to '+site(j),{group:'Basket · '+height(j),hint:(f.studies.includes(j)?'Studied':'Unstudied')+' · '+(spring(j)?'spring · ':'')+(j<12?'Next landings '+beats.map((_,k)=>site(next(j,k))).join(', '):'summit')},()=>{
        f.hoist=false; f.line=-1; f.water=cap; arrive(c,j); c.log('Marit lets the old counterweight run out. You step onto the ledge.')
      })
    }
    return
  }
  if(i<0&&f.known.length)add('basket','Take the basket to a pegged ledge',{hours:0},()=>{f.hoist=true;c.log('A basket of slate comes up and rests level with the platform.')})
  if(i>=0)add('down','Rappel to Sawyers’ Lip',{group:'Ropes',hint:'Refill your skin. Return by basket to any visited ledge.'},()=>{
    f.water=cap;f.line=-1;f.hoist=false;c.move(foot)
    c.log('You kick off. For a few seconds nobody in the quarry is making a sound. Marit ties on a fresh skin.')
  })
  if((i<0||spring(i))&&f.water<cap)add('fill','Fill your skin',{hours:0,group:'Ropes'},()=>{
    f.water=cap;c.log('The bubbles rise in a long white chain.')
  })
  if(i<12)for(const [k,name] of beats.entries()){
    const j=next(i,k),cost=water(i,k)
    const note=[cost+' water',spring(j)?'spring ahead':'',!f.known.includes(j)?'new ledge':!f.studies.includes(j)?'unstudied':'',i>=0&&f.line!==k&&f.line>=0?'breaks '+beats[f.line]+' track':''].filter(Boolean).join(' · ')
    add('ride'+k,name+' to '+site(j),{group:'Ride a track',hint:note,disabled:f.water<cost?'Refill at a spring or rappel for water.':''},()=>climb(c,i,k))
  }
  if(!f.skin&&i<0)add('skin','Sew on a second bladder',{cost:{cloth:1},hint:'+1 water capacity. Hauling gear adds another.'},()=>{
    f.skin=true; f.water=supplies(c); c.xp('craft'); c.log('You seam the cloth with pitch. Marit fills both bladders right to the lip.')
  })
}
