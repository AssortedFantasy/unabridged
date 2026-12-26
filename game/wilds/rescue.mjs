// A litter, one or two hunters and six fixed speakers. All motion uses the
// same shortest paths in the preview and on the ground. A horn can pull
// round a corner. A hunter aims at the old position, not the projected one.
import {animals,local,habitats,lands,clip} from './life.mjs'
import {ringing} from './ear.mjs'
export const calls=[
  {k:'woods',name:'Fire in the charcoal pits',young:2,hunt:11,start:[6],claws:[8],nest:2,walls:[4],size:3,max:7,
    story:'The cook has been standing in the doorway with her apron full of tiny grey bodies. One got away. A loose plank turns the pit into a trap. A red lace fox is coming up under the planks.',
    home:'The mouse comes in headfirst through the drainpipe. It has a whole sloe in its mouth. The cook manages to finish peeling an apple before she starts to cry.'},
  {k:'fen',name:'The floating school',young:4,hunt:11,start:[0,2],claws:[4],nest:7,walls:[],brush:[3,5],size:3,max:7,
    story:'Two paddle rabbits marooned on a scrap of turf each. At the centre of the channel between them a pair of whiskers sticking straight up. The water rats have eaten the floor out of the school again.',
    home:'A rabbit sits down in each of the two empty places. The children take up their slates. No one will admit they have been leaving out carrots.'},
  {k:'high',name:'Goat track in a gale',young:4,hunt:10,start:[12,13],claws:[6],nest:3,walls:[2,5,10],brush:[8],size:4,max:10,
    story:'The goats have taken the long way round. Their prints cover every inch of a little door in the mountain. The two pikas that used to live behind it are out in the wind.',
    home:'Their whistles carry a long way now the wind’s gone down. Ro writes out a line of the call on your cuff and tells you to hang on to it.'},
  {k:'under',name:'The tin stars',young:8,hunt:10,start:[0,3],claws:[4,11],nest:14,walls:[6,9],brush:[5,10,13],size:4,max:10,
    story:'Miners leave tin stars at the edge of shafts where the floor has gone. Two bats caught in the crossfire of a pair of chime owls are calling back and forth across one such shaft.',
    home:'One of the bats finds a little space in Ro’s collar. You finish the watch in silence. It gets off at the next pillar.'},
  {k:'frost',name:'Save the hunters',young:11,hunt:12,start:[12,15],claws:[5,7],nest:1,walls:[9,10],brush:[4,6],size:4,max:11,
    story:'The last two white fox cubs on a drifting pan. Crack bears fishing at the rim. Even an hour ago you could have walked across to fetch them.',
    home:'Ro counts the toes on the first forepaw out of the crate. Six. You look at her. “They take after their father,” she says. “We had him here one winter.”'},
  {k:'ruin',name:'A nest behind the bell',young:2,hunt:10,start:[0,8,15],claws:[14],nest:3,walls:[2,6,9],brush:[12,13],size:4,max:12,
    story:'A clapper is about to fall. Three young doves, still wearing yellow wires of down in their new feathers, have to cross the entire tower on foot.',
    home:'The clapper goes at evensong. The pigeons lift in a single dark sheet. The three that can’t fly yet make a passable attempt.'},
]
export const taigaCall={k:'frost',name:'The print in the doorway',young:5,hunt:12,start:[0,12],claws:[3,9],nest:7,walls:[5,10],brush:[1,6,14],size:4,max:11,
  story:'A winter runner has brought you a map of the river under a mammoth’s heel. Two blue shag calves stand bellowing in the abandoned print. The bears have smelt their birth blood. Ul has put your receivers up in the trees.',
  home:'The blue calves find the trail and fall in behind Red. Now the herd has a pair of scouts. Ro gives you a headset made for four ears. Take the scouts to the Birch Hospice.'}
export const boardOf=id=>id===6?taigaCall:calls[id]
const point=(n,p)=>'ABCD'[p%n]+(1+Math.floor(p/n))
const edges=(b,p)=>{
  const n=b.size
  return [p-n,p%n>0?p-1:-1,p%n<n-1?p+1:-1,p+n].filter(x=>x>=0&&x<n*n&&!b.walls.includes(x))
}
const tables=new Map()
function paths(b){
  if(tables.has(b))return tables.get(b)
  const n=b.size**2
  const rows=Array.from({length:n},(_,i)=>{
    const queue=[i],d=Array(n).fill(99);d[i]=0
    for(const p of queue){
      for(const j of edges(b,p))if(d[j]===99){d[j]=1+d[p];queue.push(j)}
    }
    return d
  })
  tables.set(b,rows);return rows
}
const choices={
  kin:['Parent','Young follow the horn. Hunters pursue their nearest young.'],
  bait:['Scratching','Hunters follow the horn. Young stay still.'],
  fear:['Alarm','Young and hunters flee the horn.'],
  trumpet:['Mammoth horn','Young approach. Hunters retreat.'],
  scout:['Blue scout','Only the youngster furthest from home moves. Hunters stand still.'],
  echo:['Loaded wire','Use your own field recording.'],
}
export function freshBoard(id){
  const s=boardOf(id)
  return {id,kids:s.start.slice(),foes:s.claws.slice(),turn:0,noise:'kin',lost:false,used:false,last:null}
}
const row=(b,a)=>a.map(k=>k===-1?'home':point(b.size,k)).join(' + ')
function effect(e,b){
  const a=animals[e.chosen]
  if(!a)return null
  const q=e.voices[a.id][e.alarm?'alarm':'call']
  return {
    step:(a.home===b.k||a.i===b.young||q===6)?2:1,
    stop:q>=4||a.prey.includes(b.hunt),
    flee:e.alarm,
  }
}
function explain(e,b){
  const v=effect(e,b)
  return (v.flee?'Young flee ':'Young approach ')+v.step+' step'+(v.step===1?'':'s')+'. '+(v.stop?'Hunters freeze.':'Hunters pursue.')+' Once per attempt.'
}
function next(b,d,p,target,away=false){
  const opts=edges(b,p)
  return opts.reduce((best,a)=>(d[target][a]-d[target][best])*(away?-1:1)<0?a:best,p)
}
// Catch at the end of a move or in a head-on swap. Rescue overrides
// capture. Hiding under brush protects only the young on that square.
export function prediction(r,e,horn){
  const b=boardOf(r.id),d=paths(b),type=r.noise,v=type==='echo'?effect(e,b):null
  const behind=type==='scout'?r.kids.reduce((i,x,j)=>x<0?i:i<0||d[x][b.nest]>d[r.kids[i]][b.nest]?j:i,-1):-1
  const kids=r.kids.map((x,k)=>{
    if(type==='scout'&&k!==behind)return x
    if(x<0||type==='bait')return x
    for(let j=0;j<(v?.step||1);j++){
      x=next(b,d,x,horn,type==='fear'||v?.flee)
      if(x===b.nest)return -1
    }
    return x
  })
  const foes=r.foes.map(x=>{
    if(v?.stop||type==='scout')return x
    if(type==='fear'||type==='trumpet')return next(b,d,x,horn,true)
    if(type==='bait')return next(b,d,x,horn)
    const seek=r.kids.filter(p=>p>=0).reduce((best,p)=>d[x][p]<d[x][best]?p:best)
    return next(b,d,x,seek)
  })
  const hit=kids.some((x,i)=>x>=0&&!b.brush?.includes(x)&&foes.some((foe,j)=>foe===x||foe===r.kids[i]&&r.foes[j]===x))
  const success=kids.every(x=>x<0)
  const lost=hit?'Intercepted':!success&&r.turn+1>=b.max?'Out of time':''
  return {kids,foes,success,lost}
}
export function rescueScene(c){
  const e=c.f.ear,r=e.board,b=boardOf(r.id),n=b.size
  const terrain=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{
    const i=x+y*n,who=[r.kids.includes(i)&&'young',r.foes.includes(i)&&'hunter',i===b.nest&&'home',b.brush?.includes(i)&&'cover',b.walls.includes(i)&&'rock'].filter(Boolean).join('+')
    return point(n,i)+(who?' '+who:'')
  }).join('  ·  ')).join('\n')
  return [b.name+' · '+r.turn+'/'+b.max+' calls. Home '+point(n,b.nest)+'.',
    local[b.k][b.young].name+' · '+row(b,r.kids)+'\n'+local[b.k][b.hunt].name+' · '+row(b,r.foes),terrain,
    r.lost?'Ro scoops the animals into a safety net. Reset to try again.':choices[r.noise][0]+' · '+(r.noise==='echo'?explain(e,b):choices[r.noise][1]),
    'One step, no diagonals. Equal routes favour north, west, east, then south. Reach home before interception. Cover protects you.'].join('\n\n')
}
export function startBoard(c,id){
  const e=c.f.ear,b=boardOf(id)
  e.board=freshBoard(id);e.room='rescue'
  c.log(b.story+'\n\nRo sets the snares loose to catch any animal you can’t guide home. Choose a call and throw it to a horn. Read the landing places before you choose.')
}
function success(c){
  const f=c.f,e=f.ear,r=e.board,b=boardOf(r.id),l=f.land[b.k]
  c.log(b.home)
  const previous=e.won[r.id]
  e.won[r.id]=Math.min(r.turn,previous||r.turn)
  if(!previous){
    c.xp('wild',2)
    if(r.id===6){
      c.give('wildsYoke');c.mark('shag','Brought the two blue calves out of a mammoth print')
    }else{
      l.pop[b.young]=clip(l.pop[b.young]+2)
      e.settled[b.k]=b.young
      c.log('Two groups returned to '+habitats[b.k][0]+'. The new warning post protects '+local[b.k][b.young].name+' from the last loss in the daily census. A clear recording can retune it.')
      if(c.mark('litter','Worked the rescue horns through the night'))c.give('wildsDisc')
    }
    if(calls.every((_,i)=>e.won[i])){
      if(c.mark('shelter','Put all six warning posts in service')){
        c.give('wildsSounder')
        c.log('On your last night the rescue crew come to the Loft with a spare portable warning post. You can install it in any landscape with a clear recording.')
      }
    }
    if(Object.keys(e.won).length===2)c.log('When you go to take down the speaking tubes, one of them goes on talking. Ro asks you to look at a few odd wires in her desk.')
  }else if(r.turn<previous)c.log('Your shortest passage yet. Ro makes a new notch on the side of the horn.')
  e.board=null;e.room='board'
}
export function rescue(c,add){
  const f=c.f,e=f.ear,r=e.board,b=boardOf(r.id),group='Rescue horns'
  if(!r.lost){
    for(const [type,[name,hint]] of Object.entries(choices)){
      if(type===r.noise||type==='trumpet'&&!c.state.bag.taigaCall||type==='scout'&&!c.state.bag.taigaSpool||type==='echo'&&(!e.chosen||r.used))continue
      add('noise'+type,type==='echo'?ringing(e):name,{group,hours:0,hint:type==='echo'?explain(e,b):hint},()=>{r.noise=type})
    }
    const n=b.size
    for(const i of new Set([0,n-1,n*(n-1),n*n-1,b.nest,...n===4?[4,11]:[4]])){
      if(b.walls.includes(i))continue
      const after=prediction(r,e,i)
      const hint='Young '+row(b,after.kids)+' · hunters '+row(b,after.foes)+(after.lost?' · '+after.lost:after.success?' · All home':'')
      add('throw'+i,choices[r.noise][0]+' at '+point(n,i),{group:'Throw the sound',hours:0,hint},()=>{
        r.last={kids:r.kids,foes:r.foes,noise:r.noise,used:r.used}
        r.turn++
        if(r.noise==='echo'){r.used=true;r.noise='kin'}
        r.kids=after.kids;r.foes=after.foes;r.lost=after.lost
        c.log(hint+'.')
        if(after.success)success(c)
      })
    }
  }
  if(r.last)add('rehearse','Go back one call',{group,hours:0,hint:'One correction. The next call gives you another.'},()=>{
    Object.assign(r,r.last);r.last=null;r.turn--;r.lost=false
  })
  add('newWatch','Reset this rescue',{group,hours:0},()=>startBoard(c,r.id))
  add('suspendWatch','Call off the rescue',{group,hours:0,hint:'Everyone goes into the net. Keep the previous results.'},()=>{e.board=null;e.room='board'})
}
export function boardList(c,add){
  const e=c.f.ear
  for(const [id,b] of [...calls,...c.done('taiga:north')?[taigaCall]:[]].entries()){
    add('rescue'+id,b.name+(e.won[id]?' · best '+e.won[id]:''),{group:'Night work',hours:e.won[id]?0:2,hint:habitats[b.k][0]+' · '+b.start.length+' young, '+b.claws.length+' hunters · '+b.max+' calls.'},()=>startBoard(c,id))
  }
}
export function posts(c,add){
  const f=c.f,e=f.ear
  const movable=c.has('wildsSounder')
  for(const k of lands){
    const current=e.settled[k]
    if(current===undefined&&!movable)continue
    const a=animals[e.chosen]
    if(a?.home===k&&a.i!==current){
      const q=e.voices[a.id][e.alarm?'alarm':'call']
      add('tune'+k,'Set a warning post for '+a.name,{group:'Warning posts',hours:1,disabled:q<4?'Load a recording of quality four or better.':'',hint:current===undefined?'Move the portable post here.':'Replace the lookout for '+local[k][current].name+'.'},()=>{
        if(current===undefined){
          if(e.mobile)delete e.settled[e.mobile]
          e.mobile=k
        }
        e.settled[k]=a.i
        c.log('You cut the impression into the diaphragm. Every evening the little vane on the roof will turn it over and over.')
      })
    }
  }
}
