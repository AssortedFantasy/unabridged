// A pose is the set of engaged effects. Every pull reverses each effect
// on its cord. Sequence entries are absolute target poses, never commands.
// Proof sheets deliberately stay legible enough to work backwards by hand.
import {places,jobs,titles,eligible} from './notes.mjs'

export const controls=['Fingers','Shoulder','Knee','Jaw']
export const joints=['grip','reach','heel','sight']
export const pose=n=>joints.filter((k,i)=>n&(1<<i)).join(' + ')||'neutral'
export const seq=path=>path.map(pose).join(' → ')
const pop=n=>joints.filter((k,i)=>n&(1<<i)).length
export const profile=m=>m.map((n,i)=>controls[i]+' → '+(n?pose(n):'free')).join(' · ')
export const allStudies=f=>new Set(Object.values(f.studies).flat()).size
export const knows=(f,who)=>f.studies[who].length
export const signed=(f,k)=>f.proved.includes(k)
export const access=(c,r)=>r==='mill'?c.past==='mill':c.job===r

export const muscle=c=>Math.min(4,2+Number(c.rank('craft')>=3||allStudies(c.f)>=3)+Number(c.f.laminated||c.trait('might')>=2||allStudies(c.f)>=7))
const initial=[1,2,4,8]

export const parts={
  pin:['Pivot stock','A handful of short hard blanks for pins and stops.','material metal fastener'],
  pane:['Sight blank','A clear disc for the eye of an articulated frame.','material glass lens'],
  wire:['Return wire','A fine straight spring, for winding round a tumbler.','material wire metal'],
  cord:['Flat braid','A narrow web with very little give.','material rope fiber'],
}
export const stock=k=>'miller'+k
export const items=Object.fromEntries(Object.entries(parts).map(([k,[name,desc,tags]])=>[stock(k),{name,desc,tags,value:2}]))
Object.assign(items,{
  millerFrame:{name:'The second skeleton',desc:'Strap it on over your clothes. Active arms and senses follow the pose set at a mechanic’s bench. Needs the mill past or a craft calling.',slot:'body',tags:'frame machine'},
  millerPlug:{name:'Mott’s stop',desc:'A hard white stop cut by the old man’s own hand. Select a fitted socket under Body to switch it alone, whatever the routing.',tags:'keepsake'},
  millerProof:{name:'Reversing drum',desc:'A slotted cylinder carrying the four movements of an articulated body. Improves the live pose limit.',tags:'machine'},
})
export function record(c,s,which) {
  const f=c.f
  f.studies[which].push(c.at)
  if(!f.notes.includes(s.pose))f.notes.push(s.pose)
  c.give(stock(s.stock))
  if(which==='waste'){
    c.give(stock(s.stock));f.offcuts++
    if(knows(f,which)%3===0)c.give('cloth')
  }
  if(which==='join'){
    f.edges.push(s.beat)
    if(knows(f,which)%2===0)c.give('wood')
  }
  if(which==='clock'){
    f.reserve=Math.min(9,f.reserve+1)
    if(!f.ticks.includes(s.beat))f.ticks.push(s.beat)
  }
  if(which==='mill') {
    f.tuition++
    if(knows(f,which)%3===0)c.give('coin',4)
  }
  c.log(s[which].act+'\n\nStudy: '+pose(s.pose)+'. '+parts[s.stock][0]+(which==='waste'?' ×2':'')+'. '+({
    waste:'A scrap kept for a bypass. '+f.offcuts+' left.',
    join:'A board with a '+s.beat+' cut. Pair opposed cuts at the bench.',
    clock:'Caught one interval. '+f.reserve+'/9 spare strokes.',
    mill:'Marked on the old man’s rule. Every third drawing earns four coin.',
  })[which])
  if(allStudies(f)%3===0&&knows(f,which)>0)c.xp('craft',2)
  if(knows(f,which)===8){
    c.mark('eye'+which,'A trained eye · '+titles[which]);c.give('iron',2)
    c.log('Eight separate observations. You have enough to show a smith what you need. He cuts you two lengths off the bar.')
  }
  if(f.notes.length===15&&c.mark('alphabet','Fifteen movements on the same four cords')){
    c.give('millerProof')
    c.log('You arrange the fifteen observed movements around a cylinder with an empty place for rest. It will drive one more output under load.')
  }
}
const materials={pin:['steel','metal','bone','wood'],wire:['wire','bronze','iron','metal'],cord:['rope','fiber','cloth'],pane:['glass','crystal','gem']}
const supplies=(c,k)=>Object.keys(c.state.bag).filter(id=>{
  const i=c.item(id)
  return !i.slot&&id!=='key'&&!id.startsWith('miller')&&materials[k].some(t=>i.tags.includes(t))
})
function cut(c,k){
  c.f.blank=''
  c.give(stock(k),2);c.log('You gauge two pieces against one another. When you hold them up you can see no daylight between them.')
}
export function stockRoom(c,add) {
  const f=c.f,group='Small stock'
  const k=f.blank
  if(k){
    const ids=supplies(c,k),page=f.lot*6,name=parts[k][0].toLowerCase()
    add('shelves','Back to small stock',{group,hours:0},()=>{f.blank=''})
    add('buy'+k,'Buy two · '+name,{group,cost:{coin:3}},()=>cut(c,k))
    for(const id of ids.slice(page,page+6))add('cut'+id,'Use '+c.item(id).name,{group,cost:{[id]:1},hint:'Cut two · '+name+'.'},()=>cut(c,k))
    if(page)add('prev','Previous materials',{group,hours:0},()=>{f.lot--})
    if(page+6<ids.length)add('next','More materials',{group,hours:0},()=>{f.lot++})
    return
  }
  for(const k of Object.keys(materials)){
    const craft=supplies(c,k).length>0
    add('file'+k,'Prepare '+parts[k][0].toLowerCase(),{group,cost:craft?{}:{coin:3},hours:craft?0:1,hint:craft?'Choose a material or buy two for 3 coin.':'Buy two ready cut.'},()=>{
      if(!craft)return cut(c,k)
      f.blank=k;f.lot=0
    })
  }
  if(c.job==='join'){
    const valid=[...new Set(f.edges)].filter(a=>a<=3&&f.edges.includes(7-a))
    if(!valid.length)add('plain','Cut an opposing bevel',{group:'Joiner',cost:{wood:1},hint:'Add a cut opposite the first in stock, or start at 1.'},()=>{
      f.edges.push(f.edges.length?7-f.edges[0]:1);c.log('You run the plane the length of the jig. Cuts in stock: '+f.edges.join(', ')+'.')
    })
    for(const a of valid)add('scarf'+a,'Join '+a+' to '+(7-a),{group:'Joiner',hint:'Lock two opposed bevels. First pair counts as might 2 for lever capacity. Each pair gives a removable stop.'},()=>{
      for(const x of [a,7-a])f.edges.splice(f.edges.indexOf(x),1)
      f.laminated=true;f.stops++;c.give('wood');c.xp('craft')
      c.log('You bring two slopes into contact. Each sliding face has to climb the other before either piece can move. The seam vanishes. One spare stop for a proof.')
    })
  }
  if(c.job==='waste')for(const k of Object.keys(parts))if(c.has(stock(k))&&f.offcuts)add('strip'+k,'Unpick '+parts[k][0].toLowerCase(),{group:'Rag picker',cost:{[stock(k)]:1},hint:'Spend an offcut to recover one '+({pin:'iron',wire:'iron',cord:'rope',pane:'gem'})[k]+'.'},()=>{
    f.offcuts--;c.give(({pin:'iron',wire:'iron',cord:'rope',pane:'gem'})[k])
    c.log('There is one long sound piece inside the others. You take it out whole and put the rest back in the bag.')
  })
  if(c.job==='clock'&&f.ticks.length)add('wind','Wind the practice drum',{group:'Maker of small hours',hours:2,
    hint:'Store one spare stroke per different beat observed, up to nine.',disabled:f.reserve>=9?'Fully wound':''},()=>{
    f.reserve=Math.min(9,f.reserve+f.ticks.length)
    c.log('For a little while you hear the different beats one inside another. There is a small knock at the point of agreement.')
  })
  if(c.past==='mill'&&f.tuition>=2)add('copy','Sell a pair of movement drawings',{group:'Millwright',hint:'Use two study credits. Keep the movements. Gain six coin.'},()=>{
    f.tuition-=2;c.give('coin',6)
    c.log('You copy the useful part of a movement in black and put the wasted part in red. The man buying it cares only about the red.')
  })
}
export const stockText=c=>Object.keys(parts).map(k=>parts[k][0]+' '+c.count(stock(k))).join(' · ')+({
  join:'\nBevels '+(c.f.edges.join(', ')||'none')+'. Pair to 7. Stops '+c.f.stops+'.',
  waste:'\n'+c.f.offcuts+' bypass scraps. Spend here or borrow a motion in a proof.',
  clock:'\nBeat lengths '+(c.f.ticks.join(', ')||'none')+'. Extra strokes '+c.f.reserve+'/9.',
}[c.job]||'')+(c.past==='mill'?'\n'+c.f.tuition+' drawing credits.':'')

function slots(c){
  const f=c.f
  return f.index===-1?'Select a lever. A pull reverses every effect wired to it. Two pulls on the same effect cancel.':
    controls[f.index]+' reverses '+pose(f.routes[f.index])+'. Select any effect to connect or disconnect it.'
}
export const wiringText=c=>profile(c.f.routes)+'\n'+slots(c)+' Limit '+muscle(c)+' effects per pull. You can increase capacity by studying new places.'
export function wiring(c,add){
  const f=c.f,i=f.index
  controls.forEach((k,n)=>{
    if(i===n)return
    add('key'+n,k+' · '+(f.routes[n]?pose(f.routes[n]):'free'),{group:'Reeve a lever',hours:0},()=>{
      f.index=n;c.log(slots(c))
    })
  })
  if(i>=0)joints.forEach((k,n)=>{
    const m=1<<n,set=f.routes[i]&m,next=f.routes[i]^m
    add('effect'+n,(set?'Detach ':'Connect ')+k,{group:controls[i],hours:0,disabled:pop(next)>muscle(c)&&!set?'Too many effects':'',hint:next?'Pull for '+pose(next)+'.':'Leave the lever loose.'},()=>{
      f.routes[i]=next;c.log(slots(c))
    })
  })
  if(i>=0&&f.routes[i])add('slip','Unhook this lever',{group:controls[i],hours:0},()=>{
    f.routes[i]=0;c.log('All the eyes on the lever are clear.')
  })
  add('reset','Reeve straight through',{group:'Templates',hours:0,hint:'Reset to one effect per lever in order.'},()=>{
    f.routes=initial.slice();f.index=-1;c.log(profile(f.routes))
  })
  if(f.blueprints.length<6)add('save','Save the current routing',{group:'Templates',hours:0,input:{label:'Template name',initial:'Pattern '+(f.blueprints.length+1),limit:30}},value=>{
    f.blueprints.push({name:value||'Untitled',routes:f.routes.slice()})
    c.log('You prick the four rows of holes through a sheet of card. It is an exact copy.')
  })
  for(const [n,p] of f.blueprints.entries())add('load'+n,'Fit '+(n+1)+' · '+p.name,{group:'Templates',hours:0,hint:profile(p.routes)},()=>{
    f.routes=p.routes.slice();f.index=-1;c.log(profile(f.routes))
  })
  if(f.blueprints.length)add('erase','Discard latest template',{group:'Patterns',hours:0,hint:f.blueprints.at(-1).name},()=>{
    f.blueprints.pop();c.log('You tear the last card along its lines of holes.')
  })
}
const fittings={
  grip:[
    ['Ratchet palm','pin',{might:2,dig:1},'Two hooked fingers close a notch at a time. A stone weighing as much as you do will hang there until you turn your wrist.'],
    ['Balance fingers','wire',{craft:1,focus:2},'A steel ribbon runs back through the knuckles. At the handle you feel the first touch of a file at the far end of the arm.'],
    ['Split guard','cord',{guard:2,blade:1},'A second set of fingers closes round the guard and takes the shock of a hard strike.'],
  ],
  reach:[
    ['Porter’s back','cord',{haul:4,might:1},'The forearms run on rails. They reach down for a load and close over it against the breast.'],
    ['Sweep oars','pin',{sail:3,haul:2},'The arms unfold another arm’s length on each side. You can pull on both sweeps in one narrow boat.'],
    ['Sign rods','wire',{speech:3,heart:1},'Two black vanes rise above the crowd and speak what you say with your hands.'],
  ],
  heel:[
    ['Returning heel','wire',{speed:3,vigor:4},'The spring straightens under your heel. It will give back almost the whole of a running step.'],
    ['Snow shoes','cord',{warmth:3,rain:2},'A loose net opens on contact and closes before you lift the foot. Your weight hardly dents the snow.'],
    ['Soft feet','pin',{stealth:3,wild:1},'A row of little jointed pads tests the surface. Each pad waits for its neighbour to take the weight.'],
  ],
  sight:[
    ['Telescoping frame','pane',{sight:4,lore:1},'The lenses follow the tilt of your head. A distant face comes into focus before you finish turning.'],
    ['Mirror collar','pane',{sight:2,guile:1},'Two narrow views of what lies behind you sit just outside the main image.'],
    ['Tongue of light','wire',{spirit:3,focus:2},'A moving needle translates fluctuations in light into a light touch at the jaw. You can see a flame with your back to it.'],
  ],
}
const stats=e=>Object.entries(e).map(([k,n])=>k+' +'+n).join(', ')
const active=c=>c.state.gear.body==='millerFrame'&&c.state.bag.millerFrame&&eligible(c)
const power=c=>Math.min(4,2+Number(Boolean(c.state.bag.millerProof))+Number(c.f.complete||c.f.proved.length>=7))
const assembled=f=>f.attach.reduce((mask,n,i)=>n<0?mask:mask|(1<<i),0)
const partName=(f,n)=>f.attach[n]<0?'empty':fittings[joints[n]][f.attach[n]][0]
export const device=f=>joints.map((n,i)=>n+' · '+partName(f,i)).join('\n')
export function bonuses(c) {
  const f=c.f
  if(!f.live||!active(c))return
  const out={}
  for(const [i,n] of f.attach.entries())if(n>=0&&f.live&(1<<i)){
    for(const [k,v] of Object.entries(fittings[joints[i]][n][2]))out[k]=(out[k]||0)+v
  }
  return out
}
export const bodyText=c=>{
  const f=c.f
  if(!f.built)return 'Build a wearable skeleton to carry the motions into the world. Complete any two proofs and bring iron and wood. Field studies supply fittings.'
  return f.bodyName+' · '+(active(c)?'worn':'equip The second skeleton under Equipment')+' · '+pose(f.live)+' · limit '+power(c)+'\n'+device(f)+'\nOnly mounted effects engage when you pull. The live combination stays set. Earn more capacity by finding all 15 motions and passing seven proofs.'
}
export function body(c,add){
  const f=c.f
  if(!f.built){
    add('frame','Build an articulated body',{group:'Body',hours:3,cost:{wood:1,iron:1},disabled:f.proved.length<2?'Pass two different proofs':'',input:{label:'Name this body',initial:'The second skeleton',limit:42}},value=>{
      f.bodyName=value||'The second skeleton';f.built=true;c.give('millerFrame');c.mark('body','Built a second skeleton')
      c.log('You erect the figure in the middle of the floor and hang a coat on it. Even empty it has something of your posture. You drag it in front of a mirror and stand inside it. For a moment you cannot tell which of you moved first.')
    })
    return
  }
  for(const [i,j] of joints.entries())if(i!==f.socket)add('socket'+i,'Fit '+j,{group:'Fittings',hours:0,hint:partName(f,i)},()=>{
    f.socket=i;c.log('You open the '+j+' housing.')
  })
  const i=f.socket
  if(i>=0&&f.attach[i]>=0&&c.has('millerPlug')){
    const to=f.live^(1<<i)
    add('stop','Mott’s stop · '+(f.live&(1<<i)?'release ':'engage ')+joints[i],{group:joints[i],hours:0,
      hint:'Switch only this socket. Keep the wiring. Result · '+pose(to)+'.',disabled:pop(to)>power(c)?'Over capacity. Release another effect.':''},()=>{
      f.live=to
      c.log('You press the stop into the socket and lean on it until you feel the little give under your thumb. '+pose(to)+'.')
    })
  }
  if(i>=0)for(const [n,[name,mat,traits,story]] of fittings[joints[i]].entries()){
    if(f.attach[i]===n)continue
    const owned=f.spares.includes(i+'-'+n)
    add('mount'+n,name,{group:joints[i],cost:owned?{}:{[stock(mat)]:1},hours:owned?0:1,
      hint:stats(traits)+'. '+(owned?'Already made.':'Keep all previous fittings for reuse.')},()=>{
      f.attach[i]=n;f.live&=~(1<<i)
      if(!owned)f.spares.push(i+'-'+n)
      c.log(story+' Pull the control for '+joints[i]+' to engage it.')
      if(f.spares.length===12)c.mark('limbs','Made all twelve fittings')
    })
  }
  for(const [i,k] of controls.entries()){
    const m=f.routes[i]&assembled(f)
    if(!m)continue
    const to=f.live^m
    add('live'+i,k+' → '+pose(to),{group:'Actuate',hours:0,disabled:pop(to)>power(c)?'Over capacity. Release another effect or rewire.':'',hint:'Active while the frame is worn.'},()=>{
      f.live=to;c.log('The pawls lock. '+(active(c)?stats(bonuses(c)||{})||'The weight is off.':'Put the frame on to feel the difference.'))
    })
  }
  if(f.live)add('relax','Release the whole frame',{group:'Actuate',hours:0},()=>{
    f.live=0;c.log('The frame hangs quiet on its straps.')
  })
  if(assembled(f)===15&&c.has('millerProof')&&!f.complete)add('masterbody','Teach the frame your own gait',{hours:4,group:'Body',
    disabled:!active(c)?'Equip the frame':f.proved.length<5?'Pass five proofs':'',hint:'Allow every fitted effect to run at once.'},()=>{
    f.complete=true;c.mark('complete','Walked in a body of your own design');c.xp('craft',3)
    c.log('From one end of the street to the other. Back through the market. A turn on the stairs. Another. You go on until you can stop thinking about the place where leather meets skin.\n\nSomeone calls “'+c.name+'!” You turn, lifting your head, bringing the arm up, finding the speaker with the far lens. Only when you are already speaking do you realise all four things happened at once.')
  })
}
