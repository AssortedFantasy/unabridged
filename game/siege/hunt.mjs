import {inner,residents,alive,step,here,teeth,wild,door,either,label,routes,noise,say,clamp,breeds,spawn,audible,seq,gateBlocked} from './site.mjs'

export function markHurt(g,p,n) {
  if(p.dead||p.out||p.hp<=0) return
  if(p.shield){p.shield--;n--}
  if(n<=0) return
  p.hidden=false
  p.hp=Math.max(0,p.hp-n)
  if(!p.hp) {
    p.down=5
    p.order='hold'
    p.bleed=0
    say(g,p.name+' down in '+label(p.at)+'. Four beats to reach them.')
  } else if(n>1) {
    p.bleed=4
    say(g,p.name+' bleeds.')
  }
}
export function dress(g,p,points=2) {
  p.bleed=0;p.down=0
  p.hp=Math.min(p.max,p.hp+points);p.scared=0
  say(g,p.name+' breathes evenly.')
}
export function injured(g,n,bite=false) {
  if(g.escaped||!g.life) return
  const held=g.guard
  if(held>0) g.guard--
  const cut=Math.max(0,n-Number(held>0)*2-Number(bite&&g.skills.guard>=2))
  if(!cut) return say(g,'A glancing blow.')
  g.life=Math.max(0,g.life-cut)
  g.wounds+=cut
  g.hidden=false
  if(bite && cut>=2) g.bleed=5
  say(g,'You lose '+cut+' strength.'+(g.bleed?' Blood on the floor.':''))
}
export function hit(g,b,n,stun=0) {
  if(b.at<0) return
  b.hp-=n
  b.seen=true
  if(b.hp<=0) {
    say(g,'The '+b.name+' goes still.')
    b.at=-2
    g.stopped++
  } else if(stun>0) {
    b.stun=Math.max(b.stun,stun)
    say(g,'The '+b.name+' reels.')
  }
}
export function breach(g,e,n) {
  e.hp=Math.max(0,e.hp-n)
  if(!e.hp) {
    e.busted=true;e.seal=0;e.bolted=false;e.braced=false
    const i=inner(e.a)?e.a:e.b
    if(inner(i)) g.map[i].damage=Math.max(1,g.map[i].damage)
    for(const p of residents(g,i)) if(p.trust<=0 && !p.down) p.scared=1
    say(g,label(e.a)+'–'+label(e.b)+' gives.')
  }
}
export function shorten(g,n) {
  if(g.limit<=g.turn+3) return
  g.limit=Math.max(g.turn+3,g.limit-n)
}
export function safe(g,p,single=false) {
  if(p.dead||p.out) return
  // A porter can get a fallen neighbour across the last threshold, too.
  // Leave anyone already in the player's arms to their own escape action.
  const passenger=!single&&p.job==='porter'&&p.hp>0&&residents(g,p.at).find(q=>q.down&&q.id!==g.carried)
  p.out=true;p.down=0;p.bleed=0
  if(g.carried===p.id) g.carried=null
  g.saved++
  if(p.job==='caller') shorten(g,10)
  say(g,p.name+' at the '+g.exitName+'.'+(p.job==='caller'?' Someone runs for help.':''))
  if(passenger) {
    say(g,'Between them, '+p.name+' lift '+passenger.name+' over the sill.')
    safe(g,passenger)
  }
}
export function passable(g,p,e,j) {
  const m=g.map[j]
  if(e.bolted || m.fire>=3) return Infinity
  return 1+Number(e.hp>0)+teeth(g,j).length*4+m.smoke+m.fire*2
}
function stepPerson(g,p) {
  const target=p.order==='follow'&&!g.escaped?g.at:g.escape
  if(p.at===target) return false
  const path=routes(g,p.at,(e,j)=>passable(g,p,e,j))
  if(!path[target]) {
    if(!p.stuck) say(g,p.name+' can’t get through.')
    p.stuck=true
    return false
  }
  p.stuck=false
  const dest=path[target].via,e=door(g,p.at,dest)
  if(e.hp) {
    say(g,p.name+' opens '+label(p.at)+'–'+label(dest)+'.')
    e.hp=0;e.seal=0;noise(g,p.at,3)
    return false
  }
  const grip=teeth(g,p.at).find(b=>!b.wait&&!b.stun)
  if(grip&&!p.shield&&p.job!=='runner'&&!(g.at===p.at&&g.guard&&!g.escaped)) {
    bite(g,grip,p)
    if(p.hp<=0) return false
  }
  const other=residents(g,p.at).find(q=>p!==q&&q.hp<=0&&g.carried!==q.id)
  p.at=dest
  if(p.job==='porter'&&other) other.at=dest
  if(p.shield<=0) noise(g,dest,2)
  return true
}
function talent(g,p) {
  const m=g.map[p.at]
  const by=residents(g,p.at)
  if(p.job==='teacher') for(const q of by) q.scared=0
  if(p.job==='joiner' && p.order==='hold' && !p.cooling) {
    const target=here(g,p.at).filter(e=>e.hp>0&&e.hp<e.max).sort((a,b)=>a.hp-b.hp)[0]
    if(target) {
      target.hp=Math.min(target.max,target.hp+2)
      p.cooling=3
      say(g,p.name+' rams a wedge into the '+target.kind+'.')
    }
  }
  if(['nurse','mender'].includes(p.job)&&!p.cooling) {
    const q=by.find(q=>q.down>0||q.bleed) || by.find(q=>p.job==='nurse' && q.hp<q.max)
    if(q) {
      dress(g,q,1);p.cooling=2
    } else if(g.at===p.at && g.bleed) {
      g.bleed=0;p.cooling=2;say(g,p.name+' ties off the cut.')
    }
  }
  if(p.job==='cook'&&m.fire&&!p.done) {
    m.fire=m.smoke=0;p.done=true
    say(g,p.name+' gets a lid over the flames.')
  }
}
function civilians(g) {
  for(const p of alive(g)) {
    if(p.hp<=0||p.id===g.carried) continue
    if(p.cooling) p.cooling--
    talent(g,p)
    const m=g.map[p.at],b=teeth(g,p.at)[0]
    if(p.at===g.escape&&!gateBlocked(g)&&p.order==='run') {safe(g,p);continue}
    if(p.scared && !m.fire && p.trust<2) {
      p.scared--;p.hidden=true;continue
    }
    if(b && p.order==='hold' && p.job==='smith'&&!p.cooling) {
      hit(g,b,2,1);p.cooling=2;noise(g,p.at,6);continue
    }
    if(b && p.job==='fighter' && p.order!=='run') {
      hit(g,b,2);noise(g,p.at,6);continue
    }
    p.hidden=false
    if(p.order==='hide' && m.fire<2) {
      p.hidden=!!(m.hide||m.smoke||!b)
      continue
    }
    if(m.fire>=2||g.escaped) p.order='run'
    if(p.order==='run'||p.order==='follow') {
      if(stepPerson(g,p)&&p.job==='runner') stepPerson(g,p)
      if(p.at===g.escape&&p.order==='run'&&!gateBlocked(g)) safe(g,p)
    } else if(p.order==='hold'&&p.trust>=2) {
      if(b) {
        hit(g,b,1);noise(g,p.at,4)
      } else p.shield=1
    }
  }
}

function pathCost(g,b,e,j) {
  const m=g.map[j],speed=b.type===2?0.65:1
  return speed+Math.ceil(e.hp/breeds[b.type].force)+(b.type===4?0:m.fire*2)+
    (b.type===2&&m.light?4:0)+(e.trap&&b.type===3?1:0)
}
function exposed(g,b,i,hidden,bleed) {
  return !hidden || b.type===3&&bleed || g.map[i].fire>=2 ||
    g.map[i].noise>=4&&i===b.at
}
function local(g,b) {
  const i=b.at
  const near=residents(g,i).filter(p=>p.hp>0&&exposed(g,b,i,p.hidden,p.bleed))
  const player=g.at===i&&!g.escaped&&g.life>0&&exposed(g,b,i,g.hidden,g.bleed)
  if(player && (g.guard || !near.length || b.type!==3 || g.bleed)) return 'you'
  return near.sort((x,y)=>x.hp-y.hp)[0]
}
// Perception is local. Only sound and a fresh wound attract notice over
// distance. A silent house still invites a search through accessible rooms.
export function aim(g,b) {
  if(b.at<0) return {at:b.from,action:'coming'}
  if(b.stun||b.wait) return {at:b.at,action:'pause'}
  if(b.type===2 && g.map[b.at].light) {
    const exit=step(g,b.at).find(i=>!g.map[i].light && !door(g,i,b.at).hp)
    if(exit!=null) return {at:exit,action:'slip'}
  }
  const target=local(g,b)
  if(target) return {at:b.at,action:'bite',target}
  const path=routes(g,b.at,(e,j)=>pathCost(g,b,e,j))
  let best=-Infinity,dest=b.at
  for(const key of Object.keys(path)) {
    const i=Number(key),m=g.map[i]
    const prey=residents(g,i).filter(p=>p.hp>0&&exposed(g,b,i,p.hidden,p.bleed))
    const owner=!g.escaped && g.life>0&&g.at===i&&exposed(g,b,i,g.hidden,g.bleed)
    const blood=b.type===3 && (owner&&g.bleed || prey.some(q=>q.bleed))
    const noise=m.noise*(b.type===0?2:1)
    const draw=(owner||prey.length?7:0)+noise+(blood?16:0)+m.scent*2+
      (inner(i)?2:0)-(i===b.at&&!m.scent?4:0)-(m.fire&&b.type!==4?5:0)-
      path[i].weight+((i*7+b.id+g.turn)%11)/50
    if(draw>best) {best=draw;dest=i}
  }
  if(dest===b.at) return {at:b.at,action:'search'}
  const at=path[dest].via,e=door(g,b.at,at)
  return {at,action:e.hp?'break':'move'}
}

export function enter(g,b,i) {
  const e=door(g,b.at,i)
  if(e?.post?.room===i&&e.post.blocks) {
    e.post.blocks--
    say(g,'The sentry turns the '+b.name+' back from '+label(i)+'. '+(e.post.blocks?'One stand left.':'The coat drops to the boards.'))
    hit(g,b,2,1)
    return
  }
  b.at=i
  const m=g.map[i]
  if(e?.trap) {
    const harm=e.trap;e.trap=0
    say(g,'The line snaps taut at '+label(i)+'.')
    hit(g,b,harm,2)
  }
  if(b.at<0) return
  if(m.shards) {
    m.shards=0;hit(g,b,2,1)
  }
  if(b.at<0) return
  if(m.scent) {
    b.stun=Math.max(b.stun,2);m.scent=0
    say(g,'The '+b.name+' falls on the food.')
  }
  if(b.type===4&&inner(i)&&!b.spent) {
    b.spent=1;m.fire=Math.max(m.fire,1)
    say(g,'Sparks under a belly at '+label(i)+'.')
  }
  if(audible(g,i)) {
    b.last=i;b.seen=true
    if(residents(g,i).some(p=>p.job==='gardener'&&p.hp>0&&!p.done)) {
      residents(g,i).find(p=>p.job==='gardener'&&p.hp>0&&!p.done).done=true
      b.stun++
      say(g,'The beekeeper spots it. One beat bought.')
    }
  }
}
function bite(g,b,t) {
  const damage=breeds[b.type].bite
  const p=t==='you'?null:t
  if(p) {
    if(g.at===p.at && g.guard && !g.escaped) {
      injured(g,damage,true)
      say(g,'You take the weight meant for '+p.name+'.')
    } else {
      say(g,'The '+b.name+' catches '+p.name+'.')
      markHurt(g,p,damage)
    }
  } else injured(g,damage,true)
  b.blood++
  if(b.type===5 && !b.called) {
    const side=g.lane[(g.turn+b.id)%g.lane.length]
    spawn(g,0,side,g.turn+4);b.called=1
    say(g,'A whistle through teeth. An answer at '+label(side)+'.')
  }
  b.wait=1+Number(b.type===1 || b.type===5)
}
export function contact(g) {
  if(g.hidden||g.guard>0||g.skills.stealth>=3) return
  const grip=teeth(g,g.at).find(b=>!b.wait&&!b.stun)
  if(grip) bite(g,grip,'you')
}
function attack(g,b) {
  if(b.stun) {b.stun--;return}
  if(b.wait) {b.wait--;return}
  const move=aim(g,b)
  const e=door(g,b.at,move.at)
  if(move.action==='bite') return bite(g,b,move.target)
  if(move.action==='break') {
    breach(g,e,breeds[b.type].force)
    noise(g,b.at,4)
    b.last=b.at;b.seen=true
    if(e.hp) say(g,'A blow on '+label(e.a)+'–'+label(e.b)+'. '+e.hp+' left.')
    if(b.type===1) b.wait=1
    return
  }
  if(move.action==='search') {
    g.map[b.at].noise=0;g.map[b.at].scent=0
    if(g.at===b.at&&g.hidden&&!g.escaped) {
      g.spotted++
      if(g.spotted>g.skills.stealth+1) {g.hidden=false;say(g,'It has your scent.')}
    }
    for(const p of residents(g,b.at)) if(p.hidden&&!g.map[b.at].hide) p.hidden=false
    return
  }
  enter(g,b,move.at)
  if(b.type===2&&b.at>=0&&!b.stun&&move.action==='move') {
    const again=aim(g,b)
    if(again.action==='move') enter(g,b,again.at)
  }
}
function hunt(g) {
  for(const b of g.pack.slice()) {
    if(b.at===-1) {
      if(b.due===g.turn) {
        enter(g,b,b.from)
        b.last=b.from;b.seen=true
        say(g,'At '+label(b.from)+', a '+breeds[b.type].name+'.')
      } else if(b.due-g.turn<=2&&!b.seen) {
        b.seen=true;say(g,'Claws at '+label(b.from)+'.')
      }
      continue
    }
    if(b.at>=0) attack(g,b)
  }
}

export function beat(g,weatherStep) {
  g.turn++
  civilians(g)
  hunt(g)
  weatherStep(g)
  for(const p of alive(g)) {
    if(p.hp<=0) {
      if(g.carried===p.id&&g.life>0&&!g.escaped) continue
      if(--p.down<=0) {
        p.dead=true
        say(g,p.name+' has stopped breathing.')
      }
    } else if(p.bleed>0 && --p.bleed===0) markHurt(g,p,1)
  }
  if(g.bleed&&--g.bleed===0) injured(g,1)
  if(g.life<=0&&!g.escaped) {
    g.escaped=true;g.carried=null
    say(g,'The room goes over. You lose the next few minutes.')
  }
  for(const b of wild(g)) if(audible(g,b.at)) {b.last=b.at;b.seen=true}
  for(const m of g.map) if(m) {
    m.noise=Math.max(0,m.noise-2)
    m.scent=Math.max(0,m.scent-1)
    m.light=Math.max(0,m.light-1)
  }
  if(g.guard) g.guard--
  if(g.turn>=g.limit||(!g.pack.some(b=>b.at>=-1)&&!g.map.some(m=>m?.fire)&&!alive(g).some(p=>p.down))) g.done=true
}
