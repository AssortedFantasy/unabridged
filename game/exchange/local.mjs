// Explicit local interface for other player-controlled freight companies.
// Pass c.state to inspect from a view, transfer from an authorised effect.
// No automatic withdrawals. Both functions quote against current stock. The
// caller handles the other side (its own money and cargo). Positive cost means
// the caller pays. Negative cost is sale proceeds. Errors never change a yard.
import {all,ports,change} from './goods.mjs'
import {put,space,quote} from './world.mjs'

const invalid=error=>({error,cost:0})
export function inspect(state,p,k,n,mode){
  const f=state.flags.exchange
  if(!f?.open||!ports.includes(p)||!f.towns[p])return invalid('Open the wholesale exchange first')
  if(!all.includes(k))return invalid('Not listed for wholesale trade')
  if(!Number.isSafeInteger(n)||n<1)return invalid('Choose whole units')
  const t=f.towns[p]
  switch(mode){
    case 'buy':
      if((t.stock[k]||0)<n)return invalid('Not enough in the public yard')
      return {error:'',cost:quote(f,p,k,n,true)}
    case 'sell':
      if(space(f,p,k)<n)return invalid('No room in the public yard')
      return {error:'',cost:-quote(f,p,k,n,false)}
    case 'store':
      if(!Number.isSafeInteger(n+(t.bin[k]||0)))return invalid('Private store full')
      return {error:'',cost:0}
    case 'withdraw':
      if((t.bin[k]||0)<n)return invalid('Not enough in private storage')
      return {error:'',cost:0}
    default: return invalid('Unknown transfer')
  }
}
export function transfer(state,p,k,n,mode){
  const result=inspect(state,p,k,n,mode)
  if(result.error)return result
  const f=state.flags.exchange
  if(mode==='buy'||mode==='sell')put(f,p,k,mode==='buy'?-n:n)
  else change(f.towns[p].bin,{[k]:n},mode==='store'?1:-1)
  return result
}
