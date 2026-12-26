import {mount,turnDrum,glass,glassMap,glassActions,secondSeal} from './axle.mjs'
import { wards, kits, fixtures } from './streets.mjs'
import {
  around, dial, exits, keeper, beats, enemy, gear, basic, drink, mix, word,
  streets, mend, pour, throwAt, fight, breakNut, quiet, danger, beat, wet, oily,
} from './wash.mjs'
import { citizens, instructions, errands, afterBeat, current, settle } from './tenants.mjs'
import {attach,recordEnd,duetStep,echoLine,streetDuet} from './duets.mjs'
import {timetable,signals,drive,supper} from './locals.mjs'

const prizes = ['spark','pin','crumb','silk','bomb',...basic]
function shuffle(c,xs) {
  const out = xs.slice()
  for (let i=out.length-1; i>0; i--) {
    const j = c.rand(i+1)
    ;[out[i],out[j]] = [out[j],out[i]]
  }
  return out
}
export function tuck(r,key,n = r.at) {
  if (r.hand.length < r.cap) r.hand.push(key)
  else r.rooms[n].goods.push(key)
}
function join(rooms,a,b) { rooms[a].pipe = b; rooms[b].pipe = a }

function roll(c,index,city) {
  const f = c.f, w = wards[index], sites = shuffle(c,w.streets), jobs = shuffle(c,Object.keys(fixtures))
  if (index===1 && jobs.indexOf('bell')<2) jobs.push(jobs.splice(jobs.indexOf('bell'),1)[0])
  const built = i => f.buildings.includes(i)
  const r={ward:index,rooms:[],seal:false,gentle:false,smoke:false,dir:index===1?-1:1}
  const exit = c.pick([4,5,7,8])
  const special = c.pick([1,2,10,11])
  const trouble = c.pick([4,8])
  for (let n=0;n<12;n++) {
    const gate = n===6, hall = n===3 || n===9, home = n===0
    const [name,text] = home ? ['The Drop','Brass rungs on an onion string lead up to the street. You can smell the soap on the hands holding it.'] :
      gate ? [w.gate,w.den] : sites.pop()
    const guild = hall ? w.friends[n===3?0:1] : null
    const task = home || gate || hall ? '' : jobs.pop()
    const guard = gate ? w.boss : [5,7,trouble].includes(n) || n===special && index>=2 ? c.pick(w.enemies) : ''
    const pool = gate || home ? '' : index===0 && hall ? 'milk' : index===1 && hall ? '' :
      c.rand(3) ? c.pick(w.pools) : ''
    const goods = home || gate ? [] : [hall && index===1?'silk':c.pick(prizes)]
    r.rooms.push({
      name,text,task,guild,pool,goods,pipe:null,tap:c.pick(w.pools),coins:home?0:index===5?2:c.rand(3),
      grate:home || n===exit || built(4) && n===6,
      foe:guard?enemy(guard):null, bag:false, note:n===special && !f.stories.includes(index),job:false,
    })
  }
  // Avoid a pipe parallel to a normal street. Five spans leave Six and Twelve isolated.
  const far = shuffle(c,[7,8,9,10,11])
  for (let i=1;i<=5;i++) join(r.rooms,i,far[i-1])
  if (city) {
    r.rooms[6].foe = enemy('cat')
    r.rooms[6].text = 'A huge ginger paw is pushing past the turnstile. Its owner makes one long complaining sound. The houses tremble.'
  } else if (f.kind.includes(index)) {
    r.rooms[6].foe=null
    r.rooms[6].text='The keeper recognises your brass eyes. A fresh cast of the seal waits for you, wrapped in a scrap of newspaper.'
    r.gentle=true
  }
  if (f.lost?.ward === index) {
    // A wreck stays where the string broke. A locked nut on the same
    // street still has its own cargo, and loose goods still wash past.
    r.rooms[f.lost.at].wreck = f.lost
    f.lost = null
  }
  return r
}

export function descend(c,index,city=false,second=-1){
  const f=c.f,w=wards[index],built=i=>f.buildings.includes(i)
  const kit = f.kit, max = 10 + (built(3)?3:0) + (c.rank('heart') >= 4?1:0)
  const r = f.run = {
    ward:index, city, returning:city&&f.train, at:0, dir:index===1?-1:1, rooms:[], turn:0, hp:max, max,
    cap:(built(1)?7:5)+Number(c.trait('haul')>=2), left:(city?28:24)+(built(2)?6:0), edge:2+(kit==='cut'?1:0),
    fireproof:kit==='torch', jumps:kit==='run'?2:0, ladle:kit==='cook', rubber:kit==='bolt',
    prism:kit==='trim'?3:0, hand:kits[kit][2].slice(), view:'', aim:'', coins:0, haul:[],
    down:0, fed:0, seal:false, gentle:false, parcel:false, milk:false, smoke:false,
    cat:false, evade:false, pass:[], job:null, honours:[], train:[], saved:'',
  }
  Object.assign(r,roll(c,index,city))
  if (f.spare) { tuck(r,f.spare); f.spare='' }
  if (f.packed) { tuck(r,f.packed); f.packed='' }
  if (built(0)) tuck(r,'crumb')
  if (f.ally===0) r.hp = r.max += 2
  if (f.ally===1) r.jumps += 2
  if (f.ally===2) { r.rubber=true; tuck(r,'spark') }
  if (f.deals[0]===2) tuck(r,'crumb')
  if (f.deals[1]===1) r.jumps++
  if (f.deals[2]===1) tuck(r,'pin')
  if (f.deals[2]===2) r.left+=3
  if (f.ending==='roof') r.jumps++
  if (f.ending==='drain') r.edge++
  if (f.ending==='both') r.ladle=true
  if (c.rank('craft')>=4) tuck(r,'pin')
  if (c.done('march:three')) r.left+=2
  attach(c,r)
  if(second>=0)mount(c,r,roll(c,second,false))
  f.menu=''
  f.runs++
  c.move('ratDrum')
  c.log('The washerwoman winds your tail and sets you down. The water under the grate is black and perfectly smooth. Then the little lights along the sewers come on, one by one.\n\n'+w.history)
}

export function abandon(c,cause) {
  const f = c.f, r = f.run
  if (!r) return
  recordEnd(c,r,false)
  f.lost = r.hand.length||r.haul.length ? {ward:r.ward,at:r.at,goods:r.hand.slice(0,2),cargo:r.haul[0]||''} : null
  f.run = null
  f.menu = ''
  c.log(cause+' The washerwoman reels in a limp rag and two glass eyes.'+(f.lost?' A cache remains at '+dial(r.at)+' in '+wards[r.ward].name+'.':' Nothing in the pockets to salvage.'))
}
function leave(c,washed = false) {
  const f = c.f, r = f.run, ward = wards[r.ward]
  if (washed) {
    abandon(c,r.hp<=0?'The last of your wax runs out. A cold drop lands on your real wrist.':'The flood rolls over the rooftops. You feel the string bite into your wrist.')
    c.move('ratYard')
    c.hurt(3)
    return
  }
  c.move('ratYard')
  const first = r.seal && !f.seals.includes(r.ward)
  if (first) {
    f.seals.push(r.ward)
    c.mark('seal'+r.ward,'Carried home the '+ward.seal)
  }
  if (r.seal && r.gentle && !f.kind.includes(r.ward)) {
    f.kind.push(r.ward)
    c.mark('peace'+r.ward,'Made peace in '+ward.name)
  }
  if (r.cat && !f.cat) {
    f.cat = true
    c.give('ratClaw')
    c.mark('paw','Brought back the city cat’s claw')
    if(r.freed){
      c.mark('kindpaw','Eased the split claw out of the big paw')
      c.log('The big cat comes limping down the steps. It sniffs the claw in your hand and sets the bad foot down, very carefully, on the stone. Then it runs the length of the yard and back, twice. The washerwoman says you can keep the claw.')
    }
  }
  if (r.down) c.xp('blade',Math.min(r.down,3))
  if (r.fed) c.xp('wild',2)
  if (r.seal) {
    c.xp('guile',2)
    r.coins += first?8:3
    r.haul.push(c.pick(ward.goods))
  }
  secondSeal(c,r)
  if (f.buildings.includes(5) && r.haul.length) { r.coins+=3; r.haul.push(c.pick(r.haul)) }
  for (const id of r.haul) c.give(id)
  const cash = Math.floor(r.coins/3)+(r.seal && f.sofia==='writ'?5:0)
  c.give('coin',cash)
  f.bank += r.coins
  f.returns++
  if (r.saved) f.spare = r.saved
  c.log([
    'Back in your own skin. The tailor measures you twice, just in case.',
    r.seal && (first?'The '+ward.seal+' drops into its bed in the great brass plate. A building can go up in the Yard.':'Another cast of the '+ward.seal+' goes to the city museum.'),
    r.gentle && r.seal && 'The keeper will leave Six open for you on future visits.',
    r.coins+' chips for the Yard, '+cash+' coin for you.'+(r.haul.length?' Cargo: '+r.haul.map(k=>c.item(k).name).join(', ')+'.':''),
    r.saved && word(r.saved)+' put by for your next expedition.',
  ].filter(Boolean).join(' '))
  settle(c,r)
  recordEnd(c,r,true)
  f.run=null
  f.menu=''
}

function summary(r) {
  const here = r.rooms[r.at]
  return [
    'Beat '+r.turn+' · '+r.left+' left · wax '+r.hp+'/'+r.max+' · cut '+r.edge+
      ' · '+r.coins+' chips'+(r.seal?' · seal aboard':'')+(r.parcel?' · parcel':''),
    'Wash in '+beats(r)+' '+(r.dir===1?'clockwise (+1)':'backward (−1)')+
      ' · incoming from '+dial(around(r.at-r.dir))+': '+word(r.rooms[around(r.at-r.dir)].pool)+
      ' · grates '+r.rooms.flatMap((p,i)=>p.grate?[dial(i)]:[]).join(', ')+'.',
    streets(r,r.at,true)+'. '+here.text,
    here.pool && gear[here.pool][1], danger(r),
    here.guild!==null && citizens[here.guild].intro,
    here.task && fixtures[here.task][1],
    'Pocket '+r.hand.length+'/'+r.cap+' · '+(r.hand.map(word).join(', ')||'empty')+'. '+
      [r.ladle&&'Ladle.',r.rubber&&'Insulated.',r.fireproof&&'Fireproof.',r.smoke&&'All streets hidden.',
       r.jumps&&r.jumps+' leaps.',r.prism&&r.prism+' doubles.'].filter(Boolean).join(' '),
    instructions(r),timetable(r),
    !r.seal && !r.city && ('Lift the '+wards[r.ward].seal+' at Six.'+
      (r.rooms[6].foe?' Drive off the keeper or make peace. '+wards[r.ward].peace:' The way is clear.')),
  ].filter(Boolean).join('\n')
}
export function streetScene(c) {
  const r = c.f.run
  if (!r) return 'The little streets are empty.'
  if(r.view==='underclock')return glassMap(r)
  const w = wards[r.ward]
  if (r.view==='map' || r.view==='hinge') return [
    w.name+' · you are at '+dial(r.at)+'. Streets join their two neighbours. Numbers in brackets lead through pipes.',
    ...[1,2,3,4,5,6,7,8,9,10,11,0].map(i=>streets(r,i,true)+(r.rooms[i].pipe!==null?' ['+dial(r.rooms[i].pipe)+']':'')),
    w.danger, 'Wash in '+beats(r)+' · '+(r.dir===1?'clockwise':'backwards')+'.',
  ].join('\n')
  if (r.view==='rules') return [
    'You are a clockwork rat. Twelve streets form a ring. Walk, crawl through pipes, or throw straight along either. At zero wax or beats the puppet sinks. Lose this haul and take 3 damage before guard. Grates or suds bring you up with everything, even without a seal.',
    'Walking, fighting and working each take one beat. Every fourth beat costs an hour and washes loose chips, gear and pools one street along. Look at the dial to see where. Menu actions, taking and dropping gear cost nothing. Surface rest and food can’t mend wax.',
    'Your move first. Bite and fire burn the street next. Then the guards act. The first beat in a street winds up a guard. A ready guard strikes every other beat. Dodge to spend its strike. You can always walk away. Pursuers can follow into empty streets.',
    'Ink or soap lets you work under a guard. Silk binds for the throwing beat and two more. Clear the keeper entirely to take a seal. Bubbles and trapdoors carry your whole haul. A nut holds glass, chips and a parcel of trade goods.',
    'Throw into any pool to mix. Two different basic liquids make a third. A new dose replaces a mixture. Rain, suds and whey pass lightning through side pipes and along streets. Check your feet before striking flint.',
    'This district · '+w.danger,
    'Discovered · '+(c.f.recipes.map(key=>word(key)+'. '+gear[key][1]).join(' ')||'No mixtures yet.'),
  ].join('\n\n')
  return [r.other&&glass(r),echoLine(r,c.f),summary(r)].filter(Boolean).join('\n')
}

// Effects supply a narrative and spend exactly one beat. A turn of the large
// wheel is the only point where the public clock advances underground.
export function streetActions(c,add) {
  const f = c.f, r = f.run
  if (!r) {
    add('out','Return to the washerwoman',{},()=>{ c.move('ratYard'); c.log('You climb the onion string.') })
    return
  }
  const at=r.at, p=r.rooms[at], w=wards[r.ward]
  const free = (id,label,hint,fn,group='Clockwork') => add(id,label,{group,hint,hours:0},fn)
  const act = (id,label,hint,fn,group='Street',disabled='') => add(id,label,{group,hint,hours:beats(r)===1?1:0,disabled},()=>{
    const messages = []
    r.view=''
    r.aim=''
    fn(messages)
    duetStep(c,r,at,id,messages)
    drive(r,at,id,messages)
    beat(c,r,at,messages,current)
    afterBeat(c,r,messages)
    turnDrum(r,messages)
    c.log(messages.join(' '))
    if (r.hp<=0 || r.left<=0) leave(c,true)
  })
  const screen = (id,label,view,hint='No beat.') => free(id,label,hint,()=>{
    r.view=view
    r.aim=''
    c.log(({bag:'You flip back the oilskin.',map:'You hold the dial up to the light.',rules:'You consult the washerwoman’s instructions.',hinge:'You put your ear to the hinge.'})[view]||'You put your eyes back on the street.')
  })
  if (r.view) {
    screen('close','Back to the street','')
    if (r.view==='underclock' || r.view==='map' || r.view==='rules') return
    if (r.view==='hinge') {
      for (let i=1;i<12;i++) if (i!==at && i!==6 && !exits(r,at).includes(i) &&
          !exits(r,p.pipe).includes(r.rooms[i].pipe)) {
        act('link'+i,'Join '+dial(at)+' to '+i,streets(r,i,true),m=>{
          join(r.rooms,p.pipe,r.rooms[i].pipe)
          join(r.rooms,at,i)
          p.task=''
          m.push('You hear two little clicks in the distance. The new pipe is warm.')
        },i<6?'East':'West')
      }
      return
    }
    return pocket(c,r,act,free,screen)
  }
  if (p.foe) {
    act('cut','Cut for '+Math.max(1,r.edge-Number(p.foe.armour)),'Strike first. A ready guard can still hit back.',m=>{
      m.push('You lean your whole weight into the blade.')
      fight(c,r,m)
    },'Scuffle')
    if (p.foe.ready) act('dodge','Dodge the blow','Spend the beat under cover. Pools still hurt.',m=>{
      r.evade=true
      m.push('You flatten yourself against the sill.')
    },'Scuffle')
  }
  const walk = (id,j,label) => act(id,label+' to '+dial(j),streets(r,j,true),m=>{
    r.at=j
    m.push('You slip into '+r.rooms[j].name+'.')
  },'Ways')
  walk('cw',around(at+1),'Clockwise')
  walk('ccw',around(at-1),'Back')
  if (p.pipe!==null) walk('pipe',p.pipe,'Side pipe')
  if (r.jumps) for (const d of [1,-1]) {
    const j = around(at+2*d)
    act(d>0?'leap':'leapBack','Leap to '+dial(j),streets(r,j,true),m=>{
      r.jumps--
      r.at=j
      m.push('You run up the wall and out across the heads of two streets.')
    },'Ways')
  }
  if (p.pool==='ghost' || p.pool==='raft') {
    const ghost=p.pool==='ghost', j=around(at+(ghost?6:3*r.dir))
    act('ride',(ghost?'Step through':'Ride')+' to '+dial(j),streets(r,j,true),m=>{
      r.at=j
      p.pool=''
      m.push(ghost?'You fall through the reflection of the world.':'The little craft skims the black water.')
    },'Ways')
  }
  if (p.pool==='suds' || p.grate) free('rise',p.grate?'Climb the grate':'Ride a bubble home','End this round now with your cargo.',()=>leave(c),'Ways')
  streetDuet(c,r,act,free,()=>leave(c))
  signals(c,r,free,()=>leave(c))
  if(r.other)glassActions(c,r,free,screen)
  screen('bag','Pocket · '+r.hand.length+'/'+r.cap,'bag','Throw, drink, mix or drop gear. Browse freely.')
  screen('map','Read the dial','map','All streets, pipes, pools, guards and loose goods.')
  screen('rules','How to play','rules','Wash, guarding, alchemy and your discoveries.')
  if (p.goods.length && r.hand.length<r.cap) {
    free('take','Scoop loose gear','Take as much as fits. '+p.goods.map(word).join(', ')+'.',()=>{
      const taken=p.goods.splice(0,r.cap-r.hand.length)
      r.hand.push(...taken)
      c.log('You tuck away '+taken.map(word).join(', ')+'.')
    },'Finds')
  }
  if (p.wreck) {
    const {goods,cargo}=p.wreck
    const contents=[...goods.map(word),...(cargo?[c.item(cargo).name]:[])].join(', ')
    free('recover','Recover your lost cache',contents+'. Excess gear drops here. Surface to keep cargo.',()=>{
      for(const item of goods)tuck(r,item)
      if(cargo)r.haul.push(cargo)
      p.wreck=null
      c.log('You find the knot you tied with your old hands. Inside the lining of the coat you find '+contents+'.')
    },'Finds')
  }
  if (p.coins || p.bag) free('loot','Collect '+p.coins+' chips'+(p.bag?' and cargo':''),'Spend chips in the Yard. Every three brought home pay a coin too.',()=>{
    r.coins+=p.coins
    p.coins=0
    if (p.bag) {
      const id=c.pick(w.goods)
      r.haul.push(id)
      c.log('From a crack you extract '+c.item(id).name.toLowerCase()+'.')
      p.bag=false
    } else c.log('You sweep the copper chips into the bag at your belt.')
  },'Finds')
  if (r.ladle && p.pool && p.pool!=='fire' && r.hand.length<r.cap) act('dip','Bottle '+word(p.pool),'Remove the pool before it can hurt you.',m=>{
    tuck(r,p.pool); p.pool=''
    m.push('You bottle every drop.')
  },'Finds')
  if (drink[p.pool]) act('drink','Drink '+word(p.pool),'Recover '+drink[p.pool]+' wax. Whey adds 2 beats.',m=>sip(r,p.pool,m,true),'Finds')
  if (p.pool==='curds') act('curd','Harvest curds','Separate out a sharp pin.',m=>{
    tuck(r,'pin')
    p.pool=''
    m.push('Ripe cheese this far down always has a pin in it.')
  },'Finds')
  if (at===6 && !r.seal && !r.city) act('seal','Lift the '+w.seal,'Bring it up through a grate or in suds.',m=>{
    r.seal=true
    supper(c,r,m)
    m.push('It comes up with a noise like a cork. So light, for the weight it holds back.')
  },'Street',p.foe?'Settle with the keeper first.':'')
  if (quiet(r,at)) {
    if (p.task) fixture(c,r,act,screen)
    errands(c,r,act,free,tuck)
  }
  if (c.has('ratKey') && (p.task!=='bell'||!quiet(r,at))) act('key','Turn the hairpin key','Reverse the wash from any street.',m=>{
    r.dir*=-1
    m.push('The Company hears the little click and reverses the drum.')
  },'Clockwork')
  act('pace','Let a beat pass','Stand still. Guards act and the wash advances.',m=>m.push('Tick.'),'Clockwork')
  free('bail','Cut the string and flee','Take 3 damage before guard. This can knock you out. Leave up to two pocket items and one trade good here. Lose the rest and replace any previous cache.',()=>{
    abandon(c,'You let go.')
    c.move('ratYard')
    c.hurt(3)
  },'Clockwork')
}

function sip(r,key,m,ground) {
  const bonus = r.ward===0 && !r.milk && key==='milk'
  if (bonus) r.milk=true
  mend(r,drink[key]+Number(bonus))
  if (key==='whey') r.left+=2
  if (ground) r.rooms[r.at].pool=''
  m.push('Warmth floods your paws.'+(bonus?' The cook sews up a seam.':''))
}
function pocket(c,r,act,free,screen) {
  const at=r.at, key=r.aim
  if (!key) {
    for (const item of new Set(r.hand)) {
      free('ready'+item,word(item)+' ×'+r.hand.filter(k=>k===item).length,gear[item][1],()=>{
        r.aim=item
        c.log('You ease out the '+word(item).toLowerCase()+'. '+gear[item][1])
      },basic.includes(item)?'Bottles':'In hand')
    }
    return
  }
  screen('again','Pick something else','bag')
  if (basic.includes(key)&&(c.rank('lore')>=2||c.done('march:book'))) {
    for (const other of new Set(r.hand)) {
      if (other===key||!basic.includes(other)) continue
      const result=mix(key,other)
      if (!c.f.recipes.includes(result)) continue
      act('mix'+other,'Blend with '+word(other)+' → '+word(result),gear[result][1],m=>{
        r.hand.splice(r.hand.indexOf(key),1)
        r.hand.splice(r.hand.indexOf(other),1)
        r.hand.push(result)
        m.push('You seal both liquids in a little pigskin bag. A soft hiss. '+word(result)+'.')
      },'Known mixtures')
    }
  }
  function consume() {
    if (r.prism && (basic.includes(key) || c.f.recipes.includes(key))) r.prism--
    else r.hand.splice(r.hand.indexOf(key),1)
  }
  if (drink[key]) act('sip','Drink '+word(key),'Mend '+drink[key]+' wax.',m=>{
    consume()
    sip(r,key,m,false)
  },'In hand')
  for (const i of [at,...exits(r,at)]) {
    const p=r.rooms[i], foe=p.foe
    if (key==='silk' && !foe || key==='pin' && !foe && p.task!=='cache') continue
    if (key==='crumb' && i!==at && (!foe || [keeper(r),'cat'].includes(foe.key))) continue
    const target=i===at?'here':'to '+dial(i)
    let result = ''
    if (basic.includes(key) || c.f.recipes.includes(key)) result=' → '+word(mix(p.pool,key))
    else if (key==='spark') result=wet(p.pool)?' → lightning':oily(p.pool)?' → fire':p.pool==='spit'?' → blast':' → 3'
    const label=key==='crumb' && i===at?'Eat seed cake':word(key)+' '+target+result
    act('use'+dial(i),label,streets(r,i,true),m=>{
      consume()
      m.push('You use '+word(key).toLowerCase()+' at '+dial(i)+'.')
      throwAt(c,r,i,key,m)
    },'Aim')
  }
  if (r.rooms[at].task==='shelf' && !r.saved && quiet(r,at)) act('save','Put by for next time','Bring the chilled item back if you surface safely.',m=>{
    r.saved=key
    r.hand.splice(r.hand.indexOf(key),1)
    r.rooms[at].task=''
    m.push('The little bottle goes into a tray with your name on it.')
  },'In hand')
  free('drop','Drop '+word(key),'No beat. Stays on this street until the wash.',()=>{
    r.rooms[at].goods.push(key)
    r.hand.splice(r.hand.indexOf(key),1)
    r.view=''
    r.aim=''
    c.log('You put it down carefully beside your feet.')
  },'In hand')
}

function fixture(c,r,act,screen) {
  const p=r.rooms[r.at]
  function once(id,label,hint,text,fn,disabled='') {
    act(id,label,hint,m=>{
      m.push(text)
      p.task=''
      fn(m)
    },'Street',disabled)
  }
  switch(p.task) {
    case 'cache':
      act('pry','Pry open the nut','Lose 2 wax. A pin or bite opens it safely.',m=>{
        breakNut(r)
        r.hp-=2
        m.push('The blade skids out sideways and takes a piece of your ear with it.')
      })
      break
    case 'tap':
      once('fill','Bottle '+word(p.tap),'Take the last measure.','The handle comes off in your hand.',()=>tuck(r,p.tap))
      once('flood','Pour '+word(p.tap),'Flood the street. May mix with the pool.','The hammer of water hurts your ears.',m=>pour(c,r,r.at,p.tap,m))
      break
    case 'bell':
      act('reverse','Reverse the wash','Permanently reverse this round’s current until cranked again.',m=>{
        r.dir*=-1
        m.push('There is a short, alarming pause. Then the water goes the other way.')
      })
      break
    case 'loom':
      once('wind','Wind your tail','Gain 4 beats before spending this one.','The spring tightens nicely.',()=>{r.left+=4})
      once('spin','Spin a snare','Take silk.','You seal the last twist with hot breath.',()=>tuck(r,'silk'))
      break
    case 'forge':
      once('hone','Hone your blade','Add 1 to each cut this round.','The burr lifts and the light goes out of the edge.',()=>{r.edge++})
      once('draw','Draw out a pin','Take a pin.','The pin comes away red hot.',()=>tuck(r,'pin'))
      break
    case 'post':
      once('mail','Take the lost parcel','Carry out for 4 chips and goodwill with the post.','The wax bears the impression of a naked foot.',()=>{r.parcel=true;r.coins+=4})
      break
    case 'bones':
      once('rubber','Wear rubber ribs','Stops lightning and eel arcs. Eels can still bite on their own street.','You do up the last little buckle under your chin.',()=>{r.rubber=true})
      once('trade','Cut up the bones','Take two bundles of trade goods.','You tie the bundles to your hips.',()=>r.haul.push(...wards[r.ward].goods.slice(0,2)))
      break
    case 'shelf':
      once('chill','Take cold milk','Or put a pocket item here for next time.','A bottle with an inch of cream at the top.',()=>tuck(r,'milk'))
      break
    case 'shrine':
      once('pray','Take the blessing','Mend 5 wax.','You find a piece of your own heart under the offering bowl.',()=>mend(r,5))
      once('sin','Lay your wounds downstream','Heal fully. A glass pea bursts one street along the current. Flying glass hits you for 2.','A wave of pain rolls away from you.',m=>{
        mend(r,r.max)
        throwAt(c,r,around(r.at+r.dir),'bomb',m)
      })
      break
    case 'hinge':
      screen('hinge','Rewire the side pipe','hinge','Choose a new connection. Costs one beat to fix in place.')
  }
}

