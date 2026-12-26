import {near} from './plan.mjs'
// First note sets the place (and one trait), second sets the company
// (and one skill), last sets the weather and one more trait.
export const tobInit=()=>({tob:0,notes:'',found:[],pony:'',scent:'',until:0})
export const tobItems={
  hearthHorse:{name:'Cavalry remount',desc:'A little grey cob with a dark eye. If you lose her in the mist try putting your nose to the wind.',tags:'animal horse mount',slot:'mount',traits:{speed:2,spirit:1,haul:1}},
  hearthHair:{name:'White switch',desc:'Hairs caught in the buckle. A tiny movement under your fingers, as of a skin shaking off a fly.',tags:'horse fiber',slot:'charm',traits:{focus:2,spirit:2}}
}
const notes={
  a:['Apple','sight','heart','warmth',
    'There is a little green orchard. Every tree has a sling to support the weight of the fruit.',
    'A man with a knife cuts the bruises out of a windfall for a girl who is afraid of the brown parts.',
    'Sweetness persists for a long time at the back of the throat.'],
  b:['Burnt sugar','fire','guile','luck',
    'The stalls have gone up for the hiring fair. They are turning the horses in a ring.',
    'A boy leads a small grey mare by the halter, a loop of hard yellow candy round his wrist.',
    'The pleasant smell of toffee turns in an instant to the harsh one of burnt hair.'],
  l:['Leather','guard','blade','haul',
    'The tack room has a ladder to the roof. Someone has put a blanket up there to dry.',
    'One of the new officers is stamping out a crease in his boot.',
    'A strap creaks as someone leans out of the saddle.'],
  o:['Oats','might','craft','focus',
    'Outside the regimental stables the ground is beaten so hard the coach wheels ring on it.',
    'Three women in iron collars are sharing out a small loaf. The first one cuts it in four.',
    'A horse puts its head in the crook of your elbow and blows, once, very softly.'],
  r:['Rain','rain','wild','speed',
    'The sunken road is full of water up to your ankles. You can see the marks of hands along the bank.',
    'A grey cob comes very slowly towards you through the crowd. She has a blanket strapped over her eyes.',
    'Every little sound is magnified by the stillness before rain.'],
  s:['Soft soap','stealth','lore','speech',
    'The room they have put Tob in is as white as an egg inside. There is no knob on the door.',
    'Tob sits with his hands inside a bucket. Once every little while he takes them out to see how clean they are.',
    'For a moment you see a number of fine blue spheres and an upside down reflection of yourself in each of them.']
}
const memories={
  bso:['Catching up','Hiring fair first. Tob’s hands at the heart. Finish with the animal breathing.',
    '“Here,” says Tob. “Come on, you.” The cob has stopped dead on the far side of the ring. He lets go the rope and runs a little way. The crowd shout at him to come back. The mare, to everybody’s surprise, comes bustling after him.'],
  lor:['Orders','Begin with the tack room. The prisoners, then the weather breaking.',
    'You hear an officer give orders to put the women on one horse. The women have taken in a stray. One of them has a kitten inside her shirt. “One horse,” says the officer very slowly. “You can ride behind. Or you can walk.”'],
  rol:['The ford','Flooded road. Women in collars. A sound in the saddle.',
    'Tob is in the water. Two women have got a third up on the cob. “Go,” he tells the mare. At the top of the bank a musket flashes. The rider lies forward over her neck and the strap gives way.'],
  sra:['The visit','A locked room. A blindfolded visitor. A sweet aftertaste.',
    'The ward sister scrubs the cob’s feet with a little brush. One eye peeps through the hole in the blanket. “Is this him?” The mare nudges at the shape under the sheet. A hand slips out with the half of an apple.\n\nTob sits up very suddenly beside you. “They told me she was shot.”'],
  aos:['Four shares','Fruit trees. A small loaf. A reflection.',
    'Three old women in their best aprons and a grey cob so white you can count the spots on her skin. Four slices. A little soap and water on the old rub where the strap came off. Someone in a high voice calls, “Mrs Hat. Mind the hens.”']
}
const list=Object.keys(memories)
const read=s=>[...s].map(k=>notes[k][0]).join(' → ')
const scent=s=>Object.fromEntries([...s].map((k,i)=>[notes[k][i+1],1]))
const strength=s=>Object.keys(scent(s)).map(k=>'+'+1+' '+k).join(', ')
export function tobBonus(c){
  if(c.f.until>c.hour&&c.f.scent)return scent(c.f.scent)
}
export function tobText(c){
  const f=c.f
  if(!f.tob)return 'Tob whistles a descending third. Out in the lane somebody else gives the same two notes. “I said no more of that,” he says to the window.'
  if(f.tob===2)return 'Mrs Hat. Four shares. Somewhere on the other side of the hill a horse that should have died under him lived to be old and fat. Tob has on his boots. Walk out to Houndfell with him.'
  if(f.tob===3)return 'The cob has followed you through the wall at Houndfell. If you keep her here she will forget the way back. The women on the other side of the wall have put down four plates for supper.'
  const s=f.notes
  const next=list.find(k=>!f.found.includes(k))
  return (f.tob===1?'“An oil holds a memory. Three smells, in order. The place, who was there and what you took away.”\n\nFound '+f.found.length+'/5. '+(next?memories[next][0]+' · '+memories[next][1]:''):
    'Blend a scent for the road. Three different notes. The first and last grant traits, the middle grants a skill. Applying a scent replaces the old one for '+(f.pony==='send'?48:24)+' hours.')+
    '\n\n'+(s?read(s)+(f.tob===4?' · '+strength(s):''):'Empty bottle')+(f.until>c.hour?'\nWearing '+read(f.scent)+' · '+(f.until-c.hour)+'h left.':'')
}
export function tobLane(c,add){
  if(c.at==='fell'&&c.f.tob===2)add('hat','Call Mrs Hat over the wall',{hours:1,hint:'Tob knows the whistle. A mount with speed can lead her home.'},()=>{
    c.f.tob=3;c.xp('heart',2)
    c.log('On the far side of the wall the land is moving in long easy strides. Tob whistles. A grey cob comes bustling towards you. When she stops at the wall her head is low and her legs are trembling.\n\n'+(c.trait('speed')?'She falls in behind you at the first gap.':'You turn your back and walk, very slowly, making little encouraging noises all the way to the gate.')+' Take her to Tob’s room.')
  })
}
export function tob(c,add){
  const f=c.f,s=f.notes
  if(!f.tob)return add('whistle','Answer the whistle',{disabled:f.trust.t<1?'Trust 1':''},()=>{
    f.tob=1;c.log('He says they gave him a bottle of the stuff when he got home from the war. For his nerves. When he opened it his mare was in the room with him. “Somebody teach me to do it again.”')
  })
  if(f.tob===2)return add('ride','Walk up to the wall with Tob',{},()=>{c.move('fell');c.log('Tob puts two fingers in his mouth.')})
  if(f.tob===3){
    const settle=(id,label,hint,text,item)=>add(id,label,{hint,disabled:f.trust.t<4?'Trust 4':''},()=>{
      f.tob=4;f.pony=id;f.notes='';c.give(item)
      c.log(text+'\n\nYou receive the '+c.item(item).name+'. Tob sets up a little tray of samples on the windowsill. He will blend a scent for you whenever you like.')
      c.mark('tob','Followed a horse through the moving hill')
    })
    settle('stay','Give Mrs Hat a place in the shed','A mount. The women will lose her.',
      'You make up a stall and a bed of clean straw. Tob washes every inch of her with a soft brush. The next day there is an envelope addressed to MRS HAT. Three kisses on the outside and a single clean napkin within.','hearthHorse')
    settle('send','Walk her back up the road','A charm. Perfumes last twice as long.',
      'Tob makes a parcel of the halter and sends it up the hill. In the days that follow he gets a letter every week. Not one mention of the war. A great deal of information about the condition of the hens.','hearthHair')
    return
  }
  if(s.length<3)for(const [k,n] of Object.entries(notes))if(!s.includes(k)){
    add('drop'+k,n[0]+(f.tob===4?' · '+n[s.length+1]:''),{hours:0,group:['Place','Company','Last impression'][s.length],hint:n[s.length+4]},()=>{
      c.log(n[s.length+4]);f.notes+=k
    })
  }
  if(s)add('pour','Empty the bottle',{hours:0},()=>{f.notes='';c.log('A little oily rainbow in the basin.')})
  if(f.tob===1){
    if(s.length===3)add('breathe','Breathe in the memory',{hours:1,hint:'The bottle empties. You can revisit any scene.'},()=>{
      const m=memories[s]
      if(m&&!f.found.includes(s)){f.found.push(s);c.xp('lore',1)}
      c.log(m?m[0]+' · '+m[2]:'The images won’t hold together. “You’d be astonished,” Tob says, “at the number of things I have almost done.”')
      if(f.found.length===list.length)f.tob=2
      f.notes=''
    })
    for(const k of f.found)add('read'+k,memories[k][0],{hours:0,group:'Memories',hint:read(k)},()=>c.log(memories[k][2]))
  }else if(s.length===3){
    const hours=f.pony==='send'?48:24
    function dab(item){
      const action=add('dab'+item,'Wear the scent · '+c.item(item).name,{cost:{[item]:1},hours:near(f.map,'T','t')?0:1,hint:strength(s)+' for '+hours+' hours. Replaces your current scent.'},()=>{
        f.scent=s;f.until=c.hour+hours+action.hours;c.log('Tob puts a drop in the hollow of each wrist. '+notes[s[0]][4])
      })
    }
    dab('oil')
    for(const id of c.tagged('scent').filter(id=>id!=='oil'&&!c.items[id].slot).slice(0,4))dab(id)
  }
}
