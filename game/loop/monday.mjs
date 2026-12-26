import {services,open} from './services.mjs'
import {orders,call,dispatch,running,codeFor} from './rail.mjs'
import {branch,staff,personnel,staffScene} from './staff.mjs'
import {dinnerScene,reserve,dinner,direct} from './dining.mjs'

export const mondayPlaces={
  loopBoard:{name:'Big Monday',links:[],desc:'The board says LITTLE SUNDAY when read from the other platform. On this side, all the people from the days you didn’t keep are waiting for the next train.'},
  loopCab:{name:'The glass railway',links:[],desc:'Red runs from 0 to 8 and white from 8 to 0. Trains have to meet on a siding to pass. A fast train goes two stops for one coal. Only stops at the end of a beat count for calls.'},
  loopHall:{name:'The other waiting room',links:['loopBoard'],desc:'Six rows of empty chairs and a round hole in the wall where a clock would ordinarily go. In the last row a person wearing your coat has fallen asleep.'}
}
export const mondayItems={
  loopCloth:{name:'Tablecloth of the missing guests',slot:'back',tags:'textile linen',traits:{heart:2,warmth:2},desc:'Six place settings, each with a tiny embroidered guest.'},
  loopHat:{name:'Off-duty helmet',slot:'head',tags:'brass metal uniform',traits:{guard:2,speed:1},desc:'The folded minute sits under the brim like a small dry leaf.'},
  loopPlate:{name:'Guard’s speaking plate',slot:'offhand',tags:'brass metal tool',traits:{speech:2,focus:2},desc:'When you call down the tube the person at the other end can do your voice exactly.'},
  loopButton:{name:'Two-sided coat button',slot:'charm',tags:'brass uniform',traits:{guile:2,luck:2},desc:'An excellent alibi. Your coat was elsewhere at the time.'}
}
function station(){
  return {runs:{},name:'Monday',orders:[],cab:'',passenger:'',lines:[],parcel:false,print:'',use:true,pane:'',week:0,verdict:'',wait:0}
}
export function stampSunday(f){
  const m=f.monday??=station()
  m.orders=[]
  if(!m.print)m.print=codeFor(f.log)
}
const total=m=>Object.keys(m.runs).length
const extras=m=>Object.values(m.runs).filter(n=>n===2).length
function fresh(c){
  // Make a path in two halves with a known meeting, then remove information.
  // A legal ordinary solution survives even if the entire crew moves away.
  const p=2+c.rand(5),a=[],seen=[],coal=[]
  function half(r,w){
    while(r||w){
      const choices=[]
      if(r&&w)choices.push('B','B','B')
      if(r>w&&w)choices.push('F','F')
      if(w>r&&r)choices.push('G','G')
      if(r>=w)choices.push('R')
      if(w>=r)choices.push('W')
      const k=c.pick(choices),[u,v]=orders[k]
      if(u===2||v===2)coal.push(k)
      a.push(k);r-=u;w-=v
    }
  }
  half(p-1,7-p)
  const meet=a.length+1
  a.push('B');half(8-p,p)
  let r=0,w=8
  for(const k of a){
    r+=orders[k][0];w-=orders[k][1];seen.push({R:r,W:w})
  }
  const stops=[1,meet-1,meet+1,a.length-1]
  const calls=stops.filter((b,i)=>stops.indexOf(b)===i).map(b=>{
    const k=c.pick(['R','W'])
    return [b,k,seen[b-1][k]]
  })
  const name=c.pick(['The eclipse special','Night jars','Wormwood fair','Milk for winter','The orphaned minutes','Down from the moon'])
  const moving=Array.from({length:a.length},(_,i)=>i+1===meet?p:2+c.rand(5))
  return {name,calls,bonus:[meet,'M',p],max:a.length,moving,coal:coal.length,
    lead:'A fresh sheet of tissue. In the corner, the tear where an old timetable has pushed through.',
    rider:'The station dog climbs up onto the footplate and takes over the speaking tube.',
    end:'The last of the odd hours goes on its way. The guard shuts the book with both hands.'}
}
function begin(c,id){
  const f=c.f,m=f.monday,cab=m.cab,job=services[id]||m.daily
  const tape=(m.use?m.print:'').padEnd(job.max,'·').split('')
  if(cab==='fig'||cab==='edie'||cab==='venn')for(let i=cab==='fig'?0:1;i<job.max;i+=2)tape[i]={fig:'F',edie:'H',venn:'P'}[cab]
  const kit={fuel:cab==='ro'?2:0,wire:cab==='ivo'||m.parcel||!!m.parole,double:cab==='vera'||c.done('continuum:thread')}
  f.rail={id,job,kit,tape:tape.every(v=>v==='·')?'':tape.join(''),word:''}
  c.move('loopCab');c.log(job.lead)
}
function accept(c,run,q){
  const f=c.f,m=f.monday,id=run.id,first=!m.runs[id],star=q.star&&m.runs[id]!==2
  f.rail=null;c.move('loopBoard')
  if(id==='daily'){
    const fee=q.star?9:5;m.week++;m.daily=null
    c.give('coin',fee);c.xp('craft')
    c.log(run.job.end+' Pay for the shift — '+fee+' coin.')
    if(q.star)dinner(c,m)
    else if(f.bistro.guests.length===2)c.log('The dining car passes empty. Your reservation stands for the next timetable.')
    return
  }
  if(first){
    m.runs[id]=1;c.log(run.job.end);c.xp('lore',1);c.give('coin',4)
    if(id==='first'){
      c.mark('express','Ran the first service to Big Monday')
      c.log('The other waiting room takes new staff. Your first pay is four coin. At Twelve Towers the guard can lend two spans of yesterday to the people on the thread.')
    }
    if(id==='last'){
      c.mark('release','Ran a railway through the execution order')
      c.log('The clerk of the court will hear you in the other waiting room. On the board a new line of departures has appeared.')
    }
    if(staff[id])c.log(staff[id].name+' is waiting for a posting. Four coin for the crew.')
  }
  if(star){
    m.runs[id]=2;c.give('coin',2);c.log(run.job.extra+' Extra fare — 2 coin.')
    if(extras(m)===8){
      c.mark('everySeat','Found the last passenger on every lost service')
      c.give('loopPlate');c.log('Vera unscrews the speaking plate and gives it a final polish before putting it in your hand.')
    }
  }
  if(!first&&!star)c.log('The clock insists the fare has already been paid. The extra passenger is still waiting.')
}
function strip(c,add){
  const f=c.f,m=f.monday
  const wire=c.state.flags.continuum?.braid
  if(wire)add('printO','Copy Vera’s strip · '+wire,{hours:0,hint:'Replace the current strip with the first twelve stitches from the flat country.'},()=>{
    m.print=wire;m.use=true;c.log('The new strip feeds in. The engine driver shivers at the sensation of a new direction.')
  })
  const tapes=f.tapes.map(t=>[t.day,codeFor(t.moves)])
  if(!f.end&&f.log?.length)tapes.push([f.day,codeFor(f.log)])
  for(const [day,word] of tapes)add('print'+day,'Copy day '+day+' · '+word,{hours:0,hint:'Replace the driver’s strip. No change to the Sunday recording.'},()=>{
    m.print=word;m.use=true
    c.log('A slip of carbon paper comes back with a route burnt through it. '+word+'.')
  })
  if(m.print)add('useStrip',m.use?'Turn off the extra driver':'Play the Sunday strip',{hours:0},()=>{
    m.use=!m.use;c.log(m.use?'The paper wheels begin to turn.':'You put one hand on the drum.')
  })
  add('clip','Close the punch',{hours:0},()=>{m.pane='';c.log('You fold the tissue into the cardboard cover.')})
}
function review(c,add){
  const f=c.f,m=f.monday
  if(m.pane==='strip')return strip(c,add)
  if(f.rail){
    add('backCab','Resume '+f.rail.job.name,{hours:0},()=>{
      c.move('loopCab');c.log('The levers have kept the heat of your hands.')
    })
    return
  }
  for(const [id,a] of Object.entries(services))if(open(m,id)&&m.runs[id]!==2){
    add('run'+id,a.name+(m.runs[id]?' · extra left':''),{group:'Undelivered days',hours:0,hint:a.max+' beats · '+a.calls.map(call).join(', ')+'. '+a.lead},()=>begin(c,id))
  }
  if(m.runs.last){
    if(!m.daily)add('nextService','Draw a fresh timetable',{group:'Odd hours',hint:'Earn 5 coin or 9 with the extra passenger.'},()=>{
      m.daily=fresh(c);c.log('The machine coughs up a fresh timetable. '+m.daily.name+'.')
    })
    else add('railDaily','Run '+m.daily.name,{hours:0,group:'Odd hours'},()=>begin(c,'daily'))
  }
  add('punchOffice','Inspect the driver’s strip',{hours:0,hint:'Print a different Sunday for extra help, or turn it off.'},()=>{
    m.pane='strip';c.log('There are as many little holes in the paper as there are in your hand.')
  })
}
function identity(c,add){
  const f=c.f,m=f.monday
  if(!m.runs.first)return
  if(!m.signed)add('callSelf','Ask how to address your double',{hours:0,input:{label:'Their new name',initial:'Monday',limit:30}},s=>{
    m.name=s||'Monday';m.signed=true;c.log('“'+m.name+'.” The name sounds unfamiliar without a day and an hour tacked on. You write it in your other hand so it will look like somebody else has signed.')
  })
  if(m.runs.vera&&c.state.bag.continuumParcel&&!m.parcel)add('guardMail','Deliver the guard’s parcel',{cost:{continuumParcel:1},hint:'Give every train one spare line. Open a new drawing in the flat country at Twelve Towers.'},()=>{
    m.parcel=true;c.mark('parcel','Took a country out of a brown paper parcel')
    c.log('Somebody has sent Vera the street where she grew up. She holds one end against the old photograph and looks a very long time before laying it between the rails. “There. Now we have a way round.” O has a letter for you in the flat country.')
  })
  if(!m.runs.last||m.verdict)return
  const group='Who owns yesterday?'
  add('doubleDay','Register two full citizens',{group,hint:'Permanent. Let your double run relief shifts here every day. Costs one ink.',cost:{ink:1}},()=>{
    m.verdict='free';c.mark('citizen','Made a second citizen of yesterday')
    c.log('You sign twice, once with each hand. '+m.name+' looks past the clerk to the daylight coming in over the top of the door. “I shall begin,” they say, “by buying a quite different coat.”')
  })
  add('doubleNight','Share one name and alternate nights',{group,hint:'Permanent. Wear the button of your double. They can relieve the guard on one branch.'},()=>{
    m.verdict='night';c.mark('night','Took it in turns to be one person');c.give('loopButton')
    c.log('“What if I do something you don’t like?” you ask. '+m.name+' reaches over and does up a button on your coat. “Then I’ll get up in the morning and apologise.”')
  })
  if(m.runs.last===2)add('doubleRetire','Spend the folded minute together',{group,hint:'Permanent. Retire your double. Take the helmet and keep a permanent spare line on the railway.'},()=>{
    m.verdict='retire';m.parole=true;c.give('loopHat');c.mark('minute','Spent a lifetime in a minute of leave')
    c.log('On the far side of the fold there is an empty cottage and a row of beans. Each morning you come close to telling '+m.name+' that it is time to go back. When at last you manage it the beans have gone wild and the day has nearly gone. You come out alone, wearing their hat.')
  })
}
function relief(c,add){
  const f=c.f,m=f.monday
  if(m.verdict==='free'&&c.hour>=m.wait)add('payroll','Work the relief shift with '+m.name,{hours:2,hint:'6 coin and a spare ink. Once in 24 hours.'},()=>{
    m.wait=c.hour+24;c.give('coin',6);c.give('ink')
    c.log('You work opposite sides of the counter. At the end of the shift you swap over to make quite sure the books balance. Six coin and a little ink.')
  })
  if(m.verdict==='night'&&!m.changed&&m.lines.length)for(const k of m.lines)add('relieve'+k,'Relieve '+staff[k].name,{group:'One night shift',hint:'Keep the branch open and bring them back to the crew. Once only. No new supper invitations for them.',disabled:f.bistro.guests.includes(k)?'They have a dinner reservation.':''},()=>{
    m.changed=k;c.log(m.name+' takes the midnight train. '+staff[k].name+' can return to the footplate.')
  })
}
export function mondayScene(c){
  const f=c.f,m=f.monday
  if(!m)return
  if(c.at==='loopCab'&&f.rail)return running(f.rail)
  if(c.at==='loopHall')return staffScene(c)+'\n\n'+(m.runs.last&&!m.verdict?'An order for one execution. Two names. Decide whose day this was.':m.runs.first?'The clerk has filed your double under '+m.name+'.':'Run the first service for the clerk.')+' '+dinnerScene(c,m)
  if(c.at!=='loopBoard')return
  if(m.pane==='strip')return 'A copied Sunday plays once per service. Walking gives a free fast step (F), a job opens a siding at any stop (P), a wait lifts a platform closure (H). The footplate worker replaces these on their own beats. Copy a strip before accepting Sunday or keep the day you accepted.\n\n'+
    (m.print?'Printed — '+m.print+(m.use?' active.':' off.'):'No strip. You can dispatch without one.')
  return total(m)+'/8 services · '+extras(m)+' extra passengers · '+m.week+' odd shifts. '+
    (!m.runs.first?'Run the first trains to meet your double.':!m.runs.fig&&!m.runs.ivo?'Bring back the runner or the fitter to reach the ward.':!m.runs.last?'The ward, the melon and the paper guard lead to the last strip.':'Odd hours available. Visit the other waiting room.')+
    (m.cab?' Footplate — '+staff[m.cab].name+'.':'')+(m.parcel||m.parole?' A spare line catches the first collision.':'')+(f.bistro.guests.length===2?' '+dinnerScene(c,m):'')
}
export function monday(c,add){
  const f=c.f,m=f.monday
  if(c.at==='clock'&&(m||f.day||c.state.bag.continuumTicket)){
    add('monday',m?'Return to Big Monday':'Read the reverse of the Sunday sign',{hint:'Dispatch the abandoned days on a second railway. Little Sunday waits.'},()=>{
      f.monday??=station();c.move('loopBoard')
      c.log(c.state.bag.continuumTicket?'The torn corner of your timetable fits exactly. On the far side a guard is trying to glue her face back on.':'On the back of the sign a child has written BIG MONDAY. The child has also drawn a door. The handle works.')
    })
  }
  if(!m)return
  if(c.at==='loopCab'){
    if(f.rail)dispatch(c,add,f.rail,accept)
    add('pauseMonday','Return to the board',{hours:0,hint:'Keep this timetable and your exact place.'},()=>{
      c.move('loopBoard');c.log('You pull the glass cover over the handles.')
    })
  }
  if(c.at==='loopBoard'){
    review(c,add)
    if(c.done('continuum:dispatch')&&c.items.continuumFloss)add('toStreet','Take the train to the flat country',{group:'Travel'},()=>{
      c.move('continuumField');c.log('The last carriage narrows until all you can see of it is the guard’s face.')
    })
    add('leaveMonday','Leave for the Meridian',{group:'Travel',hours:0},()=>{
      c.move('clock');c.log('The front of the sign faces you again.')
    })
  }
  if(c.at==='loopHall'){
    reserve(c,add,m)
    if(!f.bistro.dining){identity(c,add);relief(c,add);personnel(c,add)}
  }
  if(m.lines.length||m.passenger)branch(c,add)
  if(f.bistro.direct.length)direct(c,add,m)
}
