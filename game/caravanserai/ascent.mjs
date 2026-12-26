// Six pulls of the endless chain. The shoes under the idle platforms bear
// their weight. Only the saddle crossing a gap strains the descending tank.
import {col,rating,steps} from './cliff.mjs'
const weight=[3,5,6,6,5,3]
const load=['Button','Turnstone','Kettle','Kettle','Turnstone','Button']
const prose=[
  'Button walks straight onto the platform. The dogs on the beach leap against the bars to be taken too. He looks down the length of his nose at them. When the ground leaves his feet he makes a small, very human noise.',
  'The cow tucks her head in under the calf’s belly. The brakes on the first platform take hold. The whole hill starts to hum.',
  'Kettle’s platform comes level with the cave mouths. For the first time in his life he can see into the nests of birds. He studies a clutch of eggs at a distance of about an inch.',
  'At the middle wheel a girl comes out barefoot on the beam. For an instant she seems to be standing on nothing at all. Kettle puts his nose under her foot. She steps onto his back.',
  'Senna is running down the post stair with a sheet over her head. She swaddles the cow’s eyes against the light. When she comes out from under the sheet the wet on her face is rain.',
  'The little blue hole which has been the whole of Button’s sky comes down over his ears. He stands there looking up for a very long time. Then with a cry you can hear at the bottom of the world he sets off into the grass.'
]
function settings(c){
  const f=c.f,[a,b,d]=f.line.map(col)
  const extra=[Math.abs(d-1),Math.abs(b-d),Math.abs(a-b),Math.abs(1-a),0,0]
  const loads=weight.map((v,k)=>v+extra[k])
  const source=(f.line[0]===1?8:6)+Number(!!f.tap)+(c.done('tower:river')?2:0)+(f.homeHerd===15?2:0)
  const water=Math.min(source,...f.line.map(j=>rating(f,j)))
  const brake=f.freight?6:(f.line[0]===2?3:1)+Number(!!c.state.bag.roadFan)+Number(f.arrears==='crew')
  return {loads,water,brake}
}
export function ascentText(c){
  const a=c.f.ascent
  return 'The first ascent · pull '+(a.step+1)+'/6 · '+steps(c.f)+
    '\nSpeed '+a.speed+' · water left '+a.water+' · brake left '+a.brake+' · brake set '+a.stop+
    '\nRemaining resistance · '+a.loads.slice(a.step).map((v,k)=>load[a.step+k]+' '+v).join(' → ')+
    '\n\nSpeed after a pull = current speed + water kept − resistance − brake set. Hold 1–4 for the first five pulls. Finish at 0 or 1. You can empty the tank but never add water. Each step sideways adds one resistance. The climbing shoes will catch a stalled train.'
}
export function prepare(c,add){
  const f=c.f
  if(!f.homeHerd||f.sky||!f.runs)return
  const here=f.animals.every(i=>i===0),{water,brake,loads}=settings(c)
  add('ascent','Raise the walking islands to the grass',{group:'The first ascent',hours:1,
    disabled:!here?'Bring all three animals to A1 on the Sound':f.course?'Finish or stop the migration trial first':'',
    hint:'Six pulls on an endless chain. Water '+water+', brake '+brake+', resistance '+loads.join('/')+'. A straight line is easiest. Try again freely.'},()=>{
    f.ascent={water,brake,loads,step:0,speed:0,stop:0,history:[]};f.page='ascent'
    c.log('The animals have been walking out of the water at the end of the rains for longer than there has been an inn here. Only this year the old road is gone.\n\nThe crew couples three platforms to the same chain. The instant a saddle comes to rest, shoes grip the wall and take its weight. Only the animal between footholds pulls against you. You will need speed for the big one.')
  })
}
function finish(c,a){
  const f=c.f
  f.sky=true;f.page='';f.ascent=null;f.remote=false;f.moor=-1;f.animals.fill(f.homeHerd)
  c.xp('craft',3);c.give('caravanseraiSun');c.mark('sky','Showed a moving island the whole sky')
  if(!a.speed){c.give('gem',2);c.mark('still','Stopped three mountains on the mark')}
  c.log('For three days the families take their meals on the mountains’ backs and sleep in their shade. When they come down to the lake again each one brings a little piece of the upper world with it. In the rushes on Turnstone’s shoulder there is a nest with four blue eggs.\n\nThe crew gives you a sun stirrup. From either inn you can now ride a summer circuit to the Sorrel Sea.'+(!a.speed?' You stopped exactly on the mark. The pilots pay out two gems.':''))
}
export function lift(c,add){
  const f=c.f,a=f.ascent,group='Pull the chain'
  for(let v=a.water;v>=0;v--){
    const next=a.speed+v-a.loads[a.step]-a.stop
    const last=a.step===5
    const wrong=next<(last?0:1)?'Would stall':next>(last?1:4)?'Too fast':''
    if(wrong)continue
    add('keep'+v,'Keep '+v+' water · speed '+next,{group,hint:'Spill '+(a.water-v)+'. Spend '+a.stop+' brake.'+(last?' Finish the ascent.':'')},()=>{
      a.history.push([a.water,a.speed,a.brake])
      a.water=v;a.speed=next;a.brake-=a.stop;a.stop=0
      c.log(prose[a.step]);a.step++
      if(a.step===6)finish(c,a)
    })
  }
  if(a.stop<a.brake)add('clamp','Set another point of brake',{group:'Brake',hours:0,hint:'Slow by one without losing water. Applies only on the next pull.'},()=>{
    a.stop++;c.log('The shoe closes a little on the drum.')
  })
  if(a.stop)add('unclamp','Ease the brake completely',{group:'Brake',hours:0},()=>{a.stop=0;c.log('The wheel turns freely.')})
  if(a.step)add('lower','Lower the last platform again',{group:'Brake',hours:1,hint:'Undo the last pull and refill from the catch bucket.'},()=>{
    const [water,speed,brake]=a.history.pop()
    Object.assign(a,{water,speed,brake,stop:0,step:a.step-1})
    c.log('The crew walks the capstan backwards to the last notch. '+load[a.step]+' waits patiently.')
  })
  add('ground','Lower all three to the beach',{group:'Brake',hint:'Abandon this attempt. Try a different line or visit the Sound.'},()=>{
    f.page='';f.ascent=null;c.log('The shoes grip. On the way down the three beasts go to sleep in order of age.')
  })
}
