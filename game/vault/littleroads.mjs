// The hill is one-to-one on top and one-to-twelve below. Each household
// takes charge of a different kind of connection. No change until installed.
import {intact,walk,gate,row,pos,records,plans,list,route,powered,around} from './rules.mjs'
const houses={
  key:['Quince’s short cut','Walk between the ends in one step. Workers and freight use it. Invaders too. Roofs, water and guard range unchanged.',
    'The woman with the broom was first through. Well before the dust settled she had a chair out and a bowl of cherries on her lap. “This was High Street, you know. The cherry trees used to meet in the middle.”'],
  frost:['The bean children’s aqueduct','Send up to two water from the first end to the second each watch, after the springs but before gravity. Drain into C1 or feed a wheel.',
    'Water in one drain. Water out of the other. A long time in between, enough for the pale roots to put out little bean leaves. The children ask one another when they got so tall.'],
  bolt:['Kiln belt','Carry power both ways. A driven wheel or live rail at either end powers the other end and any rails beyond.',
    'The potter has his turntable on the belt. For the first time since his return he has made a bowl for two people, wide enough for the steam to rise up between their faces.'],
  well:['The sisters’ speaking tube','Share a Fighting step and a guard stand across the two ends in siege. The step protects against gunfire at the far end.',
    'The order to fire came down in the voice of someone’s grandmother, inquiring whether they had all had enough. They gave the attackers an extra round.'],
  hall:['Penny railway','Send up to eight goods from the first pile to the second before hauling. Unload straight into stock at C1. Works even under water.',
    'Eight small engines, two a side on a little red square of tablecloth. On each footplate a conductor in a hat with the word CONDUCTOR on it. The old Sutt and the new Sutt argue for hours about the hats.'],
  heart:['Moving house','Exchange buildings, orders, workers and bed reservations. The rocks, piles, fittings and roof supports stay put. Check your roofs before the next watch.',
    'A kitchen goes by with broth still simmering on the hob. Or perhaps it’s the hill that’s passing the kitchen. Through the red door everything looks just the right size.'],
  second:['Cherry Lane','A second walking short cut. Use four different rooms across the two streets.',
    'A child with cherry stones in his pocket asks if he may have a little patch of ground. Quince brings her chair along the lane to supervise.'],
}
export const littleItems={
  vaultLane:{name:'House key of Cherry Lane',tags:'brass art',slot:'charm',traits:{haul:2,heart:1},desc:'A little key on a ribbon of table linen. Your name is on the door at the far end of the lane.'},
}
const streets=f=>f.kennel?.ways||{}
export function pair(f,id){
  const p=streets(f)[id]
  return p&&p.every(i=>intact(f.rooms[i]))?p:null
}
export function bell(f,i){
  const path=pair(f,'well')
  return path?.includes(i)?path.find(x=>x!==i):-1
}
function use(c,id,out){
  const f=c.f,k=f.kennel
  if(k.used.includes(id))return
  k.used.push(id)
  records(f,houses[id][0]+' in service.')
  out.push(houses[id][2])
  if(k.used.length===3){
    c.mark('street','Gave the people under the table a High Street')
    c.give('vaultLane')
    out.push('Quince has a house key for you. You may now build Cherry Lane, a second walking short cut.')
  }
  if(k.used.length===Object.keys(houses).length){
    c.mark('neighbours','Gave every household on the underside a trade')
    c.give('gem',3)
    out.push('They bring you a model of your own house, all made out of a jewel. You look in at the window. There you sit at the table, looking back. Two more houses where you had left your shoes.')
  }
}
export function drink(c,out){
  const f=c.f,water=pair(f,'frost')
  if(!water)return
  const [a,b]=water.map(i=>f.rooms[i])
  const n=Math.min(a.wet,Math.max(0,5-b.wet),2)
  if(n){
    a.wet-=n
    if(water[1]!==gate)b.wet+=n
    use(c,'frost',out)
  }
}
export function goods(c,out){
  const f=c.f,rail=pair(f,'hall')
  if(!rail)return
  const [i,j]=rail,a=f.rooms[i].pile,b=j===gate?f.stock:f.rooms[j].pile
  let room=8
  for(const key of Object.keys(a)){
    const n=Math.min(room,a[key])
    if(!n)continue
    a[key]-=n;b[key]=(b[key]||0)+n;room-=n
  }
  if(room<8){
    use(c,'hall',out)
    out.push('Penny railway · '+(8-room)+' loads to '+pos(j)+'.')
  }
}
export function crossings(c){
  const f=c.f,k=f.kennel,out=[]
  if(!k?.ways)return out
  for(const id of ['key','second']){
    const p=pair(f,id)
    if(p&&!k.used.includes(id)&&p.every(i=>walk(f.rooms[i]))&&p[0] in route(f.rooms))use(c,id,out)
  }
  const belt=pair(f,'bolt')
  if(belt&&!k.used.includes('bolt')&&powered(f).has(belt[0]))use(c,'bolt',out)
  const horn=pair(f,'well'),at=f.invader?.at
  if(horn?.includes(at)){
    const other=bell(f,at)
    if(f.rooms[other].site==='keep'||f.stand===other)use(c,'well',out)
  }
  return out
}
function disconnect(f,id){
  const p=streets(f)[id]
  if(!p)return
  if(id==='key'||id==='second')for(const i of p)delete f.rooms[i].alley
  delete f.kennel.ways[id]
}
function exchange(c,x,y){
  const f=c.f,a=f.rooms[x],b=f.rooms[y],out=[]
  const mirror=i=>i===x?y:i===y?x:i
  // Only fields which travel with a job. Water, spring caps, rigs, posts,
  // traps, rails, strain and remaining rock stay in their geological room.
  for(const key of ['site','order','off']){
    const old=a[key]
    if(key in b)a[key]=b[key];else delete a[key]
    if(old===undefined)delete b[key];else b[key]=old
  }
  for(const p of f.people){p.job=mirror(p.job);p.bed=mirror(p.bed);p.work=mirror(p.work)}
  use(c,'heart',out)
  c.log('The buildings at '+pos(x)+' and '+pos(y)+' trade places. Check for weak roofs. '+out.join(' '))
}
function brief(f,i){
  const r=f.rooms[i]
  return [pos(i),i===gate?'Gate':r.site?plans[r.site][0]:'empty',r.rails?'rail':'',r.wet?'water '+r.wet:'',r.strain?'cracked':'',list(r.pile)].filter(Boolean).join(' · ')
}
const arrow=id=>id==='hall'||id==='frost'?' → ':' ↔ '
const summary=(f,id)=>streets(f)[id]?streets(f)[id].map(pos).join(arrow(id))+(pair(f,id)?'':' (blocked)'):''
export function roadMark(f,i){
  if(!f.kennel?.ways)return ''
  return Object.entries(streets(f)).filter(([,path])=>path.includes(i)).map(([id])=>houses[id][0]+' · '+summary(f,id)+'.').join(' ')
}
export function littleText(f){
  const k=f.kennel,id=k.laying
  if(id){
    return [houses[id][0],houses[id][1],k.pin<0?'Pick a start in any open room.':'From '+brief(f,k.pin)+'. Choose the other end.'].join('\n\n')
  }
  return ['Every family can lend the hill a single connection through the smaller village. Replacing or taking one down is free. Sealing either end or letting it fall interrupts service. Each first use goes into the town chronicle. Three working links earn another street.',
    'Already used · '+(k.used.map(id=>houses[id][0]).join(', ')||'none')+'.',
    ...Object.keys(k.ways).map(key=>houses[key][0]+' · '+summary(f,key))].join('\n\n')
}
export function little(c,add){
  const f=c.f,k=f.kennel,id=k.laying
  if(!id){
    for(const [key,[name,hint]] of Object.entries(houses)){
      if(key==='second'?!c.done('vault:street'):!k.done.includes(key))continue
      add('little'+key,(k.ways[key]?'Move ':'')+name,{hours:0,hint,group:'Connections'},()=>{
        k.laying=key;k.pin=-1;c.log(name+'. '+hint)
      })
      if(k.ways[key])add('unlay'+key,'Take down '+name,{hours:0,hint:summary(f,key),group:'Remove'},()=>{
        disconnect(f,key);c.log('The last passengers go through backwards. Quince boards up the little doors.')
      })
    }
    return
  }
  add('littleBack','Keep things as they are',{hours:0},()=>{k.laying='';c.log('Rind rolls up the plan.')})
  const d=route(f.rooms),x=k.pin,door=id==='key'||id==='second',swap=id==='heart'
  for(const [i,r] of f.rooms.entries()){
    if(!intact(r)||i===x||swap&&i===gate||id==='hall'&&i===gate&&x<0)continue
    const conflict=door&&r.alley!==undefined&&!k.ways[id]?.includes(i)
    const disabled=conflict?'Already on another short cut.':
      door&&x>=0&&around(x).includes(i)?'Already adjacent.':
      swap&&!(i in d)?'Connect to C1 first.':
      swap&&x>=0&&!(x in d)?'Connect the first room to C1.':
      swap&&x>=0&&!r.site&&!f.rooms[x].site?'Both rooms empty.':''
    add('little'+pos(i),brief(f,i),{group:'Level '+row(i),hours:swap&&x>=0?2:0,disabled,
      hint:x<0?'Start here.':swap?'Exchange now. Reservations move too.':pos(x)+arrow(id)+pos(i)+'. Replace any previous '+houses[id][0]+'.'},()=>{
      if(x<0){k.pin=i;c.log('Rind wets the end of the pencil and draws a door at '+pos(i)+'.');return}
      k.laying=''
      if(swap){exchange(c,x,i);return}
      disconnect(f,id)
      k.ways[id]=[x,i]
      if(door){f.rooms[x].alley=i;f.rooms[i].alley=x}
      c.log(houses[id][0]+' · '+summary(f,id)+'. '+houses[id][1])
    })
  }
}
