import {athletes,build,clubs,full,nick,clubRoster} from './people.mjs'
export const skies={
  clear:['Fair','No wind.'],
  rain:['Sleet','Pass −9%, drive −5%.'],
  high:['Crosswind','Long shot −13%. Long pass −8%.'],
  dust:['Dust','Shot −6%. The chimney reverses direction every fourth beat.'],
  hail:['Hail','Drive −12%.'],
  sun:['Heat','Effort costs an extra breath.']
}
export const laws={
  drum:['Pattern drum','The chimney follows the recorded route. Stops and skips repeat when the drum turns over.'],
  plain:['League','Two points a goal. Up to two more for new receivers and one for distance 3+.'],
  sparks:['Kindling','Each new receiver lights two heat. Lose the ball and your rival inherits the heat.'],
  long:['High Wire','Long shots are worth three extra instead of one.'],
  gale:['Weathercock','The chimney jumps two posts a beat and reverses every third beat.'],
  scrub:['Yard match','Eight beats. No crowd pressure.']
}
export const wrap=n=>(n+80)%8
export const post=n=>wrap(n)+1
export const delta=(a,b)=>wrap(b-a+3)-3
export const dist=(a,b)=>Math.abs(delta(a,b))
export const approach=(a,b,k=1)=>wrap(a+Math.sign(delta(a,b))*Math.min(k,dist(a,b)))
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export const own=g=>g.teams[g.side]
export const defence=g=>g.teams[1-g.side]
export const carrier=g=>own(g)[g.ball]
export const runners=team=>team.slice(0,4)
export const has=(x,trait)=>x.trait===trait
export const nextPost=g=>wrap(g.ring+(g.drum?g.drum[g.n%g.drum.length]:g.speed))
export const left=g=>4+g.extra-g.age
export const total=g=>g.half*2
export const remaining=g=>(g.n<g.half?g.half:total(g))-g.n
export const boost=(x,n)=>{x.breath=clamp(x.breath+n,0,x.max||6)}
export const skill=(x,i)=>x.stats[i]-(x.breath<=1&&!(has(x,'iron')&&(i===0||i===3))?2:0)
export const attackStat=m=>m.kind==='goal'?2:m.kind==='pass'?1:0
export const box=()=>({games:0,points:0,goals:0,shots:0,long:0,passes:0,tries:0,catches:0,
  runs:0,assists:0,boards:0,stops:0,fouls:0,lost:0,plays:0})
export const worth=b=>b.points+2*b.stops+2*b.assists+b.boards+b.runs+b.passes-b.fouls-b.lost
export const stars=team=>team.filter(x=>x.box.games).sort((a,b)=>worth(b.box)-worth(a.box))
export function merge(dest,b){
  for(const k of Object.keys(box()))dest[k]=(dest[k]||0)+b[k]
  return dest
}
export function athlete(f,id,human){
  const x=human?build(f,id):{id,stats:athletes[id].base.slice(),trait:athletes[id].trait}
  return {...x,box:box(),pos:0,breath:6,wear:0}
}
function setFormation(g,side){
  g.side=side;g.ball=0;g.age=0;g.heat=0;g.extra=0;g.assist='';g.visited=[carrier(g).id]
  for(const [s,t] of g.teams.entries())runners(t).forEach((x,i)=>{
    x.pos=wrap(g.ring+g.speed*(s===side?[-3,-1,1,3]:[-2,0,2,4])[i])
    x.box.games=1
  })
}
export function kick(c,f,ids,options={}){
  const {law='plain',sky='clear',away=false,playoff=false}=options
  const teams=ids.map(id=>id==='us'?[...f.line,...f.bench].map(k=>athlete(f,k,true)):clubRoster(f,id).map(k=>athlete(f,k,false)))
  const g={ids,law,sky,away,playoff,teams,n:0,half:law==='scrub'?4:8,score:[0,0],speed:law==='gale'?2:1,ring:c.rand(8),
    subs:[3,3],support:false,screen:0,style:ids.map(id=>id==='us'?f.style:clubs[id].style),
    captain:ids.includes('us')&&f.role==='player',first:c.rand(2),read:0,chart:[],turns:[0,0],chances:[0,0],
    surge:[0,0],crowd:[0,0],plan:null,menu:'',selected:-1,focus:false,log:[],period:false}
  const friendly=law==='scrub'
  if(options.drum){g.drum=options.drum.slice();g.speed=Math.sign(g.drum[0])||1}
  if(!friendly)g.crowd[away?1:0]=4
  if(ids[0]==='us'){
    g.surge[0]=1+Number(!!f.band)+Number(f.streak>1)
    g.read=1+Number(!!f.board)
    const r=f.rivals[ids[1]]
    if(away&&!friendly&&r?.feud>=3)g.crowd[1]+=4
    if(r?.bond)g.crowd[1]=0
    if(f.seats&&!away&&!friendly)g.crowd[0]+=3
    if(f.food){for(const x of teams[0])x.fed=true}
    for(const x of teams[0])if(f.sore[x.id]>0)x.breath=3
  }
  setFormation(g,g.first)
  return g
}
export function swap(g,s,i,j){
  const t=g.teams[s],x=t[i],y=t[j]
  y.pos=x.pos;y.box.games=1
  t[i]=y;t[j]=x;g.subs[s]--
  if(s===g.side&&g.ball===i)g.visited.push(y.id)
}
export const goalValue=g=>2+g.heat+(dist(carrier(g).pos,g.ring)>=3?(g.law==='long'?3:1):0)
export function attacks(g){
  const x=carrier(g),result=[{kind:'goal'}]
  for(const [i] of runners(own(g)).entries())if(i!==g.ball)result.push({kind:'pass',i})
  for(const step of [1,-1,2,-2,...(has(x,'quick')||x.stride>=2?[3,-3]:[])])result.push({kind:'run',step})
  return result
}
export function guards(g){
  return [{kind:'check'},{kind:'block'},{kind:'wrap'},...runners(own(g)).flatMap((x,i)=>i===g.ball?[]:[{kind:'mark',i}])]
}
export function endPos(g,m){
  const x=carrier(g)
  if(m.kind==='goal'||m.kind==='block')return g.ring
  if(m.kind==='mark'||m.kind==='pass')return own(g)[m.i].pos
  if(m.kind==='run'){
    const p=wrap(x.pos+m.step)
    return has(x,'rope')?approach(p,nextPost(g)):p
  }
  return x.pos
}
export function label(g,m){
  switch(m.kind){
    case 'goal':return 'Shoot for '+goalValue(g)
    case 'run':return 'Run '+(m.step>0?'+':'')+m.step+' → '+post(endPos(g,m))
    case 'pass':return 'Pass to '+nick(own(g)[m.i].id)+' at '+post(endPos(g,m))
    case 'check':return 'Check '+nick(carrier(g).id)
    case 'block':return 'Block the chimney'
    case 'wrap':return 'Wrap '+nick(carrier(g).id)
    case 'mark':return 'Mark '+nick(own(g)[m.i].id)
  }
}
export function chooseGuard(g,m){
  const side=1-g.side,target=endPos(g,m),pool=runners(defence(g))
  // Both sides sign the same restriction. A substitution suspends the tie.
  const tie=g.pit
  if(tie?.ribbons&&!tie.broken&&carrier(g).id===(g.side?tie.rival:tie.ours)){
    const marker=pool.find(x=>x.id===(side?tie.rival:tie.ours))
    if(marker)return marker
  }
  const hero=g.captain&&side===0
  const score=x=>skill(x,3)*4+Math.min(6,x.breath)-dist(x.pos,target)*5+
    (has(x,'rooted')&&target===x.pos?10:0)+(has(x,'teeth')&&m.kind==='wrap'?8:0)
  const actor=hero?pool.find(x=>x.id==='me'):pool.reduce((x,y)=>score(x)>=score(y)?x:y)
  return actor
}
export function guardMove(g,m){
  const y=chooseGuard(g,m),target=endPos(g,m)
  const reach=1+Number(skill(y,0)>=4)+Number(has(y,'fence')&&m.kind==='block')+Number(y.stride>=2)
  const spot=approach(y.pos,target,reach)
  const gap=dist(target,spot)
  return {y,target,spot,gap}
}
function unopposed(g,m){
  const x=carrier(g),range=dist(x.pos,g.ring),sky=has(x,'wool')||x.protected?'clear':g.sky
  const a=skill(x,attackStat(m)),leading=g.score[g.side]-g.score[1-g.side]
  const bonus=g.screen+(has(x,'quiet')?(!g.away&&g.side===0?5:0):-g.crowd[1-g.side])+
    (has(x,'eager')&&leading<0&&m.kind!=='pass'?8:0)
  if(m.kind==='goal'){
    return 92+(a-3)*6-range*14+bonus+(g.aiming?12:0)+(range>=3?(x.aim||0)*3-(x.plan==='pairs'?10:0):0)+
      (has(x,'high')&&range>=3?15:0)+(has(x,'close')&&range<=1?12:0)+
      (has(x,'quickdraw')&&g.age===0?11:0)+(has(x,'ice')&&left(g)===1?8:0)-
      (sky==='high'&&range>=3?13:sky==='dust'?6:0)
  }
  if(m.kind==='pass'){
    const r=own(g)[m.i],d=dist(x.pos,r.pos)
    return 99+(a+skill(r,1)-6)*4-(has(x,'throw')?0:Math.max(0,d-1)*5)+bonus+(x.plan==='pairs'?7:0)+
      (has(x,'relay')?7:0)+(has(r,'relay')?7:0)+(has(x,'turn')&&r.pos===g.ring?12:0)-
      (sky==='rain'?9:sky==='high'&&d>=3?8:0)
  }
  return 96+(a-3)*5+bonus+(x.stride||0)*4+(x.plan==='run'?9:0)-(Math.abs(m.step)>1&&!has(x,'quick')?9:0)-
    (sky==='rain'?5:sky==='hail'?12:0)
}
export function odds(g,m,d){
  const {y,target,spot,gap}=guardMove(g,d)
  const hit=d.kind==='check'?16:d.kind==='wrap'?35:d.kind==='block'?
    (m.kind==='goal'?38:m.kind==='run'&&endPos(g,m)===g.ring?13:0):
    (m.kind==='pass'&&(d.i===m.i||(has(y,'twin')&&dist(target,endPos(g,m))<=1))?45:
      m.kind==='run'&&target===endPos(g,m)?12:0)
  const local=(d.kind==='check'?(y.grip||0)*3+Number(y.staff==='bea')*5:0)+
    (y.plan==='high'&&['check','mark'].includes(d.kind)?7:0)+
    (d.kind==='block'?(y.plan==='run'?-7:y.plan==='park'?10:0):0)
  const cut=hit?Math.max(0,hit+(skill(y,3)-3)*4-gap*11+(has(y,'rooted')&&y.pos===target?10:0)+local):0
  const foul=d.kind==='wrap'?Math.max(6,Math.round((24+gap*4-(skill(y,3)-3)*2-(y.grip||0)*2)/(has(y,'teeth')?2:1))):0
  return {y,target,spot,gap,cut,foul,p:clamp(unopposed(g,m)-cut,5,98)}
}
export function heatAfter(g,m){
  const r=own(g)[m.i]
  return Math.min(2,g.heat+(g.visited.includes(r.id)?0:has(r,'coal')||g.law==='sparks'?2:1))
}
export const shotChance=(x,keeper)=>clamp(67+(skill(x,2)-skill(keeper,3))*6+(has(x,'ice')?15:0)+(x.staff==='wood'?10:0),20,95)
export function effort(g,x,tax=0){
  const price=1+tax+Number(g.sky==='sun'&&!x.fed&&!x.protected)
  if(x.breath<price)x.wear++
  boost(x,-price)
}
export function reposition(g,x,y,receiver,marker){
  for(const [s,t] of g.teams.entries())for(const [i,v] of t.entries()){
    if(v===x||v===y||v===receiver||v===marker||v===carrier(g))continue
    boost(v,has(v,'nurse')?2:1)
    if(i<4)v.pos=approach(v.pos,wrap(nextPost(g)+[0,-1,1,2][i]*g.speed))
  }
}
function nearest(g,s,pos){
  const weight=x=>dist(x.pos,pos)-Number(has(x,'spark'))*1.1-skill(x,1)*.045
  const t=runners(g.teams[s])
  return t.indexOf(t.reduce((x,y)=>weight(x)<=weight(y)?x:y))
}
function change(g,i,inherit=true){
  g.side=1-g.side;g.ball=i;g.age=0;g.extra=0;g.assist=''
  g.heat=inherit&&g.law==='sparks'?g.heat:0
  g.visited=[carrier(g).id]
}
function tally(g,n){
  g.score[g.side]+=n
  carrier(g).box.points+=n
}
// Resolve the committed pair. Every failed play changes possession. Only
// a shot can score at the final beat, except a foul on any attempted play.
export function resolve(c,g,m,d){
  const s=g.side,x=carrier(g),y0=guardMove(g,d),{y,spot,foul,p}=odds(g,m,d)
  const stops=y.box.stops
  const forced=Math.min(remaining(g),left(g))===1
  const marker=g.support?runners(g.teams[0]).find(z=>z.id===g.support):null
  const pos=endPos(g,m),from=x.pos,points=goalValue(g),shot=m.kind==='goal'
  const text=[nick(x.id)+' · '+label(g,m)+'. '+nick(y.id)+' · '+label(g,d)+'.']
  const penalty=foul>0&&c.rand(100)<foul
  const success=!penalty&&c.rand(100)<p
  let receiver=null,reset=false,result
  g.turns[s]++
  x.box.plays++;y.box.plays++;y.pos=spot
  const dash=m.kind==='run'&&Math.abs(m.step)>1
  const saved=dash&&x.staff==='otto'&&!x.fresh
  if(saved)x.fresh=true
  effort(g,x,Number(dash&&!saved)+Number(success&&m.kind==='run'&&x.plan==='park'))
  effort(g,y,Number(d.kind==='wrap')+Number(y.plan==='high'&&['check','mark'].includes(d.kind)))
  if(penalty){
    tally(g,1);y.box.fouls++
    g.age=0
    text.push('Late wrap. One point and a fresh count for '+nick(x.id)+'.')
    result='foul'
  }else{
    if(shot){x.box.shots++;g.chances[s]+=p}
    if(m.kind==='pass')x.box.tries++
    if(success){
      if(has(x,'bluff')&&d.kind==='check')boost(x,2)
      if(shot){
        tally(g,points)
        x.box.goals++
        if(dist(from,g.ring)>=3)x.box.long++
        const helper=g.assist&&own(g).find(v=>v.id===g.assist)
        if(helper)helper.box.assists++
        text.push((points>=4?'Flame over the rim! ':'Through the iron! ')+points+' points'+(helper?' off '+nick(helper.id)+'’s pass':'')+'.')
        reset=true;result='goal'
      }else if(m.kind==='pass'){
        receiver=own(g)[m.i]
        g.heat=heatAfter(g,m)
        x.box.passes++;receiver.box.catches++
        g.assist=x.id
        if(has(receiver,'air'))g.extra=1
        g.ball=m.i;g.visited.push(receiver.id);g.age++
        text.push(nick(receiver.id)+' catches. Heat '+g.heat+'.')
        result='pass'
      }else{
        x.box.runs++;x.pos=pos;g.age++
        text.push('Safe at '+post(x.pos)+'.')
        result='run'
      }
      if(!shot&&left(g)<=0){
        text.push('Time. '+nick(y.id)+' takes over.')
        x.box.lost++;result='clock'
        change(g,defence(g).indexOf(y))
      }
    }else{
      const di=defence(g).indexOf(y)
      if(shot){
        if(d.kind==='block'&&!y0.gap){y.box.stops++;text.push('Batted off the iron.')}
        else text.push('Wide.')
        const i=nearest(g,1-s,g.ring)
        change(g,i)
        receiver=carrier(g)
        receiver.pos=g.ring;receiver.box.boards++
        if(receiver.staff==='tolly')boost(receiver,2)
        text.push(nick(receiver.id)+' gathers the rebound.')
        result='miss'
      }else{
        x.box.lost++;y.box.stops++;change(g,di)
        text.push(nick(y.id)+(m.kind==='run'?' strips the ball.':' steps into the pass.'))
        result='steal'
      }
    }
  }
  const tie=g.pit
  if(tie?.ribbons&&!tie.broken&&y.box.stops>stops&&
      x.id===(s?tie.rival:tie.ours)&&y.id===(s?tie.ours:tie.rival)){
    tie.ribbons[1-s]++
    text.push(nick(y.id)+' tugs the ribbon. Stops '+tie.ribbons.join('–')+'.')
  }
  if(!reset)reposition(g,x,y,receiver,marker)
  g.chart.push({s,id:x.id,from,ring:g.ring,p,m:m.kind,d:d.kind,r:result,
    forced,
    target:m.kind==='pass'?g.teams[s][m.i].id:'',pts:penalty?1:result==='goal'?points:0})
  g.ring=nextPost(g);g.n++
  if(g.drum)g.speed=Math.sign(g.drum[g.n%g.drum.length])||g.speed
  if((g.sky==='dust'&&g.n%4===0)||(g.law==='gale'&&g.n%3===0))g.speed*=-1
  if(g.n===g.half){
    g.period=true
    for(const t of g.teams)for(const z of t)boost(z,z.staff==='tin'?12:3+Math.max(0,(z.max||6)-6))
    setFormation(g,1-g.first)
    text.push('Half-time. Both sides recover 3 breath and change the opening throw.')
  }else if(reset&&g.n<total(g))setFormation(g,1-s)
  g.screen=0;g.support=false;g.focus=false;g.sung=false;g.aiming=false;g.selected=-1;g.menu='';g.plan=null
  const report=text.join(' ')
  g.log.push(report)
  return report
}
