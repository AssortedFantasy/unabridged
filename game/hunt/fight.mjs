import {beasts,countries} from './beasts.mjs'
import {arms,packs,ranges,describe,rank} from './arms.mjs'
import {weatherPlay} from './field.mjs'

// Modifiers are displayed in the same preview used by the resolver. A round is
// player footwork → stroke → beast's answer → ongoing effects → capture window.
export const traits={
  root:'Roots up 2 health on a body beat.',
  plate:'3 armour while the first part holds.',
  quill:'Take 2 on a close strike while the first part holds.',
  thief:'A hit breaks a spare pack charge, if any.',
  herd:'Hits harder (+3) when at least one other local stock is abundant.',
  mire:'Sidestep recovers no breath.',
  diving:'Submerges on body beats. Only venom or bleeding can hurt it then.',
  spool:'Hit or miss, reels you close after each beat until the second part breaks.',
  lantern:'Burns you whenever you block with the light intact (first part).',
  choir:'Adds the middle distance to every sweep until a part breaks.',
  crag:'Reduce damage by 4 unless you step this beat.',
  glass:'Any part break costs 3 health in flying shards.',
  stoop:'Against a still target the first part hits for double.',
  moult:'Every fourth beat it sheds all venom, blood loss and fractures.',
  storm:'Charged air. At far distance lose 2 health after each answer.',
  shade:'No damage from far away until the first part breaks.',
  mirror:'Repeating a weapon stroke on successive beats halves its power.',
  feast:'Steals as much life as you lose to a direct hit.',
  smoke:'If you hit it, a cloud blots out your readings for the beat.',
  twins:'You can only damage the part preparing to strike. The body is always fair game.',
  moss:'After each beat, heals 2 while both parts hold.',
  turtle:'Once a part breaks, the body takes half damage.',
  sting:'A hit also drains all breath.',
  molt:'Three beats after a part breaks it grows back.',
  furnace:'Each weapon blow adds 1 to its future force.',
  bell:'The reverberation of a blocked blow costs 2 health.',
  ring:'No damage to parts at reach. No damage to the body anywhere else.',
  weaver:'Two consecutive beats ending at one distance cost 4 health.',
  star:'Blocks one weapon hit every third beat, starting on the third.',
  veil:'Attacks sweep all distances below half health.',
  old:'Each missed attack increases its force by 2. A full block calms it again.'
}
export const wounds={
  burn:'lose 2 health after the next two beats',
  bleed:'lose 2 health whenever you step for two beats',
  snare:'feet pinned next beat',
  sap:'lose 3 breath',
  blind:'next weapon blow loses 4 power'
}
export const maxWind=f=>5+(f.coat==='hide'?2:0)+Number(f.meal==='honey')
export function begin(c,h) {
  const f=c.f, b=beasts[h.id], danger=h.danger
  Object.assign(h,{phase:'fight',hp:b.hp+danger*3,max:b.hp+danger*3,
    parts:b.anatomy.map(p=>p.hp+danger),regen:[0,0],beat:0,wind:maxWind(f),aim:-1,
    red:f.veteran,moved:false,locked:false,used:false,shield:0,chain:0,venom:0,blood:0,fracture:false,last:'',
    burn:0,bleed:0,snare:0,blind:0,rage:0,prev:-1,reads:0,known:[],stun:h.hide?1:0,
    limit:12+Number(c.rank('wild')>=4)*2+h.clues+Number(f.meal==='soup')*3,
    need:3+Math.floor(b.slot/2)+danger-Number(f.coat==='gilt')-Number(f.pact==='nursery'),
    charges:f.pack==='decoy'?1:2})
  h.need=Math.max(2,h.need)
  c.log(b.arrival+' '+(h.hide?'Your blind buys the first beat.':'You see each other in the same instant.'))
}
const slot=m=>'ab'.indexOf(m.source)
function threat(h,n=0) {
  const b=beasts[h.id], i=h.beat+n, m=b.moves[i%b.moves.length]
  const broken=h.parts[slot(m)]===0
  const quiet=h.stun>n||broken
  const power=m.power+h.danger+h.rage+(b.trait==='herd'&&h.herd?3:0)
  let zones=m.zones
  if (b.trait==='choir'&&!h.parts.includes(0)&&!zones.includes('1')) zones+='1'
  if (b.trait==='veil'&&h.hp*2<h.max) zones='012'
  // Red quarry leads the last footprint. Moving the farthest edge of the
  // sweep to that footprint always leaves as many safe distances as before.
  const track=h.red&&h.prev>=0&&!n
  if(track&&!zones.includes(h.prev)){
    const drop=[...zones].sort((a,b)=>Math.abs(b-h.prev)-Math.abs(a-h.prev))[0]
    zones=[...zones.replace(drop,h.prev)].sort().join('')
  }
  return {...m,zones,power,quiet,broken,track,part:b.anatomy[slot(m)]?.name||'body'}
}
const force=(h,m,moved=h.moved)=>m.power*(beasts[h.id].trait==='stoop'&&!moved&&m.source==='a'?2:1)+(m.track&&h.pos===h.prev?2:0)
const able=h=>h.reads>=h.need&&h.known.length>=2
const left=h=>h.limit-h.beat
const target=(h,i=h.aim)=>beasts[h.id].anatomy[i]?.name||'body'
const line=(h,m)=>m.quiet?(m.broken?'Broken '+m.part+' rests.':'Stunned.'):`${m.part} · ${describe(m.zones)} · ${force(h,m)} damage`+
  (m.push==='+'?' · knocks out':m.push==='-'?' · pulls in':'')+(m.status?' · '+wounds[m.status]:'')
export function fightScene(c) {
  const f=c.f,h=f.h,b=beasts[h.id],m=threat(h)
  const active=['snare','burn','bleed','blind','venom','blood','stun'].filter(k=>h[k]).map(k=>k+' '+h[k])
  if(h.chain)active.push('chain '+h.chain)
  if(b.trait==='molt')h.regen.forEach((n,i)=>{if(n)active.push(target(h,i)+' regrows in '+n)})
  if(h.fracture)active.push('fracture')
  if(h.locked)active.push('anchored')
  const parts=b.anatomy.map(({name},i)=>name+' '+(h.parts[i]||'broken')).join(', ')
  return `${b.name} · ${h.hp}/${h.max} life · ${parts}. ${traits[b.trait]}\n\n`+
    (m.quiet?'':m.text+' ')+line(h,m)+(h.red?' Next before tracking — ':' Next in rotation — ')+line(h,threat(h,1))+
    (h.red?'\nRed writ · '+(h.prev<0?'After this beat it will track your last distance.':'It tracks '+ranges[h.prev]+'. '+(h.prev===h.pos?'The extra 2 damage there is included.':'Returning there adds 2 damage.')):'')+
    `\n\nYou are ${ranges[h.pos]}, aiming at the ${target(h)}. Breath ${h.wind}/${maxWind(f)}. Beat ${h.beat+1}, ${left(h)} left. ${countries[b.home].hazard}`+
    (active.length?' Active — '+active.join(', ')+'.':'')+
    `\n\nCapture · ${h.reads}/${h.need} readings. `+(able(h)?'Ready.':'Dodge or fully block unbroken attacks. '+
    (h.known.length<2?'Still need '+[0,1].filter(i=>!h.known.includes(i)).map(i=>target(h,i)).join(' and ')+'.':'Both parts read.'))+
    (h.parts.some((v,i)=>!v&&!h.known.includes(i))?' Mimic the missing part or use a decoy.':'')
}
function step(h,n) {return Math.min(2,Math.max(0,h.pos+n))}
function wind(f,n) { f.h.wind=Math.max(0,Math.min(maxWind(f),f.h.wind+n)) }
function preview(c,i) {
  const f=c.f,h=f.h,b=beasts[h.id],w=f.weapon,master=rank(f)===3
  const [label,zones,dmg,cost,move,note]=arms[w].moves[i],pos=step(h,move)
  const tech=i===1, whistle=w==='pipe'&&tech
  const moved=h.moved||pos!==h.pos
  const disabled=h.snare&&pos!==h.pos?'Pinned':!(whistle&&master)&&!zones.includes(pos)?'Need '+describe(zones):
    whistle&&!h.venom?'Dart first':''
  let power=dmg+Number(c.rank('blade')>=5)+Number(f.meal==='pepper')+Number(f.pact==='wall')+(h.fracture?5:0)-(h.blind?4:0)
  let guard=0,price=cost
  if(w==='spear') { if(!tech&&pos===1)power+=2; if(tech)guard=6 }
  if(w==='bow'&&!tech)power+=pos*(master?2:1)
  if(w==='fists'){
    if(tech)guard=10
    else{power+=h.chain*3; if(master&&h.chain%2)price=0}
  }
  const t=b.trait,m=threat(h)
  if(f.pack!=='glass'){
    if(t==='plate'&&h.parts[0])power-=3
    if(t==='crag'&&!moved)power-=4
  }
  if((t==='mirror'&&h.last===label)||(t==='turtle'&&h.parts.includes(0)&&h.aim<0))power=Math.floor(power/2)
  if((t==='shade'&&h.parts[0]&&pos===2)||(t==='diving'&&slot(m)<0)||(t==='twins'&&h.aim>=0&&h.aim!==slot(m))||
     (t==='ring'&&((pos===1)===(h.aim>=0)))||(t==='star'&&h.beat%3===2)||whistle)power=0
  power=Math.max(0,power)
  const part=h.aim>=0&&power?power*(w==='saw'&&!tech?2:1)+(f.pack==='glass'?3:0):0
  const hit=h.aim<0?power:Math.ceil(power/2)
  return {label,whistle,disabled:disabled||(price>h.wind?'Out of breath':''),note,pos,hit,part,guard,price,tech}
}
function read(h,i,n=1) {
  h.reads+=n
  if(i>=0&&!h.known.includes(i))h.known.push(i)
}
function injury(c,n,why){
  const before=c.hp
  c.hurt(n)
  c.log(why+' You lose '+(before-c.hp)+' health.')
}
function moveTo(c,pos) {
  const h=c.f.h
  if(pos===h.pos)return
  if(h.bleed)injury(c,2,'The cut opens as you move.')
  h.moved=true; h.pos=pos
}
function strike(c,a) {
  const f=c.f,h=f.h,w=f.weapon,t=beasts[h.id].trait,master=rank(f)===3
  moveTo(c,a.pos)
  if(!c.hp)return
  wind(f,-a.price); h.shield=a.guard; h.last=a.label
  if(a.whistle){
    h.venom=0; h.stun=Math.max(2,h.stun)
    if(master)read(h,-1)
    c.log('The short pipe sounds. A deep slow breath. The eyes close for two beats.')
    return
  }
  if(!a.hit){c.log('You find no purchase.'); h.chain=0; return}
  h.hp-=a.hit
  const part=target(h)
  c.log(`${a.label}. The ${part} gives under the blow. ${a.hit} life lost`+(a.part?', '+a.part+' part damage.':'.'))
  if(t==='quill'&&h.parts[0]&&h.pos===0)injury(c,2,'Pins in the knuckles.')
  if(t==='furnace')h.rage++
  if(a.part){
    const j=h.aim
    h.parts[j]=Math.max(0,h.parts[j]-a.part)
    if(!h.parts[j]){
      h.regen[j]=4; h.aim=-1
      if(t==='glass')injury(c,3,'Shards rake your shoulder.')
      if(f.coat==='hide')wind(f,1)
      c.log('The '+part+' breaks. Its attacks fall out of the pattern. You turn to the body.')
    }
  }
  if(!c.hp)return
  const old=h.fracture
  h.fracture=master&&w==='mallet'&&old
  if(w==='saw'){
    if(master)c.heal(2)
    if(a.tech){h.blood=2;if(!h.snare)moveTo(c,step(h,1))}
  }
  if(w==='bow'&&a.tech)h.locked=true
  if(w==='mallet'){if(!a.tech)h.fracture=true;else if(old)h.stun=Math.max(h.stun,1)}
  if(w==='pipe')h.venom+=2
  if(w==='fists'){
    if(a.tech)h.pos=0
    else if(master&&h.chain%2)c.heal(3)
    h.chain++
  }
}
function answer(c,hit) {
  const f=c.f,h=f.h,b=beasts[h.id],t=b.trait,m=threat(h)
  for(const k of ['burn','bleed','blind','snare']) {
    if(k==='burn'&&h[k])injury(c,2,'The burn flares.')
    if(h[k])h[k]--
  }
  if(!c.hp||h.hp<=0)return
  if(m.quiet)c.log('A pause in the pattern. Nothing comes.')
  else {
    const dodge=!m.zones.includes(h.pos)
    const before=c.hp
    if(!dodge)c.hurt(Math.max(0,force(h,m)-h.shield-Number(f.coat==='stone')*2))
    const damage=before-c.hp
    if(damage) {
      let effect=''
      if(m.status&&f.coat!=='wax'){
        if(m.status==='sap')wind(f,-3)
        else h[m.status]=(['burn','bleed'].includes(m.status)?2:1)+Number(b.home==='Root')
        effect=' You '+wounds[m.status]+'.'
      }
      if(!h.locked)h.pos=step(h,m.push==='+'?1:m.push==='-'?-1:0)
      if(t==='thief'&&h.charges&&f.pack!=='glass'){h.charges--;effect+=' It steals a pack charge.'}
      if(t==='feast')h.hp=Math.min(h.max,h.hp+damage)
      if(t==='sting')h.wind=0
      c.log(`The ${m.part} catches you for ${damage}.`+effect)
    } else {
      const clear=t!=='smoke'||!hit
      if(clear)read(h,slot(m))
      c.log((dodge?'It misses.':'You turn the blow.')+(clear?' You read the '+m.part+'.':' Smoke hides the movement.'))
      if(t==='old')h.rage=dodge?h.rage+2:0
      if(!dodge&&h.shield) {
        if(f.weapon==='spear'&&rank(f)===3){h.hp-=4;c.log('The spring haft kicks back for 4.')}
        if(f.coat==='gilt')c.heal(3)
        if(t==='bell'||(t==='lantern'&&h.parts[0]))injury(c,2,'A pulse travels up your arm.')
      }
    }
  }
  if(!c.hp||h.hp<=0)return
  if(t==='spool'&&h.parts[1]&&!h.locked)h.pos=0
  if(b.home==='Lime'&&!h.wind)injury(c,2,'Salt stings your throat.')
  if(b.home==='Scree'&&h.beat%3===2&&!h.locked){h.pos=step(h,1);c.log('An updraft lifts you off your feet.')}
  if(b.home==='Loft'&&h.beat%4===3&&!h.locked){h.pos=1;c.log('You duck under a beam and find yourself back at reach.')}
  if((t==='weaver'&&h.pos===h.prev)||(t==='storm'&&h.pos===2)){
    const n=t==='weaver'?4:2
    injury(c,n,'The air crackles.')
  }
  if((t==='moss'&&!h.parts.includes(0))||(t==='root'&&slot(m)<0))h.hp=Math.min(h.max,h.hp+2)
  if(t==='moult'&&h.beat%4===3){h.venom=h.blood=0;h.fracture=false;c.log('A whole outer skin drops away like wet paper.')}
  if(t==='molt')h.regen.forEach((n,i)=>{
    if(n&&!--h.regen[i]){h.parts[i]=b.anatomy[i].hp;c.log('The '+target(h,i)+' buds again.')}
  })
  if(h.blood+h.venom){
    c.log('The beast loses '+(h.blood+h.venom)+' life to lingering wounds.')
    h.hp-=h.blood+h.venom
  }
}


export function fight(c,add,finish,flee) {
  const f=c.f,h=f.h,b=beasts[h.id]
  function option(id,label,group,hint,disabled,fn,cost={}) {
    add(id,label,{group,hint,disabled,hours:0,cost},fn)
  }
  function round(action,a=null) {
    return ()=>{
      if(!a){h.chain=0; h.last=''}
      action()
      if(c.hp)answer(c,a?.hit)
      if(!c.hp){c.log('A white tail of dust marks the path the stretcher takes.');f.h=null;return}
      if(h.hp<=0){finish(c,false);return}
      h.prev=h.pos; h.used=h.moved=h.locked=false; h.shield=0; h.beat++; if(h.stun)h.stun--
      if(left(h)<=0&&!able(h))flee(c,'Your quarry escapes over the ridge.')
    }
  }
  if(able(h))option('cradle','Throw the cradle net','Cradle','Take it alive. Choose its fate once it sleeps.','',()=>finish(c,true))
  if(!left(h))return
  weatherPlay(c,add,maxWind(f))
  if(!h.soft&&c.rank('heart')>=4&&!able(h))option('calm','Offer an open hand','Cradle','Heart 4. Gain one reading once per fight.','',()=>{
    h.soft=true;read(h,-1);c.log('Its nostrils widen. Your scent is part of the place now.')
  })
  const nimble=f.coat==='red'
  if(nimble&&!h.moved)for(const i of [0,1,2])if(i!==h.pos)
    option('slip'+i,'Slip to '+ranges[i],'Fox slippers','Free once per beat.',h.snare?'Pinned':'',()=>{
      moveTo(c,i); c.log('Soft soles. You are '+ranges[i]+'.')
    })
  for(const i of [-1,0,1])if(i!==h.aim&&h.parts[i]!==0)
    option('aim'+i,'Aim at '+target(h,i),'Aim','Free. Part hits also deal half damage to life. Breaks cancel linked attacks.','',()=>{
      h.aim=i;c.log('You watch the '+target(h)+' through the gap between your hands.')
    })
  for(let i=0;i<Math.min(rank(f),2);i++){
    const a=preview(c,i)
    option('strike'+i,a.label+' · '+a.price+' breath',arms[f.weapon].name,
      a.note+' '+(a.whistle?'':a.hit+' life'+(a.part?', '+a.part+' to '+target(h):'')+'.'),
      a.disabled,round(()=>strike(c,a),a))
  }
  const guard=6+Number(c.rank('blade')>=3)+Number(f.meal==='broth')
  const recover=b.home==='Reed'&&!h.pos?0:2
  option('block','Hold guard','Footwork','Block '+guard+' here. Recover '+recover+' breath.','',round(()=>{
    h.shield=guard;wind(f,recover);c.log('You take the weight on your back foot.')
  }))
  for(const pos of [0,1,2])if(pos!==h.pos) {
    const roll=Math.abs(pos-h.pos)>1
    const gain=roll?-2-Number(b.home==='Fold'&&!nimble):
      (f.coat==='stone'?-1:b.trait==='mire'?0:1+Number(f.coat==='bare'))
    option('move'+pos,(roll?'Roll':'Step')+' to '+ranges[pos],'Footwork',
      (gain>=0?'Recover '+gain:'Spend '+(-gain))+' breath. Ends the beat.',
      h.snare?'Pinned':h.wind+gain<0?'Out of breath':'',round(()=>{
        moveTo(c,pos);wind(f,gain);c.log('You come up '+ranges[pos]+'.')
      }))
  }
  const skip=h.parts.findIndex((v,i)=>!v&&!h.known.includes(i))
  if(skip!==-1)option('mime','Mimic the '+target(h,skip),'Cradle','Read a broken part from its shadow. Uses a beat.','',round(()=>{
    read(h,skip);c.log('You finish the movement in your head.')
  }))
  if(h.charges&&!h.used&&f.pack!=='glass') {
    const pack=(suffix,action)=>option('use'+suffix,packs[f.pack][0]+(suffix?' · '+ranges[+suffix]:'')+' ×'+h.charges,'Before acting',
      packs[f.pack][2],'',()=>{
        h.charges--;h.used=true;action();c.log('You use the '+packs[f.pack][0].toLowerCase()+'.')
      })
    if(f.pack==='line')for(const pos of [0,1,2])pack(String(pos),()=>{h.pos=pos;h.locked=true;h.moved=true})
    else pack('',()=>{
      if(f.pack==='meal')h.wind=maxWind(f)
      if(f.pack==='kit'){c.heal(5);h.bleed=h.burn=h.blind=h.snare=0}
      if(f.pack==='flare')h.stun=Math.max(1,h.stun)
      if(f.pack==='decoy'){read(h,0);read(h,1)}
    })
  }
  if(c.has('huntMilk')&&(h.bleed+h.burn+h.snare+h.blind))
    option('cure','Drink cradle milk','Before acting','Clear wounds and recover 8 health.','',()=>{
      h.bleed=h.burn=h.blind=h.snare=0;c.heal(8);c.log('You remember the warmth of the nest.')
    },{huntMilk:1})
  if(c.has('huntSalt')&&!able(h))option('lick','Offer blacklick','Before acting','Gain two readings. You still need to read both parts.','',()=>{
    h.reads+=2;c.log('The head dips twice. A long black tongue sweeps the palm of your hand.')
  },{huntSalt:1})
}

