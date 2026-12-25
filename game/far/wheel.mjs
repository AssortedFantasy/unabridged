import { job } from './eye.mjs'
import { altar,years,ready,spend,boost,camp,held } from './depth.mjs'

const stages={
  frArc:['Flight in the dark','The whole of the great animal below you turns about the black point at the centre of the wheel. The wind from its feathers comes only in short, regular blows. Between them the silence is so complete you can make out the slight detachment of the hairs on the back of your hand.'],
  frFirst:['A minute after birth','A newborn sun lying in a basin of empty rock. It moves its mouth but no sound has yet had time to get out. Round the lip of the basin a fine gold line marks how far the light has got.'],
  frHush:['The oldest silence','The night is full of running shapes. None touches the ground. Here and there you can see the mark left standing in the air by a foot which will come down a long time from now.'],
  frLast:['Twilight in the bones','A blue-black plain of wings in the last light of the last star. Each pair still joined at the breastbone to a tiny empty hoop. They are so incredibly old that even their shadows have begun to fray.'],
  frCentre:['The middle of a step','Everything moves away from you. Even the little grains of white grit under you are drawing apart. You have the sensation of a height below a height below a height until there is no more sense of size at all.'],
  frBlink:['The other side of the eye','A small oak tree stands alone on a promontory. Below it a boy comes running out of a hedge with a saucepan under his arm. He is perfectly motionless. Most of his right foot is still in the hedge. It does not occur to you to breathe.']
}
export const crown=Object.fromEntries(Object.entries(stages).map(([k,[name,desc]])=>[k,{name,desc,links:[]}]))
const sides=['outer','inner']
const labels=['root','horn','bowl','plume','stride','line','hinge']
const coord=(x,y)=>x+' '+labels[x]+' · '+sides[y]
const harbours={2:['frFirst',1],4:['frHush',0],6:['frLast',1]}
const hues=['blue','gold','white','black']
const drift=s=>[(s.b+2)%7,s.by^(s.b>=5?1:0)]
const count=s=>s.done.length
const pursuit=s=>coord(s.b,s.by)+' → '+coord(...drift(s))
const locate=s=>harbours[s.x]?.[1]===s.y?harbours[s.x][0]:''
const land=c=>c.place(locate(years(c).sky)).name
const tasks='Bowl at 2 inner. Stride at 4 outer. Hinge at 6 inner. Carry all three moments to 0 inner.'
const rumour=[
  'You can see the dark clean edge of the first step you took on Brackenford Green. Something is trying to get its foot in the same print.',
  'A wing crosses the high flame. Its shadow swings into place where the horizon used to be.',
  'In the very centre of the hollow wheel something small and terribly hot is taking shape.',
  'There is a sound so low here it changes the shape of your teeth when you close your mouth.',
  'The light whips past you in immense bands, each full of little running shadows.',
  'Once, through the place where the dark runs thinnest, you see a boy sitting on a gate eating an apple.',
  'You can see the whole wing coming over and a great bank of clouds tearing away under it.'
]
function launch(c) {
  const r=years(c)
  r.sky={x:0,y:0,b:6,by:0,done:[],visited:[],silent:0}
  c.move('frArc')
  c.log('You stand on the leading edge of a feather until you feel the beginning of the upstroke. You are flung so far that for a moment you see the creature whole.\n\nA black bird, as long as the way from one sun to the next. One leg is planted in a cloud of fire. Below the other an entire generation of stars is rising.\n\nIn the interval between you and the next beat of its wing a pale shape has begun to hunt you.')
}
function exposed(c,s,x,y) {
  const [b,by]=drift(s)
  return x===b&&y===by&&!s.blind
}
function fly(c,x,y,n) {
  const r=years(c),s=r.sky,hit=exposed(c,s,x,y)
  const [b,by]=drift(s)
  const veil=s.blind||s.still
  s.x=x;s.y=y;s.b=b;s.by=by
  s.blind=false
  const hurt=hit&&!veil
  spend(c,n,hurt?2:0,hurt?6:0)
  c.log(rumour[s.x]+' '+(hurt?'The head of the thing is the exact size of your own. You recognise every line of the face as it goes through you.':hit?'The white thing goes through the place you were a moment ago. The stillness goes with it.':''))
  if(hit)s.still=false
}
const worn=(c,k)=>c.trait(k)>=3
export function skyScene(c){
  const r=years(c),s=r.sky
  if(c.at===altar)return 'Two concentric rings of fire. Something white and very fast keeps changing rings at the join. Ride a long black feather to the wheel. '+tasks
  if(c.at==='frArc'){
    return 'You · '+coord(s.x,s.y)+'. The pale rider · '+pursuit(s)+'. '+(s.blind||s.still?'One crossing veiled.':'Contact costs 6 health and 2 alarm.')+
      '\nSeven positions, 0 through 6. The rider moves two places and changes rings at the join. Landing stops the hunt. '+tasks+' Held '+count(s)+'/3.'
  }
  if(c.at==='frCentre')return r.gaze?'Draw the three times together. What comes first to a star, what comes last, what waits between?\nSo far · '+(r.gaze.join(', ')||'nothing yet')+'.':'The pale thing has caught you. It has put down a foot opposite yours like a person standing on the other bank of a stream.'
  if(c.at==='frBlink')return 'You can finish your step. What you have already seen will stay seen. You can also let the country finish the step with you.'
  if(s.done.includes(c.at))return 'You have bound this moment. Leave when ready.'
  if(c.at==='frFirst')return 'The gold edge of the light makes two circuits of the basin while a blue spark makes one. When both return together the sun will take its first breath. '+(s.orb?'Gold '+s.orb[0]+'/6 · blue '+s.orb[1]+'/6. Make both zero.':'')
  if(c.at==='frHush')return 'Wait in the running dark. For one whole hour a foot must feel no resistance at all. '+(s.silent?'You are standing on the print of an animal yet to be born.':'')
  if(c.at==='frLast')return 'The wings are trying to open. The last star has begun to go down. You could take its light or shelter something much smaller in it.'
}
function circuit(c,a) {
  const r=years(c),s=r.sky,j=job(c)
  const offer=(id,label,shift,switchRing=false,charge=1)=>{
    const dest=(s.x+shift+7)%7,level=s.y^+switchRing
    const hit=exposed(c,s,dest,level)&&!s.still
    a(id,label,'Land at '+coord(dest,level)+' · '+charge+' breath.'+(hit?' Collision · 6 damage and +2 alarm.':''),()=>fly(c,dest,level,charge),1,'Fly',ready(c,charge))
  }
  offer('sail','Drift forward',1)
  offer('swoop','Ride two places',2,false,2)
  offer('turn','Turn into the wind',-1)
  offer('shift','Change rings',0,true)
  if(c.done('far:brood')&&!s.exchanged)a('exchange','Change places with the rider','Land at '+coord(s.b,s.by)+'. Your bird takes the rider to your old place. One breath, once per flight.',()=>{
    ;[s.x,s.y,s.b,s.by]=[s.b,s.by,s.x,s.y]
    s.exchanged=true;spend(c,1)
    c.log('Something small and black darts under the rider’s arm. The great curved wing, the rim of the sun, the edge of the wheel all swing round you as if on a hinge. You are standing in the prints of your own heels.')
  },1,'Fly',ready(c,1))
  if(j==='chart')offer('tack','Take a diagonal',1,true)
  if(j==='folio'||r.feats.includes('nest'))offer('twin','Copy the rider',2,true)
  if(j==='oracle')offer('skin','Step through your own shadow',-1,true)
  if(!s.blind&&(j==='glass'||held(c,'frLight13')))a('fold','Double the sight of you','The rider misses on the next move.',()=>{
    s.blind=true;c.log('You hold your arms wide until there are two shadows, then bring them sharply together. The rider is after the wrong one.')
  },0,'Fly')
  if(locate(s)){
    const k=locate(s)
    if(!s.done.includes(k))a('land','Set down · '+land(c),'Can you bring away a moment of this world?',()=>{
      c.move(k);s.visited.push(k)
      c.log('The wing passes under you. You fall through miles of perfect blackness and come to rest with hardly a change of weight.')
    },1,'Landfall')
  }
  if(!s.x&&s.y)a('heart','Enter the black centre','Take your three moments into the heart of the wheel.',()=>{
    c.move('frCentre')
    c.log('The last light behind you goes out like a spark in water. Your shadow detaches itself from the surface of the world. It is the pale rider. At this distance the two of you have been travelling by different roads.')
  },1,'Landfall',count(s)===3?'':'The three moments must travel together')
}
function bind(c,id,text) {
  const r=years(c),s=r.sky
  s.done.push(c.at);boost(c,5);r.noise=Math.max(0,r.noise-1)
  c.log(text+' You find five breaths in the moment before the next beat of the wing.')
  if(!c.done('far:'+id)) {
    c.mark(id,{birth:'Heard a sun take breath',space:'Made room for the first falling foot',age:'Saw the last day of the far sky'}[id])
    c.xp('lore',2)
  }
}
function bowl(c,a,s) {
  if(!s.orb)a('kneel','Lean over the newborn star','The nearer you get, the slower the light moves.',()=>{
    s.orb=[2,4]
    c.log('You can see yourself in the gold light. Much younger. With your forehead pressed against a pane of ordinary window glass.')
  },1)
  else {
    const spin=(x,y)=>{
      const [g,b]=s.orb
      s.orb=[(g+x)%6,(b+y)%6]
      if(!s.orb[0]&&!s.orb[1])bind(c,'birth','Two little flames meet and lie down together. You hear a single high thin cry. In that first sound there is room for all the speech of all the living people you have ever known.')
      else c.log('The light drives a little further towards the edge. Gold '+s.orb[0]+', blue '+s.orb[1]+'.')
    }
    a('spin','Let the lights turn','Gold +2, blue +1. Six returns to zero.',()=>spin(2,1),1)
    a('shadow','Shade the blue spark','Gold +2, blue holds. Six returns to zero.',()=>spin(2,0),1)
    if(job(c)==='glass')a('bring','Bring the lights to one focus','Match the two shadows at once.',()=>spin(6-s.orb[0],6-s.orb[1]),0)
  }
}
function hush(c,a,s){
  if(!s.silent)a('print','Stand under the raised foot','An hour of waiting. Ordinary waiting will have to do.',()=>{
    s.silent=1;c.log('Balance with your weight on the ball of the foot. Wait one hour. Do not go forward.')
  })
  else if(s.silent===1){
    if(job(c)==='folio')a('pretend','Copy the shape of an hour','In the time between two thoughts.',()=>{
      s.silent=2;c.log('Every one of the white runners pauses at once. A little hand slips into yours.')
    })
  }else a('listen','Let the foot fall through you','Keep the oldest silence. Veil the next collision.',()=>{
    s.still=true;bind(c,'space','What reaches the ground is a little human foot. You remember how hard it was to learn to stand on it. The air fills for a moment with an enormous rejoicing.')
  })
}
export function listen(c,a) {
  const s=c.f.run?.sky
  if(!s||c.at!=='frHush'||s.silent!==1||a.id!=='wait')return
  s.silent=2
  c.log('The next silent runner is so small that you have to squat to see the sole of its foot. You can almost remember the ground from that height.')
}
function last(c,a,s) {
  const f=c.f
  if(!f.savedStar)a('takeStar','Catch the last ray','A hard gem of night. Permanently leaves the little lights in darkness.',()=>{
    if(!f.night)c.give('frNight')
    f.night=true
    bind(c,'age','The light goes out by degrees. In your closed hand a point of the last day burns on with something like anger.')
  })
  if(!f.night)a('giveStar','Turn the wings towards the light','Permanently shelter the small lives. Gain wings instead of a gem.',()=>{
    if(!f.savedStar)c.give('frShade')
    f.savedStar=true
    bind(c,'age','For once the light goes where you mean it to go. Each of the little hoops unfolds a tiny living body. They climb into the air and continue past you, making for a place at the other end of time where a newborn star is waiting.')
  })
}
function middle(c,a) {
  const f=c.f,r=f.run
  if(!r.gaze)a('meet','Take your shadow’s hand','Share the three moments you carry.',()=>{
    r.gaze=[]
    c.log('Cold fingers meet your own. They are exactly the length of yours, down to the last little crescent of nail. But this hand has never held anything. It wants to know what came first.')
  })
  else{
    for(const k of ['silence','sun','wings'])if(!r.gaze.includes(k))a('offer'+k,'Give it the '+k,{silence:'The interval between the lift and fall of a running foot.',sun:'A cry from an opening mouth.',wings:'The last light on feathers.'}[k],()=>{
      r.gaze.push(k)
      if(r.gaze.length<3)c.log('The cold fingers grow a little warmer.')
      else if(r.gaze.join('')!=='sunsilencewings'){
        r.gaze=[];r.noise++
        c.log('It pulls its hand back. You made the end before the beginning. First a cry. Last the light above a field of wings. +1 alarm.')
      }else{
        c.move('frBlink')
        c.log('Your eyes open. You are looking up from inside the surface of an eye. At the other end of the mile the boy has a hand on the latch of a gate.\n\nYou see how he will go on running until he grows too tall for the hedge. You see the seeds of the hedge carried up as high as the clouds in the feathers of a black bird. The stars go out one after another until there is just light enough to see him come down on his foot.\n\nNo mistake in the old atlas, then. The measure of the mile is right. It is the size of a step that differs.')
        if(!f.crossed){
          f.crossed=true;c.mark('between','Crossed the whole of a single step')
          c.give('frBlinkstone')
        }
      }
    },0,'At the centre')
  }
}
export function summit(c,a){
  const r=years(c),s=r.sky,f=c.f
  if(c.at===altar){
    a('ride','Launch on a long feather','Navigate the wheel before your breath gives out. Bring food. The dark rider can hurt you.',()=>launch(c),2)
    return
  }
  if(c.at==='frArc')return circuit(c,a)
  if(c.at==='frCentre')return middle(c,a)
  if(c.at==='frBlink'){
    if(!f.reply){
      a('step','Put your foot down beside his','One road across the near country. You can always come back to the green from the forty-six sights. Permanent choice.',()=>{
        f.reply='home'
        c.log('Your foot comes down beside the boy’s. He looks round at you and goes straight on running. As long as there is a road anywhere in the world you will know where this one ends.')
        c.move('green');f.run=null;c.mark('home','Came home by the long way')
      })
      a('wing','Let the bird take your shadow','Keep the stride open. Cross between any two of the four great signs by spending one breath of the bird each day. Permanent choice.',()=>{
        f.reply='wing';f.lastFlight=0
        c.log('You watch the little black figure begin to run, leaning forward like a person trying to fly. The last thing you see, against the great wheel of fire, is its arm stretched out all the way to the next world.')
        c.move('green');f.run=null;c.mark('wing','Sent a shadow to the next world')
      })
    }else a('again','Move a little nearer','Carry a second sight of the boy home.',()=>{
      c.log('It has taken another age for the next fold of the hedge to spring back into place. There is still time for all you meant to do.');c.move('green');f.run=null
    })
    return
  }
  if(!s.done.includes(c.at)){
    if(c.at==='frFirst')bowl(c,a,s)
    if(c.at==='frHush')hush(c,a,s)
    if(c.at==='frLast')last(c,a,s)
  }
  a('fly','Rejoin the wheel','The rider waits where you left it.',()=>{c.move('frArc');c.log('You feel a pull behind your knees and the great wheel takes up its motion again.')})
}
