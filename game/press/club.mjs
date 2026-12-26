// A coupon is one issue's promise to readers. They pay the first unit up front,
// at a yard bid locked for all three. Goods go straight to the subscribers.
// The next run of this title closes the book, even if the editor took a bribe.
import {inspect,transfer} from '../exchange/local.mjs'
import {sects} from '../archive/nine.mjs'

const plans={
  lash:{
    yard:'free',goods:['cloth','exFelt'],
    offer:'A seamstress wants the three shifts to buy from the same bolt. “You know how much cloth there is in the turnings of three separate skirts? Enough for my son.”',
    kept:'The little boy turns slowly in the middle of the pavement until the women have seen both sides of his new trousers.',
    broken:'Three girls in their shifts are selling your coupons for pins. At each sale they sing out the name at the foot of the paper.'
  },
  jack:{
    yard:'brass',goods:['oil','exCoke'],
    offer:'The old Horse have taken a room above a butcher’s. They want evening fuel. “A penny each, and he’s promised to let us thaw our feet.”',
    kept:'Someone has chalked a little square on the wall for each pair of boots. Under the last square it says PRESS.',
    broken:'The butcher tips a bucket into the gutter. A hundred wet scraps of your paper slide towards the drain. “They tried to burn it. They’d have had the place down.”'
  },
  rise:{
    yard:'free',goods:['bread','exCheese'],
    offer:'Three old clerks have put their dinners into a company. “It’s only a small sum,” says the treasurer, “but you should see the books.”',
    kept:'The clerks put the extra crumbs into a reserve fund. At the end of the meeting the treasurer goes out to feed the ducks.',
    broken:'Between the closing prices and the marriages a column appears headed BAD DEBTS. Your house stands alone at the head of it. The clerks have paid a week in advance.'
  }
}
const group='Readers’ buying club'
export const unpaid=d=>d?.club?.state==='due'
const bill=(c,b)=>'3 '+c.item(b.key).name

export function coupons(c,add,s,d){
  if(d.club||!c.state.flags.exchange?.open)return
  const {yard,goods,offer}=plans[s]
  const market=c.place(yard).name,town=c.place(sects[s].place).name
  for(const key of goods){
    const quote=inspect(c.state,yard,key,1,'sell')
    const price=-quote.cost
    add('club'+key,'Print coupons for 3 '+c.item(key).name,{
      group,cost:{exPaper:1},disabled:quote.error,
      hint:quote.error?market+' has no bid.':market+' bid · '+price+' coin now, '+2*price+' more and a route on delivery in '+town+'. Once per title. Next run here forfeits undelivered coupons for −2 routes, −1 trust and +2 heat.'
    },()=>{
      d.club={key,price,state:'due'}
      c.give('coin',price)
      c.log(offer+'\n\nEach coupon bears a little picture of an open hand. '+price+' coin in advance. Take '+bill(c,d.club)+' to '+town+' before the next run against '+sects[s].paper+'. They will pay the other '+2*price+' coin even if the price falls.')
    })
  }
}

export function redeem(c,add,s,d){
  if(!unpaid(d)||sects[s].place!==c.at)return
  const b=d.club
  const pay=()=>{
    b.state='kept'
    c.give('coin',2*b.price)
    d.stake=Math.min(7,d.stake+1)
    c.f.trust=Math.min(6,c.f.trust+1)
    c.log(plans[s].kept+'\n\nReceived '+2*b.price+' coin. '+sects[s].paper+' · '+d.stake+'/7 routes. Trust '+c.f.trust+'/6.')
  }
  const hint=2*b.price+' coin, +1 route against '+sects[s].paper+' and +1 trust.'
  add('redeem'+s,'Honour the coupons from your bag',{group,cost:{[b.key]:3},hint},pay)
  if(!inspect(c.state,c.at,b.key,3,'withdraw').error){
    add('release'+s,'Release '+bill(c,b)+' from your warehouse',{group,hint},()=>{
      transfer(c.state,c.at,b.key,3,'withdraw')
      pay()
    })
  }
}

export function promises(c){
  return Object.entries(c.f.divisions).filter(([,d])=>unpaid(d)).map(([s,d])=>
    'Take '+bill(c,d.club)+' to '+c.place(sects[s].place).name+' before the next run against '+sects[s].paper+'.'
  ).join(' ')
}

// Keep the fulfilment or default beside the actual extra in the archives.
export function receipt(c,s,d){
  const b=d.club
  if(!b||b.state==='filed')return ''
  const broken=unpaid(d)
  b.state='filed'
  return '\n\n'+group+' · '+bill(c,b)+(broken?' unpaid. The sellers drop two routes. Trust −1. Heat +2.':' delivered. ')+
    '\n'+(broken?plans[s].broken:plans[s].kept)
}
