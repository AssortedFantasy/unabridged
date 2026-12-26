import {names,rivals,districts,tenants,home,price,rent,free,deny,pay,income,open,show,owned,
  liking,forecast,nextFloor,optional} from './town.mjs'
const title=(f,d)=>f.places[d]?'the neighbourhood':f.deeds[d]===12?'you':f.deeds[d]===-1?'the city':names[f.deeds[d]]
const reserve = d=>9+d*4
const premium = (f,d)=>reserve(d)+rent[d]*2+f.improvements[d]*3
const cashable = (f,d)=>reserve(d)-3+f.improvements[d]*2
const modes=['Share the stairs','Keep the old rent','Charge for air']
const interests=[
  'Gus bids hardest on the bottom two streets.',
  'Button favours the floor above his own, wherever that may be.',
  'Aunt Crow counts the money in the current tenants’ pockets.'
]

export function bookScene(c) {
  const f=c.f
  return 'Rent book · households move in order of wealth after every four shifts. Lowest two to floor 0. Estimates exclude deeds, loans and insurance.\n'+
    f.order.map(i=>names[i]+' '+home(f,i)+'→'+nextFloor(f,i)+' · '+f.pockets[i]+'→'+forecast(f,i)+'f · trust '+f.trust[i]+
      (f.cover[i]?' insured':'')+(f.loans[i]?' owes '+f.loans[i]:'')).join('\n')+
    (f.accounts.length?'\n\n'+f.accounts.join('\n'):'')
}
export function capitalScene(c) {
  const f=c.f
  return 'Each street has two rents. A deed adds six to your standing. A losing bid costs nothing. On rent night wages come in before rent goes out.\n'+districts.map((name,d)=>
    d+' · '+name+' · '+title(f,d)+' · '+price(f,d)+'f each · '+tenants(f,d).map(i=>names[i]).join(' & ')).join('\n')
}
export function capital(c,add) {
  const f=c.f
  show(f,add,'club','Join the Old Clothes Club','exchange','Trade shares against three rivals.',0,'Counting house')
  districts.forEach((name,d)=>{
    if(f.places[d]) return
    const owner=f.deeds[d], next=owner===-1?reserve(d):premium(f,d)
    if(owner===12) show(f,add,'manage'+d,'Manage '+name,'manage','Set rents, improve or sell.',d,'Your deeds')
    else if(owner===-1) add('sale'+d,'Auction '+name+' · from '+next+'f',{group:'Street rights',
      hint:'Start the bidding. If you leave the auction to a rival, they will keep the deed.',
      disabled:f.list===f.season+1?'One public sale per quarter':deny(f,next)},()=>{
      const ceilings=rivals.map((p,k)=>{
        const desire=[d<2?7:0,d===home(f,p)+1?9:1,Math.min(10,Math.floor(tenants(f,d).reduce((a,b)=>a+f.pockets[b],0)/8))][k]
        const n=reserve(d)+desire+f.rifts[k]*3+c.rand(5)-Math.max(0,f.trust[p])
        return Math.min(f.pockets[p],n)
      })
      f.auction={d,ceilings,bid:next-1,leader:-1,round:0,spoken:[]}
      f.list=f.season+1
      open(f,'auction')
      c.log('The sale of '+name+' opens. A small boy under the rostrum takes your hat and writes your bank balance in the lining.')
    })
    else {
      const ask=Math.min(99,next+3*Math.max(0,3-f.trust[owner]))
      add('buyout'+d,'Buy '+name+' from '+names[owner]+' · '+ask+'f',{group:'Private sale',disabled:deny(f,ask),
        hint:'Private sellers charge extra until you’re friends.'},()=>{
        pay(f,ask,owner); f.deeds[d]=12
        c.log(names[owner]+' sells the street out of a leather valise. The writ is still warm.')
        checkDeeds(c)
      })
    }
  })
  const available=!f.debt && f.season+1!==f.round
  add('borrow','Borrow 15 against wages',{group:'Counting house',disabled:available?'':'Clear your note. One advance a quarter.',
    hint:'Owe 20. Half of each payment you receive, rounded up, goes to the bank until clear.'},()=>{
    f.cash+=15; f.debt=20; f.round=f.season+1
    c.log('Your name appears in the wages book between “expense” and “accident”.')
  })
  if(f.debt) {
    const n=Math.min(f.debt,f.cash)
    add('repay','Repay '+n+' faces of debt',{group:'Counting house',disabled:n?'':'Your pockets are empty',hint:'No credit for this expense in the lift.'},()=>{
      f.cash-=n; f.debt-=n; c.log('The bank cancels '+n+' faces of your note.')
    })
  }
  // One lot or as many as the porter can strike in a day.
  for(const bulk of [false,true]) {
    const sell=bulk?Math.min(20,Math.floor(f.cash/6)):1
    const buy=bulk?Math.min(20,Math.floor(c.count('coin')/5)):1
    if(!bulk || sell>1) add(bulk?'cashStack':'cashout','Change '+6*sell+' faces for '+3*sell+' coin',{
      group:'Counting house',hours:sell,disabled:deny(f,6*sell),hint:'The lift ignores currency exchange.'},()=>{
      f.cash-=6*sell; c.give('coin',3*sell); c.log('The silver loses its nose, ears and dimples on the way through the grille.')
    })
    if(!bulk || buy>1) add(bulk?'mintStack':'foreign','Mint '+5*buy+' faces from '+5*buy+' coin',{
      group:'Counting house',hours:buy,cost:{coin:5*buy},
      hint:f.debt?'The bank takes '+Math.min(f.debt,buy*3)+' faces toward your note.':'Fund a purchase with outside money.'},()=>{
      income(c,5,buy)
      c.log(c.done('heist:sold1')?'The porter feeds a penny into the press. In goes Liska. Out you come. A little of her smile survives below your chin.':
        c.done('heist:returned1')?'“Had your likeness on file,” says the porter. “A lady from the theatre brought it round.” Sure enough, the nose is wrong.':
        bulk?'After the third impression the porter brings you a stool. “You can blink,” he says. “I’ve done the eyes.”':
        'The porter bites the coins and holds the die up to your face.')
    })
  }
}
function checkDeeds(c) {
  const f=c.f
  if(owned(f)>=3) c.mark('baron','Held title to half the city')
  if(owned(f)===6 && c.mark('empire','Owned the ground beneath every stair')) {
    c.give('maskTown')
    c.log('A model of the town arrives. Turn it over and you can see your own bedroom from below. Someone sits on your bed counting money.')
  }
}
export function manageScene(c) {
  const f=c.f,d=f.focus
  return districts[d]+' · '+title(f,d)+' · '+tenants(f,d).map(i=>names[i]+' ('+f.pockets[i]+'f)').join(' and ')+
    '\nBase '+rent[d]+', improvements '+f.improvements[d]+', tariff '+f.mode[d]+' · payable '+price(f,d)+'f each.'+
    (f.laws[0]?' The rent ceiling overrides all tariffs and improvements.':'')
}
export function manage(c,add) {
  const f=c.f,d=f.focus
  modes.forEach((text,k)=>{
    const rate=(k-1)*2
    if(f.mode[d]===rate) return
    add('tariff'+k,text,{...free,group:'Rents',disabled:f.laws[0]?'Rents are capped in council':'',
      hint:['−2 rent, +1 trust with paying households.','Ordinary rates, no effect on trust.','+2 rent, −1 trust with each household.'][k]},()=>{
      f.mode[d]=rate
      c.log('Fresh bills go up in the street. '+price(f,d)+' faces due per household.')
    })
  })
  if(f.improvements[d]<2) {
    const cost=f.paths[7]===1?3:6
    add('improve',f.improvements[d]?'Add a speaking tube':'Put in running water',{group:'Repairs',hours:3,cost:{iron:1},disabled:deny(f,cost),
      hint:cost+' faces. +1 rent unless capped. Win 1 trust from both occupants now.'},()=>{
      pay(f,cost); f.improvements[d]++
      for(const i of tenants(f,d)) liking(c,i,1)
      c.xp('craft',2); c.log('There is a rush of air, followed by a quite unmistakeable cough. The house is connected to the public pipes.')
    })
  }
  const panel=c.tagged('tapestry')[0]
  if(panel && f.improvements[d]<2) add('panel','Hang '+c.item(panel).name,{group:'Repairs',hours:2,cost:{[panel]:1},
    hint:'Replaces one upgrade. +1 rent unless capped. +2 trust with both tenants.'},()=>{
    f.improvements[d]++; for(const i of tenants(f,d)) liking(c,i,2)
    c.log('The stair has a new wall. On winter nights people come from as far as the Well to warm their hands in front of it.')
  })
  add('liquidate','Sell back for '+cashable(f,d)+'f',{group:'Sale',hint:'The city takes over. The next buyer gets the improvements.'},()=>{
    income(c,cashable(f,d)); f.deeds[d]=-1; f.mode[d]=0; open(f,'capital')
    c.log('You rub your name off the front of the house.')
  })
  if(f.deeds[d]===12 && !f.places[d]) add('trust','Endow the neighbourhood',{group:'Sale',
    hint:'Give up the deed forever. Both tenants gain 2 trust. No rent again on this street.'},()=>{
    f.places[d]=1; f.deeds[d]=-2; f.mode[d]=0
    for(const p of tenants(f,d)) liking(c,p,2)
    if(f.places.filter(Boolean).length>=3) c.mark('trust','Brought half the town into common hands')
    open(f,'capital')
    c.log('The tenants hold a little ceremony on the stairs. They lock the rent box and feed the key to the keeper’s cow.')
  })
}
const who=k=>k===-1?'no bid':names[rivals[k]]
export function auctionScene(c) {
  const f=c.f,a=f.auction
  return 'Auction of '+districts[a.d]+' · '+(a.round?who(a.leader)+' leads at '+a.bid+'f.':'Opening price '+(a.bid+1)+'f.')+
    ' Match or beat all three ceilings to win. At most one rival raises by a face each turn.\n'+
    rivals.map((i,k)=>names[i]+' · '+(f.trust[i]>=3 || a.spoken.includes(i) || c.done('cards:complete')?a.ceilings[k]+'f ceiling':f.pockets[i]+'f in purse')+' · '+interests[k]).join('\n')
}
function award(c,win,bid,amount) {
  const f=c.f,a=f.auction,d=a.d
  if(win) {
    pay(f,amount); f.deeds[d]=12; f.wins++
    c.log('The hammer falls at '+amount+' faces. A chalk mark appears on each of your new tenants’ front doors.')
    checkDeeds(c)
  } else if(bid>=0) {
    const i=rivals[bid]
    f.pockets[i]-=amount; f.deeds[d]=i
    liking(c,i,1)
    c.log(names[i]+' takes the street for '+amount+' faces. You receive a little bow.')
  } else c.log('For want of a bidder the street goes back to the city.')
  f.auction=null; open(f,'capital')
}
export function auction(c,add) {
  const f=c.f,a=f.auction
  for(const x of [1,3,6]) {
    const bid=a.bid+x
    add('bid'+x,'Offer '+bid+' faces',{group:'Raise',disabled:deny(f,bid),
      hint:'Pay only if you win. The first willing rival counters for 1 more.'},()=>{
      const order=[0,1,2].map(n=>(a.round+n)%3)
      const k=order.find(k=>a.ceilings[k]>bid)
      if(k===undefined) return award(c,true,-1,bid)
      a.leader=k; a.bid=bid+1; a.round++
      c.log(names[rivals[k]]+' shows one finger. '+a.bid+' faces.')
    })
  }
  rivals.forEach((i,k)=>{
    if(a.spoken.includes(i) || a.leader===k) return
    const friend=f.trust[i]>=3
    add('nudge'+i,(friend?'Call in a favour from ':'Lean on ')+names[i],{group:'Side room',
      hint:friend?(i===1 && f.paths[1]===1?'−1 trust. Gus will withdraw.':'−1 trust. Lower ceiling by 8.'):'Spend 1 confidence and lose 1 trust. Lower ceiling by 12. They bid harder at future sales.',
      disabled:friend||f.tips[i]?'':'Need a signature or a confidence'},()=>{
      a.spoken.push(i)
      if(!friend) {f.tips[i]--;f.rifts[k]++}
      liking(c,i,-1); a.ceilings[k]=friend&&i===1&&f.paths[1]===1?0:Math.max(0,a.ceilings[k]-(friend?8:12))
      c.log((friend?names[i]+' folds the bidding slip and writes a smaller number on the back.':names[i]+' asks you very quietly to keep your voice down.')+
        (a.ceilings[k]?' New ceiling · '+a.ceilings[k]+' faces.':' Out of the bidding.'))
    })
  })
  add('fold','Stand aside',{group:'Raise',hint:'The leading bidder wins. Without a bid the highest willing rival takes it at reserve.'},()=>{
    if(a.leader>=0) award(c,false,a.leader,a.bid)
    else {
      const best=Math.max(...a.ceilings)
      award(c,false,best>a.bid?a.ceilings.indexOf(best):-1,a.bid+1)
    }
  })
}
