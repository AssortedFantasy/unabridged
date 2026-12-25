import {extra,fish,stalk,counter,strikeBack,watch} from './depth.mjs'
import {buyout,contracts,seat,book,markName,join,balance,means,free,collateral,num,inputs,valueInput,record,say,
  next,sign,cap,exposure,maintenance,need,intrinsic,series,reference,draw,sample,portName,short,company,yard} from './model.mjs'
import {disturbance} from '../exchange/world.mjs'

const moves=[
  ['The buyer at the trough leaves his cane across three empty chairs.','First bids are up before he takes his gloves off.'],
  ['The inspection boat is selling back its tar.','The tide has pulled another bottom off a ship.'],
  ['The west shaft is paying ore again.','The night superintendent sends a casualty slip instead of a return.'],
  ['A notice on the well says the upper floors can wait.','A lamp swings on the scaffold in the night. Another shift.'],
  ['Three breeders settle their debts in kind.','An early shear left two hundred dead in the cold.'],
  ['A cart has tested the ice. The rest are crossing now.','I can see the fires going out on the high road.'],
  ['A dressmaker cuts a sample bale and finds the centre still white.','They are laying a blue carpet the whole way up the stairs.'],
  ['The wreckers bring in a chest of working movements.','The sailing lists go up. Every cabin needs a new clock.']
]
const fee=(c,n,v=seat(c))=>Math.max(0,Math.ceil(n/12)+means(c).fee-Number(c.job==='barter'))+extra(v,n)
const quantity=(c,add)=>{
  const f=c.f
  add('size','Set contracts · '+f.qty,{hours:0,group:'Ticket',input:inputs('Units from 1 to 10,000',f.qty),hint:'Used for futures, warrants and physical orders. Paper volume above 10,000 needs several tickets.'},answer=>{
    const q=valueInput(answer,10000)
    if(q){f.qty=q;c.log('The dealer repeats '+q+' contracts.')}
    else c.log('“Whole contracts only, up to ten thousand on the slip.”')
  })
}
export const side=n=>n>0?'long':n<0?'short':'flat'
const oldShock=v=>v.last?' '+sign(v.last):' ±0'
export const fixing=v=>v.mark+oldShock(v)
export const pos=v=>v.owned?side(v.owned)+' '+num(Math.abs(v.owned)):'flat'
function phase(f){
  const a=sample(f,21)-10
  return a===0?'even':a>0?'buyers':'sellers'
}
export function boardText(c){
  const f=c.f, [p,,news]=disturbance(yard(c),yard(c).day+1)
  return 'Next fixing in '+next(c)+'h. Marks move in coins. A rise of 3 pays 3 per long and costs 3 per short. Gains and losses hit the floor balance at every bell.'+
    '\n'+(c.job==='oracle'?'Bones · next common shock favours '+phase(f)+'. ':'')+
    (c.past==='chart'?'Tomorrow · '+portName(p)+' · '+news:'')+
    '\n'+contracts.map(({i,label},n)=>{
      const v=f.lines[i]
      return join([label,fixing(v),v.owned?pos(v):'',v.stack?v.stack+' held':'',v.whisper?'reported '+sign(v.whisper):''])
    }).join('\n')
}
export function board(c,add){
  const f=c.f
  for(const {i,title,p,k} of contracts)add('ticker'+i,title+' · '+fixing(f.lines[i]),{hours:0,group:'Fixings',hint:short(k)+' in '+portName(p)+'. '+pos(f.lines[i])+'.'},()=>{
    f.which=i;f.page='ticker';c.log(contracts[i].info)
  })
}
export function tickerText(c){
  const f=c.f,v=seat(c),{i,p,k,title}=book(c),ref=reference(c,i)
  const now=yard(c).loads.filter(l=>l.to===p&&l.key===k&&l.eta<=f.next).reduce((n,q)=>n+q.n,0)
  const sensitivity=v.owned?' · a 5 point rise '+sign(5*v.owned):''
  return title+' · '+short(k)+' at '+portName(p)+' · '+fixing(v)+'\n'+series(v)+'\n'+
    'Wholesale stock '+ref.on+' / target '+ref.goal+' · inbound '+ref.inbound+(c.job==='wolf'?' ('+now+' by next bell)':'')+
    ' · bid '+ref.bid+' · physical reference '+ref.anchor+'.\n'+
    (c.rank('lore')>=3?'Reference pulls roughly one third of the gap each bell. Prior move carries '+sign(Math.trunc(v.last/4))+' into the next fixing. ':'')+
    (v.whisper?'Unsettled reports '+sign(v.whisper)+'. ':'')+
    (v.hit?'Countermove '+sign(v.hit)+' at the next bell. ':'')+
    '\n\n'+pos(v)+(v.owned?' · open gain '+sign(v.total)+' · stop '+(v.stop||'off')+' · take '+(v.take||'off'):'')+sensitivity+
    '\nTicket '+num(f.qty)+' × '+v.mark+' = '+num(f.qty*v.mark)+' · margin rate 1/'+f.ratio+' · free '+num(free(f))+
    '\nPaper dealt this bell '+num(v.volume)+' · above 30 pays a rising block charge. '+(v.watch?watch(v)+' '+v.watch.risk+'% chance.':'Rivals notice net exposure of '+fish(c)+' units.')+
    '\nOrders execute at this print. Stops close at the first qualifying later print. They cannot cap a gap.'
}
function valid(c,v,n){
  const f=c.f
  if(v.owned*n<0)return 'Close the opposite position first'
  if(Math.abs(v.owned+n)>1000000)return 'Million-unit line limit'
  const amount=fee(c,Math.abs(n),v)
  const margin=Math.ceil((exposure(f)+Math.abs(n)*v.mark)/f.ratio)-Math.ceil(exposure(f)/f.ratio)
  if(f.cash<amount)return 'Need '+amount+' cash for the slip'
  if(free(f)<amount+margin)return 'Need '+num(margin+amount)+' free including fees'
  return ''
}
function take(c,i,n){
  const f=c.f,v=f.lines[i]
  const charge=fee(c,Math.abs(n),v)
  if(!v.owned){v.total=0;v.basis=v.mark}
  v.owned+=n; v.volume+=Math.abs(n); stalk(c,i)
  f.cash-=charge;f.fees+=charge; f.activity+=Math.abs(n)*v.mark
  say(c,markName(i)+' · '+pos(v)+' at '+v.mark+' · ticket −'+charge+'.')
}
function close(c,i,n,why){
  const f=c.f,v=f.lines[i]
  const charge=fee(c,n,v)
  f.fees+=charge;f.cash-=charge
  v.volume+=n;v.owned-=Math.sign(v.owned)*n
  if(!v.owned){v.stop=0;v.take=0;v.basis=0}
  say(c,why+' · '+n+' '+markName(i)+' off at '+v.mark+' · fee '+charge+'.')
}
function conditions(c,add){
  const f=c.f,v=seat(c),group='Exit orders'
  if(!v.owned)return
  for(const [key,label] of [['stop','Stop'],['take','Take profit']]){
    const direction=(key==='stop'?-1:1)*Math.sign(v.owned)
    add(key,label+' at a mark',{hours:0,group,input:inputs('Trigger '+(direction===1?'above ':'below ')+v.mark,Math.max(1,v.mark+direction*6)),hint:'Exit the entire line on the first print at or through this mark. Regular ticket fee.'},answer=>{
      const n=valueInput(answer,10000)
      if(!n||direction*(n-v.mark)<=0){c.log('The trigger is on the wrong side of the print.');return}
      v[key]=n;c.log(label+' set at '+n+'.')
    })
  }
  if(v.stop||v.take)add('remove','Cancel exits',{group,hours:0},()=>{v.stop=0;v.take=0;c.log('You tear up the red and green slips.')})
}
export function ticker(c,add){
  const f=c.f,v=seat(c),i=f.which
  quantity(c,add)
  for(const [key,label,s] of [['long','Buy long',1],['short','Sell short',-1]])if(v.owned*s>=0){
    const n=s*f.qty
    add(key,label+' · '+num(f.qty),{hours:0,group:'Ticket',hint:'Ticket fee '+fee(c,f.qty)+'. Add '+num(Math.ceil(f.qty*v.mark/f.ratio))+' margin. No expiry.',disabled:valid(c,v,n)},()=>take(c,i,n))
  }
  if(v.owned){
    const total=Math.abs(v.owned)
    for(const n of new Set([Math.min(total,f.qty),total]))add(n===total?'close':'reduce','Close '+num(n),{hours:0,group:'Ticket',hint:'Already marked to cash. Ticket fee '+fee(c,n)+'.'},()=>close(c,i,n,'Closed'))
  }
  conditions(c,add)
  counter(c,add)
  for(const [key,label] of [['bids','Leave a resting order'],['warrants','Trade warrants'],['stock','Corner physical stock'],['rumour','Deal in bad paper'],['board','Other fixings']]){
    add(key,label,{hours:0,group:'Other desks'},()=>{
      f.page=key;c.log(['A stack of slips held down with a piece of lead.','The dealer brings the strikes up to the print.','You ask the runner how much of this stuff is real.','“Keep it down. I have a customer on the other side of that partition.”','The boy with the pole pushes a fresh row of figures into place.'][['bids','warrants','stock','rumour','board'].indexOf(key)])
    })
  }
}
export function bidText(c){
  const f=c.f,v=seat(c)
  return book(c).title+' · '+v.mark+'. Conditional entries execute after stops, before a margin test. No deposit. A ticket that cannot be financed lapses. Unfilled tickets expire in four bells.\n\n'+
    (f.bids.map(b=>markName(b.i)+' '+side(b.n)+' '+Math.abs(b.n)+' at '+(b.above?'≥':'≤')+b.point+' · '+(b.expiry-f.turn)+' bells').join('\n')||'No orders.')
}
export function bids(c,add){
  const f=c.f,v=seat(c)
  quantity(c,add)
  for(const direction of [1,-1])for(const sense of [1,-1]){
    const above=sense===1,n=f.qty*direction
    add('condition'+(direction===1?'L':'S')+(above?'u':'d'),side(n)+' '+Math.abs(n)+' on a '+(above?'rise':'fall'),{
      group:'Resting orders',hours:0,disabled:f.bids.length>=6?'Six orders pending':'',input:inputs('Trigger '+(above?'above ':'below ')+v.mark,Math.max(1,v.mark+sense*4))
    },answer=>{
      const point=valueInput(answer,10000)
      if(!point||(point-v.mark)*sense<=0){c.log('“Put it on the other side.”');return}
      f.bids.push({i:f.which,n,point,above,expiry:f.turn+4})
      c.log('The lead weight goes back on. There is no guarantee of a fill.')
    })
  }
  f.bids.forEach((b,j)=>add('revoke'+j,'Cancel '+markName(b.i)+' '+side(b.n)+' at '+b.point+' · '+(j+1),{hours:0,group:'Live orders'},()=>{
    f.bids.splice(j,1);c.log('The order comes out of the pile.')
  }))
}
export function warrant(f,i,direction){
  const line=f.lines[i],risk=Math.abs(line.last)
  const strike=Math.max(2,line.mark+direction*f.distance)
  const offer=Math.max(1,Math.ceil(line.mark*0.07+risk*0.17+f.length*0.6-f.distance*0.28))
  return {i,strike,direction,offer,expiry:f.turn+f.length}
}
const ticket=w=>join([markName(w.i),w.direction>0?'call':'put',w.strike,w.n>0?'own '+w.n:'wrote '+Math.abs(w.n)])
export function warrantText(c){
  const f=c.f
  return markName(f.which)+' · '+seat(c).mark+' · '+f.length+' bells · strike distance '+f.distance+
    '\nCalls pay the rise above strike. Puts pay the fall below strike. The buyer pays now. The writer collects now and owes the whole move at expiry. Writers must post 26% of strike and cover current liability. Buyers get no margin credit.'+
    '\n\n'+(f.options.map(w=>ticket(w)+' · due in '+(w.expiry-f.turn)+' · intrinsic '+sign(w.n*intrinsic(w,f.lines[w.i]))).join('\n')||'No open warrants.')
}
export function warrants(c,add){
  const f=c.f,v=seat(c)
  quantity(c,add)
  add('length',f.length===2?'Four bells':'Two bells',{hours:0,group:'Ticket'},()=>{
    f.length=f.length===2?4:2;c.log('Maturity in '+f.length+' bells.')
  })
  add('distance',f.distance?'At the money':'Eight points out',{hours:0,group:'Ticket'},()=>{
    f.distance=f.distance?0:8;c.log('New strikes move with the print. Old ones stand.')
  })
  for(const [key,dir] of [['call',1],['put',-1]])for(const s of [1,-1]){
    const w=warrant(f,f.which,dir),n=s*f.qty,charge=(s>0?w.offer:Math.max(1,w.offer-2))*n
    const bulk=extra(v,Math.abs(n)),reserve=s>0?0:Math.ceil(Math.abs(n)*w.strike*0.26)
    const full=f.options.length>=(c.job==='folio'?7:6)
    add((s>0?'buy':'write')+key,(s>0?'Buy ':'Write ')+f.qty+' '+key+' at '+w.strike,{
      group:'New warrants',hours:0,hint:(s>0?'Pay ':'Receive ')+Math.abs(charge)+' now. Additional block charge '+bulk+'.'+(reserve?' Post '+reserve+' margin. Unlimited call loss.':' No further liability.'),
      disabled:full?'No room on the sheet':charge+bulk>f.cash?'Not enough cash':charge+bulk+reserve>free(f)?'Insufficient margin':''
    },()=>{
      f.options.push({...w,n,premium:charge,length:f.length})
      f.cash-=charge+bulk; f.fees+=bulk;v.volume+=Math.abs(n);stalk(c,f.which)
      say(c,(s>0?'Bought ':'Wrote ')+key+' · cash '+sign(-charge-bulk)+' · strike '+w.strike+'.')
    })
  }
  for(const [j,w] of f.options.entries()){

    const price=buyout(c,w)
    add('exercise'+j,'Close '+ticket(w)+' · '+(j+1),{group:'Open warrants',hours:0,disabled:f.cash+price<0?'Need cash to cover':'',
      hint:'Cash change '+sign(price)+'. Buyers surrender time value. Writers pay the desk to assume remaining risk.'},()=>{
      f.cash+=price;f.options.splice(j,1)
      say(c,'Closed '+ticket(w)+' · cash '+sign(price)+'.')
    })
  }
}
function contingent(c){
  const f=c.f
  const orders=f.bids;f.bids=[]
  for(const b of orders){
    const v=f.lines[b.i]
    if(b.above?v.mark>=b.point:v.mark<=b.point){
      const error=valid(c,v,b.n)
      if(error)record(f,'Rejected '+markName(b.i)+' · '+error+'.')
      else take(c,b.i,b.n)
    }else if(f.turn<b.expiry)f.bids.push(b)
    else record(f,'Lapsed '+markName(b.i)+' at '+b.point+'.')
  }
}
export function strike(c){
  const f=c.f
  const common=draw(f,21)-10
  let net=0
  for(const {i,base} of contracts){
    const v=f.lines[i]
    const current=v.mark
    const ref=reference(c,i)
    const origin=Math.trunc((ref.anchor-current)*0.34)
    const random=Math.round(((draw(f,21)-10)+common*0.45)*(base/70))
    const swing=draw(f,14)===0?(draw(f,2)?1:-1)*Math.ceil(base*0.34):0
    const carry=Math.trunc(v.last/4)
    const rumour=v.whisper
    const cartel=v.stack>=Math.max(2,ref.goal-(c.job==='join'?2:0))&&ref.on<2?Math.min(16,v.stack*2):0
    const step=origin+random+swing+carry+rumour+cartel+v.hit+strikeBack(c,i)
    v.volume=0
    v.mark=cap(current+step,3,5*base)
    v.trend=origin||0; v.last=v.mark-current
    v.hit=rumour?-Math.trunc(rumour*0.8):0; v.whisper=0
    v.ticks.push(v.mark)
    if(v.ticks.length>8)v.ticks.shift()
    if(swing)record(f,markName(i)+' '+sign(swing)+' · '+moves[i][swing>0?1:0])
    if(v.owned){
      const gain=v.owned*v.last
      f.cash+=gain;net+=gain; v.total+=gain
      if(gain>f.high){f.high=gain;f.instrument=i}
      if(gain<f.low)f.low=gain
      const d=Math.sign(v.owned)
      if(v.stop&&(v.mark-v.stop)*d<=0)close(c,i,Math.abs(v.owned),'Stop')
      else if(v.take&&(v.mark-v.take)*d>=0)close(c,i,Math.abs(v.owned),'Profit order')
    }
  }
  f.variation=net
  if(net)record(f,'Variation '+sign(net)+' · cash '+num(f.cash)+'.')
  const keep=[]
  for(const w of f.options){
    if(w.expiry>f.turn){keep.push(w);continue}
    const amount=w.n*intrinsic(w,f.lines[w.i])
    f.cash+=amount
    record(f,'Expired · '+ticket(w)+' · '+sign(amount)+'.')
    if(amount-w.premium>100)c.mark('option','Cleared a hundred on one warrant ticket')
  }
  f.options=keep
  contingent(c)
}
