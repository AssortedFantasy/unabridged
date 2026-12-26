import {standard,stats,ship,choices,resolve,situation,controls,brief,terrain,state,moves,parts,report} from './drive.mjs'
import {drivers,courses,cups,trials,ships} from './courses.mjs'
import {outfit,trackKit} from './relief.mjs'

const points=[9,6,4,2,1]
const rivalBuild=k=>{
  const [hull,rig,shoes,tool,trim]=drivers[k].build
  return {hull,rig,shoes,tool,trim}
}
const pilot=(f,k)=>k==='you'?ships[f.boat]:drivers[k].name
const sort=(f,obj)=>Object.keys(obj).sort((a,b)=>obj[b]-obj[a]||Number(b==='you')-Number(a==='you'))
export const standings=(f,obj)=>sort(f,obj).map(k=>pilot(f,k)+' '+obj[k]).join(' · ')
const reversed=legs=>[...legs].reverse().map(x=>x.replace(/[+-]/,v=>v==='-'?'+':'-'))
const seat=(c,track)=>track==='mule'?stats(standard()):outfit(c,track==='irons'?2:0)
const row=(f,r)=>Object.fromEntries(Object.entries(r.bodies).map(([k,b])=>[k,b.x]))
// A personal best runs on the other side of the rail. Keep its old splits
// fixed, but let the live driver catch its wake or fly a kite out in front.
const shadow=r=>r.i?r.target[r.i-1]:0
const split=r=>r.target?[{x:shadow(r)}]:Object.values(r.bodies).filter(b=>b!==r.bodies.you)
const plan=r=>situation(r.bodies.you,r.t,r.legs[r.i],split(r))
const margin=n=>n===0?'level with shadow':Math.abs(n)+(n>0?' ahead of shadow':' behind shadow')
function plate(s){
  const loss=Math.min(2,s.gain)
  return {...s,gain:s.gain-loss,x:s.x-loss,loss}
}

export function line(c,key,mode,roster=[]){
  const f=c.f,course=courses[key],t=seat(c,key)
  const legs=mode==='back'?reversed(course.legs):[...course.legs]
  const r=f.race={key,mode,legs,i:0,t,bodies:{you:ship(t)},calls:[],wrecks:0,ghost:[],spite:'',proof:false}
  for(const k of roster) r.bodies[k]=ship(stats(key==='mule'?standard():rivalBuild(k)))
  if(mode==='echo')r.target=f.records[key].ghost
  c.move('wheelLine')
  c.log(course.desc)
  if(mode==='echo')c.log('A second pair of ruts opens up in the ground. The dust comes back at you. Even your shadow leaves a wake.')
  if(roster.length){
    const d=drivers[c.pick(roster)]
    c.log(d.boat+' pulls alongside. '+d.name+' of '+d.yard+' leans across. '+d.voice)
  }
  if(mode==='cup'&&f.meet.id!=='reed'&&!f.justice&&!f.arrangement)
    c.log('Judge Pike puts out a yellow flag before you have even moved. Expect a 5-length penalty. You can gather evidence on a turn.')
}
function rival(r,k){
  const t=stats(r.key==='mule'?standard():rivalBuild(k)),s=r.bodies[k]
  const b=situation(s,t,r.legs[r.i],Object.values(r.bodies).filter(x=>x!==s))
  if(r.spite===k)return resolve(b,'brake')
  const future=r.legs[r.i+1],risk=drivers[k].risk
  let best=-Infinity,choice
  for(const m of choices(b)){
    const o=resolve(b,m)
    let value=o.gain
    if(future){
      const next=situation(o,t,future)
      const second=Math.max(...choices(next).map(a=>resolve(next,a).gain))
      value+=second*(k==='blue'?0.9:0.55)+o.spring*0.15-risk*(o.wear*0.75+o.heat*0.12)
    }
    if(value>best){best=value;choice=o}
  }
  return choice
}
function prize(c,k){
  if(c.f.owned.includes(k))return
  c.f.owned.push(k)
  const label=Object.values(parts).find(x=>x[k])[k][0]
  c.log('A crate arrives marked '+label+'. Fit the part in the drawing shed.')
}
function meeting(c){
  const f=c.f,m=f.meet,id=m.id,cup=cups[id]
  const champion=sort(f,m.table)[0]
  c.log('Final table. '+standings(f,m.table)+'.')
  if(champion==='you'){
    if(!f.cups.includes(id))f.cups.push(id)
    c.give('coin',cup.prize)
    c.mark(id,'Won '+cup.name)
    c.xp('guile',2)
    c.log({
      reed:'The trophy is woven from the same bed of reeds as the chairs on the quay. They set it on your head, where it fits surprisingly well.',
      kiln:'The chain has a link made by every shop that ever built a ship here. One of the founders brings a stool so she can put it properly round your shoulders.',
      queen:'The Crown is a child’s wheelbarrow wheel with a ridiculous number of jewels on it. You go round once at a walk. The boats behind you sound their horns in order, from the oldest to the youngest.'
    }[id]+' Prize '+cup.prize+' coin.')
    prize(c,cup.part)
    if(id==='queen'&&!f.crown){
      f.crown=true
      c.give('wheelCrown')
    }
  }else c.log(drivers[champion].name+' takes '+cup.name+'. The flags come down and the track boys go out to fill the ruts with broken shells.')
  f.seasons++
  f.meet=null
}
const challenges={
  low:r=>r.bodies.you.v<=5,
  irons:r=>!r.wrecks,
  cut:r=>r.bodies.you.v>=14,
  rings:r=>new Set(r.calls).size===6
}
function final(c){
  const f=c.f,r=f.race,k=r.key,course=courses[k],mode=r.mode
  const you=r.bodies.you,score=row(f,r)
  const open=['cup','pick','stock'].includes(mode)
  if(open){
    f.starts++
    if(mode==='cup'&&f.meet.id!=='reed'&&!f.justice&&!f.arrangement){
      score.you=Math.max(0,score.you-5)
      c.log('Yellow flag. Pike takes five lengths off the book. The official reason is “wrong colour of smoke”.')
    }
    if(f.arrangement&&mode==='cup'&&!f.justice){
      score.you+=5
      f.favours++
      c.log('Five extra lengths appear beside your name in Pike’s careful hand.')
    }
    if(r.proof&&!f.tape){
      f.tape=true
      c.log('A negative of the turn on a strip of gutta. The flag in the judge’s hand is already up. Show the strip in the crockery tent.')
    }
  }
  const order=sort(f,score),rank=order.indexOf('you')
  // Optional consumer wheelhouse reads the finish only when finishes rises.
  if(mode==='pick')f.lastHeat={name:course.name,v:you.v,gap:score.you-Math.max(...order.filter(k=>k!=='you').map(k=>score[k])),heat:you.heat,spring:you.spring,x:you.x,behind:!!r.trailed,crossed:r.crossed,calls:r.calls.slice()}
  if(mode!=='back'&&mode!=='stock'&&(!f.records[k]||f.records[k].x<you.x)){
    f.records[k]={x:you.x,ghost:r.ghost,build:{...f.build},calls:r.calls}
    c.log('Personal best for '+course.name+'. '+you.x+' lengths before any steward’s adjustment.')
  }
  if(mode==='echo'){
    const delta=you.x-r.target.at(-1)
    c.log(delta>0?'You cross '+delta+' lengths clear of your old shadow.':delta===0?'For one instant you and your shadow are one.':'Your shadow reaches the line '+(-delta)+' lengths ahead.')
    if(delta>0&&c.mark('echo','Outran a past self on wheels')){
      c.give('coin',6)
      c.xp('lore',2)
    }
  } else if(mode==='trial'){
    if(you.x>=course.goal&&(challenges[k]?.(r)??true)){
      c.log('Trial passed at '+you.x+' lengths. '+({
        low:'The butter is still yellow and solid. The cook divides the buns with the blade of her hand.',
        irons:'Hester climbs under the boat and kisses the pin at the heart of the axle.',
        cut:'“Fourteen at least.” Finn is out of breath. He has the figures written on the palm of his hand.',
        storm:'Velvet holds the flag to the light. There is a tiny spot of wet at one corner, and she folds it under.',
        rings:'The boy waves the whole ship through with the cleanest sweep of the flag you have ever seen.',
        bell:'The letter bags tumble onto the wharf. A moment later the train gives a very hurt little toot.'
      }[k]))
      if(!f.trials.includes(k)){
        f.trials.push(k)
        c.give('coin',8)
        c.xp('wild',2)
        if(k==='bell')prize(c,'church')
        if(f.trials.length===trials.length){
          c.mark('trials','Answered every challenge at Rimhaven')
          c.give('gem',2)
        }
      }
    }else c.log('Try again. '+you.x+' of '+course.goal+' lengths. '+(challenges[k]&&!challenges[k](r)?'The special condition was missed.':''))
  } else {
    const cash=[8,5,3,2,1][rank]
    c.give('coin',cash)
    c.log(standings(f,score)+'. You take '+cash+' coin for place '+(rank+1)+'.')
    if(rank===0){
      f.wins++
      c.xp('wild',2)
      if(!f.won.includes(k))f.won.push(k)
      if(mode==='stock'&&c.mark('common','Won the Common Race on a borrowed rig')){
        c.log('Don shakes your hand without letting go of the wheel. For once the man is quite speechless.')
        prize(c,'jack')
      }
    }
    if(mode==='back'&&rank===0&&!f.back.includes(k)){
      f.back.push(k)
      c.give('gem')
      c.log('A red stone for the reverse course.')
      if(f.back.length===9)c.mark('contrary','Won the nine roads backwards')
    }
    if(open&&mode!=='stock'&&f.maker){
      const job=jobs[f.maker]
      if(job.check(r)){
        c.give('coin',4)
        f.stamps[f.maker]++
        c.log(drivers[f.maker].yard+' stamps the docket and pays four coin. '+f.stamps[f.maker]+' stamps.')
        if(f.stamps[f.maker]===2)prize(c,job.part)
        if(Object.values(f.stamps).every(v=>v>=2)){
          if(c.mark('shops','Earned the respect of all three builders'))prize(c,'kite')
        }
      }else c.log('Factory stipulation missed. No test fee.')
    }
    if(mode==='cup'){
      const meet=f.meet
      order.forEach((key,i)=>{meet.table[key]+=points[i]})
      if(++meet.round===cups[meet.id].tracks.length) meeting(c)
      else c.log('Points so far. '+standings(f,meet.table)+'. You can refit before the next start.')
    }
  }
  if(mode!=='stock') for(const p of f.crew)f.turns[p]++
  if(r.wrecks)f.bent=true
  f.finishes++
  f.race=null
  c.move('wheelYard')
}
export const jobs={
  red:{label:'Cover 30 lengths without a breakdown.',check:r=>!r.wrecks&&r.bodies.you.x>=30,part:'cross'},
  mill:{label:'Wind and release the spring in one race.',check:r=>r.calls.includes('save')&&r.calls.includes('shoot'),part:'mill'},
  blue:{label:'Finish at speed ten or better.',check:r=>r.bodies.you.v>=10,part:'blue'}
}
export function raceScene(c){
  const f=c.f,r=f.race,course=courses[r.key],i=r.i
  const next=r.legs[i+1]
  let score=standings(f,row(f,r))
  if(r.target)score+=' · '+margin(r.bodies.you.x-shadow(r))+' · shadow next '+r.target[i]+' ('+moves[f.records[r.key].calls[i]]+')'
  if(r.mode==='trial')score+=' · target '+course.goal+(r.key==='rings'?' · orders '+r.calls.map(m=>moves[m]).join(', '):'')
  const back=r.mode==='back'
  const landmark=back?course.back?.[i]??course.landmarks.at(-1-i):course.landmarks[i]
  return [course.name+(back?' in reverse':'')+' '+(i+1)+'/'+r.legs.length+'. '+landmark,
    terrain(r.legs[i])+' · '+brief(plan(r))+(next?'. Next '+terrain(next)+'.':' · Finish.'),
    state(r.bodies.you,r.t)+'\n'+score+(r.mode==='trial'?'\n'+course.desc:'')].join('\n\n')
}
export function race(c,add){
  const f=c.f,r=f.race,b=plan(r)
  trackKit(c,add,r,r.bodies.you,r.t,r.mode!=='stock')
  controls(add,b,(m,result)=>{
    const rowBefore=sort(f,row(f,r))[0]
    const next={you:result}
    for(const k of Object.keys(r.bodies)) if(k!=='you') next[k]=rival(r,k)
    if(r.camera){
      r.camera=false
      r.proof=true
      c.log('You lose '+result.loss+' lengths leaning out to take the plate.')
    }
    r.bodies=next
    r.spite=''
    r.ghost.push(result.x)
    r.calls.push(m)
    const front=sort(f,row(f,r))[0]
    // A dead heat belongs to the home boat. Only a genuine deficit at
    // the end of a sector counts for the Loose Axle's comeback ticket.
    if(r.mode==='pick'){
      if(front!=='you')r.trailed=true
      r.crossed=rowBefore!=='you'&&front==='you'
    }
    if(result.wreck){
      r.wrecks++
      c.log('The boat squats down like a dog on a hot road. A blur of arms. Fast hands on the lifting bar. You are moving again.')
    }else c.log(moves[m]+'. '+report(result)+'.')
    if(rowBefore!==front)c.log(pilot(f,front)+' takes the lead.')
    if(++r.i===r.legs.length)final(c)
  },s=>r.camera?' · plate cost included':r.target?' · '+margin(s.x-r.target[r.i]):'',r.camera?plate:undefined)
  if(['cup','pick','back'].includes(r.mode)&&!r.feint){
    for(const [k,other] of Object.entries(r.bodies)){
      if(k==='you'||Math.abs(other.x-b.x)>3||!r.i)continue
      add('feint'+k,'Show a wheel to '+drivers[k].name,{group:'Close racing',hours:0,hint:'Once per race within 3 lengths. Forces them to brake next sector. Spend 1 timber.',disabled:b.wood<2?'Too little timber.':undefined},()=>{
        r.feint=true
        r.spite=k
        r.bodies.you.wood--
        c.log('You rattle the rim against the far rail. '+drivers[k].name+' reaches for the brake.')
      })
    }
  }
  if(r.mode==='cup'&&f.meet.id!=='reed'&&!f.justice&&!f.tape&&!r.camera&&!r.proof&&b.threshold<99)
    add('plate','Record the judge’s flag',{hours:0,hint:'Costs up to two lengths on this turn.'},()=>{
      r.camera=true
      c.log('A light-sensitive strip goes over the bow. Watch Pike’s hands.')
    })
  if(f.weather&&!r.gust&&['cup','pick','back'].includes(r.mode)&&b.wind!==3)
    add('gust','Call a tailwind',{hours:0,hint:'Once this race. The whole field gets a tailwind for the current sector.'},()=>{
      r.gust=true
      const old=r.legs[r.i]
      r.legs[r.i]=old[0]+'3'+old.slice(2)
      c.log('You signal with your shirt. The weather works answer with a steady wind behind the whole fleet.')
    })
  if(!r.quit)add('quit','Signal retirement',{hours:0,hint:'A second signal will end this run. In a cup, forfeit the whole meeting.'},()=>{
    r.quit=true
    c.log('The pit door swings out. You can still race on.')
  })
  else add('out','Retire to the yard',{},()=>{
    if(r.mode==='cup')f.meet=null
    f.race=null
    c.move('wheelYard')
    c.log('You pull up into the lee of the tents. Two little girls run out and catch your bow rope.')
  })
}
export function raceMenu(c,add){
  const f=c.f
  if(f.menu==='cup'){
    if(f.meet){
      const m=f.meet,cup=cups[m.id],key=cup.tracks[m.round]
      add('next','Start '+courses[key].name,{hint:'Points 9 / 6 / 4 / 2 / 1. Ties to the home boat.'},()=>line(c,key,'cup',cup.field))
      add('fold','Withdraw from '+cup.name,{hint:'Forfeit this table. Keep prizes from individual races.'},()=>{
        f.meet=null
        c.log('The numbers come off the board. Only a few backers stay to watch.')
      })
      return
    }
    for(const [key,cup] of Object.entries(cups)){
      const gate=key==='queen'?'kiln':key==='kiln'?'reed':''
      add('cup'+key,'Enter '+cup.name,{hint:cup.tracks.map(k=>courses[k].name).join(' · ')+'. Win '+cup.gift+' and '+cup.prize+' coin.',
        disabled:gate&&!f.cups.includes(gate)?'First win '+cups[gate].name:undefined},()=>{
        f.meet={id:key,round:0,table:Object.fromEntries(['you',...cup.field].map(d=>[d,0]))}
        c.log('Three rounds. You can change the boat between starts. First across a tie is the home boat by ancient custom.')
      })
    }
  }
  if(['pick','back','echo'].includes(f.menu)){
    for(const [id,cup] of Object.entries(cups))for(const key of cup.tracks){
      if(f.menu==='echo'&&!f.records[key]||f.menu==='back'&&!f.won.includes(key))continue
      const rec=f.records[key]
      const m=f.menu
      add(m+key,courses[key].name+(rec?' · best '+rec.x:''),{group:cup.name,hint:m==='echo'?'Beat your old run. '+rec.calls.map(x=>moves[x]).join(', '):m==='back'?'Reverse course. All four drivers.':courses[key].desc},
        ()=>line(c,key,m,m==='echo'?[]:m==='back'?Object.keys(drivers):cup.field))
    }
  }
  if(f.menu==='trial'){
    add('stock','The Common Race',{hint:courses.mule.desc},()=>line(c,'mule','stock',Object.keys(drivers)))
    for(const k of trials) add('trial'+k,courses[k].name+(f.trials.includes(k)?' ✓':''),{hint:courses[k].goal+' lengths. '+courses[k].desc},()=>line(c,k,'trial'))
  }
}

