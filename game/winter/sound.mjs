// Dive separate from the Oatcake clock. Coordinates are depth * 7 + east.
// The bell retains vertical speed but is carried sideways by the current.
export const col=p=>p%7
export const row=p=>Math.floor(p/7)
export const point=p=>'ABCDEFG'[col(p)]+row(p)
export const sites={
  3:['Herring Stairs','A doll in oilskins looks down through the glass. It takes you a moment to recognise the man who let you down.'],
  7:['Skin boats','Children are towing toy ships by threads of silver gut. The children are fish. Some of the boats have sails sewn from the skin of the dead.'],
  9:['Old kiln','Clay cups lie rim to rim on the sand. Between the cups you can see an eye. When you block the light it goes from blue to brown.'],
  12:['Anchors','Great black crosses hang from the ceiling. There have been many years when ships did not come back to the south.'],
  13:['Hole in the ice','The sky through a ring of stone. A little freshwater pours down from a hole in it.'],
  14:['Amber bank','A strip of the wreck of a long ship hangs embedded in amber, letters a foot high. NOO. There is a man reflected in one of the Os.'],
  15:['Breathing stone','The rock is covered in the blisters of an old burn. A delicate bubble goes up. It will arrive at the surface big enough to rock a fishing boat.'],
  17:['Counting tree','One glass tree and a dozen little replicas of it planted by hand. A boy made of bark writes something down every time a branch falls off.'],
  19:['The queen’s plates','Dishes like the undersides of white pumpkins. Everything in this country has a sort of whisker for testing the water.'],
  22:['Cofferdam','The cuttings in the stone have the look of axe work. Through the gaps you can just make out the yellow fires of a camp.'],
  24:['Herring ball','Silver mouths open and shut together, a great basket rising through the darkness. The fish tire and the basket falls.'],
  26:['Queen’s mirror','A thin sheet of quicksilver standing quite upright. It shows a bed of the very small mussels that grow near the surface.'],
  27:['Fog bank','A grey bank against the side of a mountain. A rain of pollen. Once every few minutes a piece of lightning the size of a dog.'],
  28:['Knife gully','You can hear a regular ticking through the hull of the bell. A little saw comes through the stone. It goes back in again.'],
  29:['Split wire','A fine brass wire hangs down from a split in the rock. Here at the bottom it curls back up in soft golden coils like a child’s hair.'],
  31:['Lamp drum','A red light makes a pattern on the water. Every time it flashes a shoal of small fry goes belly up, then right side up again as it passes.'],
  32:['Salt lung','Hot water is coming out of a fold in the rock. Dry air after it. It has the unmistakable peculiar scent of hot bed linen.'],
  34:['Six legs','Six pillars like the legs of an inn table, and something in a web running up and down between all six at once.'],
  35:['Nun’s cleft','A school of little white fish has learnt the trick of making a single much bigger fish with a great hollow eye.'],
  37:['Garden ceiling','A green day. The sun is somewhere beneath you. The crowns of a whole forest hang down into the light, little dabs of white blossom at the tips.'],
  38:['Shipyard','In the transparent wood of the trees a crew of ants are eating out the shape of a ship. A long passage of time can be seen in a single glance here.'],
  40:['Kettle','An enormous shell stands on three legs over a vent. In the centre of it there is a long brown thing with the handle sticking out.'],
  41:['Chimney','At first sight stone. A row of little windows lights up in the side of it. Someone is moving down the hall with a candle.'],
  42:['The sleeping coast','A tongue of pink sand, the colour of the inside of a mouth. A spiral of pebbles big enough to see from the moon.'],
  44:['Deep post','A thin upright of red iron with a date stamped on it. It pierces a thick bed of felt. Something is very slowly dragging it out.'],
  45:['Down train','Here are all the things that fell through the ice. A stack of kettles. A small church. A whole procession of dogs, tails up, frozen in the pleasure of running.'],
  46:['Inverted roofs','Miles of little pointed roofs. Every roof has its own immense and searching shadow. Close up, you can see that the tiling is feathers.'],
  48:['East window','A wedge of open sky in the floor. There is a country down there. A long valley and three tremendous white roads.']
}
export const name=p=>point(p)+' '+(sites[p]?.[0]||(['Cold sky','Shoal','Shelf','Drop','Blue gulf','Bower','Old bottom'][row(p)]))
export const rocks=new Set([8,18,21,23,30,33,36,39,43,47])
export const currents=[0,-1,0,1,0,-1,0]
export const airholes=[13,15,32,41]
export const forces={rise:-1,hold:0,sink:1}
const signs=['climb','coast','flood']
export const arrow=n=>n===0?'level':n>0?'down '+n:'up '+-n
export function choice(b,r,s){
  let v=Math.max(-2,Math.min(2,b.v+r))
  const h=s+currents[row(b.p)]
  let p=b.p,hit=false
  // Resolve vertical travel first. Test intermediate cells at double speed.
  for(let i=0;i<Math.abs(v);i++){
    const next=p+Math.sign(v)*7
    if(next<0||next>48||rocks.has(next)){hit=true;break}
    p=next
  }
  if(!hit)for(let i=0;i<Math.abs(h);i++){
    const next=p+Math.sign(h)
    if(row(next)!==row(p)||rocks.has(next)){hit=true;break}
    p=next
  }
  if(hit||row(p)===0)v=0
  const cost=hit?3:1
  return {id:signs[r+1]+['W','M','E'][s+1],label:['Lift','Hold','Flood'][r+1]+' '+['west','straight','east'][s+1],p,v,hit,cost}
}
export function options(b){
  const out=[]
  for(let r of [-1,0,1])for(let s of [-1,0,1]){
    let m=choice(b,r,s)
    if(!m.hit&&m.p!==b.p)out.push(m)
  }
  if(b.v)out.push({id:'brake',label:'Arrest the bell',p:b.p,v:0,cost:1})
  if(!b.v&&currents[row(b.p)]){
    const p=b.p-currents[row(b.p)]
    if(row(p)===row(b.p)&&!rocks.has(p))out.push({id:'haul',label:'Haul against the current',p,v:0,cost:1})
  }
  return out
}
export function bearing(b,goal){
  const list=[[b,[]]],seen=new Set()
  for(let [q,path] of list){
    let key=q.p*5+q.v
    if(seen.has(key))continue
    seen.add(key)
    if(q.p===goal)return path
    for(const m of options(q))list.push([m,[...path,m]])
  }
}
export function terrain(p){
  if(sites[p])return sites[p][1]
  return ['Ice and sky above the window.','A high wind is blowing underneath the ice.','A dust of brown sugar on a ledge.','The billowing bladder of something heavy passing overhead.','The first edge of the darkness where the sun cannot get in.','Snow falls steadily upwards.','The bottom shudders in the dark.'][row(p)]
}
export const chart=()=>Array.from({length:7},(_,i)=>{
  let dots=[]
  for(let j=i*7;j<i*7+7;j++)if(rocks.has(j))dots.push(point(j))
  return i+' '+['west','still','east'][1+currents[i]]+(dots.length?' (rock '+dots.join(', ')+')':'')
}).join(' / ')
