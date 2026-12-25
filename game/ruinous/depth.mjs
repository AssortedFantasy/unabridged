// One depth curve per line and fixing. All paper (including a resting fill
// and either side of a warrant) spends liquidity. Price a slice by taking
// the difference of the two cumulative totals. Splitting never avoids it.
import {markName,contracts,cap,record,num,sign,draw,free,say,means} from './model.mjs'
const threshold=30
export function block(n){
  const q=Math.max(0,n-threshold)
  // Marginal concession increases by a penny per 60 units, capped at 9.
  const a=Math.min(q,540), rows=Math.floor(a/60)
  return 30*rows*(rows+1)+(a%60)*(rows+1)+Math.max(0,q-540)*9
}
export const extra=(v,n)=>block(v.volume+n)-block(v.volume)
export const players=[
  ['Madam Silk','I can see every stop under the last print. It will cost me less to put it there than it costs you to leave it there.'],
  ['Underhill','If you can tell me how many minutes a man can hold his breath I can tell you what he’ll pay for a lungful.'],
  ['North Brothers','I don’t have to read your order. I can hear your boy counting.']
]
export const watch=v=>v.watch?players[v.watch.rival][0]+' committed '+sign(v.watch.n)+' next bell.':''
function weight(c,i){
  const f=c.f,v=f.lines[i]
  return v.owned+f.options.filter(w=>w.i===i).reduce((n,w)=>n+w.n*w.direction,0)
}
export const fish=c=>Math.floor(6+c.rank('guile')/2+means(c).tier/2)
export function stalk(c,i){
  const f=c.f,v=f.lines[i],size=weight(c,i)
  if(Math.abs(size)<fish(c))return
  const rival=(f.turn+i)%3
  const n=-Math.sign(size)*Math.min(22,4+Math.floor(Math.sqrt(Math.abs(size))))
  const risk=cap(45+Math.floor(Math.abs(size)/2)+(v.stop?15:0),30,95)
  if(v.watch){
    // Adding to an exposed side attracts the same attention as one block.
    // An actual reversal leaves the predator committed to its original play.
    if(Math.sign(n)===Math.sign(v.watch.n)){
      if(Math.abs(n)>Math.abs(v.watch.n))v.watch.n=n
      v.watch.risk=Math.max(v.watch.risk,risk)
    }
    return
  }
  v.watch={rival,n,risk}
  say(c,players[rival][0]+' · '+markName(i)+' · “'+players[rival][1]+'” '+risk+'% of a '+sign(n)+' strike at next bell.')
}
export function strikeBack(c,i){
  const f=c.f,v=f.lines[i],w=v.watch
  if(!w)return 0
  const n=draw(f,100)<w.risk?w.n:0
  v.watch=null
  const size=weight(c,i)
  record(f,players[w.rival][0]+' · '+markName(i)+' · '+(n?sign(n)+' points.':'declined to deal.'))
  if(n*size>0){
    f.traps++
    c.mark('trap','Turned a hostile order for profit')
  }
  return n
}
export function counter(c,add){
  const f=c.f,v=f.lines[f.which],w=v.watch
  if(!w)return
  const price=Math.max(4,Math.ceil(Math.abs(w.n*weight(c,f.which))/2))
  add('bury','Buy off '+players[w.rival][0]+' · '+num(price),{group:'Other desks',hours:0,hint:'Stop the attack at the next bell. A new large order can draw attention again.',disabled:free(f)<price||f.cash<price?'Need more free cash':''},()=>{
    v.watch=null;f.cash-=price
    say(c,'“For that amount I will do absolutely nothing.”')
  })
}
