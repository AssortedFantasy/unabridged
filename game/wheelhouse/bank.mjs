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
export const title=h=>games[h.k]+' · '+(h.buy?h.buy+' coin a unit':h.mode==='lesson'?'staff lesson':h.mode==='match'?'match':'practice')
export function settle(c,total,report){
  const f=c.f,h=f.hand,k=h.k,delta=total-h.units
  f.hand=null
  if(h.mode==='lesson'){
    c.log(report)
    return lessonEnd(c,k,delta>0)
  }
  if(h.mode==='match'){
    const m=f.match
    m.points.push(delta)
    c.log(report+' Match score '+signed(delta)+'.')
    f.page='match'
    return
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
