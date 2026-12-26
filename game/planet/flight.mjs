import {sites,ring} from './world.mjs'

// Axial coordinates. One pulse adds gravity and the jet to velocity,
// then moves by the resulting vector. Only the end of a pulse makes contact.
export const where=[
  ['The laundry',[0,4],'Fetch a coat big enough for a man made of fire.'],
  ['Tap’s cradle',[-4,0],'Meet Tebb’s little companion.'],
  ['The noon works',[5,-3],'Try starting the old artificial sun.'],
  ['The wake',[-3,5],'Find out what happened to the previous keeper of the light.'],
  ['Whin’s lamp',[0,0],'Bring Hess home.']
]
const gravities=[['Tebb',[3,-1]],['Tap',[-2,1]]]
const compass=['E','SE','SW','W','NW','NE','Coast']
const dirs=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1],[0,0]]
export const xy=a=>'('+a.join(', ')+')'
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]]
export const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]]
export const norm=([q,r])=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))
const equal=(a,b)=>norm(delta(a,b))===0
const pull=a=>gravities.find(([,p])=>norm(delta(p,a))===1)
const airlock='planetHelm'
export const table='planetTable'
export const flight=()=>({ship:null,visits:[],tried:[0,0,0,0,0],records:[0,0,0,0,0],dock:-1,reading:false,hess:false,collars:0})
const reserve=f=>6+Number(f.delivery!=='' )*3+Number(f.spare||false)*2
const brake=f=>f.friends.includes(2)
const back=f=>f.friends.includes(3)
export function newShip(f,id){
  const free=sites.map((_,i)=>f.life[ring(i+3)].some((v,k)=>v===3&&f.friends.includes(k)))
  return {id,pos:[0,0],v:[0,0],turn:0,fuel:reserve(f),free,heavy:false,brake:brake(f),back:back(f),last:null}
}
export function launch(c,id){
  c.f.ship=newShip(c.f,id)
  c.f.dock=-1;c.f.tried[id]++
  c.move(airlock)
  if(id===4){
    const s=c.f.ship
    s.pos=[-3,5];s.dog=[-3,5];s.face=5;s.col=0;s.fuel+=4
    c.log('Hess takes the familiar path northeast towards home. After all these years there is still a trace of red in her tail.')
    return
  }
  c.log('You pull the world out of its groove. The oceans rise six feet and settle. Between your knees, incredibly small, the keeper sits working the safety line.')
}
export function step(s,d){
  const star=pull(s.pos),g=star?delta(star[1],s.pos):dirs[6]
  const heavy=d<6&&s.heavy
  const v=d===7?[0,0]:plus(plus(s.v,g),heavy?plus(dirs[d],dirs[d]):dirs[d])
  const pos=plus(s.pos,v),speed=norm(v)
  const free=d<6&&s.free[d],cost=d>=6?0:(heavy?2:1)-Number(free)
  const goal=where[s.id][1],distance=norm(delta(goal,pos))
  const crash=gravities.find(([,p])=>equal(p,pos))
  const dog=s.dog?(norm(s.dog)===0?s.dog:plus(s.dog,dirs[s.face])):null
  const dock=!distance&&speed<=1&&(!dog||norm(dog)===0)
  const danger=s.fuel<cost?'Out of fuel.':speed>3?'Speed over 3.':crash?'Direct hit on '+crash[0]+'.':norm(pos)>7?'Outside the safety line.':dog&&(norm(dog)>7||gravities.some(([,p])=>equal(p,dog)))?'Whistle to turn Hess away from danger.':''
  return {pos,v,cost,free,speed,dock,distance,danger,dog}
}
function returnHome(c){
  c.f.ship=null;c.f.dock=-1;c.move(table)
  c.log('The keeper hauls you in hand over hand. Away below, the dark patch where you used to be fills with rain.')
}
const direction=(s,d)=>{
  const a=step(s,d)
  return (d===7?'Cast net':compass[d])+' → '+xy(a.pos)+' · '+(a.dock?'moor':a.distance===0?a.speed>1?'too fast':'await Hess':a.distance+' away')
}
const bearings=[
  'Try SE, coast, coast, coast.',
  'Start west, then northwest to skirt Tap. Slow down with an east jet.',
  'The works lie beyond Tebb. Start east then northwest. Let Tebb pull you past him.',
  'Start southwest. Your goal is three steps southwest and two southeast.',
  'To match Hess, fire NE once and coast twice. Whistle northwest. A west jet turns your own velocity northwest.'
]
export function helmScene(f){
  const s=f.ship,star=pull(s.pos),[name,goal]=where[s.id]
  const fueled=s.free.map((free,i)=>free?compass[i]:'').filter(Boolean)
  return [
    name+' '+xy(goal)+' · need '+xy(delta(goal,s.pos))+' · pulse '+s.turn+'/14 · fuel '+s.fuel+'.',
    'Position '+xy(s.pos)+' · velocity '+xy(s.v)+' · pull '+(star?star[0]+' '+xy(delta(star[1],s.pos)):'none')+'. '+(fueled.length?'Free jets from friendly cities · '+fueled.join(', ')+'.':''),
    s.dog?dogLine(s):'',
    'Jets add to velocity. A star one step away pulls even when you coast. Dock at speed 0 or 1. '+(s.heavy?'Double thrust is on. ':'')+'Tebb (3, −1), Tap (−2, 1).',
    f.reading||f.tried[s.id]>1?bearings[s.id]:''
  ].filter(Boolean).join('\n\n')
}
const tags=[[-1,4],[2,1]]
function dogLine(s){
  if(!norm(s.dog))return 'Hess waits at home. Join her at the lamp.'
  const left=tags.filter((_,i)=>!(s.col&(1<<i)))
  return 'Hess '+xy(s.dog)+' → '+xy(plus(s.dog,dirs[s.face]))+' · '+compass[s.face]+'. She trots one step each pulse, immune to pull. Whistle within one step to turn her. She waits at home.'+(left.length?' Optional collars for her to fetch · '+left.map(xy).join(' and ')+'.':' Both collars found.')
}
function pulse(c,d){
  const f=c.f,s=f.ship,a=step(s,d)
  if(s.back)s.last={...s,free:[...s.free],last:null}
  s.pos=a.pos;s.v=a.v;s.fuel-=a.cost;s.turn++;s.heavy=false
  if(d===7)s.brake=false
  if(a.free)s.free[d]=false
  if(a.dog){
    s.dog=a.dog
    tags.forEach((p,i)=>{
      if(equal(p,s.dog)&&!(s.col&(1<<i))){
        s.col|=1<<i;c.log('She puts her nose through the old collar and shakes herself hard. Out comes a little snow.')
      }
    })
  }
  if(a.dock){
    f.dock=s.id
    if(s.id===4){
      f.hess=true
      if(s.col===3&&!c.done('planet:hound')){
        c.mark('hound','Brought Hess home wearing both collars');c.give('planetCollar')
        c.log('The leather of one collar carries Tebb’s teeth marks from when he was small. Whin keeps that one and gives you the silver one.')
      }
      f.collars|=s.col
      c.log('A wet nose presses up against the glass from inside. “There you are, Hess.” Whin kneels to welcome the old sun home.')
      returnHome(c);return
    }
    if(!f.visits.includes(s.id)){
      c.xp('lore',2)
      f.visits.push(s.id)
    }
    f.records[s.id]=Math.min(f.records[s.id]||Infinity,s.turn)
    if(f.visits.length===4)c.mark('map','Carried a world to four ports')
    c.log('Moored at '+where[s.id][0]+' in '+s.turn+' pulses. Best passage · '+f.records[s.id]+'. A string of little black dots runs out on the quay to meet you.')
    f.ship=null;c.move('planetLanding');return
  }
  c.log((d===7?'The sea spreads into a net between the stars. You come to a complete stop. ':a.free?'Far below, a little city lets go its breath. ':'')+'Position '+xy(a.pos)+' · velocity '+xy(a.v)+'. '+(a.distance?'':a.speed>1?'You flash through the mooring too fast.':'The dog is still out there.'))
  if(s.turn>=14){c.log('The safety line goes taut.');returnHome(c)}
}
export function helm(c,add){
  const f=c.f,s=f.ship
  for(let d=0;d<=7;d++){
    if(d===7&&!s.brake)continue
    const a=step(s,d)
    add('jet'+d,direction(s,d),{group:'Pulse',hint:(d===7?'Stop once per flight. ':d===6?'':(s.heavy?'Double ':'')+'Jet '+xy(dirs[d])+' from '+sites[ring(d+3)]+'. ')+'Velocity '+xy(a.v)+' · speed '+a.speed+' · fuel '+a.cost+'.',disabled:a.danger},()=>pulse(c,d))
  }
  const group='Navigation'
  if(s.dog&&norm(s.dog)){
    if(norm(delta(s.pos,s.dog))<=1)dirs.slice(0,6).forEach((v,i)=>{
      if(i!==s.face)add('whistle'+i,'Whistle '+compass[i],{group:'Hess',hours:0,hint:'Next step to '+xy(plus(s.dog,v))+'.'},()=>{s.face=i})
    })
    else add('far','Whistle to Hess',{group:'Hess',disabled:'Come within one step of her.'},()=>{})
  }
  if(f.friends.includes(0))add('double',s.heavy?'Use single jets':'Light both jets',{group,hours:0,hint:'Double a jet for one extra fuel. Resets after this pulse.'},()=>{s.heavy=!s.heavy})
  if(s.back&&s.last)add('undo','Undo the last pulse',{group,hours:0,hint:'The Long Ice can do this once per flight.'},()=>{
    f.ship={...s.last,back:false}
    c.log('For an instant all the stars are twice as bright. Then the world is back where it was.')
  })
  add('flightHelp','Study the star chart',{group,hours:0},()=>{
    f.reading=true
    c.log('Whin draws a honeycomb in the salt. Count the first number along the east row and the second along the southeast row. “Need” is the trip still to go.\n\nE (+1, 0) · SE (0, +1) · SW (−1, +1) · W (−1, 0) · NW (0, −1) · NE (+1, −1).\n\nAdd jet and pull to velocity, then add that velocity to position. Speed counts the shortest path across the honeycomb. At (1, −1) you move one step NE. At (1, 1) you move two steps, E and SE. Only the last hex counts for a collision or landing. A friendly city at strength 3 pays for one jet from the opposite strip.\n\n'+bearings[s.id])
  })
  add('recall','Haul the world home',{group,hours:0,hint:'Abandon this flight. Refuel for free.'},()=>returnHome(c))
}
export function ports(c,add){
  const f=c.f
  where.slice(0,4).forEach(([name,pos,hint],id)=>{
    add('cast'+id,'Sail to '+name+' '+xy(pos),{group:'Launch',hint:hint+(f.records[id]?' Record · '+f.records[id]+' pulses.':'')},()=>launch(c,id))
    if(f.visits.includes(id))add('line'+id,'Follow line to '+name,{group:'Known ports',hint:'Travel directly along the safety line.'},()=>{
      f.dock=id;c.move('planetLanding');c.log('The world rides out on the old line.')
    })
  })
}
export const landExit=(c,add)=>add('home','Haul the world home',{hours:0,group:'Return',hint:'Keep discoveries. Reset the flight.'},()=>returnHome(c))
