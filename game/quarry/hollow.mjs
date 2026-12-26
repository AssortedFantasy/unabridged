import {address,area,assay,marks,plot,touches} from './face.mjs'

// The residents are deliberately position-independent. Their lease conditions
// depend on geometry and neighbours. An unhappy neighbour is still a neighbour.
const tenants=[
  ['Aster','bees','Top edge, two columns wide or more. Away from Edie.',1,
    'Aster takes the plugs out of the hives. The first bee flies out cautiously, patting the air ahead of her. Aster has been moving the skeps in a wheelbarrow ever since the hill took the old town.'],
  ['Beck','print shop','Top edge, at least two squares. Away from Grey.',-1,
    'He rubs chalk into the thumb marks on his type cases. “I could have saved the press or the cases. I picked the cases. My mother cut those letters out of spoons.”'],
  ['Col','smithy','Black room at the west or east wall, at least two squares.',2,
    'Col stands at the window and stares across the heather for so long you wonder whether he has heard you. “There,” he says at last. The steeple of his old church goes by.'],
  ['Dot','bread oven','Red room alongside Col.',1,
    'The long pale loaves go into a great wooden chest. Dot covers them as neatly as sleeping children. She lets you eat the one that came out the shape of a shoe.'],
  ['Edie','goat yard','Bottom edge, at least three squares. Away from Dot.',-1,
    'A great iron chain holds the gate shut. To your surprise the goats are all on the outside. “They’ll eat the washing,” Edie tells you. “On a Monday I lock the washing up.”'],
  ['Fly','school','Alongside Edie and Dot.',-1,
    'Equal parts milk and stale bread. Fly soaks them together every morning before the children come. He offers you a spoon.'],
  ['Grey','bath house','Chalk room of three squares or more alongside Dot.',-2,
    'Grey runs the bath water off the bread oven. At noon the whole village smells of clean hair and toast. Children turn up here for their lunch.'],
  ['Hook','night gate','Bottom edge, one row high, alongside Fly.',-1,
    '“How many?” Hook asks, and carves a neat notch in the rail for each person you mention. There’s a little gap between seven and eight where the wood is fresh.']
]
const who=i=>tenants[i][0]
const idAt=(f,i)=>f.seats.indexOf(i)
const side=(r,s)=>({west:r[0]===0,east:r[0]+r[2]===6,north:r[1]===0,south:r[1]+r[3]===4})[s]
const hueAt=(h,i)=>{
  const a=assay(h.grid,h.plan[i],h.limit)
  return a.bad?'':a.hue
}
const names={B:'black',R:'red',C:'chalk','':'draught'}
function good(h,seats,j){
  const i=seats[j]
  if(i<0)return false
  const r=h.plan[i],near=k=>seats[k]>=0&&touches(r,h.plan[seats[k]])
  switch(j){
    case 0:return side(r,'north')&&r[2]>=2&&!near(4)
    case 1:return side(r,'north')&&area(r)>=2&&!near(6)
    case 2:return hueAt(h,i)==='B'&&area(r)>=2&&(side(r,'west')||side(r,'east'))
    case 3:return hueAt(h,i)==='R'&&near(2)
    case 4:return side(r,'south')&&area(r)>=3&&!near(3)
    case 5:return near(3)&&near(4)
    case 6:return hueAt(h,i)==='C'&&area(r)>=3&&near(3)
    case 7:return side(r,'south')&&r[3]===1&&near(5)
  }
}
const happy=(f,j)=>good(f.home,f.seats,j)
const sheltered=f=>f.seats.filter((_,j)=>happy(f,j)).length
// The mat stays at the upper left corner of each old room. When a wall
// disappears, never choose between two households that now share a room.
function followMats(f){
  const seats=f.seats.map(i=>{
    if(i<0)return -1
    const [x,y]=f.home.plan[i]
    return f.last.plan.findIndex(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)
  })
  return seats.map(i=>seats.indexOf(i)===seats.lastIndexOf(i)?i:-1)
}
function place(seats,j,i){
  const a=seats.slice(),k=i===-1?-1:a.indexOf(i)
  if(k!==-1)a[k]=a[j]
  a[j]=i
  return a
}
const empty=()=>Array(8).fill(-1)
export const initialHollow={
  home:null,seats:empty(),pick:-1,leaf:0,book:[null,null,null],round:'',trail:[],lit:[],inTown:''
}
export const airItems={
  quarryLamp:{name:'Parish lantern',slot:'offhand',tags:'light tool brass',traits:{fire:2,sight:2,warmth:2},value:18,desc:'Keep your hand over the horn when you strike a light. The chapel register is written on the inside.'},
  quarryComb:{name:'Comb of house keys',slot:'charm',tags:'key iron',traits:{heart:1,speech:2},value:22,desc:'Nine long iron keys on a copper wire, each stamped with the sign of an occupation. One has no teeth.'}
}
const walks={
  starter:{
    name:'First bread',first:'west',last:'east',seq:[2,3],target:4,cap:2,
    story:'The wind spins in the oven once and there is a stout fire. Dot fills your pockets with hot end crusts.\n\n“Bread makes it a house. There’s an old law about the rest. Get a living coal through the parish and find it still breathing on the other side, they have to count all the houses as one place. Even if there’s nothing underneath.”',
    reward:'Two bread. Start the census.'
  },
  bathing:{
    name:'The Sunday baths',first:'south',last:'north',seq:[6,0],target:3,cap:4,
    story:'On Sundays they run the bath for the new babies. Aster pours a little honey on each name and reads it aloud. The mothers tell you what to look for when the steam goes up.\n\nThere, on the rafters, in letters a child could have made with a wet finger. EIGHT HOUSES AND A TENT.',
    reward:'The names in steam. A parish lantern.'
  },
  census:{
    name:'Lambing week',first:'north',last:'south',seq:[1,5,4],target:3,cap:5,
    story:'Beck hands the first sheet round warm. Fly shows the children how to fold it. At Edie’s a small boy is already reading it to his mother. “Head count, head count,” he says, poking her in the ribs when he comes to the goats.\n\nIn tiny print at the bottom is the name of a woman nobody has counted. Doss. Hook’s daughter, entered under livestock as a drover. There wasn’t a box for a tenant without a roof.',
    reward:'Twelve coin from the census. Investigate a missing name.'
  },
  charter:{
    name:'The moving parish',first:'west',last:'south',seq:[0,1,3,2,4,5,6,7],target:5,cap:8,
    story:'All eight households come to the boundary. Hook signs for the coal, and for the first time a red line comes out of his pen without stopping. It runs along every sill. When he lifts his hand away you feel a floor under your feet.\n\nNobody alive here has paid a ground rent since the hill took the town. Now they can own the ground. It’s about as thick as a farthing.',
    reward:'A charter and a new white hill with a bed of star points.'
  },
  tent:{
    name:'One more for the roll',first:'west',last:'south',seq:[0,1,3,2,4,5,6,-1,7],target:3,cap:9,
    story:'The flame stands still for a beat in a room with no hearth. You hear a small tent stiffen in the wind. “Go on,” a voice in the dark tells you. “He’ll hold the gate.”\n\nDoss comes in after you with the goats. Her father rubs the little gap in the rail with his thumb. “You can mark me down under canvas again,” she says. “I like it fine in there. Just put me above the line this time.”',
    reward:'Enter Doss in the roll. A comb of house keys.'
  }
}
const witness=j=>j<0?'empty room':who(j)
const signs=(walk)=>walk.seq.map(witness).join(' → ')
const change=n=>n>0?'+'+n:String(n)
const heat=(f,i)=>idAt(f,i)<0?-2:({B:-1,R:2,C:0,'':-2})[hueAt(f.home,i)]
const moveSet=f=>f.trail.map(p=>p.room)
function progress(f){
  const w=walks[f.round]
  let n=0
  for(const p of f.trail)if(idAt(f,p.room)===w.seq[n])n++
  return n
}
function open(f,id){
  if(id==='starter')return true
  if(id==='tent')return f.lit.includes('charter')
  if(id==='charter')return f.lit.includes('bathing')&&f.lit.includes('census')
  return f.lit.includes('starter')
}
function status(f,i){
  const j=idAt(f,i)
  return marks[i]+' · '+(j===-1?'vacant':who(j)+(happy(f,j)?' ✓':' ×'))
}
function hold(f){
  return f.seats.map((i,j)=>i===-1?'':who(j)+' '+marks[i]+(happy(f,j)?' ✓':' ×')).filter(Boolean).join(' · ')||'No doors open yet.'
}
function maps(f){
  return plot(f.home.plan)+'\n\n'+hold(f)+' '+sheltered(f)+'/8 settled.'
}
export function hollowText(c){
  const f=c.f
  if(f.round){
    const w=walks[f.round],r=f.trail.at(-1)
    return w.name+' · '+w.first+' to '+w.last+'. Start at 3, finish at '+w.target+'. '+signs(w)+'.\n\n'+maps(f)+'\n\n'+
      (r?'So far · '+moveSet(f).map(i=>marks[i]).join(' → ')+' · heat '+r.temp+'. ':'')+
      (progress(f)===w.seq.length?'All witnesses.':'Next · '+witness(w.seq[progress(f)])+'.')+
      ' Stay at 1–6. Black −1, red +2, chalk 0. Broken or empty −2. Each host may tend the coal once. No room twice. At most '+w.cap+' rooms.'
  }
  if(f.inTown==='archive')return maps(f)+'\n\nEach draft keeps the rooms and their tenants. The quarry remembers the last lift separately. Calling up a draft replaces the current seating.'
  if(f.inTown==='walks')return maps(f)+'\n\nCarry a live coal through rooms sharing a wall. The wind changes its heat on entry. Call at the named houses in order and leave by the stated wall. Only settled households open their doors. Each failed run can be retraced for free.'
  if(f.pick!==-1)return maps(f)+'\n\n'+who(f.pick)+' · '+tenants[f.pick][2]+' A swap exchanges their rooms. A cross means a tenant is waiting for a better arrangement.'
  return maps(f)+'\n\nStone · '+f.home.grid.join(' / ')+'. A mixture or an overloaded lift leaves a draught. Alongside means a shared wall. Choose a household to see which rooms suit them.'+
    (f.home.plan.length<8?' For more rooms, work a new face at the saw, then change the floor plan here. Even four rooms can carry the first fire.':'')
}
export function behind(c,add){
  const f=c.f
  if(!f.last)return
  add('enter',f.home?'Return to the air parish':'Walk round the back of the hole',{hours:0,group:'Weigh house',hint:f.home?'The households keep their rooms.':'Keep the last lift as a floor plan. '+plot(f.last.plan)},()=>{
    c.move('quarryHollow')
    if(!f.home){
      f.home=f.last
      c.mark('air','Found a place to live behind a moving hill')
      c.log('You put one hand against nothing in particular. It opens. The saw cuts are thin walls of air. In the nearest room somebody has left a kettle on an upturned bucket.\n\n“The old place is twelve miles off by now,” Ivy says. “Took us half our lives to move out of the way. Haven’t stopped moving since.” Eight families are waiting on the other side of the heather. You wave them in.')
    }else c.log('Somebody has oiled the hinges. The wind makes hardly a sound.')
  })
}
function hearth(c,draw){
  const f=c.f,w=walks[f.round],path=moveSet(f),last=f.trail.at(-1),temp=last?.temp??3
  const p=progress(f),j=last?idAt(f,last.room):-1
  if(last){
    const changeBy=j<0?0:tenants[j][3]
    if(j>=0&&!last.tended)draw('tend',who(j)+' · '+change(changeBy)+' heat',changeBy<0?'Shade the coal in ash.':'Blow gently into the basket.',()=>{
      last.tended=true;last.temp+=changeBy;c.log('The cinder settles to '+last.temp+'.')
    },'Coal basket',temp+changeBy<1||temp+changeBy>6?'Keep heat at 1–6.':'')
    draw('backstep','Retrace one room','Restore the previous heat.',()=>{
      f.trail.pop();c.log('You follow your own small trail of sparks back.')
    },'Coal basket')
    const need=p!==w.seq.length?'Missing '+witness(w.seq[p])+'.':!side(f.home.plan[last.room],w.last)?'Need the '+w.last+' edge.':temp!==w.target?'Finish at '+w.target+' heat.':''
    draw('witness','Carry the coal out',w.reward,()=>complete(c), 'Coal basket',need)
  }
  draw('abandon','Put the coal back','Try again or move the rooms.',()=>{
    f.round='';f.trail=[];f.inTown='walks';c.log('You bury the coal in ash.')
  },'Coal basket')
  if(path.length>=w.cap)return
  f.home.plan.forEach((r,i)=>{
    if(path.includes(i)||(last?!touches(r,f.home.plan[last.room]):!side(r,w.first)))return
    const k=idAt(f,i)
    if(k===-1&&f.round!=='tent')return
    const n=temp+heat(f,i),reason=k>=0&&!happy(f,k)?'Unsettled.':n<1||n>6?'Would go out or flare.':w.seq.indexOf(k)>p?'Need '+witness(w.seq[p])+' first.':''
    draw('pass'+i,status(f,i)+' · heat '+n,address(r)+' · '+change(heat(f,i))+' on entry.'+(k>=0?' Can tend '+change(tenants[k][3])+'.':''),()=>{
      f.trail.push({room:i,temp:n,tended:false});c.log((k<0?'Canvas lifts.':who(k)+' opens the door.')+' Heat '+n+'.')
    },'Through the wall',reason)
  })
}
function complete(c){
  const f=c.f,id=f.round,w=walks[id]
  f.lit.push(id);f.round='';f.trail=[];f.inTown='walks'
  c.log(w.story);c.xp('heart',2);c.mark(id,w.name+' in the air parish')
  if(id==='starter')c.give('bread',2)
  if(id==='bathing')c.give('quarryLamp')
  if(id==='census')c.give('coin',12)
  if(id==='tent')c.give('quarryComb')
}
export function hollow(c,add){
  const f=c.f
  const draw=(id,label,hint,method,group='Air parish',disabled='')=>add(id,label,{hours:0,group,hint,disabled},method)
  draw('yard','Back to the saw','Rooms and any crossing wait.',()=>{c.move('quarryYard');c.log('The dust comes up to meet you.')})
  if(!f.home)return
  if(f.round){hearth(c,draw);return}
  if(f.pick>=0||f.inTown)draw('hall','Back to the households','Keep the current rooms.',()=>{
    f.pick=-1;f.inTown='';c.log('Eight hooks for eight coats.')
  })
  if(f.inTown==='walks'){
    for(const [id,w] of Object.entries(walks)){
      if(!open(f,id)||f.lit.includes(id))continue
      const absent=w.seq.filter(j=>j===-1?!f.home.plan.some((_,i)=>idAt(f,i)<0):!happy(f,j))
      draw('light'+id,w.name+' · '+w.first+' to '+w.last,signs(w)+'. Finish at '+w.target+' heat. '+w.reward,()=>{
        f.round=id;f.trail=[];c.log('You shake a little ash into the basket. The cinder glows a steady three.')
      },'Boundary fires',absent.length?'Need '+absent.map(witness).join(', ')+'.':'')
    }
    if(f.lit.includes('tent'))draw('roll','Read the household roll','Doss’s new entry.',()=>c.log('Aster, Beck, Col, Dot, Doss, Edie, Fly, Grey, Hook. The second D has been squeezed into the left margin. Someone has drawn a tent over it in red ink.'))
    return
  }
  if(f.inTown==='archive'){
    f.book.forEach((b,i)=>{
      if(b)draw('recall'+i,'Restore lodging '+(i+1),plot(b.home.plan)+' · '+hold(b),()=>{
        f.home=b.home;f.seats=b.seats;f.inTown='';c.log('The houses come back like a breath against a window.')
      },'Lodgings')
      draw('keep'+i,(b?'Replace':'Keep')+' lodging '+(i+1),b?plot(b.home.plan):'Empty slot.',()=>{
        f.book[i]={home:f.home,seats:f.seats};c.log('You shut the deed in the hollow of a brick.')
      },'Store the current plan')
    })
    const seats=followMats(f),kept=seats.filter(i=>i>=0).length
    if(kept)draw('mats','Move the walls around the doormats',plot(f.last.plan)+' · Keep '+kept+' households by their old top left corners. Shared rooms empty. '+sheltered({home:f.last,seats})+'/8 settled afterwards.',()=>{
      f.home=f.last;f.seats=seats;f.inTown=''
      c.log('Each family stands on its own mat while the hill goes through. Nobody lets go of the furniture.')
    })
    draw('recast','Take the latest hole',plot(f.last.plan)+' · '+f.last.grid.join(' / ')+'. All eight households will need seating again. Store this plan first to keep it.',()=>{
      f.home=f.last;f.seats=empty();f.inTown='';c.log('Ivy makes tea for the whole village while you put the walls back up.')
    })
    return
  }
  if(f.pick>=0){
    const j=f.pick,h=f.home
    for(let i=f.leaf*6;i<Math.min(h.plan.length,f.leaf*6+6);i++){
      if(i===f.seats[j])continue
      const seats=place(f.seats,j,i),fits=good(h,seats,j)
      const loses=seats.map((_,k)=>happy(f,k)&&!good(h,seats,k)?who(k):'').filter(Boolean)
      draw('seat'+i,status(f,i)+' · '+(fits?'fits':'waiting'),address(h.plan[i])+' · '+names[hueAt(h,i)]+'. '+(loses.length?'Unsettles '+loses.join(', ')+'.':''),()=>{
        f.seats=seats;f.pick=-1
        c.log(fits?tenants[j][4]:who(j)+' unpacks a few essentials. The trunk stays by the door.')
      },'House '+who(j))
    }
    if(h.plan.length>6)draw('leaf','Next rooms','Wraps back to the first room.',()=>{f.leaf=(f.leaf+1)%Math.ceil(h.plan.length/6);c.log('You go a little farther along the landing.')})
    if(f.seats[j]>=0)draw('vacate','Clear the room','Send '+who(j)+' to tea.',()=>{
      f.seats=place(f.seats,j,-1);f.pick=-1;c.log('All the luggage in a little pyramid outside the door.')
    })
    return
  }
  draw('archive','Change the floor plan','Use the latest quarry lift or store and recall three furnished layouts.',()=>{f.inTown='archive';c.log('The plans are kept folded up in a wall.')})
  draw('fires','Carry the parish fire','A live coal must travel from door to door. Start with Col in the west and Dot in the east.',()=>{
    f.inTown='walks';c.log('A red speck in a basket of ash. All it takes to make a village.')
  })
  tenants.forEach(([name,trade,need],j)=>{
    draw('tenant'+j,name+' · '+trade,need,()=>{f.pick=j;f.leaf=0;c.log(name+' · '+need)},'Households')
  })
}
