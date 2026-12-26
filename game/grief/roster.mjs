// Work runs in pairs of simultaneous shifts, wash first then slip. A worker
// needs a clear shift to cross the neighbourhood. Save IDs, never functions.
import {earnings} from './common.mjs'
const times=['First light','Noon','Dusk','Midnight']
const letters='ABCDEFGH'
const label=i=>letters[i]+' · '+times[Math.floor(i/2)]+' at the '+(i%2?'slip':'wash')
const folk={
  may:['May','ACE',2,'She’s free as long as her pot can come with her.'],
  bess:['Bess','BFH',2,'Any time the pilot isn’t coming in.'],
  tib:['Tib','CEG',1,'She’ll do the late bleach if she can get a bed near by.'],
  man:['Mr Ginn','ABFH',1,'A good man with a sack. Has to go home for lunch.'],
  girl:['Miss Oaks','DEGH',1,'No early starts. She reads to her sister.'],
  self:['Take it yourself','ABCDEFGH',1,'The rest of the time you keep things moving between houses.'],
  crew:['An oar from the wake','BDH',2,'A boat hand has marked two shifts in the book.'],
  union:['The day book','ACDFGH',2,'The newest pair of hands at the wash.'],
  glass:['One of the glaziers','ACG',2,'A friend of Nell’s can bear hot water.'],
  loft:['Sailmaker','BDFH',2,'Offcuts in exchange for help.'],
  mare:['A dancer at Sedge','AEGH',2,'Anyone who can put a horse to bed can do this.']
}
function workers(c){
  const f=c.f,n=f.net
  const list=['may','bess','tib','man','girl','self']
  if(f.crew)list.push('crew')
  if(n.results.work===1)list.push('union')
  if(f.school==='town')list.push('glass')
  else if(f.school)list.push('loft')
  if(c.done('grief:canopy'))list.push('mare')
  return list
}
const room=(c,k)=>k==='tib'&&c.f.boarder||k==='self'&&c.has('griefGrips')?2:folk[k][2]
const end=r=>r.late?8:6
function choose(c,k,r){
  const i=r.names.length,who=folk[k]
  if(!who[1].includes(letters[i]))return 'Unavailable.'
  if(r.names.filter(x=>x===k).length>=room(c,k))return 'Already at their limit.'
  if(r.names[i-1]===k)return i%2?'Already working this shift.':'Needs time to cross.'
  if(i%2&&r.names[i-3]===k)return 'Needs time to cross.'
  return ''
}
const rows=r=>Array.from({length:end(r)},(_,i)=>label(i)+' · '+(r.names[i]?folk[r.names[i]][0]:'—')).join('\n')
export function rosterScene(c){
  const r=c.f.net.board
  return rows(r)+'\n\n'+(r.names.length===end(r)?'Ready to post.':
    'Next · '+label(r.names.length)+'. Take at most two shifts each, never two at once. Leave a whole shift between jobs on opposite banks. You can give a job back.')
}
export function roster(c,add){
  const n=c.f.net,r=n.board,m=r.names.length,z={hours:0}
  if(m<end(r))for(const k of workers(c)){
    const [name,list,,line]=folk[k]
    if(!list.includes(letters[m]))continue
    const left=room(c,k)-r.names.filter(x=>x===k).length
    add('cover'+k,name,{hours:0,group:label(m),disabled:choose(c,k,r),
      hint:'Can do '+[...list].filter(x=>letters.indexOf(x)<end(r)).join(', ')+'. '+left+' left.'},()=>{
      r.names.push(k)
      c.log(line+'\n'+label(m)+' · '+name)
    })
  }
  if(m===end(r))add('signRoster','Post the names',{hours:2,hint:r.late?'Earn six pennies. Four or fewer people earn a night lantern.':'Open One clear Sunday.'},()=>{
    n.board=null
    if(!r.late){
      n.roster=r.names
      c.log('The two names missing from the list are so dear to you just now that you run all the way to the corner to tell them. On the lines, carry out the plan in One clear Sunday.')
    }else{
      earnings(c,6);n.night=c.day
      c.log('It goes well, the first night in a week with nothing waiting in the tubs at dawn. The wash women pay you for your trouble.')
      if(!c.done('grief:lantern')&&new Set(r.names).size<=4){
        c.mark('lantern','Staffed eight shifts with four people')
        c.give('griefLamp')
        c.log('Four lamps go up to say all’s well. The one that comes back down is for you.')
      }
    }
  })
  if(m)add('scratch','Give the last job back',z,()=>{
    c.log('“Thank you,” says '+(r.names.at(-1)==='self'?'somebody behind you':folk[r.names.at(-1)][0])+'.')
    r.names.pop()
  })
  add('availability','Read all the offers',z,()=>{
    c.log(workers(c).map(k=>folk[k][0]+' · '+[...folk[k][1]].filter(x=>letters.indexOf(x)<end(r)).join(', ')+' · limit '+room(c,k)).join('\n'))
  })
  add('unpost','Put the list away',{hours:0,hint:'Clear these assignments.'},()=>{n.board=null;c.log('There is time to ask them again.')})
}
export function sunday(c,add){
  const f=c.f,n=f.net,opts={group:'The corner',hours:0}
  if(n.results.wage&&!n.roster)add('relief','Cover six Sunday shifts',opts,()=>{
    n.board={late:false,names:[]}
    c.log('Mara tears a strip off the washing list. You have to find somebody for every one of the jobs Gil and Lot would have done between them.')
  })
  if(!n.results.date)return
  if(n.night!==c.day)add('lateLine','Cover eight shifts for a night run',{...opts,hint:'Once a day. Earn a lantern for using only four people.'},()=>{
    n.board={late:true,names:[]}
    c.log('All the lamps are lit on the ropewalk. Two more hands for midnight if you can manage them.')
  })
  const time=n.results.date===1
  if(f.finished?n.call!==c.day:!f.week.corner)add('corner',time?'Call in a free afternoon':'Call in a hot meal',{...opts,
    hint:f.finished?(time?'Three pennies once a day.':'Two rolls once a day.'):(time?'One extra family afternoon this week.':'Two meals this week.')},()=>{
    if(f.finished){
      n.call=c.day
      if(time)c.give('coin',3);else c.give('grRoll',2)
    }else{
      f.week.corner=true
      if(time)f.week.used--;else f.week.food+=2
    }
    c.log(time?'They take a little of the work off your hands. “You look so surprised,” says Gil.':'A dish of onions with a thick crust of pastry. Below it a second dish for tomorrow.')
  })
}
