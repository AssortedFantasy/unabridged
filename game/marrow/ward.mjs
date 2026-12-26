// Unworn wards are three rows of four rooms. This module knows nothing
// about inventory or menus. Every command returns a new, forecastable board.
export const squares='ABCDEFGHIJKL'
export const rooms=[...squares]
export const directions=['north','east','south','west']
const x=p=>squares.indexOf(p)%4,y=p=>Math.floor(squares.indexOf(p)/4)
export const dist=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))
export function along(p,d){
  const q=squares[squares.indexOf(p)+[-4,1,4,-1][d]]
  return q&&dist(p,q)===1?q:''
}
const perches=(a,b)=>Math.max(Math.abs(x(a)-x(b)),Math.abs(y(a)-y(b)))
export const face=d=>['↑','→','↓','←'][d]
export const unit=(b,p)=>b.foes.find(o=>o.p===p)
export const clear=(b,p)=>p&&p!==b.you&&!b.homes.includes(p)&&!unit(b,p)
const bars=[1,2,3]
export const reaches=(kit,stat)=>bars[Number(kit[stat]>=2)+Number(kit[stat]>=4)]
export const walking=(kit,p,q)=>kit.spring>=4?dist(p,q)<=2:kit.spring>=2?perches(p,q)===1:dist(p,q)===1
export const strength=kit=>1+Math.floor(kit.fang/2)
export const seeing=(kit,b,o)=>dist(b.you,o.p)<=reaches(kit,'sight')
export const singing=(kit,b,o)=>dist(b.you,o.p)<=reaches(kit,'song')
export function makeBoard(s,kit){
  return {you:s.you,gate:s.gate,homes:s.homes,life:2+kit.dock+Math.floor(kit.armor/3),guard:2+Math.floor(kit.armor/2),ward:0,
    turn:1,left:2,foes:s.foes.map(([name,p,d,spin,hp=2,power=1],i)=>({name,p,d,spin,hp,power,id:i})),
    chimes:s.chimes||'',saved:[],lost:[],help:true,bite:kit.bite,used:[],over:false}
}
export function target(b,o){
  let p=o.p
  while(p=along(p,o.d)){
    if(p===b.you)return {p,name:'you'}
    if(b.homes.includes(p))return {p,name:'home '+p}
    const hit=unit(b,p)
    if(hit)return {p,name:hit.name}
  }
  return {p:'',name:'clear'}
}
export const sightline=b=>b.foes.map(o=>o.name+' aims at '+target(b,o).name+(o.power>1?' ×'+o.power:'')+(o.spin?' then '+face((o.d+o.spin+4)%4):' fixed')).join(' / ')
export function boardText(b){
  const cell=p=>{
    let t=p===b.you?'you':b.homes.includes(p)?'home':b.chimes.includes(p)?'bell':p===b.gate?'gate':'–'
    const o=unit(b,p)
    if(o)t=o.name+face(o.d)+(b.chimes.includes(p)?'♫':'')
    return p+' '+t
  }
  return [0,4,8].map(i=>rooms.slice(i,i+4).map(cell).join('   /   ')).join('\n')
}
const duplicate=b=>({...b,foes:b.foes.map(o=>({...o})),saved:b.saved.slice(),lost:b.lost.slice(),used:b.used.slice()})
function hit(b,o,n,log){
  o.hp-=n
  if(o.hp<=0){
    log.push(o.name+' breaks')
    b.lost.push(o.name);b.foes=b.foes.filter(v=>v!==o)
  }else log.push(o.name+' loses '+n)
}
function ring(b,log){
  if(!b.chimes.includes(b.you))return
  b.chimes=b.chimes.replace(b.you,'')
  log.push('bell '+b.you+' rings')
}
function move(b,o,p,log){
  if(p===b.gate){
    b.saved.push(o.name)
    b.foes=b.foes.filter(v=>v!==o)
    log.push(o.name+' goes free')
  }else o.p=p
}
function resolve(b,s,kit,log){
  // Lock all shot lines before casualties. Every shooter gets its last shot.
  const shots=b.foes.map(o=>[target(b,o).p,o.power])
  for(const [p,power] of shots)if(p){
    if(p===b.you){
      const n=Math.max(0,power-b.ward)
      b.ward=Math.max(0,b.ward-power)
      b.guard-=n
      log.push(n?'your cast loses '+n:'a shot glances off')
    }else if(b.homes.includes(p)){
      b.life-=power;log.push('home '+p+' loses '+power)
    }else {
      const o=unit(b,p)
      if(o)hit(b,o,power,log)
    }
  }
  b.ward=0
  if(b.guard<=0||b.life<=0){b.over=true;return}
  if(b.turn===s.turns||(!b.foes.length&&!b.chimes)){b.over=true;return}
  for(const o of b.foes)o.d=(o.d+o.spin+4)%4
  if(s.wind!=null){
    const d=s.wind[b.turn-1]
    // Move from the leading edge back so a whole line can travel together.
    const edge=o=>[y(o.p),-x(o.p),-y(o.p),x(o.p)][d]
    for(const o of [...b.foes].sort((a,b)=>edge(a)-edge(b))){
      const p=along(o.p,d)
      if(clear(b,p))move(b,o,p,log)
    }
    log.push('wind '+directions[d])
  }
  if(s.jump){
    b.gate=s.jump[b.turn-1]
    const o=unit(b,b.gate)
    if(o)move(b,o,b.gate,log)
  }
  b.turn++;b.left=2;b.used=[]
}
export function command(start,s,kit,a){
  const b=duplicate(start),log=[]
  const o=b.foes.find(v=>v.id===a.i)
  if(a.kind==='walk'){b.you=a.p;ring(b,log)}
  if(a.kind==='push')move(b,o,a.p,log)
  if(a.kind==='turn')o.d=(o.d+a.d+4)%4
  if(a.kind==='snip')hit(b,o,strength(kit),log)
  if(a.kind==='trade'){
    const p=b.you;b.you=o.p;move(b,o,p,log);ring(b,log)
  }
  if(a.kind==='shield')b.ward+=2
  if(a.kind==='rest')b.left=1
  if(a.kind==='stitch')b.life++
  if(a.kind==='sun'){
    b.bite=false;b.left+=2
  }
  if(a.kind==='echo'){
    b.help=false
    if(kit.helper==='bell')for(const v of b.foes)v.d=(v.d+2)%4
    if(kit.helper==='house')b.life+=2
    if(kit.helper==='hook')move(b,o,b.gate,log)
    if(kit.helper==='print')for(const v of b.foes)v.spin=0
    if(kit.helper==='haze')b.ward+=4
    if(kit.helper==='key')b.left+=2
  }
  b.used.push(a.kind)
  if(--b.left===0)resolve(b,s,kit,log)
  if(!b.foes.length&&!b.chimes)b.over=true
  return {b,log}
}
export const won=(b,s)=>b.over&&b.guard>0&&b.life>0&&!b.chimes&&b.saved.length>=(s.free||0)&&
  (!s.keep||b.saved.includes(s.keep))&&(!s.empty||!b.foes.length)&&(!s.kind||!b.lost.length)
export const shortfall=(b,s)=>[
  b.guard<=0&&'Your cast has come apart',b.life<=0&&'The ward has fallen',b.chimes&&'Bells still silent at '+b.chimes,
  b.saved.length<(s.free||0)&&'Free at least '+s.free,
  s.keep&&!b.saved.includes(s.keep)&&'Guide '+s.keep+' through the gate',
  s.empty&&b.foes.length&&'Clear all the streets',
  s.kind&&b.lost.length&&'Let no one break'
].filter(Boolean).join(' · ')

