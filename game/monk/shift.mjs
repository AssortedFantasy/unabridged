import {schools,stops,stopNames,where} from './houses.mjs'
import {weather} from '../weather/climate.mjs'

// A missed chair cannot be repaired by replaying it for a medal. Keep the
// first completed visit independently of the best performances per pupil.
// Three households share a two-day rota. Which ones depends on play order.
export const shiftDefaults=()=>({firstVisits:[],rota:null,careDay:0})
export function remember(c,row){
  const f=c.f
  if(!f.firstVisits.length){
    for(const r of f.line.report)if(r.id<4&&!f.firstVisits.some(q=>q.id===r.id))f.firstVisits.push({...r})
  }
  if(row.id<4&&!f.firstVisits.some(r=>r.id===row.id))f.firstVisits.push({...row})
}
const households=[
  {at:5,name:'Jayet',kin:'the brother',work:'Cover the shop',want:'I want to earn again. His shop accounts are six months behind. I could do those on a board by the window.',
    late:'Her brother missed the first handover and lost the fee for the cart. Three times a week he leaves the shop shut to do the deliveries.',
    early:'Her brother taught her where to put her good foot when the latch sticks. It makes all the difference to a woman coming home alone.',
    missed:'Nobody has seen the picture she brought. The board behind it would make a useful desk.',
    heard:'You remember the way she balanced that picture on her knees. It was almost the right height to write on.',
    fallback:'Her brother sells the shop. The last small pleasure he allows himself is taking the bell down and hearing the door shut without it.',
    paid:'The handwriting in the shop books changes towards the end of the month. It is the neat slanting hand you have seen on the bottom of a picture.',
    voluntary:'She takes on three neighbours’ books. Each neighbour takes an afternoon on the counter. They cannot get any of the figures to come out even. For once nobody seems to mind.',
    help:'A woman behind the shop counter knows exactly which key admits the cart. She throws it across from the window.',
    later:['Start a table on market days','You take the door off its hinges and set it up across a pair of trestles. On the first morning somebody tries to buy the door.']},
  {at:3,name:'Torren',kin:'the daughter',work:'Mind the stove',want:'I have to get her to put her own name in at the pit. She won’t go if I’m alone. I’d better tell you now. I don’t want her there either.',
    late:'The carters made him wait another night outside the examination room. His daughter lost her place on the training shift to stay with him.',
    early:'Every morning he puts the weekly bill in the same spot as the payment slip. The difference between the two has been growing.',
    missed:'The appointment has to be made again next winter. Somebody will have to go with him.',
    heard:'The paper covers four winters. A woman on the same landing needs to know how he did it.',
    fallback:'She stays home with him. He puts his name down for another round of visits. He leaves the part about himself out of the letter.',
    paid:'His daughter takes a place with the weighbridge crew. On the first evening both of them tell the visitor to do exactly the same thing with the kettle.',
    voluntary:'She goes down the pit twice a week. The rest of the time she makes a round of the hillside with her father. He has an excellent ear for the sound of a coal cart.',
    help:'A weighbridge hand waves you straight through. Torren has written the weight of your empty chair on the wall.',
    later:['Take the post round the pits','She shows you how to turn the cart before the drop. You take the first set of names and she takes the one with all the steep steps.']},
  {at:4,name:'Linna',kin:'the sister',work:'Keep the stall',want:'My sister has been standing in for me since the move. She also stands there when I send for my own letters. I’d like her to have something else to do on a Tuesday.',
    late:'She slept behind the shutter the first night. In the morning the man delivering the mail gave up trying the bell.',
    early:'There was light enough to see the old letter box from the gate. She remembers her sister standing in the doorway in a blue apron.',
    missed:'Somebody is still sending news to the address she left. Two people know how to find her there.',
    heard:'She kept the note where you told the porter she was safe. She would like to be able to send a note like it herself.',
    fallback:'The sisters go on sharing one key. The next time the porter writes, both of them answer.',
    paid:'Linna has her own box at the post office. The paid helper never sees the letters. The sister goes dancing twice a week.',
    voluntary:'The other women in the row set aside a box under the counter. Everyone has a turn on the stall. Everyone has a key to the box too.',
    help:'There is a hot jug under the stall. One of the pupils knows enough to hand it to the passenger first.',
    later:['Rent a second box','The clerk puts the keys side by side on the counter. They are the same size and the same colour. Linna threads hers on the old blue string.']},
  {at:5,name:'Bea',kin:'the son',work:'Walk the children home',want:'They ask my son about a room for me. They don’t ask me. I want the one with the bad ceiling. I can see the two schools from there.',
    late:'The little boy has been trying to sleep in daylight since the move. His father takes him for a walk in the evening, when he used to work.',
    early:'They turn up in the kitchen at four even now, as if the people with the chair might be coming back for them.',
    missed:'The height marks have gone with the old plank. A little girl has made a mark on the door of the wrong house twice.',
    heard:'With the tiny heights recorded on the tape, you can tell which child has been putting the notices through the high letter box.',
    fallback:'Bea gets the back room without a view. The son who still takes the little boy out in the evenings loses his shift.',
    paid:'A girl in a school coat comes for the children. From her place under the bad ceiling Bea draws a map of the walk to the gate.',
    voluntary:'The parents agree to walk the children in pairs. They meet once a month under Bea’s window to change the order about.',
    help:'Three neat arrows in chalk on the road. The children know where the deep ruts are.',
    later:['Move the bed upstairs','Bea sits by the window while you take the slats up one at a time. She looks directly into your eyes when she asks whether you’re the one they’ve been asking about her room.']}
]
const hours=['Before school','At noon','After work','Before school tomorrow','At noon tomorrow','After work tomorrow']
// Either three or four possible visits. Rough first trips demand another
// slot. A successful private conversation leaves the family able to help.
const openings=[[0,1,3,4],[0,2,3,5],[1,2,4,5],[0,2,3,5]]
const familyVisits=f=>(f.firstVisits.length?f.firstVisits:f.line.report.filter((r,i,a)=>r.id<4&&a.findIndex(q=>q.id===r.id)===i)).slice(0,3)
const owed=r=>1+Number(!r.timely)+Number(!r.heard)
const service=g=>g.visits.map((r,i)=>g.done[i]>=owed(r))
const full=g=>service(g).filter(Boolean).length
const callName=r=>households[r.id].name
const jobs={
  court:{hours:[0,1,2,4],intro:'You recognise the cousin who used to wait in doorways for the last song to end. It took her an hour to undress her father for bed after that. Now she has a list of the people who would give her the night off.',join:1},
  siege:{hours:[0,2,3,5],intro:'“On duty?” they ask you, on account of your way of standing. The man by the door remembers the night you held a wall and the people outside stayed outside. He will come if you give him the key.',join:0},
  field:{hours:[0,1,3,4],intro:'It’s the word season you remember. Everyone would be paid at the end of it. That was the promise. You recognise three of the old gleaners in the queue. They will work before sundown if somebody puts food on the table.',join:1},
  mill:{hours:[1,2,4,5],intro:'They have given you the same chair you sat in when you were too small to reach the top of a workbench. A man at the back has your old master’s good hand. He can come after the mill shift.',join:0},
  cell:{hours:[1,2,3,4],intro:'An office doorkeeper who used to stand with his face to the wall when you were taken past comes up after the meeting. “That coat. Did you ever find out who brought it?” In the morning he comes with two friends and no list of names.',join:1},
  chart:{hours:[0,2,3,4],intro:'You unfold the district map. The clean margin down the side should hold a whole row of houses. Somebody has put them back very carefully in the same hand that used to mark the uncharted roads.',join:0}
}
const origin=id=>jobs[id]||{hours:[0,2,3,5],intro:'Someone in the room has seen you carrying a chair. There is room for one more on the other end of this job.',join:0}
const plans=[
  ['Pay the visitor','Reserve four stores. Two permanent wage packets. Each future fare contributes one coin to the rota. The houses send a relief shift on every journey.'],
  ['Exchange shifts','Each household covers the next. Earn full fares, get two extra stores on new trips, but visits have to fit round work.']
]
function start(c){
  const f=c.f,l=f.line,visits=familyVisits(f),job=origin(c.past)
  f.rota={visits:visits.map(v=>({...v})),past:c.past,done:[0,0,0],out:[-1,-1,-1],time:0,slots:[],leave:job.join,plan:-1,locked:false,extra:false,
    volunteer:false,gift:false,at:-1,repair:[],listened:[],sponsor:''}
  l.mode='rota'
  c.log(job.intro+'\n\n'+visits.map(r=>{
    const h=households[r.id]
    return h.name+'. '+(r.timely?h.early:h.late)+' '+(r.heard?h.heard:h.missed)
  }).join('\n\n'))
}
const area=(g,i)=>households[g.visits[i].id]
const off=(g,t)=>!origin(g.past).hours.includes(t)
const neighbourReady=g=>!off(g,g.time)||g.leave>0
const anySpace=(g,i)=>openings[g.visits[i].id].includes(g.time)
function rows(g) {
  return g.visits.map((r,i)=>{
    const h=area(g,i),when=openings[r.id].filter(t=>t>=g.time).map(t=>t+1).join(', ')
    return h.name+' • '+g.done[i]+'/'+owed(r)+' visits • '+(when?'shifts '+when:'no shifts left')+'\n“'+h.want+'”'
  }).join('\n\n')
}
function record(g){
  return g.visits.map((r,i)=>{
    const h=area(g,i)
    return h.name+' • '+(g.out[i]===-1?'Visit in '+stopNames[h.at]:g.out[i]===0?'Stayed at home':g.out[i]===1?'Paid visitor':g.out[i]===2?'Shared care':'New arrangement')
  }).join('\n')
}
export function shiftScene(f){
  const l=f.line,g=f.rota
  if(l.mode!=='rota'||!g)return
  if(g.locked)return plans[g.plan][0]+' • '+full(g)+' of three families got every visit. Go and see how people fared.\n\n'+record(g)
  if(g.time===6)return 'The two days are over. '+full(g)+'/3 families got every visit. You can revise the timetable until you make the agreement.\n\n'+rows(g)+'\n\nStores available '+l.stores+'.'
  const a=origin(g.past)
  return 'The second shift • '+(g.time+1)+'/6 • '+hours[g.time]+'\nYou can take a visit every shift. Your neighbour can take a different family on shifts '+a.hours.map(t=>t+1).join(', ')+'. Extra cover '+g.leave+'. Pick their visit before yours.\n\n'+(g.at<0?'Neighbour unassigned.':'Neighbour with '+area(g,g.at).name+'.')+'\n\n'+rows(g)
}
function rota(c,add){
  const f=c.f,g=f.rota,l=f.line
  add('leaveplan','Fold the timetable',{hours:0,group:'The long bench'},()=>{l.mode='';c.log('You lay the paper under a mug on the bench.')})
  if(g.locked)return
  if(g.time>0)add('redo','Revise the last shift',{hours:0,group:'Second shift'},()=>{
    g.at=-1
    const last=g.slots.pop();g.time--
    for(const i of last.pair)if(i!==-1)g.done[i]--
    g.leave+=last.used
    c.log('The two families have yet to be told. You make a correction in pencil.')
  })
  if(g.time===6){
    plans.forEach(([label,hint],n)=>add('agree'+n,label,{group:'Put the timetable into effect',hours:6,hint,disabled:n===0&&l.stores<4?'Earn four stores on the night watch.':''},()=>{
      if(n===0)l.stores-=4;else l.stores+=full(g)
      g.plan=n;g.locked=true;l.mode=''
      c.mark(n?'neighbours':'visitors',n?'Set up a round of shared care':'Put home visitors on the road payroll')
      c.log((n?'Five households make a round. A child comes down the line reading the names to all the people waiting in the doors.':'The first two visitors sign on. They are both women who used to do the work for nothing. One buys a winter coat on the strength of the first payment.')+'\n\n'+record(g))
    }))
    return
  }
  if(!g.extra){
    const h=['house','hand','bear'].includes(c.job)||c.done('school:filedivide')||c.done('school:filestand')
    const civic=['oath','ward','folio'].includes(c.job)||c.done('bar:silk')
    const shop=!h&&!civic&&['join','clock','waste'].includes(c.job)
    const hint=h?'Cover any two gaps with your contacts.':civic?'Two extra shifts of guaranteed leave.':'Trade two stores for one gap in the rota.'
    if(shop){
      const gaps=g.visits.flatMap((r,i)=>g.done[i]<owed(r)?[i]:[])
      gaps.forEach((i,j)=>{
        const recall=g.at===i&&g.done[i]+1===owed(g.visits[i])
        add(j?'chairfor'+i:'cover','Build a kitchen chair for '+area(g,i).name,{group:'Relief',hours:2,hint:'Save one visit here and gain one extra cover.'+(recall?' Recall the neighbour from this completed household.':'')},()=>{
          if(recall)g.at=-1
          g.extra=true;g.done[i]++;g.leave++
          c.log('The seat fits under the table. '+area(g,i).name+' has the use of both hands again. One visit saved and a neighbour freed for an extra shift.')
        })
      })
    }else add('cover',h?'Call the relief list':civic?'Claim civic leave':'Employ another neighbour',{group:'Relief',hours:2,hint,disabled:h||civic||l.stores>=2?'':'Two stores required.'},()=>{
      g.extra=true
      if(h||civic){g.leave+=2;c.log(h?'A card in a kitchen drawer. Four names, two of them people you thought had moved. Both can spare an hour.':'The town clerk stamps two leave slips. He seems rather pleased to be asked to do something so ordinary.')}
      else {l.stores-=2;g.leave++;c.log('Two meals delivered. A neighbour puts a circle round the hour when she can leave the baby with her sister.')}
    })
  }
  function schedule(i){
    const used=Number(g.at!==-1&&off(g,g.time))
    const pair=[g.at,i]
    g.slots.push({pair,used});g.leave-=used
    for(const j of pair)if(j!==-1)g.done[j]++
    c.log(hours[g.time]+'. '+(g.at===-1?'The neighbour stays home.':'A neighbour covers '+area(g,g.at).name+'.')+' '+(i===-1?'You keep the kettle warm at the house.':'You go to '+area(g,i).name+'’s.'))
    g.time++;g.at=-1
  }
  g.visits.forEach((r,i)=>{
    if(!anySpace(g,i)||g.done[i]>=owed(r))return
    const h=area(g,i)
    if(neighbourReady(g))add('give'+i,(g.at===i?'Recall from ':'Send neighbour to ')+h.name,{hours:0,group:'Other end of the shift',hint:h.work+(off(g,g.time)?'. Uses one extra cover.':'.')},()=>{
      g.at=g.at===i?-1:i;c.log(g.at===-1?'The mark comes out easily.':'You pencil in a second pair of hands.')
    })
    if(g.at!==i)add('home'+i,h.work+' • '+h.name,{hours:0,group:hours[g.time],hint:'Schedule the shift and go on to the next one.'},()=>schedule(i))
  })
  add('skipvisit','Take no visit yourself',{hours:0,group:hours[g.time],hint:'Advance with only the neighbour’s assignment, if any.'},()=>schedule(-1))
}
export function offerShift(c,add){
  const f=c.f,l=f.line
  if(l.mode==='rota'){rota(c,add);return true}
  if(!f.rota&&familyVisits(f).length<3)return false
  add('secondshift',f.rota?'Read the home rota':'Who looks after them at home?',{hours:0,group:'The long bench',hint:'Plan visits to the first three households. Their first journeys still matter.'},()=>{
    if(!f.rota)start(c)
    else {l.mode='rota';c.log('You run a finger down the row of names.')}
  })
  return false
}
export function household(c,add){
  const f=c.f,l=f.line,g=f.rota,k=where(c)
  if(!g?.locked||l.work||k<0)return
  g.visits.forEach((r,i)=>{
    const h=area(g,i)
    if(k!==h.at)return
    if(g.out[i]===-1)add('aftercare'+i,'Knock at '+h.name+'’s house',{hours:1,group:'After the chair'},()=>{
      const n=service(g)[i]?1+g.plan:0
      g.out[i]=n
      c.log([h.fallback,h.paid,h.voluntary][n]+'\n\n'+(r.decision===0?'They remember how long you stopped for them on the way.':'The way home is still a subject they would rather leave alone.'))
      if(n)c.xp('heart')
      else c.log('You can offer a different arrangement. The school will have to pay for it.')
      if(g.out.every(n=>n!==-1))c.mark('homeward','Went back after the chair was put away')
    })
    if(g.out[i]===0){
      const fee=Math.max(1,5-Number(c.rank('heart')>=4)-Number(c.trait('speech')>=2)-Number(c.done('school:bequest')))
      add('newvisit'+i,h.later[0],{hours:4,group:'After the chair',hint:fee+' stores. Restart the visits. Lost work cannot be recovered.',disabled:l.stores>=fee?'':'Need more stores at the long bench.'},()=>{
        g.out[i]=3;l.stores-=fee;c.log(h.later[1]);c.xp('heart',2)
      })
    }
  })
}
export function settleIn(c,add,g){
  const r=c.f.rota
  if(!r?.locked)return
  r.visits.forEach((v,i)=>{
    if(r.out[i]<=0||households[v.id].at!==where(c)||g.used.includes(i))return
    add('kin'+i,'Ask '+area(r,i).name+' for a hand',{hours:0,group:'On the doorstep',hint:'Recover one hour and two strain. Once per household each trip.'},()=>{
      g.used.push(i);g.left++;g.strain=Math.max(0,g.strain-2)
      c.log(area(r,i).help)
    })
  })
}
export function rotaNote(f){
  const g=f.rota
  if(!g)return ''
  if(!g.locked)return 'A home rota waits at the long bench.'
  const open=g.visits.map((_,i)=>g.out[i]<=0?area(g,i).name+' in '+stopNames[area(g,i).at]:'').filter(Boolean)
  return open.length?'After the chair • '+open.join(', ')+'.':''
}

