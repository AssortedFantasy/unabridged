// The two leading attacks form the public scouting report. Resolve the
// committed plan only after choosing a guard. Neither side gets rerolls.
import {turnNoise} from './pit.mjs'
import {attacks,guards,odds,carrier,dist,own,skill,goalValue,endPos,nextPost,
  total,remaining,left,resolve,clamp,heatAfter,swap,kick,shotChance,runners,has} from './field.mjs'

function utility(g,m,d,style){
  const {p,foul}=odds(g,m,d)
  const shot=m.kind==='goal',pass=m.kind==='pass',time=Math.min(remaining(g),left(g))
  const urgent=g.score[g.side]<g.score[1-g.side]&&total(g)-g.n<=3
  const shooting=p/100*goalValue(g)
  if(shot)return shooting+(style==='hunt'?.48:0)+(style==='read'&&dist(carrier(g).pos,g.ring)>=3?.43:0)+(urgent?.12:0)
  if(time===1&&(!pass||!has(own(g)[m.i],'air')||g.extra||remaining(g)===1))return -4
  const r=pass?own(g)[m.i]:carrier(g)
  const distance=dist(endPos(g,m),nextPost(g))
  const heat=pass?heatAfter(g,m):g.heat
  const value=2+heat+(distance>=3?(g.law==='long'?3:1):0)
  const aim=clamp(.78+(skill(r,2)-3)*.06-distance*.125+(distance>=3&&has(r,'high')?.15:0),.08,.91)
  let bias=0
  if(pass)bias=(style==='weave'?.32:0)+(has(r,'air')&&!g.extra?.12:0)
  else bias=style==='run'?.32:style==='storm'?.16:0
  if(style==='grind'&&g.score[g.side]>=g.score[1-g.side])bias+=.33
  return (1-foul/100)*(p/100*(value*aim+(time>2?.24:0))-.12)+foul/100+bias
}
// Watch voluntary plays only. A shot taken because time ran out tells
// us nothing about whether the next possession will start with a shot.
export function readPattern(g){
  const tape=g.chart.filter(x=>x.s===g.side&&!x.forced).slice(-3)
  if(tape.length<2||Math.min(remaining(g),left(g))<=1)return {}
  if(tape.slice(-2).every(x=>x.m==='goal')&&(tape.length<3||tape[0].m!=='goal'))return {cover:{kind:'block'},warning:true}
  if(tape.length<3)return {}
  const a=tape[0].m,d=tape[0].d
  const result={}
  if(tape.every(x=>x.m===a)){
    if(a==='pass'){
      // Repeated give-and-go. Mark the most frequent available target.
      const count=id=>tape.filter(x=>x.target===id).length
      const i=[0,1,2,3].filter(i=>i!==g.ball).sort((i,j)=>count(own(g)[j].id)-count(own(g)[i].id))[0]
      if(count(own(g)[i].id)>=2)result.cover={kind:'mark',i}
    }else result.cover={kind:a==='goal'?'block':'check'}
  }
  if(d!=='mark'&&tape.every(x=>x.d===d))result.guess={kind:d}
  return result
}
export function attacking(g){
  const style=g.style[g.side],ds=guards(g)
  const {guess}=readPattern(g)
  return attacks(g).map(m=>{
    // Price a general check and the danger of a good read.
    const check=utility(g,m,ds[0],style)
    const focus=m.kind==='goal'?ds[1]:m.kind==='run'?ds[2]:ds.find(d=>d.kind==='mark'&&d.i===m.i)
    const typical=.63*check+.37*utility(g,m,focus,style)
    const v=guess?typical*.18+.82*utility(g,m,guess,style):typical
    return {m,v}
  }).sort((a,b)=>b.v-a.v)
}
function defending(g,plans){
  const style=g.style[1-g.side]
  const {cover,warning}=readPattern(g)
  return guards(g).map(d=>{
    let v=0
    for(const [i,{m}] of plans.slice(0,3).entries()){
      const {cut,foul,y}=odds(g,m,d)
      v+=([.58,.29,.13][i])*(cut-(foul*(g.score[1-g.side]>g.score[g.side]?1.2:.88))-(y.breath<=1?4:0))
    }
    if(style==='grind'&&d.kind==='wrap')v+=13
    if(style==='guard'&&d.kind==='block')v+=12
    if(style==='read'&&d.kind==='mark')v+=10
    if(style==='storm'&&d.kind==='check')v+=8
    if(cover&&d.kind===cover.kind&&d.i===cover.i)v+=warning?18:45
    return {d,v}
  }).sort((a,b)=>b.v-a.v)
}
export function prepare(c,g){
  if(g.plan)return
  const a=attacking(g),ds=defending(g,a)
  const two=a.filter(x=>x.v>-2).slice(0,2)
  // Do not disclose the ranking of the two moves in the public pair.
  const choice=two.length>1&&c.rand(100)<clamp(44-40*(two[0].v-two[1].v),5,44)?1:0
  const published=two.map(x=>x.m)
  if(c.rand(2))published.reverse()
  const alt=c.rand(100)<clamp(35-(ds[0].v-ds[1].v)*2,5,35)
  g.plan={move:two[choice].m,cover:ds[Number(alt)].d,pair:published}
}
export function bestAttack(g,d){
  const style=g.style[g.side]
  return attacks(g).map(m=>({m,v:utility(g,m,d,style)})).sort((a,b)=>b.v-a.v)[0].m
}
export function sees(g){
  return !!(g.focus||g.plan.pair.length===1||runners(g.teams[0]).some(x=>has(x,'scout'))||
    (g.pit?.job==='glass'&&g.pit.noise>0))
}
export function bestGuard(g){
  const plans=(sees(g)?[g.plan.move]:g.plan.pair).map(m=>({m}))
  return defending(g,plans)[0].d
}
export function refresh(g,s){
  if(!g.subs[s])return
  const t=g.teams[s],weight=x=>x.breath*5+Math.max(...x.stats)
  const poor=runners(t).sort((a,b)=>weight(a)-weight(b)).find(x=>x.id!=='me'&&x!==carrier(g))
  const rich=t.slice(4).sort((a,b)=>weight(b)-weight(a))[0]
  if(poor&&rich&&poor.breath<=1&&rich.breath>=4)swap(g,s,t.indexOf(poor),t.indexOf(rich))
}
export function simBeat(c,g){
  prepare(c,g)
  const {move,cover}=g.plan
  const text=resolve(c,g,move,cover)
  turnNoise(g)
  refresh(g,0);refresh(g,1)
  return text
}
// All table fixtures, including remote ones, use exactly the same pitch.
export function fixture(c,f,ids,options={}){
  const g=kick(c,f,ids,options)
  while(g.n<total(g))simBeat(c,g)
  return g
}
export function keeper(team){
  return runners(team).sort((a,b)=>skill(b,3)-skill(a,3))[0]
}
export function taker(g,side){
  const goal=keeper(g.teams[1-side]),used=g.pens.used[side]
  return runners(g.teams[side]).filter(x=>!used.includes(x.id)).sort((a,b)=>shotChance(b,goal)-shotChance(a,goal))[0]
}
export function shots(c,g,us){
  const p=g.pens
  const other=taker(g,1)
  const results=[]
  for(const [s,x] of [us,other].entries()){
    const chance=shotChance(x,keeper(g.teams[1-s]))
    if(c.rand(100)<chance){p.score[s]++;results.push(true)}
    else results.push(false)
    p.used[s].push(x.id)
  }
  p.n++
  if(p.n%4===0)p.used=[[],[]]
  // If a long shootout remains level, the cleanest play takes the cup.
  if(p.n===8&&p.score[0]===p.score[1]){
    const count=g.teams.map(t=>t.reduce((v,x)=>v+x.box.fouls+x.box.lost,0))
    p.fair=count[0]===count[1]?g.first===0?1:0:count[0]<count[1]?0:1
  }
  p.over=p.n>=3&&(p.score[0]!==p.score[1]||p.n===8)
  return {other,results}
}
export function startShots(g){
  g.pens={n:0,score:[0,0],used:[[],[]],over:false,fair:null}
}
export function winner(g){
  if(g.pens?.fair!=null)return g.pens.fair
  const s=g.pens?.score||g.score
  return s[0]===s[1]?-1:s[0]>s[1]?0:1
}
export function autoShots(c,g){
  if(!g.pens)startShots(g)
  while(!g.pens.over)shots(c,g,taker(g,0))
}
