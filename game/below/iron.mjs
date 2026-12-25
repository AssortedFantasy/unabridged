// Pressure doors below the main route. Work saved at a door persists between
// dives. The last step must land its payload in the ordinary intact hull.
import {district,active,present,eye,hand,stout} from '../sail/winter.mjs'
export const foundryItems={
  belowApron:{name:'Chain apron',desc:'Scored by a cable on the inside. Keeps one hip against the winch.',slot:'body',traits:{might:2,guard:1,dig:1},tags:'metal iron armour',value:21},
  belowSeal:{name:'Receiver cap',desc:'Wool lined in soft rubber. Keeps your ears warm.',slot:'head',traits:{warmth:2,focus:1,rain:1},tags:'cloth wool cap',value:13},
  belowHook:{name:'Deep grapnel',desc:'Carved in three parts. Doubles as a salvage hammer under pressure.',slot:'tool',traits:{dig:2,haul:1,craft:1},tags:'metal tool hook',value:17},
  belowChalk:{name:'White counting stick',desc:'The roster of a vanished station, in tally marks. A guide to water levels.',slot:'tool',traits:{focus:2,lore:1},tags:'record map stone',value:12},
  belowPay:{name:'Unclaimed pay packet',desc:'The last wages of a fireman at the submerged station. Ask at Thimble Drydock.',tags:'letter evidence',value:32}
}
const modes={
  normal:['Regular watch','Use the sphere as built.'],
  study:['Naturalist watch','Study takes the second seat. Bonus ink for plates. At 4 lore plus sight, draw free.'],
  tackle:['Salvage watch','Stow a reserve strut. Add 1 integrity plus 1 for every 3 craft and might up to 3 extra. Costs 1 air.'],
  rescue:['Receiver watch','Extend the tender’s air line by 1, plus up to 3 more for heart and speech. Pressure rating falls by 1.'],
  lead:['Lead diver','Higher pressure rating with blade and focus. No breathing stone at the Loom.']
}
function suit(c,key){
  return {
    air:key==='rescue'?1+Math.min(3,Math.floor(stout(c)/2)):key==='tackle'?-1:0,
    wood:key==='tackle'?1+Math.min(2,Math.floor(hand(c)/3)):0,
    pressure:key==='lead'?1+Math.min(2,Math.floor((c.rank('blade')+c.trait('focus'))/3)):key==='rescue'?-1:0,
    camera:key==='study'&&eye(c)>=4,
    hood:c.trait('warmth')+c.trait('rain')>=3,
    bladder:false,brand:false,net:false,cut:false,surge:false
  }
}
export function launch(c){
  const f=c.f
  f.watch=suit(c,f.job)
  if(district(c)?.tasks.includes('pump'))f.watch.air++
  if(c.done('wheel:pumps'))f.watch.pressure++
  f.watch.reserve=c.done('sail:aidlake')
  f.watch.spares=c.done('sail:kilnboat')
  f.watch.food=0
  f.watch.lamp=0
  f.payload=[]
  f.lock=''
}
export function reset(c){
  const f=c.f
  f.watch=null
  f.payload=[]
  f.lock=''
}
export const interior=f=>f.watch?.wood?4+f.watch.wood:4
export const camera=f=>f.watch?.camera||f.watch?.lamp
export const capable=(c,tool)=>tool==='hand'||c.f.fit.includes(tool)||tool==='ram'&&c.wears('belowHook')||
  tool==='grab'&&c.rank('craft')+c.trait('focus')>=5&&c.f.job==='tackle'
export function guard(c){
  if(!c.f.watch?.reserve)return false
  c.f.watch.reserve=false
  c.f.integrity=1
  c.log('The receiver bell drops over you like a thimble. The two hulls press together with a low creaking. You have one sound panel left.')
  return true
}
const doors={
  Loom:{
    title:'The silt door',start:[1,0],targets:[[3,1],[2,3]],id:'sluice',loot:'the watchman’s slate',
    desc:'A row of plugs at the bottom of the seam. The middle one blows a steady stream of mud into the water. Behind it the stone has a number, white on black.',
    scenes:['The outer leaf slides back. A small fish shoots out tail first. A second later the loose heads of a hundred iron rivets go with it.','There is no back wall. On the far side of the room, a long way off, you can see the feet of people walking about in dry air. The watchman left his slate on a hook at eye level.'],
    back:'There are sums on the back, all in pairs. A little boy lying on the dock reads off the pairs as if he were calling a square dance. He has seen his father set a works clock just like this.'
  },
  Dam:{
    title:'Iron Gallery',start:[0,1],targets:[[2,2],[1,3]],id:'stretcher',loot:'eight people in the bell train',
    desc:'There are eight small receivers in line outside the station, close enough together to touch. The first has a hat hanging from the wire to show the place is still occupied.',
    scenes:['For a moment you and the man in the first bell are breathing the same air. He is eating a raw carrot. The second man holds out a matchbox with a little white mouse asleep in it.','The last joint shuts with a little bark of escaping air. Eight short jerks on the bell rope, then one long pull. They are ready.'],
    back:'The mouse reaches daylight first. By the time the dockmaster comes to count the mouths it is asleep in somebody else’s box.'
  },
  Chime:{
    title:'The long dormitory',start:[4,0],targets:[[1,2],[3,3],[2,1]],id:'beds',loot:'the fireman’s pay',
    desc:'You come in through the kitchen chimney. Black flecks hang in the water. A little window at the foot of the shaft shows a table laid for a single man.',
    scenes:['The coats in the hall swing together. On the inside of each door someone has painted the shape of a key. Half the coats are small enough for a boy.','Each bunk has a bit of string over it with a spring clip at the end. Photographs, gloves, a roll of tobacco. On one of the strings a starched white collar is still folded round the clip.','A man stayed late to clear the fire and empty the ash pan. The pay envelope slipped down the lining of his coat. His name was Tyne.'],
    back:'Nobody at the sorting tables wants to sign for the packet. The ticket girl gives you an address in the yard, marked PRIVATE.'
  },
  Cloud:{
    title:'The down engine',start:[0,4],targets:[[3,2],[1,4],[4,0]],id:'engine',loot:'the engineer’s tools',
    desc:'Past the last cloud there is a still iron wheel, mistaken for the moon in half the old soundings. It has been running for so long that the groove in the rim is deep enough to hide a man.',
    scenes:['A smell of roast nuts gets through the ventilator. They used the oil of a little brown nut to grease this great wheel, imported by the barrel from the warm coast.','The old engineer has made a set of tools to use with either hand. Whoever came after has put a notch on the left handle of each.','You turn the whole wheel half a tooth. All the way up the cutting, the buckled teeth of the railway grind home. A shaft of daylight falls on the receiver tank.'],
    back:'The first men through the new opening are carrying a lunch basket on a long pole. They put down one chalk mark at every turning of the road.'
  }
}
export const gauges=()=>Object.fromEntries(Object.entries(doors).map(([k,v])=>[k,{p:[...v.start],at:0}]))
const level=(pair)=>'left '+pair[0]+', right '+pair[1]
function read(c){
  const f=c.f,d=doors[f.lock],g=f.gauges[f.lock],target=d.targets[g.at]
  if(!target)return 'The door is clear. Take '+d.loot+' aboard and surface.'
  const display='Seal '+(g.at+1)+'/'+d.targets.length+' · '+level(g.p)+' → '+level(target)+'.'
  return display+(eye(c)>=3&&d.targets[g.at+1]?' Following seal · '+level(d.targets[g.at+1])+'.':'')
}
export function instrument(c){
  const f=c.f
  if(f.lock)return doors[f.lock].title+'. '+read(c)
  return f.payload?.length?'Strapped outside · '+f.payload.map(k=>doors[k].loot).join(', ')+'.':''
}
function accessible(c,k){
  if(k==='Loom')return c.done('sail:winter')
  if(k==='Dam')return active(c)
  if(k==='Cloud')return c.done('below:beds')||c.done('wheel:locate')
  return k==='Chime'
}
// The bell train arrives after the ascent. Other adventures can shorten
// or lengthen this action, so settle on the actual clock before sail:after.
export function landTrain(c){
  if(!c.f.returningTrain)return
  delete c.f.returningTrain
  if(!active(c)||c.hour>district(c).deadline){
    c.log('The flood overtakes the line. You land a train of empty bells, each half full of water.')
    return
  }
  const d=doors.Dam
  if(!c.mark(d.id,'Recovered '+d.loot+' from '+d.title))return
  c.log(d.back)
  c.xp('heart',3)
  c.give('belowSeal')
}
export function trainHint(c,back){
  if(!c.f.payload.includes('Dam'))return ''
  if(!active(c))return 'The flood has already reached the bell train.'
  const left=district(c).deadline-c.hour
  return 'Bell train · '+left+'h to land.'+(back>left?' A normal ascent will arrive too late.':'')
}
export function opened(c){
  const f=c.f
  for(const k of f.payload||[]){
    const d=doors[k]
    if(k==='Dam'){
      f.returningTrain=true
      continue
    }
    if(!c.mark(d.id,'Recovered '+d.loot+' from '+d.title))continue
    c.log(d.back)
    c.xp('craft',3)
    if(k==='Loom')c.give('belowChalk')
    if(k==='Chime')c.give('belowPay')
    if(k==='Cloud'){
      c.give('belowHook')
      c.give('belowApron')
      c.log('The engine’s counterweight holds open a passage from the Loom to the Undersky. The road teams can now use the old flywheel on the cutting.')
    }
  }
  if(f.job==='study'&&f.roll.length){
    c.give('ink',Math.ceil(f.roll.length/2))
    c.log('The keeper scrapes the leftover pigment from the edges of the plates for your ink bottle.')
  }
}
function doorControl(c,add,d,g,drop){
  const f=c.f,goal=d.targets[g.at]
  const act=(id,label,options,fn)=>add(id,label,{group:d.title,...options},fn)
  act('back','Back away from the lock',{hours:0,hint:'The gauge readings stay where you leave them.'},()=>{
    f.lock=''
    c.log('The line pays out. Your window comes clear of the greasy rim.')
  })
  if(!goal){
    act('strap','Take '+d.loot,{hours:0,hint:'Keep it on the hull until you surface.'},()=>{
      f.payload.push(f.lock)
      f.lock=''
      c.log('You take the last turn round the cleat. The load hangs square.')
    })
    return
  }
  const [l,r]=g.p,dist=Math.abs(goal[0]-l)+Math.abs(goal[1]-r)
  function clear(){
    c.log(d.scenes[g.at])
    g.p=[...goal]
    g.at++
    c.log(read(c))
  }
  if(!dist){
    act('open','Slide the seal open',{hours:0},clear)
    return
  }
  const shift=(id,label,a,b,n=1,opt={})=>{
    if(a>4||a<0||b>4||b<0||l===a&&r===b)return
    act(id,label,{hours:n,hint:'Result · '+level([a,b])+'.',...opt},()=>{
      g.p=[a,b]
      c.log('The oil in the gauge lifts and settles. '+read(c))
    })
  }
  // One handle admits water to the left chamber. One drains the right.
  // The balance valve works both ways. Neither gauge can leave 0–4.
  shift('admit','Admit two to the left',Math.min(4,l+2),r)
  shift('bleed','Drain one from the right',l,r-1)
  shift('right','Pass one right',l-1,r+1)
  shift('left','Pass one left',l+1,r-1)
  if(capable(c,'ram')||c.trait('dig')+hand(c)>=4)shift('tap','Tap the upper plug',l+1,r)
  if(c.done('sail:lantern')||present(c,'lake'))shift('hot','Borrow the steam feed',l,Math.min(4,r+2))
  const effort=1+Number(present(c,'lake'))+Number(hand(c)>=4)
  if(dist<=effort) add('pry','Lever the seal across',{group:'Pressure tools',hours:0,hint:'Lose one hull to open now.'+(f.integrity===1?' This will break the hull.':'')},()=>{
    if(--f.integrity<=0&&!guard(c)){
      c.log('The lever goes through the plate.')
      drop()
    }else clear()
  })
  if(c.has('sailTackle'))add('draw','Use tackle on the seal',{cost:{sailTackle:1},group:'Pressure tools',hours:0,hint:'Force a seal to its target without damage.'},clear)
  if(c.has('belowBell')&&c.rank('lore')>=2)add('ring','Drop a pilot’s bell through the valve',{cost:{belowBell:1},group:'Pressure tools',hours:0,hint:'Sacrifice the bell to seat the seal.'},clear)
}
export function chamber(c,add,k,drop){
  const f=c.f,d=doors[k]
  if(!d)return false
  if(f.lock&&!accessible(c,k)){
    add('back','Disengage the empty bell train',{hours:0},()=>{
      f.lock=''
      c.log('The flood has passed through here. The signal wire hangs still.')
    })
    return true
  }
  if(!accessible(c,k)||c.done('below:'+d.id)||f.payload.includes(k))return false
  if(f.lock){
    doorControl(c,add,d,f.gauges[k],drop)
    return true
  }
  add('lock','Dock at '+d.title,{group:'Pressure work',hours:0,hint:'Match two gauges at each seal. Readings persist across dives.'},()=>{
    f.lock=k
    c.log(d.desc+' '+read(c))
  })
  return false
}
export function provisions(c,add,capacity){
  const f=c.f,w=f.watch
  if(!w)return
  const act=(id,label,cost,hint,fn)=>add(id,label,{group:'Diver’s kit',hours:0,cost,hint},fn)
  if(f.integrity<interior(f)&&(w.spares||c.has('sailPatch'))){
    const n=hand(c)>=4?3:2
    act('sealant',w.spares?'Drive the tile boat pin':'Stop the leak',w.spares?{}:{sailPatch:1},'Recover up to '+n+' integrity.',()=>{
      w.spares=false
      f.integrity=Math.min(interior(f),f.integrity+n)
      c.log('Your glove comes away wet but unbroken.')
    })
  }
  if(!w.bladder&&f.air<capacity&&c.has('sailTin'))
    act('relief','Feed the men at the pump',{sailTin:1},'Once a dive, recover up to '+(stout(c)>=4?4:2)+' air.',()=>{
      w.bladder=true
      f.air=Math.min(capacity,f.air+(stout(c)>=4?4:2))
      c.log('You give the dinner signal on the line. Six men change places with six others. The air comes in fast enough to whistle.')
    })
  if(!w.lamp&&!camera(f)&&c.has('sailFlare')&&!f.etched&&!f.fit.includes('lens'))
    act('flash','Light the shutter lamp',{sailFlare:1},'Free drawings for the remainder of this dive.',()=>{
      w.lamp=1
      c.log('A hard white glare on every surface. One after another the creatures turn to face it.')
    })
  if(!w.surge&&!w.hood&&f.air<=3&&c.has('sailWrap'))
    act('warm','Insulate the intake',{sailWrap:1},'Once a dive, recover one air.',()=>{
      w.surge=true
      f.air=Math.min(capacity,f.air+1)
      c.log('You wrap the blanket hard and close round the tube. One last full breath from the frozen end.')
    })
  if(!w.surge&&w.hood&&f.air<=3)
    act('warm','Clear the frosted intake',{},'Protective clothing gives one extra air once a dive.',()=>{
      w.surge=true
      f.air=Math.min(capacity,f.air+1)
      c.log('You press the warm lining of your coat against the tube. A white plug comes out in a single piece.')
    })
}
export function watches(c,add){
  const f=c.f
  if(f.page==='watch'){
    for(const [id,[name,desc]]of Object.entries(modes)){
      if(f.job===id)continue
      const t=suit(c,id)
      add('job'+id,name,{hours:0,group:'Duties',hint:desc+' Now '+t.air+' air change, '+t.wood+' extra hull, '+t.pressure+' pressure change.'},()=>{
        f.job=id
        f.page=''
        c.log('You take your name off the old roll. '+name+'. '+desc)
      })
    }
    return
  }
  if(f.page)return
  add('watch','Change diving watch',{hours:0,group:'Drydock',hint:'Specialise for a survey, salvage or rescue. Gear counted at launch.'},()=>{
    f.page='watch'
    c.log('The watch book is a little damp at the edges. Current duty · '+modes[f.job][0]+'.')
  })
  if(c.has('belowPay')&&!f.tyne){
    add('tyne','Read the folded address',{group:'The long dormitory'},()=>{
      f.tyne=true
      c.log('“Isla Tyne. Beside the old wheel yard. She knows the amount.” A note on the back says that if you find no one there the firm will take the envelope back and give you a finder’s fee.')
    })
  }
  if(c.has('belowPay')&&f.tyne)add('fee','Return the packet to the company',{group:'The long dormitory',cost:{belowPay:1},hint:'Keep 24 coin. Isla Tyne loses the wages.'},()=>{
    c.mark('fee','Collected the finder’s fee')
    c.give('coin',24)
    c.log('The paymaster settles with you out of his own pocket. The packet never goes in the till.')
  })
}
export function visitTyne(c,add){
  const f=c.f
  if(!f.tyne||!c.has('belowPay')||c.at!=='wheelYard')return
  add('isla','Take the wages to Isla Tyne',{cost:{belowPay:1},hint:'Refuse the finder’s fee. Open the room above the yard for the runners.'},()=>{
    c.mark('isla','Paid the last fireman’s wages to his widow')
    c.give('belowSeal')
    c.xp('heart',3)
    c.log('“I never knew what he earned. That was his business.” She takes a few coins and puts the rest on the counter to pay the rent on a room for the runners. The dispatch crew can stop there to cool the axles.')
  })
}

