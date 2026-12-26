import {basins,routes,frame,destinations,opening,won} from './circle.mjs'

export const fresh=()=>({run:null,covered:{},schedule:[],waiting:'',paid:0})
const colors=['Red','Blue']
const count=f=>Object.keys(f.covered).length
const group='The four locks'
const items=(c,bag)=>Object.entries(bag).map(([k,n])=>n+' '+c.item(k).name).join(', ')
const name=id=>routes[id].title
const names=f=>f.schedule.map(name).join(' · ')||'none yet'
const boat=(v,i)=>colors[i]+' at '+basins[v.pos[i]]
const water=v=>v.levels.map((h,i)=>basins[i]+' '+h).join(' · ')
const cap=c=>2+Number(c.done('lists:deeds')||c.f.office==='commons')
const rules='A gate passes one water from high to low. A boat follows the water if its destination berth is empty. On level water boats change banks, even swapping if both are free. Tie one boat to keep it still for one opening. A tied boat also blocks its berth.\n\nAfterward the underground tide moves water only. + carries one Orchard → Mill. − carries one Mill → Orchard. Zero is still. A full basin (5) or empty source blocks the tide.\n\nVisit each boat’s stops in order. A boat may leave its final stop. Undo freely. Ordinary time does not move the water.'
const routeText=(r,v)=>destinations(r.id).map((path,i)=>boat(v,i)+' → '+(path.slice(v.got[i]).map(n=>basins[n]).join(' → ')||'finished')).join('\n')
const gates=[0,1,2,3,4]
const gateName=k=>k===4?'Tide alone':basins[k]+' / '+basins[(k+1)%4]
const select=(r,k)=>opening(r.id,r.log.at(-1),r.log.length-1,k,r.tie,r.ice)
export function scene(c){
  const f=c.f.locks,r=f.run
  if(r){
    const m=routes[r.id],v=r.log.at(-1),i=r.log.length-1
    return [m.title+' · '+i+'/'+m.limit+' openings'+(r.tie!==-1?' · '+colors[r.tie]+' tied':'')+(r.ice?' · Runners down':''),
      water(v),routeText(r,v),
      i===m.limit?'Bell. Undo an opening or start again.':'Tides ahead · '+m.tide.slice(i,m.limit).split('').join(' '),
      'Gate labels show Red then Blue. Boats follow water into free berths. Swap on level water. + flows Orchard to Mill, − flows back.',
      r.help?'\n'+rules:''
    ].filter(Boolean).join('\n')
  }
  return [f.waiting?'Choose a place on the bill for '+name(f.waiting)+'.':
    !f.covered.flour?'Start with the bread round. The red punt starts at Mill, the blue at Orchard. Get each to its stops in order before the bell.':
    !f.covered.trial?'Pass four different rounds to attempt the flood charter. '+count(f)+'/4.':'Licensed for high water.',
    'Standing routes · '+f.schedule.length+'/'+cap(c)+' · '+names(f)+'.',
    f.schedule.length?'Take the cargo once a day. Change the bill by running another route.':''
  ].filter(Boolean).join('\n')
}
function finish(c,r){
  const f=c.f.locks,m=routes[r.id],i=r.log.length-1
  f.run=null
  if(!f.covered[r.id]){
    c.log(m.end);c.xp('craft',2);c.give('coin',4)
    c.log('Four coin in lock money.')
    if(r.id==='flour')c.mark('locks','Made the bread round on two punts')
    if(r.id==='trial'){
      c.mark('flood','Earned a high water charter')
      c.give('listsWheel')
      c.log('The handwheel comes off in your hands. “Take it home,” says the assessor. “We use a tiller now.”')
    }
  }else c.log('Both boats are in before the bell.')
  f.covered[r.id]=Math.min(i,f.covered[r.id]||i)
  if(!f.schedule.includes(r.id)){
    if(f.schedule.length<cap(c)){
      f.schedule.push(r.id);c.log(name(r.id)+' goes on the standing bill.')
    }else{f.waiting=r.id;c.log('The standing bill is full. You can keep the old rounds or replace one.')}
  }
}
function work(c,add,r){
  const m=routes[r.id],v=r.log.at(-1),i=r.log.length-1
  if(i<m.limit){
    for(const gate of gates){
      if(gate===4&&r.ice)continue
      const z=select(r,gate)
      const short=colors.map((_,j)=>basins[z.pos[j]]+(z.got[j]>v.got[j]?' ✓':'')).join(', ')
      add('gate'+gate,gateName(gate)+' → '+short,{hours:0,group,hint:water(z)+(won(r.id,z)?' · Finish':'')},()=>{
        c.log(boat(z,0)+', '+boat(z,1)+'. '+(r.ice?'The two punts skid past each other.':'')+
          (z.got[0]+z.got[1]>v.got[0]+v.got[1]?' A hand comes down for the parcel.':''))
        r.log.push(z);r.tie=-1;r.ice=false
        if(won(r.id,z))finish(c,r)
      })
    }
    for(let j=0;j<2;j++)add('tie'+j,(r.tie===j?'Free ':'Tie ')+colors[j],{hours:0,group:'Moorings',hint:'Tie one punt for this opening only. Water still passes.'},()=>{
      r.tie=r.tie===j?-1:j;c.log(r.tie<0?'You cast off.':colors[j]+' holds for this opening.')
    })
    if(v.slide)add('runners',r.ice?'Raise the runners':'Lower the runners',{hours:0,group:'Moorings',hint:'Once a round, boats move as at equal heights. Water moves normally.'},()=>{
      r.ice=!r.ice;c.log(r.ice?'A strip of Cutwater ice slips under both keels.':'You draw the ice away.')
    })
  }
  if(i)add('unwind','Undo one opening',{hours:0,group:'Lockkeeper'},()=>{
    r.log.pop();r.tie=-1;r.ice=false;c.log('The dial turns back one notch.')
  })
  add('gateRules',r.help?'Fold the lock plan':'Read the lock plan',{hours:0,group:'Lockkeeper'},()=>{r.help=!r.help;c.log('A drawing of the culverts under the hill.')})
  add('closeGates','Abandon this round',{hours:0,group:'Lockkeeper',hint:'The standing bill stays as it was.'},()=>{
    c.f.locks.run=null;c.log('Both punts go back to the shed.')
  })
}
export function actions(c,add){
  const f=c.f.locks
  if(f.run)return work(c,add,f.run)
  if(f.waiting){
    const next=f.waiting
    if(f.schedule.length<cap(c))add('addRoute','Use the new berth',{group,hours:0},()=>{f.schedule.push(next);f.waiting='';c.log('A third name on the bill. '+names(f)+'.')})
    for(const [i,id] of f.schedule.entries())add('replace'+id,'Replace '+name(id),{group,hours:0,hint:'Exchange '+items(c,routes[id].pay)+' for '+items(c,routes[next].pay)+' each day. Run the old route to restore it.'},()=>{
      f.schedule[i]=next;f.waiting='';c.log('One name painted over, another still wet. '+names(f)+'.')
    })
    add('keepRoutes','Keep the standing bill',{group,hours:0},()=>{f.waiting='';c.log('The old names stay on the board.')})
    return
  }
  if(f.schedule.length&&f.paid!==c.day){
    const bag={}
    for(const id of f.schedule)for(const [key,n] of Object.entries(routes[id].pay))bag[key]=(bag[key]||0)+n
    add('collect','Unload the standing cargo',{group:'Standing bill',hint:items(c,bag)+'. Once a day.'},()=>{
      f.paid=c.day
      for(const [key,n] of Object.entries(bag))c.give(key,n)
      c.log('The boats come round under their own steam. '+items(c,bag)+'.')
    })
    if(c.f.office==='warden')add('chargeToll','Collect the toll instead',{group:'Standing bill',hint:'Three coin per route in place of today’s cargo.'},()=>{
      f.paid=c.day;c.give('coin',3*f.schedule.length);c.log('A long line of puntmen queue to put a few coins in a box with your name on it.')
    })
  }
  for(const [id,m] of Object.entries(routes)){
    if(id!=='flour'&&!f.covered.flour||id==='trial'&&count(f)<4)continue
    add('round'+id,m.title+(f.covered[id]?' · Best '+f.covered[id]:''),{group,hint:m.limit+' openings. '+items(c,m.pay)+' per day on the bill.'},()=>{
      const v=frame(id)
      v.slide=c.done('doubles:window')
      f.run={id,log:[v],help:false,tie:-1,ice:false}
      c.log(m.story+(v.slide?'\n\nTwo children from the kitchen window have brought you a pair of runners.':''))
    })
  }
}
