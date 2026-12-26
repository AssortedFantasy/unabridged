import {taps,tile,well,sites,bed,offset} from './burn.mjs'
import {cap} from './boiler.mjs'

export const homes={
  b:{
    title:'The oldest loaf',
    welcome:'A whole street opens its doors at once. Men run out with their skirts tucked up. One baker, Mal, so white he might have just come through the wall, holds the running water over his head and cries. “Nine pounds of mother! I was down to the last wet thumb of it.”',
    return:'Mal sews a new patch on the canvas throat of his flour bin. The patches overlap. A mouse that goes in wearing brown comes out in a little grey suit.',
    lamp:'A warm crust travels the length of the counter from hand to hand and comes to you with a print of every thumb in Bread Street.'
  },
  i:{
    title:'A block of summer',
    welcome:'There are no houses here. The names on the letter boxes belong to people in the ice. They went to sleep in hard years intending to wake in better ones. A boy called Peel, born here, answers their letters for them. “Or the world would give up writing.”',
    return:'Peel reads one of the funny letters to a standing woman inside a block. Her eyes move back and forth behind an inch of glassy blue.',
    lamp:'The pumps wheeze. Tiny threads of clear water run down the inside of the caskets.'
  },
  o:{
    title:'The roots have ears',
    welcome:'No leaves. A large loose bundle of sticks planted in a row. You hose them down for form’s sake. The sticks pull themselves out and turn round and show you where they would like the water next. A specialist with a little folding saw limps at the back of the procession.',
    return:'Jella the grafter splits a branch with her thumb and puts her ear to it. “Still got a long way to go. All I can hear is him snoring.”',
    lamp:'The trees bring their drinking bowls out. One brings a hat for the rain to mend.'
  },
  r:{
    title:'To sleep in a bed',
    welcome:'A row of empty beds tied to a rail. Their owner is a very thin woman in gold slippers. “We keep them made up. If a furnace bursts, people come down just here.” She shows you a neat dent in a bolster a good six feet long.',
    return:'Abba is out in her slippers again. She walks the line of beds as if she were the visitor today and you the host.',
    lamp:'Clean blue sheets shake themselves dry in the wind.'
  }
}
export const served=f=>Object.keys(f.paid).length
export const caption=f=>[...sites].filter(t=>!f.paid[t]).map(t=>taps[t].join(' ')).join(', ')
export const goal=f=>{
  if(!served(f))return 'Pump at any address. Bread Street D4 is due east from A4.'
  if(served(f)<2)return 'Serve one more address to unearth a second bath. '+caption(f)+'.'
  if(f.crew.length===1)return 'Dig the second bath out at the fitting bench.'
  if(!f.chorus)return 'Ring the bells at D1 and D7 with two pumps on the same stroke.'
  return ''
}
// Pump rewards are paid from a single standing municipal purse, not per hour.
// Further dividends require completing a fresh round of the four addresses.
export function spray(c,v){
  const f=c.f,t=tile(f,v.pos)
  // A return service can supply the bakery between municipal rounds.
  // One sack per bath. Repeated pumps at either end never stack it.
  if(v.pos==='A4'&&f.paid.b)v.flour=true
  if(t==='b'&&v.flour){
    v.flour=false
    const hot=v.p>=5
    c.give('bread',hot?2:1)
    c.log(hot?'Mal slips the flour into the hot cupboard under the gauge. Two loaves come out joined at the hip.':'Mal trades your sack of flour for a loaf from the morning bake.')
  }
  if(well(t))return
  if(t==='='){if(!f.roots){if(bed(v.pos)==='#')f.land[v.pos]='%';else delete f.land[v.pos]}return}
  if(t==='+'||t==='.'||t==='%'){
    f.land[v.pos]=t==='+'?'~':'='
    return
  }
  if(!sites.includes(t))return
  if(!f.paid[t]){
    f.paid[t]=true;c.give('coin',4);c.xp('heart',2)
    c.log(homes[t].welcome+' Four coins fall down the fare tube.')
    if(t==='b')c.log('“When you pump at A4 the miller will sling a flour sack on the roof. Bring it back with the water for a loaf. Five pressure left after pumping here and I can do you two.”')
    c.mark('water'+t,'Brought water to '+taps[t][0])
    if(served(f)===2)c.log('In the wet ground the outline of a second boiler appears. Sim puts her palm against the cold iron. “My little sister used to steer this one.” Unearth her at the fitting bench.')
  }else if(!f.round.includes(t))c.log(homes[t].lamp)
  if(!f.round.includes(t))f.round+=t
  if(f.round.length===4){
    f.round='';f.circuits++;c.give('coin',12);c.give('furnacesCake')
    c.mark('circuit','Made all four calls on the Burn')
    c.log('A full round! Twelve coins in loose change and a cake of lavender soap. Sim hangs the four receipts up to dry in running order.')
  }
  if(t==='o'&&v.parcel){
    const frozen=v.parcel==='ice'
    f.letter=v.parcel;v.parcel=''
    c.mark('letter',frozen?'Kept summer on ice':'Delivered a letter still singing')
    if(frozen){
      c.give('furnacesScale');c.xp('lore',3)
      c.log('Jella cuts the clear slab of summer into the rings of a tree. Behind the bark, a bedroom with the curtains drawn. “He still has his shoes on.” You leave her sitting there with her hand in the room, holding his. She gives you a silver shaving of ice.')
    }else{
      c.give('furnacesCricket');c.xp('wild',3)
      c.log('The cricket climbs out of its box into Jella’s hair. She stands very still to listen. “Oh, that’s him all right. He could never hit the high one.” She lets the little fellow jump back onto your sleeve. There is a man at the window behind her now, practising his whistle.')
    }
  }
}
export function thaw(c,v){
  if(v.parcel==='ice'&&(v.p>6&&!v.lined||v.broken)){
    v.parcel='cricket'
    c.log('The parcel sweats through the twine. From the middle of this particular piece of summer comes the very first cricket. It sits and sings among the wet knots. Jella will want to hear this.')
  }
}
function roots(f){
  const queue=['C7'],seen=new Set(queue)
  let water=false,count=0
  for(const p of queue)for(let d=0;d<4;d++){
    const n=offset(p,d)
    if(!n||seen.has(n))continue
    seen.add(n)
    if(well(tile(f,n)))water=true
    if(tile(f,n)==='='){queue.push(n);count++}
  }
  return {water,count}
}
export function district(c,add,v){
  const f=c.f,t=tile(f,v.pos)
  if(!homes[t]||!f.paid[t])return
  const group=taps[t][0]
  if(!f.visit.includes(t))add('visit'+t,homes[t].title,{hours:0,group},()=>{
    f.visit+=t
    const lore={
      b:'Mother is a piece of dough as old as the town. When Mal was a boy his father gave him a crumb of it to carry across the Burn, hidden under his tongue. He made the crossing in two hours without once swallowing. “And the rest of him?” Mal laughs. “I swallowed all the rest.”',
      i:'Peel has three hands of writing, one for lovers, one for tradesmen and a third for relations. His own hand has never had a chance. You ask him his age. He goes away and comes back with a piece of paper. On it, in an enormous uncertain hand, a nine.',
      o:'Jella grafts a room from a house to a tree before the roof falls. A good tree remembers everyone who lived there. The tree her husband lives in is a very poor one indeed. To remind it, she needs a piece of their last summer. Peel at F2 has one on ice.',
      r:'Abba used to steer the other bath. Sim kept the steering wheel after the beds began to fill. “Did she tell you about the bells? She always did like to be on the high one. One at D1, one at D7. You have to hit them both. I did tell her once what comes up when you do.”'
    }
    c.log(lore[t]);c.xp('lore')
  })
  if(t==='b'&&!f.mother){
    add('mother','Carry a tongue of mother',{hours:0,group,hint:'Take fresh starter to any pool or the cistern. Finish with 5–8 pressure in this bath.'},()=>{
      f.mother=v.name;c.log('Mal gives you a sleepy mouthful in a shallow red dish. “Get it warm. Dip the foot of the dish in a pool. It’ll rise.”')
    })
  }
  if(t==='i'&&!f.letter&&!f.crew.some(w=>w.parcel)){
    add('parcel','Accept the slab of summer',{hours:0,group,hint:'Pump at Stick Orchard C7 to deliver. Finish every stroke at 6 pressure or lower to keep it frozen.'},()=>{
      v.parcel='ice';c.log('Peel slips the ice into a box of white petals. He listens to it for a while before he ties it up. “Funny,” he says. “I never heard anything so quiet.”')
    })
  }
  if(t==='o'&&!f.roots){
    const {water,count}=roots(f)
    add('root','Graft the drinking root',{hours:1,group,disabled:water&&count>=3?'':'Need 3 connected gardens reaching a pool. Have '+count+' and '+(water?'water':'no water')+'.',
      hint:'Pump on dust for a garden. Grow out from C7 by edges. The last garden must touch a water source.'},()=>{
      f.roots=true;c.xp('wild',3);c.give('furnacesSap')
      c.mark('roots','Made a river out of roots')
      c.log('As one, the trees drop to their knees and put their faces to the ground. When they get up there is a neat row of green furrows in the dust. You can draw the same water out of any garden now. Jella fills a big amber bottle from a tap in a stump.')
    })
  }
  if(t==='r'&&!f.sleep){
    add('sleep','Put your head on the vacant pillow',{hours:2,group,hint:'Wake with a full tank, full health and pressure at 4. Once.'},()=>{
      f.sleep=true;v.p=4;v.w=cap(v);c.heal(c.maxHp)
      c.log('You fall a long way in your sleep. As you hit the pillow a little later someone says, “Seven, all told.” You open your eyes. A little row of beds is racing away from you across the plain. They have gone to catch somebody. Abba has left her gold slippers at the foot of the bed.')
      c.give('furnacesShoes')
    })
  }
}
export function bread(c,add,v){
  const f=c.f
  if(f.mother!==v.name||!well(tile(f,v.pos)))return
  add('rise','Raise the travelling dough',{group:'Bread Street',disabled:v.p<5||v.p>8?'Need 5–8 pressure.':'',hint:'Make a portable starter and four loaves.'},()=>{
    f.mother='done';c.give('bread',4);c.give('furnacesStarter');c.xp('craft',2)
    c.mark('loaf','Carried Bread Street into the world')
    c.log('The little dish fills and goes on filling. A seam opens down the middle of the dough, just the shape of Bread Street. It takes four loaves to get it back down to size.')
  })
}
