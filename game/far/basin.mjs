import {job} from './eye.mjs'
import {lip,pit,years,cost,ready,spend,pulse,wave,step,boost,camp,held} from './depth.mjs'

const places={
  frLip:['The Windward Lip','You stand in the lee of a blade of blue stone. Looking out from under it is like looking out of a mouth. For several miles the plain below goes falling away in little shining steps. Something enormous is taking water in and letting it out again.'],
  frStems:['Forest of wires','On a plain of black sand a million incredibly thin stalks rise perfectly straight to a common height, somewhere above the clouds. You cannot find a single branch. Each has a tight silk sheath, all the way up.'],
  frMirror:['Thin sea','From the edge of the water to the far blue cliff there is a single unbroken reflection. Look down and you are standing on the forehead of the sun. You can see the pores opening and closing.'],
  frHook:['Old talon','For an hour the track follows the inside curve of a hook. A fine black grain like pepper lies all along it. Then you see the point of the hook sticking out forty miles away on the other side of the sky.'],
  frRattle:['Rattling orchard','A thousand naked stone pods on a low grey slope. Each holds a single shadow in suspense a finger above the ground. The biggest is taller than the keep at Saint Orra’s.'],
  frLung:['Deep drain','There is another horizon running vertically here. At its foot the last of the water disappears into the dark with a long soft sound more felt in the stomach than heard.'],
  frTangle:['The tangle','Where the wires go into the ground there is a barred cage of roots open underneath. In it something the colour of the moon is trying to turn round.'],
  frMouth:['The updraught','The sky is streaked with millions of little black feathers climbing into it at terrible speed. A bluish cliff comes up to meet the rising air. Somewhere between the two a dark shape is waving its arms in the space where a man might land.']
}
export const basin=Object.fromEntries(Object.entries(places).map(([k,[name,desc]])=>[k,{name,desc,links:[]}]))
// Endpoints, breath, maximum water, exposed alarm, optional hazard.
const routes=[
  [lip,'frStems',1,3,0],[lip,'frMirror',2,2,0],[lip,'frHook',1,1,1],
  ['frStems','frTangle',1,3,0],['frTangle','frLung',2,0,1],
  ['frStems','frMirror',1,2,0],['frStems','frRattle',2,3,1],
  ['frMirror','frLung',1,1,0],['frMirror','frHook',1,3,1],
  ['frRattle','frHook',1,3,0],['frRattle','frMouth',1,3,1],
  ['frLung','frMouth',1,1,0],['frHook','frMouth',2,2,1]
]
const names={silk:'silk',sun:'sun film',bone:'spring bone'}
const stalks=['The silk sheath is taut enough to take a footprint. At high water the whole forest slackens.','You have an armful of fine white silk and a cut across one thumb.']
const fixed=(c,x)=>years(c).rig.includes(x)
const film=r=>'The sun has two shoulders. Left '+r.rayA+'/4 · right '+r.rayB+'/4. Bring both to zero. Each moves from 3 back to 0.'
const bead=r=>r.hawk?'The thing at your back · '+r.hawk.last+'. Bank '+r.hawk.pace+'/3 openings before it bites.':'A needle-tip of white bone in the talon is quivering. Its owner has a second mouth.'
export function basinScene(c){
  const r=years(c)
  let s='Tide · '+pulse(r)+' · water '+wave(r)+'/3. Flight rig · '+(r.rig.map(k=>names[k]).join(', ')||'nothing yet')+'.'
  if(c.at===lip)s+='\nReach the updraught with any two. Look in the forest of wires, the thin sea or the old talon. Moving and working turn the tide. At 6 alarm the country throws you back.'
  if(c.at==='frStems')s+='\n'+stalks[+fixed(c,'silk')]
  if(c.at==='frMirror'&&!fixed(c,'sun'))s+='\n'+(r.rayA==null?'The reflection has two bright shoulders that move when you move.':film(r))
  if(c.at==='frHook'&&!fixed(c,'bone'))s+='\n'+bead(r)
  if(c.at==='frRattle'&&!r.pod&&!c.done('far:brood'))s+='\nOne of the shadows lifts a wing each time you speak. On the slope above it two long grooves run side by side up to the edge of the cliff.'
  if(c.at==='frLung')s+='\nWhen the tide begins to turn the bottom of this place briefly comes into reach.'
  if(c.at==='frTangle')s+='\n'+(r.friend?'A great curved back smooth as moonlight shines through the water below.':'The creature’s wing is caught under a root. At dead low the weight will be on its whole body.')
  if(c.at==='frMouth')s+='\nThe updraught bears weight only from the first rise to high water. Noise attracts the great dark feathers.'
  return s
}
function award(c,k,text){
  const r=years(c)
  if(!r.rig.includes(k))r.rig.push(k)
  c.log(text+' The rig gains '+names[k]+'.')
  if(r.rig.length===3&&!c.done('far:allrig')){
    c.mark('allrig','Caught all three materials of the inland sea')
    c.xp('craft',3);c.give('frWing')
    c.log('The three pieces put up a terrific struggle. Out of them comes a thin bright wing the length of your arms. It will take your weight if you fall.')
  }
}
function travel(c,a) {
  const r=years(c),j=job(c)
  for(const [x,y,b,m,h] of routes)if(x===c.at||y===c.at){
    const k=c.at===x?y:x
    const bird=j==='oracle'&&fixed(c,'bone')
    const over=wave(r)-m
    const float=over>0&&(r.friend||c.trait('sail')>=3||held(c,'fenBoat'))
    const penalty=over>0&&!float
    const n=j==='chart'&&b===2?1:b
    const alarm=h&&!bird&&c.trait('stealth')<2?1:0
    a('cross'+k,c.place(k).name,cost(c,n,alarm)+(m<3?' Ford at water '+m+' or below.':'')+(float?' Carried over.':''),()=>{
      spend(c,n,alarm);c.move(k)
      c.log(float?(r.friend?'The moon-white back comes up under you. As you step off on the far side you feel it gently trying to keep up.':'You go over in a long curve caught on the surface tension of the sea.'):'The crossing takes '+(n===1?'a little':'a great deal')+' more out of you than the distance suggests. '+c.place(k).name+'.')
      if(k===lip){r.air=Math.max(r.air,6);r.noise=0}
    },n,'Crossings',penalty?'Too deep. Let the tide turn.':ready(c,n))
  }
}
function reeds(c,a) {
  if(fixed(c,'silk'))return
  const r=years(c),j=job(c)
  const slack=r.pulse===3||j==='folio'||c.trait('focus')>=3
  a('silk','Peel away a sleeve',slack?'The line comes free without a sound.':'The quick way tears the stem. +2 alarm, 4 damage. High water or focus 3 quiets it.',()=>{
    spend(c,0,slack?0:2,slack?0:4)
    award(c,'silk',j==='folio'?'You take on the lazy motion of the loosening wires. The sheath of the nearest one slides neatly off into your arms.':'You pull a continuous thread for the length of a field. In your hands it weighs almost nothing.')
  },1,'The sheaths')
  if(!slack)a('splice','Girdle with your own rope','Free the silk without injury or alarm.',()=>{
    spend(c,0);award(c,'silk','A turn round the base and a long tight knot. The stalk comes harmlessly out of its own skin.')
  },1,'The sheaths','',{rope:1})
}
function sun(c,a) {
  if(fixed(c,'sun'))return
  const r=years(c),j=job(c)
  if(j==='glass')a('polar','Turn both shoulders towards you','A double focus makes a cut along the horizon.',()=>{
    spend(c,0)
    award(c,'sun','You stand your fingernail on its end, edge-on to the world. A skin an atom thick comes off the water.')
  })
  if(r.rayA==null)a('wade','Step onto the face of the sun','Work the two shoulders to bring the light to a point.',()=>{
    r.rayA=1;r.rayB=3
    c.log('The surface holds your weight. The shoulders shift. '+film(r))
  })
  else{
    function turn(x,y) {
      r.rayA=(r.rayA+x)%4;r.rayB=(r.rayB+y)%4
      step(c)
      if(!r.rayA&&!r.rayB)award(c,'sun','Where the two fingers of light touch there is a burning smell. You take a great round piece of light off the surface.')
      else c.log(film(r))
    }
    a('turn','Face the rising light','Left +1, right +2.',()=>turn(1,2),1)
    a('bow','Bow to the west','Left +2, right +1.',()=>turn(2,1),1)
    a('dip','Lower both shoulders','Both +2.',()=>turn(2,2),1)
  }
}
const hazard={
  'wing spread':['huddle','Get below the wing','There is a place in the shadow where the wind cannot get at you.'],
  'beak lowered':['jump','Jump the sweep','The edge of the beak cuts a white stroke under your feet.'],
  'foot raised':['roll','Roll between the toes','You come out in the little arch between the toes. A white road of scar tissue.']
}
const nextPose=(c,t)=>c.pick(Object.keys(hazard).filter(k=>k!==t))
function talon(c,a) {
  const r=years(c),h=r.hawk
  if(fixed(c,'bone'))return
  if(!h) {
    a('face','Draw out the hunter','Read each pose. Three clean openings win the bone. Mistakes cost 6 health and raise alarm by 2.',()=>{
      r.hawk={last:nextPose(c),pace:0}
      c.log('It rises high enough to put out the light. A bird with a square black head and a long jaw that shuts from side to side. You have time for one movement.')
    },1)
    if(job(c)==='oracle'||c.trait('spirit')>=4)a('moult','Call a fresh moult','Let an old bone remember the rest of its life.',()=>{
      spend(c,0);award(c,'bone','Two pieces of the same bird come apart. The younger spreads its wings and flies through the older one. What is left lies warm at your feet.')
    },1)
    return
  }
  for(const [pose,[id,label,text]] of Object.entries(hazard)){
    a(id,label,job(c)==='folio'?'A reply to '+pose+'.':'Choose for '+h.last+'. Wrong move · 6 damage and 2 alarm.',()=>{
      const hit=h.last!==pose
      spend(c,0,hit?2:0,hit?6:0)
      if(hit)c.log('A line of little serrations opens across your back. You close your eyes against the sudden stinging air.')
      else {h.pace++;c.log(text)}
      if(h.pace===3){
        delete r.hawk;award(c,'bone','It stands alert over the place where you should have been. You are balanced on the hinge of its foot, taking the old bright point out of the new.')
      }else h.last=nextPose(c,h.last)
    },1,'The second mouth')
  }
  a('hide','Get behind the hook','Break off the fight. Keep injuries and alarm.',()=>{
    delete r.hawk;c.log('You press yourself into the corner of the world where the great claw touches it.')
  })
}
function extras(c,a){
  const r=years(c),f=c.f,j=job(c)
  if(c.at==='frTangle'&&!r.friend){
    const safe=r.pulse===3||c.trait('might')>=3||c.rank('heart')>=5
    a('lift','Lift the root off the wing',cost(c,1,safe?0:1,safe?0:7)+(safe?' The creature lies still.':' High water, might 3 or heart 5 prevents injury.'),()=>{
      spend(c,1,safe?0:1,safe?0:7);r.friend=true
      c.log('It comes out backwards. One curious, bright, milky eye extends above the roots as it turns right way up. A moment later it has wrapped itself loosely round the whole forest. You can cross deep water on its back.')
      if(!f.white){f.white=true;c.mark('white','Released the moon swimmer');c.give('frMoon');c.xp('heart',3)}
    },1,'In the roots',ready(c,1))
  }
  if(c.at==='frRattle'&&!r.pod) {
    const soft=j==='oracle'||c.trait('stealth')>=2
    a('split','Enter a stone pod','Restore all breath. '+(soft?'You know how to slip inside.':'+2 alarm.'),()=>{
      r.pod=true;spend(c,0,soft?0:2);boost(c,99)
      c.log('You lie in the shadow under the stone. It comes up round you like a soft dark lung. When it breathes out you are lying on your back a long way away and full of cold new air.')
    },1)
    if(!c.done('far:brood'))a('carry','Tie the smallest pod to your back','Forfeit the refill. Lose 2 breath capacity unless you have haul 3. Answer the cave at 9 centre and take the pod to 11 left in this expedition.',()=>{
      r.pod=true;r.egg='asleep';spend(c,0);boost(c,0)
      c.log('It settles into the hollow of your back. You cannot feel the weight of the stone when you breathe out. On the inward breath you have to lift the whole thing. Somewhere high on the cliff a great tongue is trying out a word.')
    },1,'The orchard')
  }
  if(c.at==='frLung'&&r.pulse===0&&!f.drain) {
    const tether=r.friend||held(c,'rope')||c.trait('sail')>=3
    a('sink','Follow the last bead of water',cost(c,2,1,tether?0:9)+(tether?' A tether will bring you back.':' A rope, a friend or sail 3 would help.'),()=>{
      spend(c,2,1,tether?0:9);f.drain=true;c.give('frDrop');c.mark('drain','Looked up out of the sea’s last drop')
      c.log('You sink into a bead small enough to hang on the point of a needle. A great darkness extends in rays in all directions. In the ray you take for up you see the picture of a green field under a round glass well. The children are standing round it looking down. You put a hand up against the bright circle and feel a smaller hand meet it on the other side.')
    },2,'Down',ready(c,2))
  }
}
export function plains(c,a){
  const r=years(c)
  if(!r.hawk)travel(c,a)
  if(c.at==='frStems')reeds(c,a)
  if(c.at==='frMirror')sun(c,a)
  if(c.at==='frHook')talon(c,a)
  extras(c,a)
  if(c.at==='frMouth'){
    const quiet=fixed(c,'sun')||r.friend||c.trait('stealth')>=3
    const n=fixed(c,'silk')?1:3
    a('launch','Ride the updraught',cost(c,n,quiet?0:1,quiet?0:5)+' A new shelter if you make it. No descent by the same path.',()=>{
      spend(c,n,quiet?0:1,quiet?0:5)
      if(r.noise>=6||c.hp<=0)return
      c.log('It is like the wind in a chimney inside a burning house. It takes you up faster than you can bear to look. Once you catch sight of the country you have crossed. Seen from above the whole basin is a little hollow at the root of a black feather.')
      camp(c,pit);c.mark('rise','Left the sea on a thread of air')
    },3,'Ascent',r.rig.length<2?'Need two pieces of a flight rig':r.pulse<1||r.pulse>3?'Wait for the rise, rush or high water':ready(c,n))
  }
}
