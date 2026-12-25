// Escrow only. An explicit pledge removes exactly the named asset. This is
// the only place the floor takes player property from other adventures.
// Never assume an earlier campaign is started. Crossovers may be declined.
import {yard,ports,portName,short,prices,stake,recovery,join,free,collateral,num,say} from './model.mjs'
import {transfer} from '../exchange/local.mjs'
import {all} from '../exchange/goods.mjs'
import {costOf} from '../exchange/works.mjs'

const lot=(kind,label,value,details={})=>({kind,label,value,...details})
export const ledgers=['Company','Stores','Caravan','Household','Babel']
function offers(c,which){
  const state=c.state.flags,x=yard(c),r=state.road,h=state.nomad,b=state.tower
  const rows=[]
  if(which===0){
    for(const p of ports)for(const work of x.towns[p].works){
      // A millwright's reputation improves credit, not the price at auction.
      // Buying a duplicate while the deed is pledged must cost more than the sale.
      const base=14+prices[work.k],extra=work.level*12+(work.master?9:0)
      const value=base+extra+(c.past==='mill'?12:0)
      const sale=Math.min(base,Math.floor(costOf(p,work.k)*0.8))+extra
      rows.push(lot('work',portName(p)+' · '+short(work.k)+' works',value,{p,k:work.k,sale}))
    }
    for(const [i,m] of x.merchants.entries())if(m.share)rows.push(lot('share',['Pell boats','Pit train','Blue bales'][i]+' quarter share',24+i*6,{i}))
  }
  if(which===1){
    for(const p of ports)for(const k of all){
      const n=Math.min(12,x.towns[p].bin[k]||0)
      if(n)rows.push(lot('warehouse',portName(p)+' · '+n+' '+short(k),Math.max(1,Math.floor(prices[k]*n/2)),{n,p,k}))
    }
  }
  if(which===2&&r?.cargo){
    const slots=3+r.wheels*2
    const room=slots-r.cargo.reduce((n,q)=>n+q,0)-Number(!!r.mail)
    if(r.wheels&&room>=2)rows.push(lot('cart','One attached cart · 2 slots',14))
    for(const [i,n] of r.cargo.entries())if(n)rows.push(lot('freight',n+' '+['fleece','tiles','bowstrings','blue salt'][i]+' lots',n*3,{i,n}))
  }
  if(which===3&&h?.started){
    for(const [k,base] of [['oxen',5],['mares',4],['sheep',2],['felt',2]])if(h[k]){
      const n=Math.min(12,h[k])
      rows.push(lot('herd','Wandering house · '+n+' '+k,n*base,{k,n}))
    }
  }
  if(which===4&&b&&b.patron>=0){
    for(const [k,base] of [['brick',1],['grain',1],['tablets',2]])if(b[k]){
      const n=Math.min(20,b[k])
      rows.push(lot('city','Babel · '+n+' '+k,n*base,{k,n}))
    }
  }
  return rows
}
function lodge(c,a){
  const state=c.state.flags,x=yard(c)
  switch(a.kind){
    case 'work':{
      const list=x.towns[a.p].works
      const pos=list.findIndex(w=>w.k===a.k)
      if(pos<0)return
      a.work=list.splice(pos,1)[0]
      a.work.mode='closed'
      break
    }
    case 'share':x.merchants[a.i].share=false;break
    case 'warehouse':if(transfer(c.state,a.p,a.k,a.n,'withdraw').error)return;break
    case 'cart':state.road.wheels--;break
    case 'freight':
      state.road.cargo[a.i]-=a.n; state.road.arrived[a.i]=0;break
    case 'herd':state.nomad[a.k]-=a.n;break
    case 'city':state.tower[a.k]-=a.n;break
  }
  c.f.liens.push(a)
  say(c,'I hold '+a.label+' for '+a.value+' margin. Your use of it ends here.')
}
export function restore(c,a){
  const state=c.state.flags,x=yard(c)
  let replaced=false
  switch(a.kind){
    case 'work':{
      const list=x.towns[a.p].works
      if(list.some(w=>w.k===a.k))replaced=true
      else list.push(a.work)
      break
    }
    case 'share':
      if(x.merchants[a.i].share)replaced=true
      else x.merchants[a.i].share=true
      break
    case 'warehouse':
      if(transfer(c.state,a.p,a.k,a.n,'store').error)replaced=true
      break
    case 'cart':
      if(state.road.wheels>=2)replaced=true
      else state.road.wheels++
      break
    case 'freight':{
      const r=state.road
      if(r.cargo.reduce((n,q)=>n+q,0)+Number(!!r.mail)+a.n>3+2*r.wheels)replaced=true
      else r.cargo[a.i]+=a.n
      break
    }
    case 'herd': state.nomad[a.k]+=a.n;break
    case 'city': state.tower[a.k]+=a.n;break
  }
  if(replaced)c.f.cash+=recovery(a)
  say(c,replaced?'No place to return '+a.label+'. Auction value credited '+recovery(a)+'.':'Released · '+a.label+'.')
}
const figures=a=>a.value+' cover'+(a.value!==recovery(a)?' · '+recovery(a)+' at auction':'')
export function pledgeText(c){
  const f=c.f,list=offers(c,f.category)
  return 'Custody '+num(stake(f))+' · '+f.liens.length+'/12 lots. Sold in this order to cover deficits.\n'+
    (f.liens.map((a,i)=>(i+1)+'. '+a.label+' · '+figures(a)).join('\n')||'Nothing held.')+
    '\n\n'+ledgers[f.category]+' · '+list.length+' available. '+[
      'Shifts and dividends cease at once. Returned works are closed. If you already bought a replacement, the lender pays the auction figure instead.',
      'Withdraw up to twelve units from one private bay. These are unavailable for freight or production until released.',
      'A cart needs two empty slots. Freight loses import status. If no longer room on return, take the stated coin value instead.',
      'Only working livestock and rolled felt. Your riding string stays with you. The shortfall carries across the generations.',
      'Grain, brick and tablets come directly out of city stores. A later harvest can go hungry.'
    ][f.category]+' Release only after paying the loan and clearing all risk.'
}
export function pledge(c,add){
  const f=c.f,rows=offers(c,f.category),start=f.slice*6
  ledgers.forEach((label,i)=>{if(i!==f.category)add('ledger'+i,label,{hours:0,group:'Security',hint:offers(c,i).length+' lots available.'},()=>{
    f.category=i;f.slice=0;c.log('I turn to the '+label.toLowerCase()+' register.')
  })})
  for(const [i,a] of rows.slice(start,start+6).entries()){
    add('pledge'+i,'Pledge '+a.label+' · '+figures(a),{group:'Transfer to lender',hours:0,disabled:f.liens.length>=12?'Vault full':'',hint:'Removes this asset now. On default it can be sold permanently.'},()=>{
      lodge(c,a);f.slice=0
    })
  }
  if(start)add('earlier','Earlier property',{hours:0},()=>{f.slice--;c.log('The preceding lots.')})
  if(rows.length>start+6)add('later','More property',{hours:0},()=>{f.slice++;c.log('The next six lots.')})
  if(f.liens.length){
    const risk=f.note||f.options.length||f.dirt.length||f.lines.some(v=>v.owned||v.borrow)||f.bids.length||f.trusts.some(t=>t.tender)
    add('release','Release all property',{hours:0,disabled:risk||f.cash<0?'Outstanding contracts or unpaid credit':'',hint:'Return in pledge order. Replacement and capacity rules apply.'},()=>{
      for(const a of f.liens.splice(0))restore(c,a)
    })
    if(f.liens.length>=2)add('order','Move first pledge to last',{hours:0,hint:'The first lot is sold first.'},()=>{
      f.liens.push(f.liens.shift()); c.log('First to be sold · '+f.liens[0].label+'.')
    })
  }
}
