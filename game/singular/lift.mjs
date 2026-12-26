import {flights,hands,tide,start,signed,flying,result,orders,fly} from './tide.mjs'
export const bay={
  singularLift:{name:'Under the stalls',links:[],desc:'Set into the slope of the auditorium is a freight lift. Beyond the iron gate you look straight down the gravity well. The picture is playing on both sides of the screen.'},
  singularWell:{name:'The Sump',links:[],desc:'Far above you, under the seats, a band of light the width of a door. Beneath you the place where all directions go down.'},
}
export const freight={
  singularKey:{name:'Freight key',desc:'For opening gates in deep gravity. The bow admits an entire wrist.',slot:'offhand',traits:{might:2,haul:2},tags:'key metal brass',value:20},
  singularPost:{name:'Correspondence gloves',desc:'One writes the question. The other rests lightly on the paper until an answer comes.',slot:'hand',traits:{heart:2,speech:2},tags:'cloth silk',value:21},
  singularBell:{name:'School bus bell',desc:'A treacherous little thing that rings well before the driver hears the danger.',slot:'charm',traits:{speed:2,sight:2},tags:'metal bell instrument',value:22},
  singularWhale:{name:'The fourth note',desc:'Hum it to remember what it was like to have an ocean about you.',slot:'charm',traits:{sail:3,spirit:2},tags:'music water',value:25},
  singularType:{name:'Ingot hand press',desc:'Sets a million people in an inch of paper. The type has very good hearing.',slot:'tool',traits:{craft:2,focus:2},tags:'metal tool art',value:30},
}
const beat=s=>s.beat+1+' · tide '+signed(tide(s))
const canHire=(f,k,c)=>k==='none'||(k==='outside'?c.done('outside:umbra'):f.reels[k]?.won)
const count=f=>Object.keys(f.landed).length
export const silvers=f=>Object.values(f.landed).filter(x=>x.silver).length
const available=(f,k)=>k==='shift'||f.landed.shift&&(k!=='town'||count(f)>=3)
const row=(p,i,g)=>g.crew[i][0]+(i===g.dead?' (empty)':'')+' · '+(flying(p)?'radius '+p.h+' · speed '+signed(p.v):p.h?'out':'under')
const stamp=p=>p.h===12?'out':p.h===0?'under':p.h+' ('+signed(p.v)+')'
const nextText=(s,flight)=>{
  const {next,notes}=flight
  return [next.ships.flatMap((p,i)=>flying(s.ships[i])?[stamp(p)]:[]).join(' / '),...notes].join(' · ')
}
function setup(c,k){
  const f=c.f
  f.flight={id:k,frames:[start(flights[k],f.hand)]}
  c.move('singularWell')
  c.log(flights[k].lead)
}
export function seat(c,add){
  const f=c.f
  if(!f.shadow){
    add('shadow','Look under the seats',{hours:0,group:'The night shift',input:{label:'A name for your understudy',initial:'Skip',limit:25}},name=>{
      f.shadow=name||'Skip'
      f.hand='bus'
      const track=f.firstPrint?'“'+f.firstPrint+'.” It has learned the steps of your first print by heart.':'It has been practising the way you sit.'
      c.log('Your shadow is having a smoke under the seats. '+track+' When you give it a name it gets up and offers you a cigarette.')
      c.log('“Call me '+f.shadow+', then. We do the black bits. Where do you think we go when the lights come up?” A trapdoor heaves open. Down below you can hear a brass band playing faster and faster.')
      c.mark('understudy','Gave a shadow a speaking part')
      c.move('singularLift')
    })
  }else add('lift','Go down to the freight lift',{group:'The night shift',hours:0,hint:count(f)+'/5 flights home. '+silvers(f)+' silver prints.'},()=>c.move('singularLift'))
}
export function liftScene(c){
  const f=c.f
  if(c.at==='singularLift'){
    const hand=hands[f.hand]
    return [
      f.shadow+' chalks the board. '+count(f)+' of 5 flights home. '+(count(f)<3?'Three open the city run.':f.landed.town?'Ingot shines through the floor.':'The streets are ready.'),
      hand[0]+' · '+hand[1],
      silvers(f)+' silver prints. '+(silvers(f)>=2?'Reverse a print at any cutting bench.':'Fly solo twice on different runs to reverse prints in the cinema.'),
      f.flight?'Paused · '+flights[f.flight.id].title+'. Resume or abandon this take.':'A flight is a rehearsal until you open the gate. Retry freely.',
    ].join('\n\n')
  }
  const g=flights[f.flight.id],s=f.flight.frames.at(-1),end=result(g,s)
  return [
    g.title+' · '+(end?(end==='safe'?'All clear':end):'Beat '+beat(s)+' · '+(g.steps-s.beat)+' left')+' · rockets '+s.bolts,
    s.ships.map((a,i)=>row(a,i,g)).join('\n')+(g.stops?'\nStops left · '+(s.stops.join(' & ')||'all aboard'):''),
    g.rule,
    end?'':('A → B takes 2 speed from A and gives it to B. Rockets add 2. Then tide (−1 on even beats) alters every speed. Add speed to radius. Out at 12, lost at 0.'),
    end?'':(hands[s.hand][0]+(s.used?' · spent':' · '+hands[s.hand][1])),
    f.flight.hint?g.hint:'',
  ].filter(Boolean).join('\n\n')
}
function finish(c,g,s){
  const f=c.f,k=f.flight.id,solo=s.hand==='none',before=silvers(f)
  const run=f.landed[k]
  if(!run){
    f.landed[k]={best:s.beat,silver:solo}
    c.give(g.gift);c.xp('heart',2)
    c.log(g.win)
    c.log('A gift for the pilot · '+freight[g.gift].name+'.')
    c.mark(k,'Brought the night shift out · '+g.title)
    if(k==='shift')c.log('“I made this in my spare time.” '+f.shadow+' rolls up a corner of the sky and shows you a strip of little holes of different shapes. “There’s another country outside it.”')
  }else{
    run.best=Math.min(run.best,s.beat)
    run.silver||=solo
    c.log('The audience loves a safe landing. They have brought bags of rice to throw at the screen.')
  }
  if(silvers(f)>before)c.log('A silver print.'+(before===1?' The cutting bench can now run a print in reverse.':''))
  if(silvers(f)===5)c.mark('pilot','Flew the whole city single-handed')
  f.flight=null;c.move('singularLift')
}
export function liftActions(c,add){
  const f=c.f
  if(c.at==='singularLift'){
    if(f.flight){
      add('resume','Resume '+flights[f.flight.id].title,{hours:0},()=>c.move('singularWell'))
      add('scrap','Abandon this flight',{hours:0,hint:'Discards only this rehearsal.'},()=>{
        f.flight=null;c.log('The hands on the dial wind back to zero.')
      })
    }else{
      for(const [k,g] of Object.entries(flights))if(available(f,k)){
        const run=f.landed[k]
        add('fly'+k,g.title+(run?.silver?' · silver':run?' · landed':''),{hours:0,group:'Flights',hint:g.rule+(run?' Best · '+run.best+' beats.':'')},()=>setup(c,k))
      }
      for(const [k,[name,hint]] of Object.entries(hands))if(f.hand!==k&&canHire(f,k,c))
        add('hire'+k,name,{hours:0,group:'Change crew',hint},()=>{
          f.hand=k;c.log(name+' · '+hint)
        })
    }
    add('stalls','Go up to the stalls',{group:'Lift',hours:0},()=>c.move('singularHouse'))
    return
  }
  const {frames,id}=f.flight,s=frames.at(-1),g=flights[id]
  const status=result(g,s)
  if(status==='safe')add('open','Open the gate',{hint:'Commit this landing and return to the lift.'},()=>finish(c,g,s))
  if(!status){
    const group='Landings · '+s.ships.flatMap((a,i)=>flying(a)?[g.crew[i][0]]:[]).join(' / ')
    for(const [cmd,label] of orders(g,s)){
      const flight=fly(g,s,cmd)
      const text=nextText(s,flight),end=result(g,flight.next)
      const report=text+(end?' · '+(end==='safe'?'clear':end):'')
      add(cmd,label,{group:cmd[0]==='k'||cmd==='drift'?group:'Special moves · same order',hint:report,hours:0},()=>{
        frames.push(flight.next)
        c.log(label+' · '+report)
      })
    }
  }
  const control='Rehearsal'
  if(s.beat){
    add('undo','Undo a beat',{group:control,hours:0},()=>{
      frames.pop();c.log('A sharp breath in. Every skiff falls back into place.')
    })
    add('retry','Start this flight again',{group:control,hours:0},()=>setup(c,id))
  }
  if(!f.flight.hint)add('pilot','Ask '+f.shadow+' for a line',{group:control,hours:0},()=>{
    f.flight.hint=true;c.log(g.hint)
  })
  add('pauseFlight','Pause at the lift',{group:control,hours:0},()=>c.move('singularLift'))
}
