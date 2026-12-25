import {personality,rank,label,equipped,note,setLog} from './log.mjs'
import {loss,resources} from './hull.mjs'
import {leader} from './leader.mjs'

// Three layers of water transmit different line loads. Each fish stroke
// is legible by its sign. Preserve the current stroke through every view.
// Turns are hours of hauling, not one movement of the hand.
const beats={
  cut:[2,-1,'Left shoulder','A steady hard growth of weight. On the left bow a little line of bubbles begins to run aft.',
    'The whole left side of your body goes rigid. Below, very slowly, a heavy fin unfolds along the side of the fish.'],
  drag:[3,0,'Straight down','The pin in the front of the boat sinks half an inch into its socket. A deep strengthening note comes out of the hole.',
    'There is an interval during which your body is hanging from the belt. Your knees move backwards and forwards to keep the blood in them.'],
  air:[-3,1,'White thread','A white line is coming up on the right, yards at a time. The wet strands slacken against your thumb.',
    'The hook keeps coming up and for several turns you can feel the weight of the bare hook itself.'],
  roll:[-1,-2,'The wide back','A wave moving fast under the port side. The line is rising a little as the boat comes over.',
    'It has turned completely on its side, slowly enough to take the boat with it. There are wavelets running across the floor.'],
  bell:[1,2,'Bell stroke','Just to starboard, two short blows like a tongue caught on a bell. Each one comes in a little harder than the last.',
    'You hang on through a long shuddering interval. A tightness behind the ears like a cold hand closing.'],
  walk:[0,-1,'Footsteps','A little pattering to port. Between the strokes not an ounce of difference in the pull.',
    'One after another the small ripples come out from under you. The bottom of the boat is beginning to wear a hole in your knee.'],
  turn:[-2,0,'Upside down','The twist goes out of the line all at once. You can see down between the strands.',
    'An air bubble as big as a fist passes between your knees and bursts with a smell of deep cold mud.'],
  heavy:[2,1,'Full mouth','Something swallows down below. The strain comes on in two distinct steps. Starboard now.',
    'It is moving on one fin only, taking half the water along with it. You feel each stroke in your nose before it gets to your hands.'],
  lunge:[4,-1,'Black water','A patch on the left turns so black that you see your own face a long way underneath it. The bow goes down as if it had been struck.',
    'For a while the only thing that tells you the boat is still up is the line of little white hairs on your forearm moving in air.'],
  climb:[-4,1,'Red water','A widening circle of reddish brown on the right. The line is coming up through it much faster than you can pull.',
    'Rope against the sole of your foot. Another loop against the back of the knee. You kick them clear and a third comes up between your thighs.'],
  yaw:[0,2,'The long sweep','Two lengths to the right without a rise or a fall in the note of the line.',
    'Both the oars jump in their sockets. Around the boat the whole disc of water is moving past to the left.'],
  root:[1,0,'Standing','Straight up and down. The line tightens just enough to draw the loose ends of the splice together.',
    'The hard place in the palm has taken on the exact print of the braid. You can follow one long hair under the outer layer of skin.'],
  drift:[-1,1,'Slow lift','A little lightness and a faint tendency to run away to the right. The blade of the steering oar comes clear.',
    'For a little while the whole thing is easy. Your hand goes to your mouth. Blood and oil on your lips.']
}
const layers=[
  ['Low water',4,6,['drag','air','cut','walk','heavy','turn','root','roll','drift']],
  ['The cold boundary',3,4,['bell','turn','lunge','air','walk','drag','roll','heavy','climb','root']],
  ['Under the light',5,6,['climb','heavy','roll','drag','turn','yaw','lunge','drift','cut','air']]
]
export const layer=r=>r.out>16?0:r.out>8?1:2
export const limit=c=>7+Number(equipped(c,'line'))
export const rudder=c=>2+Number(equipped(c,'skeg'))
export const side=n=>!n?'straight':Math.abs(n)+(n<0?' left':' right')
const pattern=r=>{
  const table=layers[layer(r)][3]
  return beats[table[(r.turn+r.seed+layer(r)*3)%table.length]]
}
const steer=n=>n<0?'left':n>0?'right':'straight'
const command=['Free the spool','Run it out','Ease the palm','Stand fast','Take a turn','Haul short','Wind hard']
const guide='The sign gives a change in strain and a push to one side. Set the helm to oppose the push. Adjust the drum to put the new strain inside the hauling band. A hard release gives back line. Learn the signs or fit oblique glass.'
export function start(c){
  const f=c.f,b=f.boat
  f.take=null;f.sets++
  f.fight={out:24+f.clefts,turn:0,seed:(personality(c).temper+f.cut+c.rand(3))%9,t:4,yaw:0,helm:0,
    float:equipped(c,'float'),belt:equipped(c,'strap'),gear:equipped(c,'drum')?2:0,gate:'',deep:false,breach:false}
  c.mark('hook','Put the point through the jaw beyond the last fishing ground')
  setLog(c,'Set the hook. Strain four.')
  c.log((f.sets===1?'An inch of hard movement in the joint at the bottom of the arm. From the other end of the line something answers so deliberately and with such force that you think, for several seconds, the arm has been torn off.':'It takes you with it, as far as the edge of the seat. The old mark in your shoulder fills with a hard round pain.')+'\n\nThe north spring drops astern. There is nothing to think about except what the next turn is going to cost you.\n\n'+guide)
}
function meaning(c,r){
  const f=c.f,[force,push,k]=pattern(r)
  if(f.read[k]||equipped(c,'eye'))return 'Change '+label(force)+' strain · push '+side(push)+'.'
  if(c.job==='oracle'||c.job==='glass'||rank(c,'lore','focus')>=6)return 'Change '+label(force)+' strain. Watch the bow for the push.'
  return 'Unknown sign. The boat will teach you the size of it.'
}
export function lineScene(c){
  const f=c.f,r=f.fight,[title,low,high]=layers[layer(r)]
  const state=title+' · '+r.out+' lengths down · haul '+(r.turn+1)+'/24 · strain '+r.t+' (safe 1–'+limit(c)+', haul at '+low+'–'+high+') · heading '+side(r.yaw)+' (within '+rudder(c)+').'
  if(r.gate)return state+'\n\n'+(r.gate==='sound'?'A hard dry hiss travels the entire length of the warp. It has rolled in it and is going down tail first. All five fingers of your left hand are pointing at the water.':'A thing the colour of the underside of a tongue is coming up directly under the boat. The end of it goes on underneath you. The water under the bow has gone quite flat.')+'\n\n'+resources(c)
  return state+'\n\n'+pattern(r)[2]+'. '+pattern(r)[3]+' '+meaning(c,r)+' Helm set '+steer(r.helm)+'.\n\n'+resources(c)+' Each haul spends 3h. A broken line ends this run. At zero grip you spend health instead.'
}
// A crooked pull takes less line. A completed stroke under full load
// drains one grip; hauling hard against slack is costly too.
export function result(c,r,n){
  const [force,push]=pattern(r),[,low,high]=layers[layer(r)]
  const yaw=r.yaw+r.helm+push,t=r.t+force+n
  const inside=t>=low&&t<=high
  const off=Math.abs(yaw)>rudder(c)
  const gear=r.gear>0&&inside&&n>=0
  const gain=(inside?2+Number(yaw===0):0)+Number(gear)-(n===-3?2:n===-2?1:0)-(off?1:0)
  const cost=Number(inside||n>0)+Number(n===3)
  const hull=(off?2:0)+Number(t===limit(c)&&!inside)
  return {yaw,t,inside,off,gear,gain,cost,hull,fail:t<1?'slack':t>limit(c)?'snap':Math.abs(yaw)>=rudder(c)+2?'turn':''}
}
function preview(c,r,n){
  const q=result(c,r,n),k=pattern(r)[2]
  if(!c.f.read[k]&&!equipped(c,'eye')){
    return 'Drum '+label(n)+' strain.'+(n===-3?' Give back two lengths.':n===-2?' Give back one.':n===3?' Extra grip cost.':'')
  }
  return 'After · '+q.t+' strain, '+side(q.yaw)+'. '+(q.fail?({slack:'Slack.',snap:'Break.',turn:'Capsize.'})[q.fail]:
    label(q.gain)+' gained · '+q.cost+' grip'+(q.hull?' · lose '+q.hull+' hull':'')+'.')
}
function gate(c,add,r){
  const f=c.f,b=f.boat
  const actions=r.gate==='sound'?[
    ['roll','Pass the warp under the bow','2 grip. Straighten without giving line.',2,0,0,'You lean your whole body over the bow, put your hand into the water up to the elbow and walk the loop round the stem. A piece of the nail on your first finger peels back.'],
    ['part','Cut away the chafing gear','2 hull. Open the run for the last twenty feet.',0,2,0,'The knife slips between the two pieces of hemp. The rail breaks up under the pull into little separate wet splinters.'],
    ['let','Let it untwist','Give back four lengths.',0,0,4,'You feed it the line it needs, an inch at a time. The whole thing tightens into a knot of such force that you feel it through your boots. One last turn and the knot falls open.']
  ]:[
    ['oar','Fend off with an oar','2 grip. Let it lift you.',2,0,0,'You drive the blade down hard against a surface like wet glass. It slides a foot before catching in the root of a fin. You stand on it then and the boat comes out backwards from under your legs.'],
    ['over','Take the blow amidships','3 hull. Lose a little blood.',0,3,0,'You lie down. The floor comes up and hits you in the side of the head. Through the cut over your eye you can feel the sudden cold of the air.'],
    ['stern','Run the line aft','Give back three lengths.',0,0,3,'Both hands in the water astern. Your fingers touch the side of a head. The little pits in the skin are as big as the tips of the fingers.']
  ]
  for(const [k,label,hint,g,h,d,text] of actions)add(k,label,{hours:1,hint,disabled:b.grip<g?'No grip.':''},()=>{
    r.gate='';b.grip-=g;b.hull-=h;r.out+=d;r.yaw=0;r.t=4;r.helm=0
    if(k==='over')c.hurt(3)
    c.log(text+' The warp stands straight on four strain.')
  })
}
function draw(c,r,n){
  const f=c.f,b=f.boat,q=result(c,r,n),[force,push,k,,line]=pattern(r)
  f.read[k]=label(force)+' strain, '+side(push)
  r.turn++;r.helm=0
  r.yaw=q.yaw;r.t=q.t
  if(q.fail){
    const why={
      snap:'A dry note behind your head. Two loose ends fly past your cheek. For a long time a regular little wave keeps coming back to the boat, showing exactly where it went.',
      slack:'The line lies on the water. You take in three feet and there is another yard of it lying in the same place. You pull and pull. Nothing on the other end.',
      turn:'You have let the head get right round the boat. A hitch round the stem. When it tightens you go out over the low side with the mast in your arms.'
    }[q.fail]
    loss(c,k+' meant '+f.read[k]+'. '+why,q.fail==='turn'?b.hull:1)
    return
  }
  if(q.gear)r.gear--
  r.out-=q.gain;b.hull-=q.hull
  if(q.cost>b.grip){
    const damage=3*(q.cost-b.grip)
    c.hurt(damage)
    c.log('There is nothing left in the hand to close on the rope. You hook the crook of the elbow round it. A slow wet feeling runs down to the waist.')
  }
  b.grip=Math.max(0,b.grip-q.cost)
  c.log(line+' '+k+' · '+f.read[k]+'. '+(q.gain>0?q.gain+' lengths in.':q.gain<0?-q.gain+' lengths lost.':'No gain.')+(q.hull?' Lose '+q.hull+' hull.':''))
  if(b.hull<=0||c.hp<=0)return
  f.closest=Math.min(f.closest,r.out)
  if(r.out<=0){leader(c);return}
  if(r.turn>=24){loss(c,'The twenty-fourth haul comes up with a soft reluctant weight. When it comes clear you find the hook has come through the side of the jaw. Still a little piece of it on the point.');return}
  if(!r.deep&&r.out<=16){
    r.deep=true;r.gate='sound'
    c.mark('layer','Hauled the great fish into the cold water')
    note(c,'layer','The wet going over the rail has lost all the warmth of the sun. Very far down something is sliding against something else with a dry rasp that comes up through the little bones of your wrist.')
  }else if(!r.breach&&r.out<=8){
    r.breach=true;r.gate='breach';f.glimpses++
    c.mark('eye','Saw the back under the boards')
    note(c,'back','You have been looking straight at it for the best part of an hour without seeing it. A dark wall goes down from just under the surface. There is a hole in the wall as big as a bucket. When the hole shuts you see it all at once, from the jointed gill cover all the way back to the stiff little fin that comes up through the surface of the water with a sound like gas escaping from a cut.')
  }
}
export function play(c,add){
  const f=c.f,r=f.fight,b=f.boat
  if(r.gate)gate(c,add,r)
  else{
    for(let n=-3;n<=3;n++)add('haul'+(n+3),command[n+3]+' · '+label(n),{hours:3,hint:preview(c,r,n),group:'One haul'},()=>draw(c,r,n))
    for(let n=-1;n<=1;n++)if(r.helm!==n)add('helm'+(n+1),'Steer '+steer(n),{hours:0,hint:'Add '+side(n)+' to sideward push on this haul.',group:'Set the helm'},()=>{
      r.helm=n;c.log(n===0?'You let the tiller come back between your knees.':'You put your knee against the tiller to steer '+steer(n)+'.')
    })
    if(r.belt)add('belt','Hang on the belt',{group:'Spare gear',hours:1,hint:'Recover 5 grip once. Sign stays the same.'},()=>{
      r.belt=false;b.grip+=5;c.log('You put the hook of the belt under the rope. For an hour the blue groove between hip and hip takes the whole load. Your fingers open one at a time.')
    })
    if(r.float)add('float','Snap on the float',{group:'Spare gear',hours:1,hint:'Reduce current strain by 2 to a minimum of 1. Gain up to two lengths. One use.'},()=>{
      r.float=false;r.out=Math.max(1,r.out-2);r.t=Math.max(r.t-2,1);c.log('A thin column of bubbles stands up in the water. Enough of your own breath to lift two lengths clear of the deep.')
    })
    add('remember','Remember the hauling bands',{hours:0,group:'Instructions',hint:'Deep 4–6, middle 3–4, near 5–6.'},()=>{
      c.log(guide+'\n\nAdd the fish’s pull and your drum adjustment to the current strain. Add the sideways push and helm to heading. Left cancels right. Gain two in the band, three if straight. Hardest release gives back two, next release one. Outside the heading limit lose two hull. Two points beyond it capsizes the boat. The line parts beyond the safe band or slips out below one. Bring it to zero lengths within 24 hauls.')
    })
  }
  add('cut','Cut free',{hours:0,group:'Break off',hint:'Lose it for the week. It will fight deeper next time.'},()=>loss(c,'The sharp edge of the knife shivers when you lay it on the first strand. The rest go together. For a while the hand with the knife in it is still trying to keep the weight off the rail.'))
}


