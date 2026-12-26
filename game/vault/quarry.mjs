import { sky,total,digBonus,install,fixtures } from './plant.mjs'
import { drink,roadMark } from './littleroads.mjs'
import { gate,pos,row,around,rock,plans,sections,short,page,buy,route,frontier,intact,span,powered,tide,plus,list,addAll,records,hurt,workers } from './rules.mjs'

export function collapse(c,i) {
  const f=c.f,r=f.rooms[i]
  r.ruin=true; r.strain=0; r.post=false; r.wet=0
  r.trap='';r.rails=false
  const rescue=[i,...around(i)].some(j=>f.rooms[j].rig==='horn')
  const crew=rescue?[]:workers(f).filter(p=>p.job===i)
  for(const p of crew)hurt(p,3)
  f.falls++
  const text=pos(i)+' caves in. '+(crew.length?crew.map(p=>p.name).join(', ')+' carried out by stretcher. ':'')+'The air tastes of old pennies. Repair from any open neighbour.'
  records(f,text)
  return text
}
export function weather(c,siphon) {
  const f=c.f, rooms=f.rooms, out=[], high=tide(f)
  if(high)out.push('High water. A line of oily froth goes up the guide ropes.')
  // First gravity, then sideways overflow. Retaining lips keep a wheel running.
  for(const [i,r] of rooms.entries()) if(intact(r)) {
    if(r.type==='a'&&!r.plug)r.wet+=(high?3:1)+(sky(c).storm?1:0)
    if(r.type==='h'&&r.wet)r.wet--
    if(i===gate)r.wet=0
  }
  drink(c,out)
  for(const [i,r] of rooms.entries()) if(intact(r)&&r.wet) {
    const down=rooms[i+5]
    const keep=r.lip?2:0
    if(down&&intact(down)&&r.wet>keep) {
      const n=Math.min(r.wet-keep,Math.max(0,5-down.wet))
      down.wet+=n;r.wet-=n
    }
    for(const j of around(i)) if(row(i)===row(j)&&intact(rooms[j])&&r.wet>=3&&rooms[j].wet<r.wet-1) {
      rooms[j].wet++;r.wet--
    }
    r.wet=Math.min(5,r.wet)
  }
  const on=powered(f)
  for(const [i,r] of rooms.entries())if(intact(r)&&r.site==='pump'&&!r.off) {
    for(const j of [i,...around(i)])if(intact(rooms[j]))rooms[j].wet=Math.max(0,rooms[j].wet-(on.has(i)?3:1))
  }
  rooms[gate].wet=0
  const drowned=[]
  for(const [i,r] of rooms.entries()) if(intact(r)) {
    if(siphon&&r.wet>=3)r.wet--
    if(r.wet>=3&&r.site)drowned.push(pos(i))
    if(!span(f,i))r.strain=0
    else if(++r.strain>=2)out.push(collapse(c,i))
    else out.push('Cracking at '+pos(i)+'! Prop before next watch.')
  }
  if(drowned.length)out.push('Flooded — '+drowned.join(', ')+'.')
  return out
}
export function mapText(f) {
  const d=route(f.rooms),on=powered(f)
  if(f.page==='map')return 'Select a level, then a room. Letters run west to east, A through E. Water flows down, then spills sideways at 3. The gate at C1 drains freely. A crack gives one watch to prop a roof.'
  const i=f.focus,r=f.rooms[i],view=frontier(f,i,d)||f.survey||r.cut
  if(f.page==='floor')return 'Level '+row(i)+' · Select a room to dig, build, assign work or install machinery. A tilde gives water depth.'
  if(!view)return pos(i)+' · No sound comes through. Open a neighbouring face or order a survey.'
  const [name,yieldBag,desc]=rock[r.type]
  const status=r.cut?[
    roadMark(f,i),
    r.site?plans[r.site][2]:'',
    r.closed?'Open from next door to restore traffic.':r.ruin?'The fittings are still there under the fall.':
      r.wet>=3?'Under water. Bail from next door.':!(i in d)?'No path to C1.':d[i]+(d[i]===1?' step':' steps')+' from the gate.',
    span(f,i)?(r.strain?'Will collapse next watch!':'Will crack next watch.')+' A post protects this roof and eases its neighbours.':'',
    r.plug?'Spring capped.':'',r.lip?'Retains 2 water.':'',r.rails?'Rail and power shaft laid.':'',
    r.rig?fixtures[r.rig][0]+' · '+fixtures[r.rig][3]+(r.rig==='cistern'?' Holds '+r.tank+'.':''):'',
    r.trim?'Carving · '+r.trim+'.':'',r.trap?'Trap · '+r.trap+'.':'',r.hook?'Sail drive attached.':'',
    list(r.pile)?'On site · '+list(r.pile)+'.':'',
    'Remaining cuts · '+r.vein+'.',
    workers(f).filter(p=>p.job===i).map(p=>p.name).join(', ')
  ].filter(Boolean).join(' '):'First cut · '+list(yieldBag)+'.'
  return pos(i)+' · '+short(f,i,d,on)+(r.cut?' on '+name:'')+'. '+desc+'\n\n'+status
}
export function survey(c,add,inspect,orders) {
  const f=c.f, rooms=f.rooms, i=f.focus, r=rooms[i], d=route(rooms),on=powered(f)
  const label=j=>pos(j)+' · '+short(f,j,d,on)
  const select=(j,group)=>add('room'+pos(j),label(j),{hours:0,group},()=>{f.focus=j;f.page='room'})
  if(f.page==='map') {
    for(let a=0;a<35;a+=5) {
      const names=rooms.slice(a,a+5).map((_,k)=>short(f,a+k,d,on))
      add('level'+row(a),'Level '+row(a),{group:'Cross section',hours:0,hint:names.join(' / ')},()=>{f.focus=a;f.page='floor'})
    }
    if(!f.survey)buy(c,add,'survey','Map every uncut seam','Cross section',{glass:1},'Sounding rods reveal seven levels.',()=>{
      f.survey=true;c.xp('lore',2);c.log('The ringing of the rods gives the hill an outline. Down the middle is a great curve like a rib.')
    },{hours:3})
    return
  }
  if(f.page==='floor') {
    const a=i-i%5
    for(let k=a;k<a+5;k++)select(k,'Level '+row(a))
    return
  }
  const back=()=>page(add,f,'room','Return to '+pos(i),'','Plans')
  if(f.page==='build') {
    for(const [id,title] of [['home','Household'],['industry','Industry'],['works','Engineering & civic']])
      page(add,f,id,title,sections[id].map(k=>plans[k][0]).join(' · '),'Plans')
    back()
    return
  }
  if(sections[f.page]) {
    for(const kind of sections[f.page]) {
      const [name,cost,hint]=plans[kind]
      buy(c,add,'build'+kind,'Build '+name,'Plans',cost,hint,()=>{
        r.site=kind; f.page='room'; c.xp('craft')
        c.log('A child brings you a little red flag with “'+name+'” on it. It goes into the model at '+pos(i)+'.')
      },{hours:2,disabled:r.site||!(i in d)?'Requires an open, accessible room':''})
    }
    back()
    return
  }
  if(f.page==='plant'){install(c,add,i);back();return}
  if(f.page==='fit') {
    if(i in d&&i!==gate) {
      if(r.site==='motor'&&f.bags&&!r.hook)add('bag','Attach a lift bag',{group:'Fittings',hint:'Permanent drive without water.'},()=>{
        f.bags--;r.hook=true;c.log('The wheel begins turning the moment you let go of the rope.')
      })
      if(!r.rails)buy(c,add,'rail','Lay cart rails','Fittings',{iron:1},'Carries power from wheels and halves haul cost.',()=>{
        r.rails=true;c.log('The little brass shaft spins easily in its cradle beneath the track.')
      })
      if(!r.lip)add('lip','Raise a weir',{group:'Fittings',hint:'Retain up to two water before it can drop.'},()=>{
        r.lip=true;c.log('Old roof flags set on edge and packed with clay. The toes of your boots are under water.')
      })
      else add('nolip','Break the weir',{group:'Fittings'},()=>{r.lip=false;c.log('Water can drop freely on the next watch.')})
      if(!r.trap)for(const [id,bill,text] of [
        ['shears',{iron:2},'Cuts three off a troop entering this room once.'],
        ['cask',{pitch:2},'Six damage if dry. Lost in a flood.'],
        ['gong',{blocks:2},'Calls two extra defenders here every round.']
      ])buy(c,add,'trap'+id,'Set '+id,'Fittings',bill,text,()=>{r.trap=id;c.log('The trip-wire vanishes into a crack between the flags.')})
      else add('untrap','Dismantle '+r.trap,{group:'Fittings'},()=>{r.trap='';c.log('You slide out the wire before someone breaks an ankle.')})
      if(!r.trim)for(const [id,bill,hint] of [
        ['swallows',{blocks:2},'Comfort for neighbouring sleepers.'],
        ['grapes',{glass:1},'Inspire cooks and crafters here.'],
        ['scales',{jewels:1},'Hardens this wall against invaders.']
      ])buy(c,add,'trim'+id,'Carve '+id,'Carving',bill,hint,()=>{
        r.trim=id;c.log('No chalk drawing ever survives the first blow. The '+id+' find their own way out.');c.xp('craft')
      },{hours:2})
    }
    back()
    return
  }
  if(f.page==='orders'){orders(c,add,i);back();return}
  const access=frontier(f,i,d)
  if(!r.cut) {
    add('dig','Excavate '+pos(i),{group:'Quarry',hours:total(c,'craft','dig')>=4?1:2,hint:access?'First cut goes straight to the gate. Nearby roofs may need props.':'',disabled:access?'':'Open a neighbouring passage first'},()=>{
      r.cut=true
      const [name,haul,text]=rock[r.type]
      addAll(f.stock,haul)
      c.xp('craft')
      c.log('At '+pos(i)+' the pick strikes '+name+'. '+text+' '+list(haul)+' to C1.')
      digBonus(c,i)
      if(r.type==='k')inspect(c,i,true)
      const loose=[i,...around(i)].filter(j=>span(f,j))
      if(loose.length)c.log('Long spans at '+loose.map(pos).join(', ')+'. Check before sounding the watch.')
    })
  } else if(i!==gate) {
    if(r.ruin)add('clear','Dig out the fall',{group:'Repairs',hours:3,disabled:access?'':'Reach a neighbouring room',hint:'Restore the room with a permanent rubble pier.'},()=>{
      r.ruin=false;r.post=true;plus(f.stock,'blocks',2)
      c.log('Two wagonloads of stone. Under the heap, '+(r.site?plans[r.site][0]:'the passage')+' with a shape like a handprint in its floor.')
      if(c.mark('rescue','Rebuilt after a fall at Smallbeer'))c.xp('heart',2)
    })
    else if(r.closed)add('unseal','Open the bulkhead',{group:'Repairs',disabled:access?'':'Reach a neighbouring room'},()=>{
      r.closed=false;c.log('One of the dogs leaps right through the manhole.')
    })
    else if(access) {
      if(r.wet)add('dry','Bail water',{group:'Repairs',hours:2,hint:'Remove all water from '+pos(i)+'.'},()=>{
        r.wet=0;c.log('Up the bucket chain come several startled newts and a tiny silver fish with no front end.')
      })
      if(r.type==='a') {
        if(!r.plug)buy(c,add,'cap','Cap spring','Repairs',{blocks:1},'Stop the inflow here.',()=>{
          r.plug=true;c.log('You drive in a tapered stone until the hammer jumps back out of your grasp.')
        })
        else add('tap','Reopen spring',{group:'Repairs'},()=>{r.plug=false;c.log('A smell of cold snow. The spring will run again next watch.')})
      }
      if(!r.post)buy(c,add,'prop','Prop this roof','Repairs',{blocks:1},'Stable here, less strain one room away.',()=>{
        r.post=true;r.strain=0;c.log('A wedge of slate, a rattle of chips. The strain comes off the arch.')
      })
      add('seal','Seal the room',{group:'Repairs',hint:'Halts traffic, work, water and invaders. Reopen from a neighbour.'},()=>{
        r.closed=true;r.strain=0;c.log('A steel lip comes down over each door. Anyone beyond must wait for a way home.')
      })
      if(i in d) {
        if(!r.site)page(add,f,'build','Build here','Household, industry or civic plans.','Room')
        else {
          orders(c,add,i)
          add('strip','Strip '+plans[r.site][0],{group:'Room',hint:'Returns one of each building material. Keeps fittings and piles. Releases workers.'},()=>{
            for(const k of Object.keys(plans[r.site][1]))plus(f.stock,k)
            for(const p of f.people){if(p.job===i)p.job='free';if(p.bed===i)p.bed=-1}
            r.site='';r.order='';r.off=false;c.log('The carpenter pulls out the last nail with his teeth. A bare chamber again.')
          })
        }
        if(list(r.pile))add('porter','Carry all to C1',{group:'Room',hours:1+Math.floor(d[i]/4),hint:list(r.pile)},()=>{
          addAll(f.stock,r.pile);r.pile={};c.log('You shift the last crate off your back and feel six inches taller.')
        })
        page(add,f,'fit','Fit the room','Rails, weir, traps and carving.','Room')
        page(add,f,'plant',r.rig?fixtures[r.rig][0]:'Install machinery','Uses real parts from the pattern room.','Room')
        if(r.type==='k')inspect(c,i,false,add)
      }
    }
  }
  for(const j of around(i))select(j,'Adjacent')
  page(add,f,'floor','All rooms on level '+row(i),'','Adjacent')
}
