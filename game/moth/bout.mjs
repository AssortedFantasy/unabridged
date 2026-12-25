import {hearts,species,moves} from './book.mjs'
import {life,speed,book,describeMove,effects,gloss,party,learn,pet,show} from './life.mjs'

// A ring is a snapshot. Neither team can learn, change equipment or return to
// the loft during a bout. Both teams compete for the same three notes.
export const rules={
  fair:'Normal speed. Your side wins ties.',
  slow:'Low speed goes first. Your side wins ties.',
  relay:'Fail to change runners after acting and lose 5 life, even behind a ward.',
  paper:'No wards. Hits still wake thorns.',
  double:'A paid bonus happens twice. One matching note pays for both.',
  thorn:'Every entry after the first comes with 4 thorns.',
  storm:'At the end of every turn all active runners lose 3 life.',
  cold:'Waiting runners gain no focus.',
  hush:'Eating a note suppresses the note your move would leave.',
  banquet:'After any knockout both benches regain 4 life.',
  debt:'Each move without a matching note costs its runner 3 life.',
  mill:'The referee turns all the notes forward one step after each round.',
}
const clamp=(v,max)=>Math.max(0,Math.min(max,v))
const nerve=(a,n)=>a.fp=clamp(a.fp+n,4)
const mend=(a,n)=>{if(a.hp)a.hp=clamp(a.hp+n,a.max)}
const hurt=(a,n)=>a.hp=clamp(a.hp-n,a.max)
const front=(b,j)=>b.sides[j][b.active[j]]
const standing=(b,j)=>b.sides[j].filter(a=>a.hp)
function runner(p) {
  return {id:p.id,name:p.name,kind:p.kind,rank:p.rank,max:life(p),hp:life(p),speed:speed(p),power:p.drill[1],
    blush:p.blush,fp:p.blush===0?3:2,ward:p.blush===5?4:0,thorns:0,pin:0,daze:0,venom:0,book:book(p),turns:0}
}
function rival([kind,name,rank,style=-1,memory=''],round){
  const d=[0,0,0];if(rank>=3)d[(style+3)%3]++;if(rank>=5)d[(style+4)%3]++
  return runner({id:0,kind,name,rank,blush:style<0?(kind+round)%6:style,drill:d,lesson:memory})
}
function choose(b){
  const foe=front(b,1),targets=front(b,0)
  const ids=foe.book.filter(id=>moves[id].cost<=foe.fp)
  const score=id=>{
    const m=moves[id]
    const match=b.notes.includes(m.eat)
    let n=m.cost*3+Number(match)*4
    if(foe.hp*2<foe.max&&/[rm]/.test(m.base))n+=2
    if(foe.ward>=8&&m.base.includes('w'))n-=5
    if(targets.ward>3&&m.base.includes('p'))n+=4
    if(b.rule==='paper'&&m.base.includes('w'))n-=4
    if(foe.turns%3===1&&!m.cost)n+=3
    return n
  }
  ids.sort((x,y)=>score(y)-score(x))
  b.intent=ids[0]
}
export function start(c,fixture,round=0,old=null) {
  const f=c.f,match=fixture.rounds[round]
  const originals=party(f).map(runner)
  if(fixture.solitary)originals.splice(1)
  const others=match.team.map(t=>rival(t,round))
  if(fixture.copy)for(const a of [...originals,...others]){a.rank=0;a.max=20;a.hp=20;a.power=0;a.speed=3}
  const rule=match.rule||fixture.rule
  const b=f.ring={id:fixture.id,round,turn:1,rule,notes:[...match.notes],active:[0,0],last:[-1,-1],limit:fixture.limit||24,
    sides:[originals,others],intent:'',switched:false,used:[],paid:old?.paid||0,brace:[0,0],coached:!!old?.coached}
  if(old&&fixture.long){
    for(const a of originals){
      const before=old.sides[0].find(o=>o.id===a.id)
      if(before)a.hp=Math.min(a.max,before.hp+6)
    }
  }
  c.log(match.intro+'\n\n'+match.name+' leads with '+front(b,1).name+'. '+rules[rule])
  choose(b);show(f,'bout')
}

const countSpeed=(a,id)=>a.speed+moves[id].speed
function quicker(b,id) {
  const delta=countSpeed(front(b,0),id)-countSpeed(front(b,1),b.intent)
  return b.rule==='slow'?delta<=0:delta>=0
}
function info(a) {
  const flags=['ward','thorns','venom','daze','pin'].filter(k=>a[k]).map(k=>k+' '+a[k]).join(', ')
  return a.name+' ('+species[a.kind].name+') · '+a.hp+'/'+a.max+' life · '+a.fp+' focus'+(flags?' · '+flags:'')
}
const trim=(b,j,line)=>b.brace?.[j]>=b.turn?line.replace(/[zfd]\d*/g,''):line
const visible=(b,j,line)=>gloss(trim(b,j,line))||'blocked by brace'
function subs(b,j){
  return b.sides[j].filter((_,i)=>b.active[j]!==i).map(a=>a.name+' '+a.hp+'/'+a.max).join(', ')
}
export function ringScene(f,fixture){
  const b=f.ring,enemy=front(b,1),a=front(b,0),m=moves[b.intent]
  const text=b.notes.length?b.notes.map(n=>hearts[n]).join(' → '):'empty'
  const protectedSide=[0,1].filter(i=>b.brace?.[i]>=b.turn).map(i=>i?'Rival':'Your team')
  return fixture.rounds[b.round].name+' · heat '+(b.round+1)+'/'+fixture.rounds.length+' · turn '+b.turn+'/'+b.limit+'. '+rules[b.rule]+
    '\n\nShared notes — '+text+'. Oldest of three falls off. Either side can eat.'+
    (protectedSide.length?' '+protectedSide.join(' and ')+' braced against daze, forced swaps and drain this turn.':'')+'\n\n'+info(enemy)+(subs(b,1)?'. Bench — '+subs(b,1):'')+
    '\n'+m.name+' (speed '+countSpeed(enemy,b.intent)+') · '+visible(b,0,m.base)+'. Eats '+hearts[m.eat]+' for '+visible(b,0,m.bonus)+'. Leaves '+hearts[m.emit]+'.'+
    '\n\n'+info(a)+(subs(b,0)?'. Bench — '+subs(b,0):'')+'.'+(b.switched?' You have switched.':'')
}
function enter(c,b,j,index,forced=false){
  const a=b.sides[j][index]
  b.active[j]=index
  if(a.blush===1&&a.turns)mend(a,2)
  if(b.rule==='thorn')a.thorns=Math.min(12,a.thorns+4)
  c.log((forced?'Pushed forward, ':'In comes ')+a.name+'.')
}
function strike(a,t,n,pierce=false) {
  const strength=n+a.power+(a.blush===3&&a.hp*2<=a.max?2:0)
  const soak=pierce?0:Math.min(t.ward,strength)
  t.ward-=soak;hurt(t,strength-soak)
  if(t.thorns&&strength>soak){hurt(a,t.thorns);t.thorns=0}
}
function perform(c,b,j,id,source) {
  const a=front(b,j),t=front(b,1-j)
  if(!a.hp||!t.hp)return
  // One uninterrupted answer after losing a move, even if a different
  // runner comes in. Stun-locking the bench by rotating three copies of
  // Never mind used to let a player bypass all ten championship fixtures.
  const brace=()=>{b.brace??=[0,0];b.brace[j]=b.turn+1}
  if(a!==source){brace();return}
  a.turns++
  if(a.daze){
    a.daze--;brace();c.log(a.name+' is dazed. The move falls apart before it starts.');return
  }
  const m=moves[id]
  if(a.fp<m.cost){nerve(a,1);brace();c.log(a.name+' has lost focus. Regains 1.');return}
  nerve(a,-m.cost)
  const match=b.notes.indexOf(m.eat),paid=match>=0
  if(paid){
    b.notes.splice(match,1)
    if(!j)b.paid++
  }
  if(!paid||b.rule!=='hush'){
    b.notes.push(m.emit);if(b.notes.length>3)b.notes.shift()
  }
  const full=m.base+(paid?m.bonus.repeat(b.rule==='double'?2:1):'')
  const sequence=trim(b,1-j,full)
  let shove=false
  for(const [e,n]of effects(sequence)){
    if(!a.hp)break
    switch(e){
      case 'h': case 'p': if(t.hp)strike(a,t,n,e==='p');break
      case 'a': for(const victim of standing(b,1-j)){
        const soak=Math.min(n,victim.ward);victim.ward-=soak;hurt(victim,n-soak)
      }break
      case 'w': if(b.rule!=='paper')a.ward=Math.min(12,a.ward+n);break
      case 'b': t.venom=Math.min(8,t.venom+n);break
      case 'm': mend(a,n);break
      case 'r': for(const ally of standing(b,j))mend(ally,n);break
      case 't': a.thorns=Math.min(12,a.thorns+n);break
      case 'x': t.pin=n+1;break
      case 'z': t.daze=n;break
      case 'd': nerve(t,-n);break
      case 'q': nerve(a,n);break
      case 'f': shove=true;break
      case 'c': a.venom=a.pin=a.daze=0;break
      default: throw Error('Unknown familiar effect '+e)
    }
  }
  if(!paid&&b.rule==='debt')hurt(a,3)
  c.log(a.name+' uses '+m.name+(paid?' with '+hearts[m.eat]:'')+'. '+gloss(sequence)+'. '+(full!==sequence?'Braced. ':'')+t.name+' has '+t.hp+' life.')
  if(shove&&t.hp){
    const next=b.sides[1-j].findIndex(p=>p!==t&&p.hp)
    if(next>=0)enter(c,b,1-j,next,true)
  }
}
function finish(c,b,winner,fixture,award){
  const f=c.f
  if(!winner&&fixture.rounds.length>b.round+1){
    c.log('Your runners hold the field. '+(fixture.long?'A short break restores 6 life to everyone.':'The next heat starts at full strength.'))
    start(c,fixture,b.round+1,b)
    return
  }
  f.ring=null;show(f,fixture.back||'fixtures')
  if(winner){
    c.log(fixture.loss||'The referee claps twice. Your team wakes at the foot of the bed. Rematch whenever you like.')
    for(const id of b.used)learn(c,pet(f,id),1)
    return
  }
  for(const a of b.sides[0])learn(c,pet(f,a.id),2)
  c.xp('guile',2)
  if(b.paid>=4)c.mark('weave','Wove four paid combinations in one fixture')
  award(c,fixture,b)
}
const percentage=(b,j)=>b.sides[j].reduce((sum,a)=>sum+a.hp/a.max,0)/b.sides[j].length
function turn(c,fixture,id,award) {
  const b=c.f.ring,a=front(b,0),e=front(b,1)
  if(!b.used.includes(a.id))b.used.push(a.id)
  const first=quicker(b,id)?0:1
  const acts=[()=>perform(c,b,0,id,a),()=>perform(c,b,1,b.intent,e)]
  acts[first]();acts[1-first]()
  for(const j of [0,1]){
    const actor=j?e:a
    if(b.rule==='relay'&&b.last[j]===b.sides[j].indexOf(actor))hurt(actor,5)
    b.last[j]=b.sides[j].indexOf(actor)
    if(b.rule==='storm')hurt(actor,3)
    if(actor.venom){hurt(actor,actor.venom);actor.venom--}
    for(const p of b.sides[j]){
      if(p.pin)p.pin--
      if(p!==actor&&p.hp&&b.rule!=='cold')nerve(p,1)
    }
  }
  if(!standing(b,0).length||!standing(b,1).length){
    finish(c,b,standing(b,0).length?0:1,fixture,award);return
  }
  if(b.turn>=b.limit){
    c.log('The bell rings. The judges compare the fraction of life left on each team.')
    finish(c,b,percentage(b,0)>percentage(b,1)?0:1,fixture,award);return
  }
  for(const j of [0,1])if(!front(b,j).hp){
    c.log(front(b,j).name+' falls asleep.')
    if(b.rule==='banquet')for(const side of b.sides)for(const p of side)if(p!==front(b,0)&&p!==front(b,1))mend(p,4)
    enter(c,b,j,b.sides[j].findIndex(p=>p.hp))
  }
  if(b.rule==='mill')b.notes=b.notes.map(n=>(n+1)%6)
  b.turn++;b.switched=false
  for(const j of [0,1])if(b.brace?.[j]>=b.turn)for(const p of b.sides[j])p.daze=0
  const enemy=front(b,1)
  if(!enemy.pin&&b.last[1]===b.active[1]&&(b.rule==='relay'||enemy.daze||enemy.fp===0||enemy.venom>=3)){
    const order=b.sides[1].filter(p=>p.hp&&p!==enemy).sort((x,y)=>y.fp-x.fp||y.hp-x.hp)
    if(order.length)enter(c,b,1,b.sides[1].indexOf(order[0]))
  }
  choose(b)
}
// A single intervention from outside the dream. No replenishment between heats.
function coach(c,add,b,a){
  if(b.coached)return
  const use=(key,title,hint,fn,disabled='')=>add(key,title,{group:'Once per fixture',hours:0,hint,disabled},()=>{
    b.coached=true;fn()
  })
  if(a.daze||a.pin||a.venom)
    use('rub','Rub down '+a.name,'Remove daze, pin and venom instead of using a trade cue.',()=>{
      a.daze=a.venom=a.pin=0;c.log('A firm stroke the length of the back. You feel the muscles under your thumbs go soft, then draw up ready.')
    })
  const append=n=>{b.notes.push(n);if(b.notes.length>3)b.notes.shift()}
  const id=c.past
  if(id==='siege')use('shields','Close shields','Spend the oldest note for 7 ward.',()=>{
    b.notes.shift();a.ward=Math.min(12,a.ward+7);c.log('The knock on the frame is the one you used when the stones came over. '+a.name+' gets down behind the rail.')
  },b.rule==='paper'?'No ward this heat':!b.notes.length?'Need a note':'')
  if(id==='field')use('glean','Pick up the tailings','Remove all shared notes. Recover 2 life per note.',()=>{
    mend(a,b.notes.length*2);b.notes=[];c.log('Every child who went out after the reapers knew this much. Watch the places where the sheaves changed hands.')
  },!b.notes.length?'Need a note':'')
  if(id==='court')use('echo','Sing the answer','Add the note that pays for '+moves[a.book[2]].name+'.',()=>{
    append(moves[a.book[2]].eat);c.log('You sing the part once given to the bride’s friends. A few people in the front row pick up the tune.')
  })
  if(id==='cell'){
    const n=moves[b.intent].eat
    use('erase','Cross out '+hearts[n],'Erase all '+hearts[n]+' to deny the rival’s bonus. Gain 1 focus.',()=>{
      b.notes=b.notes.filter(i=>i!==n);nerve(a,1);c.log('An eye goes to the foot of the column first. By then your hand is out of sight.')
    },!b.notes.includes(n)?'No matching notes':'')
  }
  if(id==='mill')use('reverse','Reverse the drive','Turn every note back one step. Sun follows Night.',()=>{
    b.notes=b.notes.map(n=>(n+5)%6);c.log('The little wheel runs in reverse as neatly as it ever went forward. A trade worth keeping.')
  },!b.notes.length?'Need a note':'')
  if(id==='chart')use('measure','Measure the arc','Set the current runner’s speed equal to the intended rival move until the end of the heat.',()=>{
    a.speed=countSpeed(front(b,1),b.intent);c.log('You mark two points on the white sheet. The interval between them is all the time there is.')
  })
}
export function bout(c,add,fixture,award) {
  const b=c.f.ring,a=front(b,0)
  for(const id of a.book){
    const m=moves[id],first=quicker(b,id)
    // With a slower move, an opponent may spend the very note you wanted.
    const pool=b.notes.slice(),intent=moves[b.intent]
    if(!first&&!front(b,1).daze){
      const match=pool.indexOf(intent.eat)
      if(match>=0)pool.splice(match,1)
      if(match<0||b.rule!=='hush'){pool.push(intent.emit);if(pool.length>3)pool.shift()}
    }
    const paid=pool.includes(m.eat)
    add('play'+id,m.name+' · '+(first?'first':'second')+(paid?' · combo':''),{group:a.name,hours:0,
      hint:describeMove(id)+' Speed '+countSpeed(a,id)+'.'+(b.brace?.[1]>=b.turn&&/[zfd]/.test(m.base+m.bonus)?' Daze, drain and force swap blocked.':''),
      disabled:m.cost>a.fp?'Need '+m.cost+' focus':''},()=>{
      turn(c,fixture,id,award)
    })
  }
  if(!b.switched)b.sides[0].forEach((p,i)=>{
    if(!p.hp||p===a)return
    add('swap'+i,'Send '+p.name,{group:'Before acting',hours:0,hint:info(p)+' · '+p.book.map(m=>moves[m].name).join(', '),disabled:a.pin?'Pinned':''},()=>{
      enter(c,b,0,i);b.switched=true
    })
  })
  coach(c,add,b,a)
  add('judge','Ask the referee',{hours:0,group:'Ring'},()=>c.log(
    'Greater speed goes first except in slow heats. If daze, forced swap or drain cancels a move, that whole team braces against all three effects next turn. The bench usually regains 1 focus each turn.\n\nWard absorbs hits and sweeps. Pierce ignores ward. A direct wound sets off all thorns. Venom hurts the acting runner each turn and fades by one. Pin prevents switching. At time, higher average fraction of life wins. Draws go to your opponent.'))
  add('yield','Concede the fixture',{hours:0,group:'Ring'},()=>{
    c.f.ring=null;show(c.f,fixture.back||'fixtures')
    c.log('You throw your towel over the rail. The stewards hand it back freshly laundered.')
  })
}

