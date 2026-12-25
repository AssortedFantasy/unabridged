import {works} from '../wright/local.mjs'
// Local deeds engineer:drive0..4. Each pair is period, steam per stroke.
// Feed pattern repeats to twelve beats. Splitting a cam divides the draw
// between successive beats. Test from a full wheel to a periodic orbit.
export const motors=[
  {name:'Pile ram',feed:[5,1],store:1,twins:0,cams:[['hammer',2,4],['hook',4,2],['latch',4,2]],
   benefit:'+1 crown on every bridge.',
   use:'The hammer must fall six times to drive a pile. The hook catches, the latch closes, the hook catches again. Put the hammer on the strong beats. Let the others take turns.',
   tale:'A large farewell party turns out for the ram. It has served as a pillar box, a rain gauge and, for some years, the pillar on which the adulterers’ names were posted. The yard women are scrubbing it clean.'},
  {name:'Dew elevator',feed:[5,2,2],store:2,twins:1,cams:[['scoop',3,5],['drain',4,2],['sweep',6,3]],
   benefit:'Pump two extra measures each season at the rice fields.',
   use:'The curved blades are a bastard to make. The spoon guild does it on winter evenings. “She’s very old,” says master fitter Vel. “I once fetched a lump of ambergris out of the bearing. Built for use at sea.”',
   tale:'The elevator comes up turning in great lunges. On the first round it brings up enough fresh water to sluice out the streets. On the next it brings up an elderly pike which Vel recognises by name.'},
  {name:'Heeltap No. 3',feed:[7,1,4,1],store:4,twins:1,cams:[['left',3,4],['right',3,4],['brake',6,2]],
   benefit:'Haul trains over the steep grades without laying rack rail.',
   use:'Two enormous silver legs. The cranks should fire on different beats, or the engine will jump. “The second one went a mile,” says Vel, in a voice of considerable pride.',
   apart:[0,1],tale:'The footplate is like standing on the head of a galloping horse. For the first time you see the curvature of the beast below, a long gold arc of dry grass, and then Vel jerks the brake cord.'},
  {name:'Carp’s mouth',feed:[8,1,2,2,5,0],store:2,twins:2,cams:[['draw',6,7],['spit',6,4],['brush',4,3],['gape',6,2]],
   benefit:'Recover a measure at each lock discharge.',
   use:'A hinged copper fish. Draw and spit fire exactly opposite one another, three beats apart. Its entire mouth is a set of nested buckets. The tail houses a tea shop.',
   opposite:[0,1],tale:'A splendid belch blows a plug of mud through the roof of the tea shop. The second time the geyser runs clear, the new gap in the roof frames a rainbow and they begin to charge an extra ha’penny for a seat near the window.'},
  {name:'The Quiet',feed:[5,2,4,2],store:1,twins:2,cams:[['pupil',4,4],['feed',3,2],['iris',4,3],['pan',6,3]],
   benefit:'Steady the horizon glass at the horn observatory.',
   use:'Vel draws the shades. “The iris must open two beats after the pupil. Your eye supplies the missing image. Sailors used it to see through fog. Supposed to see through sleep if the gear runs quiet enough.”',
   opposite:[0,2],tale:'The flywheel holds quite still and your sleeve brushes against a spoke. It tears clean off. Vel kills the fire. Already in the polished surface of the hub you can see several distant suns.'}
]
export function motorInit(){return {job:-1,motors:motors.map(()=>false),cams:motors.map(m=>m.cams.map(()=>[0,false]))}}
export function spin(m,d,boost=0){
  const demand=Array(12).fill(0),cap=m.store+boost
  let split=0
  d.forEach(([phase,double],j)=>{
    const [,period,force]=m.cams[j]
    if(double)split++
    for(let i=phase;i<12;i+=period){
      const later=double?Math.floor(force/2):0
      demand[i]+=force-later
      demand[(i+1)%12]+=later
    }
  })
  let wheel=cap,low=[],excess=[]
  for(let round=0;round<=cap+1;round++){
    const start=wheel
    low=[];excess=[]
    for(let i=0;i<12;i++){
      wheel+=m.feed[i%m.feed.length]-demand[i]
      if(wheel<0)low.push((i+1)+' (short '+-wheel+')')
      if(wheel>cap)excess.push(i+1)
      wheel=Math.max(0,Math.min(cap,wheel))
    }
    if(wheel===start)break
  }
  const errors=[]
  if(m.apart&&d[0][0]===d[1][0])errors.push('Separate the legs.')
  if(m.opposite){
    const [a,b]=m.opposite
    if(Math.abs(d[a][0]-d[b][0])!==m.cams[a][1]/2)errors.push('Set '+m.cams[a][0]+' and '+m.cams[b][0]+' half a cycle apart.')
  }
  if(low.length)errors.push('Starved at '+low.join(', ')+'.')
  if(split>m.twins)errors.push('Too many forks.')
  return {ok:!errors.length,demand,cap,split,report:errors.join(' ')||'Runs continuously.'}
}
export function motorScene(c){
  const f=c.f,m=motors[f.job]
  if(!m)return 'Vel has five trays of machine parts, a watch with twelve spots on it and one good hand. She uses it to hold the watch. “You fit the cams. I’ll keep time.”'
  const d=f.cams[f.job],res=spin(m,d,+!!f.wheel)
  return m.name+' · Reserve '+res.cap+' · Forks '+res.split+'/'+m.twins+' · '+m.benefit+'\n\nBoiler repeats '+m.feed.join(' ')+'. Draw on beats 1–12: '+res.demand.join(' ')+'. '+res.report+'\n\n'+m.cams.map(([name,p,w],j)=>name+' draws '+w+' every '+p+' beats from '+(d[j][0]+1)+(d[j][1]?' (fork)':'')).join(' · ')+'.'
}
export function motorActions(c,add){
  const f=c.f,i=f.job,m=motors[i],g='Vel’s fitting shop'
  if(!m){
    motors.forEach((m,j)=>add('drive'+j,m.name+(f.motors[j]?' · fitted':''),{group:g,hours:0,hint:m.benefit},()=>{f.job=j;c.log(m.use)}))
    if(!f.wheel)add('wheel','Fit a leaded flywheel',{group:g,cost:f.cheap.some(Boolean)||c.done('deep:mill')||works(c,'forge')?{}:{ore:2},hint:'Adds 1 reserve to all engines. Free with a power shed, bridge medal or mill in the depths.'},()=>{
      f.wheel=true;c.log('A big wheel and a small wheel, one on each side of the shaft. Vel presses your palm to the floor and starts them up. You can feel a third wheel turning underneath.')
    })
    if(f.motors[2])add('forge','Steam forge two bars',{group:g,cost:{ore:2},hours:1},()=>{
      c.give('iron',2);c.log('Vel sets two ingots under the locomotive’s heels. A few mincing steps flatten them beautifully.')
    })
    return
  }
  const d=f.cams[i],boost=+!!f.wheel,res=spin(m,d,boost)
  add('drives','Back to the machine trays',{group:g,hours:0},()=>{f.job=-1;c.log('Vel removes the driving belt.')})
  m.cams.forEach(([name,p,w],j)=>{
    const [phase,split]=d[j],next=(phase+1)%p
    function change(id,label,group,entry,desc){
      const forecast=spin(m,d.map((e,k)=>k===j?entry:e),boost)
      add(id+j,label,{group,hours:0,hint:desc+' '+forecast.report},()=>{
        d[j]=entry;c.log('The '+name+' cam clicks home on beat '+(entry[0]+1)+(entry[1]?', with a fork.':'.'))
      })
    }
    change('delay','Delay '+name+' to '+(next+1),'Timing',[next,split],'Wraps after '+p+'.')
    if(m.twins)change('fork',(split?'Remove fork from ':'Fork ')+name,'Forks',[phase,!split],split?'All '+w+' at once.':'Draw '+Math.ceil(w/2)+' now and '+Math.floor(w/2)+' the next beat.')
  })
  add('spin','Run at full steam',{group:g,hours:res.ok?3:1,hint:res.report},()=>{
    if(!res.ok){c.log('The safety whistle shrieks. Vel chalks the fault on the wall. '+res.report);return}
    if(!f.motors[i]){
      f.motors[i]=true;c.xp('craft',2);c.give('coin',4);c.mark('drive'+i,'Fitted '+m.name);c.log(m.tale)
      if(f.motors.every(Boolean)){c.give('oxSpoke');c.mark('master','Five engines running in time');c.log('Vel opens her good hand. In it is the very small watch. “Your turn.”')}
    }
    c.log(m.name+' commissioned. '+m.benefit)
  })
  add('gearbook','Check the firing order',{group:g,hours:0,hint:'Boiler, reserve, forks and special rules.'},()=>{
    c.log('Start on beat 1. Subtract the draw from the boiler, save any spare up to the reserve limit and vent the rest. Spare carries over from 12 to 1. On a short beat, draw on the reserve first. A stall shows the remaining deficit, then the model keeps turning on an empty wheel. Every beat has to work, lap after lap. Forks spread a single draw over two beats, larger half first.\n\n'+m.use)
  })
}
