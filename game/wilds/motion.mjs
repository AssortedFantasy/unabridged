// Animals have their own turn. Each guild has a different way of feeding,
// travelling or hiding. Its timing depends on terrain and local resources.
// Senses and defensive behaviour interrupt the cycle before a flight.
import {local,animals,active,niche,rng,clip,forms} from './life.mjs'
import {weather} from '../weather/climate.mjs'

const profiles=[
  // Signal, range change, alarm, image pose, what passes across the glass.
  ['next flower',1,0,0,'There is a little shower of yellow dust at the next stop.'],
  ['under litter',0,-1,4,'The layer above the animal lifts and falls. Another creature takes the empty space behind it.'],
  ['take food home',1,0,9,'It goes along an almost invisible groove and stops to change its grip on the load.'],
  ['graze a circle',-1,0,0,'It turns steadily towards you, leaving a clean edge all the way round.'],
  ['cross the clearing',-2,1,5,'It goes straight across. In the open it looks smaller than it did in the shelter.'],
  ['lead the young',0,1,1,'One individual waits by itself. Smaller shapes go by and the watcher falls in behind them.'],
  ['strike',-1,0,6,'The movement is too quick for the pencil. On the far side of it there is an empty space.'],
  ['dive',1,-1,6,'The surface closes. You follow the movement below it by a little trail of bubbles.'],
  ['open a seed',0,-1,0,'A little packet falls open in two halves. Almost nothing of the middle touches the ground.'],
  ['turn a scrap',-1,0,0,'It rolls a scrap of food into a patch of light. Things much smaller than itself come spilling out.'],
  ['stoop',-2,1,6,'A shadow falls on the far side of the prey and a second shadow catches it up.'],
  ['circle prey',1,0,6,'The head stays perfectly still in relation to the prey. Only the rest of the body moves.'],
  ['set an ambush',0,1,6,'The last small movement seems almost accidental. There is just enough room to spring.'],
  ['approach remains',-1,1,0,'It waits for the last of the hunters, then moves in where they left off.'],
  ['bring material',1,-1,9,'The same little trip as before. On the return journey something has moved.'],
  ['lift into the wind',2,0,5,'The line of travellers kinks and turns. There is a moment when the whole sky seems to go over.']
]
const reply={
  b:['break for cover',2,0,5,'It jumps away before you move. This is how the young learn the distance to keep.'],
  c:['become invisible',0,0,4,'The outline gets harder and harder to hold in the eye.'],
  l:['offer a false trail',1,0,8,'The lure moves over the ground with its own little shadow.'],
  r:['close up',0,-2,4,'The vulnerable parts draw back into the centre and the whole body becomes one hard curve.'],
  w:['warn the family',0,1,2,'There is a ripple across the whole feeding ground as other heads turn towards you.'],
  j:['bring the others',-1,1,8,'Several smaller shapes gather behind the leading animal.'],
  f:['make a short rush',-2,1,5,'A sudden rush stops just short of your feet. You can smell its breath.']
}
const tests={
  v:['Use a dark screen','Keep a strip of shade between you.'],
  h:['Match the rhythm','Move only with the little sounds it makes.'],
  s:['Borrow a scent','Rub a fallen twig across the back of your hand.'],
  q:['Stay off the path','Walk the hard ridge beside the trail.']
}
export function intention(c,a){
  const f=c.f,t=f.track,l=f.land[a.home],w=weather(c,f.range)
  if(t.turn===0)return null
  const alarm=t.alert>=3
  const s=(t.turn+a.serial+c.day)%4
  const height=niche(a,l)
  if(alarm&&t.turn%2===1)return {act:reply[a.defence],reply:true}
  if(!active(a,c.hour)&&t.form!==2)return null
  const fixed=t.turn%(t.form===5?2:3)===1
  const good=[l.pop[0]>2,l.soil>=5,l.pop[0]>=4,l.cover>4,l.cover<=5,w.season==='spring',
    l.pop[0]>3,l.water>=5,l.pop[2]>3,l.hunt>0,l.pop[8]>2,l.pop[4]>=3,l.pop[5]>2,l.rot>0,l.water<=4,w.wind>=3][a.i]
  if(!fixed&&(!good||s!==0))return null
  const act=[...profiles[a.i]]
  if(!height&&act[1]<0)act[1]=1
  if(t.form===1&&act[2]>=0)act[2]++
  if(w.storm&&t.form!==3)act[1]=0
  return {act,reply:false}
}
export function projected(c,a,range,alert,move,extras={}){
  const t=c.f.track,p=intention(c,a)
  if(!p||move==='counter'||move==='hide'||extras.cover||t.cover&&move==='creep'||extras.lured)return {range,alert}
  const [name,delta,louder]=p.act
  // A defensive display costs one beat. A trained observer can distinguish
  // the decoy. Charge toward a false trail and lose the ground entirely.
  const fooled=p.reply&&a.defence==='l'&&move==='rush'&&c.rank('lore')+c.trait('sight')<3
  const blocked=p.reply&&['c','r'].includes(a.defence)
  const r=fooled?5:blocked?Math.max(t.range,range):range+delta
  return {range:clip(r,7),alert:clip(alert+louder),notice:p.act[4]}
}
export function expect(c,a){
  const who=intention(c,a)
  if(!who)return ''
  const sign=n=>n>0?'+'+n:n
  const [name,d,y]=who.act
  const stopped=who.reply&&['c','r'].includes(a.defence)
  return 'Next move · '+name+' · '+(stopped?'closes off approach':'range '+sign(d))+' / alarm '+sign(y)+'. Hide or counter to avoid it.'
}
export function counter(c,add,a,beat){
  const t=c.f.track,p=intention(c,a)
  if(!p||t.counter===t.turn)return
  const [name,text]=tests[a.sense]
  const closer=c.rank('wild')>=3||t.wind&&a.sense==='s'||a.sense==='v'&&c.trait('stealth')||a.sense==='q'&&c.job==='ford'
  add('counter',name,{group:'On the trail',hint:'Parry the next move, lose 1 alarm and '+(closer?'close one length.':'stay at this range. Closes at Wild 3.')},()=>{
    beat(c,a,t.range-Number(!!closer),t.alert-1,text+' '+p.act[4],{counter:t.turn+1,cover:true},'counter')
  })
}
// Following a second party records the relationship without having to
// approach the first one twice. Links are named, not generic guild points.
export function relation(c,a){
  const f=c.f,l=f.land[a.home],t=f.track,p=intention(c,a)
  const opponents=local[a.home].filter(b=>l.pop[b.i]&&(
    a.prey.includes(b.i)||b.prey.includes(a.i)||
    a.i===0&&b.food==='seed'||a.food==='seed'&&b.i===0||
    a.i===14&&b.i===7||a.i===7&&b.i===14||
    a.i===13&&b.food==='live'||b.i===13&&a.food==='live'))
  if(!opponents.length)return null
  const b=opponents[rng(c.state.seed,t.turn+c.hour+a.serial,opponents.length)]
  const type=a.prey.includes(b.i)?'pursuit':b.prey.includes(a.i)?'escape':a.i===0||b.i===0?'crop':a.i===14||b.i===14?'water':'remains'
  const line={
    pursuit:'The animal you are watching has a purpose of its own. Ahead of it you can see a second set of tracks.',
    escape:'A larger shadow moves just beyond the one you have been following. Each pause brings it a little closer.',
    crop:'The first visitor to the flowers leaves a little dust. Another company arrives later for seeds from the same stand.',
    water:'There is a little pool on the inside of the workings. In the still water, one animal has taken advantage of the other’s building.',
    remains:'What the first goes away from, the other hurries towards. There is little time between the two.'
  }[type]
  return {b,type,line}
}
export function together(c,add,a,release){
  const f=c.f,t=f.track,r=relation(c,a)
  if(!r||t.range>2||!f.book[a.id]?.study||f.range!==a.home)return
  const {b,line,type}=r
  const id=[a.id,b.id].sort().join('.')
  add('branch','Follow '+b.name,{group:'Encounter',hint:'Record '+type+' and switch trails. Start at range 3, no alarm.'},()=>{
    if(!f.relations[id]){
      f.relations[id]=type;c.xp('lore',2)
      if(Object.keys(f.relations).length===5){c.give('wildsComb');c.mark('web','Traced five relationships between wild species')}
    }
    c.log(line+' '+b.name+'.')
    f.target=b.id;f.frame=false
    const record=f.book[b.id]
    f.track={range:3,alert:0,turn:0,form:f.land[b.home].form[b.i],cover:false,wind:false,marked:!!record?.tag&&!record.away}
  })
}
