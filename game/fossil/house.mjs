// The rooms and the slate cage share six lengths of cable. Latches catch
// after exactly one storey. Cargo can only cross at a level landing.
import {foot} from './land.mjs'

export const derrick='fossilHoist'
export const hoistPlace={name:'The house tackle',links:[],desc:'The old house hangs from two beams, slack lines running from the elbows of the beams to a cage of slate. Marit is trying to explain to her brother why she never had the house taken down.'}
const setup=()=>({floors:[2,4,0],cargo:[0,1,2]})
export const liftInit=()=>({rig:setup(),plan:[],roof:-1,lowPaper:false,highPaper:false,claim:'',meal:-1})
const cars=['Front','Kitchen','Cage']
const goods=['Stool','Boiler','Axle']
const mass=[1,2,2]
function weights(r){
  const m=[3,4,3]
  r.cargo.forEach((x,j)=>m[x]+=mass[j])
  return m
}
const buildings=[
  ['Reopen the family inn','Ground level. Find both pages. A hot meal and full healing once a day.',
    'The house lands on the foundations with a sound like a cup being set down. For a while nobody dares go in. A woman carrying two heavy bags puts one of them down to open the door. She walks straight into the kitchen and asks if the soup is hot. It is.'],
  ['Build a school for riggers','Level 1. Learn to carry an extra measure of water and work the farm sluices faster.',
    'The children love the bit of the lesson where Tab puts a full glass of water on the windowsill and the whole room goes down. He has a good way of stopping the children laughing before anybody gets hurt. It has taken Marit a long time to trust him with the brake.'],
  ['Keep the house as a memorial','Level 2. Turn any studied bed from the summit without revisiting it.',
    'The family moves out, taking everything down to the nails. The first visitors come out of silence, with empty hands. The next bring little parcels of things left behind by somebody they loved. By the following summer you can hardly move about the rooms.'],
  ['Open a flying kitchen','Level 3. Collect a packed lunch for the sky and a better sail for freight.',
    'Tab and Marit eat with their feet dangling out of the door. Above them the boats go by in the enormous blue. The smell of frying onions goes up and soon you can see the hooks of hungry pilots coming down out of the clouds.']
]
function sheet(c){
  const f=c.f,i=f.rig.floors[2]
  if(i===1&&!f.lowPaper){
    f.lowPaper=true
    c.log('The cage snags on a nail. There is a scrap of ruled paper hanging from it. Orders to fire the charge at noon, even if the families above are still at home. The employer’s mark is there. The bottom half is gone.')
  }
  if(i===5&&!f.highPaper){
    f.highPaper=true
    c.log('In the ratchet at five a little twist of paper is doing the work of a washer. “Refused,” it says. A list of names, Marit’s father among them. The last entry is a different hand. “Will do it myself.” Underneath, the same mark as on the order.')
  }
}
const preview=(r,i)=>{
  if(!r.floors[i])return 'Already on the ground.'
  return ''
}
function remember(f){
  // A small undo stack is enough to back out of a dead end. Reset always
  // available. Papers already rescued cannot be lost.
  f.plan.push({floors:f.rig.floors.slice(),cargo:f.rig.cargo.slice()})
  if(f.plan.length>24)f.plan.shift()
}
export function liftScene(c){
  const f=c.f,r=f.rig,m=weights(r)
  return ['Meet the two rooms at the same height. Each stroke lowers the heavier car by one and raises the lighter by one. The weights must differ by exactly 1. Shift furniture only between level cars.',
    ...cars.map((name,i)=>name+' · level '+r.floors[i]+' · weight '+m[i]+' · '+(goods.flatMap((n,k)=>r.cargo[k]===i?[n+' '+mass[k]]:[]).join(', ')||'bare')),
    'Landing choices · 0 inn, 1 school, 2 memorial, 3 flying kitchen. '+(f.highPaper&&f.lowPaper?'Both pages recovered.':'Take the cage past 1 and 5 to recover the firing order. You keep the papers even on reset.')
  ].join('\n')
}
function close(c,i){
  const f=c.f
  f.roof=i;f.plan=[];c.mark('house'+i,buildings[i][0]);c.move(foot);c.xp('craft',3)
  c.log(buildings[i][2])
  if(i===1)f.water++
}
export function rigging(c,add){
  const f=c.f,r=f.rig,m=weights(r)
  add('climbOff','Walk back to the sawyers',{hours:0,group:'Travel',hint:'The catches will hold.'},()=>{
    c.move(foot);c.log('Marit pins the brake with the same bolt that kept her father’s ashes in their box.')
  })
  if(r.floors[0]===r.floors[1]){
    const i=r.floors[0]
    const [name,hint]=buildings[i]
    add('settle',name,{hint:hint+' Fixes the house permanently. '+(!f.highPaper?'Lose the chance to recover the second page.':''),group:'Join the rooms'},()=>close(c,i))
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&m[i]===m[j]+1){
    const denied=preview(r,i)
    add('drop'+i+j,cars[i]+' down · '+cars[j]+' up',{group:'Release a pair',disabled:denied,hint:denied||'To levels '+(r.floors[i]-1)+' and '+(r.floors[j]+1)+'.'},()=>{
      remember(f);r.floors[i]--;r.floors[j]++
      c.log(cars[i]+' settles into the catch. '+cars[j]+' rises until the slack is taken up.')
      sheet(c)
    })
  }
  for(const [k,i] of r.cargo.entries())for(const [j,h] of r.floors.entries())if(i!==j&&h===r.floors[i]){
    add('slide'+k+j,goods[k]+' to '+cars[j],{hours:0,group:'Roll across',hint:cars[i]+' → '+(m[i]-mass[k])+', '+cars[j]+' → '+(m[j]+mass[k])+'.'},()=>{
      remember(f);r.cargo[k]=j
      c.log(['A single leg is shorter than the rest, worn down to make up for the slant of the floor.','Tab knows a trick of getting the boiler across on two pieces of firewood.','A long bright shaft with a little plait of grass tangled in one end.'][k])
    })
  }
  if(f.plan.length)add('jack','Wind back one operation',{hours:0,group:'Brake'},()=>{
    f.rig=f.plan.pop();c.log('Marit puts a shoulder to the crank. You go back a notch.')
  })
  add('rewind','Haul back to the start',{hours:1,group:'Brake',hint:'Reset the rig. Keep any recovered papers.'},()=>{
    f.rig=setup();f.plan=[];c.log('The rooms go up one after the other, like the arms of a tired man stretching.')
  })
}

export function family(c,add){
  const f=c.f
  if(!f.returned)return
  if(f.roof<0)add('house','Help the sawyers move house',{hint:'Balance two rooms and the slate cage. Decide where the family settles.'},()=>{
    c.move(derrick)
    c.log(f.plan.length?'Tab tests the brake with his foot.':'“Why did you keep it?”\n\n“Because I’d just swept it,” says Marit.\n\nTab looks for a long time into the distance. “I used to pretend not to hear the broom coming. She’d get up to my heels and jab. I could’ve stood aside but I loved her getting cross.”')
  })
  if(f.lowPaper&&f.highPaper&&!f.claim)for(const money of [true,false]){
    add(money?'sue':'witness',money?'Claim damages for the family':'Call a public hearing',{group:'The firing order',hint:money?'Permanent settlement of 24 coin. Seal the papers.':'Name the employer. Keep the evidence public. Earn a lifetime slate allowance.'},()=>{
      f.claim=money?'sealed':'open'
      if(money)c.give('coin',24)
      c.log(money?'Marit buys the ground under the quarry out of her share. The magistrate pours wax over the order. When he is gone Tab goes over to the window and reads the whole thing aloud from memory.':'Wax takes his turn after the widows. He was the boy who carried the message up to the office and he knows who struck the match. As he speaks he lets himself lean against the rail. The court grants you the use of the old spoil heaps.')
      c.mark('order',money?'Won the family a settlement':'Heard the evidence of the quarry boy')
    })
  }
  if(f.claim==='open')add('heap','Search the spoil heaps',{hours:2,hint:'Collect 1 ore and 1 herd chalk.'},()=>{
    c.give('ore');c.give('fossilLime');c.log('Along the line of the blast the metal has run together in long drops.')
  })
  if(f.roof===0||f.roof===3)add('meal',f.roof===0?'Sit down at the inn':'Lower a lunch hook',{disabled:f.meal===c.day?'Tomorrow.':'',hint:f.roof===0?'Heal fully. Take bread for the road.':'Three bread and two fish.'},()=>{
    f.meal=c.day
    if(!f.roof){c.heal(c.maxHp);c.give('bread');c.log('The bread is dark and heavy and well buttered. The carpenter eats four slices.')}
    else{c.give('bread',3);c.give('fish',2);c.log('The line jerks twice. You haul it in fast before the crows get your lunch.')}
  })
}
