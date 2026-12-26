// deepPit via deep:descend at mine. Items deepPearl, deepHorn, deepShell.
// Milestones deep:atlas (survey), deep:river (Orr restored), deep:choir (freed singers),
// deep:mill (industrial end), deep:divorce, deep:refuge, deep:herdsman.
// Indices run W/C/E across, then down. The pipe rotates one bank at each floor.
// Only pit actions consume wick. The system sleeps when the winding drum stops.

import {stores,newRail,collect,rescueBeat,incident,lead,startShift,dogsAndTools,debris,family} from './deep/rescue.mjs'
import {tailoring} from './marrow/kit.mjs'
import {shiftTests} from './deep/tests.mjs'
import {boatItems,boatState,boatActions,boatScene} from './deep/marchioness.mjs'
import {boatTests} from './deep/boats.mjs'
import {vanLead,returnVan,dispatchVan} from './deep/van.mjs'

const chambers = [
  ['Dog Shelf', 'The first miners kennelled their hounds here. Little worn steps lead to a window over a three-day fall.'],
  ['Foreman’s Hat', 'A felt hat large enough to sleep in caps the master cistern. A diagram stitched into its brim shows three pipes going down together in a braid.'],
  ['The Kilns', 'A row of women in clay aprons. One lacks a head. These are the hollow moulds that once made the aprons.'],
  ['Wool Road', 'Wagon ruts across a vault of crystal. A child has written her name in the dirt under the glass, backwards and a thousand feet tall.'],
  ['Penny Drop', 'The dead miners’ fund is a well. Small change falls audibly for the length of an ordinary funeral.'],
  ['Boiling Stable', 'A boiling brook vanishes into a stall. Water runs out at the back as cold as a horse’s teeth.'],
  ['House of Wives', 'The citizens of Tern grow a second skeleton at marriage. You can see its delicate salt fingers clasped around their ribs.'],
  ['Tern Station', 'Three rails come up through the platform, turn sharp as hooks and plunge back down. A porter’s badge lies on the tiles, still ticking.'],
  ['Bright Heap', 'A tip of discarded husbands. Some have been patched together into garden furniture. Someone is reading a newspaper on himself.'],
  ['The Plucked Room', 'Each ceiling hair ends in a bulb of yellow fat. An old guild notice lists the ones you may pull without waking the hill.'],
  ['Widow’s Landing', 'Out here even a whisper feels like a liquid in your ears. A thousand stone cages float upside down in the air beyond the rail.'],
  ['Customs', 'A long desk, a reed pen, a very short list of permitted emotions. At the top, by a wide margin, is professional interest.'],
  ['Amber Ward', 'Bees the size of scythes have been stacked neatly here in slabs of resin. Each has a bowl of thin broth and a visiting hour.'],
  ['Choir Loft', 'The railway’s motive power is song. As each cage rises the singers in the next take a deeper breath.'],
  ['Counterweight', 'Rows of pale throats through brass grommets. Sister Debt, a mollusc with six singing mouths, shows you her tongue. On it a foreman has punched a time card.'],
  ['Second Sky', 'The floor goes blue all the way down. Near your boots a thread of cirrus frays on a submerged steeple.'],
  ['Wreck of the Marchioness', 'Orr boatmen used to lose their barges at a single bend. One lies here in its old paint, six leagues above its mast.'],
  ['Sulphur Garden', 'The gardeners here prune for sound. A low wall of topiary coughs politely as you pass.'],
  ['Bed of Coins', 'The well ends here. Every penny is balanced on edge, patiently rolling uphill, making no headway against the weight of the waterless river.'],
  ['Old Mouth', 'A stone trout big enough to swallow the ferry has three sockets for eyes. One looks up the dry tributary. Two look at a water mill.'],
  ['The Rowing School', 'A narrow bench seats nine. The pull of each oar moves a little mountain under the transparent floor.']
]
const banks = ['W','C','E']
const pos = i => (1+Math.floor(i/3))+banks[i%3]
const seam = [
  ['chalk', 'salt', 1, 2, 'A clam falls open. A minute white landscape inside it goes out in a puff.'],
  ['bog iron', 'ore', 2, 2, 'Red runnels show the shape of roots that held this bank together before the Orr moved.'],
  ['jet', 'oil', 2, 2, 'You wring a thimbleful of night from an armful of old trees.'],
  ['native steel', 'iron', 3, 1, 'One hard blow. The fracture shines like the edge of a whetted knife.'],
  ['vug', 'gem', 4, 1, 'One little room inside another, beautifully furnished in points.'],
  ['glass nautilus', 'deepShell', 3, 1, 'Inside the last turn of the spiral an ocean the size of a tear goes on having tides.']
]
// 0 = shell, positive = bite, negative = a charge (evade or turn it against the seam).
const beasts = [
  ['pit mastiff', 5, [0,2,-4], 'bread','A blind dog sniffs for the hand on the other end of your knife.'],
  ['slag crab', 7, [0,0,-6], 'fish','A row of pick heads unfolds from its back.'],
  ['furnace eel', 6, [2,2,-5,0], 'salt','The bones in the eel’s neck shine orange through its skin.'],
  ['winding bull', 10, [-7,0,3], 'herb','Its horns turn in opposite directions, winding up a terrible spring.'],
  ['sextons', 8, [3,-5,3,0], 'oil','A little congregation in coats of shale closes ranks. They have brought enough spades for everyone.'],
  ['widow’s louse', 11, [0,4,-8,0], 'deepShell','A flat white parasite detaches itself from the roof. You can still see the shape of the mountain in its belly.']
]
const start = () => ({
  ...newRail(),rooms:[], valves:[], wet:[], bag:{}, lamp:0, strain:0, at:1,
  friend:-1, anchors:[], kit:{}, wife:'', choir:'', end:'', tours:0, seen:[],
  pump:true, cycle:0, chart:false, recruits:[],march:boatState()
})
const room = f => f.rooms[f.at]
const count = bag => Object.values(bag).reduce((a,b)=>a+b,0)
const cargo = (c,bag) => Object.entries(bag).map(([key,n])=>n+' × '+c.item(key).name).join(', ') || 'empty'
const capacity = c => (c.f.kit.hod ? 14 : 7)+Math.max(0,Math.min(12,c.trait('haul')))
const maxLight = c => (c.f.kit.lens ? 22 : 13)+5*Number(c.wears('deepLamp'))+6*Number(c.has('deepStern'))
const calm = f => (f.choir==='free'?11:8)+2*Number(f.court==='accord')
const wet = (f,i) => f.wet.includes(i)
const turns = ['straight','east','west']
function course(f) {
  const path=[1]
  for(const turn of f.valves) path.push(path.length*3 + (path.at(-1)+turn)%3)
  return path
}
function fill(c) {
  const f=c.f
  f.rooms=chambers.map((_,i)=>{
    const bank=i%3, depth=Math.floor(i/3)
    const kind=bank===1 ? Math.min(3,Math.floor(depth/2)) : Math.min(5,c.rand(3)+Math.floor(depth*.7))
    const enemy=bank===1 || i===6 || i===14 ? -1 : c.rand(Math.min(6,depth+2))
    return { kind, gas:bank!==1 && (i===5 || c.rand(3)===0), pearl:0,
      left:bank===1 ? 1 : 2+c.rand(2), enemy, hp:enemy<0 ? 0 : beasts[enemy][1],
      beat:0, stash:{}, drained:false }
  })
  f.valves=Array.from({length:6},()=>c.rand(3))
  f.pump=true
  f.wet=[]
  f.cycle++
}
function arrive(c,i) {
  const f=c.f
  f.at=i
  if(f.march.future==='pilot'&&i%3===1&&i!==1&&!f.anchors.includes(i))f.anchors.push(i)
  f.sorting=false
  if(!f.seen.includes(i)) {
    f.seen.push(i)
    c.xp('lore')
    if(f.seen.length===21) {
      c.mark('atlas','Mapped every station of the drowned railway')
      c.log('You connect the last two pencil lines. The blank between the tracks is the exact outline of the old river. The survey office pays 30 crowns.')
      c.give('coin',30)
    }
  }
  if(room(f).hp) c.log(beasts[room(f).enemy][4])
}
function pack(c,item,n=1) {
  const f=c.f, r=room(f), fit=Math.max(0,Math.min(n,capacity(c)-count(f.bag)))
  if(fit) f.bag[item]=(f.bag[item]||0)+fit
  if(n>fit) {
    r.stash[item]=(r.stash[item]||0)+n-fit
    c.log('No room. Cached at '+pos(f.at)+' · '+(n-fit)+' × '+c.item(item).name+'.')
  }
  return fit
}
function extract(c) {
  const f=c.f
  for(const [id,n] of Object.entries(f.bag)) c.give(id,n)
  c.log('The cage hits daylight with a bang. Nell writes on her cuff. Haul — '+cargo(c,f.bag)+'.')
  f.bag={}

  c.move('mine')
}
function intent(f) {
  const r=room(f)
  if(!r.hp) return 0
  const moves=beasts[r.enemy][2]
  return moves[r.beat % moves.length]
}
function intentNext(f) {
  const r=room(f), moves=beasts[r.enemy][2], a=moves[(r.beat+1)%moves.length]
  return a<0?'charge '+(-a):a?'bite '+a:'shell'
}
function fell(c,r=room(c.f)) {
  r.hp=0
  r.pearl=Number(r.pearl)+1 // Older saves use a boolean for a single loose pearl.
  c.log('A pressure pearl rattles loose from the ear of the '+beasts[r.enemy][0]+'.')
  c.xp('blade',2)
}
function dig(c) {
  const r=room(c.f), [,item,,n,line]=seam[r.kind]
  r.left--
  const fit=pack(c,item,n)
  c.log(line+(fit?' Packed '+fit+' × '+c.item(item).name+'.':''))
  c.xp('craft')
}
// Resolve exactly one local beat after the player's effect. Movement resolves at the origin.
function beat(c,noise=0,guard=0,target=null) {
  const f=c.f, r=room(f), attack=intent(f)
  rescueBeat(c,noise)
  let hurt=f.lamp ? 0 : 2
  f.lamp=Math.max(0,f.lamp-1)
  if(!f.lamp) c.log(hurt ? 'The dark bites for 2 before protection.' : 'Your wick goes out. Each railway beat now costs 2 health before protection. You can still ring for extraction safely.')
  if(r.hp) {
    r.beat++
    if(attack) {
      const wound=Math.max(0,Math.abs(attack)-guard-Number(!!f.kit.coat)-Number(f.friend!==-1)-Number(wet(f,f.at)))
      c.log('The '+beasts[r.enemy][0]+(attack<0?' charges':' bites')+' for '+wound+'.')
      hurt+=wound
    }
  }
  f.strain+=noise
  if(f.strain>=calm(f)) {
    f.strain=0
    hurt+=4
    const lost=Object.keys(f.bag)[0]
    if(lost) {
      r.stash[lost]=(r.stash[lost]||0)+f.bag[lost]
      delete f.bag[lost]
    }
    c.log('A slab jumps out of the wall. Rockburst · 4 damage before protection.'+(lost ? ' Your '+c.item(lost).name+' is pinned under it at '+pos(f.at)+'.' : ''))
  }
  if(hurt) {
    const before=c.hp
    c.hurt(hurt)
    if(c.trait('guard')) c.log('After protection you lose '+(before-c.hp)+' health.')
    if(!c.hp) {
      if(target!==null)c.log('You collapse before leaving '+pos(f.at)+'.')
      return
    }
  }
  if(target!==null) arrive(c,target)
}
function flood(c) {
  const f=c.f
  f.wet=course(f)
  f.pump=false
  c.log('Seven bronze knocks. Water takes '+f.wet.map(pos).join(' → ')+'.')
  f.wet.forEach(i=>{
    const r=f.rooms[i]
    if(r.gas) {
      r.gas=false
      r.pearl=Number(r.pearl)+1
      c.log(pos(i)+' — Firedamp condenses into a pressure pearl.')
    }
    if(r.hp) {
      r.hp=Math.max(0,r.hp-4)
      if(!r.hp) fell(c,r)
      else c.log(pos(i)+' — The '+beasts[r.enemy][0]+' loses 4 health.')
    }
  })
  if(wet(f,6) && !f.wife) c.log('An outraged chorus from the House of Wives. “Our wedding bones! Fetch the solicitor!”')
  if(wet(f,14) && !f.choir) c.log('The cage locks at Counterweight swell open. The singers hold them with their tongues.')
  if(wet(f,19)) c.log('The eye sockets at Old Mouth begin to weep. The Orr can run again.')
}
const upgrades = [
  ['lens','Grind a lamp lens',{deepPearl:1},'Start each trip with 22 beats of light instead of 13.'],
  ['hod','Weave a double hod',{rope:1,cloth:1},'Carry fourteen finds instead of seven.'],
  ['coat','Rivet a scale coat',{iron:2},'Reduce every bite and charge by one.'],
  ['tap','Fit a pressure tap',{deepShell:1,ore:2},'Recharge the cistern from any station.']
]
function surface(c,add) {
  const f=c.f
  function lower(i) {
    if(!f.rooms.length) fill(c)
    f.lamp=maxLight(c)
    f.strain=0
    f.petUses=1+Number(c.rank('heart')+c.rank('wild')>=6)
    startShift(c)
    f.tours++
    c.move('deepPit')
    c.log('Nell pulls the release with her teeth. “One wick per shift. Ring to come up, even in a fight. Lose your footing and you’ll have to go back for your stuff.”')
    arrive(c,i)
  }
  add('descend','Ride Nell’s cage below the mine',{hint:'Explore 21 stations. Call the cage back anywhere to bank your finds.'},()=>lower(1))
  if(!f.tours) return
  for(const i of f.recruits) if(f.friend!==i) add('kennel'+i,'Take the '+beasts[i][0],{group:'Pit guards',hint:petMoves[i][1]},()=>{
    f.friend=i
    c.log('It hears your step and comes to the little gate before you get there.')
  })
  for(const i of f.anchors) add('skip'+i,'Lower to '+pos(i)+' · '+chambers[i][0],{group:'Cage stops'},()=>lower(i))
  for(const [key,label,cost,hint] of upgrades) if(!f.kit[key]) {
    add(key,label,{group:'Nell’s workshop',cost,hint},()=>{
      f.kit[key]=true
      c.log('Nell stamps a little flying pig into the metal. “That’s so you know I stand by it.” '+hint)
      c.xp('craft',2)
    })
  }
  if(!c.has('deepHorn')) add('horn','Make a winding horn',{group:'Nell’s workshop',cost:{deepShell:1,deepPearl:1},hint:'Drive any beast out. Adds 5 strain.'},()=>{
    c.give('deepHorn')
    c.log('You loosen the pearl until it turns freely in the shell. The first note brings down three pigeons and Nell’s laundry.')
  })
  if(c.has('deepPearl')) add('sell','Sell a pearl for 9 coin',{cost:{deepPearl:1}},()=>{
    c.give('coin',9)
    c.log('Nell holds it in her fist until it squeaks. “Real.”')
  })
  if(f.seen.length>=7) add('shift','Wind the railway to the next seam',{hours:6,disabled:f.bell==='ready'||f.bell==='running'?'Finish the rescue or send the reserve crew':'',hint:'Replace veins, beasts and pipes. Abandon all caches. Keep settlements, survey and cage stops.'},()=>{
    fill(c)
    c.log('The platform stays dead level while the mountain rotates. At the sixth hour you bite down on a tooth you lost in childhood.')
  })
}
// Moving one stack is a real beat, even during a rescue or in a fight.
// Opening the hod is free. Retain the ordinary one-beat bulk recovery.
function sortHod(c,add){
  const f=c.f,r=room(f),group='Hod and cache',free=Math.max(0,capacity(c)-count(f.bag))
  if(!count(f.bag)&&!count(r.stash))return
  const open=f.sorting===f.at
  add('sort',open?'Close the hod':'Sort hod and cache',{group,hours:0,hint:'Inspect for free. Transfer one stack per beat. Beasts still act.'},()=>{
    f.sorting=open?false:f.at
    c.log(open?'You draw the straps tight.':'You set the hod between your boots. The oldest stack lies nearest the lid.')
  })
  if(!open)return
  for(const [id,n] of Object.entries(f.bag))add('store'+id,'Cache '+n+' × '+c.item(id).name,{group,hint:'One beat. Leave the whole stack at '+pos(f.at)+' until the seam changes.'},()=>{
    r.stash[id]=(r.stash[id]||0)+n
    delete f.bag[id]
    c.log('You scratch '+pos(f.at)+' on the slab above your '+c.item(id).name.toLowerCase()+'.')
    beat(c)
  })
  for(const [id,n] of Object.entries(r.stash))add('pick'+id,'Take '+Math.min(free||n,n)+' × '+c.item(id).name,{group,disabled:free?'':'Make room in the hod',hint:'One beat. The rest stays under the slab.'},()=>{
    delete r.stash[id]
    const qty=pack(c,id,n)
    c.log('You wrap '+qty+' × '+c.item(id).name+' and pack it beside the lamp.')
    beat(c)
  })
}
function conflict(c,add) {
  const f=c.f,r=room(f)
  const [name,,,food]=beasts[r.enemy]
  const attack=intent(f), group='Face the '+name
  const hit=(attack ? Math.max(1,3+Math.floor((c.rank('blade')+c.trait('might'))/3)) : 1)+Number(f.friend>=0)
  add('strike','Cut for '+hit,{group,hint:'If it lives, it acts. Shells blunt your blade. Adds 1 strain.'},()=>{
    r.hp-=hit
    c.log('You cut low, where the body joins its shadow.')
    if(r.hp<=0) fell(c)
    beat(c,1)
  })
  add('parry',attack<0?'Sidestep into the seam':'Brace behind your pick',{group,hint:attack<0?'Avoid the charge, deal 3 damage and break one layer for 2 strain.':'Block 4 damage. Reduce strain by 1.'},()=>{
    if(attack<0) {
      c.log('The whole weight of the animal comes down against the wall.')
      if(r.left) dig(c)
      r.hp-=3
      if(r.hp<=0) fell(c)
      beat(c,2,10)
    } else {
      c.log('You set the butt of your pick in a crack and wait.')
      f.strain=Math.max(0,f.strain-1)
      beat(c,0,4)
    }
  })
  const familiar=f.recruits.includes(r.enemy) || c.rank('heart')+c.rank('wild')>=6+r.enemy || c.done('marrow:fullmoon')
  add('tame','Take it on as a pit guard',{group,cost:familiar?{}:{[food]:1},hint:'Replaces your guard. +1 attack and protection. '+petMoves[r.enemy][1]+(familiar?' No bait needed.':'')},()=>{
    f.friend=r.enemy
    if(!f.recruits.includes(r.enemy)) f.recruits.push(r.enemy)
    if(f.recruits.length>=4) c.mark('herdsman','Befriended four species below the Delve')
    r.hp=0
    c.log((familiar?'It comes to you without bait.':'It sniffs your offering.')+' A cautious mouth closes around your wrist, then lets go. Now it won’t leave your side.')
    c.xp('wild',2)
    beat(c)
  })
  if(c.has('deepHorn')) add('blow','Sound the winding horn',{group,hint:'Drive it off for 5 strain. No pearl.'},()=>{
    r.hp=0
    c.log('It runs ahead of the sound until the two are indistinguishable.')
    beat(c,5)
  })
}
const petMoves=[
  ['Find buried goods','Fetch the first stack in the nearest cache.'],
  ['Lock claws around a prop','Bring strain down to zero without losing light.'],
  ['Burn the lamp clean','Recover six beats of light.'],
  ['Charge the wall','Dig a layer for no strain.'],
  ['March on a beast','Drive the local beast away.'],
  ['Scrape a pearl','Extract a pearl from local gas without fire.']
]
function trained(c,add) {
  const f=c.f,i=f.friend,r=room(f)
  if(i<0 || !f.petUses)return
  const [label,hint]=petMoves[i]
  const distance=j=>Math.abs(j%3-f.at%3)+Math.abs(Math.floor(j/3)-Math.floor(f.at/3))
  const nearest=i===0?f.rooms.flatMap((v,j)=>count(v.stash)?[j]:[]).sort((a,b)=>distance(a)-distance(b))[0]:undefined
  const available=[nearest!==undefined && count(f.bag)<capacity(c),f.strain>0,true,r.left>0,r.hp>0,r.gas][i]
  if(!available)return
  const target=i===0?' '+pos(nearest)+' · '+c.item(Object.keys(f.rooms[nearest].stash)[0]).name+'.':''
  add('guard',label,{group:'Pit guard · '+beasts[i][0],hint:hint+target+' No beat. Uses left '+f.petUses+'.',hours:0},()=>{
    f.petUses--
    if(i===0) {
      const stash=f.rooms[nearest].stash,k=Object.keys(stash)[0]
      const n=Math.min(stash[k],capacity(c)-count(f.bag))
      stash[k]-=n
      if(!stash[k]) delete stash[k]
      pack(c,k,n)
      c.log('The dog comes back covered in wet clay. In his jaws '+c.item(k).name+' × '+n+' from '+pos(nearest)+'.')
    } else if(i===1) {
      f.strain=0;c.log('The crab locks into place. One by one its little legs stop vibrating.')
    } else if(i===2) {
      f.lamp+=6;c.log('The eel glows at the edges. A little tongue of light runs up the lamp wick.')
    } else if(i===3) {
      c.log('You set a finger on the spot. The bull shuts its eyes and goes to work.');dig(c)
    } else if(i===4) {
      r.hp=0;c.log('At the sight of an open grave and six earnest little faces the beast makes up its mind to leave.')
    } else {
      r.gas=false;pack(c,'deepPearl')
      c.log('A long slow breath in. A softer breath out. The louse places a pearl in your palm.')
    }
  })
}
function plumbing(c,add) {
  const f=c.f, layer=Math.floor(f.at/3), group='Cistern'
  if(f.at%3===1 && layer<6) {
    for(let t=0;t<3;t++) if(f.valves[layer]!==t) {
      const copy=[...f.valves]
      copy[layer]=t
      add('valve'+t,'Send next drop '+turns[t],{group,hint:'Projected flood · '+course({valves:copy}).map(pos).join(' → ')},()=>{
        f.valves[layer]=t
        c.log('All three pipes slew together. The next flood will run '+course(f).map(pos).join(' → ')+'.')
        beat(c)
      })
    }
  }
  if(c.rank('lore')+c.trait('focus')>=6 && layer<6 && f.at%3!==1) add('remote','Read the side valve',{group,hint:'Turn this level’s pipes once east without returning to the center. Lore and focus 6.'},()=>{
    f.valves[layer]=(f.valves[layer]+1)%3
    c.log('You trace the old chalk marks to the stopcock under the bench. Next flood · '+course(f).map(pos).join(' → ')+'.')
    beat(c)
  })
  if(f.pump) add('flush','Open the cistern',{group,hint:'Replace the wet path. Hit beasts for 4. Turn gas into pearls. Refill at 1C.'},()=>{
    flood(c)
    beat(c)
  })
  else if(f.at===1 || f.kit.tap) add('pump','Recharge the cistern',{group,hint:'Adds 2 strain.'},()=>{
    f.pump=true
    c.log('You lean into the wheel until the drinking noise stops.')
    beat(c,2)
  })
}
function people(c,add) {
  const f=c.f,i=f.at
  const choice=(key,label,hint,effect,cost={})=>add(key,label,{group:chambers[i][0],hint,cost},()=>{
    effect()
    beat(c)
  })
  if(i===6 && !f.wife) {
    if(wet(f,6)) choice('divorce','Witness the great divorce','Give everyone their own bones. Tern will shelter you and your guard.',()=>{
      f.wife='single'
      c.mark('divorce','Witnessed a whole city’s divorce')
      c.log('You swear that each of the four hundred names you just heard belongs to exactly one person. Two women immediately marry again. Their children make soup with the runoff.')
      c.xp('heart',3)
    })
    choice('graft','Renew the wedding bones','Bind the households permanently. Receive a share in the family salt works.',()=>{
      f.wife='bound'
      c.log('You seed each wet rib with a single grain. By supper every wife can feel the weather in her husband’s knees again. A young man at the back snaps his ticket to the surface in two.')
      c.give('salt',8)
      c.xp('craft',2)
    },{salt:2})
  }
  if(i===6 && f.wife==='single' && f.lamp<maxLight(c)-1) add('refuge','Sleep at the House of Wives',{hours:4,hint:'Refill lamp and health, clear strain.'},()=>{
    f.lamp=maxLight(c)
    f.strain=0
    c.heal(c.maxHp)
    c.mark('refuge','Slept in the new guest rooms at Tern')
    c.log('They put two marriage beds end to end. All night long you dream of falling short of the far pillow.')
  })
  if(i===8 && f.wife==='bound' && !room(f).hp && !room(f).drained) choice('works','Cut your share from the heap','Six salt per seam.',()=>{
    room(f).drained=true
    pack(c,'salt',6)
    c.log('An old gentleman lifts his hat so you can reach the good stuff.')
  })
  if(i===14 && !f.choir) {
    if(wet(f,14) || f.wife==='single') choice('free','Cut the choir loose','Permanently raise the rockburst threshold to 11.',()=>{
      f.choir='free'
      c.mark('choir','Gave the railway choir its voices back')
      c.log('They try out a few words, none of them printable. Debt laughs until all six mouths have the hiccups. The mountain, relieved of its perpetual high C, settles comfortably on its haunches.')
      c.xp('heart',3)
    })
    choice('conduct','Give Debt the baton','Keep the choir at work for wages. Unlock cage stops at every central landing.',()=>{
      f.choir='paid'
      f.anchors=[4,7,10,13,16,19]
      c.log('“Overtime,” says one of her mouths. “Holidays,” says another. The other four begin a round in which the foreman dies a number of quite different deaths. Every platform bell goes green.')
      c.xp('guile',3)
    },{coin:6})
  }
  if(i===19 && !f.end && wet(f,19)) {
    choice('river','Turn the trout upriver','Give the water back to the Orr. Fish the returned tributary at the quay.',()=>{
      f.end='river'
      c.mark('river','Restored the lost tributary of the Orr')
      c.log('At first it seems the barge is falling. Then you realise you are watching a ship rise through six leagues of rock. At the ferry they will be hauling drowned boats out of the trees for weeks.')
      c.xp('wild',3)
    })
    choice('mill','Turn both eyes to the mill','Feed the underground mill. Collect 24 coin and smelt ore at the mine.',()=>{
      f.end='mill'
      c.mark('mill','Put the old river to work')
      c.give('coin',24)
      c.log('The trout shuts its mouth. Two black millwheels begin to turn. Downstream a broad strip of white riverbed becomes, forever, the shortest road between two towns.')
      c.xp('craft',3)
    })
  }
}
function status(f,i) {
  const r=f.rooms[i]
  return [r.hp && beasts[r.enemy][0],r.left && seam[r.kind][0]+' × '+r.left,
    wet(f,i) && 'wet',r.gas && 'firedamp',r.pearl && (r.pearl>1?r.pearl+' pearls':'pearl'),count(r.stash) && 'cache'].filter(Boolean).join(', ')
}
function station(f) {
  if(f.van===f.at&&f.bell==='account')return (f.at===8?'Sol lies in the little white pay van under a blanket. A husband is sitting beside him, still holding the corner down. ':'The pay van waits where you left it. ')+'Winch it to 1C, or flood this stop and ride the counterweight straight up. A winding bull or haul 4 halves the strain.'
  if(f.at===6) return f.wife==='single' ? 'The guest beds are made.' : f.wife ? 'Take your family share at 3E.' : '“These bones make divorce impossible,” says Aunt Tarn. “Salt does run in water, though.” Flood 3W to dissolve the marriages.'
  if(f.at===14) return f.choir==='free' ? 'The empty cages swing gently.' : f.choir ? 'Debt conducts the evening shift.' : 'Flood 5E or bring the divorcees of Tern to pry the cages open. Debt will also hear proposals for paid work.'
  if(f.at===19) return f.end ? 'The water runs to the '+(f.end==='mill'?'mill.':'Orr.') : 'Bring a flood to 7C to wake the fish.'
}
function description(f) {
  const i=f.at
  if(i===6 && f.wife==='single') return 'Everyone wears their old wedding clothes, taken in at the ribs. On a line out back an astonishing number of little undershirts flap in the warm air.'
  if(i===13 && f.choir==='free') return 'Without the choir the cages rise slowly, lifted by hand. The foreman’s arms have begun to thicken.'
  if(i===14 && f.choir) return f.choir==='free' ? 'Sister Debt has taken up humming. She says it’s like walking about in your stocking feet.' : 'Six mouths, six wages. Sister Debt has brought a small cushion to stand on while she works.'
  if(i===16 && f.end==='river') return 'A barge-shaped cavity in the rock smells of tar. You can still make out the name in mirror writing.'
  if(i===19 && f.end) return f.end==='river' ? 'A riderless ferry shoots past the trout’s teeth, bound for daylight.' : 'Every revolution of the new wheel brings up three buckets of water and one of coins.'
  return chambers[i][1]
}
const enter=['go:green','go:market','go:pass','go:mine','deep:descend']
const straight=c=>c.f.valves[Math.floor(c.f.at/3)] ? 'deep:valve0' : 'wait'
const down='deep:down'
const pipe=Array.from({length:6},()=>[straight,down])
const east=c=>c.f.valves[Math.floor(c.f.at/3)]===1 ? 'wait' : 'deep:valve1'
const west=c=>c.f.valves[Math.floor(c.f.at/3)]===2 ? 'wait' : 'deep:valve2'
export default {
  id:'deep',title:'The drowned railway',
  places:{deepLaunch:{name:'The pressure launch',links:[],desc:'A boathouse under the keel of the Marchioness. The river runs along the ceiling here.'},deepPit:{name:'The drowned railway',links:[],desc:c=>{
    const i=c.f.at
    return pos(i)+' · '+chambers[i][0]+' — '+description(c.f)
  }}},
  items:{...stores,...boatItems}, bonuses:tailoring,
  guide:{at:'mine',text:'Ride a cage under Copper Delve to work the drowned railway and answer a call from the night shift.'},
  init:start,
  scene(c) {
    const f=c.f
    if(c.at==='deepLaunch')return boatScene(c)
    if(c.at!=='deepPit') return c.at==='mine'?incident(c):undefined
    const r=room(f), a=intent(f)
    const lines=[
      incident(c),station(f),
      'Lamp '+f.lamp+' beats · Strain '+f.strain+'/'+calm(f)+' · Load '+count(f.bag)+'/'+capacity(c)+' — '+cargo(c,f.bag)+(f.friend<0?'':' · Guard: '+beasts[f.friend][0]),
      status(f,f.at) || 'Worked out.',
      r.hp && (c.wears('deepLamp') || c.trait('sight')>=3 || c.rank('wild')>=5) && 'Following move · '+(intentNext(f)),
      r.hp && 'Health '+r.hp+'. Next: '+(a<0?'charge '+(-a):a?'bite '+a:'shell, no attack')+'. Even leaving on foot gives it a turn.',
      count(r.stash) && 'Cached here: '+cargo(c,r.stash),
      'Next flood '+(f.pump?'':'(refill at 1C) ')+course(f).map(pos).join(' → ')+(f.at%3===1 && f.at<19?' · Valve: '+turns[f.valves[Math.floor(f.at/3)]]+'.':'')
    ]
    if(f.chart) for(let i=0;i<21;i+=3) lines.push([i,i+1,i+2].map(j=>pos(j)+' '+(f.seen.includes(j)?chambers[j][0]:'?')+(count(f.rooms[j].stash)?' (cache)':'')+(wet(f,j)?' ~':'')).join(' / '))
    return lines.filter(Boolean).join('\n\n')
  },
  actions(c,add) {
    const f=c.f
    if(c.at==='deepLaunch'||c.at==='deepPit'||c.at==='quay')boatActions(c,add)
    if(c.at==='mine') {
      surface(c,add)
      dispatchVan(c,add,cargo)
      dogsAndTools(c,add)
      if(f.end==='mill') add('smelt','Roll ore into iron',{cost:{ore:1}},()=>{
        c.give('iron')
        c.log('The water hammer beats a year of winter out of the metal.')
      })
    }
    if(c.at==='mine' || c.at==='inn') family(c,add)
    if(c.at==='quay' && f.end==='river') add('net','Net the new tributary',{hours:2},()=>{
      c.give('fish',2)
      c.log('Two ghostly fish and a leaf from a tree that no one has ever seen.')
    })
    if(c.at!=='deepPit') return
    const i=f.at,r=room(f)
    trained(c,add)
    returnVan(c,add,beat)
    debris(c,add,beat)
    collect(c,add,beat,pack)
    if(r.hp) conflict(c,add)
    const group='Railway'
    for(const [key,j] of [['down',i+3],['up',i-3],['west',i-1],['east',i+1]]) {
      if(!chambers[j] || (Math.abs(j-i)===1 && Math.abs(i%3-j%3)>1)) continue
      add(key,pos(j)+' · '+chambers[j][0],{group,hint:status(f,j)},()=>{
        c.log('You take the '+(j>i+1?'ladder down':j<i-1?'ladder up':'narrow ledge')+' to '+pos(j)+'.')
        beat(c,0,0,j)
      })
    }
    add('out','Ring for extraction',{group,hint:'Return to the mine with your entire load. Always safe.'+(f.bell==='running'?' Rescue clock pauses.':'')},()=>extract(c))
    add('map',f.chart?'Fold map':'Show survey map',{group,hours:0,hint:'No wick cost. ~ means wet.'},()=>{
      f.chart=!f.chart
      c.log(f.chart?'You spread your damp survey on your knee.':'You fold along the old creases.')
    })
    if(i%3===1 && i!==1 && !f.anchors.includes(i)) add('anchor','Rig a cage stop',{group,cost:{rope:1},hint:'Land here directly on future trips.'},()=>{
      f.anchors.push(i)
      c.log('You tie the bell cord on with a fisherman’s bend.')
      beat(c)
    })
    people(c,add)
    const work='Work the seam'
    if(r.pearl) add('collect',r.pearl>1?'Gather '+r.pearl+' pressure pearls':'Gather pressure pearl',{group:work},()=>{
      pack(c,'deepPearl',Number(r.pearl))
      r.pearl=0
      c.log('It hurts your ears to touch it.')
      beat(c)
    })
    if(count(r.stash) && count(f.bag)<capacity(c)) add('recover','Recover cached goods',{group:work},()=>{
      const old=r.stash
      r.stash={}
      for(const [id,n] of Object.entries(old)) pack(c,id,n)
      c.log('You prise up the slab and reach in.')
      beat(c)
    })
    sortHod(c,add)
    if(r.left) {
      const [name,item,noise,n]=seam[r.kind]
      add('dig','Mine '+name,{group:work,hint:n+' × '+c.item(item).name+' for '+noise+' strain. At '+calm(f)+' take 4 damage and drop one stack.'},()=>{
        dig(c)
        beat(c,noise)
      })
    }
    if(r.gas) add('spark','Ignite firedamp',{group:work,hint:'Kill any beast. Destroy the seam. Add 6 strain.'},()=>{
      r.gas=false
      r.left=0
      if(r.hp) fell(c)
      c.log('You fall flat. A sheet of white fire irons the room overhead.')
      beat(c,6)
    })
    if(f.strain) add('hush','Listen for shifting rock',{group:work,hint:'Reduce strain by 3. Costs one beat.'},()=>{
      f.strain=Math.max(0,f.strain-3)
      c.log('A small tick, a hollow thump. The weight settles.')
      beat(c)
    })
    if(f.lamp<maxLight(c)) add('refill','Replace the wick',{group:work,cost:{oil:1},hint:'Full light. No beat.'},()=>{
      f.lamp=maxLight(c)
      c.log('The greenish flame straightens up.')
    })
    plumbing(c,add)
  },
  defeat(c,at) {
    const f=c.f
    if(at!=='deepPit'&&at!=='deepLaunch') return
    const stash=room(f).stash
    for(const [id,n] of Object.entries(f.bag)) stash[id]=(stash[id]||0)+n
    if(count(f.bag)) c.log('Nell finds the tag off your hod caught in the links of the chain. “'+pos(f.at)+'. I can put you back down.” Recover the cache before winding to a new seam.')
    f.bag={}

  },
  journal(c) {
    const f=c.f
    if(!f.tours) return
    return (lead(f)?lead(f)+' ':'')+(vanLead(f)?vanLead(f)+' ':'')+'Seam '+f.cycle+' · '+f.seen.length+'/21 surveyed. '+(!f.wife?'Wedding bones at 3W. ':'')+(!f.choir?'Captive choir at 5E. ':'')+(f.end==='river'?'Fish the new channel at Orr Ferry.':f.end==='mill'?'Smelt ore at Copper Delve.':'Use the central valves to flood 7C. East from E wraps to W.')+
      (f.rooms.some(r=>count(r.stash))?' Caches: '+f.rooms.flatMap((r,i)=>count(r.stash)?[pos(i)]:[]).join(', '):'')+
      (f.seen.includes(16)?' Pressure launch at 6C · '+f.march.log.length+'/10 finds.'+(f.march.boat?' Voyage paused or underway.':''):'')
  },
  tests:[
    ...boatTests,
    ...shiftTests,
    {name:'A flooded beast leaves a second pearl',steps:[enter,east,'deep:flush',down,'deep:east','deep:strike','deep:collect','deep:out'],check:c=>c.count('deepPearl')===2},
    {name:'Find the nearest cache by rail',steps:[enter,'deep:west','deep:tame',Array(3).fill('deep:dig'),'deep:scrape','deep:east','deep:east','deep:scrape','deep:west',down,'deep:scrape','deep:out','deep:descend',down,'deep:west','deep:guard'],check:c=>c.f.bag.deepChalk===1&&c.f.rooms[2].stash.deepGlass===1},
    {name:'full survey',steps:[enter,Array.from({length:7},(_,n)=>[n?['rest','deep:descend']:[],Array(n).fill(down),'deep:west','deep:east','deep:east','deep:out'])],check:c=>c.done('deep:atlas')},
    {name:'duel by the kilns',steps:[enter,'deep:east','deep:strike','deep:parry',...Array(5).fill(c=>room(c.f).hp?'deep:strike':'wait'),'deep:collect','deep:out'],check:c=>c.has('deepPearl')},
    {name:'straight to the Orr',steps:[enter,pipe,'deep:flush','deep:river','deep:out','go:pass','go:market','go:quay','deep:net'],check:c=>c.done('deep:river') && c.has('fish',2)},
    {name:'double diversion',steps:[enter,west,down,straight,down,west,down,straight,down,'deep:flush','deep:east','deep:free','deep:west','deep:up','deep:up','deep:west','deep:divorce','deep:refuge'],check:c=>c.done('deep:choir') && c.done('deep:divorce') && c.done('deep:refuge')},
    {name:'the mill',steps:[enter,pipe,'deep:flush','deep:mill','deep:out'],check:c=>c.done('deep:mill') && c.has('coin',36)},
    {name:'railway wages',steps:[enter,down,down,down,down,'deep:east','deep:conduct','deep:out','deep:skip19','deep:out','deep:shift'],check:c=>c.f.cycle===2 && c.f.anchors.length===6},
    {name:'gas fishing',steps:[enter,east,'deep:flush',down,'deep:east','deep:collect','deep:out','deep:lens'],check:c=>c.f.kit.lens},
    {name:'recover in the dark',steps:[enter,'deep:dig',Array.from({length:11},()=>[down,'deep:up']),enter,down,'deep:recover','deep:out'],check:c=>c.at==='mine' && c.has('salt',2)}
  ]
}
