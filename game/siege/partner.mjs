// Opt-in partner. The player's pack beast never changes civilian AI or
// advances on its own. The real house, fire, doors, injuries and shelter
// remain authoritative. No training rewinds the one night attack.
import {breeds} from './leads.mjs'
import {step,here,either,residents,say,noise,label,name,teeth,gateBlocked,zero} from './site.mjs'
import {breach,shorten,safe,hit} from './hunt.mjs'
import {smother} from './air.mjs'

export function enlist(c,g){
  if(c.f.partner)g.hound={k:c.f.partner,at:g.at,n:(c.f.lessons.court?10:6)+(c.done('bastion:pipe')?2:0),tow:null}
  // The Queen has a second way out for a household that has witnessed
  // the walking castle. No change to pack routing or the normal exit.
  if(c.done('bastion:crown'))g.bird={at:null,used:false,left:c.done('bastion:double')?2:1}
}
function own(g){
  return residents(g,g.hound.at).filter(p=>p.id!==g.carried)
}
const rider=g=>own(g).find(p=>p.id===g.hound.tow)
export function head(g){
  const h=g.hound,a=[]
  if(h)a.push(breeds[h.k][0]+' at '+label(h.at)+' • '+h.n+' calls')
  if(g.bird&&!g.bird.used)a.push(g.bird.at===null?'Heron signal ready':'Heron at '+label(g.bird.at))
  return a.length?a.join(' · ')+'\n':''
}
export function describe(g){
  const h=g.hound
  if(g.menu==='bird')return 'A heron can take a single neighbour off one outside path, even if beasts bar the way. First throw a streamer, then whistle when the passenger reaches it. Two separate beats. It cannot reach inside. Flights left • '+(g.bird.left||1)+'.'
  const people=own(g).map(p=>p.name+(p.down?' down '+p.down:'')+(p===rider(g)?' in tow':''))
  return name(g,h.at)+' • '+(people.join(', ')||'no passengers')+'. '+teeth(g,h.at).length+' beasts here.\nSelect a passenger for free before each move. They arrive with one shield and orders to hold. Reach a clear shelter for immediate rescue. Downed people still need attention. The partner cannot be injured.'
}
function arrive(g,p){
  if(p.at===g.escape&&!gateBlocked(g)){
    safe(g,p)
    return
  }
  p.scared=0;p.order='hold';p.shield=Math.max(1,p.shield||0)
}
export function partner(c,add,play){
  const g=c.f.game,h=g.hound,k=h.k,pet=breeds[k][0],p=rider(g)
  const call=(id,text,hint,fn,disabled='')=>play('pet'+id,text,{hint,disabled,group:pet},()=>{
    h.n--;h.tow=null;fn()
  })
  for(const x of own(g))add('tow'+x.id,(p===x?'Unclip ':'Clip on ')+x.name,{...zero,group:'Passenger',hint:'Drag through the next opening. Choose again for each move.'},()=>{
    h.tow=p===x?null:x.id
    c.log(p===x?'Lead free.':x.name+' will follow the next crossing.')
  })
  for(const e of here(g,h.at)){
    const j=either(e,h.at),m=g.map[j]
    const slip=e.hp&&k==='rush'&&!p&&!e.bolted
    const barred=e.bolted&&k!=='peg'
    const breakDoor=e.hp&&k==='peg'&&e.bolted
    call('go'+j,(breakDoor?'Break through to ':slip?'Slip into ':'Send to ')+name(g,j),[
      p?'Bring '+p.name+'.':'Alone.',
      breakDoor?'Permanent damage.':slip?'Leave the door shut.':e.hp?'Opens the door.':'',
      teeth(g,j).length?'Beasts ahead.':'',
      m.fire?'Fire '+m.fire+'.':'',
      k==='ash'?'Quench fire on arrival.':''
    ].filter(Boolean).join(' '),()=>{
      if(breakDoor)breach(g,e,e.hp)
      else if(e.hp&&!slip){e.hp=0;e.seal=0;noise(g,h.at,3)}
      h.at=j
      if(k==='ash')smother(g,m,4)
      say(g,pet+' at '+label(j)+(p?', with '+p.name:'')+'.')
      if(p){p.at=j;arrive(g,p)}
    },barred?'Bolted.':m.fire>=3&&k!=='ash'?'Fire too high.':'')
  }
  call('stand','Cover the room','Shield everyone here against a hit. Stop bleeding. Does not revive a fallen neighbour.',()=>{
    for(const x of own(g)){x.shield=Math.max(2,x.shield||0);x.bleed=0}
    if(h.at===g.at){g.guard=Math.max(2,g.guard);g.bleed=0}
    say(g,pet+' lies down in the gap.')
  })
  if(k==='tin'){
    call('bait','Scratch at the wainscot','Raise noise 12 where Tin stands. Draw attention here.',()=>{
      noise(g,h.at,12);say(g,'A terrible scrabbling, just like a rat behind a wall.')
    })
    if(!h.watch)call('watch','Give the three long calls','Once. Bring the watch eight beats closer. Noise 8.',()=>{
      h.watch=true;shorten(g,8);noise(g,h.at,8);say(g,'At the third note you hear the rattle of a shutter going up.')
    })
  }
  if(k==='peg'&&teeth(g,h.at).length)call('charge','Drop the horns','Hit every beast here for 2 and stun for two beats. Noise 6.',()=>{
    for(const b of teeth(g,h.at))hit(g,b,2,2)
    noise(g,h.at,6)
  })
  if(k==='ash')call('ash','Eat the embers','Smother flame and smoke here and in every adjacent room.',()=>{
    for(const j of [h.at,...step(g,h.at)])smother(g,g.map[j],4)
    say(g,'Ash swallows. There is a little hiss.')
  })
  if(k==='rush'&&p)call('run','Loose the running line','Give the passenger three shields and send them running for shelter immediately.',()=>{
    p.scared=0;p.shield=3;p.order='run';say(g,'Rush slips the line into '+p.name+'’s hands.')
  },p.down?'Needs first aid.':'')
}
export function bird(c,add,play){
  const g=c.f.game,b=g.bird
  for(const i of [9,10,11,12])if(i!==b.at)play('flag'+i,'Mark '+name(g,i),{group:'Streamer',hint:'The bird waits here until you call or signal elsewhere. Noise 4 at the marker.'},()=>{
    b.at=i;noise(g,i,4)
    say(g,'Two long yellow legs unfold above '+label(i)+'.')
  })
  if(b.at!==null)for(const p of residents(g,b.at)){
    play('fly'+p.id,'Lift '+p.name,{group:'One flight',hint:'Out immediately, even if down or blocked.'},()=>{
      b.left=(b.left||1)-1;b.used=!b.left;b.flown=true
      // A single sling, even for a porter.
      safe(g,p,true)
      say(g,'The heron folds its feet up under its tail.'+(b.left?' One more flight.':' No flights left.'))
    })
  }
}
