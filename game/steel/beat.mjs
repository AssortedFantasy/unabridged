// Turn resolution is pure. Only play() in field.mjs commits an exchange.
// All effects, including terrain and enemy action selection, are previewable.
import {schools} from './arms.mjs'
import {wield,crown,feature,proficiency} from './schools.mjs'
import {armour,beasts,lifeless,big,remains,flies,speaking} from './beasts.mjs'
import {arts,thwarted,steps,raw,dir,distance,clamp,plan} from './mind.mjs'

export function fighter(c){
  const f=c.f,weapon=wield(c),k=weapon.kind
  const trait=t=>Math.min(6,Math.floor(c.trait(t)))
  const blade=c.rank('blade'),focus=trait('focus'),speed=trait('speed')
  const stat=schools[k].stat
  const rank=['wild','heart','guile','craft','blade','lore'].includes(stat)?c.rank(stat):trait(stat)
  const known=proficiency(f,k)
  const hasMount=!!c.state.gear.mount
  return {weapon,k,trait,blade,focus,speed,stage:known,cap:crown(f,k),guard:Math.min(5,trait('guard')),
    hard:Math.min(3,Math.floor((blade+trait('might'))/4))+Math.min(3,Math.floor(rank/3)),
    shot:Math.min(5,Math.floor((c.rank('wild')+trait('sight')+focus)/3)),
    mind:Math.min(6,Math.floor(c.rank('lore')/3)+trait('spirit')),
    inner:Math.min(4,Math.floor(c.rank('heart')/3)+trait('speech')),
    range:trait('sight'),mount:hasMount,shield:feature(c,'shield'),
    lungs:6+Math.min(4,Math.floor(blade/3)+Math.floor(speed/2)),
    soul:5+Math.min(6,Math.floor(c.rank('lore')/2)+trait('spirit')),
    arrows:6+Math.min(4,trait('haul'))+Number(k==='bow'&&crown(f,k)===1)*3,
    help:c.maxHp,health:c.hp,honour:f.honour,craft:c.rank('craft'),wild:c.rank('wild')}
}
const at=(p,k,i)=>p.k===k&&p.cap===i
const hurt=(b,n)=>{b.hp=Math.max(0,b.hp-Math.max(0,n))}
const status=(bucket,k,n)=>{if(n>0) bucket[k]=Math.max(bucket[k]||0,n)}
function age(bucket){
  for(const k of Object.keys(bucket)) if(--bucket[k]<=0) delete bucket[k]
}
function log(b,text){b.notes.push(text)}
const held=b=>b.target>=0&&b.parts[b.target].hp>0
const injured=b=>held(b)&&b.parts[b.target].hp<b.parts[b.target].max
function wound(b,n,extra=0){
  if(!held(b)||n<=0) return
  const part=b.parts[b.target]
  part.hp=Math.max(0,part.hp-n-extra)
  if(!part.hp){
    b.broke=true
    b.nerve=Math.max(0,b.nerve-3)
    log(b,part.name+' disabled.')
    if(part.type==='wing') b.grounded=true
    if(part.type==='plate') b.shred=9
    b.target=-1
  }
}
function applyTile(b,p,who,forced){
  const tile=b.ground[b[who]],enemy=who==='them'
  const side=enemy?b.foe:b.self
  if(enemy&&flies(b)) return
  if(tile==='pool'){
    status(side,'wet',3)
    delete side.burn
    if(enemy&&forced&&at(p,'chain',0)){status(side,'pin',2);hurt(b,4);log(b,'The current catches the chain.')}
  }
  if(tile==='mud'&&forced) status(side,'pin',2)
  if(tile==='fire'){
    status(side,'burn',2)
    delete side.wet
  }
  if(tile==='thorn'){
    if(enemy){
      hurt(b,2)
      if(!lifeless.includes(beasts[b.id].form)) status(side,'bleed',2)
    }else if(p.wild<3&&p.trait('guard')<2) b.harm+=2
  }
  if(tile==='frost'&&forced) status(side,'daze',2)
  if(tile==='ward'){
    if(enemy) {hurt(b,3);status(side,'mute',2)}
    else b.spark=clamp(b.spark+3,p.soul)
    b.ground[b[who]]='dry'
  }
}
function move(b,p,who,amount,forced=false,ram=false,leap=false){
  const enemy=who==='them',step=Math.sign(amount)
  const other=enemy?'you':'them'
  if(!step||!forced&&(enemy?b.foe:b.self).pin) return
  for(let i=0;i<Math.abs(amount);i++){
    const dest=b[who]+step
    if(dest===b[other]) return
    if(dest<0||dest>6){
      if(forced){
        let loss=ram?6:3
        if(at(p,'hammer',1)) loss=enemy?loss+5:0
        if(enemy){
          hurt(b,loss)
          b.crash=loss
          if(at(p,'axe',1)) status(b.foe,'stun',1)
        }else b.harm+=loss
        log(b,(enemy?'Your opponent hits':'You hit')+' the boundary for '+loss+'.')
      }
      return
    }
    b[who]=dest
    if(!leap||i===Math.abs(amount)-1) applyTile(b,p,who,forced)
    if(!forced&&b.ground[dest]==='mud'&&!leap&&(enemy?!flies(b):!at(p,'hammer',1)&&!p.mount&&p.wild<4)) break
  }
}
function exchangePlaces(b,p,hidden){
  const pos=b.them
  b.them=b.you
  b.you=pos
  if(hidden) b.ambush=true
  applyTile(b,p,'them',true)
  applyTile(b,p,'you',false)
}
const magicTypes=['water','storm','ice','fire','spirit']
function damage(b,p,m,a,mode){
  const spell=mode==='spell',weapon=mode==='weapon'
  const magic=spell||magicTypes.includes(m.type)
  const enemy=beasts[b.id]
  const aimed=b.aim,ambush=b.ambush,wet=b.foe.wet||b.ground[b.them]==='pool'||b.weather.wet
  let n=m.power,pen=m.pierce||0
  const k=p.k,airborne=flies(b)
  if(!m.power) return 0
  if(m.ground&&airborne) return 0
  if(weapon){
    if(b.echo===p.k&&remains(b,'eye')) n-=5
    n+=Math.floor(p.stage/2)+(m.arrows?p.shot:magic?p.mind:p.hard)
    const special=p.weapon.effect
    if(special==='iron') pen++
    if(special==='coal'&&b.foe.burn||special==='cold'&&b.foe.pin||special==='well'&&wet||special==='oath'&&p.honour>=3||special==='veil'&&b.night||special==='storm'&&b.weather.wet) n+=2
    if(m.cut&&b.foe.bleed) n+=2*b.foe.bleed
    if(m.execute&&b.hp*2<b.max) n+=m.execute
    if(m.pinned&&b.foe.pin) n+=m.pinned
    if(b.riposte) n+=4
    if(at(p,'spear',0)||at(p,'spear',1)) pen+=Number(p.cap===1)*2
    if(at(p,'spear',1)&&a.move) n+=4
    if(at(p,'hand',0)&&big.includes(enemy.form)) n+=3
    if(at(p,'hammer',0)&&(enemy.form==='engine'||armour(b)>0)) n+=4
    if(at(p,'axe',0)&&p.health*2<p.help) n+=3
    if(at(p,'bow',0)&&distance(b)>=4) n+=4
    if(m.arrows){
      if(!(m.true||aimed||at(p,'bow',0)&&distance(b)>=4)) n-=Math.max(0,Number(b.weather.wind>=4)*2+Number(b.weather.fog||b.night)*2+Number(b.ground[b.them]==='wall')*2-p.range)
    }
    if(at(p,'knife',1)&&ambush) pen+=8
    if(at(p,'sword',0)&&m.step&&!armour(b)) n*=2
  }
  if(spell) n+=p.mind+(at(p,'staff',0)?2:0)
  if(m.grave) n+=b.parts.filter(x=>!x.hp).length*3
  if(magic) pen+=8
  if(m.type==='crush') pen+=2
  if(m.type==='point') pen++
  if(m.type==='fire'){
    if(wet) n-=2
    if(b.foe.oil) n*=2
    if(b.weather.heat) n+=2
    if(['hive','shade'].includes(enemy.form)) n+=2
    if(enemy.form==='drake') n=Math.floor(n/2)
  }
  if(m.type==='ice'&&b.weather.frost) n+=3
  if(m.type==='storm'){
    if(b.weather.storm) n+=2
    if(wet) n*=2
  }
  if(m.type==='spirit'&&enemy.form==='shade') n+=4
  if(aimed) n+=3
  if(ambush) n+=m.ambush||3
  if(b.self.weak) n-=3
  if(b.self.daze||b.self.blind) n-=2
  if(held(b)) n-=Math.max(0,2-p.focus-Number(aimed))
  if(!m.bypass&&!at(p,'chain',1)&&!ambush&&!thwarted(b,a)) n-=a.block||0
  n-=Math.max(0,armour(b)-pen)
  if(weapon&&m.gouge&&injured(b)) n++
  return Math.max(0,n)
}
function applyAttack(b,p,m,a,mode){
  const d=distance(b),oldAim=b.aim,oldSide=b.ambush
  const inReach=d>=m.min&&d<=m.max
  const n=inReach?damage(b,p,m,a,mode):0
  const wet=!!(b.foe.wet||b.weather.wet||b.ground[b.them]==='pool')
  const oldPin=b.foe.pin,oldBlood=b.foe.bleed,oldArmor=armour(b)
  const living=!lifeless.includes(beasts[b.id].form)
  if(m.power){
    b.aim=false
    b.ambush=false
    b.riposte=false
    if(!inReach){log(b,'Out of reach.');return}
    if(!n) log(b,'Your blow comes up short.')
    hurt(b,n)
    if(m.shred||at(p,'axe',1)) b.shred+= (m.shred||0)+(at(p,'axe',1)?2:0)
    if(n){
      wound(b,n*(m.part||1),m.gouge&&injured(b)?m.gouge:0)
      b.nerve=Math.max(0,b.nerve-(m.fear||0)-Number(at(p,'hand',1))*3-Math.floor(n/4)-Math.min(2,p.inner))
      if(m.bleed&&living) status(b.foe,'bleed',m.bleed+Number(at(p,'knife',0)))
      if(at(p,'chain',1)&&d>1&&living) status(b.foe,'bleed',2)
      if(m.leech&&oldBlood) b.heal+=m.leech
      if(mode==='weapon'&&living){
        if(b.venom||(!b.root&&p.weapon.effect==='root')) status(b.foe,'poison',3)
        if(b.venom) b.venom--
        b.root=true
      }
      if(m.sicken&&oldBlood) status(b.foe,'daze',2)
      if(m.pin) status(b.foe,'pin',m.pin)
      if(m.daze) status(b.foe,'daze',m.daze)
      if(m.mute) status(b.foe,'mute',m.mute)
      if(m.shock&&oldArmor||m.trip&&a.move||m.follow&&b.countered||m.lock&&oldPin) status(b.foe,'stun',1)
      if(m.lock&&oldPin) delete b.foe.pin
      if(m.fall) b.grounded=true
      if(m.oil) status(b.foe,'oil',5)
      if(m.type==='ice'&&wet) status(b.foe,'stun',1)
      if(m.type==='fire'){
        delete b.foe.wet
        delete b.foe.oil
      }
      if(m.burn) status(b.foe,'burn',m.burn)
      if(m.blaze) b.ground[b.them]='fire'
      if(m.sow) b.ground[b.them]='thorn'
      if(m.soak){
        status(b.foe,'wet',4)
        for(const s of [b.self,b.foe]) delete s.burn
        b.ground=b.ground.map(k=>k==='fire'?'dry':k)
        b.ground[b.them]='pool'
      }
      if(m.pass){
        if(b.them+dir(b)>=0&&b.them+dir(b)<=6){
          b.you=b.them+dir(b)
          applyTile(b,p,'you',false)
          b.ambush=true
        }else exchangePlaces(b,p,true)
        if(at(p,'knife',1)) b.energy+=2
      }
      if(m.flip) exchangePlaces(b,p,true)
      if((m.push||m.pull)&&!(m.follow&&b.countered)) move(b,p,'them',dir(b)*((m.push||0)-(m.pull||0)+(at(p,'chain',0)?m.push?1:-1:0)),true,!!m.ram)
      if(m.returning&&b.broke) b.energy+=m.returning
    }
    if(a.parry&&d<=2&&!m.bypass&&!oldSide&&!thwarted(b,a)&&!oldAim&&!at(p,'chain',1)){
      b.harm+=raw(b,a)
      log(b,'A riposte comes over your guard.')
    }
  }else if(m.flip){
    exchangePlaces(b,p,true)
  }
  b.main=n
}
function enemyTurn(b,p,m,a,key,origin,mode){
  b.wind=clamp(b.wind-a.cost+(a.recover||0)+1)
  const block=thwarted(b,a)
  b.countered=false
  if(block){log(b,'Enemy '+block+'.');return}
  if(a.rime){
    b.ground[origin]='frost'
    if(b.you!==origin){log(b,'A shell of ice closes round the print of your boot.');return}
    log(b,'Snow pours from the antlers and sets hard underfoot.')
  }
  if(a.clean) for(const k of ['poison','burn','bleed']) delete b.foe[k]
  if(a.heal) b.hp=Math.min(b.max,b.hp+a.heal)
  const go=steps(b,a)
  const pre=distance(b)
  if(go) move(b,p,'them',-dir(b)*go,false,false,a.air)
  const d=distance(b)
  const brace=(m.brace||0)+(mode==='weapon'&&at(p,'spear',0)?m.brace?3:5:0)
  if(brace&&!b.feint&&go>0&&pre>d&&d<=2){
    const n=brace+Math.floor(p.hard/2)
    hurt(b,n)
    b.intercept=n
    log(b,'You take the charge on your point for '+n+'.')
    return
  }
  if(b.hp<=0) return
  if(!a.reach||d>a.reach||d<(a.min||1)){
    log(b,a.reach?'You are out of reach.':'The enemy takes a moment.')
    return
  }
  let def=(b.feint?0:m.block||0)+Number(p.shield&&(key==='cover'||!!m.counter))*3+Number(at(p,'staff',1))*2
  if(b.ground[b.you]==='wall'&&a.ranged) def+=4
  if(a.fire) def+=p.trait('fire')
  if(a.storm) def+=Math.floor(p.trait('rain')/2)
  if(b.weather.frost) def+=Number(p.trait('warmth')>=2)
  if(a.guardBreak) def=Math.max(0,def-a.guardBreak)
  const n=Math.max(0,raw(b,a)-def)
  b.harm+=n
  if(n>p.guard){
    for(const k of ['bleed','poison','pin','weak','blind','burn']) if(a[k]) status(b.self,k,a[k]+1)
    if(a.drain) b.hp=Math.min(b.max,b.hp+Math.min(a.drain,n))
    if(a.drainMana) b.spark=clamp(b.spark-a.drainMana,p.soul)
  }
  if(a.push||a.pull) move(b,p,'you',dir(b)*((a.pull||0)-(a.push||0)),true)
  if(m.counter&&!b.feint&&d<=2&&!a.spell&&!a.ranged){
    const counter=m.counter+Math.floor(p.hard/2)
    hurt(b,counter)
    b.nerve=Math.max(0,b.nerve-(m.fear||0))
    b.countered=true
    b.retort=counter
    if(at(p,'sword',1)){b.riposte=true;b.energy++}
    log(b,'You counter for '+counter+'.')
  }
}
export function cost(p,m,mode){
  return Math.max(0,(m.mana||0)-Number(mode==='spell'&&at(p,'staff',0)))
}
export function can(b,p,m,mode,key){
  if(b.energy<m.cost) return 'Need '+m.cost+' breath.'
  if(cost(p,m,mode)>b.spark) return 'Need '+cost(p,m,mode)+' spark.'
  if(m.arrows>b.arrows) return 'Recover arrows by breathing.'
  if(mode==='spell'&&b.lastSpell===key) return 'Use another action between identical spells.'
  if(b.self.pin&&['step','away'].includes(key)) return 'You are pinned.'
  if(m.pass&&b.self.pin) return 'You are pinned.'
  if(m.ground&&flies(b)) return 'An airborne foe ignores the ground.'
  return ''
}
function finish(b,p){
  const old=b.hp
  if(b.foe.bleed) hurt(b,1+Number(at(p,'knife',0)))
  if(b.foe.poison) hurt(b,2)
  if(b.foe.burn) hurt(b,2)
  if(b.foe.wet&&b.weather.frost) hurt(b,1)
  if(b.self.bleed) b.harm++
  if(b.self.poison) b.harm+=2
  if(b.self.burn&&p.trait('fire')<2) b.harm++
  if(b.weather.heat&&!p.trait('fire')&&b.energy<=0) b.harm++
  if(b.hp<old) log(b,'Wounds cost the enemy '+(old-b.hp)+'.')
  if(b.broke&&at(p,'axe',0)) b.heal+=2
  b.heal=Math.min(p.help-p.health,b.heal)
  if(b.aid==='blue') b.harm=Math.max(0,b.harm-2)
  b.net=Math.max(0,b.harm-p.guard)
  b.left=Math.max(0,p.health+b.heal-b.net)
  b.energy=clamp(b.energy+1,p.lungs)
  b.spark=clamp(b.spark+Number(at(p,'staff',1)),p.soul)
  age(b.self)
  age(b.foe)
  if(b.hp&&b.nerve&&b.hp*2<=b.max&&!b.fury){
    b.fury=b.mod==='savage'?3:1
    log(b,'The enemy fights harder now.')
  }
  if(!b.left) b.result='down'
  else if(!b.hp||b.nerve<=0){
    b.result='win'
    if(!b.hp&&at(p,'hand',1)){
      b.hp=1
      b.nerve=0
      log(b,'You catch the last blow short. Your opponent yields.')
    }
  } else if(b.round>=28) b.result='draw'
  else b.intent=plan(b)
}
// The six hunters have individual second phases. Breaking the indicated part
// is a way to commit early damage to cancelling it, before the phase fires.
const phases={
  inker:['String hand','Draw a second bow, blind you for two beats and step back.',b=>{
    status(b.self,'blind',3)
    b.them=dir(b)>0?6:0
  }],
  jar:['Speaking mouth','Swallow a captive’s breath to recover nine life.',b=>{b.hp+=9}],
  gate:['Bridle','Drive you to the boundary for four harm.',b=>{
    b.you=dir(b)>0?0:6
    b.harm+=4
  }],
  maker:['Sword arm','Tear the weapon out of your grip. Lose all but one breath.',b=>{b.energy=0}],
  bailiff:['Boiler','Lay fire across the arena and burn you for four beats.',b=>{
    b.ground=b.ground.map(t=>t==='pool'?t:'fire')
    status(b.self,'burn',5)
  }],
  road:['Neck sac','Fold the road around you. Pin you at one pace and bite for five.',b=>{
    b.them=b.you+dir(b)
    status(b.self,'pin',3)
    b.harm+=5
  }],
}
export function phase(b){
  if(!b.boss||b.risen) return ''
  const [name,effect]=phases[b.id]
  return b.parts.find(p=>p.name===name)?.hp?'At half life · '+effect+' Break '+name+' to stop it.':'Second phase disabled.'
}
export function resolve(src,p,key,m,mode){
  // Copy only mutable values. The caller can run every forecast on one save.
  const b={...src,ground:src.ground.slice(),foe:{...src.foe},self:{...src.self},parts:src.parts.map(o=>({...o})),
    scores:{...src.scores},feats:{...src.feats},intercept:0,retort:0,crash:0,
    tab:'',main:0,harm:0,heal:m.heal||0,broke:false,notes:[],round:src.round+1}
  const a=arts[b.intent],old=b.you
  // A successful trap gives away its timing. A different technique (or
  // even a beat spent breathing) is enough to sell the next counter.
  const read=!!src.watched&&src.last===key
  b.feint=read&&!a.spell&&!a.ranged&&!!(a.reach||a.move>0)&&!thwarted(b,a)
  if(b.feint) log(b,'They feint past '+src.watched+'. Its guard and counter fail.')
  b.energy+=-m.cost+(m.regen||0)
  b.spark+=-cost(p,m,mode)+(m.spark||0)
  b.arrows=clamp(b.arrows-(m.arrows||0)+(m.salvage||0),p.arrows)
  if(m.clean) b.self={}
  if(m.venom) b.venom=m.venom
  if(m.aim) b.aim=true
  if(m.step) move(b,p,'you',dir(b)*(m.step+Number(key==='step'&&(p.speed>=2||p.mount))),false,false,m.leap)
  // Experienced opponents read the exact line of the previous strike.
  if(m.power&&src.last===key&&src.max>=18&&remains(src,'eye')&&!b.ambush&&!b.aim){
    log(b,'They read the repeated attack. Its force is halved.')
    m={...m,power:Math.ceil(m.power/2)}
  }
  applyAttack(b,p,m,a,mode)
  const dragged=m.pull&&Math.abs(src.them-b.them)>=2
  if(m.back) move(b,p,'you',-dir(b)*m.back)
  if(!b.hp||b.nerve<=0){
    if(b.hp) log(b,'The enemy gives ground and yields.')
    else if(!at(p,'hand',1)) log(b,'The enemy goes down.')
  }else enemyTurn(b,p,m,a,key,old,mode)
  if(b.boss&&!b.risen&&b.hp>0&&b.nerve>0&&b.hp*2<=b.max){
    const [name,effect,act]=phases[b.id]
    b.risen=true
    if(b.parts.find(part=>part.name===name)?.hp){
      log(b,'The enemy rallies. '+effect)
      act(b)
    }else log(b,'The enemy cannot rally with a broken '+name.toLowerCase()+'.')
  }
  if(old!==b.you&&at(p,'bow',1)) b.aim=true
  b.lastHit=!!m.power
  const wary=b.max>=18||speaking.includes(beasts[b.id].form)
  b.watched=wary&&mode==='weapon'&&remains(b,'eye')&&(b.retort||b.intercept||read)?m.name:''
  b.lastMagic=mode==='spell'
  b.lastSpell=b.lastMagic?key:''
  b.repeat=key===src.last
  b.last=key
  if(mode==='weapon'){
    const credit=b.main+b.retort+b.crash+b.intercept
    if(credit>0){
      b.scores[p.k]=(b.scores[p.k]||0)+credit
      const feat={
        knife:src.ambush&&b.main,sword:b.retort,axe:armour(src)>0&&!armour(b),
        spear:b.intercept,hammer:b.crash,bow:held(src)&&distance(src)>=4&&b.main,
        chain:dragged,
      }[p.k]
      if(feat) b.feats[p.k]=true
      b.used=Object.keys(b.scores).sort((x,y)=>b.scores[y]-b.scores[x])[0]
    }
  }
  if(mode==='spell'&&b.main&&src.scores.staff) b.feats.staff=true
  finish(b,p)
  return b
}
