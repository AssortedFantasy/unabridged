// The cap on each order matters. A desperate crowd can lift prices high
// enough to support another sale, but only for one session.
import {income,names,rivals,pay,deny,liking,open,sum} from './town.mjs'
const firms=['Water','Velvet','Sun']
const players=['You',...rivals.map(i=>names[i])]
const tape=[
 ['Rats in the cisterns',-2,1,0],
 ['An invitation from court',0,2,-1],
 ['Rationing in the baths',2,0,0],
 ['A new kind of cloud',0,1,-2],
 ['A wedding at dusk',1,-1,2],
 ['Dress ban at the baths',2,-2,1],
 ['Frost in the pipes',-1,2,1],
 ['Two weeks of mourning',0,-1,-1],
 ['Sun tax lifted',0,0,2],
 ['A jubilee declared',1,1,1]
]
const mood = b=>tape[b.news[b.turn]]
const equity=(b,p)=>p.money+sum(p.lots.map((n,k)=>n*b.market[k]))
const arrows=n=>(n>0?'+':'')+n
const opening=()=>({money:15,lots:[0,0,0]})
const delta=(b,i)=>mood(b)[i+1]
const orderText=([i,n])=>n?(n>0?'buy ':'sell ')+Math.abs(n)+' '+firms[i]:'hold'
function pick(b,k) {
  const p=b.traders[k]
  const choices=[]
  for(let i=0;i<3;i++) {
    const price=b.market[i]
    const value=k===1?b.trend[i]+(p.lots[i]>=2?-3:0):k===2?delta(b,i):5-price
    if(price<=p.money) choices.push({i,n:1,score:value})
    if(p.lots[i]) choices.push({i,n:-1,score:-value})
  }
  const best=choices.sort((x,y)=>y.score-x.score)[0]
  return best?.score>0?[best.i,best.n]:[0,0]
}
export function exchangeScene(c) {
  const f=c.f,b=f.pit
  if(!b) return 'The Old Clothes Club · Gus follows yesterday’s rises, Button buys on the headlines, Aunt Crow bets on a return to five. Enter with 15 faces. Six calls, one order each. You keep your closing balance.\n'+
    (f.tape || 'Each rival stakes their own money. The city covers any shortfall for a seat at the table.')
  return 'Market call '+(b.turn+1)+'/6 · '+mood(b)[0]+'. Orders fill at current prices. Each buy adds 1, each sale takes 1, then the news applies. Prices stay between 1 and 11.\n'+
    firms.map((x,i)=>x+' '+b.market[i]+' (news '+arrows(delta(b,i))+')').join(' · ')+'\n'+
    b.traders.map((p,k)=>players[k]+' · '+p.money+'f + lots '+p.lots.join('/')+' = '+equity(b,p)+
      (k && (f.trust[rivals[k-1]]>=3 || b.spies.includes(k))?' · '+orderText(pick(b,k)):'')).join('\n')+
    (b.last?'\nLast call · '+b.last:'')
}
function trade(c,order) {
  const f=c.f,b=f.pit
  const orders=[order,pick(b,1),pick(b,2),pick(b,3)]
  const moves=firms.map((_,k)=>delta(b,k))
  orders.forEach(([i,n],k)=>{
    b.traders[k].lots[i]+=n
    b.traders[k].money-=n*b.market[i]
    moves[i]+=n
  })
  b.last=orders.map((order,k)=>players[k]+' '+orderText(order)).join(' · ')
  const now=b.market.map((price,i)=>Math.min(11,Math.max(1,price+moves[i])))
  b.trend=now.map((price,i)=>price-b.market[i]); b.market=now
  c.log(b.last+'. Closing prices '+now.join('/')+'.')
  if(++b.turn<6) return
  const totals=b.traders.map(p=>equity(b,p))
  const winner=totals.indexOf(Math.max(...totals))
  income(c,totals[0])
  rivals.forEach((i,k)=>{
    f.pockets[i]=Math.max(0,f.pockets[i]+totals[k+1]-15)
    if(totals[k+1]<10) {
      f.rifts[k]++
      c.log(names[i]+' pawns a cuff. The next sale of a street will be a matter of pride.')
    }
  })
  f.tape='Final account · '+players.map((name,k)=>name+' '+totals[k]).join(' · ')
  f.pit=null
  c.log(f.tape+'. '+totals[0]+' faces come back to you before the bank takes its share.')
  if(winner===0) {
    c.xp('guile',3)
    if(c.mark('broker','Beat the Old Clothes Club at its own game')) {
      c.give('maskBell')
      c.log('They had a dinner prepared for one of their own. Under a silver cover you find the little bell they ring to start a run on a bank.')
    }
  } else {
    liking(c,rivals[winner-1],1)
    c.log([
      'Gus stands up very straight. Once, very quietly, he gives the old royal salute.',
      '“You might tell my aunt,” says Button. “One of them at any rate.”',
      'Aunt Crow has the figures bound in red morocco. The magpies begin to sing.'
    ][winner-1])
  }
  open(f,'capital')
}
export function exchange(c,add) {
  const f=c.f,b=f.pit
  if(!b) {
    add('float','Subscribe for 15 faces',{group:'Old Clothes Club',hint:'Trade with three rivals. Ties favour you. Once per quarter.',
      disabled:f.heat===f.season+1?'Try next quarter':deny(f,15)},()=>{
      pay(f,15);f.heat=f.season+1
      f.pit={market:[5,5,5],trend:[0,0,0],news:Array.from({length:6},()=>c.rand(tape.length)),turn:0,
        traders:players.map(opening),spies:[],last:''}
      c.log('Four shabby people at a card table. Three of them have their pencils ready.')
    })
    return
  }
  const p=b.traders[0]
  firms.forEach((name,i)=>{
    const n=b.market[i]
    add('long'+i,'Buy '+name+' · '+n,{group:'Place one order',disabled:p.money<n?'Short of capital':''},()=>trade(c,[i,1]))
    add('short'+i,'Sell '+name+' · '+n,{group:'Place one order',disabled:p.lots[i]?'':'No stock held'},()=>trade(c,[i,-1]))
  })
  add('hold','Stand pat',{group:'Place one order'},()=>trade(c,[0,0]))
  rivals.forEach((i,k)=>{
    if(f.tips[i] && f.trust[i]<3 && !b.spies.includes(k+1)) add('peek'+i,'Read '+names[i]+'’s orders',{group:'Intelligence',hours:0,
      hint:'Spend one confidence to see orders for this session.'},()=>{ f.tips[i]--; b.spies.push(k+1) })
  })
  if(c.has('maskBell') && !b.rang) add('panic','Ring the little bell',{group:'Intelligence',hours:0,hint:'Replace the headline with two weeks of mourning. Once per session.'},()=>{
    b.rang=true;b.news[b.turn]=7;c.log('A hush falls. Every hand in the pit goes to its collar.')
  })
}
