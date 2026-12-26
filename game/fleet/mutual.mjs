// Two different risks. Policies on your own carriers settle in clock.mjs.
// Here you can stand surety for somebody else. Funds in reserve are separate
// from both the dispatch balance and personal cash. Rates close at midnight.
import {weather} from '../weather/climate.mjs'
import {centre,date,worksAt,link,reach,paved,neighbours,name,driver,total,zone,weatherText} from './land.mjs'
import {wallet,post} from './clock.mjs'
import {menu,change} from './ui.mjs'
import {ally,grudge,study,influence,fingers} from '../heist/ledger.mjs'

const risks=[
 ['green','market','A trousseau for a second marriage',9,'Her daughters are carrying the good china in their laps on the coach behind the cart.'],
 ['quay','free','A tally of survey instruments',14,'One instrument is already broken. There is a neat hole in the wooden box to show you which one.'],
 ['fen','under','The wages of the lamp fishers',20,'The ferry runs into a cave at the far end of the reach. On most days a boy with a lantern leads it to the right landing.'],
 ['ruin','glass','The bride windows for a hall',17,'Four panes in straw. The painter has left the faces blank until he can see the lady who bought them.'],
 ['ink','still','Seven burial chests',12,'By law the lids have to be pinned open when the barge goes through a customs gate. The relatives cordially dislike this law.'],
 ['high','frost','A team of red cattle',24,'The older cattle know the track. One cow, new to this work, makes a run for any daylight she can see through the snow.'],
 ['jade','sun','One hundred little looms',21,'A whole winter of piecework if the line makes the gate in time. The women have agreed to repair small losses themselves.'],
 ['fell','red','A basket of cut peat samples',11,'The surveyor has added together the costs of hiring nine local men to find the right bog. The peat itself is worth a ha’penny.'],
 ['court','free','A brass door on two wheels',18,'One wheel is visibly smaller. The carter makes up the difference by circling the fountain once or twice on the way out.'],
 ['brass','spire','The company’s account books',26,'Nobody at the company admits the books are worth a farthing. They are willing to pay a very high premium.'],
 ['vine','orchard','First grafts of an early pear',16,'The grower has marked the cloth with the name of a castle that stood on the site until the first fire.'],
 ['mine','pass','The waterman’s diving dress',14,'Two boots full of lead stand on the scales. The left one would pull a full-grown man down on its own.']
]
export const surety=()=>({bond:null,choice:-1,stamp:-1,written:0,good:0,denied:0,profit:0,anger:0,care:false})
function sheet(c,i){
 const f=c.f,[from,to,title,amount,note]=risks[i],day=c.day
 const starts=c.hour+(24-c.time)+1+(i*7+day)%9
 const w=weather(c,to,starts),bad=Number(w.wet)+Number(w.storm)+Number(w.fog)
 const risk=Math.max(1,2+bad*2+Number(['glass','frost','under','red'].includes(to))*2-
    Math.min(2,paved(c,from,to))-Number(worksAt(c,'signal',to)>0)-Number(f.convoy))
 const pay=Math.ceil(amount*(0.13+risk/15))
 return {from,to,title,amount,note,starts,due:starts+3+bad,risk,pay,kind:w.kind,guide:false,alt:false,wide:false,spy:false}
}
const quoteText=(c,q)=>[q.title+' · '+centre(c,q.from)+' → '+centre(c,q.to)+'. '+q.note,
    'Leaves '+date(q.starts)+' in '+q.kind+' · Return '+date(q.due)+'. Risk '+q.risk+'/12. Premium '+q.pay+'. Reserve '+q.amount+' coin.',
    'One claim per day. You can send support before departure. Receipts stay in the company purse.'].join('\n\n')
const open=c=>c.f.under.bond
const settlement=(c,x,retained,word,h=c.hour)=>{
 const f=c.f,s=f.under
 f.cash+=retained
 wallet(f,x.pay)
 if(x.amount>retained)f.spent+=x.amount-retained
 s.profit+=x.pay-x.amount+retained
 s.bond=null;s.choice=-1
 post(f,word+' · net '+(x.pay-x.amount+retained),h)
 if(s.good>=3&&c.mark('mutual','Honoured three outside policies')){
   c.give('fleetLedgers')
   c.log('The Mutual sends you a little folded set of rate tables. Somebody has struck out the printed rate for schoolchildren and written NOTHING alongside it.')
 }
}
export function advance(c,from,to){
 const f=c.f,s=f.under,x=s.bond
 if(!x||x.due>to||x.loss)return
 let draw=(c.state.seed+x.starts*43+x.amount*17)%811
 draw=(draw*487+139)%811
 if((draw%12)>=x.risk){
   s.good++
   settlement(c,x,x.amount,'Insured load through',x.due)
 }else{
   x.loss=draw%3===0?'missing':draw%3===1?'damaged':'late'
   x.cause=x.loss==='missing'?'A passenger saw the driver put the brake on and go back alone. The wagon went forward without him.':
     x.loss==='late'?'The horses had gone eight hours without water. Their driver stopped for a drink and gave the animals their turn first.':
     'The goods arrived almost whole. Under the damaged packing a new set of straps had been substituted for the old.'
   x.claim=x.loss==='missing'?x.amount:Math.ceil(x.amount/2)
   post(f,'Claim pending · '+x.title+' · '+x.claim+' coin',x.due)
   if(f.notices)c.log('An insurance claim has arrived. Decide it at any carrier office.')
 }
}
const offers=c=>[0,1,2].map(n=>(c.day*3+n)%risks.length)
export function suretyScene(c){
 const s=c.f.under,x=s.bond
 const line='Policies '+s.written+' · Honoured '+s.good+' · Refused '+s.denied+' · Net '+s.profit+'.'
 if(!x)return line+' '+(s.stamp===c.day?'Fresh business at midnight.':!offers(c).includes(s.choice)?'Choose one of today’s three requests. Only commercial coin goes into reserve. An unsettled claim blocks new business.':quoteText(c,sheet(c,s.choice)))
 return [line,quoteText(c,x),x.loss?'Claim · '+x.loss+' · '+x.claim+' coin. '+x.cause:x.guide?'A guide is on the way.':'The reserve is locked.'].join('\n\n')
}
export function suretyActions(c,add){
 const f=c.f,s=f.under,x=s.bond,group='Underwriting'
 if(!x){
   if(s.stamp===c.day){
      add('tomorrow','Stay until the next book opens',{group,scheduled:true,hours:24-c.time},()=>c.log('You settle in for the night with a bowl of soup and a stack of letters.'))
      return
   }
   const today=offers(c)
   today.forEach(i=>{
     const q=sheet(c,i)
     if(s.choice!==i)add('bid'+i,q.title,{group,hours:0,hint:'Risk '+q.risk+'/12. Reserve '+q.amount+' to earn '+q.pay+'.'},()=>{
       s.choice=i
       c.log(q.note)
     })
   })
   if(today.includes(s.choice)){
     const q=sheet(c,s.choice)
     add('write','Write this policy',{group,hours:0,hint:'Lock '+q.amount+' coin until the return or your ruling on a claim.',disabled:f.cash<q.amount?'Insufficient company funds.':undefined},()=>{
       f.cash-=q.amount
       s.written++;s.stamp=c.day;s.bond=q
       c.log('Your stamp goes on the back of the policy. The driver carries the other half.')
     })
   }
   return
 }
 if(!x.loss){
   if(c.hour<x.starts&&!x.guide){
     const cost=c.trait('sight')>=2||c.rank('wild')>=4||c.done('atlas:finish')?0:2
     add('guide','Hire a route guide',{group,hours:0,hint:'Reduce risk by 3. '+cost+' company coin. Sight 2, wild 4 or the surveyor’s chain waives the fee.',disabled:f.cash<cost?'Not enough company funds.':undefined},()=>{
       wallet(f,-cost);s.profit-=cost
       x.risk=Math.max(0,x.risk-3);x.guide=true
       c.log('The guide asks which horses are blind on one side before he chooses the order of march.')
     })
   }
   if(c.hour<x.starts&&!x.alt&&study(c)>=3)add('rider','Insert a delay rider',{group,hint:'Lore + focus 3. Gives up 2 premium to reduce risk by 2.'},()=>{
     x.alt=true;x.risk=Math.max(0,x.risk-2);x.pay=Math.max(0,x.pay-2)
     c.log('The company will wait through a bad tide before demanding the load.')
   })
   add('until','Wait for the return',{group,scheduled:true,hours:x.due-c.hour},()=>c.log('You keep the box locked until a runner arrives from the far end.'))
   return
 }
 add('honour','Pay the claim in full',{group,hint:'Return the unused reserve and collect the premium. +2 goodwill.'},()=>{
   s.good++;f.friends+=2
   settlement(c,x,x.amount-x.claim,'Indemnity paid')
   c.log('The receipt is signed in the unsteady hand of a man who had expected to argue all day.')
   c.xp('heart',2)
 })
 if(influence(c)>=4||c.done('bar:admitted')||ally(c,2))add('adjust','Find a second surety',{group,hint:'Heart + speech 4, legal admission or Selve. Split the charge with a second house. They keep half the premium.'},()=>{
   x.pay=Math.floor(x.pay/2);s.good++
   settlement(c,x,x.amount-Math.ceil(x.claim/2),'Shared indemnity')
   c.log('Two seals go on the same page with a piece of folded cloth between them so the colours won’t run.')
 })
 add('refuse','Refuse for breach of the route',{group,hint:'Keep the reserve and premium. +3 opposition, +1 heat. Future claims may reach the road committee.'},()=>{
   s.denied++;f.revolt+=3;f.heat=Math.min(10,f.heat+1)
   settlement(c,x,x.amount,'Claim rejected')
   c.log('The driver puts his thumb over a smear of dirt on the sleeve of his coat before he takes the letter. He reads it once, turns it over and sits down on the step.')
 })
}
