import {holds} from './holds.mjs'
import {bearings,fresh,equipped,falls,screen} from './rig.mjs'
// The three single-bird holds with live, hookless rescue routes. Replaying a
// more violent solution never takes away a bird that reached Tom safely.
export const fledglings=[3,7,10]
const birds={
  3:'A little black hawk picks its way along the ladder behind Tom. “That’s Eyebrow. See the mark? Her father comes if she calls.”',
  7:'A second head comes up inside Fera’s stole. The little bird has been hanging on to the lining with one foot. Fera gives it the whole stole.',
  10:'Pike shakes some crumbs out of a pocket. A very fat falcon waddles out of the chute. From a long way down in the ice something whistles twice.'
}
export const count=f=>Object.keys(f.rescue).length
export const depth=i=>i===0?0:i<4?1:i<7?3:i<10?5:i<13?8:i===13?10:12
export const title=i=>(i+1)+'. '+holds[i].name
export const opened=(f,i)=>count(f)>=depth(i)
const tip=[
  'Choose a floor. S must reach X. Y can gather the seal (*) first. Try north, west, south.',
  'Y has to cross K to unlock the net. Passengers can wait on it.',
  'Teeth kill. You can fix yourself or a passenger for a fall with a hook.',
  'The falcon kills on impact. Slide into it with Y to strike first.',
  'Shot breaks glass. Don’t let it build speed behind you.',
  'The air float rises after everybody else falls.',
  'Pitch stops the first thing to touch it. Get both cooks out.'
]
export function cabin(c){
  const {room:i,rig:r}=c.f,h=holds[i]
  const guide=r.advice&&[h.route,h.gold].map((path,j)=>{
    const match=r.moves<=32&&path.startsWith(r.path)
    return (j?'With seal':'Rescue')+' · '+(match?'next '+bearings(path.slice(r.moves)):'from start '+bearings(path))
  }).join('\n')
  return [title(i)+' · '+h.who,r.moves?'':h.scene,screen(r,equipped(c)),r.moves?'':tip[i],guide].filter(Boolean).join('\n\n')
}
function record(c){
  const f=c.f, {room:i,rig:r}=f, h=holds[i], first=!f.rescue[i],proved=r.b.got&&!f.proofs.includes(i)
  if(first){
    c.log(h.rescue)
    c.xp(['heart','wild','blade'][i%3],2)
    c.give('coin',3)
  }else c.log('From the old trim of the cabin you recover a new way through.')
  f.rescue[i]=Math.min(f.rescue[i]||Infinity,r.moves)
  if(fledglings.includes(i)&&!f.birds.includes(i)&&r.b.p.some(([k,j])=>k==='F'&&j>=0)){
    f.birds.push(i)
    c.log(birds[i])
    if(f.birds.length===3)c.log('Three whistles together. The whole ship answers. You can call Harrow in at the winch once you’ve rescued Tam.')
  }
  if(r.b.got){
    if(proved){
      f.proofs.push(i)
      c.log('You crack the captain’s seal. '+h.record)
      c.xp('lore',1)
      if(f.proofs.length===5){
        c.give('descentGauntlet')
        c.mark('glove','Five cases opened on the Merlin')
        c.log('Tom fits you for a glove of jointed steel and sealskin. “Hold your hand up, never down. Same as a live one.”')
      }
      if(f.proofs.length===15){
        c.give('descentGlass')
        c.mark('glass','Collected the whole testimony of the Merlin')
        c.log('There’s nothing left packed away under wax. Not even the piece of looking glass Bess kept for emergencies, the one you can see round a corner with. She presses it into your palm.')
      }
    }
    if(!r.used&&r.moves<=h.gold.length&&!f.wings.includes(i)){
      f.wings.push(i)
      c.log('A clean flight. Bess paints a white wing on the cabin door.')
      if(f.wings.length===15){
        c.mark('wings','Fifteen clean flights through the Merlin')
        c.give('descentMantle')
        c.log('Bess sits all night stitching fifteen white wings to a long blue coat. Lift your arms and it takes the weight right off your feet.')
      }
    }
  }
  if(first){
    if(i===0){
      c.mark('line','Pulled a boy out of the sky')
      c.log('Bess pulls the big coat over him and kneels in the snow beside the winch. “My lad’s home. I’ll keep turning that thing until yours are too.”')
    }
    if(i===3)c.log('Tom shows you where to catch a falcon by the jesses. You can hook them now.')
    if(i===5)c.log('Pearl lends you the loop she used on the bladders. You can hook shot and floats now.')
    if(i===14){
      c.mark('mouth','Opened the mouth of the Merlin')
      c.log('The ship tips a fraction further over. Something as big as a house unfolds iron wings in its throat. A line of smaller birds behind it, each one turning a bright eye down the valley.')
    }
    if(count(f)===15){
      c.give('descentLure')
      c.mark('clear','Brought out every living soul aboard the Merlin')
      c.log('The last net comes up light. The last voice answers the roll. A boy hands you a leather rabbit on a line, very nicely made. “The real one’s asleep.”')
    }
  }
  f.room=-1
  f.rig=null
  f.tab=''
  c.move('descentCrane')
}
export function turn(c,add){
  const f=c.f,r=f.rig,h=holds[f.room]
  falls(c,add,r,{hooks:equipped(c),targets:'YS'+(f.rescue[3]?'F':'')+(f.rescue[5]?'OA':''),finish:()=>record(c)})
  add('help',r.advice?'Put away Bess’s routes':'Ask Bess for both routes',{hours:0,group:'Rigging',hint:'Plain rescue and rescue with the seal, from the beginning.'},()=>{
    r.advice=!r.advice;c.log(r.advice?'Two lines run down the side of the paper.':'Bess covers her notes.')
  })
  add('again','Set the cabin upright',{hours:0,group:'Rigging',hint:'Start this cabin again with fresh hooks.'},()=>{
    f.rig={...fresh(h.rows),advice:r.advice}
    c.log('Same room. Same moment. Another way down.')
  })
  add('out','Back to the winch',{hours:0,group:'Travel',hint:'Keep this fall until you enter another cabin.'},()=>{
    c.move('descentCrane');c.log('Bess leans on the brake. The room hangs there in the ice.')
  })
}
export function choose(c,add){
  const f=c.f
  const list=holds.map((h,i)=>i).filter(i=>opened(f,i)&&!!f.rescue[i]===(f.tab==='repeat'))
  if(f.tab==='repeat'&&list.length>8){
    add('turnpage',f.page?'Earlier cabins':'Later cabins',{hours:0,group:'Cabins'},()=>{
      f.page=!f.page;c.log('Bess rolls the flight plan along a little.')
    })
    list.splice(f.page?0:8,f.page?8:7)
  }
  for(const i of list){
    const h=holds[i],again=f.rescue[i], resume=f.room===i
    const hint=[h.who,again?'Best '+again+' · clean wing '+h.gold.length:'',f.proofs.includes(i)?'Sealed evidence safe':'Seal inside',f.wings.includes(i)?'White wing':'',fledglings.includes(i)?f.birds.includes(i)?'Bird safe':'Keep F alive for Tom':''].filter(Boolean).join(' · ')
    add('enter'+i,(resume?'Resume · ':'')+title(i),{hours:resume||again?0:1,group:'Cabins',hint},()=>{
      if(!resume){f.room=i;f.rig=fresh(h.rows)}
      f.tab=''
      c.move('descentHold')
      c.log(resume?'The brake comes off.':again?'You step back into the moment the walls remember.':'You step off the ladder. The air takes your weight like a bed.')
    })
  }
  if(count(f)&&!f.tab)add('repeat','Revisit cleared cabins',{hours:0,group:'Winch',hint:'Find missed seals or earn a white wing. No duplicate rescues.'},()=>{
    f.tab='repeat';f.page=false;c.log('Bess has kept the angle of every fall.')
  })
}

