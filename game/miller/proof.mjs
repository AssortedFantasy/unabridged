// Each client specifies the movements they can actually use and the
// sequence they want back. The relevant mask is the change between rows.
// A straight routing can serve the first ordinary clients.
import {jobs,places,titles} from './notes.mjs'
import {controls,pose,profile,seq,muscle,access,stock,signed} from './rig.mjs'

// [place, title, lever indices, stroke budget, targets, request, delivery]
const orders={
  bowl:['inn','A bowl at table','0123',5,[1,3,2,0],
    'Brewer Isel has to wedge the handle under her arm to serve. She wants a table hand. Grip the bowl, pass it across, let go before withdrawing. “If you bring the bowl back with you I lose a customer.”',
    'She puts the first bowl down in front of you without spilling a drop. On the next round she takes the bowl out of the clamp herself and uses it to steady the tray. “Keep the tray version. I’ll buy that one.”'],
  bucket:['green','Catch at the lip','0123',5,[4,5,1,0],
    'The boy at the well is short by the height of a boot. He wants a lifting heel that stays up only until the hook bites. Let him stand flat to turn the handle.',
    'He starts winding before you tell him the foot is down. You ask him what he felt. “The ground,” he says, impatient, and tips the water over a friend.'],
  coin:['market','Read a coin by touch','123',4,[9,8,9,0],
    'A weighing clerk needs both hands free for the balance pans. Close a brass test finger and drop the lens together. Open and shut the finger once without losing the view. Release both.',
    'With one eye still on the scarred coin she picks up the one beside it. “From the same stamp,” she says. There is a crack in the die you can just make out under the nose.'],
  skiff:['quay','The ferry pilot’s boot','013',5,[6,7,1,0],
    'The pilot used to steer with the side of a knee. Now that knee has to stay braced in a hard turn. Couple the reaching bar to the heel. She wants to find the bank with her eyes on the passengers.',
    'The boat swings. She carries on speaking, hardly raising her voice to make herself heard over the scrape of the bow. You were expecting her to try a second turn. She has already done three.'],
  bird:['woods','The suspended lens','012',4,[8,11,8,0],
    'The nest recorder has to keep a pencil between his teeth. Give him a sight that stays on the tree while a grip reaches out and comes back empty. Four strokes before the bird comes off the eggs.',
    '“Take it off.” You start to apologise. “No. Take it off me and look for yourself.” Where he has been drawing a bird there is a bank of little cotton mouths opening one after another.'],
  hammer:['mine','A ringing signal','12',5,[3,7,4,0],
    'A sinker stands in a cage with a lamp in one hand and his jaw set against the cold. Give him a signal arm he can work with a shoulder and a knee. The heel drops after the hammer returns.',
    'The bell rings at the top of the shaft where nothing below can be seen. The sinker tells you to listen again. In the interval between two clear notes you hear the whole cage settle.'],
  ledge:['pass','Swing the load','03',4,[5,15,10,0],
    'The drover can spare a finger and a bite on a strap. Everything else has to hold the animal. Take the strain on grip and heel, look out along the extended arm, transfer, release.',
    'The load swings past the parapet without brushing the stones. The animal walks on. An hour later you are still waiting to see if the same thing happens on the descent. It does.'],
  hook:['coast','A line thrown twice','23',6,[3,1,2,0],
    'A line thrower has lost the use of both arms. He wants reach and grip, then grip alone, then an empty arm held straight out. “They’ve offered me hooks. I have hooks. I want to throw.”',
    'The line unrolls in the wind. He wants the loop on the other side of the sheave. You move it. This time it goes a little past the post. He keeps at it until he hits the same place five times.'],
  stilt:['fen','One dry foot','123',6,[12,14,15,3,1,0],
    'A peat cutter balances on a narrow tread. The hand holding the cutter never comes off it. Bring the sight down when the high foot goes up. Reach out and close. Take the sight away with the foot before drawing back.',
    'She tries it under a load of wet turf. Then she unbuckles the sight and sets it on the bank. “That part’s for you.” You watch her cross the bed by feel.'],
  gate:['ruin','The silent wicket','01',4,[11,15,4,0],
    'The porter wants a gate arm that can hold a key, find a hole and turn it on one stroke. He is unable to use his legs and refuses anything he has to put in his mouth.',
    'The first time he opens the gate he locks it again before you can get through. “Used to have to take them at their word,” he says, testing the bolt.'],
  fugue:['free','The crossing hands','012',7,[9,11,6,15,13,0],
    'The theatre organist plays the top two rows of keys with her feet. You get three inputs from her console. She gives you the sequence for the last bar and wants neither foot in the air at the end of it.',
    'You hear the passage from the pit. A rising line in the basses and under it a continuous note held by a little iron finger. At the top of the run the note comes off as cleanly as a thread under a knife.'],
  depth:['under','An arm in the dark','13',4,[12,15,3,0],
    'The lamplighter wants a weight on the foot so he can feel precisely when the screen is covering the glass. His working hand is under water. He gives you a shoulder and a bite bar.',
    'Above you a man calls the number of lights showing on the boat in front. Your client answers correctly every time. You find out later he lost the sight in his left eye at twelve.'],
  bow:['jade','A second pair of arms','023',5,[7,15,8,0],
    'A woman who works the long oars wants to throw a line at the same time as a turning stroke. She needs her shoulder for balance. Look where the line went, then lower the sight.',
    'The line makes its own crossing. The boat never comes off course. You measure the knots in the second set of hands before she pulls away and find you could lose an inch without sacrificing a thing.'],
  cut:['high','Cut the next tread','01',5,[12,13,1,0],
    'The cutter needs to keep her weight on the good foot through a full stroke. On the other side a heel and a sight have to come down together. The axe must stay held after they lift.',
    'On the last stroke she cuts the mark you made in the ice exactly in half. For a whole minute, without speaking, the two of you try to decide which half is bigger.'],
  old:['inn','Mott’s first condition','12',4,[3,1,2,0],
    'Mott puts the bow drill on your side of the bench. “My fingers are on the bow. I will not work with anything between my teeth. Let me take the stock, bring it back to the stop, release it and push the waste clear.”',
    'He will do the first piece for you. He puts a piece of walnut against the vice, grips it and draws it under the drill. The bit goes in in the wrong place. He tries another. Same place.\n\n“Good. It’s the stop.” He files it down and the next twenty holes are perfect. The vice you screwed here years ago is still taking half the work.'],
  iron:['market','The quarter turn','123',8,[1,11,10,6,7,13,12,0],
    'A box of steel fingers is waiting on the cutler’s stall. Mott has cancelled three orders for these already. He wants a working model at half scale. The living hand must stay out of it.',
    'You watch your master fit two of the steel fingers over the knuckles of his motionless hand. He makes them lift the cloth off the others. “The trouble,” he says, “is I don’t feel the cloth. I feel the shoulder.”'],
  load:['quay','Feel the parting rope','12',6,[5,15,10,15,5,0],
    'The pilot lends you the ferry rope under load. Mott says he can distinguish an inch of stretch with his shoulder. He wants you to blindfold him. You could slip a false reading into the trial or let him work the other end of the rope.',
    'He calls it twice. The third time you slacken the line and tell him you’ve done nothing. He takes the cloth off his eyes. “You keep wanting to find out whether I’m grateful enough to lie to you.” He packs up his tools and goes.'],
  answer:['inn','The last pin','12',6,[3,15,12,15,3,0],
    'He has sent you his own set of movements. “I am going to do it as slowly as I want. Only let me feel the pin through the jaws before I turn it. I can get the rest right.”',
    'The first time, the pin drops. It rolls to the far end of the bench. The vice goes after it. There is a pause at the edge. You see the old man shut his eyes. The jaws come up with the pin between them.\n\n“What’s the diameter?” he asks you. You fetch the calipers. He is out by a hair. He asks you to leave them where they are.'],
  tenon:['woods','Joiner · a joint behind the work','023',4,[6,7,1,0],
    'Rill is raising a pair of rafters where nobody can stand on the other side. Make a shoe that reaches round the timber while his shoulder bears it. Close the jaws only after contact.',
    'You hear the tenon seat on the other side. Rill is still holding the timber. He wants the jaws to stay shut until he can get right up to the joint and feel where the two surfaces meet.'],
  press:['vine','Joiner · a tightening key','02',5,[3,11,8,0],
    'Rill brings you a grape press whose sole moves every time it takes the load. Work a spreading key with the hand and knee. Let the little inspection glass stay down past the release.',
    'There is a high sound as the bed takes up the lost motion. The joint now grips hardest at full pressure. Rill wants to go to Rimhaven where the boats are being lifted.'],
  cradle:['rim','Joiner · strike the cradle','13',6,[5,15,10,15,5,0],
    'The ship is ready to go. The builder lost a man last year knocking out a dog from under the keel. Use two long rods, one shoulder and a bite. Keep every finger on this side of the blocks.',
    'The ship begins to run. You and Rill stay where you are, behind the timbers, hands in plain sight. He walks the length of the empty way checking for splinters. “I always expected it to feel worse,” he says. “To finish a thing.”'],
  brasspin:['market','Rag picker · the first owner','012',5,[9,11,2,0],
    'Somebody has sold an entire brace for the price of its buckles. The wearer filed off every mark except two. You can recover a third from inside the jaw if it opens with the sight in place.',
    'A pair of letters and a drawing of a boat. You know the yard at Shingle Bay where the boys put that mark on their knife handles.'],
  oldship:['coast','Rag picker · an old grip','03',5,[3,11,8,0],
    'The first owner has gone back to sea. His daughter has the other half of the brace in a drawer. She remembers him setting the sight with his jaw and holding the rest on a single ring.',
    'The two pieces close on each other. The girl has been looking for the maker. “He made eight of them. He threw the first seven over the wall behind the foundry.”'],
  heap:['brass','Rag picker · the rejected seven','12',6,[6,15,9,15,6,0],
    'You have assembled one good brace from parts of seven. The wearer’s shoulder should recognise pressure on the heel. Reversing the sequence must bring it back to the start without a touch of the hand.',
    'All seven attempts carry different pieces of the answer. You put them in order of wear. The first was used for years before the eighth was thought of. On your working model the last loose joint snaps home.'],
  slot:['green','Maker of small hours · half a stroke','123',4,[8,12,4,0],
    'The clock over the smithy is free of its frame. The smith wants a catch he can set from the floor with both hands full. Give him one tick to see the tooth before he drops a heel onto it.',
    'There is a small empty time when the tooth is suspended between two catches. You have never had so good a look at it before. The smith knows a courier in Lorn who can use it.'],
  race:['free','Maker of small hours · the lost stair','01',6,[6,15,9,15,6,0],
    'The courier insists there is a missing stair in the last flight. Count one step on a rising arm and another on a falling arm with no movement of his legs needed to drive the counter.',
    'One full movement, two half movements and a clean pause. The courier puts his foot where the step is missing. The pause takes his weight. He wants to sell you a railway ticket.'],
  pendulum:['clock','Maker of small hours · dead centre','13',6,[7,15,8,15,7,0],
    'There is a point in the turn of a clock wheel at which nothing is holding the load. Try to stand there. Work with the two smallest movements your body allows you. You have six beats.',
    'You let the whole weight of your body go into the instant of release. There is a brief breathless rest. When your foot touches the platform the guard is in the middle of saying the word he started yesterday.'],
}
// In the paired ferry proof Mott moves first on every stroke. The player
// sees the new starting position before choosing their own lever.
const calls=[1,8,2,4,1,8,2,4]
const paired=['quay','Two ends of a rope','12',8,[4,6,1,0,11,9,14,0],
  'Mott takes the far end. He will reverse grip, sight, reach, heel, twice round in that order. He moves first each time. You have one pull to finish each position. “Call out if you feel it slip. I’ll do the same.”',
  'You feel a judder in the rope. “Stop,” you say, and from the far end of the boat you hear your own voice coming back. Only it’s his.\n\nYou take the thing apart on the deck. A hair drawn under the wheel. Both of you felt it. On the walk home he keeps trying to thread it through the eye of a needle. “That’s how little we can afford to miss,” he says. “Come by the inn. One more job.”']
// Trials with tighter constraints can have a longer queue than the common stock.

export const arcs={mill:['old','iron','load','answer'],join:['tenon','press','cradle'],waste:['brasspin','oldship','heap'],clock:['slot','race','pendulum']}
const clan=id=>Object.keys(arcs).find(k=>arcs[k].includes(id))
const next=(f,k)=>arcs[k]?.find(id=>!signed(f,id))
export const placeLabel=(c,id)=>c.place(orders[id][0]).name
export const todo=(c,k)=>{
  const f=c.f,id=next(f,k)
  if(!id)return ''
  if(k==='mill'){
    if(!f.terms)return 'Meet Mott at the Fox and Firkin.'
    if(id==='answer'&&!f.returned)return 'Find Mott at the Fox and Firkin and give him a reason to continue.'
  }
  return job(c,id)[1]+' in '+placeLabel(c,id)+'.'
}
const available=(c,id)=>{
  const k=clan(id),f=c.f
  return !k||access(c,k)&&next(f,k)===id&&(k!=='mill'||f.terms&&(id!=='answer'||f.returned))
}
function redraft(c){
  const s=places[c.at],f=c.f
  const a=s.pose,b=1<<((s.beat+1)%4)
  const other=a===b?b===1?2:1:b
  return [c.at,'Test the local movement','0123',Math.max(4,pop(a)*2+2),[a,a^other,other,0],
    'Lay your drawing out under a sheet of glass. Make the frame reproduce the action you watched here, introduce a second movement at its furthest extent, return the first and then the second.',
    'The final edge of the tracing meets the first exactly. You have a portable working copy of the movement.']
}
const pop=n=>[1,2,4,8].filter(k=>k&n).length
const job=(c,id)=>id==='load'&&c.f.paired?paired:orders[id]||redraft(c)
const allowed=o=>o[2].split('').map(k=>controls[Number(k)]).join(', ')
const label=(c,id)=>job(c,id)[1]
const client=(c,id)=>Object.values(c.f.studies).some(xs=>xs.includes(c.at))&&id==='copy'+c.at
const partner=o=>o===paired?' Mott reverses grip, sight, reach, heel before your pulls, twice in order.':''
export const taskHint=(c,id)=>{const o=job(c,id);return o[3]+' pulls · '+allowed(o)+' only. '+seq(o[4])+'.'+partner(o)}
export function offer(c,add){
  const f=c.f
  for(const id of Object.keys(orders).concat('copy'+c.at)){
    if(!client(c,id)&&orders[id]?.[0]!==c.at||signed(f,id)||!available(c,id))continue
    add('ask'+id,label(c,id),{group:'Work here',hint:taskHint(c,id),hours:0},()=>{
      f.problem=id;f.page='proof'
      c.log(job(c,id)[5]+'\n\n'+taskHint(c,id)+' Start neutral. Every pull reverses the connected effects. You can change the wiring before you start.')
    })
  }
}
function certify(c,id,t){
  const f=c.f,o=job(c,id),k=clan(id)
  f.proved.push(id);f.lastRoutes=f.routes.slice();f.page='local';f.problem='';f.test=null
  const copy=!orders[id]
  if(o===paired){
    f.returned='together'
    c.mark('together','Felt the same fault at opposite ends of the ferry')
  }
  const pay=copy?3:k==='mill'?(f.terms==='piece'?8:3):k?10:7
  c.give('coin',pay);c.xp('craft',copy?1:2)
  c.log(o[6]+'\n\n'+pay+' coin. '+t.path.length+' pulls. '+profile(f.routes)+'.')
  if(t.path.length===o[4].length&&!t.help){
    f.exact++
    if(f.exact===3){c.mark('fine','No wasted movement in three proofs');c.give('millerwire',2);c.log('Three perfect traces. The instrument maker gives you the fine wire he uses on his own gauges.')}
  }
  if(f.proved.length===2){c.mark('fit','Two working patterns');c.log('You can now build a body for yourself with wood and iron. Open the Body page at any bench.')}
  if(f.proved.length===7)c.mark('seven','Seven proven movements')
  if(k&&id===arcs[k].at(-1)){
    c.mark(k,({mill:'The last pin',join:'Struck the cradle from the dry side',waste:'Took a machine apart seven times',clock:'Stood between two teeth'})[k])
    c.give('coin',12)
    if(k==='mill')c.give('millerPlug')
    c.log(({mill:'Mott leaves you the first stop he made with the device. It will switch any fitted socket on your body independently. The two of you still have a price to agree.',join:'Your joint now braces a proof for free once per run.',waste:'You can make a bypass from bare ends without spending a scrap.',clock:'Your practice drum now finds an extra beat on every run.'})[k]+' Twelve coin on completion.')
  }else if(k)c.log(todo(c,k))
}
export function proofText(c){
  const f=c.f,id=f.problem,o=job(c,id),t=f.test
  const advice=o===paired?(t?'Mott has reversed '+pose(calls[t.step])+'. Finish this position in one pull.':partner(o).trim()):t?'Each lever reverses its effects. Other poses are allowed between targets.':'Change the wiring for this job. Think about what must change between one position and the next.'
  return o[1]+' · '+allowed(o)+' only.\n'+(t?'Now '+pose(t.pose)+' · '+t.left+' pulls left. Next: '+seq(o[4].slice(t.step))+'\n':o[3]+' pulls from neutral. '+seq(o[4])+'\n')+profile(f.routes)+'\n'+advice
}
export function proof(c,add){
  const f=c.f,t=f.test,id=f.problem,o=job(c,id),group='Proof'
  if(!t){
    if(id==='load')add('partner',f.paired?'Go back to the blind test':'Give Mott the other end',{group,hours:0,hint:f.paired?'Test him with a false reading.':'Share the strain honestly. Eight paired strokes. Mott moves before each of yours.'},()=>{
      f.paired=!f.paired
      c.log(job(c,id)[5])
    })
    add('begin',id==='load'?(f.paired?'Work the rope together':'Slip in a false reading'):'Test the mechanism',{group,hint:'The routing locks during the test. Start over freely. A failed run costs only time.'},()=>{
      f.test={left:o[3],step:0,path:[],pose:o===paired?calls[0]:0,hold:0,help:false}
      c.log(o[5]+' First target: '+pose(o[4][0])+'.')
    })
    add('changes','Change the wiring',{group,hours:0},()=>{f.page='rig';f.index=-1;c.log(taskHint(c,id))})
    add('explain','Hear the brief again',{group,hours:0},()=>c.log(o[5]+' '+taskHint(c,id)))
    return
  }
  function pull(key,to){
    t.path.push(key);t.left--;t.pose=to;t.hold=0
    const success=to===o[4][t.step]
    if(success)t.step++
    if(t.step===o[4].length)return certify(c,id,t)
    if(o===paired&&!success){
      f.test=null
      c.log('“Hold it.” Mott lowers the rope into the water. On stroke '+(t.step+1)+' the pair of you reached '+pose(to)+' instead of '+pose(o[4][t.step])+'. After his '+pose(calls[t.step])+' you needed to reverse '+pose((o[4][t.step-1]||0)^calls[t.step]^o[4][t.step])+'.')
    }else if(t.left<o[4].length-t.step){
      f.test=null
      c.log('You stop before the last pull. There aren’t enough strokes left. You reached '+t.step+' of '+o[4].length+' positions. To get from '+pose(to)+' to '+pose(o[4][t.step])+' change '+pose(to^o[4][t.step])+'.')
    }else if(o===paired){
      t.pose^=calls[t.step]
      c.log('On the mark. Mott reverses '+pose(calls[t.step])+'. From '+pose(t.pose)+' reach '+pose(o[4][t.step])+'.')
    }else c.log((success?'On the mark. ':'Between marks. ')+pose(to)+'. Next: '+pose(o[4][t.step])+'.')
  }
  for(const i of o[2].split('')){
    const m=f.routes[i]&~t.hold
    add('pull'+i,controls[i]+' → '+pose(t.pose^m),{group,hours:0,disabled:!m?'No effect':pop(m)>muscle(c)?'Too much load. Rewire or gain capacity.':'',hint:'Reverse '+pose(m)+'.'},()=>pull(i,t.pose^m))
  }
  if(!t.help){
    const group='Trade technique'
    if(c.job==='join'&&(f.stops||signed(f,'cradle')))jointsHold(add,c,t,group)
    if(c.job==='waste'&&(f.offcuts||signed(f,'heap')))for(const [n,k] of ['grip','reach','heel','sight'].entries()){
      add('bypass'+n,'Bypass · '+k,{group,hours:0,hint:'Use one stroke to reverse this effect directly. Once per proof.'},()=>{
        if(!signed(f,'heap'))f.offcuts--
        t.help=true;pull('waste',t.pose^(1<<n))
      })
    }
    if(o!==paired&&c.job==='clock'&&(f.reserve||signed(f,'pendulum')))add('delay','Suspend the governor',{group,hours:0,hint:'Take one extra stroke. Once per proof.'},()=>{
      if(!signed(f,'pendulum'))f.reserve--
      t.help=true;t.left++;c.log('You catch a beat between two knocks. One more pull.')
    })
    if(c.past==='mill'&&f.studies.mill.includes(c.at))add('vice','Drop in the local pattern',{group,hours:0,hint:'One pull to reverse '+pose(places[c.at].pose)+'. Shares the trade technique.'},()=>{
      t.help=true;pull('vice',t.pose^places[c.at].pose)
    })
  }
  add('halt','Stop and reset the test',{hours:0,group},()=>{f.test=null;c.log('You ease the load off and put the machine back in neutral.')})
}
function jointsHold(add,c,t,group){
  for(const [i,k] of ['grip','reach','heel','sight'].entries())add('hold'+i,'Block '+k,{group,hours:0,hint:'Hold one effect still through the next pull. Once per proof.'},()=>{
    if(!signed(c.f,'cradle'))c.f.stops--
    t.help=true;t.hold=1<<i;c.log('The '+k+' stop drops into position for the next pull.')
  })
}
