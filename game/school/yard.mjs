import {contracts,roll,qualified,names,lives,yardMenu,recruitment,staffScene,staff,worksScene,building,weatherAt} from './night.mjs'
import {calls,callsScene,cases} from './calls.mjs'
import {pupils} from './common.mjs'
import {studentsAway,localOldScene,olderScene,older,futureNote} from './after.mjs'
const patrons=[
  ['Kit','Witness','She arrives with a basket of good black gloves. Inside the thumb of every right glove there is a small card with the name of a family.'],
  ['Sedge','Time','It takes him all afternoon to learn the names of the people who live on the stairs. In the morning there is a regular post as far as the corner shop.'],
  ['Malva','Release','She sets the class to drawing every door in Lorn from the inside. There is a lesson in which way the hinges swing.'],
  ['Odo','Kitchen','He sets a pot of onions on the hob early and has the first two pupils in at the stove with him. The boy at the front is afraid of knives. He is given a spoon.']
]
const tabs={
  enroll:['Pupils and appointments','Find students in town. Talk to them after two calls.'],
  jobs:['Take a call','Teach one or two pupils on a job in Lorn.'],
  rooms:['Improve the rooms','Shelter the class or increase earnings.'],
  desk:['Money and staff','Hire a classmate, take a shift, or read the accounts.']
}
export const readyForAge=y=>qualified(y).length>=2&&new Set(y.book.map(e=>e.id)).size>=3&&y.balance>=0
const legacy=f=>({
  open:'The people named in the printed register have built a relief fund. They offer you four coin if you can open a room for the night shift.',
  dean:'In your capacity as dean you can call on the old school for two extra remittances.',
  compact:'The people who made the charter have sent you the name of a joiner. He is installing the new windows without charge.',
  wreck:'Two women who carried water to the fire have come down the steps with a stove balanced on a stretcher.'
})[f.verdict]||''
function start(c,k){
  const y=c.f.yard,f=c.f
  y.charter=k;y.balance={tenants:7,college:13,shares:5}[k]
  if(k==='college')y.room.push(1)
  if(f.verdict==='compact')y.room.push(0)
  if(f.verdict==='wreck'&&!y.room.includes(1))y.room.push(1)
  else if(f.verdict==='open'||f.verdict==='dean'||f.verdict==='wreck')y.balance+=4
  c.mark('court','Opened a night school in Pear Court')
  c.log(contracts[k][2]+(legacy(f)?'\n\n'+legacy(f):'')+'\n\nYou clean the blackboard. In one corner, scratched into the surface under a skin of chalk, someone has put the hours they can get here. Half past eight to ten. You write those hours on the door.')
}
function cashView(c){
  const y=c.f.yard
  return 'Balance '+y.balance+' school coin • '+y.petition+' public trust • '+(y.mentor<0?'No colleague':pupils[y.mentor]+' on staff')+'\n\nChoose one visiting teacher. Sedge extends every call by one hour. The others add one to their students’ work in a single trade. Replace them freely.\n\n'+(y.book.slice(-6).map(r=>calls[r.id].name+' • '+r.team.map(i=>names[i]).join(' and ')+' • '+['lost','basic fee','private request met'][r.grade]).join('\n')||'No paid work yet.')
}
function desk(c,add){
  const f=c.f,y=f.yard
  patrons.forEach(([p,t,line],i)=>{
    if(y.mentor===i)return
    add('hire'+i,'Ask '+p+' to teach',{group:'Visiting staff',hours:2,hint:t+' +1.',disabled:f.bond[i]<3?'Needs friendship 3 at St Virga’s.':''},()=>{
      y.mentor=i;c.log(line)
    })
  })
  const w=weatherAt(c)
  add('shift','Work the night counter',{group:'Cash book',hours:w.wet&&c.trait('rain')<1&& !y.room.includes(0)?6:4,hint:'Three school coin. The wet stair takes longer without rain gear or windows.'},()=>{
    y.balance+=3;y.shifts++
    c.log(['A woman climbs all the way up to pay for a letter to be written, then sits down and writes it herself. The next one you do for her.','The day porter counts the night keys out onto your palm. There is a number written on the back of his hand in a child’s writing.','At closing time your cuff is stiff with ink. The man from the kitchen offers to soak it for you.'][y.shifts%3])
  })
  add('subscribe','Subscribe three coin',{group:'Cash book',hours:0,cost:{coin:3},hint:'Transfer to school. Cannot be withdrawn.'},()=>{
    y.balance+=3;c.log('You make an entry in the cash book and ask a second person to count it out.')
  })
  if(y.balance>=6&&y.book.length>y.round)add('draw','Pay yourself for teaching',{group:'Cash book',hours:0,hint:'Transfer three school coin to your purse. Once per case. Keep a reserve of three.'},()=>{
    y.round++;y.balance-=3;c.give('coin',3);c.log('You sign for the fee and count what is left in the box.')
  })
}
export function yardScene(c){
  const f=c.f,y=f.yard
  if(c.at!=='scYard'){
    if(y.age)return localOldScene(c)
    const i=y.visit
    if(i!==-1&&lives[i].at===c.at&&!y.age&&!y.people[i].in)return lives[i].story
    return
  }
  if(f.term!==4)return 'A college graduate can lease this yard for a night school. St Virga’s College is up the road in the Red Cantons.'
  if(!y.charter)return 'Nine households share this landing. They have been petitioning for a night class since before the road came back. “You did three years?” the caretaker asks. “Three terms? Fine. What hours can you manage?”\n\nChoose a permanent lease. School funds are separate from your own purse.'
  if(y.age||y.page==='years')return olderScene(c)
  if(y.page==='enroll')return staffScene(y)
  if(y.page==='jobs')return callsScene(c)
  if(y.page==='rooms')return worksScene(c)
  if(y.page==='desk')return cashView(c)
  const here=roll(y)
  return contracts[y.charter][0]+' • '+y.balance+' school coin • '+y.petition+' public trust\nStaff • '+(here.map(i=>names[i]).join(', ')||'no students yet')+'\n\n'+(!here.length?'Recruit at Orr Ferry, Cloth Market, the Last Court, Twelve Towers or the Red Cantons. See Pupils for names.':'Send one or two pupils on calls. A pupil needs to do work on two different calls for an appointment. Visit them at the register.')+'\n\nAppointments '+qualified(y).length+'/2 • Different calls '+new Set(y.book.map(r=>r.id)).size+'/3.'
}
export function yardActions(c,add){
  const f=c.f,y=f.yard
  if(!y||f.term!==4)return
  if(y.age){
    if(c.at==='scYard')older(c,add)
    else studentsAway(c,add)
    return
  }
  recruitment(c,add)
  if(c.at!=='scYard')return
  if(!y.charter){
    for(const [k,[label,hint]] of Object.entries(contracts))add('lease'+k,label,{hours:5,hint,group:'Open the night school'},()=>start(c,k))
    return
  }
  if(y.page){
    if(!y.lesson)add('office','Back to the school office',{hours:0,group:'Pear Court'},()=>{
      yardMenu(y);y.planned=-1;c.log('You leave the door open behind you.')
    })
    if(y.page==='enroll')staff(c,add)
    if(y.page==='jobs')cases(c,add)
    if(y.page==='rooms')building(c,add)
    if(y.page==='desk')desk(c,add)
    if(y.page==='years')older(c,add)
    return
  }
  for(const [k,[label,hint]] of Object.entries(tabs))add('yard'+k,label,{group:'Pear Court',hours:0,hint},()=>{
    yardMenu(y,k);c.log(label+'.')
  })
  add('years','The first class reunion',{group:'Pear Court',hours:0,hint:'Preview what changes when the first class ends.',disabled:readyForAge(y)?'':'Appoint two pupils, take three different cases and clear arrears.'},()=>{
    yardMenu(y,'years');c.log('A letter from a former pupil. The paper has gone yellow at the folds.')
  })
}
export function yardNote(f){
  const y=f.yard
  if(!y.charter)return ''
  if(y.age)return futureNote(y)
  return 'Pear Court in Lorn. '+(!roll(y).length?'Find pupils at Orr Ferry, Cloth Market, the Last Court, Twelve Towers or in the Red Cantons.':y.lesson?'Finish the call for '+calls[y.lesson.id].person+'.':qualified(y).length+' appointed, '+y.balance+' coin.')
}

