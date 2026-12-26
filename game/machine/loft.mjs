import {tickets} from './tickets.mjs'
import {seas} from './seas.mjs'
import {reply,handoff,slip,deliver} from './reply.mjs'
import {letter,diagram} from './paper.mjs'
import {bare,sails,parts,advance,launch,finished,weather,tally,unfold,options,loadout,glyphs,manual} from './flight.mjs'

export const hangar=()=>({slots:bare.map(()=>''),fitting:-1,trip:null,chart:[],medals:[],project:null})
const names=code=>[...code].map(x=>glyphs[x]).join(' / ')
const free={hours:0}
const meter=(state,r)=>state.score.map((v,i)=>v+'/'+r.need[i]+' '+['miles','photos','drops'][i]).join(' · ')+' · '+(r.hull-state.damage)+' hull'
const route=f=>{
  const r=f.trip.i===8?reply:f.trip.i===7?f.project:seas[f.trip.i]
  return f.end==='seam'?{...r,hull:r.hull+1}:r
}
const currentWind=(r,n,tr)=>tr.reverse?(r.sky[n][0]==='+'?'-':'+')+r.sky[n].slice(1):r.sky[n]
const forecast=(r,n=0)=>r.sky.slice(n).map((w,i)=>(n+i+1)+'. '+weather(w)).join(' · ')
const openSea=(c,i)=>!i||c.f.chart.includes(0)&&(i<5||i===5&&c.f.chart.filter(j=>j>0&&j<5).length>=2||i===6&&c.done('engineer:stride'))
export const kit=['snare','prism','motor','keel','foil','wing']
const crew=key=>tickets.find(t=>t.part===key)?.person||({class:'Brin',ward:'The ward',ferry:'The two Brins'}[key]||'Birch')
const rack=c=>[...c.f.saved.map(i=>tickets[i].part),...(c.done('engineer:hitch')?['hoof']:[]),...(c.done('engineer:lesson')?['class']:[]),...(c.f.leave?[c.f.leave]:[])]
const controls={group:'Flight',hours:0}
const legend='Roof then floor. S sail, E eye, M mirror, C cup. T twin sail, A twin eye, L twin cup, R mirror and cup.'
export function loftScene(c){
  const f=c.f,b=sails(f)
  if(f.saved.length<2)return 'Two people are needed to work the ship. Recover two strips at the wringer.'
  if(f.fitting>=0)return ['Change panel '+letter(f.fitting+1)+'. A crew fits one panel at a time. Moving a part restores its old panel to stock.',loadout(b,launch()),legend].join('\n\n')
  if(!f.trip){
    const next=!f.chart.length?'Try the drip tray first.':!openSea(c,5)?'Complete two of the four outer voyages to find the plug.':!f.chart.includes(5)?'The drain is in range.':!f.end?'Take the news to Brin downstairs.':'The boat is yours.'
    return [next+' '+f.chart.length+' voyage'+(f.chart.length===1?'':'s')+' clear. '+f.medals.length+' without a tear.',loadout(b,launch()),legend].join('\n\n')
  }
  const tr=f.trip,r=route(f),s=tr.history.at(-1),n=tr.history.length-1
  const message=s.damage>=r.hull?'Hull lost. Undo or return.':n<r.sky.length?
    'Next: '+weather(currentWind(r,n,tr))+(tr.reverse?' (reversed)':'')+'. Numbers are columns struck after your move.'+(tr.peg?' Peg set.':''):
    canLand(s,r)?'In range. Land the ship.':'The window has closed. Undo or return.'
  return [r.title+' · '+meter(s,r),message+(tr.i===8?'\n'+slip(s):''),diagram(unfold(s.path))+'\n'+loadout(b,s),legend,'Remaining winds: '+(forecast(r,n)||'none')].join('\n\n')
}

function fitting(c,add){
  const f=c.f,j=f.fitting,b=sails(f),quick={group:'Rigging',hours:0}
  if(j<0){
    bare.forEach((_,i)=>add('slot'+i,'Change '+letter(i+1)+' · '+names(b[i]),{...quick,hint:f.slots[i]?crew(f.slots[i]):'Stock panel.'},()=>{
      f.fitting=i;c.log('Brin brings the basket of patches.')
    }))
    if(f.slots.some(Boolean))add('stock','Restore all stock panels',quick,()=>{f.slots=bare.map(()=>'');c.log('Sen slips the ties. The original panels spring back.')})
    if(kit.every(k=>rack(c).includes(k)))add('rig','Fit the heavy weather set',{...quick,hint:'LC AA TT RM MM TS. Replaces all current fittings.'},()=>{
      f.slots=kit.slice();c.log('Aunt Ok goes in the middle, to keep the pitch gentle. Yal waves from the very tip.')
    })
    return
  }
  for(const k of rack(c)){
    const [name,code]=parts[k],old=f.slots.indexOf(k)
    if(old===j)continue
    add('fit'+k,crew(k)+' · '+names(code),{...quick,hint:name+' ('+code+'). '+(old<0?'':'Restores '+letter(old+1)+' to '+bare[old]+'.')},()=>{
      if(old>=0)f.slots[old]=''
      f.slots[j]=k;f.fitting=-1;c.log(name+' sewn into '+letter(j+1)+'.')
    })
  }
  if(f.slots[j])add('remove','Restore '+letter(j+1)+' to '+names(bare[j]),quick,()=>{
    f.slots[j]='';f.fitting=-1;c.log('One patch back in the basket.')
  })
  add('cancel','Keep rigging as it is',quick,()=>{f.fitting=-1;c.log('The basket goes away.')})
}

function land(c,r,s){
  const f=c.f,i=f.trip.i
  f.trip=null
  if(i===7){
    f.post=(f.post||0)+1
    c.give('coin',4)
    c.log(r.landing+' Four pennies in postage.')
    f.project=null
    if(f.post===3){
      c.give('machineLetter');c.mark('post','Delivered the last three letters of a universe')
      c.log('A pink slip falls out of the packet. LEAVE OWING. There are so many noughts after the figure that the two nurses agree to start with a year. “It says we can transfer it,” says Brin. Fly A year in hand from the loft.')
    }
    return
  }
  if(!f.chart.includes(i)){
    f.chart.push(i)
    c.mark('sea'+i,'Flew '+r.title)
    c.give('coin',7);c.xp('lore',2)
    c.log(r.landing+' Seven coin from the hospital purse.')
    if(i===0)c.log('A spare sail goes to Birch at Clover in the Ninth Borough. Ask her about the buckle.')
    if(i===5)c.log('Brin will need to hear about this. Find her on the beach.')
    if(i===6)c.log('Take the stitched road between the laundry and the buckle works from now on.')
  }else c.log('Sen threads the needle one more time.')
  if(!s.damage&&!f.medals.includes(i)){
    f.medals.push(i);c.give('gem')
    c.log('A glass star on the pillow for a crossing without a tear. Worth a gem on shore.')
    if(f.medals.length===5)c.mark('glass','Five skies and not a single tear')
  }
}

const canLand=(s,r)=>finished(s,r)&&(!s.doors||s.doors.length>0)
function flying(c,add){
  const f=c.f,tr=f.trip,r=route(f),b=sails(f),s=tr.history.at(-1),n=tr.history.length-1
  if(n===r.sky.length&&canLand(s,r)){
    if(tr.i===8)deliver(c,add,s,controls)
    else add('land','Land at '+r.title,controls,()=>land(c,r,s))
  }
  if(n)add('back','Undo last turn',controls,()=>{tr.history.pop();tr.peg=false;tr.reverse=false;c.log('Sen flies back down the reflection of the last wave.')})
  add('dock','Abandon flight',controls,()=>{f.trip=null;c.log('The sea puts the boat back in its tray. All six panels dry and whole.')})
  if(n>=r.sky.length||s.damage>=r.hull)return
  const wards=(f.end==='watch'?2:Number(c.has('machinePeg')))+Number(c.done('engineer:mistakes'))
  if(wards>(s.shields||0))add('peg',tr.peg?'Remove peg':'Peg the sky this turn',{...controls,hint:'Prevent all damage and keep working. Mirrors and cups still catch the rain. Uses left: '+(wards-(s.shields||0))+'.'},()=>{
    tr.peg=!tr.peg;c.log(tr.peg?'Peg set for this turn.':'Peg back in your pocket.')
  })
  if(f.end==='tide')add('reverse',tr.reverse?'Restore wind':'Reverse wind for this turn',{...controls,hint:'Swap above and below without changing the numbered strikes.'},()=>{
    tr.reverse=!tr.reverse;c.log(weather(currentWind(r,n,tr))+'.')
  })
  const w=currentWind(r,n,tr)
  for(const q of options(s)){
    const {state,report,gain,loss}=advance(b,s,w,q,tr.peg)
    state.shields=(s.shields||0)+Number(tr.peg)
    const last=n+1===r.sky.length
    const mail=tr.i===8?handoff(s,q,state,last)+' ':''
    const note=state.damage>=r.hull?' · wreck':last&&canLand(state,r)?' · land':''
    add('fly'+q.id,q.label+note,{...controls,group:q.group||'Steer',
      hint:mail+tally(gain)+' · '+loss+(loss===1?' hit':' hits')+' through. '+report
    },()=>{
      tr.history.push(state);tr.peg=false;tr.reverse=false
      c.log(weather(w)+'. '+mail+report+'. Gained '+tally(gain)+'. '+(loss?loss+' hull lost.':'No damage.'))
    })
  }
}

function offer(c,add,r,i){
  add('launch'+i,r.title+(c.f.medals.includes(i)?' · intact':''),{
    group:c.f.chart.includes(i)?'Fly again':'Voyages',
    hint:r.brief+' Need '+tally(r.need)+', start with '+(r.hull+(c.f.end==='seam'?1:0))+' hull. '+forecast(r)
  },()=>{
    c.f.trip={i,history:[launch()],peg:false}
    c.log(r.brief+'\n\nSen draws a line through the water with a nail. The boat slips in through the cut.')
  })
}
export function loft(c,add){
  const f=c.f
  if(f.saved.length<2)return
  add('how','How to fly',free,()=>c.log(manual))
  if(f.trip){flying(c,add);return}
  if(f.fitting<0){
    seas.forEach((r,i)=>{if(openSea(c,i))offer(c,add,r,i)})
    if(f.end)post(c,add)
  }
  fitting(c,add)
}

// The postal service sets a challenge by flying the current boat first.
// Keep the reference rig and moves with this one job so later refits cannot
// leave an impossible request. Never generate in a view.
const letters=[
  ['To the little town behind the comb','The envelope contains a seed. An entire valley puts up its hands to take it.'],
  ['To the child who wrote on the glass','You find him very old and quite deaf. He makes you read the letter into the trumpet twice, down to the stamp and the cost of carriage.'],
  ['To Brin, care of herself','It is her first pay packet. She puts the coins behind her eyes. When she opens them there is a little money on every star.']
]
const replies=[
  ['To the nursery behind the comb','A return envelope bursts in your hands. Seeds go everywhere. A tiny forest has come up in the seams of your coat by the time you get home.'],
  ['To the keeper of the trumpet','A striped cat is asleep in the horn. At the sound of your knock an ear turns and the old man comes to the door.'],
  ['To the hospital pay office','The clerk reads the question twice before going down on his knees to find the right number under the desk.']
]
function draft(c){
  const f=c.f,b=sails(f),sky=[],steps=[]
  let s=launch()
  for(let j=0;j<5;j++){
    const w=c.pick(['+','-'])+c.pick(['12','34','135','246','456','156','15','2','3','35','25','16'])
    const moves=options(s).map(q=>({q,...advance(b,s,w,q)}))
    const safe=moves.filter(x=>x.loss===Math.min(...moves.map(m=>m.loss)))
    const th=c.rand(3)
    const rate=x=>x.gain[th]*2+x.gain.reduce((a,v)=>a+v,0)+Number(x.q.id!=='hold')
    safe.sort((a,b)=>rate(b)-rate(a))
    const pick=c.pick(safe.slice(0,2))
    sky.push(w);steps.push(pick.q.label);s=pick.state
  }
  const [title,landing]=(f.post>=3?replies:letters)[(f.post||0)%letters.length]
  f.project={title,landing,need:s.score,hull:s.damage+1,steps,sky,slots:f.slots.slice(),brief:'Match the postal pilot’s numbers in five winds.'}
}
function post(c,add){
  const f=c.f,r=f.project
  if(f.post>=3&&!f.leave)offer(c,add,reply,8)
  if(r){
    offer(c,add,r,7)
    add('pace','See the postal pilot’s route',{...free,hint:'Restores the challenge rigging. Reveals a solution.'},()=>{
      f.slots=r.slots.slice();c.log('The pilot restores the original panels. '+r.steps.join(' · ')+'.')
    })
  }
  add('draft',r?'Replace this letter':'Take on a postal challenge',{...free,hint:'A pilot will test your current ship. Match or beat their flight for four pennies.'},()=>{
    draft(c);c.log('A flying fish in a red coat hands you a flight slip. The envelope is heavier than it looks.')
  })
}
