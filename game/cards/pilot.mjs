// Open hands. The top draw is public. Search never goes beyond that draw.
// Higher levels evaluate every reply. A player going second also leads next
// bell, so plan the pair as one turn, keeping a beam of promising positions.
import {cards} from './stock.mjs'
import {copy,board,sail,moves,totals,compare,lanes,clamp} from './battle.mjs'

function evaluate(b,s){
  const r=1-s,lead=b.score[s]-b.score[r]
  if(b.t===9)return 500*Math.sign(lead)+lead
  let v=lead
  // A margin of 3 is much more valuable than another 3 on top of 10.
  for(const l of lanes){
    const at=b.route.indexOf(l,b.t)
    if(at<0)continue
    const delay=at-b.t
    const base=totals(b,l)
    for(const x of b.units)if(x.lane===l){
      base[x.side]+=clamp(x.p+delay*(x.rate-(b.mode==='fire'?2:0)))-x.p
    }
    const value=(Math.floor(at/3)+1+(delay===0?b.pot:0))*(delay===0?.78:.61)
    const relative=compare({...b,t:at},base)*(s===0?1:-1)
    v+=relative*value*Math.tanh((Math.abs(base[s]-base[r])+1)/6)
  }
  function resources(side){
    let power=0
    for(const id of b.hand[side]){
      const x=cards[id]
      power+=Math.min(7,x.p+(x.wake?1:0)+(x.p<=2?2:0))
    }
    return .21*Math.min(b.brass[side],(9-b.t)*2)+power*.052
  }
  return v+resources(s)-resources(r)
}
function simulate(b,s,m,close){
  const next=copy(b)
  board(next,s,m)
  if(close)sail(next)
  return next
}
function leadValue(b,s,level){
  const candidates=moves(b,s).map(m=>{
    const next=simulate(b,s,m,false)
    const v=evaluate(next,s)
    return {m,next,v}
  }).sort((a,z)=>z.v-a.v)
  if(!level)return candidates[0]
  let best=-Infinity,choice
  for(const {m,next} of candidates.slice(0,level===1?6:99)){
    let min=Infinity,total=0
    const replies=moves(next,1-s)
    for(const response of replies){
      const v=evaluate(simulate(next,1-s,response,true),s)
      total+=v
      min=Math.min(min,v)
      if(level===3&&min<best)break
    }
    const w=level===1?.45:level===2?.8:1
    const v=min*w+total/replies.length*(1-w)
    if(v>best){best=v;choice=m}
  }
  return {v:best,m:choice}
}
export function choose(b,s,level){
  // A simulated reply next bell can turn up a second card. Price that
  // unknown as a plain five on both sides, including for the Clerk's Wake.
  b={...b,draw:b.draw.map(d=>d.map((id,i)=>i?'I2':id))}
  if(s===b.first)return leadValue(b,s,level).m
  const replies=moves(b,s).map(m=>{
    const next=simulate(b,s,m,true)
    return {m,next,v:evaluate(next,s)}
  }).sort((a,z)=>z.v-a.v)
  if(level<2||b.t>=8)return replies[0].m
  // Remove duplicate positions, e.g. a day with several vacant boats.
  let best=-Infinity,pick
  const seen=new Set()
  for(const {m,next,v} of replies){
    const key=JSON.stringify([next.score,next.hand,next.units,next.brass,next.route,next.archive,next.pot])
    if(seen.has(key))continue
    seen.add(key)
    const lead=leadValue(next,s,level).v
    const sum=next.t===8?lead:lead*.76+v*.24
    if(sum>best){best=sum;pick=m}
    if(seen.size>=(level===2?3:6)&&next.t!==8)break
  }
  return pick
}
