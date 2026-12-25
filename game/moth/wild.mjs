import {species,hearts,frames} from './book.mjs'
import {option,addPet,size,pet,studs,list,tag,row,note,learn,show} from './life.mjs'
import {extraTouches,mind,teachWild,imprints} from './travel.mjs'

// Each door leads to five wild species and one old, locally missing native.
// Any frame can lead a walk. Volunteers continue to work while you are away.
export const doors=[
  ['Sun','Buttermarket',0,
    'A street of yellow stalls drifting on the surface of a cup of tea. A brass sun circles the saucer. Out past the last mooring the unbought eggs shine like pearls.',
    'Merrit has a daughter who sleeps too late for school. Everybody keeps asking her to wind another sun. She wants help carrying the old ones to the scrapyard.',
    'Carry the old sun','A mouse crawls in behind the gears and lets the spring unwind. You have to run for the cart before a particularly late Tuesday lands on top of it.',
    'Merrit’s girl sleeps the sleep of a child who has been up before dawn on important business. Her teacher comes to the door and is put to work making sandwiches.',
    'bread',3],
  ['Rain','Bridge of Swimmers',2,
    'What you walk on here are the backs of people swimming home in a dream. As each one goes ashore to a hot towel another slips in behind them with barely a splash.',
    'The last swimmer is too tired to make land. Her sister in the blue bathing dress is still trying to hold up her end of the bridge. The bank is getting further away.',
    'Lay a pontoon','The broad back of a tortoise rises through the green water. A little human hand comes down on either side of the shell.',
    'Some nights they still come down to swim a length before bed, side by side. You can tell the sisters apart by the colours of their hats.',
    'fish',2],
  ['Moss','The Open Drawer',4,
    'A shirt laid away in haste has grown into a hill. The cuffs are on different slopes. The buttons have gone wild and run in a pack along the placket.',
    'A seamstress is trapped below the shirt. At night you hear the rasp of the needle halfway up the hill and a little cry as the thread pulls her back down.',
    'Track the loose end','The hound takes the scent from her scissors. You follow it down to a white thread going all the way through the hill and out at the back.',
    'She brings up a spool of thread long enough to reach the next country. All the roads leading out of the drawer are stitched down flat and tidy now.',
    'cloth',0],
  ['Coal','Firemen’s Rest',6,
    'Everyone in the fire station is asleep. The fires are in little wicker baskets at the foot of each bed. Most of them are asleep too.',
    'A fire whose keeper has died goes about the dormitory looking for a bed of its own. At first the other keepers took it in by turns. It has outgrown them all.',
    'Make a tiled nest','A newt pulls one black tile at a time off the roof and glazes it with a flick of the tongue. You lay them in a circle for the orphan.',
    'On a cold night the smallest fires creep into the big one’s basket. In the morning it washes them gently with a tongue of pale blue flame.',
    'iron',4],
  ['Glass','The Witness Stand',8,
    'The dream of being looked at. A thousand round eyes under one powdered wig, bright with interest. The desks are glass, the floor a fine dark net.',
    'Each time the witness tries to speak the eyes roll upwards and the ceiling cracks a little more. In all the years of his trial he has never been heard.',
    'Lower the curtain','A moth begins at the ridge of the wig and spins a screen between the eyes and the witness. No one can see him but you.',
    'The man’s voice is deep and kind. He talks until the glass fittings on the desks are singing. One by one the eyes close in concentration.',
    'gem',5],
  ['Night','The Vacant Sea',10,
    'Dark sheets all the way to the horizon. A lighthouse stands at the foot of the bed and every few minutes its beam sweeps over the heads of the sleepers.',
    'A woman at the rail of the lightship keeps blowing her whistle. The islanders have gone to bed without putting the stars out. The ship cannot turn about in the dark.',
    'Run out the constellations','The kite goes out over the waves with your best reel of silver thread. One by one the knots come to life. You pay out the last yard to a sound like applause.',
    'She has taken to leaving a lamp in the rigging for lost birds. From the deck you can see a constellation that wasn’t there before. It has your nose.',
    'ink',1]
].map(([heart,name,need,desc,story,work,act,ending,crop,frame],i)=>({heart,name,need,desc,story,work,act,ending,crop,frame,i}))

// XOR puzzle on a circle. Every switch is its own inverse. A shortest solution
// never needs to repeat a step, so the hint can search at most 64 masks.
const pop=n=>n?1+pop(n&(n-1)):0
const mark=i=>1<<(i%6)
const set=n=>hearts.filter((_,i)=>n&mark(i)).join(', ')||'none'
const masks=[[0,1],[0,2],[0,1,3],[0,5],[0,2,5],[0,1,2]]
function toggle(kind,i){
  return masks[species[kind].frame].reduce((total,j)=>total|mark(i+j),0)
}
export function path(kind,bits){
  let best=0
  for(let m=1;m<64;m++){
    if(best&&pop(m)>=pop(best))continue
    let n=bits
    for(let i=0;i<6;i++)if(m&mark(i))n^=toggle(kind,i)
    if(!n)best=m
  }
  return best
}
function scramble(c,kind) {
  const n=2+Math.floor(species[kind].heart/2)
  let diff=0
  for(let i=0;i<n;i++)diff^=toggle(kind,c.rand(6))
  if(!diff)diff=toggle(kind,0)^toggle(kind,1)
  const perfect=pop(path(kind,diff))
  return {kind,bits:diff,left:perfect+2,limit:perfect+2,tip:false}
}
export function keepers(f,i=f.door) {return (f.posts[i]||[]).map(n=>pet(f,n))}
// Older saves shared a due hour across the preserve. Honour that first
// delivery, then keep each resident's shift even when a neighbour moves.
function delivery(c,d,ps=keepers(c.f,d.i)){
  const f=c.f,i=d.i,bonus=f.imprints.includes(i)
  const shifts=ps.map(p=>{
    const due=p.delivery??f.havens[i].due
    const days=Math.max(0,1+Math.floor((c.hour-due)/24))
    return {p,due,days:Math.min(3,days),next:due+days*24}
  })
  const amount=shifts.reduce((n,s)=>n+s.days,0)*(bonus&&i===2?2:1)
  const salt=bonus&&i===1,silk=bonus&&i===5
  const goods=amount+' '+c.item(d.crop).name+(salt?' and salt':silk?' and lunar silk':'')
  return {shifts,amount,goods,collect(){
    c.give(d.crop,amount)
    if(salt)c.give('salt')
    if(silk)c.give('mothSilk')
    for(const {p,days,next} of shifts)if(days){
      p.delivery=next
      learn(c,p,days+(bonus&&i===0?2:0))
    }
    c.log(d.name+' sends '+goods+'. '+shifts.filter(s=>s.days).map(s=>s.p.name+' worked '+s.days+(s.days===1?' day.':' days.')).join(' '))
  }}
}
export function rounds(c,add){
  const ready=doors.filter(d=>c.f.posts[d.i]?.length).map(d=>delivery(c,d)).filter(b=>b.amount)
  if(ready.length)add('rounds','Collect all preserve deliveries',{group:'Housework',hours:ready.length,
    hint:ready.map(b=>b.goods).join(', ')+'. One hour per preserve.'},()=>ready.forEach(b=>b.collect()))
}
export function openDoor(c,i){
  const f=c.f
  return size(f)>=doors[i].need||f.finished.includes(i)||i===2&&c.done('hunt:cradle')||i===4&&c.done('atlas:finish')
}
export function wildScene(c) {
  const f=c.f,d=doors[f.door]
  if(f.page==='doors')return 'Each curtain opens on a different sleeper. Collect species to discover more doors. A resident in a preserve gives you more time to befriend wild things. The weather favours '+hearts[mind(c)]+' (+1 touch).'
  if(f.page==='door')return d.desc+'\n\n'+(f.finished.includes(d.i)?d.ending:d.story)
  if(f.page==='portraits')return size(f)+'/36 portraits. Review a familiar’s habits or find a missing frame. Cross frame and heart at the quilt to raise the sixth species in each column.'
  if(f.page==='column')return d.heart+' · '+d.name+'. '+species.filter(s=>s.heart===d.i).map(s=>frames[s.frame]+' — '+(f.album[s.id]?s.name+' ×'+f.album[s.id]:s.heart===s.frame?'native, absent':'unrecorded')).join('. ')
  if(f.page==='turn'){
    const g=f.glimpse,s=species[g.kind]
    return s.name+' · '+s.place+'. '+s.study+'\n\n'+
      'Quiet all six bells to make a friend. Each touch toggles the named bells between ringing and silent. The last touch gives a temperament.\n\nRinging — '+
      set(g.bits)+'. Touches left '+g.left+'.'+(g.tip?' One shortest path — '+set(path(g.kind,g.bits))+'. Use in any order.':'')
  }
  const ps=keepers(f),site=f.havens[d.i]
  if(f.page==='post')return 'Lend up to two familiars here. They leave the team until recalled. Keep at least one at home. Local heart — '+d.heart+'. Work needs a '+frames[d.frame]+'.'
  return (f.finished.includes(d.i)?d.ending:d.story)+'\n\n'+(site?
    'Residents — '+(delivery(c,d,ps).shifts.map(({p,due,days})=>tag(p)+' ('+(days?days+'d ready':'in '+(due-c.hour)+'h')+')').join(', ')||'none')+'. '+
    (f.finished.includes(d.i)?'':site.helped?'Returning a native needs two residents, including one '+d.heart+' heart.':'Work needs a '+frames[d.frame]+'.'):
    'Start a preserve here. Lend residents to help the sleeper and earn supplies each day.')
}
export function field(c,add){
  const f=c.f,d=doors[f.door],i=d.i
  const nav=(...args)=>option(c,add,...args)
  if(f.page==='doors'||f.page==='portraits')for(const t of doors){
    const visit=f.page==='doors'
    const shortage='Record '+t.need+' species'+(t.i===2?' or earn the Long Kennel’s cradle':t.i===4?' or finish the King’s Survey':'')
    nav('door'+t.i,t.heart+' · '+t.name,visit?'door':'column',()=>{f.door=t.i},
      species.filter(s=>s.heart===t.i&&f.album[s.id]).length+'/6 recorded.',visit&&!openDoor(c,t.i)?shortage:'',visit?'Curtains':'Field book')
  }
  if(f.page==='column'){
    for(const s of species.filter(s=>s.heart===i&&f.album[s.id]))
      add('read'+s.id,s.name,{hours:0,group:'Portraits'},()=>c.log(s.study))
    nav('portraits','Choose another column','portraits')
  }
  if(f.page==='door'){
    for(const s of species.filter(s=>s.heart===i&&(s.frame!==i||f.finished.includes(i))))
      add('find'+s.id,(f.album[s.id]?'Revisit ':'Seek ')+s.name,{group:'Befriend',hint:frames[s.frame]+' · '+s.place+'.'},()=>{
        f.glimpse=scramble(c,s.id)
        f.glimpse.left+=keepers(f).length+extraTouches(c,i)+Number(i===3&&f.imprints.includes(3))
        f.glimpse.perfect=f.glimpse.left-f.glimpse.limit+2
        show(f,'turn')
        c.log('You let one foot dangle over the edge of the dream. Where your toe touches, six little bells come up. '+s.place+'.')
      })
    nav('haven',f.havens[i]?'Visit the preserve':'Lay out a preserve','haven')
    nav('doors','Choose another curtain','doors')
  }
  if(f.page==='turn'){
    const g=f.glimpse
    for(let j=0;j<6;j++){
      const flip=toggle(g.kind,j),newBits=g.bits^flip
      add('tap'+j,'Touch '+hearts[j],{hours:0,group:'Bells',hint:'Toggle '+set(flip)+'. Then ringing — '+set(newBits)+'. '+['Bold','Tender','Sturdy','Fierce','Bright','Shy'][j]+'.'},()=>{
        g.bits=newBits;g.left--
        c.log(hearts[j]+'. '+(newBits?'A small ear flicks.':'The quiet holds.'))
        if(!newBits){
          addPet(c,g.kind,j);c.xp('wild',2);c.give('mothDust')
          if(g.left>=(g.perfect??2+keepers(f).length)){c.give('mothDust');c.log('No wasted notes. Two pinches of dust fall on the quilt.')}
          else c.log('There is a pinch of dust on the quilt.')
          c.mark('bell','Quieted the bells of a wild dream')
        }else if(!g.left)c.log('A sleeper rolls over. The dream goes out like a lamp. You can try the same curtain again.')
        else return
        f.glimpse=null;show(f,'door')
      })
    }
    if(!g.tip)add('hint','Ask Mo for the fingering',{hours:c.rank('lore')>=4?0:1,hint:'Reveal a shortest path.'},()=>{
      g.tip=true;c.log('The housekeeper drums the right notes on your knee. “This is how we used to get the children off to sleep.”')
    })
    nav('away','Wake and leave','door',()=>{f.glimpse=null})
  }
  if(f.page==='haven'||f.page==='post')preserve(c,add,d,nav)
}
function preserve(c,add,d,nav){
  const f=c.f,i=d.i,site=f.havens[i],ps=keepers(f)
  const ready=ps.some(p=>row(p)===d.frame)
  if(f.page==='post'){
    const available=studs(f).reverse()
    list(c,add,available,p=>{
      const ok=row(p)===d.frame,match=note(p)===i
      add('lend'+p.id,tag(p),{group:'Lend',hint:frames[row(p)]+' · '+hearts[note(p)]+(ok?' · can help':'')+(match?' · native heart':''),
        disabled:available.length<2?'Keep one in the loft':''},()=>{
        p.away=d.name;f.posts[i].push(p.id)
        f.team=f.team.filter(id=>id!==p.id)
        if(!f.team.length)f.team.push(studs(f)[0].id)
        p.delivery=c.hour+24
        f.eye=f.team[0];show(f,'haven')
        c.log(p.name+' tests the spring of the boards and the view from the roof. The roof wins.')
      })
    })
    nav('haven','Back to the preserve','haven');return
  }
  if(!site){
    add('build','Stretch a red thread',{cost:{mothDust:1},hours:2,hint:'Mark out a wild preserve. Collect dust by befriending wild dreams.'},()=>{
      f.havens[i]={helped:false,due:0};f.posts[i]=[];c.xp('craft',2)
      c.log('You mark the boundary in red. On this side of the thread no one can call a creature out of its sleep.')
    })
  } else {
    teachWild(c,add,d)
    const bonus=f.imprints.includes(i)
    if(bonus)add('tracks','Review the waking tracks',{hours:0,hint:imprints[i][2]},()=>c.log(imprints[i][1]))
    if(ps.length<2)nav('post','Lend a familiar','post')
    for(const p of ps){
      const own=delivery(c,d,[p])
      add('recall'+p.id,'Recall '+p.name,{hours:0,group:'Residents',hint:own.amount?'Brings home '+own.goods+'.':'Partial days are lost.'},()=>{
        if(own.amount)own.collect()
        f.posts[i]=f.posts[i].filter(id=>id!==p.id);p.away='';delete p.delivery
        c.log('A scratch at the door. '+p.name+' comes home smelling of faraway places.')
      })
    }
    if(ps.length){
      const basket=delivery(c,d,ps),due=Math.min(...basket.shifts.map(s=>s.due))
      add('basket','Collect '+c.item(d.crop).name,{hours:1,disabled:basket.amount?'':'Due in '+(due-c.hour)+'h',
        hint:(basket.amount?basket.goods+'. ':'')+'Up to three full days per resident. Workers gain growth.'},basket.collect)
    }
    if(!site.helped)add('help',d.work,{hours:3,disabled:ready?'':'Lend a '+frames[d.frame],hint:'Help the sleeper. Open the return of the lost native.'},()=>{
      site.helped=true;ps.forEach(p=>learn(c,p,2));c.xp('heart',2);c.give('mothSilk')
      c.log(d.act+' A little length of lunar silk catches on the thread.')
    })
    else if(!f.finished.includes(i))add('restore','Open a wildlife corridor',{hours:4,disabled:ps.length<2||!ps.some(p=>note(p)===i)?'Two residents including a '+d.heart+' heart':'',
      hint:'Bring back the '+species[7*i].name+'. Unlock a sixth wild encounter here.'},()=>{
      f.finished.push(i);c.xp('wild',3);c.give('mothSilk')
      c.log(d.ending+' On the far side of the red thread an old footprint fills with light. '+species[7*i].name+' has come home.')
      if(f.finished.length===6){c.mark('parks','Restored the six lost dream habitats');c.give('mothHour')}
    })
  }
  nav('backdoor','Back to '+d.name,'door')
}

