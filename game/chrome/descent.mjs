import {jobs,crew} from './jobs.mjs'

// Cars are numbered from the tail. Positive = mountain side, negative = air.
const line=[
  {name:'First freight',end:9,limit:11,loads:[1,-3,5,-7],hot:[2,-4,6,-8],
    story:'Ten’s father is on the first car with six hundred people who invented a better way to hold a spoon. Pull the silver ripcord as you pass. The flatbed catches the sleepers.'},
  {name:'Night freight',end:12,limit:12,loads:[-2,-5,6,8,-11],hot:[1,4,-6,7,-9,-10],
    story:'Sid hears the whistle of the relief shift. The company kept a reserve of left-handed gestures in case of a war. The drivers have gone home. Halfway down, the train begins to overtake itself.'},
  {name:'The returning dead',end:14,limit:13,loads:[2,-3,-6,9,-11,13],hot:[2,4,-6,-8,9,-10,12,13],
    story:'The KNEE OF TOMORROW exhibit has been stolen by its own exhibits. They intend to bring every car back up the mountain on the wrong track. Get them off before the two trains meet.'}
]
const side=b=>b<0?'air':'rock'
const landing=(p,b)=>p+' '+side(b)
const car=p=>landing(Math.abs(p),p)
const codes={
  glide:['Coast',1,0,-2,false],
  weave:['Cross under',1,2,0,false],
  snag:['Ripcord',1,0,1,true],
  stall:['Hang back',0,2,-1,true],
  jet:['Redline',2,0,2,false],
  N:['Wall ride',1,1,0,true],
  S:['Swing out',1,-1,0,true],
  E:['Long reach',2,0,0,true],
  W:['Slingshot',2,2,-1,true],
  F:['Paper hinge',1,2,-1,true],
  '.':['Drift',1,0,-2,true],
}
const series=['spoons','southpaw','tomorrow']
const people=[
 ['Ten’s father','the six hundred lovers of soup','the children who perfected crawling','the beanbag champions'],
 ['a one-armed goalie','seventy left-handed barbers','the block printers','the grandmothers of southpaw boxing','the military tailors'],
 ['a new way of lifting a baby','a waiter with four perfect arms','the slowest woman on television','the conjoined ballerinas','a dentist’s steady hand','the inventor of tomorrow’s double take']
]
const reactions=[
 ['He has swallowed the spoon for safekeeping. He tries to tell Ten through furious gestures. “I KNOW,” she says. “I CAN SEE.”',
  'The flatbed sinks a foot lower on its tyres. The first question from the rescued town is about the time. They’re afraid they’ve missed lunch.',
  'The children, now in their late forties, go under the seats to make room.','They land in a pyramid. The topmost man tosses a bag of rice clean into your pocket.'],
 ['She drops a white glove. It blows up the road like a startled hen.','Behind you all the bike mirrors fill with foam.','One tumbles off the flatbed. His apprentice catches him by the ink-black thumb.',
 'Ten gets a black eye before anybody knows which way is up. “Still got it, Auntie.”','From the side window of the cab a forest of tape measures waves goodbye.'],
 ['Ten shows the man how to hold his own head up. He is considerably heavier than he remembers.','Now there are four extra hands on the wheel. Sid bites one.',
 'You come away with her coat. Ramona goes back for the rest of her.','“Oh, good,” says one. “We thought there might be a turnstile.”',
 'A steel case opens. Five immaculate fingers do a little dance in the wind.','He takes one look at you, two looks at his torn cuffs, then three at the moon below the wheels.']
]
export function difficulty(f){
  const claims=Object.values(f.films).reduce((sum,m)=>sum+m.debt,0)
  return Math.min(2,claims)
}
function start(c,num,id){
  const f=c.f, film=f.films[id], job=line[num]
  const cap=job.limit+(f.films.nerve.star?1:0)+(c.state.bag.maskWatch?1:0)
  f.ride={num,id,moves:film.tapes.slice(),beat:0,p:0,b:1,heat:difficulty(f),cap,limit:5+Number(!!f.films.rain?.star)+Number(c.trait('fire')>=2),hooked:[],brake:false}
  c.log(job.story+'\n\nRamona bays like a dog and goes over the edge. A moment later, upside down, you follow.')
}
function motion(r,i){
  const t=r.moves[i]||'.'
  return t[r.beat%t.length]
}
function advance(r,key){
  const job=line[r.num], [,speed,turn,heat,grab]=codes[key]
  const b=turn===2?-r.b:turn||r.b, p=Math.min(job.end,r.p+speed), i=job.loads.indexOf(p*b)
  const fire=job.hot.includes(p*b), load=i>=0&&!r.hooked.includes(i)
  const h=Math.max(0,r.heat+heat)+(fire?2:0)
  return {p,b,h,i,load,save:load&&grab,fire,over:h>r.limit,late:p<job.end&&r.beat+1>=r.cap}
}
function status(c,m){
  const r=c.f.ride
  return landing(m.p,m.b)+' · heat '+m.h+'/'+r.limit+(m.fire?' (jet)':'')+(m.over?' · forced off':m.late?' · out of time':
    m.load?(m.save?' · lift ':' · MISS ')+(c.f.saved[r.num].includes(m.i)?'empty bed of ':'')+people[r.num][m.i]:'')
}
function resolve(c,key){
  const f=c.f, r=f.ride, job=line[r.num], m=advance(r,key)
  r.beat++;r.p=m.p;r.b=m.b;r.heat=m.h
  if(m.over){
    f.ride=null;c.log('The seat splinters into black petals. Sid pulls you clear. The train runs again every night. No change to your record.');return
  }
  if(m.save){
    r.hooked.push(m.i)
    c.log(f.saved[r.num].includes(m.i)?'An empty bed comes away from the train. The impression of '+people[r.num][m.i]+' remains in the blanket.':reactions[r.num][m.i])
  }
  else c.log(codes[key][0]+' · '+status(c,m)+'.')
  if(r.p<job.end&&r.beat<r.cap)return
  f.ride=null
  if(r.p<job.end){c.log('Into the catch net. Your hands go numb, then sting. The sleepers drift back to their tanks. Get to car '+job.end+' to bank a run.');return}
  const prior=f.saved[r.num], fresh=r.hooked.filter(i=>!prior.includes(i))
  prior.push(...fresh)
  if(fresh.length){c.give('coin',fresh.length*2);c.xp('craft',2)}
  c.log('At the end of the rail a public swimming pool rushes up at you. You break the surface to the sound of applause. '+fresh.length+' new loads home. '+prior.length+' of '+job.loads.length+' safe on this train. Empty beds leave their impressions on the next ride.')
  if(prior.length===job.loads.length&&fresh.length){
    c.mark(series[r.num],job.name+' · every bed empty')
    c.log(['The whole town goes downstairs for soup. Ten leaves her father’s bowl on a hot brick and grips his hand under the table. “Funny thing,” he says. “All that practice. Can’t remember which end goes in.”',
      'The tailors turn all the uniform pockets inside out. In the highest one they find a third timetable. A freight of gestures so new nobody has even made them yet.',
      'The exhibit lets out early. For the first time in years tomorrow is wide open. The waiters push the tables right out into the street.'][r.num])
    if(r.num===2)c.give('chromeHands')
  }
  if(r.hooked.length===job.loads.length&&!f.perfect.includes(r.num)){
    f.perfect.push(r.num);c.give('gem')
    c.log('A whole freight in one pass. Ramona pops a diamond out of a headlamp for you.')
    if(f.perfect.length===3){c.mark('sweep','Cleared all three trains in single passes');c.give('chromeBike')}
  }
}
export function ridingScene(c){
  const f=c.f,r=f.ride
  if(!r)return 'The road goes down the front of the kneecap in a single drop. Motorcycles wait in slots like black pills in a blister pack.\n\nReach the engine to keep your rescues. Bring a film. Each track loops separately, lending you a free stunt on every beat. Claims start you at '+difficulty(f)+' heat. The exchange brake buys a beat, blackout tape raises heat capacity.\n\n'+line.map((j,i)=>j.name+' · '+f.saved[i].length+'/'+j.loads.length+(f.perfect.includes(i)?' · single pass':'')).join('   /   ')
  const j=line[r.num], seats=j.loads.map((a,i)=>r.hooked.includes(i)?'':car(a)+(Math.abs(a)<r.p?' (passed)':f.saved[r.num].includes(i)?' (empty)':'')).filter(Boolean)
  return j.name+' · car '+r.p+' of '+j.end+', '+side(r.b)+' side · heat '+r.heat+'/'+r.limit+' · '+(r.cap-r.beat)+' beats left.\n\nRipcords — '+(seats.join(', ')||'clear')+'. Jets add 2 heat on landing — '+j.hot.map(car).join(', ')+'.\n\nLand on the right side with a grab to make a rescue. Hang back switches sides on the same car with a grab. Get to the engine in time. Empty beds still count for a single pass.\n\n'+r.moves.map((t,i)=>crew[i]+' '+(t||'.')+' → '+codes[motion(r,i)][0]).join(' · ')
}
export function downhill(c,add){
  const f=c.f,r=f.ride
  if(!r){
    if(f.route===null){
      line.forEach((j,i)=>{
        if(i&&!f.saved[i-1].length)return
        add('rail'+i,j.name,{hours:0,hint:j.story},()=>{f.route=i;c.log(j.story)})
      })
    }else{
      for(const [id,m] of Object.entries(f.films))add('play'+id,'Ride with '+jobs[id].title,{hint:m.tapes.map(t=>t||'.').join(' / ')+'. E leaps two, N takes rock, S takes air, W leaps across, a pause cools.'+(id==='shadow'?' F switches sides and cools.':'')+' All grab. Starts '+line[f.route].name+'.'},()=>{
        start(c,f.route,id);f.route=null
      })
      add('other','Change train',{hours:0},()=>{f.route=null;c.log('You let the freight go by.')})
    }
    return
  }
  function option(id,key,label,group){
    const m=advance(r,key)
    const note=m.over?' · forced off':m.late?' · out of time':m.save?' · lift':m.load?' · miss':''
    add(id,label+' → '+landing(m.p,m.b)+note,{hours:0,group,hint:status(c,m)},()=>resolve(c,key))
  }
  for(const k of ['glide','weave','snag','stall','jet'])option(k,k,codes[k][0]+(codes[k][4]?' · grab':''),'Throttle')
  r.moves.forEach((t,i)=>{const key=motion(r,i);option('echo'+i,key,crew[i]+' · '+codes[key][0],'Film · all grab')})
  if(f.films.dentist?.star&&!r.brake)add('kiss','Blow a kiss',{hours:0,hint:'Vent all heat once this run. No beat.'},()=>{r.heat=0;r.brake=true;c.log('The mouth spits a violet flare. Frost forms on your visor.')})
  add('off','Bail out',{hours:0,hint:'Lose this run only.'},()=>{f.ride=null;c.log('Sid leans over and plucks you off the road by the collar.')})
}
