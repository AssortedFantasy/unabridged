import {shuffle,settle,title} from './bank.mjs'

// Queue entries are [pier,force]. A ferry can land at its own pier or
// clockwise one pier for the price of a sailor. Positive margins are ours.
const docks=['Salt','Lime','Tea']
const tile=([i,n])=>docks[i]+' '+n
const rivals=['Pip','Sister Croft','Old Oyster']
const board=p=>p.map((v,i)=>docks[i]+' '+(v>0?'you '+v:v<0?'them '+(-v):'even')).join(' · ')
const lead=p=>p.reduce((n,x)=>n+Math.sign(x),0)
const score=p=>lead(p)*100+p[0]+p[1]+p[2]
function* moves(q){
  for(const end of q.length>1?[0,1]:[0]){
    const [i,n]=end?q.at(-1):q[0]
    yield [end,i,n]
    if(n>1)yield [end,(i+1)%3,n-1]
  }
}
const shorten=(q,end)=>end?q.slice(0,-1):q.slice(1)
function apply(p,[,i,n],sgn){
  const a=p.slice()
  a[i]+=sgn*n
  return a
}
function search(q,p,sgn,d,alpha,beta){
  if(!d||!q.length)return sgn*score(p)
  let v=-Infinity
  for(const m of moves(q)){
    v=Math.max(v,-search(shorten(q,m[0]),apply(p,m,sgn),-sgn,d-1,-beta,-alpha))
    alpha=Math.max(alpha,v)
    if(alpha>=beta)break
  }
  return v
}
function answer(q,p,depth){
  let v=Infinity,choice
  for(const m of moves(q)){
    const s=search(shorten(q,m[0]),apply(p,m,-1),1,depth-1,-Infinity,v)
    if(s<v){v=s;choice=m}
  }
  return choice
}
const describe=([end,i,n])=>(end?'Tail':'Head')+' → '+docks[i]+' '+n
export function piers(c,h){
  const lesson=h.mode==='lesson'
  h.q=lesson?[[2,4],[0,3],[2,1],[1,3]]:shuffle(c,[1,1,2,2,3,3,4,4].map((n,i)=>[(i+c.rand(3))%3,n]))
  h.p=lesson?[-2,1,-1]:[0,0,0]
  h.level=lesson||h.mode==='match'||h.buy===8?2:h.buy===3?1:0
  h.mentor=h.mode!=='match'&&!lesson&&(c.f.trained[1]||c.rank('lore')>=4||c.trait('focus')>=2)
}
export function pierView(h){
  return title(h)+' · '+rivals[h.level]+'\n'+board(h.p)+'\nHead [ '+h.q.map(tile).join(' | ')+' ] Tail\n\nTake either end and land there, or spend 1 sailor to move the load one pier along Salt → Lime → Tea → Salt. Opponent takes the next turn. Win more piers when the line empties. '+(h.mode==='lesson'?'Liv wants a win on piers alone.':'Total surviving margin breaks a tie. Win 2×, draw 1×, sweep all three 3×.')+(h.mentor?' Liv predicts the reply.':'')
}
function next(h,m){
  const p=apply(h.p,m,1),q=shorten(h.q,m[0])
  return answer(q,p,[1,3,7][h.level])
}
export function pierPlay(c,add){
  const h=c.f.hand
  for(const m of moves(h.q)){
    const a=h.mentor?next(h,m):null
    add('dock'+m[0]+m[1],describe(m),{hours:0,hint:board(apply(h.p,m,1))+(a?' · reply '+describe(a):'')},()=>{
      const opp=a||next(h,m)
      h.q=shorten(shorten(h.q,m[0]),opp[0])
      h.p=apply(apply(h.p,m,1),opp,-1)
      c.log('You · '+describe(m)+'. '+rivals[h.level]+' · '+describe(opp)+'.')
      if(h.q.length)return
      const d=h.mode==='lesson'?lead(h.p):score(h.p)
      settle(c,d<=0?Number(d===0):lead(h.p)===3?3:2,board(h.p)+'. '+(d===0?'A standstill.':d>0?'The boys salute.':'They barricade the landings.'))
    })
  }
}
