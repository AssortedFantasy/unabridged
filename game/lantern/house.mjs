export const company={
  black:['Pip','Set a black sun like a second lamp. Its four rays blot out all light, even crosslight.'],
  hook:['Mull','Return to your hand lamp through any wall and pick it up in one beat.'],
  ice:['Reed','Once a trip, stop the tide, hunters and any double for two beats. You can still move and collect.']
}

// The people sitting at Vale's table determine which tricks are available
// for later runs. No particular household arrangement is needed to progress.
const visits={
  wash:['Pip','Nardo carries a little hoop of willow to school. When the children are made to show their shadows he sets it at his feet. From the back of the room you could take it for a bald head. Pip wants his mornings for swimming.',
    ['Teach Nardo the black sun','black','Pip joins the company.','You show Nardo how to carry a little soot on a spill. In a single morning he acquires a shadow three classrooms long. The master, an intelligent man, sits him by the stove.'],
    ['Put swimming on the timetable','swim','Every outing gets one more thread.','Vale takes a billhook to the schoolroom door and cuts another entrance down at water level. The children learn to swim in pairs, one above and one below. Pip becomes the district’s first lifeguard.']],
  ward:['Mull','Two lists on the ward wall. People the pump gang can get out by boat. Shadows light enough to take across in a folded sleeve. Mull reckons the best nurse should go wherever the gang will have to stop.',
    ['Run a sleeve ambulance','hook','Mull joins the company.','You haul them up two by two on bent pins and button thread. By evening Mull has you doing it one-handed while she practises a stitch on your other palm.'],
    ['Open the landing to the sick','mats','Earn a field apron. Vale keeps a free sickbed.','The carpets go into the lake. Bedpans on every windowsill, an oyster knife to take the lids off tins. The first night Mull gets one whole hour of sleep.']],
  foundry:['Reed','Reed’s daughter has learned to walk by standing on your eyelid while you sleep. When the lids close she has to run down one and up the other. She can do it in a blink. Her father would like to spend a year at home.',
    ['Let him stay home and build a nursery','nursery','Two more beats every trip.','Reed cuts the pump bell down and rolls it along on its rim. The yard fills with children who can squeeze under the lip and hide in the ringing for hours.'],
    ['Offer a place for both at the lantern','ice','Reed joins the company.','Reed bolts a wicker basket onto the clock, just where his daughter can get her teeth round the pendulum. When she bites, every clock in town stops.']]
}
export function people(c,add) {
  const f=c.f
  if(f.visit){
    const [name,,...plans]=visits[f.visit]
    for(const [label,id,hint,text] of plans)add(id,label,{group:name,hint:hint+(company[id]?' '+company[id][1]+' One companion at a time.':'')+' Permanent.'},()=>{
      f.pacts[f.visit]=id;f.visit=''
      if(company[id])f.companion=id
      if(id==='mats')c.give('lanternApron')
      c.log(text);c.xp('heart',2)
    })
    add('later','Leave it for later',{hours:0},()=>{f.visit='';c.log('You give the question some air.')})
    return true
  }
  for(const [k,[name,text]] of Object.entries(visits))if(f.records[k]&&!f.pacts[k]){
    add('talk'+k,'Sit down with '+name,{hours:0,group:'The kitchen'},()=>{f.visit=k;c.log(text)})
  }
  for(const [k,[name,hint]] of Object.entries(company))if(Object.values(f.pacts).includes(k)&&f.companion!==k){
    add('take'+k,'Take '+name+' along',{hours:0,group:'Company',hint},()=>{f.companion=k;c.log(name+' takes the seat next to yours. '+hint)})
  }
  if(f.pacts.ward==='mats'&&c.hp<c.maxHp)add('bed','Take a sickbed',{hours:2,hint:'Recover 10 health.'},()=>{
    c.heal(10);c.log('“Mind the seam,” Mull says. You turn onto your side. She peels a sheet of bad dreams from your back.')
  })
  return false
}

export function kit(c){
  const {pacts,companion,glass}=c.f
  const spare=c.tagged('light').length>0
  return {act:companion,charges:companion==='ice'?1:0,shift:c.done('below:skyschool')?1:c.done('below:schoolmates')?-1:0,
    extra:Number(spare)+2*Number(pacts.foundry==='nursery')+Number(c.rank('lore')+c.trait('sight')>=5),
    pad:Number(pacts.wash==='swim')+Number(c.rank('craft')+c.trait('focus')>=5),
    free:Number(glass)+Number(c.wears('sailLens')),tooth:!!c.state.bag.belowTooth}
}
export function kitchen(c){
  const f=c.f
  if(f.visit)return visits[f.visit][1]
  const {extra,pad,free,act}=kit(c)
  return [act?company[act].join(' · '):'',extra||pad||free?'Kit adds '+extra+' beats, '+pad+' thread, '+free+' instant switches.':'',
    c.state.bag.belowTooth?'Milk tooth · raise a stone on the last plain square you left, away from doors, hunters and dens. Lower it from anywhere.':'',
    f.pacts.ward==='mats'?'Mull is steaming bandages in the teapot.':'',
    f.pacts.wash==='swim'?'A whistle cuts the air. A dozen heads go under.':'',
    f.pacts.foundry==='nursery'?'The nursery bell hums. A tiny hand waves from the crack.':''].filter(Boolean).join('\n')
}

export function workshop(c,add){
  const f=c.f
  if(!f.records.wash)return
  const make=(id,label,cost,hint,fn)=>add(id,label,{group:'Vale’s bench',cost,hint},fn)
  if(!f.glass){
    const fit=()=>{f.glass=true;c.xp('craft',2);c.log('The thin edge of a day slips between two beats. Arm the shutter before turning a switch or mirror to save a beat, once each trip.')}
    if(c.state.bag.belowGlass)make('glass','Grind moon glass into a shutter',{belowGlass:1},'One instant switch each trip.',fit)
    make('imitate','Silver a shutter',{gem:1,oil:1},'One instant switch each trip. One moon glass from Thimble Drydock works too.',fit)
  }
  if(!f.made)make('weave','Sew a diver’s hood',{lanternLace:1,cloth:1},'Wear for sight and focus. Useful at Thimble Drydock.',()=>{
    f.made=true;c.give('lanternHood');c.xp('craft',2);c.log('A hundred pinholes. Each one admits a separate picture of Vale threading the last stitch.')
  })
  if(c.has('lanternLace'))make('sell','Sell lace to the widows',{lanternLace:1},'9 coin and two ink.',()=>{
    c.give('coin',9);c.give('ink',2);c.log('They take it apart with little combs. By night every woman at the table has a moustache.')
  })
}
