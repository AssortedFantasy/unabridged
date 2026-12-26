import {letter,ring,names,species} from './cases.mjs'

// Pure until execution. The hints, the played moves and the wider hunts use
// one adjudicator. A hound colliding with the Eel never touches the ward below.
const title=x=>species[x.kind].name
const next=(x,t,r)=>{
  const steps=species[x.kind].steps
  return steps?ring(x.at+x.dir*steps[t%steps.length]):ring(r+(x.dir<0?3:0))
}
export function start(c,key,script){
  const f=c.f
  return {
    key,rook:script.rook,beat:0,limit:script.turns,
    foes:script.foes.map(x=>({...x})),people:script.people.map(x=>({...x})),
    wards:Array(6).fill(0),teeth:0,feathers:2+(c.rank('wild')>=3?1:0)+(f.rig==='wing'?2:0),
    room:f.rig==='bill'?3:2, doubles:f.wax?2:0,
    walk:script.walk||0,wash:script.wash||[], clashes:0,burials:0,spilled:0
  }
}
function onBeat(board,move){
  const b={...board,beat:board.beat+1,wards:[...board.wards],people:board.people.map(x=>({...x})),foes:board.foes.map(x=>({...x}))}
  const out=[]
  if(move.op==='fly'){
    b.rook=move.to
    b.feathers-=move.cost
  }
  if(move.op==='turn'){
    b.feathers--
    b.foes[move.to].dir*=-1
  }
  if(move.op==='bury'){
    b.wards[move.to]=b.doubles?2:1
    if(b.doubles)b.doubles--
    b.teeth--
    b.burials++
  }
  const land=[[],[],[],[],[],[]]
  for(const x of b.foes){
    x.at=next(x,board.beat,board.rook)
    land[x.at].push(x)
  }
  let failed=''
  for(const [i,hits] of land.entries()){
    if(!hits.length)continue
    const h=letter(i)
    let what
    if(hits.length>1){
      for(const x of hits)x.hp--
      b.clashes++
      what='fight, −1 each'
    }else if(b.wards[i]){
      b.wards[i]--
      hits[0].hp--
      what='snared'
    }else if(b.rook===i&&b.teeth<b.room){
      b.teeth++
      hits[0].hp--
      what='caught'
    }else{
      const victim=b.people.find(x=>x.at===i)
      if(victim){
        b.spilled++
        victim.hp--
        what=victim.name+' bitten'
        if(victim.hp<=0)failed=victim.name+' went out like a light.'
      }else what='miss'
      if(b.rook===i)what='beak full, '+what
    }
    out.push(h+' '+hits.map(title).join(' + ')+' '+what)
  }
  for(const p of b.people)p.at=ring(p.at+b.walk)
  b.foes=b.foes.filter(x=>x.hp>0)
  if(b.beat>=b.limit&&b.foes.length&&!failed)failed='The candles ran down.'
  b.failed=failed
  b.won=!failed&&!b.foes.length
  return [b,out.join(' · ')+(failed?' · hunt lost':b.won?' · hunt won':'')]
}
export const bitten=b=>b.people[0].hp<b.people[0].max
export function moves(b){
  const list=[]
  for(const d of [0,1,-1,2,-2,3]){
    const to=ring(b.rook+d),cost=Math.max(0,Math.abs(d)-1)
    if(cost>b.feathers)continue
    list.push({op:'fly',id:'fly'+to,to,cost,label:(d?'Fly to ':'Stay at ')+letter(to)+(cost?' (−'+cost+' feather'+(cost>1?'s':'')+')':'')})
  }
  if(b.teeth)for(let to=0;to<6;to++){
    if(!b.wards[to]&&!b.wash.includes(to))list.push({op:'bury',id:'bury'+to,to,label:'Bury at '+letter(to)+(b.doubles?' (wax)':'')})
  }
  if(b.feathers)b.foes.forEach((x,to)=>{
    list.push({op:'turn',id:'turn'+to,to,label:'Reverse '+title(x)+' at '+letter(x.at)+' (−1 feather)'})
  })
  return list.map(m=>{
    const [after,hint]=onBeat(b,m)
    return {...m,after,hint}
  })
}
export function summary(b){
  const folk=b.people.map((p,i)=>letter(p.at)+' '+p.name+' '+p.hp+(i===0?(bitten(b)?' (cut)':' (tied)'):'')).join(' · ')
  const tracks=b.foes.map(x=>{
    let at=x.at
    const trail=Array.from({length:Math.min(b.limit-b.beat,x.kind==='eel'?1:4)},(_,n)=>{
      at=next({...x,at},b.beat+n,b.rook)
      return letter(at)
    })
    return title(x)+' '+x.hp+' at '+letter(x.at)+' → '+trail.join(' ')
  })
  const traps=b.wards.map((n,i)=>n?letter(i)+(n>1?' ×2':''):'').filter(Boolean)
  return [
    'Beat '+(b.beat+1)+'/'+b.limit+' · You at '+letter(b.rook)+' · Beak '+b.teeth+'/'+b.room+' teeth · '+b.feathers+' feathers'+(traps.length?' · Wards '+traps.join(', '):'')+(b.doubles?' · '+b.doubles+' wax':''),
    'Strikes in order, next first. '+tracks.join(' · '),
    folk+(b.walk?' · Move '+(b.walk>0?'forward':'back')+' after strikes.':''),
    b.teeth?'Bury a tooth anywhere to free your beak and ward the house. You stay put.':'Fly onto a strike to take a tooth. A full beak cannot catch. Two bites put a person out.'
  ].join('\n\n')
}
export function help(c,b){
  c.log(names.map((name,i)=>letter(i)+' '+name).join(' → ')+' → A. Fly one either way for free. Longer flights cost feathers. Use a feather to reverse a curse for the rest of the hunt, staying still.\n\n'+b.foes.map(x=>title(x)+'. '+species[x.kind].note).join(' ')+'\n\nResolve each strike in order of priority. Two or more curses in a house fight each other. A lone curse hits the ward, then if there is no ward, an open beak. Each such contact removes one tooth from the curse. Otherwise it bites a person or misses. Only teeth caught in your beak can be buried. Buried teeth stay until struck.\n\nRun every curse down to zero teeth within the beat limit. Nobody can take two bites. A loss discards the whole attempt, including any bites.')
}
const groups={fly:'Fly the rook',bury:'Bury one tooth and stay',turn:'Reverse and stay'}
export function play(c,add,finish,slot='hunt'){
  const f=c.f,b=f[slot]
  for(const m of moves(b)){
    add(m.id,m.label,{group:groups[m.op],hours:0,hint:m.hint},()=>{
      f[slot]=m.after
      c.log('Beat '+m.after.beat+'. '+m.hint+'.')
      if(m.after.failed){
        c.log(m.after.failed+' Mother Dight pulls the burnt wick between her fingers. “It’s only wax so far. Have another go.”')
        f[slot]=null
      }else if(m.after.won){
        f[slot]=null
        finish(c,m.after)
      }
    })
  }
  add('rules','Read the rules and tracks',{hours:0},()=>help(c,b))
  add('quit','Melt this attempt',{hours:0,hint:'No change to the living. Any spent rush wax stays spent.'},()=>{
    f[slot]=null;c.log('A warming pan under the table. The six houses run together.')
  })
}

