import {inner,step,door,here,teeth,wild,alive,residents,noise,say,label,seq} from './site.mjs'
import {markHurt,injured,hit,breach} from './hunt.mjs'

// Short-lived flames still leave hot smoke. A shut, unsealed door holds most
// smoke, a wet rag holds all of it. An open window gives it a way out.
export function draft(g,i,j) {
  const d=i-j
  return (g.direction==='N'&&d===3)||(g.direction==='S'&&d===-3)||
    (g.direction==='W'&&d===1)||(g.direction==='E'&&d===-1)
}
export function smother(g,m,amount) {
  m.fire=Math.max(0,m.fire-amount)
  m.air+=2;m.smoke=Math.max(0,m.smoke-amount)
}
function catchFire(g,i) {
  const m=g.map[i]
  if(m.fire||m.fuel<=0||m.air>0) return
  m.fire=1
  say(g,'Flame at '+label(i)+'.')
}
export function weatherStep(g) {
  const copy=g.map.map(m=>m&&{smoke:m.smoke,fire:m.fire})
  const ignitions=[]
  for(const room of g.map) {
    if(!room||!inner(room.i)) continue
    const i=room.i
    const neighbours=step(g,i)
    const vents=neighbours.filter(j=>!inner(j)&&!door(g,i,j).hp)
    let smoke=Math.max(0,room.smoke-1)
    for(const j of neighbours) {
      const e=door(g,i,j),s=copy[j]
      if(!inner(j)||e.seal) continue
      const downwind=g.wind>=3 && draft(g,j,i)
      smoke=Math.max(smoke,s.smoke-(e.hp?2:downwind?0:1))
      if(s.fire>=2 && (!e.hp||s.fire>=3) && (downwind||s.fire>=3||g.turn%4===0)) {
        if(e.hp) breach(g,e,1)
        else ignitions.push(i)
      }
    }
    if(room.fire) {
      room.light=3
      smoke=Math.max(smoke,room.fire+1)
      if(room.fire>=2) room.damage=Math.min(4,room.damage+1)
      room.fire=room.fuel>0?Math.min(3,room.fire+1):Math.max(0,room.fire-1)
      if(room.fuel>0) room.fuel--
      if(vents.length&&g.wet) room.fire=Math.max(0,room.fire-1)
    }
    if(room.air) room.air--
    room.smoke=Math.max(0,Math.min(4,smoke)-Number(vents.length>0)-Number(room.air>0))
  }
  for(const i of ignitions) catchFire(g,i)
  for(const p of alive(g)) {
    const m=g.map[p.at]
    if(m.fire>=2) markHurt(g,p,1)
    else if(m.smoke>=3 && g.turn%2===0) markHurt(g,p,1)
    if(!p.down && m.fire>1 && p.trust<2) p.order='run'
  }
  for(const b of wild(g)) {
    const m=g.map[b.at]
    if(m.fire>=2 && b.type!==4) hit(g,b,2)
  }
  if(g.escaped) return
  const m=g.map[g.at]
  if(m.fire>1 && g.skills.fire<2) {
    injured(g,1)
    g.scorched=true
    say(g,'Heat reaches your face.')
  }
  if(m.smoke>=2 && !g.mask) {
    if(!g.breath) {
      injured(g,1)
      g.choked=true
    }
    g.breath=Math.max(0,g.breath-m.smoke+1)
    say(g,'You can’t fill your lungs.')
  }
  if(g.mask>0) g.mask--
}
