import {yard,yardInit,yardScene,payroll} from './heist/yard.mjs'
import {gear,row,circle,ally,grudge,tools,fingers,study,influence,canCarry,price,hasItem} from './heist/ledger.mjs'
import {tieScene,tieLead,ties,share} from './heist/bench.mjs'
/*
 * Exports heistDen (off market), heistHouse (gated), heistPardon (court seal).
 * Milestones heist:returned0/1/2 or heist:sold0/1/2 (stride, face, voice),
 * heist:quiet (clean robbery), heist:trial (public inquiry), heist:mercy,
 * heist:crown or heist:rebate (the disposition of the last breath).
 * reports counts noisy exits, including arrests during another module's turn.
 * lastHouse names the scene for the common roll's heist:breaking complaint.
 * bookFor is the writ ID whose watch book made it out. The next case needs
 * its own book. All changes to writs themselves belong to wanted.
 */
const crew = [
  {
    name: 'Pike', trade: 'Porter', gift: 'Carry 3 more bulk. Once per job, Pike can smash the lock silently.',
    talk: 'Pike has calves like little church bells. He pays two apprentices to take his feet in their hands and advance them alternately. “I struck a master for beating a boy. My wife’s expecting. I want to walk up and down in the night with that baby.”',
    thanks: 'He puts one foot tentatively in front of the other. By noon there’s a crowd at the door, placing bets on how long a man can walk up and down with a sack of onions. The apprentices take the book.',
    bitter: '“Tell my boy you had a use for it.” He folds his trouser legs under him like a tailor and goes on darning a little green sock.',
    perk: 'Pike teaches you the drovers’ hitch. +2 bulk on every job.'
  },{
    name: 'Liska', trade: 'Understudy', gift: 'Liska bluffs through the first two patrol sightings.',
    talk: 'Liska wears a gauze veil pinned at the ears. Through it you see the bricks behind her head. “I doubled the queen for a kiss in the winter pageant. His Grace liked me better. At trial he couldn’t pick me out of a line of hens.”',
    thanks: 'Her face comes in like an apple ripening, green to gold to warm rosy brown. “Oh, the mole’s got bigger!” She borrows a little glass for the afternoon.',
    bitter: '“I’ve been wondering if I might change my name. After all, no one’s seen me in years.” The veil flutters on its peg long after she leaves.',
    perk: 'Liska circulates your description with the nose wrong. Ignore the first patrol sighting on every job.'
  },{
    name: 'Kett', trade: 'Ventriloquist', gift: 'Cast a false footstep twice per job. Choose where the guard goes next.',
    talk: 'Kett hands you a card. “I taught the exciseman’s horse to say a few things in court.” The next card bears a fine picture of the exciseman in bed with a pig. The pig has a wedding ring.',
    thanks: 'The catch gives. Kett draws one whistling breath. “Much obliged,” says your left boot. A long line of blushing apprentices has formed in the yard. Every one has a declaration for him to make.',
    bitter: 'Kett leafs through his cards. He selects a blank one. His thumbnail cuts it in two, neatly along the grain.',
    perk: 'Kett drills you in bird calls. One extra false footstep on every job.'
  }
]

const jobs = [
  {
    name:'The King’s Livery', prize:'Pike’s stride', bulk:2, price:19, route:[3,1,0,2], code:[1,1,0],
    offer:'A cavalry factor wants it for a horse with three legs.',
    brief:'The court sells off walking sentences by the mile. The grey mare in the tack room will take bread.',
    rooms:['Carriage arch','Hayloft','Tack room','Mounting block','Copper stall'],
    notes:[
      'The cobbles give slightly, like tongues. A row of iron rings is set at a good height to tie up a man.',
      'Six ostlers sleep in the hay, still wearing their spurs. A brass tube leads to the vault catch.',
      'The grey mare wears a coronet and a set of keys. She’ll sound the alarm when you lift the stride.',
      'Every step on the worn stone has the same leftward limp.',
      'A pair of empty boots paces the stall. A snag in one heel leaves a curling shaving of copper every time it turns.'
    ],
    ward:'Feed the mare', cost:{bread:1}, wardText:'She gives you a good long look, testing your prospects of producing another loaf.',
    proof:'Muster roll', clue:'The same man appears in every regiment. The king pays his wages eleven hundred times, all into one account at the court.',
    loot:'Gilt spurs', value:8, extra:'The points unscrew. Inside, a very small boy has hidden his milk teeth.'
  },{
    name:'The House of Sittings', prize:'Liska’s face', bulk:1, price:22, route:[2,3,1,3,2,0], code:[1,2,1],
    offer:'The royal portraitist offers to put her on every coin in the realm.',
    brief:'A lens in the east wing will recognise the face even under wraps. The keeper doubles back at the west window to check his hair.',
    rooms:['Print shop','West window','Camera','Drying racks','Bath of silver'],
    notes:[
      'A little boy in a paper hat feeds rags into a press. You count the same little boy six times.',
      'A plate of window glass opens like a book. The far page shows the backs of your eyes.',
      'One black glass pupil turns to follow you. A small inkwell is marked FOR BLACKING OUT TRAITORS.',
      'Most of the faces on the line have their eyes screwed shut against the pegs.',
      'A woman’s face swims in a shallow basin. You tap the rim and she comes up to be fed.'
    ],
    ward:'Blind the lens', cost:{ink:1}, wardText:'The lens closes against the dark. There’s a little click as it goes to sleep.',
    proof:'Copper negative', clue:'Held against white paper, it shows the same judge receiving a purse on both sides of the bench.',
    loot:'Ivory combs', value:10, extra:'You find a dark hair in one. It starts to grow the moment it feels your warmth.'
  },{
    name:'The Nine O’Clock Press', prize:'Kett’s voice', bulk:2, price:24, route:[0,2,3,4,3,1], code:[2,1,2],
    offer:'The abbot wants his stone saints to speak during the summer pilgrimage.',
    brief:'They squeeze the news out of convicted liars and sell it by the cup. A guard tastes the vintage in the vault. Salt will dry up a telltale leak.',
    rooms:['Taproom','Editor’s office','Salt cellar','Press bed','Best barrels'],
    notes:[
      'A customer belches. “Peace talks break down,” he says, and looks pleasantly surprised.',
      'A list of things that must happen tomorrow is nailed to the wall. The bottom half is blank.',
      'A little puddle on the floor is repeating the name of everyone who comes in. There’s a hole under the skirting.',
      'The wheel turns twice to the left and once to the right. A thin trickle of weather comes out.',
      'One of the casks is telling a long story about a man who could get out of any barrel except this one.'
    ],
    ward:'Pack the leak with salt', cost:{salt:1}, wardText:'The last thing it says is your name, very fondly.',
    proof:'Tomorrow’s warrant', clue:'The clerk has filled in the guilty verdict and the execution date. Two empty squares remain for the charge and the name.',
    loot:'Bottled gossip', value:12, extra:'You have to keep the bottles apart. The stories breed true and burst the corks.'
  },{
    name:'The Last Appeal', prize:'The last breath', bulk:4, price:36, route:[4,3,2,0,1,3], code:[2,0,1],
    brief:'Seven condemned bellfounders have been dying for thirty years. The court hires them out to test new bells by standing inside. Their last breaths are held in a single bladder. The turnkey comes right inside to feel for leaks.',
    rooms:['Widows’ porch','Robing room','Bell pit','Sounding board','Lung'],
    notes:[
      'A painting of a widow receiving her pension. Beneath it, in chalk, someone has written ARTIST’S CONCEPTION.',
      'The court hangs here in descending order of size. Seven little robes at the end for the trial of a litter of puppies.',
      'The pit goes down through beds of yellow clay. Far below a man is singing a scale. You can hear the bones shake in his head.',
      'Every step on this bare oak sends a single tear down each of the seven faces carved in the beam.',
      'A pink bladder hangs between two ivory hooks. Someone has embroidered seven small open mouths on it. There is a patch on the eighth.'
    ],
    ward:'Muffle the hammer', cost:{cloth:1}, wardText:'The blow lands soft. One of the men cheers. A second asks if he’s dead yet.',
    proof:'Burial account', clue:'Eight men were sentenced. The eighth bought his way out with sixpence and the promise to serve as judge.',
    loot:'Jury silver', value:16, extra:'Each spoon is engraved with twelve names, one of them always yours.'
  }
]
const links = [[1,2],[0,3],[0,3],[1,2,4],[3]]
const dials = ['Sun','Moon','Star']
const score = () => ({prize:false, proof:false, loot:false, ward:false, settled:'', plan:false, start:0})
const selected = f => jobs[f.job]
const record = f => f.jobs[f.job]
const knows = (f,i) => f.jobs[i].settled==='free'

const nextBeat = f => (f.run.beat+1)%selected(f).route.length
const coming = f => f.run.printed>0?1:f.run.lure ?? selected(f).route[nextBeat(f)]
const mass = (f,k) => k==='prize'?selected(f).bulk:k==='loot'?2:1
const load = f => f.run.bag.reduce((n,k)=>n+mass(f,k),0)
const capacity = f => 4+(f.run?.haul||0)+(f.partner===0?3:0)+(knows(f,0)?2:0)
const alarm=c=>Math.min(4,c.f.heat+Number(grudge(c,1)))
const goods = (f,k) => k==='book'?'Watch book':selected(f)[k]
function watchBook(c) {
  const roll=c.state.flags.wanted
  if(!roll?.active)return
  return roll.cases.find(x=>x.source==='heist:breaking'&&x.house===selected(c.f).name&&x.id!==c.f.bookFor)
}
function deliverBook(c,writ) {
  c.f.bookFor=writ
  c.log('An entry for the reward, signed and dated the day before the robbery. The clerk will have to read that aloud. +4 defence against this break-in charge.')
}
const evidence = f => f.jobs.filter(s=>s.proof).length
const unlocked = f => f.jobs.slice(0,3).every(s=>s.settled)
const done = f => ['prize','loot','proof'].every(k=>record(f)[k])
const clear = f => f.run.wheels.every((v,i)=>v===selected(f).code[i])
const menu = 'The receivers'
const scheme = 'Plan the robbery'

function briefing(f){
  const s=record(f),j=selected(f)
  if(s.settled==='sold')return j.prize+' sold. '+crew[f.job].name+' has left the guild.'
  if(s.settled==='free')return crew[f.job].perk
  if(s.settled)return {
    crown:'The crown holds the breath. The seven are still at the bells.',
    mercy:'The seven have chosen their own time.',
    rebate:'The judge calls out the hours now.'
  }[s.settled]
  if(s.swore)return 'You swore to keep the breath from the crown.'
  if(s.prize)return 'The receiver has the sack. The claim is yours to settle.'
  if(s.ward)return j.prize+' is still inside. The ward is silent.'
  return j.brief
}
function opening(f){
  const s=record(f)
  if(!s.plan)return ''
  if(f.job===0&&(!s.proof||!s.loot)&&(s.ward||!s.prize))return 'The mare knows the way out. She can carry a load under her saddle if you feed her.'
  if(f.job===1&&!s.ward&&!s.prize)return 'The shutter works from below. Lure a patrol into the Camera while the lens is live.'
  if(f.job===2&&!s.proof)return 'There’s room on the warrant for one more name. Try it in the editor’s office.'
  if(f.job===3&&!s.prize)return 'The bellfounders can hear you through the crack in the bell pit.'
  return ''
}

function enter(c,room) {
  const f=c.f, j=selected(f)
  f.run={
    room, beat:record(f).plan?record(f).start||0:c.rand(j.route.length),
    bag:[], haul:canCarry(c)+2*Number(ally(c,0)), trick:false, alarm:alarm(c), initial:alarm(c), cover:Number(ally(c,1))+Number(fingers(c)>=4)+(f.partner===1?2:0)+Number(knows(f,1)),
    calls:Number(influence(c)>=5||hasItem(c,"stageMask"))+(f.partner===2?2:0)+Number(knows(f,2)), hidden:false,
    lure:null, open:false, wheels:[0,0,0]
  }
  c.move('heistHouse')
  c.log(room===0?'You duck under the cordon as a hearse passes.':'You slide down the rope and ease a shutter off its pins.')
}

function leave(c,caught=false) {
  const f=c.f,r=f.run,s=record(f),j=selected(f)
  const reported=caught||r.alarm>(r.initial??f.heat)
  if(reported){f.reports=(f.reports||0)+1;f.lastHouse=j.name}
  f.run=null
  c.move('heistDen')
  if(caught) {
    f.heat=Math.min(3,f.heat+2)
    const fine=Math.min(3,c.count('coin'))
    if(fine)c.take('coin',fine)
    c.log('A whistle. The sack goes flying. You dive for the dung chute and come out with a split lip. The sweep charges '+fine+' coin for looking the other way. The house recovers everything in the sack.')
    c.hurt(3)
    return
  }
  if(reported) f.heat=Math.min(3,f.heat+1)
  c.log('Back at the stall, three expectant hands pull at the cords. '+(r.bag.length?r.bag.map(k=>goods(f,k)).join(', ')+'.':'Empty. Someone puts the kettle on.'))
  if(r.bag.length) {
    c.xp('guile',2)
    if(r.alarm===0){
      c.mark('quiet','Robbed the court without raising the alarm')
      c.log('No one even sent for the watch. The guild slips 3 coin into your cuff.')
      c.give('coin',3)
    }
  }
  for(const k of r.bag) {
    if(k==='book'){deliverBook(c,r.writ);continue}
    s[k]=true
    if(k==='prize'&&r.swore)s.swore=true
    if(k==='loot') {
      c.give('coin',price(c,j.value))
      c.log('The receiver pays '+price(c,j.value)+' coin for the '+j.loot.toLowerCase()+'.')
    }
    if(k==='proof') c.log(j.clue)
    if(k==='prize'&&f.job===3) c.log('A note inside the patch reads, “To whoever finds this. Ask us first.” Seven thumbprints. The bellfounders lodge at the Orr Ferry.')
  }
}

// Each house has a different way to bend its rules. Only goods actually
// carried out by the mare survive an arrest. The oath attaches to a prize
// brought home, never to an abandoned attempt.
function insideHelp(c,step){
  const f=c.f,r=f.run,s=record(f),j=selected(f)
  const writ=watchBook(c)
  if(writ&&!r.bag.includes('book')){
    step('liftBook','Lift the watch book · 1 bulk','Bring it out for +4 defence. The patrol sees you this beat. A bluff covers the sighting.',()=>{
      r.writ=writ.id;r.bag.push('book')
      c.log('The book is on a string. You put the loop round the hilt of the watchman’s own sword and slide the book off the other end.')
    },{disabled:load(f)>=capacity(f)?'Make room in the sack.':coming(f)!==r.room?'The patrol must be coming here. Wait in its path or mimic footsteps.':''})
  }
  if(f.job===0&&r.room===2&&s.ward&&!r.saddle){
    for(const k of r.bag.filter(k=>k!=='prize')){
      step('saddle'+k,'Hide the '+goods(f,k).toLowerCase()+' under the saddle','The mare carries it out now, even if you’re caught. One load per visit. No clean exit bonus on this alone.',()=>{
        r.bag.splice(r.bag.indexOf(k),1);r.saddle=true
        c.log('At the sound of the feed bucket the mare takes herself out at a decorous trot. The receiver has sent two boys to hold the gate open for her.')
        if(k==='book')return deliverBook(c,r.writ)
        s[k]=true
        if(k==='loot'){const n=price(c,j.value);c.give('coin',n);c.log('The boys bring back '+n+' coin in a nosebag.')}
        else c.log(j.clue)
      })
    }
  }
  if(f.job===1&&r.room===2&&!s.ward&&!s.prize&&!r.bag.includes('prize')){
    step('plate','Put the watchman in the picture','Let the patrol walk into the live lens. Hide for the beat, silence the ward permanently and gain two bluffs this visit.',()=>{
      s.ward=true;r.hidden=true;r.cover+=2
      c.log('You open the shutter from below. A man in a peaked cap jumps out of his skin. When he tries to report the break-in, it is his own face they have on the plate.')
    },{disabled:coming(f)===2?'':'The patrol must be coming to the Camera. Hide to wait or mimic footsteps here.'})
  }
  if(f.job===2&&r.room===1&&!r.sent&&r.bag.includes('proof')){
    step('print','Set the watchman’s name in the warrant','Return the evidence to the office. The next four patrol beats end here. The vault opens for a prisoner. Once per visit.',()=>{
      r.bag.splice(r.bag.indexOf('proof'),1);r.printed=4;r.sent=true;r.open=true;r.lure=null
      c.log('“Take him downstairs and put him in the barrel.” It is wonderful how little a man will do to interfere with his own arrest when he has seen it in print. Get out of the office now.')
    },{hours:0,disabled:r.lure!==null?'Wait for the diversion to end.':''})
  }
  if(f.job===3&&r.room===2&&!s.prize&&!r.open&&!r.swore){
    step('oath','Swear the breath will never go to the crown','The seven open the vault and silence the ward this visit. Bringing the breath out binds you permanently. You give up the 36 coin sale.',()=>{
      r.swore=true;r.open=true
      c.log('You say it seven times with your mouth to the crack in the bell. On the eighth you hear them say it back. The weight comes off the catch one finger at a time.')
    })
  }
}

function inside(c,add) {
  const f=c.f,r=f.run,j=selected(f),s=record(f),p=r.room
  const step = (id,label,hint,act,options={}) => add(id,label,{group:'On the job',hint,...options},act)
  insideHelp(c,step)
  for(const i of links[p]) {
    if(i===4&&!r.open) continue
    step('to'+i,'Cross to '+j.rooms[i],coming(f)===i?'In the patrol’s path.':'Clear next beat.',()=>{
      r.room=i
      c.log('You slip into the '+j.rooms[i].toLowerCase()+'.')
    })
  }
  if(p===0||p===2&&f.rope) step('out',p===0?'Leave through the front':'Climb the rope','Keep everything in the sack.',()=>leave(c),{hours:0})
  step('hide','Keep very still','Pass one beat unseen.',()=>{
    r.hidden=true
    c.log(c.pick(['You hold your breath. A bluebottle walks the length of your lip.','For a moment the only sound is the scrape of a nail in a boot heel.','You count five heartbeats between steps.']))
  })
  if(c.has('oil')&&r.alarm>0) step('smoke','Burn lamp oil','Lose 2 alarm and hide for one beat.',()=>{
    r.alarm=Math.max(0,r.alarm-2)
    r.hidden=true
    c.log('The smoke makes two men out of one and none out of two. A sergeant calls off the search to take a count.')
  },{cost:{oil:1}})
  step('flee','Cut away the sack and run','Escape now. Lose the sack. The alarm still counts.',()=>{
    r.bag=[]
    c.log('A knife through the strap. You let the watch follow the sack downhill.')
    leave(c)
  },{hours:0})
  if(r.calls&&r.lure===null&&!r.printed) {
    for(let i=0;i<4;i++) if(i!==coming(f)) add('call'+i,'Mimic steps in '+j.rooms[i],{
      group:'False footsteps · '+r.calls+' left',hours:0,hint:'Divert the patrol for the next beat only.'
    },()=>{
      r.lure=i
      r.calls--
      c.log('A little stumble, then the quick patter of a guilty run. The patrol turns.')
    })
  }
  if(p===1&&!r.open&&c.has('heistWax'))step('hush','Plug the bells with wax','Use one wax to pull the service release silently.',()=>{
    r.open=true
    c.log('The hammers come down and stay there. It takes a deal of patience to keep your hands still.')
  },{cost:{heistWax:1}})
  if(!r.trick){
    const work=(id,name,hint,cb)=>step(id,name,hint+' One special move per entry.',()=>{r.trick=true;cb()},{group:'Tradecraft',hours:0})
    if(influence(c)>=3&&r.alarm>0)work('talk','Argue with the sergeant','Heart + speech 3 clears 2 alarm.',()=>{
      r.alarm=Math.max(0,r.alarm-2)
      c.log('You ask to see a superior officer. The sound of the hunt breaks off halfway up the stairs.')
    })
    if(p===3&&!r.open&&tools(c)>=4)work('wedge','Unseat the ratchet','Craft + focus 4. Open the lock without spending a beat.',()=>{
      r.open=true
      c.log('You feel for the notch where the metal rolled under the original punch. A little pressure and the whole assembly drops straight down.')
    })
    if(study(c)>=3&&!r.open)work('copy','Quote a delivery order','Lore + focus 3. Open the vault from anywhere. +1 alarm.',()=>{
      r.open=true;r.alarm++
      c.log('You shout today’s docket number along the brass pipe. Someone at the far end gives the release a pull.')
      if(r.alarm>=6)leave(c,true)
    })
    if((fingers(c)>=5||c.done('spy:phantom'))&&r.bag.length)work('stairs','Take the servants’ stairs','Guile + stealth 5 or six patrols misled. Leave now with all your goods.',()=>leave(c))
  }
  if(p===1&&!r.open) step('wire','Pull the service release','Open the vault remotely. +2 alarm.',()=>{
    r.open=true
    r.alarm+=2
    c.log('The latch jumps. Two small bells start to ring.')
  })
  if(p===2&&!s.ward&&!r.swore&&!s.prize&&!r.bag.includes('prize')) step('ward',j.ward,'Permanently silence the +3 alarm on the main prize.',()=>{
    s.ward=true
    c.log(j.wardText)
    c.xp('craft')
  },{cost:j.cost})
  if(p===3&&!r.open) {
    for(let i=0;i<3;i++) {
      const k=(i+1)%3
      add('turn'+i,'Turn '+dials[i]+' + '+dials[k],{group:'Vault lock',hint:'Advance both one notch. 2 wraps to 0.'},()=>{
        for(const n of [i,k])r.wheels[n]=(r.wheels[n]+1)%3
        c.log('The paired wheels come to rest at '+r.wheels.join(' ')+'.')
        if(clear(f)){
          r.open=true
          if(!s.solved){s.solved=true;c.xp('craft',2)}
          c.log('All three teeth mesh. A breath of stale air escapes.')
        }
      })
    }
    if(f.partner===0||c.rank('guile')>=5) add('crack',f.partner===0?'Have Pike lift the door':'Slip the hinge pins',{group:'Vault lock',hint:'Open silently in one beat.'},()=>{
      r.open=true
      c.log(f.partner===0?'Pike takes the weight with his shoulders. You slide two wedges under the door.':'With the last pin out, you are able to open the door the other way.')
    })
  }
  const k=({1:'proof',2:'loot',4:'prize'})[p]
  if(k&&!s[k]&&!r.bag.includes(k)) {
    const noisy=k==='prize'&&!s.ward&&!r.swore
    step('take','Bag '+j[k]+' · '+mass(f,k)+' bulk',noisy?'+3 alarm. Disable in '+j.rooms[2]+'.':k==='loot'?'Worth '+price(c,j.value)+' coin.':k==='proof'?'Evidence for the inquiry.':'The ward is silent.',()=>{
      r.bag.push(k)
      if(noisy)r.alarm+=3
      c.log(k==='loot'?j.extra:k==='proof'?j.clue:'It’s warm through the sacking.'+(noisy?' Somewhere a bell starts up.':''))
    },{disabled:load(f)+mass(f,k)>capacity(f)?'No room. Drop something or make another trip.':undefined})
  }
  for(const k of r.bag)add('drop'+k,'Drop '+goods(f,k),{group:'Sack',hours:0,hint:'Lose it back to the house.'},()=>{
    r.bag.splice(r.bag.indexOf(k),1)
    c.log('A rat in court livery drags it back to its appointed place.')
  })
}

const start = ['go:green','go:market','go:heistDen']
const moves = words => words.split(' ').map(w=>'heist:'+w)
const first = moves('hire1 case enter to1 take to3 turn0 to4 take to3 to2 to0 out')
// A runner can use the east line throughout with Pike. The second trip takes the evidence.
const haul = moves('case roof ward to3 crack to4 take to3 to2 out')
const paper = moves('enter to1 take to0 out')
const reset = moves('low')
const three = [
  start, 'go:market','sell:bread','buy:rope','buy:ink','buy:salt','buy:cloth','go:heistDen',
  'heist:hire0','heist:rope',haul,reset,paper,reset,'heist:free','heist:job1',haul,reset,paper,reset,
  'heist:free','heist:job2',haul,reset,paper,reset,'heist:free','heist:job3',haul
]

const callRis=['go:green','go:market','buy:rope','go:heistDen','go:heistRow',moves('bench0 sign hear'),'go:heistDen','go:market','go:quay','heist:fast0','go:market','go:heistDen','go:heistRow','heist:stand']
const counter=(fake,other)=>moves('shift claim'+fake+' read strike '+other.map(n=>'claim'+n+' payout').join(' ')+' close')
const pay=[callRis,'go:heistYard',counter(1,[0,2,3]),counter(3,[0,1,2]),counter(0,[1,2,3])]
export default {
  id:'heist', title:'The court of small forfeits',
  guide:{at:'market',text:'Meet three thieves at the Left Glove and plan a robbery, or find out who owns the wages in Rook Row.'},
  after:share,
  places:{
    heistYard:{name:'The Tally Office',links:[row],desc:'A window the width of two hands. White for money paid, red for lodging, black for money carried forward. The red bottle is almost empty.'},
    heistRow:{name:'Rook Row',links:['heistDen'],desc:'A dozen lodgings off the rag market. Most of the ground floor has been knocked through to make one bar. A copper on the counter buys the use of a chair until the next change of shift.'},
    heistDen:{name:'The Left Glove',links:['market'],desc:'At the back of a secondhand clothes stall, a guild of thieves meets under a wedding dress. “The court takes a piece of a body in lieu of a fine,” says the receiver. “We take it back. Whose it is after that, well.”'},
    heistHouse:{name:'Inside the cordon',links:[],desc:c=>{
      const f=c.f,j=selected(f),p=f.run.room
      return j.name+' · '+j.rooms[p]+'. '+j.notes[p]
    }}
  },
  items:{...gear,heistPardon:{slot:'tool',traits:{speech:1},tags:'badge',value:20,name:'Seal of remission',desc:'The king’s rubber thumb. Use at the Left Glove to clear watch heat.'}},
  init:()=>({circle:circle(),yard:yardInit(),job:0,jobs:jobs.map(score),partner:-1,heat:0,rope:false,run:null,asked:false,trial:false,active:false}),
  defeat(c){c.f.run=null},
  tick(c,from,to){
    const f=c.f,r=f.run
    if(!r)return
    if(c.at!=='heistHouse'){f.run=null;return}
    for(let t=from;t<to;t++){
      if(coming(f)===r.room&&!r.hidden){

        if(r.cover){
          r.cover--
          c.log('“Just checking the pointing.” The patrol salutes and passes on.')
        }else{
          r.alarm+=2
          c.log('A watchman catches sight of you and pulls the cord. +2 alarm.')
        }
      }
      r.beat=nextBeat(f)
      if(r.printed)r.printed--
      r.lure=null
      r.hidden=false
      if(r.alarm>=6){leave(c,true);return}
    }
  },
  scene(c){
    if(c.at===yard)return yardScene(c)
    if(c.at===row)return tieScene(c)
    const f=c.f,r=f.run,j=selected(f),s=record(f)
    if(c.at==='heistHouse'){
      const p=r.room
      return [
        'Alarm '+r.alarm+'/6 · Patrol ends next beat at '+j.rooms[coming(f)]+'. '+(r.cover?'A sighting spends 1 bluff ('+r.cover+' left).':'Out of bluffs. A sighting adds 2 alarm.')+' At 6 lose the sack, 3 health and up to 3 coin.'+(c.state.flags.wanted?.active?' Leave above '+(r.initial??f.heat)+' alarm and face a writ.':''),
        'Sack '+load(f)+'/'+capacity(f)+' · '+(r.bag.map(k=>goods(f,k)).join(', ')||'Empty')+'. Exit via '+j.rooms[0]+(f.rope?' or '+j.rooms[2]:'')+'.',
        r.open?'Vault open.':p===3?'Sun, Moon, Star read '+r.wheels.join(' ')+'. Match '+j.code.join(' ')+' to open.':'Vault shut. Service release in '+j.rooms[1]+'.',
        r.swore?'Seven witnesses to your oath. Bring the breath out and the crown can never buy it.':!s.prize&&!r.bag.includes('prize')?(s.ward?'Ward silent.':'Ward on '+j.prize+' (+3). Silence in '+j.rooms[2]+'.'):'',
        r.printed?'Patrol held in the office for '+r.printed+' more beats.':s.plan?'Patrol circuit from current beat · '+j.route.map((_,i)=>j.rooms[j.route[(r.beat+i)%j.route.length]]).join(' → ')+'.':''
      ].filter(Boolean).join('\n')
    }
    if(c.at==='heistDen'){
      const needed=['prize','proof','loot'].filter(k=>!s[k]).map(k=>j[k]+' ('+mass(f,k)+')')
      if(watchBook(c))needed.push('Watch book (1) · lift it from the patrol for +4 defence')
      return [
        j.name+'. '+briefing(f),
        'Inside by bulk · '+(needed.join(', ')||'House empty')+'. '+(s.prize&&!s.settled?'In hand · '+j.prize+'.':''),
        'Partner · '+(crew[f.partner]?.name||'None')+'. Capacity '+(capacity(f)+canCarry(c)+2*Number(ally(c,0)))+'. Starting alarm '+alarm(c)+'/6. A sighting without a bluff adds 2. A live ward adds 3. Oil clears 2.',
        'Guile + stealth 4 gives an extra bluff. Heart + speech 5 gives a diversion. Dressmaker’s wax silences the west release. Gear for hauling is counted on entry.',
        'Evidence '+evidence(f)+'/4. '+(!unlocked(f)?'Settle all three claims to learn where the judge keeps the last breath.':''),
        s.plan&&needed.length?'Loop · '+[0,1,3,2,0].map(i=>j.rooms[i]).join(' → ')+'. Vault off '+j.rooms[3]+'. Evidence west, valuables and ward east. Patrol from entry · '+j.route.map((_,i)=>j.rooms[j.route[((s.start||0)+i)%j.route.length]]).join(' → ')+'.':'',
        opening(f)
      ].filter(Boolean).join('\n')
    }
  },
  actions(c,add){
    if(c.at===yard)return payroll(c,add)
    ties(c,add)
    const f=c.f,j=selected(f),s=record(f),i=f.job,end=f.jobs[3]
    if(c.at==='heistHouse')return inside(c,add)
    if(c.at==='quay'&&end.prize&&!end.settled&&!f.asked)add('ask','Ask the seven bellfounders',{},()=>{
      f.asked=true
      c.log('“We had thirty years to talk this over,” says the man with no ears. “Five want to go tonight. Two want the spring.” A young mother brings out seven cups and a length of gut. “I can divide it,” she says. “If someone gets me a clean blade.”')
    })
    if(c.at!=='heistDen')return
    jobs.forEach((job,n)=>{
      if(n===i||n===3&&!unlocked(f))return
      const state=f.jobs[n]
      add('job'+n,'Plan · '+job.name,{group:'Houses',hours:0,hint:state.settled?'Claim settled. '+(state.proof?'Evidence safe.':'Evidence inside.'):state.prize?'Settle the claim.':job.prize},()=>{
        f.job=n
        c.log(briefing(f))
      })
    })
    if(!done(f)||watchBook(c)){
      if(!s.plan)add('case','Study the patrol',{group:scheme,hours:3,hint:'Map the building and choose a starting beat. Otherwise the guard starts at random.'},()=>{
        f.active=s.plan=true
        c.log('You spend three hours selling onions by the gate. The last onion has a tidy little map scratched on its skin.')
      })
      else add('beat','Delay entry one beat',{group:scheme,hint:'Rotate the patrol circuit.'},()=>{
        s.start=((s.start||0)+1)%j.route.length
        c.log('The watch changes posts.')
      })
      const begin=(p)=>{f.active=true;enter(c,p)}
      add('enter','Enter via '+j.rooms[0],{hours:0,group:scheme,hint:'West leads to evidence, east to valuables. Both join at the vault door.'},()=>begin(0))
      if(f.rope)add('roof','Enter via '+j.rooms[2],{hours:0,group:scheme,hint:'East entrance. Also a quick way out.'},()=>begin(2))
      else add('rope','Rig the guild’s roof line',{group:scheme,cost:{rope:1},hint:'Permanent east entrance and exit at all houses.'},()=>{
        f.rope=true
        c.log('You loop a line over the courthouse weathercock. Every building on the square is within a good swing.')
      })
    }
    add('low','Lie low under the dress',{hours:8,group:scheme,hint:grudge(c,1)?'Clear heat. Orde’s grudge leaves 1 alarm.':'Clear starting alarm.'},()=>{
      f.heat=0
      c.log('A bride tries you on. Fortunately she has her heart set on a longer train.')
    })
    if(f.heat&&c.has('heistPardon'))add('seal','Stamp a pardon',{hours:0,group:scheme},()=>{
      f.heat=0
      c.log('The clerk pales at the sight of the royal thumb. Your name disappears beneath a lake of ink.')
    })
    crew.forEach((person,n)=>{
      if(f.jobs[n].settled==='sold')return
      add('hire'+n,(f.partner===n?'Stand down ':'Recruit ')+person.name+' · '+person.trade,{group:'One partner',hours:0,hint:person.gift},()=>{
        f.partner=f.partner===n?-1:n
        c.log(knows(f,n)?(f.partner===n?[
          'Pike walks to the door and back while you tell him the plan. He walks it again just for the pleasure of it.',
          'Liska tries on the sergeant’s expression in the back of a spoon. “I know this one. Third villain in The Maid of Orr.”',
          '“Which voice?” asks Kett. You are still getting used to hearing him speak for himself.'
        ][n]:person.name+' stays to help the receiver.') : person.talk)
      })
    })
    if(i!==3&&s.prize&&!s.settled){
      const person=crew[i]
      add('free','Return '+j.prize,{group:menu,hint:person.perk},()=>{
        s.settled='free'
        c.xp('heart',3)
        c.mark('returned'+i,'Returned '+j.prize)
        c.log(person.thanks+' '+person.perk)
      })
      add('sell','Sell '+j.prize+' for '+j.price+' coin',{group:menu,hint:j.offer+' Lose '+person.name+' forever.'},()=>{
        s.settled='sold'
        if(f.partner===i)f.partner=-1
        c.mark('sold'+i,'Sold '+j.prize)
        c.give('coin',j.price)
        c.log(j.offer+' '+person.bitter)
      })
    }
    if(evidence(f)>=3&&!f.trial)add('trial','Present evidence at the assize',{group:menu,hours:4,hint:'Three exhibits force an inquiry. Win the king’s seal and clear heat.'},()=>{
      f.trial=true
      f.heat=0
      c.give('heistPardon')
      c.xp('lore',3)
      c.mark('trial','Forced an inquiry into the court')
      c.log('The king listens carefully to each exhibit. “My lords. How much would I fetch?” A bailiff answers without thinking. By noon the forfeiture court is in receivership and the king has lent you his rubber thumb. The goods remain in custody pending appeal.')
    })
    if(i===3&&end.prize&&!end.settled){
      const finish=(id,title,story)=>{
        end.settled=id
        c.mark(id,title)
        c.log(story)
      }
      add('mercy','Divide the breath seven ways',{group:menu,cost:{knife:1},disabled:f.asked?undefined:'Consult the bellfounders at Orr Ferry first.'},()=>{
        finish('mercy','Gave seven men their own time','The young mother makes seven bladders, each with a drawstring. Five little sighs that evening. In spring a sixth. The last man takes up the flute. Once a week, for the rest of his life, he plays under your window.')
        c.xp('heart',3)
        c.give('gem',2)
        c.log('The two survivors have sent you the eyes out of the judge’s statue.')
      })
      add('crown','Sell the breath to the crown',{group:menu,hint:'36 coin. The seven stay at the bells.',disabled:end.swore?'You gave the seven your word.':''},()=>{
        finish('crown','Sold seven deaths to the crown','The prince wears the breath around his neck to turn aside the first seven mortal blows. There are soon eight men in the pit, the youngest a boy who made a poor job of a buckle.')
        c.give('coin',j.price)
      })
      if(f.trial&&evidence(f)===4)add('rebate','Call the eighth bellfounder',{group:menu,hint:'Use all four exhibits to compel the judge to serve his sentence.'},()=>{
        finish('rebate','Collected the judge’s debt','“I did pay,” he says. He holds out a black sixpence on a string. The seven take it, give him their burden and go. Every hour, on the hour, he has to say the time aloud. You can hear him from the coast.')
        c.give('coin',18)
        c.xp('guile',3)
        c.log('The city pays you 18 coin, the annual cost of winding the clock.')
      })
    }
  },
  journal(c){
    const f=c.f
    if(tieLead(c))return 'Rook Row via the Left Glove · '+tieLead(c)
    if(!f.yard.duty&&f.circle.ties.some(t=>t.stage===3))return 'The Tally Office in Rook Row · '+f.yard.shift+'/3 shifts. Find out who gets the red money.'
    if(!f.active)return
    const end=f.jobs[3]
    if(end.settled&&f.trial)return
    return 'Left Glove, Cloth Market · '+(end.prize&&!end.settled&&!f.asked?'Ask the bellfounders at Orr Ferry. ':end.settled?'':unlocked(f)?'Settle the last breath. ':f.jobs.filter(s=>s.settled).length+'/3 claims settled. ')+(f.trial?'Inquiry won.':evidence(f)+'/4 exhibits. Three force an inquiry.')
  },
  tests:[
    {name:'The mare gets away',steps:[start,moves('case enter to2 ward take saddleloot to0 to1 wire'),'rest'],check:c=>c.at==='heistDen'&&c.f.jobs[0].loot&&c.f.reports===1&&c.count('coin')===17},
    {name:'Picture of a burglar',steps:[start,moves('job1 case beat beat job0 case beat job1 enter to2 plate to3 turn0 turn1 to4 take to3 to2 to0 out')],check:c=>c.done('heist:quiet')&&c.f.jobs[1].prize&&c.f.jobs[1].ward},
    {name:'Arrest the guard',steps:[start,moves('job2 case enter to1 take print to3 to4 take to3 to2 to0 out')],check:c=>!c.f.jobs[2].proof&&c.f.jobs[2].prize},
    {name:'A word through the crack',steps:[three.slice(0,-1),moves('case roof oath to3 to4 take to3 to2 out'),reset,paper,moves('trial rebate')],check:c=>c.f.jobs[3].swore&&c.done('heist:rebate')},
    {name:'the red column',steps:[pay,moves('book dividend memorial')],check:c=>c.done('heist:trusted')&&c.has('heistPage',5)&&c.f.yard.trust===9},
    {name:'two corners of a bargain',steps:[pay,moves('sellBook cut memorial')],check:c=>grudge(c,0)&&c.done('heist:cut')},
    {name:'work clothes',steps:[callRis,'go:heistDen','go:market','buy:cloth','buy:cloth','sell:bread','go:heistDen','go:heistRow','heist:fit','wear:heistApron','go:heistDen','go:market','go:green','bake'],check:c=>c.wears('heistApron')&&c.f.circle.paidDay===c.day},
    {name:'understudy and paired lock',steps:[start,first,'heist:free'],check:c=>knows(c.f,0)&&c.f.jobs[0].proof},
    {name:'same lock twice',steps:[start,moves('hire1 case enter to1 to3 turn0 flee enter to1 to3 turn0 flee')],check:c=>c.state.xp.craft===2},
    {name:'theft and betrayal',steps:[start,first,'heist:sell'],check:c=>c.done('heist:sold0')},
    {name:'seized',steps:[start,moves('case enter to1 wire'),'rest'],check:c=>c.at==='heistDen'&&!c.f.run&&c.f.heat===2},
    {name:'a royal buyer',steps:[three,'heist:crown'],check:c=>c.done('heist:crown')},
    {name:'throw the voice',steps:[start,moves('hire2 case enter call0 to1 take to3 to2 take call1 to0 out')],check:c=>c.done('heist:quiet')&&c.f.jobs[0].loot},
    {name:'lamp smoke',steps:[start,'go:market','buy:oil','go:heistDen',moves('case enter to1 smoke hide wire take dropproof flee')],check:c=>!c.f.jobs[0].proof&&c.f.heat===1},
    {name:'seven cups',steps:[three,'go:market','go:quay','heist:ask','go:market','go:heistDen','heist:mercy'],check:c=>c.done('heist:mercy')},
    {name:'eighth man',steps:[three,reset,paper,moves('trial rebate')],check:c=>c.done('heist:rebate')&&c.has('heistPardon')}
  ]
}
