// The proving wheel measures signed teeth advanced in each eighth of a
// cycle. Power is traded in integral teeth, losing fractions on reduction.
// Only one edition of this model is used for prototypes, orders and kit.
import {blanks,sample,fitted,finishes,sizes} from './stock.mjs'
export const slots=['Frame','Driver','First stage','Second stage','Working end','Fitting']
export const stations={
  water:['Pump house','Fill a cistern, wash ore or feed the next garden.'],
  lift:['Tackle yard','Lift timber and rock. Help nearby hands with heavy work.'],
  forge:['Power shed','Smelt charges, draw metal or temper the work of a forge.'],
  signal:['Beacon','Keep watch, exchange news and guide other crews from afar.'],
  garden:['Market garden','Harvest vegetables, flax or oilseed.'],
  shelter:['Field kitchen','Give shelter in foul weather, cook for a gang or shorten a rest.'],
  road:['Carriage stop','Open a carrier route or speed up departures.'],
  study:['Instrument room','Read fine work, print instructions or draw out yesterday’s light.']
}
const beds={
  rail:['Twin rails','Straight and quick to set up. Bed limit is twice strength plus 2.'],
  yoke:['Carrying yoke','Saves 2 mass. Spring adds to bearing in place of the second strength.'],
  arch:['Deep arch','Four more bearing, 2 more mass, 1 less clarity.'],
  folded:['Folding frame','Takes half frame mass and 1 more skin. Bearing costs 2.'],
  knife:['Knife edges','Very true. Clarity +2, but 3 less bearing.'],
  hollow:['Sound box','Doubles the sound of the head and adds 2 reach. Bearing costs 1.']
}
const drives={
  crank:['Hand crank','Steady +2 teeth. Pull = strength +2.'],
  pedal:['Rocker pedal','Three teeth out, three back. Pull = strength +3.'],
  spring:['Wound bow','Uneven bursts at spring +3 pull. A flexible stock runs longer.'],
  sail:['Cloth vane','A wind drive. Spring adds pull. Faster charging in high wind.'],
  stream:['Mill race','Steady +3 teeth at strength +4 pull. Charges faster by water.'],
  drum:['Trip weight','Lifts on alternate beats only. Pull twice mass +3.'],
  sun:['Sun piston','Fast strokes at clarity +1 pull. Charges in daylight.'],
  pulse:['Reversal pendulum','One tooth backward between long strokes. Pull from spring and clarity. Runs hot in fog and at midnight.']
}
const links={
  low:['Reduction wheel','Half speed rounded down, minimum one on a moving beat. Doubles pull.'],
  high:['Great wheel','Double speed, half pull.'],
  turn:['Idler','Reverse the direction and add a little reach.'],
  crankpin:['Crankpin','Put alternate pairs of strokes into reverse.'],
  pawl:['Holding pawl','Keep only forward motion. Quiet on a soft stock.'],
  brace:['Double ratchet','Convert both strokes to forward motion at a cost of one pull.'],
  fly:['Flywheel','Spread total travel evenly over all beats, preserving the prevailing direction.'],
  clock:['Star escapement','Pass exactly two teeth every second beat where there is motion. Add 2 clarity.'],
  jack:['Toggle','Gather motion on alternate beats. Add spring to pull on a strong bend.'],
  coupler:['Walking beam','One long outward stroke per half cycle and a short return.'],
  screw:['Threaded shaft','Spend each pair of strokes on a single tooth for three times the pull.'],
  echo:['Afterwheel','Add the preceding beat to every quiet beat. A clear bearing passes on half a beat even while moving.']
}
export const heads={
  scoop:['Bucket chain','Lifts on the forward stroke.','water'],
  lungs:['Double cylinder','Needs both strokes. Reversals improve delivery.','water'],
  winch:['Winding drum','Needs forward travel and a strong pull.','lift'],
  arm:['Derrick arm','A long reach and a controlled return.','lift'],
  stamp:['Stamping shoe','Heavy hard blows and pauses between.','forge'],
  file:['Cutting sled','Hard stock drawn back and forth.','forge'],
  gong:['Sounding plate','Loud, far-carrying pulses.','signal'],
  mirror:['Shutter lamp','Clear bright flashes with dark spaces.','signal'],
  seed:['Sowing drum','Even forward travel down a furrow.','garden'],
  tine:['Digging fork','A hard tip and a strong pull.','garden'],
  fan:['Fanning screen','Fast, broad strokes.','shelter'],
  hood:['Folding hood','Soft, quiet and weathertight.','shelter'],
  wheel:['Road wheel','Fast forward travel with little dead weight.','road'],
  runner:['Walking shoe','A long reach and a good return stroke.','road'],
  pen:['Copying point','True work at a moderate pace.','study'],
  glass:['Glazing table','A clear head and very little shake.','study']
}
const fittings={
 apron:['Oiled apron','Use its skin to keep out water.'],
 trim:['Balance weight','Up to 4 more bearing from mass. Suppress shake.'],
 pad:['Felt collar','Lose 2 sound and another 1 on flexible stock.'],
 strut:['Extension strut','Reach +3 or more from strength. Lose 1 clarity.'],
 tracer:['Tracing cord','Add clarity from spring.'],
 shield:['Stone cheek','Retain heat and soften impacts.'],
 horn:['Speaking horn','Sound +3. Reach +2.'],
 star:['Night mirror','Clarity +2, self-lighting at clarity 7 or higher on this part.'],
 keel:['Floating shoe','Use spring for bearing. Helps with rain and water.'],
 shunt:['Side pulley','Add one pull and divert work to neighbours with less waste.']
}
export const families=[beds,drives,links,links,heads,fittings]
export const forms={...beds,...drives,...links,...heads,...fittings}
export const formName=p=>forms[p.form][0]
export const titlePart=p=>p?formName(p)+' · '+p.mat.name+(p.size===1?'':' '+sizes[p.size])+(p.finish==='plain'?'':' / '+finishes[p.finish][0]):'Open'
export const names=['Meadow','Elder','Five Pence','Whippet','Mooncalf','Briar','Fetch','Auburn','Runaway','Red Letter','Corncrake','Evening','Broom','Ladybird','Kite','Glory','Garter','Trout','Iris','Smoke']
export const title=rig=>(rig.inscription||names[rig.name])+' · '+formName(rig.parts[4])
const sum=a=>a.reduce((x,y)=>x+y,0)
const mean=a=>Math.floor(sum(a)/a.length)
const half=x=>Math.floor(x/2)
const flip=(x,v)=>Math.sign(x)*v
const roll=a=>a.map((_,i)=>a[(i+7)%8])
export const strokes=['short','plain','long']
const repeat=a=>Array.from({length:8},(_,i)=>a[i%a.length])
export const waveText=w=>w.map(x=>x||'·').join(' ')
function wind(d,x){
  return ({
    crank:[x.s+2,[2]],pedal:[x.s+3,[3,3,-3,-3]],
    spring:[x.b+3,[5,4,3,2,x.b>5?2:0,1,0,0]],
    sail:[x.b+1,[3,2,2,3,3,2,3,2]],stream:[x.s+4,[3]],
    drum:[2*x.m+3,[3,0]],sun:[x.t+1,[5,3,4,2]],
    pulse:[x.b+half(x.t),[4,-1,3,-1]]
  })[d]
}
function pass(form,x,w,F){
  const prior=roll(w)
  switch(form){
    case 'low':return [F*2,w.map(v=>flip(v,Math.max(1,half(Math.abs(v)))))]
    case 'high':return [Math.max(1,half(F)),w.map(v=>v*2)]
    case 'turn':return [F,w.map(v=>-v)]
    case 'crankpin':return [F,w.map((v,i)=>i%4<2?v:-v)]
    case 'pawl':return [F,w.map(v=>Math.max(0,v))]
    case 'brace':return [Math.max(1,F-1),w.map(Math.abs)]
    case 'fly':{
      const n=sum(w.map(Math.abs)),d=sum(w)<0?-1:1
      return [F,w.map((_,i)=>d*(Math.floor(n/8)+Number(i<n%8)))]
    }
    case 'clock':return [F,w.map((v,i)=>i%2?0:flip(v,2))]
    case 'jack':return [F+half(x.b),w.map((v,i)=>i%2?0:v+prior[i])]
    case 'coupler':return [F,w.map((v,i)=>i%2?-Math.sign(v):v*2)]
    case 'screw':return [F*3,w.map((v,i)=>i%2?0:Math.sign(v||prior[i]))]
    case 'echo':return [Math.max(1,F-1),w.map((v,i)=>v?(x.t>=6?v+Math.trunc(prior[i]/2):v):prior[i])]
  }
}
function service(m){
  const {head,pull,pace,forward,turns,beats,clarity,skin,reach,sound,mass,tip,shake}=m
  const pulse=Math.min(beats,8-beats)
  const either=pace>0&&pace>forward&&forward>0
  const even=shake<=1?3:0
  const scores={
    scoop:forward?pull+half(forward)+skin:0,
    lungs:either?pull+skin+turns*2+3:0,
    winch:forward?pull+half(forward)+half(reach):0,
    arm:either?pull+reach+turns:0,
    stamp:pull+tip.h+pulse+half(tip.m),
    file:either?tip.h+turns+half(pace):0,
    gong:sound+reach+2*pulse+half(pull),
    mirror:clarity+tip.t+2*pulse,
    seed:forward?half(forward)+even+clarity:0,
    tine:pull+tip.h+half(reach)+half(beats),
    fan:half(pace)+reach+tip.b,
    hood:skin+tip.b+Math.max(0,8-sound)+half(reach),
    wheel:forward?half(forward)+pull+Math.max(0,5-half(mass)):0,
    runner:either?reach+turns+half(pace):0,
    pen:clarity+tip.t+Math.max(0,7-half(Math.abs(pace-12)))+even,
    glass:clarity+tip.t+Math.max(0,6-shake)
  }
  return beats?scores[head]:0
}
export function prove(rig){
  const ps=rig.parts,stats=ps.map(p=>p&&fitted(p)),[bed,driver,,,tip,trim]=stats
  const [b,d,,,h,a]=ps.map(p=>p?.form),all=stats.filter(Boolean),bits=ps.filter(Boolean)
  const has=k=>bits.some(p=>p.form===k)
  const count=k=>bits.filter(p=>p.form===k).length
  let [pull,wave]=wind(d,driver)
  wave=repeat(wave)
  if(!rig.stroke){
    wave=wave.map(v=>flip(v,Math.max(1,Math.abs(v)-1)));pull+=2
  }else if(rig.stroke===2){
    wave=wave.map(v=>v+Math.sign(v));pull=Math.max(1,pull-2)
  }
  const trace=[],loss=[]
  const record=i=>{
    trace.push(formName(ps[i])+' '+pull+' × ['+waveText(wave)+']')
  }
  const limit=(max,label)=>{
    if(pull>max){loss.push(label+' limits '+pull+' to '+max);pull=max}
  }
  record(1)
  for(const i of [2,3])if(ps[i]){
    const x=stats[i]
    ;[pull,wave]=pass(ps[i].form,x,wave,pull)
    limit(2*x.s+x.h,formName(ps[i]))
    record(i)
  }
  let bearing=2*bed.s+2+({yoke:bed.b-bed.s,arch:4,folded:-2,knife:-3,hollow:-1}[b]||0)
  bearing=Math.max(1,bearing+(a==='trim'?Math.min(4,trim.m):a==='keel'?half(trim.b):0))
  if(a==='shunt')pull++
  limit(bearing,'frame')
  limit(tip.s+tip.h+3,'end')
  if(bits.some(p=>p.finish==='memory'))wave=wave.map((v,i)=>v||roll(wave)[i])
  const abs=wave.map(Math.abs)
  const pace=sum(abs),forward=sum(wave.filter(v=>v>0)),beats=wave.filter(Boolean).length
  const move=wave.filter(Boolean)
  const turns=move.filter((v,i)=>v*move[(i+1)%move.length]<0).length
  const shake=Math.max(0,Math.max(...abs)-Math.min(...abs)-(a==='trim'?2:0))
  const shine=bits.some(p=>p.finish==='lightwell')||a==='star'&&trim.t>=7
  const clarity=Math.max(1,mean(all.map(x=>x.t))+half(tip.t)+2*count('clock')+(b==='knife'?2:b==='arch'?-1:0)
    +(a==='tracer'?half(trim.b):a==='star'?2:a==='strut'?-1:0)-half(shake))
  const skin=mean(all.map(x=>x.w))+(a==='apron'?half(trim.w)+1:a==='keel'?2:0)+Number(b==='folded')
  const reach=2+ps[0].size+ps[4].size+count('turn')+Number(b==='hollow')*2+(a==='strut'?3+half(trim.s):a==='horn'?2:0)
  const mass=Math.max(1,sum(all.map(x=>x.m))+(b==='arch'?2:b==='folded'?-half(bed.m):b==='yoke'?-2:0))
  const muffled=bits.reduce((n,p)=>n+(p.finish==='quiet'?2:p.finish==='oil'?1:0),0)+(a==='pad'?2+Number(trim.b>=5):0)
  const sound=Math.max(0,(half(tip.h)+half(pull)+shake+count('pawl')+Number(h==='gong')*3)*(b==='hollow'?2:1)-muffled+Number(a==='horn')*3)
  const m={head:h,kind:heads[h][2],bed:b,drive:d,addon:a,trace,wave,loss,mass,pull,pace,forward,turns,beats,skin,clarity,reach,sound,shake,tip,bearing,shine}
  m.score=service(m)
  m.grade=m.score>=25?3:m.score>=18?2:m.score>=10?1:0
  return m
}
export const metrics={pull:'pull',pace:'travel',forward:'forward',turns:'reversals',beats:'beats',clarity:'clarity',skin:'skin',reach:'reach',sound:'sound',mass:'mass',shake:'shake'}
export const table=m=>Object.entries(metrics).map(([k,label])=>label+' '+m[k]).join(' · ')
export const badge=m=>stations[m.kind][0]+' '+m.score+' · '+(m.grade?'grade '+m.grade:'below 10')
export const wheel=m=>'['+waveText(m.wave)+'] · '+badge(m)
export const details=m=>m.trace.join('\n')+'\n'+wheel(m)+'\n'+table(m)+'. '+m.loss.join('. ')+(m.loss.length?'.':'')
export const target=m=>{
  if(!m.beats)return 'Stalled. Bypass one stage to find the lost stroke.'
  if(!m.score)return 'Wrong motion. '+heads[m.head][1]
  return m.grade?stations[m.kind][1]:'Below grade. '+heads[m.head][1]
}

// Pattern parts read 'form material [finish] [size]' with a dash for a gap.
export function design(c,s,name=0,stroke=1){
  const parts=s.split(',').map(x=>{
    const [form,k,f='plain',size=1]=x.split(' ')
    return form==='-'?null:blanks(sample(c,k),form,+size,f)
  })
  return {parts,name,stroke}
}
export const plans=[
 ['Wharf tackle','rail wood,crank wood,-,-,winch wood,-',0,'The first tool at the bench. Three sticks, one steady pull.'],
 ['Reed organ','hollow wood,drum ore,clock wood,-,gong iron,horn wood',1,'A suspended weight rings a travelling alarm.'],
 ['Storm cistern','folded wood oil,pedal wood,-,-,lungs cloth oil,apron cloth oil',2,'A leather pump that works both ways.'],
 ['Ferry wheel','yoke wood,crank wood,high wood,-,wheel wood,-',3,'Fast on the flat. Lose the great wheel for steep ground.'],
 ['Reed pen','knife wood lap,spring rope,fly wood,-,pen wood lap,tracer rope',4,'A bow and flywheel for copying letters.'],
 ['Stamper','arch wood,drum ore,low wood,-,stamp iron,-',5,'Try a heavier weight to see where the frame gives.'],
 ['Winnower','yoke wood,sail cloth,high wood,-,fan cloth,pad cloth',6,'Fast, broad and very light.'],
 ['Field drill','rail wood,crank wood,-,-,seed wood,-',7,'The same mounting as a winch. Use on level soil.'],
 ['Sun lamp','knife wood,sun gem,clock wood,-,mirror gem,star gem',8,'A flashing signal. Gives its own light.'],
 ['Night carriage','folded wood,pulse gem,brace wood,high iron,wheel iron,-',9,'A reversed bearing that never seems to tire.']
]

