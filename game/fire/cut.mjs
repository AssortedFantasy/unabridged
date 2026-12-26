import {use,tool} from './rack.mjs'
import {keys,ores} from './forge.mjs'
// The seam table is stable. A rotating flood changes the toll, never the ore.
// name, ore index, yield, air, effect
const seams=[
  [['Milk teeth',1,2,1,'cold'],['The old organ',3,2,1,'vent'],['Horse vein',2,2,1,'soft']],
  [['The blue hollow',4,2,2,'wet'],['Men’s washing',2,3,2,'soft'],['Tinkers’ lane',3,3,2,'vent']],
  [['Candlemas',5,2,3,'hot'],['The tumbled sea',4,3,2,'cold'],['Rattling beach',1,3,2,'wet']],
  [['The hot mill',5,2,3,'hot'],['The tilt',3,2,1,'vent'],['Pit chapel',5,3,3,'hot']],
  [['The nursery',1,4,2,'cold'],['The pursers’ lift',5,3,2,'wet'],['The drain',4,4,1,'wet']],
]
const tricks={
  hot:'Extra 2 air unless you have cold ore. Uses up the chill.',
  soft:'Find a wedge. Use it to cross two columns once.',
  cold:'Cool the bag against a hot seam.',
  wet:'Lose one loose ore on the way out unless you drain the cut.',
  vent:'Gain 1 air after cutting.',
}
const letters=['west','middle','east']
function toll(m,i){
  const [,,,air,kind]=seams[m.depth][i]
  return air+Number(m.flood===i&&!m.dry)+Number(kind==='hot'&&!m.chill)*2
}
function choices(m){
  return [0,1,2].filter(i=>m.depth===0||Math.abs(m.pos-i)<2||m.wedge)
}
const cargo=m=>m.bag.map(k=>ores[k][0]).join(', ')||'empty'
// A chalk line remembers the approach, never the last door. Run every
// cut against today's water and air, including vents and spent wedges.
function dig(m,i){
  const [,ore,count,,kind]=seams[m.depth][i]
  m.air-=toll(m,i)
  if(Math.abs(m.pos-i)>1)m.wedge=false
  m.pos=i
  m.depth++
  m.path?.push(i)
  for(let j=0;j<count;j++)m.bag.push(keys[ore])
  if(kind==='vent')m.air++
  if(kind==='wet')m.wet=true
  if(kind==='cold')m.chill=true
  if(kind==='hot')m.chill=false
  if(kind==='soft')m.wedge=true
  m.flood=(m.flood+1)%3
}
function chalk(c,add,m){
  const path=c.f.chalk
  if(m.depth||!path)return
  const copy={...m,path:[],bag:[]}
  let blocked=''
  for(const i of path){
    if(copy.air<toll(copy,i)){
      blocked='Need '+(toll(copy,i)-copy.air)+' more air at '+seams[copy.depth][i][0]+'. Try rope or drain the cut.'
      break
    }
    dig(copy,i)
  }
  add('chalkline','Follow the chalk to the fifth level',{group:'Mine',hours:4,disabled:blocked,
    hint:path.map(i=>letters[i]).join(' → ')+(blocked?'':'. '+copy.air+' air left. '+cargo(copy)+(copy.wet&&!copy.dry?' · wet':'')+'.')},()=>{
    c.f.cut=copy
    c.log('The white lines on the roof end at an enormous thumbprint. Your thumb fits it. '+copy.air+' air left.')
  })
}
export function pitScene(f){
  const m=f.cut
  if(!m) return 'The first cut costs one air plus one in the flooded column. Bring up a bag at any time. Rime on the west, Tongue in the middle, Rose on the east. Tide and Noon are deeper. The fifth level holds something left behind.\n\nFor a longer shift equip an iron candle at Nail Row or bring rope. Stock the plain forge with iron sand from the scree.'
  const hint=m.depth===5?'A lift basket, empty. Its rope goes down instead of up.':m.depth===4?'The doors you have opened are '+(f.doors.map(i=>letters[i]).join(', ')||'none')+'.':'The next cut can shift one column either way. Return at any time.'
  return 'Depth '+m.depth+'/5 · '+m.air+' air · '+(m.dry?'dry':letters[m.flood]+' flooded')+(m.wedge?' · wedge':'')+(m.chill?' · chilled':'')+'.\nBag · '+cargo(m)+'. '+(m.wet&&!m.dry?'Wet ore. Lose the first piece on exit.':'')+'\n\n'+hint
}
export function pit(c,add){
  const f=c.f,m=f.cut
  if(!m){
    add('scree','Sift iron sand',{group:'Spoil heaps',hint:'Collect four ore.',hours:2},()=>{
      c.give('ore',4)
      c.log('You wash the black sand out of the red. For a while your fingers will leave bright marks on anything you touch.')
    })
    add('wash','Work the salt house',{group:'Spoil heaps',hours:2,hint:'Gather two salt and one wood.'},()=>{
      c.give('salt',2);c.give('wood')
      c.log('You lift a lid of new salt off the pool. The wooden rake is too thick with crystals to use again.')
    })
    const p=tool(c,'light'),lit=p?.kind==='light'
    const air=7+3*Number(lit)+Math.min(3,c.trait('dig'))+Number(c.rank('wild')>=4)
    add('cut','Enter the seams',{group:'Mine',hint:(lit?'Spend one candle use. ':'')+'Start with '+air+' air. Dig adds up to 3. Wild 4 adds one. Fire 2 chills the bag.'},()=>{
      f.cut={depth:0,path:[],bag:[],air,pos:1,wedge:false,dry:f.resolution==='journey',wet:false,chill:c.trait('fire')>=2,rope:false,flood:c.rand(3)}
      if(lit) use(c,p)
      c.log('You take the air bladder from the peg. The more you breathe the tighter it will fit your chest.')
    })
    add('bathe','Grow Tide on a cold wire',{group:'Refining',hours:2,cost:{fireRime:1,salt:1},hint:'Gain two Tide.'},()=>{
      c.give('fireTide',2)
      c.log('When you pull the wire through the pool it comes up heavy with tiny blue fish. They stop wriggling as soon as you weigh them.')
    })
    add('burn','Burn Tide and Tongue together',{group:'Refining',hours:3,cost:{fireTongue:1,fireTide:1,wood:1},hint:'Gain two Noon.'},()=>{
      c.give('fireSun',2)
      c.log('In the last blue inch of flame the two metals change places so quickly you can only see a circle of white light.')
    })
    if(c.has('iron')) add('wire','Draw out wire flowers',{group:'Refining',cost:{iron:1},hint:'Gain one each of Rime, Rose and Tongue.'},()=>{
      for(const k of keys.slice(1,4)) c.give(k)
      c.log('A frost crystal, a red thorn and a little curl of gold. You look in the die for what is left of the iron.')
    })
    return
  }
  chalk(c,add,m)
  if(f.resolution==='hinge'&&!m.depth)add('halfway','Take the lower cage to level three',{group:'Mine',hours:0,hint:'Skip the first two cuts and their air costs. Start in the middle.'},()=>{
    m.depth=2
    c.log('Two Sus pull two levers. The cage stops exactly between them. Through the bars you see a beach covered in white teeth.')
  })
  if(f.resolution==='garden'&&m.depth&&!m.bloom){
    const [name,k,count]=seams[m.depth-1][m.pos]
    add('bloom','Grow a second seam · '+name,{group:'Mine',hours:1,disabled:m.air?'':'Need 1 air.',hint:'Once per descent. Spend 1 air for another '+count+' '+ores[keys[k]][0]+'.'},()=>{
      m.air--;m.bloom=true
      for(let j=0;j<count;j++)m.bag.push(keys[k])
      c.log('You push one grain into the earth between two ticks. A bee makes a hundred journeys and a little tree grows round your hand, heavy with metal.')
    })
  }
  if(!m.dry&&m.depth<5&&c.rank('lore')>=3&&!m.divert) add('course','Divert the flood',{group:'Mine',hours:0,hint:'Lore 3. Shift the flooded column one place east, once per descent.'},()=>{
    m.divert=true
    m.flood=(m.flood+1)%3
    c.log('The old survey cuts are still there under the moss. You prise a plug from the one marked with a blue cross.')
  })
  if(m.depth<5) for(const i of choices(m)){
    const [n,ore,count,,kind]=seams[m.depth][i],cost=toll(m,i)
    add('dig'+i,letters[i]+' · '+n,{group:'Cut',hours:1,disabled:m.air<cost?'Need '+cost+' air.':'',hint:cost+' air for '+count+' '+ores[keys[ore]][0]+'. '+tricks[kind]},()=>{
      dig(m,i)
      c.log(n+'. The shoring ticks once for every stone you put in the bag. '+m.air+' air remaining.')
      if(m.depth===5&&m.path?.length===5){
        if(!f.chalk)c.log('You chalk the turns on the roof. Next trip you can follow the same four cuts and pick another door.')
        f.chalk=m.path.slice(0,4)
      }
      if(m.depth===5&&!f.doors.includes(i)){
        f.doors.push(i)
        if(f.resolution){
          c.log(({journey:'Behind the door, a row of empty hooks where the street used to hang.',hinge:'A girl passes on the stairs below. She looks up just in time to catch you looking down.',garden:'A white petal slips through the grille. It takes the rest of the shift to fall into your palm.'})[f.resolution])
        }else c.log([
          'Through a small barred window you see a schoolroom. A boy is halfway out of his desk. A piece of chalk hangs in midair. On the blackboard someone has written the date of the Reversal.',
          'A woman is running for the lift. You recognise the tattoo of a little saw on her wrist. Old Su, thirty years younger. A lamp is spilling oil from her other hand. Each drop hangs separately in the air.',
          'Behind the drain door an orchard is in flower. You can see a bee halfway inside a blossom. You wait your last minute to see whether the bee will come out. It does not.'
        ][i])
        if(f.doors.length===3){
          c.mark('witness','Looked through all three doors under Stoke')
          c.give('fireDial')
          c.log('Three little slivers of glass have worked their way into your glove. They make a dial. '+(f.resolution?'It keeps perfect time.':'You can hear it trying to tick. Show it at the old lift.'))
        }
      }
    })
  }
  if(!m.rope&&m.depth<5) add('rope','Hang an air line',{group:'Mine',cost:{rope:1},hint:'Add 4 air once this trip.'},()=>{
    m.air+=4;m.rope=true
    c.log('A miner on the ledge works the bellows with his feet.')
  })
  if(!m.dry) add('drain','Prop the sluice',{group:'Mine',cost:{wood:1},hint:'Drain the flooded column and save all wet ore.'},()=>{
    m.dry=true
    c.log('Water drops down the shaft in a single white sheet.')
  })
  add('haul','Wind the cage up',{group:'Mine',hint:m.wet&&!m.dry?'Lose one '+ores[m.bag[0]][0]+' to the water.':'Keep the whole bag.'},()=>{
    if(m.wet&&!m.dry) m.bag.shift()
    for(const k of m.bag) c.give(k)
    if(m.depth>=3) c.xp('wild',2)
    c.log('Your bag comes up '+(m.bag.length?'with '+cargo(m):'empty')+'. You wait a little for the air to come out of your ears.')
    f.cut=null
  })
}
