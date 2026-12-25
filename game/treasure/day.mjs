// On an open day there is no guide. Each party looks through the doors it
// can reach and steers for what interests it. Resolve a whole bell together.
import { links,subject,displayName,roomView,hall } from './floor.mjs'
import { guests } from './visitors.mjs'
import { titles,finds,offended } from './catalogue.mjs'
import { code,move,home,ui,floor } from './common.mjs'

export const street='trCrowd'
export const square={
  name:'Open doors',links:[],
  desc:'Up on the narrow iron stair there’s a view down over every room. The gaps between the tiles make a neat black grid. Through the windows you can see feet queueing outside.'
}
export const gifts={
  trChair:{name:'Folding porter’s seat',tags:'furniture wood cloth tool',desc:'One pull on a strap and it unfolds. Adds a step to future guided visits while in your pack.',slot:'back',traits:{haul:2,vigor:4}},
  trCone:{name:'Shouting cone',tags:'tool metal brass instrument',desc:'Carry it for one extra direction on any open day that allows a guide.',slot:'offhand',traits:{speech:3,heart:1}},
  trLight:{name:'Constellation of small lamps',tags:'tool glass light art',desc:'Nine small lamps that find their own arrangement in the air round your head.',slot:'head',traits:{sight:4,lore:2,focus:2}},
  trHouseKey:{name:'Inga’s little key',tags:'key brass metal',desc:'A back door to the House at any opened cache. Keep the key in your pack.',slot:'charm',traits:{heart:2,luck:2}}
}
const events=[
  {
    name:'The Sunday rain',turns:3,cover:4,each:2,starts:{A:6,B:2},pay:9,gift:'trChair',
    start:'Rain comes in straight off the green. Two Sunday parties have found their way to different doors of the House. Most of the staff are away at a wedding. Can the collections speak to the visitors for themselves?',
    finish:'On the floor of the House a woman from the pit and a man from the ovens have taken off their shoes to let them dry. They pick their way past the cases on the balls of their feet, as if they were learning to dance. Outside, in the rain, the hats they wore are floating away down the street.',
    change:'Of the two parties that came in the rain only the children are back. They know where all the buckets go. They set them out under the drips while you watch.'
  },
  {
    name:'Long time parted',turns:5,cover:6,each:2,starts:{G:0,D:8,E:2},pay:15,gift:'trCone',
    start:'Two women come in at opposite ends of the building. They haven’t seen one another since the night one of them put the other on a train. They recognise one another across the crowd but neither dares to make the first move. Get Sal and the Sunday club into the same room.',
    finish:'At the sight of the old woman Sal stops in the doorway, a hand on the knot of her scarf. The other woman says a word. Inga comes out of the cloakroom with an armful of coats and stops dead. “It’s the first word we were taught at the nursery,” she says. “I thought I’d forgotten.”',
    change:'Now the two old women meet at the House once a month to change photographs. One of them has got a new pair of glasses. There is a spot where you can stand to see the whole day’s trip in the right lens.'
  },
  {
    name:'The whole house lit',turns:6,cover:9,each:3,starts:{C:0,F:2,A:6,H:8},pay:25,gift:'trLight',
    start:'It is the night of the lanterns. In each corner of the building there is a room full of people in the dark. A child lights a candle on your signal. Then another. As each party passes through the building, the light will follow it. Find a way to light every room.',
    finish:'The last lamp lifts. From the street there is a small intake of breath. You see what Inga has done with the windows. With the whole house lit and the silhouettes of all those people moving across the glass, you are looking into a vast travelling lantern. The little figures on the wall opposite are taller than the rooftops.',
    change:'It has become a custom to bring your smallest child to the door on lantern night and to ask them one question. How big would you like to be?'
  },
  {
    name:'When there is nobody left',turns:4,cover:9,each:5,starts:{D:6,E:2},pay:36,gift:'trHouseKey',
    start:'Inga has been getting up the steps very slowly of late. She has arranged for the porters to meet the old patients for tea, but tonight she will be watching from a chair outside. “I want to know if it’ll work,” she says. “When there’s no one here who remembers why we started.”',
    finish:'When you turn round the chair is empty. On the seat is a little key. Inga is all the way across the square with the first of the porters, trying to keep her balance with a full cup of tea. She turns her head once, gives you an emphatic little nod and takes the next step.',
    change:'The porters and the old people take turns supplying the tea now. Most nights it tastes of nothing much, and some nights there are little bits of clove at the bottom.'
  }
]
const who={A:'Milt',B:'Dore',C:'Fenil',D:'Sunday club',E:'Porters',F:'Sailors',G:'Sal',H:'Keeper'}
const countSeats=(r,j)=>j===4||r.fit==='bench'?2:1
const remaining=(f,o)=>events[o.n].turns-o.round
const pos=p=>p.path.at(-1)
const ready=(p,e)=>p.like&&p.filled>=e.each
const succeeded=o=>o.covered.length>=events[o.n].cover&&o.parties.every(p=>ready(p,events[o.n]))&&
  (o.n!==1||o.met)&&(o.n!==3||o.parties.every(p=>pos(p)===4&&p.files.length>=3))
const candidates=(f,p)=>{
  const i=pos(p),d=links(f,i)
  if(f.rooms[i].fit==='bridge')for(let j=0;j<9;j++) {
    const x=Math.abs(j%3-i%3),y=Math.abs(Math.floor(j/3)-Math.floor(i/3))
    if(x*y===0&&x+y<=2&&!d.includes(j))d.push(j)
  }
  return d.filter(j=>!p.path.includes(j))
}
function affinity(c,p,j) {
  const r=c.f.rooms[j],pref=guests[p.id].wants
  return r.objects.some(o=>pref.includes(subject(c,o.id))||finds[o.id]?.track===p.id)
}
function interest(c,p,j) {
  const r=c.f.rooms[j]
  return (affinity(c,p,j)?6:0)+(r.objects.length?3:0)+
    (['glass','hood','table','cushion','desk'].includes(r.fit)?1:0)
}
function choose(c,p) {
  const moves=candidates(c.f,p).sort((a,b)=>interest(c,p,b)-interest(c,p,a)||a-b)
  return moves[0]??pos(p)
}
// Occupants have priority over arrivals. If a party stops in a doorway,
// it may force a second party to wait at the previous door, and so on.
function plan(c,o) {
  const f=c.f,start=o.parties.map(pos)
  const next=o.parties.map(p=>o.order[p.id]??choose(c,p))
  const wishes=[...next]
  let blocked=true
  while(blocked) {
    blocked=false
    for(let j=0;j<9;j++) {
      let seats=countSeats(f.rooms[j],j)
      for(let i=0;i<next.length;i++)if(next[i]===j&&start[i]===j)seats--
      for(let i=0;i<next.length;i++)if(next[i]===j&&start[i]!==j&&seats--<=0){
        next[i]=start[i];blocked=true
      }
    }
  }
  return {start,next,wishes}
}
function arrive(c,o,p,j) {
  p.path.push(j)
  const r=c.f.rooms[j]
  if(!r.objects.length)return
  for(const obj of r.objects){
    const file=finds[obj.id]?.track
    if(file&&!p.files.includes(file))p.files.push(file)
  }
  if(!o.covered.includes(j))o.covered.push(j)
  p.filled++
  if(affinity(c,p,j))p.like=true
}
function summary(c,o) {
  const {start,next,wishes}=plan(c,o)
  return o.parties.map((p,i)=>{
    const preferred=guests[p.id].wants.map(k=>titles[k]).join('/')
    const forecast=remaining(c.f,o)>0&&!succeeded(o)?' → '+(wishes[i]!==next[i]?'wait for '+code(wishes[i]):next[i]===start[i]?'stay':code(next[i])):''
    return who[p.id]+' · '+preferred+' · '+p.path.map(code).join('')+forecast+' · '+p.filled+'/'+events[o.n].each+(p.like?' ✓':' · needs a favourite')+(o.n===3?' · '+p.files.length+'/3 files':'')
  }).join('\n')
}
function arrange(c) {
  const f=c.f
  return [0,3,6].map(base=>[base,base+1,base+2].map(j=>{
    const r=f.rooms[j]
    return code(j)+' '+(r.objects.map(o=>titles[subject(c,o.id)]).join('/')||'—')+(r.fit==='bench'?' bench':'')
  }).join('    ')).join('\n')+'\nClosed doors · '+(f.closed.join(', ')||'none')
}
function brief(e,n) {
  return 'Visit '+e.cover+' occupied galleries between you. Each party needs '+e.each+' occupied rooms, including a favourite.'+(n===1?' Sal and the Sunday club must meet in the Rotunda or at a bench.':n===3?' No directions. Both parties must see finds from three files each and meet in the Rotunda on the last bell. Copies count.':'')
}
const gates=e=>Object.keys(e.starts).map(k=>who[k]+' at '+code(e.starts[k])).join(', ')
export function dayScene(c){
  const f=c.f,o=f.openDay
  if(!o)return arrange(c)+'\nChoose an opening to preview the routes before the first bell. Visitors walk without a guide. Review their plans and divert them before they move.'
  const e=events[o.n]
  const lines=[e.name+' · '+remaining(f,o)+' bells left · '+(o.calls-Object.keys(o.order).length)+' directions left · '+o.covered.length+'/'+e.cover+' rooms.'+
    (o.n===1?(o.met?' Met.':' Still apart.'):''),
    brief(e,o.n),arrange(c),summary(c,o)]
  if(o.covered.length<e.cover)lines.push('Still unlit · '+f.rooms.map((_,i)=>o.covered.includes(i)?'':code(i)).filter(Boolean).join(', ')+'.')
  if(succeeded(o))lines.push('All the parties are satisfied. Close the house for the evening.')
  else if(!remaining(f,o))lines.push('Closing time. You can change the layout and try again. Nothing on display is lost.')
  else if(o.target)lines.push('Select a door for '+who[o.target]+'. A direction replaces their own first choice at the next bell. A blocked group waits.')
  else lines.push('First choice · a favourite subject or their own file, then any occupied room. A special fitting breaks ties, then earliest letter. No repeats. Upper parties on the list have priority for empty seats.')
  return lines.join('\n')
}
function open(c,n) {
  const f=c.f,e=events[n],parties=Object.keys(e.starts).map(id=>({id,path:[],like:false,filled:0,files:[]}))
  const o={n,parties,round:0,order:{},covered:[],calls:n===3?0:2+ +(c.rank('heart')>=4)+ +(!!c.state.bag.trCone)}
  for(const p of parties)arrive(c,o,p,e.starts[p.id])
  f.openDay=o
  c.log(f.shows?.includes(n)?e.change:e.start)
}
function ring(c,o) {
  const f=c.f,{next,start,wishes}=plan(c,o)
  o.calls-=Object.keys(o.order).length
  o.order={};o.round++
  const results=[]
  for(const [i,p] of o.parties.entries()){
    const j=next[i]
    if(start[i]===j)results.push(who[p.id]+(wishes[i]===j?' stays behind.':' waits to enter '+code(wishes[i])+'.'))
    else{
      const liked=affinity(c,p,j)
      const item=f.rooms[j].objects.find(k=>guests[p.id].wants.includes(subject(c,k.id))||finds[k.id]?.track===p.id)
      results.push(who[p.id]+' enters '+code(j)+(liked?' for '+displayName(c,item):'')+'.')
      arrive(c,o,p,j)
    }
  }
  c.log('Bell '+o.round+'. '+results.join(' '))
  if(o.n===1&&!o.met&&next[0]===next[1]){
    o.met=true
    c.log('They’ve seen one another. The younger visitors drift off to the end of the room to give them a moment.')
  }
}
function close(c,o) {
  const f=c.f,e=events[o.n]
  const shows=f.shows??=[]
  if(succeeded(o)){
    if(!shows.includes(o.n)) {
      shows.push(o.n)
      c.give(e.gift)
      c.xp('heart',3)
      c.mark('openDay'+o.n,e.name)
      c.log(e.finish+'\n\nInga gives you the '+c.item(e.gift).name.toLowerCase()+'. '+c.item(e.gift).desc)
    }else c.log(e.change)
    c.give('coin',e.pay)
    c.log('After lighting and wages you take '+e.pay+' coin.')
  }else c.log('The children help put the chairs back in their places. Inga shows you where the visitors stopped.\n'+summary(c,o))
  f.openDay=null
  move(c,home,'Shutters closed, ropes down. The floor is yours again.')
}
export function dayActions(c,add){
  const f=c.f,o=f.openDay,a=ui(add,'Open doors')
  if(!o){
    a('foyer','Back to the entrance','Leave the iron stair.',()=>move(c,home,'Inga is counting the hats on the pegs.'),0,'Travel')
    for(const [n,e] of events.entries()){
      if(n&&!f.shows?.includes(n-1))continue
      const bad=Object.keys(e.starts).flatMap(k=>offended(f,k))
      a('opening'+n,(f.shows?.includes(n)?'✓ ':'')+e.name,gates(e)+'. '+brief(e,n)+' '+e.turns+' bells. '+e.pay+' coin.',()=>open(c,n),0,'Doors',bad.length?'Resolve the claim at '+bad[0].name:'')
    }
    return
  }
  if(o.target) {
    const p=o.parties.find(p=>p.id===o.target)
    const arr=[pos(p),...candidates(f,p)]
    for(const k of arr)a('order'+code(k),k===pos(p)?'Hold the party here':'Point to '+hall(k),roomView(c,k),()=>{
      o.order[p.id]=k;o.target=''
      c.log(who[p.id]+' sees your hand and nods. Check the route before the bell.')
    })
    a('free','Leave them to it','Remove a direction for this party.',()=>{
      delete o.order[p.id];o.target='';c.log('You lower your hand.')
    })
    return
  }
  if(!succeeded(o)&&remaining(f,o)>0){
    a('ring','Ring the bell','All parties move once. A direction costs one call, even if another group blocks your way.',()=>ring(c,o),1)
    for(const p of o.parties)if(o.order[p.id]!=null||Object.keys(o.order).length<o.calls){
      a('usher'+p.id,'Direct '+who[p.id],guests[p.id].wants.map(k=>titles[k]).join(' or ')+'. Choose a nearby room or ask them to stay.',()=>{
        o.target=p.id;c.log(who[p.id]+' looks up at you.')
      },0,'Give directions')
    }
  }
  a('finish',succeeded(o)?'Close and collect admission':'Send everyone home',succeeded(o)?'Collect '+events[o.n].pay+' coin.':'Finish without pay. You can try again.',()=>close(c,o),1)
  if(!o.round)a('revise','Change the layout','Withdraw the invitation before anyone moves. Open again when ready.',()=>{
    f.openDay=null;f.pos=6;move(c,floor,'Inga takes the party for a walk round the market while you shift the cases.')
  })
}
