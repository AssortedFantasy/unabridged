/* One private hand. buy is the real unit cost (zero for lessons and exhibition).
   Units, including all possible raises, still count in exhibition scores. */
export const games=['Split Keel','Three Piers','Little Minister']
export const dealers=['Brick','Liv','Inge']
export const skills=['craft','lore','guile']
export function shuffle(c,ns){
  const a=ns.slice()
  for(let i=a.length-1;i>0;i--){
    const j=c.rand(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export const names=a=>a.map(k=>games[k]).join(', ')
export const signed=n=>n>0?'+'+n:String(n)
export const title=h=>games[h.k]+' · '+(h.buy?h.buy+' coin a unit':h.mode==='lesson'?'staff lesson':h.mode==='match'?'match':h.mode==='stand'?'for the house':'practice')
export function settle(c,total,report){
  const f=c.f,h=f.hand,k=h.k,delta=total-h.units
  f.hand=null
  if(h.mode==='lesson'){
    c.log(report)
    return lessonEnd(c,k,delta>0)
  }
  if(h.mode==='stand'){
    c.log(report)
    f.night.result=delta
    f.night.phase='result'
    return
  }
  if(h.mode==='match'){
    c.log(report)
    return scoreMatch(c,h,delta)
  }
  const first=!f.played.includes(k)
  if(first)f.played.push(k)
  if(h.buy){
    c.give('coin',total*h.buy)
    f.net+=delta*h.buy
    f.best=Math.max(f.best,delta*h.buy)
    if(delta>0){
      f.wins[k]++
      c.xp(skills[k])
      if(f.wins.every(Boolean))c.mark('round','Won money at every table in the Loose Axle')
    }
  }
  c.log(report+' '+(h.buy?'Paid '+total*h.buy+' coin ('+signed(delta*h.buy)+' net).':'Practice · '+signed(delta)+' units.'))
  if(first&&f.played.length===2)c.log('A folded note slides under your elbow. “Can you do a shift? Ask for Vale in the counting room.”')
}
function lessonEnd(c,k,win){
  const f=c.f
  f.page='staff'
  if(!win){
    c.log([
      '“Lay the loads out on paper. Four go on one side. The trick is choosing which face points down.” Brick sets them up again.',
      'Liv lets you see the last move again. “Make him choose between a dock he can’t keep and one he can’t reach.”',
      '“Don’t trust the hat,” Inge says. “Hats change hands around here.” She puts the laundry back in the basket.'
    ][k])
    return
  }
  f.trained[k]=true
  c.xp(skills[k],3)
  c.mark(['trim','siege','tell'][k],['Balanced Brick’s last ship','Recovered the navy’s lost position','Learned Inge’s laundry code'][k])
  c.log([
    'Brick wipes his hands on his vest. “Same numbers on the scow that took my leg. Fellow said she couldn’t be balanced. Now I know he just put us out in a hurry.” He turns a porthole in the hopper so you can see one weight ahead after you draw.',
    '“And that,” Liv tells a circle of navy boys, “is what we could have done instead of sinking those three ferries.” She’s going to follow them to their lecture hall. She leaves you a blue glass to try one move ahead.',
    'Inge puts on the inspector’s hat. “Funny how nobody remarks on my clothes then.” She knots a length of washing line in your buttonhole. She’ll slip you an extra fact about the other hand.'
  ][k])
}
export function teach(c,k,pass,report){
  c.log(report)
  lessonEnd(c,k,pass)
}
const result=[
  ['Brick wipes his moustache with the toe of his prosthesis. “Beats going over.”','A few wooden men bob in the miniature wake.'],
  ['Liv calls the roll of the naval dead. Someone answers.','A boy in blue pushes your marines into the water with a stick.'],
  ['Inge holds up your card to a great rush of air.','Your card blows out into the night.']
]
function scoreMatch(c,h,delta){
  const m=c.f.match
  const score=delta*(m.raise?2:1)
  if(m.raise)m.doubled=true
  m.raise=false
  m.points.push(score)
  c.log((score?result[h.k][Number(score<0)]:'The players lay their hands flat in a dead heat.')+' Score '+signed(score)+' · running total '+signed(m.points.reduce((a,b)=>a+b,0))+'.')
}

