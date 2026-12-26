// Place listsYard off green. Items listsSash (3 wins), listsSword (champion).
// Deeds lists:champion, lists:commons (free school), lists:warden (hereditary office),
// lists:truce (a free shadow), lists:master (all seven lessons).
// One exchange is a pure operation so the very same rules can run forecasts and bouts.
// listsLanding off quay or yard. lists:boats saves everyone, lists:deeds wins
// recognition of the river settlement. lists:guard certifies the night watch.
// listsSlip off the yard. lists:scull, :frame, :cuffs, :lamps, :twins.
// f.reach.tape stores last successful paired bout for Cutwater Ice Club.
// listsLocks: lists:locks, :flood. f.locks.schedule controls daily deliveries.
import * as ferry from './lists/ferry.mjs'
import * as locks from './lists/locks.mjs'
import * as backwater from './lists/boathouse.mjs'
import {replays} from './lists/water-tests.mjs'
const moves = {
  cut:   ['Cut',2,0,1,2,1,0,'Blade at 1–2.'],
  dart:  ['Lunge',1,-1,1,1,1,0,'Close one. Blade at 1.'],
  butt:  ['Pommel',1,0,0,0,1,1,'Blunt at 0. Push one.'],
  heave: ['Drive',1,-1,0,0,0,2,'Close one. Push two at 0.'],
  turn:  ['Riposte',1,0,0,2,0,0,'Turn a connecting blade for one touch.'],
  back:  ['Give ground',-2,1,0,2,0,-1,'Open one. Yield one pace.'],
  rest:  ['Breathe',-3,0,0,2,0,0,'Stand still.'],
  // The seven lessons
  staff: ['Long haft',2,1,2,2,1,1,'Open one. Blunt at 2. Push one.'],
  coil:  ['Rope trick',2,0,0,1,0,2,'Push two at 0–1. Steal one breath on contact.'],
  slip:  ['Mouse hole',0,-1,0,0,0,1,'Close one. Push one at 0. Dodge blunt blows.'],
  arch:  ['Flying arch',3,-2,0,0,2,0,'Close two. Blade at 0 for two touches.'],
  toll:  ['Take toll',0,0,0,2,0,0,'Turn a blade for two paces and two breath.'],
  thorn: ['Briar gate',1,0,0,2,0,0,'Cancel a push or blunt hit and score one touch.'],
  mill:  ['Mill wheel',2,0,0,1,1,1,'Blade at 0–1. Push one.'],
  stop:  ['Stop thrust',1,1,2,2,1,1,'Blade 2. Open one. Blade at 2. Push one.'],
  seize: ['Arm lock',1,-1,0,0,1,1,'Blade 3 or might 2. Close one. Blunt at 0. Push one and take two breath.'],
  cross: ['Cross guard',2,0,0,2,0,0,'Blade 4 or focus 2. Turn a blade for two touches.'],
  short: ['Half sword',1,-1,0,1,1,0,'Blade 5 or a worn blade. Close one. Blade at 0–1 slips past a riposte.'],
  bind:  ['Disarm',3,0,0,2,0,0,'Blade 6. With positive ground, turn a blade and win outright.'],
  spring:['Pass behind',2,-2,0,0,1,3,'Blade 8. Close two. Blunt at 0. Push three.'],
  finish:['Master cut',2,0,0,2,3,0,'Blade 10. Blade at any distance for three touches.'],
  reed:  ['Two banks',2,0,0,2,0,0,'Turn a blade, blunt blow or drive into one touch. Half sword slips through.'],
}
const basic = Object.keys(moves).slice(0,7)
const blades = ['cut','dart','arch','mill','short','stop','finish']
const turns = ['turn','toll','cross','bind','reed']
const specials=['stop','seize','cross','short','bind','spring','finish','reed']
function techniques(c,d){
  const rank=c.rank('blade')
  return specials.filter((k,i)=>!d.used?.includes(k)&&(
    rank>=[2,3,4,5,6,8,10,Infinity][i]||k==='seize'&&c.trait('might')>=2||
    k==='reed'&&(c.wears('listsFoil')||c.state.bag.doublesTicket&&c.wears('doublesTicket'))||
    k==='cross'&&c.trait('focus')>=2||k==='short'&&c.tagged('blade').some(id=>c.wears(id))
  )&&(k!=='bind'||d.ground>0))
}
const limit = (v,max=5,min=0)=>Math.min(max,Math.max(v,min))
const delta = n => n>0 ? '+'+n : String(n)
const wins = f=>Object.keys(f.won).length
const circuit = {
  bea: {
    name:'Bea of the Barley', style:'The long stick', move:'staff',
    pattern:'cut rest staff back dart cut', goal:2, start:1,
    intro:'The miller’s little sister handles a quarterstaff so old that thumbprints have worn windows through the varnish. “Watch my shoulders. If I step back I’m going to take your teeth out.”',
    lesson:'Win without conceding a touch.', test:d=>!d.them,
    end:'“My brothers said if I took up the stick they’d leave the grain for me to shift alone.” Bea unties a red scarf from her wrist. “Lovely and quiet in the mill these days.”',
    secret:'She lays your palm well back from the balance. Half a stick for fighting, half a stick to get out alive.',
  },
  amos: {
    name:'Amos Nine Knots', style:'Towpath wrestling', move:'coil',
    pattern:'heave coil butt rest heave coil', goal:3, start:2,
    intro:'Amos slaps his bare chest. The raised white letters of a writ run from shoulder to shoulder. The bailiff couldn’t find a door on his boat. Mind the rail when Amos gets his hands on you.',
    lesson:'Win over the rail.', test:d=>d.ground>=4,
    end:'“You heard what my ribs said when I fell? All debts laid on the body shall come due on the Last Day. That’s me sorted for rent.”',
    secret:'Loop your elbow inside theirs. The river taught him to steal the very wind that carries a boat upstream.',
  },
  kit: {
    name:'Little Kit', style:'The hole in the wainscot', move:'slip',
    pattern:'slip butt turn slip heave cut rest', goal:3, start:1,
    intro:'A rat in a riding coat strides out of an upturned helmet. Six more take their places under his coat and lift him to a respectable height. “We are the retired familiar of Sir Isambard. Shall we?”',
    lesson:'Win with at least two pommel hits.', test:d=>d.pommels>=2,
    end:'“We carried his teeth for twelve winters. We shall miss him.” One small mourner raises a yellow molar on a silken cord.',
    secret:'Each rat shows you one place a joint will fold. For the first time you are glad to be all elbows.',
  },
  vale: {
    name:'Sister Vale', style:'The flying arch', move:'arch',
    pattern:'arch back turn arch rest cut', goal:4, start:2,
    intro:'There is a little book hanging open at her hip. It reads, in large type, AGAIN. “I am passing through on pilgrimage. For the ninth time. Please give me something to think about on the way round.”',
    lesson:'Win by the end of exchange five.', test:d=>d.round<=5,
    end:'She writes your last stroke down in the margin. “The abbot tells us that every lap makes a small alteration to the road. I’ve brought it a good mile closer to my mother.”',
    secret:'The trick of a two-footed leap is to decide where the other person will land.',
  },
  kel: {
    name:'Kel at the Chain', style:'The empty purse', move:'toll',
    pattern:'toll mill toll cut rest heave butt', goal:3, start:1,
    intro:'The retired tollkeeper wears a fistful of obsolete keys on each glove. “They wanted the toll in copper. I took a song off every child instead. Got hundreds up here.” He taps his jaw. You hear a terrible tinny choir.',
    lesson:'Win with five breath left.', test:d=>d.air===5,
    end:'Kel sings the first song he ever took, a rhyme about a rude dog. It leaves his mouth in his daughter’s voice. He looks particularly old in the silence afterwards.',
    secret:'He has you turn a hundred blows with your eyes shut, listening for the little gasp that betrays the right moment to collect.',
  },
  nettle: {
    name:'Lady Nettle', style:'The hedge defence', move:'thorn',
    pattern:'thorn turn staff thorn dart mill rest', goal:3, start:0,
    intro:'Lady Nettle is the actual hedge. A pair of steel gloves grips the end of a long green bough. “They have planted me here to keep out livestock. Several generations of sheep have improved my defence.”',
    lesson:'Win without a blade strike or riposte.', test:d=>!d.steel,
    end:'“A good fight. I would give you my hand, but you’d have to put it in water at once.”',
    secret:'You stay for a flock of sixty-five ewes and a ram. By the end you can stop an eight-stone charge with the crook of your wrist.',
  },
  fia: {
    name:'Fia Two-Fathers', style:'The mill wheel', move:'mill',
    pattern:'mill arch rest turn coil mill staff rest', goal:4, start:0,
    intro:'Fia has a father on each bank of the river, identical down to the gap in their teeth. Both say they ran back for her in the flood. Fia learned fencing from one and how to fight extremely dirty from the other.',
    lesson:'Win with three successful ripostes.', test:d=>d.parries>=3,
    end:'“I brought them both to the championship once. Only one cast a shadow on the boards. When I looked down I didn’t have one either.”',
    secret:'Her fathers raise their voices together at your first good turn. It sounds like a man singing in a deep well.',
  },
  duke: {
    name:'The Duke of Six Boards', style:'All schools', goal:5, start:2,
    pattern:'staff toll arch rest thorn mill coil rest cut turn',
    intro:'A man of about thirty in a suit of armour of about six hundred. “We went riding over a bridge, my horse and I. One of us had to stay behind to hold it up. I hope she’s got somewhere warm.” A whinny comes out of his visor.',
    end:'A horse and a young man trot off together into the alder scrub. The bridge sinks a bare inch. Beneath your feet a dark shape takes the weight.',
  },
  shade: {
    name:'Your shadow', style:'Last exchange repeated', goal:3, start:1, pattern:'turn',
    intro:'Your shadow is crouched under the planks, fitting its spine to a bowed beam. It shows you the back of its sword hand. In this place the old salute means “Let us leave together.” Match its move three times running to answer, or fight it for the right to walk alone.',
    end:'You walk home with no shadow. The dogs in the yard won’t look at you. Under the bridge something with your face is settling down for a very long watch.',
  },
  ...ferry.rivals,
}
const regular = Object.keys(circuit).filter(k=>circuit[k].move)
const next = d=>{
  if(d.id!=='shade' && d.id!=='bea' && d.repeat && d.wind>=1){
    if(blades.includes(d.read)) return 'turn'
    if(['heave','coil','slip','butt','staff'].includes(d.read)) return 'thorn'
    return d.range===2?'dart':d.range===1?'heave':'butt'
  }
  const seq=circuit[d.id].pattern.split(' ')
  const key=d.id==='shade' && d.last ? d.last : seq[(d.round+(d.offset||0))%seq.length]
  return moves[key][1]>d.wind ? 'rest' : key
}

function hit(key,enemy,range) {
  const [,,,near,far,points,push]=moves[key]
  if(range<near || range>far) return {points:0,push:0,steal:0,counter:false}
  if(blades.includes(key) && key!=='short' && turns.includes(enemy))
    return {points:enemy==='toll'?0:enemy==='cross'?-2:-1,push:enemy==='toll'?-2:0,steal:0,counter:true}
  if(['butt','staff','heave','coil','slip','seize','spring'].includes(key)) {
    if(enemy==='thorn'||enemy==='reed') return {points:-1,push:0,steal:0,counter:true}
    if(enemy==='slip' && ['butt','staff','seize','spring'].includes(key)) return {points:0,push:0,steal:0,counter:false}
  }
  return {points,push,steal:key==='seize'?2:Number(key==='coil'),counter:false}
}

function exchange(d,choice){
  const foe=next(d)
  const range=limit(d.range+moves[choice][2]+moves[foe][2],2)
  const a=hit(choice,foe,range), b=hit(foe,choice,range)
  const breath=(key,air,target,other)=>limit(air-moves[key][1]+target.steal-other.steal+(key==='toll' && other.counter?2:0))
  const r={...d,range,round:d.round+1,last:choice,
    read:choice==='rest'?(d.read||''):choice,
    repeat:choice==='rest'?!!d.repeat:choice===d.read,
    you:d.you+Math.max(0,a.points)-Math.min(0,b.points),
    them:d.them+Math.max(0,b.points)-Math.min(0,a.points),
    ground:d.ground+a.push-b.push,
    air:breath(choice,d.air,a,b),wind:breath(foe,d.wind,b,a),
    echoes:d.id==='shade' && choice===foe ? d.echoes+1 : 0,
    pommels:d.pommels+Number(choice==='butt' && a.points>0),
    parries:d.parries+Number(['turn','cross'].includes(choice) && b.counter),
    steel:d.steel || blades.includes(choice) || ['turn','cross','bind','reed'].includes(choice),
  }
  if(specials.includes(choice)) r.used=[...(d.used||[]),choice]
  if(choice==='bind'&&d.ground>0&&b.counter) r.disarmed=true
  if((a.push && choice!=='back') || (b.push && foe!=='back')) r.range=2
  const goal=circuit[d.id].goal
  // The rail takes precedence over touches. A double finish goes to better footing.
  if(r.echoes===3) r.result='truce'
  else if(r.disarmed) r.result='win'
  else if(Math.abs(r.ground)>=4) r.result=r.ground>0?'win':'loss'
  else if(Math.max(r.you,r.them)>=goal || r.round===12){
    const margin=r.you-r.them || r.ground
    r.result=margin>0?'win':margin<0?'loss':'draw'
  }
  return r
}

function describe(key){
  const [name,cost,,,,,,hint]=moves[key]
  return name+' ('+delta(-cost)+' breath). '+hint
}
function status(d){
  return 'Touches '+d.you+'–'+d.them+' · distance '+d.range+' · ground '+delta(d.ground)+' · breath '+d.air+'–'+d.wind
}
function enter(c,id,queue=[],air=5,relay=false){
  const o=circuit[id]
  c.f.duel={id,queue,relay,range:o.start,round:0,ground:0,air,wind:5,you:0,them:0,echoes:0,parries:0,pommels:0,steel:false}
  c.move('listsRing')
  c.log(o.name+' · '+o.style+'\n\n'+o.intro)
}
function finish(c,d){
  const f=c.f, o=circuit[d.id]
  f.duel=null
  if(ferry.rivals[d.id]){ferry.finish(c,d);return}
  c.move('listsYard')
  if(d.result==='truce'){
    f.shadow='free'
    c.xp('heart',3)
    c.give('gem')
    c.mark('truce','Answered the salute under the bridge')
    c.log('The two of you lay your swords across the old beam, edge to edge. A third sword walks out of the reeds to lock the arch. You know the brass of that hilt from a key in your pocket. By the time you look down again all three swords are gone and the bridge is holding itself up. Your shadow pockets a bright stone and slips you its twin.')
    return
  }
  if(d.result!=='win'){
    if(d.round>=3) c.xp('blade')
    c.log((d.result==='draw'?'A dead heat. You share a sour apple.':'You lose. The seconds fish you out of the nettles and check you over.')+(d.relay?' The cup passes to another hand. You can start another run.':' The chalk comes off with spit. You can try again.'))
    return
  }
  if(d.id==='shade'){
    f.shadow='bound'
    c.give('iron',2)
    c.mark('alone','Left your shadow to hold up the bridge')
    c.log(o.end+' Its two black gauntlets lie at your feet. Good iron.')
    return
  }
  if(d.id==='duke'){
    f.champion=true
    c.give('listsSword')
    c.give('coin',15)
    c.xp('blade',3)
    c.mark('champion','Won the Six Boards Cup')
    c.log(o.end+' His sword and the purse of fifteen crowns are yours. Fia puts an arm around your shoulders. “How do you mean to keep the bridge?”')
    return
  }
  const fresh=!f.won[d.id]
  f.won[d.id]=(f.won[d.id]||0)+1
  c.xp('blade',fresh?2:1)
  c.give('coin',fresh?4:1)
  c.log('You take the bout and '+(fresh?'four coins. '+o.end:'one coin.'))
  if(fresh && wins(f)===3){
    c.give('listsSash')
    c.mark('sash','Earned the three-knot sash')
    c.log('Bea ties a sash round your waist. “Three knots. Now you can enter the Cup.”')
  }
  if(o.test(d) && !f.learned.includes(d.id)){
    f.learned.push(d.id)
    f.school=d.id
    c.log(o.secret+' You learn and equip '+moves[o.move][0]+'.')
    if(f.learned.length===7){
      c.mark('master','Learned all seven schools of the bridge')
      c.give('gem',2)
      c.log('Seven hands take yours in turn. The last belongs to the hedge. Two lumps of amber gum stick to your fingers.')
    }
  }
  if(d.queue.length){
    const [head,...tail]=d.queue
    c.log('Only one breath between bouts. The next challenger is already crossing the boards.')
    enter(c,head,tail,limit(d.air+1),true)
  }
}

function roundActions(c,add,d){
  const f=c.f, foe=next(d)
  for(const key of [...basic,...(f.school?[circuit[f.school].move]:[]),...techniques(c,d)]){
    const [name,cost,,,,,,hint]=moves[key]
    const r=exchange(d,key)
    const blocked=cost>d.air
    add(key,name+' ('+delta(-cost)+')',{group:specials.includes(key)?'Blade · once each per bout':'Exchange',hours:r.result?1:0,
      disabled:blocked?'Need '+cost+' breath.':undefined,
      hint:hint+(blocked?'':' '+status(r)+(r.result?' · '+r.result:'')+ferry.stakes(c,r))},()=>{
        f.duel=r
        if(r.disarmed) c.log('You carry the steel out of their hand. For a beat you are holding both swords.')
        c.log(moves[key][0]+' against '+moves[foe][0]+'. '+status(r)+'.'+(Math.abs(r.ground)>=4?' Someone goes over the rail!':''))
        if(r.result) finish(c,r)
    })
  }
  add('salute','Concede the bout',{hours:0,group:'Seconds',hint:ferry.stakes(c,{...d,result:'concede'}).trim()},()=>{
    f.duel=null
    if(ferry.rivals[d.id]) {ferry.finish(c,{...d,result:'concede'});return}
    c.move('listsYard')
    c.log('The marshal returns your salute. The chalk is washed away.')
  })
}

// The first class learns the regular openers. Returning opponents meet
// the next class at a new distance and start elsewhere in their sequence.
// A loss keeps this arrangement so a teacher can correct the drill.
function lesson(f){
  const i=f.lesson%regular.length,id=regular[i],o=circuit[id]
  const year=Math.floor(f.lesson/regular.length),seq=o.pattern.split(' ')
  const offset=(year*(2*i+1))%seq.length
  return {id,o,offset,range:(o.start+year*(1+i%2))%3,order:seq.slice(offset).concat(seq.slice(0,offset))}
}
function after(c,add){
  const f=c.f
  if(!f.office){
    for(const [key,label,tip,log] of [
      ['commons','Open a free school','Train a pupil to fight the circuit for prizes.','You pull the chain out of the river. Bea makes a great dinner bell of it. By the second peal there are children on the bridge, a baker, three dogs and a woman who has waited forty years to hold a sword.'],
      ['warden','Claim the hereditary toll','Drill your guard to defend toll cases for pay.','Kel locks the chain in place. “Your children inherit the river,” he says. Fia, on the far bank, turns out her empty pockets. You wave her through. It takes all morning to get the paperwork right.']
    ]) add(key,label,{group:'The fate of the bridge',hint:tip+' Permanent.'},()=>{
      f.office=key
      c.mark(key,label)
      c.log(log)
    })
  } else {
    const toll=f.office==='warden'
    const learner=toll?'Guard':'Pupil'
    const {id:foe,o,offset,range}=lesson(f)
    const group=learner+' · '+o.name
    if(f.plan.length<4) for(const key of [...basic,...(f.school?[circuit[f.school].move]:[])]){
      add('teach'+key,'Teach '+moves[key][0],{group,hours:0,hint:describe(key)},()=>{
        f.plan.push(key)
        c.log('You mark the dust with a twig. '+f.plan.map(k=>moves[k][0]).join(' → ')+'.')
      })
    }
    if(f.plan.length){
      add('erase','Erase last move',{group:'Drills',hours:0},()=>{
        f.plan.pop()
        c.log('You rub out the last mark with your heel.')
      })
      add('run','Run the drill',{group:'Drills',hours:2,hint:'Repeat the moves in order. Breathe instead when exhausted. Win to advance.'},()=>{
        let d={id:foe,range,offset,round:0,ground:0,air:5,wind:5,you:0,them:0,echoes:0,parries:0,pommels:0,steel:false}
        const log=[]
        while(!d.result){
          const key=f.plan[d.round%f.plan.length]
          const choice=moves[key][1]>d.air?'rest':key
          const enemy=next(d)
          d=exchange(d,choice)
          log.push(moves[choice][0]+(key!==choice?' (too tired for '+moves[key][0]+')':'')+' / '+moves[enemy][0]+' · '+d.you+'–'+d.them+' at '+d.range+', ground '+delta(d.ground))
        }
        c.log(log.join('\n')+'\n\n'+learner+' · '+d.result+'.')
        if(d.result==='win'){
          f.lesson++
          c.give('coin',toll?6:3)
          if(!toll) {c.xp('heart',2); c.give('bread')}
          c.log(toll?'Six coins for the treasury. A family reloads its cart for the long road round.':'A loaf and three coins from a proud mother in the crowd.')
          if(f.lesson===7){
            c.mark('teacher','Trained a second champion')
            c.give('gem')
            c.log('The marshal pins a garnet at your throat. You have taught someone else to win every match on the circuit.')
          }
        } else c.log('“Could we try a different order?”')
      })
    }
  }
  if(!f.shadow) add('shade','Climb under the bridge',{group:'Under the boards',hint:'Meet what holds the bridge up.'},()=>enter(c,'shade'))
}

const yard=['go:green','go:listsYard']
const play=line=>line.split(' ').map(k=>'lists:'+k)
const start=[yard,play('bea turn cut amos heave cut dart dart rest heave butt heave kit cut dart dart butt rest dart butt')]
const cup=[start,play('cup cut cut cut rest heave butt cut back butt dart back dart dart')]
const crossing=['go:green','go:listsYard','go:listsLanding',play('ferry promise loadscull side loadmid cross loadfamily side loadren loadcutters cross law loadgrain loaddeeds side loadpress cross judgedeeds')]
const shared={circuit,moves,basic,next,exchange}

export default {
  tests:[
    ...replays,
    {name:'lever the sword away',steps:[cup,'wear:listsSword','wear:listsSash',play('kit heave rest turn heave rest bind')],check:c=>c.f.won.kit===2},
    {name:'blade school at the barrier',steps:[cup,'wear:listsSword','go:listsLanding',play('ferry challengerook seize short cross cut')],check:c=>c.f.ferry.beaten.includes('rook')},
    {name:'river lease',steps:crossing,check:c=>c.done('lists:boats')&&c.done('lists:midwife')&&c.done('lists:deeds')&&c.f.ferry.run===3},
    {name:'night watch',steps:[crossing,'wear:listsWrit','go:listsYard',play('bea turn cut'),'go:listsLanding',play('watch investigate settle settle')],check:c=>c.done('lists:restraint')&&c.has('listsWatch')},
    {name:'a bruising watch victory',steps:[crossing,'go:listsYard',play('bea turn cut'),'go:listsLanding',play('watch challengehal butt heave heave dart butt rest turn')],check:c=>c.f.ferry.record[0]==='force'&&c.hp===16},
    {name:'seven schools',steps:[start,play('vale cut dart butt heave kel cut cut dart rest dart dart butt rest heave heave rest rest nettle butt rest heave heave heave fia turn turn back back turn cut equipbea')],check:c=>c.done('lists:master')&&c.f.school==='bea'},
    {name:'the free school',steps:[cup,play('commons teachcut run run erase teachdart run erase teachheave teachbutt run erase teachcut run erase erase teachbutt run erase teachturn run shade turn turn turn')],check:c=>c.has('listsSword')&&c.has('listsSash')&&c.done('lists:teacher')&&c.done('lists:truce')},
    {name:'Amos changes the opening for a second class',steps:[cup,play('warden teachdart teachturn teachheave teachheave'),Array(9).fill('lists:run'),
      play('erase erase erase erase teachbutt run')],check:c=>c.f.lesson===9&&c.done('lists:teacher')},
    {name:'a private bridge',steps:[cup,play('warden shade heave cut heave')],check:c=>c.done('lists:warden')&&c.done('lists:alone')},
    {name:'loss and concession',steps:[yard,play('bea rest rest rest bea salute')],check:c=>!c.f.duel&&c.at==='listsYard'&&!wins(c.f)},
  ],
  id:'lists',title:'The Six Boards Cup',
  guide:{at:'green',text:'At the fencing yard enter the Cup, carry four boatloads past the toll or take a second onto two floating boards.'},
  places:{
    listsLocks:{name:'The four locks',links:['listsSlip'],desc:'Four basins round a little green hill. Beneath it a culvert goes between the orchard and the mill. On top an old woman in her stocking feet can operate the entire waterway without getting out of her chair.'},
    listsSlip:{name:'The backwater boathouse',links:['listsYard'],desc:'A weir divides the old channel from the new. Two long planks run out across the water, each broad enough for one fencer coming and one going.'},
    listsLanding:{name:'Orchard Steps',links:['listsYard','quay'],desc:'A private landing below the public ferry. At the top of the bank a line of apple trees stands waist deep in stinging nettles.'},
    listsYard:{name:'The fencing yard',links:['green'],desc:'A narrow plank bridge joins two banks of nettles. The river changed course long ago. White chalk on the ends of the blunted weapons, white chalk on the coats of the defeated.'},
    listsRing:{name:'The six boards',links:[],desc:'The marshal claps two shoes together.'}
  },
  items:{
    ...ferry.items,
    ...backwater.items,
    listsWheel:{name:'Lock handwheel',slot:'tool',traits:{craft:1,haul:2,sail:1},tags:'brass metal tool',desc:'Four turns to the ton. Comes apart at the hub for easy carrying.'},
    listsSash:{name:'Three-knot sash',tags:'cloth award',value:8,slot:'charm',traits:{blade:1,speed:1},desc:'A red strip of flour sack. A knot for each of your first three rivals.'},
    listsSword:{name:'Sword of the Six Boards',tags:'weapon blade sword metal',slot:'hand',value:36,traits:{blade:2,focus:2,might:1},desc:'A little cleft in the steel makes it ring in the presence of a sworn enemy.'},
  },
  init:()=>({duel:null,won:{},learned:[],school:'',champion:false,office:'',shadow:'',lesson:0,plan:[],ferry:ferry.fresh(),reach:backwater.fresh(),locks:locks.fresh()}),
  scene(c){
    const f=c.f,d=f.duel
    if(c.at==='listsLocks')return locks.scene(c)
    if(c.at==='listsSlip') return backwater.scene(c,shared)
    if(c.at==='listsLanding') return ferry.scene(c)
    if(c.at==='listsRing' && d){
      const o=circuit[d.id]
      const goal=ferry.rivals[d.id]?' Take 2 harm per touch conceded on leaving, even on a win.':o.lesson && !f.learned.includes(d.id)?' Lesson · '+o.lesson+' Pommel hits '+d.pommels+', ripostes '+d.parries+(d.steel?', steel used.':'.'):''
      return (d.relay?'Cup · ':'')+o.name+' · exchange '+(d.round+1)+'/12. First to '+o.goal+' touches or four paces of ground. Rail beats score. Ties go to better ground.\n\n'+status(d)+' (you first). Both move before blows land. Distance runs from 0 to 2. Pushes reset it to 2. Breath caps at 5.\n\nComing · '+describe(next(d))+goal+(d.id==='shade'?' Matched '+d.echoes+'/3.':'')
    }
    if(c.at==='listsYard'){
      if(d) return 'Your bout is suspended. Return to the boards to continue.'
      let desc=wins(f)+'/7 defeated · '+f.learned.length+'/7 lessons · '+(f.school?moves[circuit[f.school].move][0]+' equipped':'basic moves')+'. Rivals after Bea anticipate a third identical move, even if you pause to breathe.'
      if(!f.champion) desc+=' Defeat three different fighters to enter the Cup. Meet the lesson condition to equip a new move.'
      if(f.office){
        const {o,range,order}=lesson(f)
        desc+='\n\n'+(f.office==='warden'?'Toll guard':'Free school')+' · '+f.lesson+' wins. Teach up to four moves. Current drill · '+(f.plan.map(k=>moves[k][0]).join(' → ')||'empty')+'.\n'+o.name+' · first to '+o.goal+', starts at '+range+'. '+order.map(k=>moves[k][0]).join(' → ')+'.'+(f.lesson>=7?' Returning opponents vary their opening and distance each circuit.':'')
      }
      return desc
    }
  },
  actions(c,add){
    if(c.at==='listsLocks')return locks.actions(c,add)
    if(c.at==='listsSlip') return backwater.actions(c,add,shared)
    if(c.at==='listsLanding') return ferry.actions(c,add,enter)
    if(!['listsYard','listsRing'].includes(c.at)) return
    const f=c.f
    if(c.at==='listsRing'){
      if(f.duel) roundActions(c,add,f.duel)
      else add('out','Leave the boards',{hours:0},()=>{c.move('listsYard');c.log('You hop over the rail.')})
      return
    }
    if(f.duel){
      add('resume','Resume your bout',{hours:0},()=>{c.move('listsRing');c.log('The seconds give way.')})
      return
    }
    for(const id of regular){
      const o=circuit[id]
      add(id,o.name+(f.won[id]?' · '+f.won[id]+' wins':''),{group:'Challenge',hint:o.style+'. First to '+o.goal+'. '+(f.learned.includes(id)?'Lesson learned.':o.lesson+' Learn '+describe(o.move))},()=>enter(c,id))
    }
    for(const id of f.learned) if(id!==f.school){
      const key=circuit[id].move
      add('equip'+id,'Equip '+moves[key][0],{group:'Schools',hours:0,hint:describe(key)},()=>{
        f.school=id
        c.log('You take up the stance of '+circuit[id].name+'.')
      })
    }
    if(f.champion) after(c,add)
    else if(wins(f)>=3){
      const a=regular[(c.day-1)%7],b=regular[(c.day+2)%7]
      add('cup','Enter the Cup',{group:'The Six Boards Cup',hint:circuit[a].name+', '+circuit[b].name+', then the Duke. Only one breath recovered between wins. Draw changes daily.'},()=>enter(c,a,[b,'duke'],5,true))
    }
  },
  journal(c){
    const f=c.f
    if(f.duel) return 'Facing '+circuit[f.duel.id].name+' on the six boards.'
    if(f.locks.run)return 'Four locks beyond the backwater boathouse · '+(f.locks.run.log.length-1)+' openings.'
    const channel=backwater.note(c)
    if(channel)return channel
    if(ferry.note(f.ferry)) return ferry.note(f.ferry)
    if(f.champion) return 'Six Boards champion. '+(!f.office?'Decide who keeps the bridge.':!f.shadow?'Something moves under the bridge.':f.shadow==='free'?'Your shadow travels freely.':'Your shadow bears the bridge.')
    if(wins(f)) return 'Six Boards · '+wins(f)+' rivals defeated. '+(wins(f)>=3?'Enter the Cup off the green.':'Beat three to enter the Cup.')
  },
}
