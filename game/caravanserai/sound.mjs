// The Sound is one place. The punt and the animals occupy independent cells in
// a 4×4 grid. Only manoeuvres advance the four local beats. No time-based tick.
import {stationInit,station,deskText,note,origin} from './station.mjs'
export const sound='caravanseraiSound'
export const names=['Turnstone','Button','Kettle']
const short=['cow','calf','bull']
const terrain=[
  ['Tin Beach','Somebody has hung a little brass bell from the washing line. It rings when the lake rises against the shore.'],
  ['The School','A row of pale heads withdraws from the water. Your boat passes over a carpet of snail shells worn down to the nacre.'],
  ['Low Lip','The ceiling dips so low you can leave a thumbprint in it. Something with six toes walked on the mud up there when the world was upside down.'],
  ['Blue Mouth','The air is wonderfully cold. Thin streamers of blue salt trail from the open mouth of a tunnel. Somewhere above it a horse is striking a board with a hoof.'],
  ['Kiln Rock','The kiln is blind. You put your ear to the firebox and hear the dull thud of an oar striking the side of a boat.'],
  ['Column','A solid pillar of black salt.'],
  ['Arch of Feathers','The white arch is made of feathers, a winter roost turned to stone. The point of the punt disturbs a flock of their reflections.'],
  ['White Fall','A river as thick as a rope falls from a very great height. You can smell the grass growing at the top of it.'],
  ['Pearl Steps','Fat bubbles stick to the steps like loose pearls. When they break the entire cave smells of mint.'],
  ['Hook Spit','A spit of paper-thin shells. Each bears a little map of the rest of the world in alternating rings of plenty and want.'],
  ['The Calling Place','The slightest sound returns in three voices, two of them your own. A metal strap is bolted to the floor.'],
  ['Narrows','The rock is polished on both sides at the height of a bull’s shoulder. A sleeve of white clay runs south to the gate.'],
  ['House of Reeds','The roots of a great reed bed hang down into a hall with a vaulted ceiling. In the interstices the brown light is thick with seeds.'],
  ['Ferry Lamp','A strand of raw silk runs under the water. You take it between finger and thumb. At the far end, very faintly, someone pulls back.'],
  ['Column','A solid pillar of black salt.'],
  ['Salt Gate','A wall of yellow clay plugs the bottom of a deep white gullet. Behind it you can hear a river as loud as an army.']
]
const phases=['low','rising','high','falling']
const goal={3:'Blue Mouth',12:'House of Reeds',15:'Salt Gate'}
const address=i=>'ABCD'[i%4]+(1+Math.floor(i/4))
const label=i=>address(i)+' '+terrain[i][0]
const column=i=>i===5||i===14
const closed=(i,p)=>i===2&&p===2||i===7&&p===1||i===9&&(p===0||p===3)
const direction=(a,b)=>a===b?0:a%4===b%4?4*Math.sign(b-a):a>>2===b>>2?Math.sign(b-a):0
function clear(a,b){
  const d=direction(a,b)
  if(!d)return false
  for(let i=a+d;i!==b;i+=d)if(column(i))return false
  return true
}
function near(a,d){
  const b=a+d
  return b>=0&&b<16&&!column(b)&&direction(a,b)===d
}
const tuned=(c)=>c.f.ward||c.f.lesson||c.f.class||c.f.reedpipe||c.rank('wild')>=5||c.done('road:choir')
const deep=(c)=>c.f.call||c.f.horn||c.done('road:choir')
const progress=f=>f.animals.map((p,k)=>names[k]+' '+short[k]+' '+address(p)).join(' · ')
const dry=f=>f.flood?[]:[2,7,9].filter(i=>closed(i,f.tide))
export const soundInit=()=>({
  ...stationInit(),
  boat:0,animals:[8,1,11],tide:0,flood:false,turns:0,marks:[],ports:[],beasts:[],moor:-1,course:0,trip:0,best:0
})
export function launch(c,add){
  const f=c.f
  add('launch',f.voyage?'Return to the punt at '+address(f.boat):'Unfold the punt on the black lake',{group:'The Salt Sound',
    hint:'Herd three great beasts by sound. Leave at any time and resume in place. A bull horn helps.'},()=>{
      c.move(sound)
      if(!f.voyage){
        f.voyage=true
        c.log('The rock gets up. There is a whole little garden on its back. You see the seed heads quiver when it puts down one massive foot.\n\n“Cow,” says the man in the water. “Calf over there by the school. And that’s Kettle. Get him through the clay gate in the southeast so the river can wash the brine out. Then we can find the little one a home.”\n\nHe hands you a paddle. “Do the whistling yourself. I’m a bit short of teeth.”')
      }else c.log('You follow the safety line hand over hand to the punt. '+progress(f)+'.')
    })
}
export function soundScene(c){
  const f=c.f,p=f.boat
  if(f.stationPage)return deskText(f)
  const plan=[0,4,8,12].map(n=>[n,n+1,n+2,n+3].map(i=>{
    const herd=f.animals.flatMap((a,k)=>a===i?[short[k]]:[])
    const signs=[...(i===p?['you']:[]),...herd]
    if(column(i))return address(i)+' rock'
    if(dry(f).includes(i))signs.push('shut')
    if(!signs.length)return address(i)+(goal[i]?' '+goal[i]:'')
    return address(i)+' '+signs.join('+')
  }).join('  ·  ')).join('\n')
  const task=!f.breach?'Guide the bull to D4 to break the clay gate.':!f.homeHerd?'Bring the cow and calf together at A4, D1 or D4 and land with them.':f.course?'Migration trial · visit '+address(f.course)+' together. '+f.trip+' moves.':'The herd winters at '+goal[f.homeHerd]+'. Visit the ferry at B4 or the old kiln at A2.'
  const detail=p===15&&f.breach?'One immense footprint in the wet clay. Beyond the gate a copper river unrolls slowly under the mountain.':terrain[p][1]
  const next=[2,7,9].filter(i=>closed(i,(f.tide+1)%4)).map(address)
  return label(p)+' · '+detail+'\n\n'+plan+'\n\n'+task+(note(f)?'\n'+note(f):'')+
    '\n'+(f.flood?'Fresh water opens every passage.':phases[f.tide]+' water · next '+phases[(f.tide+1)%4]+(next.length?' shuts '+next.join(', '):''))+'. Lens '+f.lens+'/9. '+(f.moor>=0?names[f.moor]+' anchored. ':'')+
    '\nCall along rows and columns. A whistle draws one square, a knock drives one away. Rock blocks sound. Shut squares block entry only.'+
    (!deep(c)?' Only a whistle works on Kettle until you make a bull horn at Tin Beach.':'')+
    (!tuned(c)?' Learn private calls from the schoolmasters or make a pipe at A4.':'')
}
function advance(c){
  const f=c.f
  f.turns++;f.tide=(f.tide+1)%4;f.flood=false
  if(f.course)f.trip++
  if(f.animals[2]===15&&!f.breach){
    f.breach=true;c.mark('gate','Let the bull open the river under the desert');c.xp('wild',3)
    c.log('A noise as soft as an egg breaking. Kettle has put his forehead through the gate. Half the wall comes down on his head. He blinks and sneezes, then goes on eating the clay.\n\nBehind him the first streak of fresh water cuts the black lake from end to end. Bring the cow and calf together at A4 for the reeds, D1 for the Blue Pans or D4 for the river.')
  }
}
function shift(c,k,way){
  const f=c.f,a=f.animals[k],p=origin(f),d=direction(a,p)*way
  if(k===f.moor||!clear(a,p)||way<0&&k===2&&!deep(c)||!near(a,d)||dry(f).includes(a+d))return a
  return a+d
}
function signals(c,add){
  const f=c.f
  for(const way of [1,-1]){
    const verb=way>0?'Whistle':'Knock'
    const next=f.animals.map((v,k)=>shift(c,k,way))
    const change=[0,1,2].filter(k=>next[k]!==f.animals[k])
    const send=list=>{
      const aim=list.map(k=>short[k]+' → '+address(next[k])).join(', ')
      const id=(way===1?'call':'drive')+(list===change?'':list[0])
      add(id,verb+(list===change?'':' to '+names[list[0]]),{group:'Signals',hint:aim||'No one in range.',disabled:aim?'':'No clear move in this direction'},()=>{
        for(const k of list)f.animals[k]=next[k]
        c.log((way>0?'You make a long note between your teeth. ':'You bring the paddle down flat. ')+aim+'.')
        advance(c)
      })
    }
    send(change)
    if(change.length>1&&tuned(c))for(const k of change)send([k])
  }
  for(let k=0;k<3;k++)if(f.animals[k]===f.boat&&f.moor<0)
    add('moor'+k,'Set a salt lick for '+names[k],{group:'Signals',hours:0,hint:'This animal stays put through all calls until you lift the lick.'},()=>{
      f.moor=k;c.log('A ball of dark red salt bobs in a net. '+names[k]+' closes both eyes with pleasure.')
    })
  if(f.moor>=0)add('free','Lift '+names[f.moor]+'’s lick',{group:'Signals',hours:0},()=>{
    f.moor=-1;c.log('You wind in the net. The salt is as smooth as a sucking stone.')
  })
}
function navigate(c,add){
  const f=c.f,p=f.boat
  for(const [d,dir] of [[-4,'North'],[-1,'West'],[1,'East'],[4,'South']]){
    if(!near(p,d))continue
    const q=p+d
    const heard=f.moved.organ||f.moved.letters||f.life[0]||c.trait('sight')>=2
    add('punt'+q,dir+' · '+label(q),{group:'Punt',disabled:dry(f).includes(q)?'Shut on this beat':'',
      hint:heard?terrain[q][1]:'Row one square. The water changes after each move or signal.'},()=>{
      f.boat=q;c.log('The blades take hold of the water. '+label(q)+'.');advance(c)
    })
  }
  add('drift','Ride out one beat',{group:'Punt',hint:'Change the water without moving.'},()=>{
    c.log('A wood shaving wheels on the surface.');advance(c)
  })
  const free=f.colony||c.done('road:reckoning')||f.homeHerd===15
  if(!f.flood&&dry(f).length)add('wash','Float the shut passages',{group:'Punt',hours:0,disabled:!free&&!f.lens?'Spill water from the cliff gardens or wait a beat':'',
    hint:(free?'A known current.':'Spend one fresh lens.')+' Opens all passages for your next move or call.'},()=>{
      if(!free)f.lens--
      f.flood=true;c.log('A film of fresh water spreads over the black brine, deep enough to carry a beast.')
    })
}
const reward=[
  [1,'The schoolmistress','The schoolmistress tells you a calf learns its own name last. Its first word means “I am here”. She puts a little cork in your hand, pitted with tooth marks.','caravanseraiCork'],
  [8,'The drowned stairs','A bubble lifts a silver coin from the bottom step. On the face, a man holding his nose. On the reverse, a boat with legs.','coin'],
  [10,'The iron strap','One forward pull and the whole floor tilts with you. An iron horn comes up out of a little stone cup. You have the means to drive a bull.','iron'],
  [13,'The blind ferryman','An old man comes hand over hand along the silk. “There’s a ferry on the surface, too,” he says. “I hear him crossing every day.” He gives you a piece of the line to show his brother at the kiln.','cloth']
]
function shore(c,add){
  const f=c.f,p=f.boat
  const group='Alongside'
  const r=reward.find(r=>r[0]===p)
  if(r&&!f.marks.includes(p))add('explore','Visit · '+r[1],{group,hours:1,hint:'An excursion ashore. No change of water.'},()=>{
    c.log(r[2]);c.give(r[3],p===8?8:1);f.marks.push(p)
    if(p===10)f.horn=true
  })
  if(p===4&&f.marks.includes(13)&&!f.ferry)add('ferry','Thread the flooded kiln',{group,hours:3,hint:'Run a ferry between A2 and B4, through the rock.'},()=>{
    f.ferry=true;c.mark('ferry','Passed a line through a mountain')
    c.log('You let the silk run out into the firebox. Something pulls and you pull back. For an hour you play at tug of war with an empty furnace. Then the wall swings open and the man in the boat on the far side says, “You’ve got my brother’s knot there.”')
  })
  if(f.ferry&&(p===4||p===13))add('sluice','Pull through to '+address(17-p),{group,hint:'Take your punt and all unanchored beasts here through the mountain.'},()=>{
    f.boat=17-p;f.animals=f.animals.map((a,k)=>a===p&&f.moor!==k?17-p:a)
    c.log('There is one instant of absolute black. On the other side everyone is blinking in time.');advance(c)
  })
  if(p===12&&!tuned(c))add('pipe','Cut a three-note reed pipe',{group,hours:2,hint:'Target a single beast when several can hear.'},()=>{
    f.reedpipe=true;c.log('Each hole takes you a little farther up the scale. The last one produces no sound you can hear. The calf lifts its head.')
  })
  for(let k=0;k<3;k++)if(f.animals[k]===p&&!f.beasts.includes(k))
    add('study'+k,'Climb onto '+names[k],{group,hint:'Explore all three moving islands for an amphibious pack.'},()=>{
      f.beasts.push(k);c.xp('lore')
      c.log([
        'An old cold fireplace on the cow’s back. Below it, in an arch of horny skin, a cave just big enough to shelter a child. On one wall a row of heights and ages in chalk.',
        'The calf’s shell is still soft. You can feel the shock of each heartbeat through the soles of your feet. In the hollow behind the ears a tiny tree has put out two green leaves.',
        'Kettle carries a white boulder in a crack behind his neck. You turn it over. Underneath is the carved name of an inn, the same name as the one up on the rim.'
      ][k])
      if(f.beasts.length===3){
        c.mark('islands','Walked the three moving islands');c.give('caravanseraiFloat')
        c.log('In each hollow a folded scrap of oilskin. Three scraps make a single pack, buoyant enough to sleep on.')
      }
    })
}
const outcomes={
  3:['Guide them into Blue Mouth','Open a passage between the two inns and the Blue Pans. Gain six salt.','The old road is under their feet. The cow takes her last breath for the long swim, but the calf races ahead with its nose just clear of the water. At the top, in a burst of sun, five horses bend their heads to drink.'],
  12:['Let them winter in the reeds','Settle a nursery here. Supply a covered garden on each ledge and receive eight herbs.','Turnstone walks straight through the hanging roots and turns round with a whole grove on her back. Her calf starts tugging out the longest stalks. By sunset there is a nest big enough to stable a team of horses.'],
  15:['Lead them upriver','Float shut passages for free and increase water supply on every haul by two.','The cow walks with her mouth wide open, drinking fresh water for the first time in nine years. You go with her for the first mile. When you return there is a little white stream springing out of the rock at the very top of the wall.']
}
function settle(c,add){
  const f=c.f,p=f.boat,group='The migration'
  if(!f.breach||!goal[p])return
  const here=f.animals[0]===p&&f.animals[1]===p
  if(!f.homeHerd){
    const [verb,hint,story]=outcomes[p]
    add('settle'+p,verb,{group,hint:'Permanent winter home. '+hint,disabled:here?'':'Bring cow and calf here together'},()=>{
      f.homeHerd=p;c.mark('home'+p,verb);c.give('caravanseraiBell');c.log(story)
      if(p===12){f.mats.fill(true);c.give('herb',8)}
      if(p===3)c.give('salt',6)
      c.log('The pilots hang a walking bell on your belt. You can still bring the beasts out for the seasonal crossings. Bring them to each shore together to teach them a circuit of the lake.')
    })
  }else if(!f.course&&here){
    for(const q of [3,12,15])if(q!==p)add('course'+q,'Train the pair to cross to '+address(q),{group,hours:0,
      hint:'Count moves from here. First visit to each shore with both animals earns a pearl. Try a crossing in six moves.'},()=>{
      f.trip=0;f.course=q;c.log('The pilots draw a line in chalk. First across to '+goal[q]+' with both beasts takes the prize.')
    })
  }else if(f.course===p&&here)add('land','Bring the pair ashore',{group,hours:0,hint:f.trip+' moves. '+(f.ports.includes(p)?'A familiar shore.':'A new pearl.')},()=>{
    if(!f.best||f.trip<f.best)f.best=f.trip
    c.log('The pilots clap three times. '+f.trip+' moves to '+goal[p]+'. Your best crossing took '+f.best+'.')
    if(!f.ports.includes(p)){f.ports.push(p);c.give('gem')}
    if(f.trip<=6&&!f.quick){f.quick=true;c.give('caravanseraiOar');c.mark('quick','Drove two islands across the Sound in six moves or less')}
    if(f.ports.length===3&&!f.round){f.round=true;c.mark('round','Taught a family of islands the circuit of the Sound');c.give('coin',25);c.log('Under your feet the little bell starts ringing. All the boats in the Sound are turning in a long slow circle. They give you the three-port purse of twenty-five coins.')}
    f.course=0
  })
}
export function soundActions(c,add){
  const f=c.f
  if(f.homeHerd)station(c,add,advance)
  if(f.stationPage)return
  navigate(c,add);signals(c,add);shore(c,add);settle(c,add)
  if(f.course)add('cancel','Stop counting the crossing',{hours:0,group:'The migration',hint:'Stay here. Take another trial from any shore with the pair.'},()=>{
    f.course=0;c.log('The pilots wipe the slate clean.')
  })
  add('return','Follow the safety line to Tin Beach',{group:'Return',hint:'Your punt and all three animals stay in place.'},()=>{
    c.move('caravanserai10');c.log('A pair of hands hauls you up the last wet foot onto the crockery. The punt stays fast at '+address(f.boat)+'.')
  })
}
