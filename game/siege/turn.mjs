import {inner,here,either,step,door,teeth,alive,residents,say,noise,label,name,zero,clamp,breeds,gateBlocked} from './site.mjs'
import {hit,dress,safe,shorten,contact,enter} from './hunt.mjs'
import {smother} from './air.mjs'

export const go=(g,menu='main',focus=null)=>{
  g.menu=menu;g.focus=focus;g.page=0
}
export function tab(g,add,key,text,menu,group,hint='',focus=null) {
  add(key,text,{...zero,group,hint},()=>go(g,menu,focus))
}
export const selected=g=>g.folk.find(p=>p.id===g.focus)
export const burden=g=>g.folk.find(p=>p.id===g.carried)
const tired=(g,n)=>g.breath<n?'Need '+n+' breath':''
const quiet=g=>g.past.includes('thief')||g.skills.stealth>=2
const strong=g=>g.past.includes('lifter')||g.past.includes('river')||g.skills.haul>=2||g.skills.might>=2
const nearby=(g,p)=>p.at===g.at || step(g,g.at).includes(p.at)
export const viewable=(g,p)=>p.at===g.at||nearby(g,p)&&!door(g,g.at,p.at)?.hp
export const carryCost=g=>g.carried!==null&&!strong(g)?1:0

// Commands passed to this renderer through play() all consume one beat.
// Switching a page or reading a line does not.
export function walk(c,add,play) {
  const g=c.f.game
  for(const e of here(g,g.at)) {
    const i=either(e,g.at),to=g.map[i],n=carryCost(g)
    const shut=e.hp>0
    const risk=teeth(g,i).length
    const verb=shut?'Open and enter ':'Go to '
    play('go'+i,verb+name(g,i),{
      group:'Move',
      disabled:e.bolted?'Take down the brace first':tired(g,n),
      hint:[e.kind,shut?'Leaves a clear opening.':'',teeth(g,g.at).some(b=>!b.wait&&!b.stun)&&!g.hidden&&!g.guard&&g.skills.stealth<3?'You risk a bite leaving.':'',risk?risk+' within reach.':'',to.fire?'Burning.':'',to.smoke?'Smoke '+to.smoke+'.':'',n?'Costs 1 breath.':''].filter(Boolean).join(' ')
    },()=>{
      contact(g)
      if(!g.life) return
      g.hidden=false
      e.hp=0;e.seal=0
      g.breath-=n
      g.at=i
      const passenger=burden(g)
      if(passenger) passenger.at=i
      if(to.shards) {to.shards=0;noise(g,i,8);say(g,'Glass underfoot.')}
      if(!quiet(g)&&!to.soft) noise(g,i,shut?4:2)
      say(g,'You reach '+name(g,i)+'.')
    })
  }
  if(g.at===g.escape) {
    const present=residents(g,g.at)
    const porters=present.filter(p=>p.job==='porter'&&p.hp>0).length
    const left=alive(g).filter(p=>p.at!==g.at).concat(present.filter(p=>p.down&&p.id!==g.carried).slice(porters))
    play('escape','Reach the '+g.exitName,{
      disabled:gateBlocked(g)&&!g.hidden?'Stagger or evade the beast at the gate first':'',
      group:'Get out',hint:'Anyone here who can walk comes too. '+(left.length?'Left behind · '+left.map(p=>p.name+(p.down?' (down, '+p.down+' beats)':'')).join(', ')+'.':'Nobody left behind.')
    },()=>{
      for(const p of residents(g,g.at)) if(p.hp>0||g.carried===p.id) safe(g,p)
      g.fled=true;g.escaped=true
      say(g,'You slam the outer gate. Something heavy strikes it once.')
    })
  }
}

const combatPower=g=>1+Number(g.skills.blade>0)+Math.floor(g.skills.blade/3)+Number(g.skills.might>=2)+Number(g.past.includes('champion'))
function push(g,b,to) {
  b.stun=Math.max(b.stun,1);b.last=to;b.seen=true
  say(g,'The '+b.name+' goes back to '+label(to)+'.')
  enter(g,b,to)
}
export function combat(c,add,play) {
  const g=c.f.game,m=g.map[g.at]
  const power=combatPower(g)
  const blocked=burden(g)
  const local=teeth(g,g.at)
  for(const b of local) {
    play('hit'+b.id,'Strike '+b.name+' ('+b.hp+')',{group:'Close',disabled:tired(g,1),hint:'Spend 1 breath. '+power+' damage. Bare hands still hurt.'},()=>{
      hit(g,b,power);g.breath--;noise(g,g.at,5);say(g,'You feel the blow up to your shoulder.')
    })
  }
  if(local.length) {
    tab(g,add,'push','Drive one back','push','Close','Choose an open route. Costs 2 breath.')
    if(g.past.includes('champion')||g.skills.blade>=3)
      play('riposte','Take it on the flat',{group:'Close',hint:'Spend 2 breath. Strike every beast here for 2 and brace against a bite.',disabled:tired(g,2)},()=>{
        g.breath-=2;g.guard=2
        for(const b of local) hit(g,b,2)
        noise(g,g.at,6)
      })
  }
  play('guard','Stand your ground',{group:'Breathe',hint:'Recover 2 breath. Absorb up to 2 damage from the first bite. Protect others here.'},()=>{
    g.guard=2;g.breath=Math.min(g.lung,g.breath+2)
    say(g,'You put your back to something solid.')
  })
  play('still','Hold still',{group:'Breathe',hint:'Get 3 breath. Hidden in cover or smoke. A finder can smell blood.'},()=>{
    g.breath=Math.min(g.lung,g.breath+3)
    g.hidden=!!(m.hide||m.smoke||g.skills.stealth>0)
    m.noise=0
    say(g,g.hidden?'You pull in your feet.':'No cover. You listen.')
  })
  if(m.hot) play('poker','Take the poker from the fire',{group:'Close',hint:'Stun every beast here for 2 beats. Light the room. Once.'},()=>{
    m.hot=0;m.light=4
    for(const b of local) hit(g,b,2,2)
    say(g,'A bright arc. Cinders on the boards.')
  })
  if(m.water>0 && m.fire) play('douse','Douse the flames',{group:'Close',hint:'Spend 1 water here.'},()=>{
    m.water--;smother(g,m,4);say(g,'A hiss in the dark.')
  })
  if(g.pail && (m.fire||m.smoke)) play('pail','Throw your water',{group:'Close',hint:'Empty the pail and clear this room.'},()=>{
    g.pail=false;smother(g,m,4);say(g,'The flames flatten.')
  })
}
export function drive(c,add,play) {
  const g=c.f.game
  for(const b of teeth(g,g.at)) for(const e of here(g,g.at)) {
    const j=either(e,g.at)
    if(e.hp) continue
    play('shove'+b.id+'_'+j,'Push '+b.name+' → '+label(j),{group:'Drive back',disabled:tired(g,2),
      hint:'Spend 2 breath. Strike for 1, drive into the next space and stagger.'+
        (e.trap?' Trip line · '+e.trap+' damage.':'')+(g.map[j].shards?' Glass · 2 damage.':'')+
        (g.map[j].scent?' Food distracts it.':'')},()=>{
      g.breath-=2;hit(g,b,1)
      if(b.at>=0) push(g,b,j)
      noise(g,g.at,5)
    })
  }
}

export function links(c,add,play) {
  const g=c.f.game
  for(const e of here(g,g.at)) {
    const i=either(e,g.at)
    tab(g,add,'edge'+i,label(g.at)+'–'+label(i)+' · '+e.kind,'edge','Openings',
      (e.hp?e.hp+' strength':'open')+(e.bolted?' · braced':'')+(e.trap?' · snare':''),i)
  }
}
function build(g,e,n,solid=true) {
  e.hp=Math.min(14,e.hp+n)
  e.max=Math.max(e.max,e.hp)
  e.bolted=solid
  e.braced=solid
  noise(g,g.at,4)
  say(g,'The '+e.kind+' will take '+e.hp+' points of force.')
}
export function edgeActions(c,add,play) {
  const g=c.f.game,i=g.focus,e=door(g,g.at,i),m=g.map[g.at]
  const open=!e.hp,k=e.kind
  if(g.past.includes('sentry')&&inner(g.at)&&!g.doors.some(d=>d.post)) {
    play('sentry','Post a winter guard here',{group:'Reinforce',
      hint:'One post for the night. Turn back the next two beasts entering '+label(g.at)+' from '+label(i)+' and deal 2 damage each time. People pass freely.'},()=>{
      e.post={room:g.at,blocks:2}
      say(g,'A red coat slips off the peg. A man inside it sets his pike across the opening.')
    })
  }
  if(e.bolted||k!=='path'&&k!=='gap'&&k!=='gallery') {
    if(!open) {
      play('open',e.bolted?'Pull out the brace':'Open the '+k,{group:'Passage',hint:'Anyone can pass. Stays open until shut.'},()=>{
        e.hp=0;e.seal=0;e.bolted=false;e.braced=false;noise(g,g.at,quiet(g)?1:4)
        say(g,'A clear way through.')
      })
    } else if(!e.busted) {
      play('shut','Pull the '+k+' shut',{group:'Passage',hint:'2 strength. Others can open this side.'},()=>{
        build(g,e,2,false)
      })
    }
    if(!e.bolted&&!open) play('bolt','Slide the bolt',{group:'Passage',hint:'Add 1 strength. Traps people on either side until removed.'},()=>{
      build(g,e,1)
    })
    if(m.rag && !open && !e.seal) play('seal','Stop the cracks',{group:'Passage',hint:'Use cloth in this room to seal out smoke.'},()=>{
      m.rag--;e.seal=1;say(g,'You work the last scrap in with your thumbnail.')
    })
  }
  if(k!=='path'&&e.hp<14) {
    const bonus=Number(g.skills.craft>=3)+Number(g.past.includes('tinker'))
    if(m.chairs) play('table','Wedge furniture against it',{group:'Reinforce',hint:'Use a loose piece here. +'+(3+bonus)+' strength. Blocks all passage.'},()=>{
      m.chairs--;build(g,e,3+bonus)
    })
    if(m.spare) play('offcut','Use scrap here',{group:'Reinforce',hint:'+'+(2+bonus)+' strength. Blocks all passage.'},()=>{
      m.spare--;build(g,e,2+bonus)
    })
    if(g.stock) play('crate','Use workshop goods',{group:'Reinforce',hint:'Spend one stored good. +'+(4+bonus)+' strength.'},()=>{
      g.stock--;g.used.stock++;build(g,e,4+bonus)
    })
    if(g.repairs) play('fix','Use repair stores',{group:'Reinforce',hint:'Spend a repair credit. +'+(3+bonus)+' strength.'},()=>{
      g.repairs--;g.used.maint++;build(g,e,3+bonus)
    })
    if(g.past.includes('smith')&&!g.patch) play('rivet','Rework the hinge',{group:'Reinforce',hint:'Once. +5 strength.'},()=>{
      g.patch=true;build(g,e,5)
    })
    for(const id of ['wood','iron']) if(c.has(id)) {
      const power=(id==='wood'?4:6)+bonus
      play('bar'+id,'Brace with '+c.item(id).name,{group:'Reinforce',cost:{[id]:1},hint:'+'+power+' strength. Blocks neighbours too.'},()=>build(g,e,power))
    }
  }
  if(!e.trap&&c.has('rope')) play('snare','Rig a trip line',{group:'Passage',cost:{rope:1},hint:'First beast through takes damage and loses two beats. People can step over.'},()=>{
    e.trap=2+Number(g.skills.wild>=3);noise(g,g.at,3);say(g,'A loop at the height of its knees.')
  })
  if(open) {
    for(const b of teeth(g,i)) {
      const reach=g.past.includes('fighter')||g.skills.blade>=2
      if(reach) play('jab'+b.id,'Jab through at '+b.name,{group:'Across the gap',disabled:tired(g,1),hint:'Spend 1 breath to deal 2.'},()=>{
        hit(g,b,2);g.breath--;noise(g,g.at,5)
      })
    }
    if(g.pail && (g.map[i].fire||g.map[i].smoke)) play('splash','Throw water through',{group:'Across the gap'},()=>{
      g.pail=false;smother(g,g.map[i],4);say(g,'Water flies over the sill.')
    })
    for(const p of residents(g,i)) if(g.past.includes('rope')||c.has('rope')||strong(g))
      play('pull'+p.id,'Haul '+p.name+' across',{group:'Across the gap',disabled:tired(g,1),hint:'Spend 1 breath. Keep the rope.'},()=>{
        g.breath--;p.at=g.at;p.order='hold';p.scared=0;noise(g,g.at,4)
        say(g,'You get a hold of '+p.name+'.')
      })
  }
  play('clatter','Strike the far side',{group:'Across the gap',hint:'Make a loud noise at '+label(i)+'. Draws gaunts.'},()=>{
    noise(g,i,10);say(g,'A hollow note, twice.')
  })
}

const orders=[['run','Get out','Head for shelter. Can open ordinary doors.'],['follow','Come to me','Take the least dangerous path to you.'],
 ['hold','Hold here','Use a trade. Loyal neighbours will strike back.'],['hide','Get down','Hide if possible. Leave only if the room catches.']]
function direct(g,p,order,shout=true) {
  if(p.down||p.out||p.dead||p.id===g.carried) return
  p.order=order
  p.scared=0
  if(p.trust<0&&shout&&g.skills.heart+g.skills.speech<2) {
    p.order='run'
    say(g,p.name+' won’t take your orders.')
  }
}
export function choices(c,add,play) {
  const g=c.f.game
  for(const p of alive(g)) tab(g,add,'person'+p.id,label(p.at)+' · '+p.name,'person',p.id<12?'Residents':'Workers',
    p.down?'Down. '+p.down+' beats.':p.hp+'/'+p.max+' · '+p.order+(p.bleed?' · bleeding':''),p.id)
  if(alive(g).length) {
    const signs=g.past.includes('signs')
    for(const [key,label,hint] of orders) play('all'+key,'Everyone · '+label,{group:signs?'Hand signals':'Shout',hint:hint+(signs?' Silent. Even suspicious people follow the drill.':' Loud. Suspicious people may run.')},()=>{
      for(const p of alive(g)) direct(g,p,key,!signs)
      if(!signs) noise(g,g.at,8)
      say(g,signs?'You give Nel’s sign. Hand to hand it passes through the house. '+label+'.':'“'+label+'!”')
    })
  }
}
export function personal(c,add,play) {
  const g=c.f.game,p=selected(g),close=p.at===g.at
  if(!p) return
  if(!p.down && g.carried!==p.id) for(const [key,label,hint] of orders) {
    const whisper=close||g.past.includes('student')
    play('tell'+key,label,{group:'Orders',hint:hint+(whisper?' Quiet.':' Call across the house.')},()=>{
      direct(g,p,key,!whisper)
      if(!whisper) noise(g,g.at,6)
      say(g,p.name+' looks over.')
    })
  }
  if(!close) return
  if(g.carried===p.id) play('down','Set down '+p.name,{group:'Help'},()=>{
    g.carried=null;p.order='hold';say(g,'You ease them down.')
  })
  if(g.carried===null) play('lift','Pick up '+p.name,{group:'Help',hint:'Carries them with you. Stops the countdown while down.'},()=>{
    g.carried=p.id;g.carriedOnce=true;p.hidden=false
    say(g,'You take the weight.')
  })
  if(p.hp<p.max||p.bleed) {
    const m=g.map[g.at]
    if(m.rag||m.aid) play('bandage','Dress the wound here',{group:'Help',hint:'Spend a dressing or cloth found here.'},()=>{
      if(m.aid) m.aid--; else m.rag--
      dress(g,p,m.clean?4:2)
    })
    if(g.kit) play('kit','Use an estate remedy',{group:'Help',hint:g.kit+' doses left.'},()=>{
      consumeRemedy(g);dress(g,p,4)
    })
    for(const id of ['cloth','herb']) if(c.has(id)) play('patch'+id,'Use '+c.item(id).name,{group:'Help',cost:{[id]:1}},()=>dress(g,p,3))
    if(p.down) play('pressure','Use your hands',{group:'Help',hint:'Restore 1 strength. Costs 2 breath.',disabled:tired(g,2)},()=>{
      g.breath-=2;dress(g,p,1)
    })
  }
}
export function consumeRemedy(g) {
  g.kit--
  if(g.dressing) g.dressing=false
  else g.used.medicine++
}
