// Passenger records are [name, from, to, ready, due, seats, bench]. Routes
// are chosen at departure. No clock, relationship or tide changes mid-plan.
import {move,menu,bond,ward,stable,understands} from './town.mjs'
import {companion} from './faces.mjs'
const stops={
 H:'Eight Doors',K:'Rope Kitchen',B:'Far Berths',C:'Four Benches',P:'Song House',A:'Saint Even’s',X:'Basket End'
}
const loop='HKBCPA'
const cross=['HC','KA','BP']
const route=['Court drain','Kitchen stair','Printers’ pipe']
const issues=[
 ['The grandfather','Nel’s father Olan went down with the street years ago. His granddaughter wants to take him out of the well and show him how tall she is. They each think the other will be at the Far Berths first.',
  [['Olan','H','B',0,3,1,'table'],['Arra and Nel','K','B',1,3,2,'hand'],['Deck lamps','H','A',0,3,1,'lamp'],['Salt buyer','C','P',2,6,1,'keel'],['Musicians','B','H',4,8,2,'table']],
  'Get Olan and Arra to the berths together on time. They must arrive on the same bell.',
  'Arra takes hold of him just above the knee. “He’s very short,” she tells Nel in the tone of someone who has discovered a point of law. She takes her grandfather off to show him the great ships.',
  'The child runs the length of the berth and sees only the backs of strangers. By the time the family is together again the fleet is gone and they have the walk home to make conversation.'],
 ['A red rope','A cable has stretched to the diameter of a straw in the freight well. The hand on the morning hoist will not have time to stop it without a warning. The new crew at the mill speak neither of the languages of trade.',
  [['Warning bell','P','B',0,6,2,'hand'],['Interpreter','A','B',2,6,1,'lamp'],['Shift boys','H','K',0,4,2,'table'],['Cable seller','C','H',3,8,1,'keel'],['Wire coil','H','P',0,2,1,'hand']],
  'Get the warning bell and an interpreter to the berths on time. An established union can warn the crew without an interpreter.',
  'The morning crew take their hands off the winch. In the quiet a sparrow lands on the cable. Under its weight, with a sound like barley in a pan, the three remaining strands spit apart.',
  'The new men stand and watch the hoist wind itself into a knot. The well shuts for repairs. At the hearing the boys lay their hands side by side on the bench to show that nobody lost a finger.'],
 ['All who live here','The council is counting heads below the water. On paper the old street is still entitled to a single voice. Everyone there was born in the district except the one person who has ever been to a meeting.',
  [['Mery the diver','H','C',0,4,1,'table'],['Six squabbling cousins','K','C',1,6,2,'hand'],['Minute book','P','C',2,6,1,'keel'],['Toma’s proxy','A','C',0,5,1,'lamp'],['Pears for the chair','H','C',0,3,1,'keel']],
  'Deliver the diver and two more groups to court on time. A seat law reduces the extra groups to one.',
  'Mery takes the whole bowl of pears with her to the bench and passes it along without eating one. The members vote to seat a street, an entirely new class of voter. The bell at the well is to be rung whenever a count is called.',
  'They hear Mery from the gallery. The street will be a guest of the benches for a year. The clerk asks how many chairs to bring up and is told, with some difficulty, that a guest is singular.'],
 ['An inside room','A girl who was born under the sea can’t sleep through the sound of the wind. Her mother has asked for the air cupboard to be furnished as a bedroom for anyone who finds the upper country too loud.',
  [['Curtains','P','H',1,5,1,'table'],['Glass bed','B','H',0,7,2,'hand'],['Night nurse','A','H',4,8,1,'lamp'],['Oil crate','K','A',2,6,2,'keel'],['Child','H','P',0,3,1,'lamp']],
  'Bring curtains, a bed and a nurse back to the well on time. If the hospital has the inshore ward it sends its own nurse.',
  'They remember to turn the bed so the girl can see the light of the ferry. You come down to visit on a quiet afternoon and find three other children asleep with her.',
  'They put the girl in the little cupboard under the stairs at the Eight Doors and hang up a curtain across it. She asks them to leave a small gap so she can see people’s feet go up and down.']
]
const skyRun=['A rope in the clouds','Sarra has worked an old trick with two pails of water. When she lets one fall, somewhere in the upper town of Twelve Towers the other rises. Now she needs to send something heavier.',
 [['Builder and chair','H','X',0,3,2,'hand'],['School party','X','C',1,5,2,'table'],['Ink block','P','X',0,6,1,'keel'],['Fellin’s letter','K','X',0,7,1,'lamp'],['Sky toll','X','H',2,8,1,'keel']],
 'Carry the builder to Basket End and the school party from there to court on time.',
 'Two baskets rise together. For just an instant the dark of the sky is as near as the dark of the water. A schoolgirl brings her foot down and steps out on the pavement a hundred miles from home.',
 'The two ropes twist as the baskets meet and the teacher scatters her class list to the wind. You can lay the line again.']
export const runInit=()=>({runBook:[],dayBoat:null,tokens:0,lines:[],nightsDone:0,skyway:false,grant:'',rideWeek:-1})
const stop=k=>stops[k]
const guests=c=>c.state.flags.tenement?.sent||[]
const air=c=>c.state.flags.tenement?.stays||{}
const owned=(f,i)=>f.lines.includes(i)
const atSky=c=>c.done('tenement:feast')||guests(c).length||Object.keys(air(c)).length
const water=c=>c.f.rolls?.length||0
function jobs(c){
  const f=c.f,i=f.nightsDone%6,names=['Lamp girl','Ninth door choir','Blue house clerk','Oar maker','Market boys','Nurse by night']
  return ['Common service','Every night someone remembers a bag left behind on the wrong side of the street.',
    names.map((n,j)=>[n,loop[(i+j)%6],loop[(i+j+2+j%2)%6],j%3,4+j,1+j%2,['lamp','table','keel','hand'][j%4]]),
    'Get at least three to their destinations on time for two additional fares.',
    'At the last stop the people applaud. Sarra touches her wet hat and wipes both hands on her apron.',
    'It has been a long pull. The late passengers rub their legs and prepare to walk the rest of the way.']
}
function links(f,k,r){
  const i=loop.indexOf(k)
  if(i<0)return ['H','C']
  const ways=[loop[(i+1)%6],loop[(i+5)%6]]
  for(const j of r.lines)if(cross[j].includes(k))ways.push(cross[j].replace(k,''))
  if((r.sky||f.skyway)&&'HC'.includes(k))ways.push('X')
  return ways
}
const start=r=>r.track.at(-1)
const hosted=(c,i)=>c.state.flags.tenement?.hosted?.includes(i)||false
const capacity=c=>2+Number(hosted(c,0)||c.f.laws.open||c.f.lines.includes(3))+Number(guests(c).some(i=>[1,4,7,11].includes(i)))
const extra=c=>Number(c.f.lines.includes(4)||companion(c,'oar'))+Number(guests(c).some(i=>[3,5,8].includes(i)))+Number(c.f.echo.nel==='boat')
const openLines=c=>cross.map((_,i)=>i).filter(i=>hosted(c,[2,3,1][i])||owned(c.f,i)||i===0&&c.f.citizen||i===1&&c.f.ward||i===2&&c.f.lockout==='union')
const score=(r,v)=>v.arrive.map((t,i)=>t!==-1&&t<=r.jobs[i][4]?i:-1).filter(i=>i!==-1)
function met(r,v){
  const good=score(r,v),has=i=>good.includes(i)
  switch(r.id){
    case 0:return has(0)&&has(1)&&v.arrive[0]===v.arrive[1]
    case 1:return has(0)&&(has(1)||r.union)
    case 2:return has(0)&&good.length>=(r.voice?2:3)
    case 3:return has(0)&&has(1)&&(has(2)||r.ward)
    case 4:return has(0)&&has(1)
    default:return good.length>=3
  }
}
function ticket(r,v){
  const good=score(r,v)
  return good.length+(met(r,v)?2:0)
}
function pick(c,id){
  const f=c.f,entry=id===4?skyRun:id===5?jobs(c):issues[id]
  const [title,story,jobsHere,goal,yes,no]=entry
  f.dayBoat={
    id,title,story,jobs:jobsHere,goal,yes,no,union:f.lockout==='union',voice:f.laws.voice,ward:!!f.ward,sky:id===4,
    cap:capacity(c),lines:openLines(c),extra:extra(c),limit:9+Number(owned(f,5)),rate:f.laws.wage?3:2,
    track:[{at:'H',time:0,aboard:[],arrive:jobsHere.map(()=>-1),burst:extra(c)}]
  }
  f.panel='ride';c.log(story)
}
const nSeats=(r,v)=>v.aboard.reduce((n,i)=>n+r.jobs[i][5],0)
const path=r=>r.track.filter((v,i)=>!i||r.track[i-1].at!==v.at||r.track[i-1].time!==v.time).map(v=>v.at+v.time).join(' → ')
function rides(c,add){
  const f=c.f,r=f.dayBoat,v=start(r)
  const saved=score(r,v)
  const act=(k,label,group,hint,disabled,fn)=>add(k,label,{hours:0,group,hint,disabled},()=>{
    const n={...v,aboard:v.aboard.slice(),arrive:v.arrive.slice()}
    const msg=fn(n)
    r.track.push(n);c.log(msg)
  })
  for(const [i,[who,at,to,ready,due,seats]] of r.jobs.entries()){
    if(at!==v.at||v.aboard.includes(i)||v.arrive[i]!==-1)continue
    const why=ready>v.time?'Ready at bell '+ready+'.':nSeats(r,v)+seats>r.cap?'Need '+seats+' free places.':due<v.time?'Too late.':''
    act('board'+i,who+' → '+stop(to),'Take aboard',seats+' places. Due by bell '+due+'.',why,n=>{
      n.aboard.push(i);return who+' aboard.'
    })
  }
  const go=(k,swift=false,wait=false)=>{
    const n=v.time+(swift?0:1),to=v.aboard.filter(i=>r.jobs[i][2]===k)
    const label=wait?'Wait one bell':stop(k)+(swift?' · fast':'')
    const hint=(swift?'Use one rush. ':'')+'Bell '+n+'. '+(to.length?'Drop '+to.map(i=>r.jobs[i][0]+(n<=r.jobs[i][4]?'':' (late)')).join(' and ')+'.':'')
    act(wait?'pauseboat':(swift?'rush':'row')+k,label,swift?'Ride the pressure wave':'Move the boat',hint,n>r.limit?'End of shift.':'',next=>{
      next.time=n;next.at=k;if(swift)next.burst--
      for(const i of to)next.arrive[i]=n
      next.aboard=next.aboard.filter(i=>!to.includes(i))
      return stop(k)+'. '+hint
    })
  }
  for(const k of links(f,v.at,r)){
    go(k);if(v.burst)go(k,true)
  }
  if(v.time<r.limit)go(v.at,false,true)
  if(r.track.length>1)add('undoride','Undo last order',{hours:0,group:'Working the wells'},()=>{
    r.track.pop();c.log('Back at '+stop(start(r).at)+' on bell '+start(r).time+'.')
  })
  const ok=met(r,v),money=ticket(r,v)*r.rate
  if(v.at==='H'&&v.time+v.aboard.length+r.track.length>1)add('endride','End shift · '+money+' coin',{hours:4,group:'Working the wells',disabled:saved.length?'':'At least one group on time.',hint:(r.id<4?'Permanent. ':'')+(ok?'Main request met. ':'Main request missed. ')+'Bank '+ticket(r,v)+' fares. Others go by foot.'},()=>{
    f.nightsDone++
    f.tokens=Math.min(40,f.tokens+ticket(r,v))
    c.give('coin',money)
    for(const i of saved)move(f,r.jobs[i][6])
    c.xp('heart',1+Number(ok))
    if(r.id<4){
      f.runBook.push({ok,n:saved.length})
      if(ok)bond(f,['nel','darm','ava','toma'][r.id],2)
      if(f.runBook.length===4)c.mark('route','Ran the night service for the ninth door')
    }
    if(r.id===4&&ok){f.skyway=true;c.mark('skyway','Ran a public ferry into the upper sky')}
    c.log((ok?r.yes:r.no)+' You take '+money+' coin.')
    f.dayBoat=null;f.panel='nightline'
  })
  menu(c,add,'runshelp','Read the line diagram','See open shortcuts, the sequence and how to start again.','Working the wells')
  add('moor','Cancel this run',{hours:0,group:'Working the wells',hint:'Keep everything earned on earlier shifts.'},()=>{
    f.dayBoat=null;f.panel='nightline';c.log('You shake the counters back into the tin.')
  })
}
function rideView(c){
  const r=c.f.dayBoat,v=start(r)
  return r.title+' · '+stop(v.at)+' · bell '+v.time+'/'+r.limit+' · '+nSeats(r,v)+'/'+r.cap+' seats · rush '+v.burst+'.\n'+r.goal+(met(r,v)?' ✓':'')+
    '\n\n'+r.jobs.map(([n,k,j,ready,due,seats],i)=>{
      const t=v.arrive[i]
      return (t!==-1?(t>due?'Late ':'✓ ')+t+' · ':v.aboard.includes(i)?'Aboard · ':'')+n+' ('+seats+') · '+stop(k)+' '+ready+' → '+stop(j)+' by '+due
    }).join('\n')+'\n\n'+path(r)+'. Return to Eight Doors with at least one on time to finish.'
}
const mapText=(c)=>{
  const f=c.f,r=f.dayBoat
  return 'Ring both ways · H Eight Doors — K Rope Kitchen — B Far Berths — C Four Benches — P Song House — A Saint Even’s — H.\nShortcuts · '+((r?.lines||openLines(c)).map(k=>cross[k].split('').join('–')).join(', ')||'none')+(r?.sky||f.skyway?' · H–X–C via Basket End':'')+
    '.\n\nBoard at or after the first bell shown for that group. Boarding takes no time. One edge per bell. Rush moves one edge without advancing the bell. Passengers get out automatically on arrival. Collect fares only for groups on time. Every order can be undone until you end a shift at H. Time away is safe. The four named runs cannot be repeated once filed. The common service and the crossing to the sky can be tried again.'
}
const upgrades=[
 ['Court drain',3,'Open H–C. Free for citizens.'],['Kitchen stair',3,'Open K–A. Free with the inshore ward.'],['Printers’ pipe',3,'Open B–P. Free with a union.'],
 ['Sidecar',4,'Seat three. The passage law already does this.'],['Siphon',4,'One extra rush without an oar companion.'],['Second shift',5,'Gain a tenth bell.']
]
function office(c,add){
  const f=c.f
  if(f.dayBoat){
    menu(c,add,'ride','Resume '+f.dayBoat.title,'Return to your current orders.')
    return
  }
  const opt=(id,label,hint)=>add('night'+id,label,{hours:0,hint,group:'The night service'},()=>pick(c,id))
  const i=f.runBook.length
  if(i<4)opt(i,issues[i][0],issues[i][3])
  opt(5,'Common service','Earn fares and improve the route. No risk to personal requests.')
  if(atSky(c)&&!f.skyway)opt(4,'A rope in the clouds',skyRun[3])
  menu(c,add,'runshelp','Consult the line diagram','Rules, stops and shortcuts.')
  menu(c,add,'tunnel','Improve the night boat',f.tokens+' fares saved. Buy shortcuts, a sidecar, a rush or a longer shift.')
  if(i)menu(c,add,'books','Read the night book','What happened to the neighbours from the ninth door.')
  if(i===4&&!f.grant)menu(c,add,'decision','Put the street to work','Choose permanent public service for the night ferry.')
  if(f.grant&&f.rideWeek!==c.day){
    const label={open:'Ring the workers’ bell',ride:'Carry the private cargo',beds:'Collect the house keys'}[f.grant]
    add('portwork',label,{hours:3,hint:'Claim your daily boat work.'},()=>work(c))
  }
}
function work(c){
  const f=c.f
  f.rideWeek=c.day
  if(f.grant==='open'){
    c.give('portBun',3);c.give('portPaper');c.give('coin',4);move(f,'hand')
    c.log('They stand along the gunwale and watch the roofs pass under the keel. The catch includes three tide bread, a press sheet and four coin.')
  }else if(f.grant==='ride'){
    const n=6+f.runBook.reduce((v,s)=>v+s.n,0)
    c.give('coin',n);move(f,'keel');c.log('An auctioneer in the bow rings a little bell as the lots go by. Your share is '+n+' coin.')
  }else{
    c.give('portStew',2);c.give('portTea',2)
    f.deed?c.give('coin',7):f.rent=Math.max(f.rent,c.hour)+48
    c.log('All day the ward is full of visitors from below. You are sent off with two suppers, two cordials and '+(f.deed?'seven coin.':'two days on your lease.'))
  }
}
function mandate(c,add){
  const f=c.f
  for(const [k,t,h,w,text] of [
    ['open','Run a free public boat','Three tide bread, press sheet, 4 coin and Trades standing.','',
      'At dawn a line stretches from the bucket right to the mouth of the alley. A bell rings overhead and the people get into the boat. On the first run not a single person gets off.'],
    ['ride','Reserve a cargo hour','6 coin plus one per group on time in the four runs. Owners standing.','',
      'The auctioneer has a space by the mast. Sometimes the things that go below are only needed for half an hour, just long enough for somebody to remember a room as it was.'],
    ['beds','Sail for both houses of care','Two house suppers, two cordials and 48 hours of rent or 7 coin if you own. ',f.runBook.filter(r=>r.ok).length>=2||f.ward||f.echo.pete==='lamp'?'':'Meet two main requests or arrange support from Saint Even’s through the ward or Petrel.',
      'Sarra makes them all come and sit on the boat before she will agree to it. “You don’t send a sick person down there unless you’ve felt for yourself how cold the water is.” They fit a little stove on the lower deck.']
  ])add('decree'+k,t,{hint:'Permanent. Daily shift gives '+h,disabled:w},()=>{
    f.grant=k;f.panel='nightline';c.mark('grant','Found work for the drowned street');c.log(text)
  })
}
export function runPages(c,add,p){
  const f=c.f
  if(p==='nightline')office(c,add)
  else if(p==='ride')rides(c,add)
  else if(['tunnel','runshelp','books','decision'].includes(p)){
    if(p==='tunnel')upgrades.forEach(([label,cost,hint],k)=>{
      if(owned(f,k))return
      const why=k<3&&openLines(c).includes(k)||k===3&&(f.laws.open||hosted(c,0))?'Already available through city law or service.':f.tokens<cost?'Need '+cost+' fares.':''
      add('digline'+k,label+' · '+cost+' fares',{hours:2,hint,disabled:why},()=>{
        f.tokens-=cost;f.lines.push(k);c.log('The yard boys put away their tools. '+label+' open.');c.xp('craft',1)
      })
    })
    if(p==='decision')mandate(c,add)
    if(f.dayBoat)menu(c,add,'ride','Return to the boat',f.dayBoat.title)
    menu(c,add,'nightline','Return to the booking office','See the service.')
  }
}
export function runScene(c,p){
  const f=c.f
  if(p==='ride')return rideView(c)
  if(p==='runshelp')return mapText(c)
  if(p==='tunnel')return f.tokens+'/40 fares available. Every passenger group on time earns one fare. Meet the main request for two more. '+mapText(c)
  if(p==='books')return f.runBook.map(({ok,n},i)=>issues[i][0]+' · '+n+' on time. '+issues[i][ok?4:5]).join('\n\n')
  if(p==='decision')return 'By the last night the water is so still you can see the whole street in the bucket. The people want to keep the boat running. They have put their names under three schemes and left one blank line on each for you.'
  if(p==='nightline')return 'Ninth door ferry · '+f.runBook.length+'/4 named runs · '+f.tokens+'/40 fares · '+capacity(c)+' seats · '+extra(c)+' rush. '+(f.dayBoat?'A run is in progress.':f.grant?'The service runs every night.':'Every passenger group earns standing with its bench. File each named run once. Plan freely before you commit.')
}

