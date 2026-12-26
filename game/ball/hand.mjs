// Positions and breath are relative to the player NOW at bat. A returned ball
// swaps the sides. Every transition closes a new shutter or spends a trick.
export const names = ['Long arm','Kill','Chase','Latch','Bully','Hammer']
export const tricks = [
  'Spend 1 breath to hit four away.',
  'Tap without resting. They have no free steps for this catch.',
  'After a stroke, run back to 5 and recover 1 extra breath.',
  'Spend 2 breath to hit a closed shutter at driving distance, even with no open shot.',
  'Hit a drive. The catcher loses 2 extra breath after the catch.',
  'Shoot five away for 2 breath. Slow ball gives them 1 extra free step.'
]
export const forms = [
  ['Wash court','Ordinary shutters.'],
  ['Punch works','A strike at an end closes the opposite end too.'],
  ['Opera walk','The called number gives the hitter a second wind.'],
  ['Canal','Shots across 5 slide one farther than usual.'],
  ['Fire escape','On a normal catch, pay 1 breath for the first step. Steps 2–4 are free. Each further step costs 1.'],
  ['Mews','Each tap shuts its mirror image too.'],
  ['The balconies','Only the last three numbers stay closed. Strike seven wins the point.']
]

export function begin(form, closed, skill, other, call=0, breath=3, theirs=3) {
  return {x:5,y:5,a:breath,b:theirs,f:skill,g:other,closed,seq:'5',form,call}
}

const strokes = ['','Tap','Drive','Cut','Reach','Lob']
export function shots(s) {
  const list = []
  for(let d=-5; d<=5; d++){
    if(!d) continue
    const n = Math.abs(d)
    const p = s.x+d
    const z = p+(s.form===3&&(p-5)*(s.x-5)<0 ? Math.sign(d):0)
    if(z<1 || z>9) continue
    const price = n===1 ? -1 : n===2 ? 0 : n===5 ? 2 : 1
    if(price>s.a) continue
    const shut = s.closed.includes(z) || s.seq.slice(s.form===6?-3:0).includes(z)
    function send(t) {
      const reach = t===1?0:t===5?3:2
      const dist = Math.abs(z-s.y)
      const cost = s.form===4 && reach===2 && dist ? Math.max(1,dist-3) : Math.max(0,dist-reach)
      const rest = Math.min(4,s.form===2&&z===s.call ? 4 : s.a-(t===1?0:t===3?2:price)+(t===2?1:0))
      const wide = cost>s.b
      const seq = s.seq+z
      const limit = s.form===6 && seq.length>=8
      const pair = (s.form===1&&(z===1||z===9)) || (s.form===5&&n===1)
      const next = {x:z,y:t===2?5:s.x,a:Math.max(0,s.b-cost-(t===4?2:0)),b:rest,
        f:s.g,g:t===-1?s.f:-1,closed:pair?s.closed+(10-z):s.closed,seq,form:s.form,call:s.call}
      list.push({z,t,label:(t>=0?names[t]+' · ':'')+strokes[n]+' to '+z,win:wide?'out of reach':limit?'seventh strike':'',next})
    }
    if(n<=3 && !shut) send(-1)
    if((n===4 && s.f===0 || n===5 && s.f===5 || n===1 && s.f===1 || n===2 && s.f===4 || n<=3 && s.f===2) && !shut || n===2 && s.f===3 && shut && s.a>=2) send(s.f)
  }
  return list
}

// Negamax with pruning. Prefer the fastest win or the longest defence.
// Shorter searches leave opponents with characteristic blind spots.
function rate(s,depth,style,alpha,beta) {
  const moves=shots(s)
  if(!moves.length) return -100-depth
  if(moves.some(m=>m.win)) return 100+depth
  if(!depth){
    const pace = style===0?6:style===4?12:8
    const spread = Math.abs(s.x-s.y)
    return pace*(s.a-s.b) + moves.length + (s.f>=0?4:0)-(s.g>=0?4:0) +
      (style===1?5:2)*spread + Math.abs(s.y-5)-Math.abs(s.x-5)
  }
  let best=-Infinity
  for(const m of moves){
    best=Math.max(best,-rate(m.next,depth-1,style,-beta,-alpha))
    alpha=Math.max(alpha,best)
    if(alpha>=beta) break
  }
  return best
}

export function analyse(s,depth,style=-1) {
  return shots(s).map(m=>({...m,value:m.win?101+depth:-rate(m.next,depth,style,-Infinity,Infinity)})).sort((a,b)=>b.value-a.value)
}
