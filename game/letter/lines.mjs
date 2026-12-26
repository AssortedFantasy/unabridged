// Lines have permanent grades 0 closed, 1 plain, 2 double, 3 express.
// Each dispatch has its own residual capacities. Routing is deterministic.
export const ports = ['Desk','Shore','Netloft','Narrows','Cape','Slip','Whites','Fenlock','Mill','Dike','Rook','Ascent','Moss']
export const towns = [2,4,6,8,10,12]
export const people = ['Sal','Don','Leva','Mere','Han','Neri']
export const years = [1,5,11,19,28,39]
export const lanes = ['Salt road','Canal','Ridge','Lower crossings','Upper crossings','Directs']
export const modes = ['Sail','Cart','Foot']
export const lines = [
  [0,1,2,0],[1,2,2,1],[2,3,3,0],[3,4,2,2],
  [0,5,2,1],[5,6,2,0],[6,7,2,2],[7,8,3,1],
  [0,9,3,2],[9,10,1,1],[10,11,3,2],[11,12,2,1],
  [1,5,1,0],[5,9,1,2],[2,6,2,1],[6,10,2,2],
  [3,7,2,0],[7,11,2,1],[4,8,3,0],[8,12,3,2],
  [0,3,3,0],[0,7,3,1],[0,11,3,2],[4,12,2,0]
]
export const span = i=>lines[i].slice(0,2).map(k=>ports[k]).join('–')
export const forecast = f=>{
  const t=f.run%4
  if(t&&(f.shift==='lantern'||f.safe[t-1]))return ['','Headwind','Mud','Frost'][t]+' (protected)'
  return ['Clear','Headwind (+2 sail)','Mud (+2 cart)','Frost (+2 foot)'][t]
}
export const mapNote = 'Desk–Shore–Netloft–Narrows–Cape. Desk–Slip–Whites–Fenlock–Mill. Desk–Dike–Rook–Ascent–Moss. Crossings join the three roads. Directs skip two stops or link the ends.'
export const nextFee = (f,i)=>[i>=20?11:5,4,7][f.grade[i]]
export const rounds = f=>f.answers[f.era].filter(Boolean).length

export function road(f,i) {
  const [a,b,d,m]=lines[i], grade=f.grade[i]
  const bad=f.shift!=='lantern'&&f.run%4===m+1 && !f.safe[m]
  const runner=f.crew.includes(i)
  const delay=bad&&!runner&&grade!==3 ? 2 : 0
  const bonus=Number(f.shift==='turn'&&runner)+Number(f.shift==='beam'&&[0,4,8].includes(i))+Number(i<12&&f.sundayRoad===Math.floor(i/4))
  return {a,b,dt:(grade===3||runner?1:d)+delay,cap:(grade>=2?2:1)+Number(runner)+Number(f.harbor.includes(i))+bonus,bad:delay>0}
}

function route(edges,src,dst,w) {
  const dist=ports.map(()=>Infinity), from=[], prev=[], done=new Set()
  dist[src]=0
  while(!done.has(dst)) {
    let k=-1
    for(let i=0;i<dist.length;i++) if(!done.has(i)&&dist[i]<(k<0?Infinity:dist[k])) k=i
    if(k<0)return null
    done.add(k)
    edges.forEach((e,i)=>{
      if(!e||e.cap<w)return
      const j=e.a===k?e.b:e.b===k?e.a:-1
      if(j!==-1&&dist[k]+e.dt<dist[j]) {
        dist[j]=dist[k]+e.dt
        from[j]=k
        prev[j]=i
      }
    })
  }
  const path=[dst]
  for(let k=dst;k!==src;k=from[k]) {
    edges[prev[k]].cap-=w
    path.unshift(from[k])
  }
  return {time:dist[dst],path}
}

const ordinary = [
  ['Little pots of lampblack','A pot broke in the shop last night. The kitten has been tracked for miles.'],
  ['A dress pattern','The customer has a fine strong back and is done apologising for it.'],
  ['Lost race pigeon','A brass ring on the right foot. Distinguish from all other pigeons by his love of the accordion.'],
  ['Yeast in a bladder','Keep the knot slack in warm weather.'],
  ['Birth notice','Please add a second name. We had only ordered one.'],
  ['The divorce papers','Send to the same house. It has been divided down the middle.'],
  ['Grindstone account','I have counted the knives twice, Uncle. It is you who are mistaken.'],
  ['A play in four acts','The missing act is a long interval for dinner.'],
  ['Repayment, small change','Thank you for waiting so long. Now send me news as you used to.'],
  ['Water from the old well','The patient refuses to die without one last drink of it.'],
  ['Two dozen buttons','One shell, twenty-three horn. The bride knows which goes where.'],
  ['Chess by post','If he should move the horse please send the enclosed resignation.'],
  ['A sample of roof slate','Wet it with your tongue and see the colour it goes in the rain.'],
  ['Bushels under seal','Return the measure with the runner. Every family here has a different idea of a bushel.'],
  ['Corrected death notice','My wife is better. And the grandchildren were eleven, not ten.'],
  ['The last page','Pick up from yesterday where the thief was heard coming up the stairs.'],
  ['Twenty cuttings','Wrap in a wet sack. Plant as deep as your thumb.'],
  ['The lower denture','Please return the upper too. Patient still cannot chew.'],
  ['Cradle plans','Cross out the pretty carvings. We are ten days short.'],
  ['A cap for a soldier','He writes that the wind blew off the last one. Sew him in.'],
  ['Instructions for a lock','Do not mention the little drawer to my husband. His birthday is a fortnight off.'],
  ['Parcel of paving samples','On the back of the yellow one a small complete fern.'],
  ['A blown egg','She would not believe the size of it until she put a hand right round.'],
  ['Five months of weather','Three sheets for rain and a slip of paper for everything else.']
]

// Contracts ask the player to fit several loads together. Misses cost only the tide.
export const trials = [
  ['Outdoor school','The brothers at Shore want a lesson by lantern slide. One set of lenses and three audiences. Arrange the boys in front, says the tutor. They never see a thing otherwise.',
    [[0,2,1,5,'Ground lens'],[0,6,1,5,'Oiled screens'],[0,10,1,5,'Magic lamp']]],
  ['First shearing','They shear the young sheep in the middle of the green. Each household has a share marked off by the colour of the thread tied into the fleece.',
    [[2,6,1,3,'Whites thread'],[6,10,1,3,'Rook thread'],[2,10,1,7,'Return list']]],
  ['A bad night','The pilots have lost the second light. Three men are willing to go out there in a blow if you can get them enough line.',
    [[0,4,2,6,'Cable drum'],[8,4,1,4,'Diver’s slate'],[2,4,1,6,'Knots and leads']]],
  ['Concert in the fog','The clarinettist will be there. Her clarinet is travelling separately. In six pieces, owing to a search at the customs.',
    [[4,12,1,3,'Mouthpiece'],[0,12,1,6,'Bell'],[8,12,1,4,'Body and joints'],[10,12,1,5,'Music stand']]],
  ['Election','The town has bought one ballot box too few. The kiln men have made another. It will take two carriers and an oath.',
    [[0,8,2,5,'Kiln box'],[6,8,1,4,'Voter rolls'],[4,8,1,4,'Seals'],[12,8,1,4,'Tallies']]],
  ['Flood at Slip','The bridge lifts out in a single piece. Get the carpenters to either end and collect the families on the dike.',
    [[1,5,2,2,'West carpenters'],[9,5,2,2,'East carpenters'],[5,0,2,3,'Little ones'],[5,6,2,3,'Old ones']]],
  ['The bones of a king','The fossil arrives for the fair. No hurry about the tail but the professor has announced a lecture on the teeth for noon.',
    [[4,2,2,3,'Jaw'],[8,2,2,5,'Shoulder'],[12,2,2,8,'Legs'],[10,2,1,10,'Tail']]],
  ['A common hour','All the clocks on the Banks will strike together tonight for the first time. Six copies of the new table, each of them signed by another village.',
    [[0,4,2,3,'Cape time'],[0,8,2,3,'Mill time'],[0,12,2,3,'Moss time'],[0,2,2,3,'Netloft time'],[0,6,2,3,'Whites time'],[0,10,2,3,'Rook time']]]
]

export function bills(f) {
  const queue=f.priority.map(k=>f.bags.find(b=>b.key===k)).filter(Boolean)
  for(const b of f.bags) if(!queue.includes(b)) queue.push(b)
  if(f.trial>=0) trials[f.trial][2].forEach(([a,b,w,max,title],i)=>{
    queue.push({key:'t'+i,title,a,b,w,max,kind:'test'})
  })
  if(f.public) for(let i=0;i<4;i++) {
    const n=f.run*4+i, [title,text]=ordinary[n%ordinary.length]
    const a=i<2?0:(5*f.run+3*i)%12+1
    let b=i===0?towns[(f.run+1)%6]:(f.run*7+i*3)%12+1
    if(b===a)b=b%12+1
    queue.push({key:'j'+i,kind:'job',title,text,a,b,w:i===3?2:1,max:i===3?8:i+6,pay:[3,3,4,6][i]})
  }
  if(f.first) {
    const j=queue.findIndex(b=>b.key===f.first)
    if(j>0)queue.unshift(queue.splice(j,1)[0])
  }
  return queue.filter(b=>!f.hold.includes(b.key))
}

export const spaces=(f,b)=>f.shift==='table'&&b.kind==='trade'?1:b.w
export function plan(f) {
  const edges=lines.map((_,i)=>f.grade[i]&&!f.ban.includes(i)?road(f,i):null)
  return bills(f).map(b=>{
    const w=spaces(f,b)
    const trip=route(edges,b.a,b.b,w)
    const pay=trip?(b.kind==='job'?trip.time<=b.max?b.pay:1:b.kind==='test'?0:f.shift==='copy'?4:2):0
    return {...b,w,trip,pay}
  })
}

// Inspect one route against the loads which have already claimed its links.
// A zero-weight probe uses the same ties and weather as a real dispatch.
export function trouble(f,t,key) {
  const index=t.findIndex(b=>b.key===key),b=t[index]
  if(!b||b.trip&&(!b.max||b.trip.time<=b.max))return []
  const built=lines.map((_,i)=>f.grade[i]?road(f,i):null)
  const path=(route(built.map((e,i)=>f.ban.includes(i)?null:e),b.a,b.b,0)||
    route(built,b.a,b.b,0)).path
  const notes=[]
  for(let j=1;j<path.length;j++){
    const a=path[j-1],z=path[j]
    const i=lines.findIndex(([p,q])=>p===a&&q===z||p===z&&q===a)
    const {cap,dt,bad}=built[i]
    const used=t.slice(0,index).filter(x=>x.trip?.path.some((p,k,r)=>p===a&&r[k-1]===z||p===z&&r[k-1]===a))
    const left=cap-used.reduce((n,x)=>n+x.w,0)
    const why=f.ban.includes(i)?'bypassed':left<b.w?
      left+' free, need '+b.w+(used.length?' · carrying '+used.map(x=>'“'+x.title+'”').join(', '):''):
      b.trip&&dt>1?dt+' bells'+(bad?' including weather':''):''
    if(why)notes.push({lane:Math.floor(i/4),text:span(i)+' · '+why})
  }
  return notes
}
export function dispatchNote(x) {
  return x.title+' · '+(x.w>1?'×2 · ':'')+journey(x)
}
export function journey(x) {
  return (x.trip?x.trip.path.map(k=>ports[k]).join(' → ')+' · '+x.trip.time+(x.max?'/'+x.max:'')+' bells':
    ports[x.a]+' → '+ports[x.b]+' · blocked'+(x.max?' · due in '+x.max+' bells':''))+(x.pay?' · +'+x.pay+' stamps':'')
}

export function controls(c,add,show) {
  const f=c.f
  if(f.page==='roads') {
    lanes.forEach((name,i)=>add('lane'+i,name,{hours:0,group:'Choose roads',hint:lines.slice(i*4,i*4+4).map((_,j)=>span(i*4+j)).join(', ')},()=>{
      f.lane=i
      show('lane','A blue thread marks the runners on duty.')
    }))
    if(f.crew.length||f.ban.length)add('reset','Recall runners and reopen roads',{group:'Dispatch',hours:0},()=>{
      f.crew=[];f.ban=[];c.log('You wipe the slate clean. Permanent work stands.')
    })
    return
  }
  if(f.page!=='lane')return
  add('roads','See other roads',{hours:0,group:'Routes'},()=>show('roads','The district books hang by the stove.'))
  for(let i=f.lane*4;i<f.lane*4+4;i++) {
    const g=f.grade[i], group=span(i), [,,d,m]=lines[i], {dt,cap}=road(f,i), fee=nextFee(f,i)
    const stats=modes[m]+' · '+(g?dt+' bells · '+cap+' spaces':d+' base bells · 1 space')
    if(g<3)add('build'+i,['Open','Double','Express'][g]+' '+group,{
      group,hours:1,disabled:f.cash<fee?'Need '+(fee-f.cash)+' more stamps':'',
      hint:stats+'. '+fee+' stamps. '+['Open for traffic.','Carry 2 loads.','Always 1 bell.'][g]},()=>{
      f.grade[i]++
      f.cash-=fee
      c.xp('craft')
      c.log(['','The man with the first bag puts his palm flat on the wet paint of the new sign.','The second crew will work the other bank.','Two fresh teams at each stage. The mail barely slows down.'][g+1])
      if(f.grade.every(Boolean))c.mark('mesh','Brought all twenty-four crossings into service')
    })
    if(!g)continue
    const staffed=f.crew.includes(i)
    add('crew'+i,(staffed?'Recall runner from ':'Post runner on ')+group,{hours:0,group,hint:stats+'. A runner makes it 1 bell and adds '+(f.shift==='turn'?'two spaces.':'a space.'),
      disabled:!staffed&&f.crew.length>=f.runners?'Recall another runner first':''},()=>{
      f.crew=staffed?f.crew.filter(j=>j!==i):[...f.crew,i]
      c.log(staffed?'A man in a blue cap comes back with wet feet.':'The runner takes a short cut through the allotments.')
    })
    const ban=f.ban.includes(i)
    add('ban'+i,(ban?'Reopen ':'Bypass ')+group,{group,hours:0,hint:'Keep bags off this link until reopened.'},()=>{
      f.ban=ban?f.ban.filter(j=>j!==i):[...f.ban,i]
      c.log(ban?'You remove the strip of black felt.':'The dispatcher crosses the road out in chalk.')
    })
  }
}
