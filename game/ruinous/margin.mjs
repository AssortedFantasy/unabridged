import {buyout,hour,inputs,num,valueInput,company,draw,choose,record,say,join,sign,free,cap,stake,recovery,need,maintenance,means,exposure,collateral,drawable,shares,active,balance,paperValue,identity,origin,collar,contracts,short,portName,ports,prices,intrinsic,groups,yard} from './model.mjs'
import {restore} from './pledges.mjs'

export function terms(c){
  const f=c.f,b=means(c)
  const cover=Math.min(1000000,Math.floor(stake(f)*1.4)+Math.floor(shares(f)/2))
  const term=8+(b.tier>=3?4:0)+(c.job==='bear'?1:0)
  const grace=b.tier>=3?1:0
  return {limit:b.line+cover,term,grace,rate:b.rate}
}
export function admission(c){
  const f=c.f,x=means(c),t=terms(c)
  return '“'+x.voice+'”\n\n'+company(c)+' · '+identity(c)+' · assessed '+x.name+' · '+num(x.real)+' liquid · '+x.works+' workplaces.'+
    '\n“'+origin(c)[0]+'” '+origin(c)[1]+' '+collar(c)+
    '\n\nNew credit '+num(t.limit)+' · '+t.rate+'% per four bells · '+t.term+' bells to pay · maximum '+x.max+'× · '+(t.grace?'one bell of margin grace':'no margin grace')+'.'
}
export const notice='Personal liability. Every 6 game hours, even away, losses are paid in cash. A breach closes everything. The house can keep your floor funds, all pledged property and every coin in your bag. Two thirds of subsequent coin gains, rounded up, go to any unpaid balance. Default permanently worsens terms. It will never take unpledged workplaces, inventory, company money or other adventures’ stores. A pledge explicitly moves the named property into custody. Leaving the floor does not suspend settlement.'
export function enter(c,add){
  const f=c.f
  if(!f.read){
    add('read','Read the seizure clause',{hours:0},()=>{
      f.read=true;c.log(notice)
    })
    return
  }
  add('sign','Sign with full personal liability',{hours:0,hint:notice},()=>{
    f.read=false; f.on=true; f.page='main'
    if(!f.started){
      f.started=true;f.roll=(c.state.seed^0x5617ac31)>>>0
      for(const v of f.lines)v.ticks=[v.mark]
    }
    f.ratio=Math.min(4,means(c).max)
    f.next=(Math.floor(c.hour/6)+1)*6
    c.log('“I have written down the hour. If you are here at the next stroke I’ll tell you what you own.”')
  })
}
const fraction=n=>Math.ceil(n*2/3)
export function collect(c,a,prev){
  const f=c.f
  if(!f.on||!f.arrears||!prev.flags.ruinous.arrears)return
  const gain=c.count('coin')-(prev.bag.coin||0)
  if(gain<=0)return
  const n=Math.min(f.arrears,fraction(gain))
  c.take('coin',n); f.arrears-=n; f.paid+=n
  c.log('Attachment −'+num(n)+'. '+num(f.arrears)+' still due.')
}
const payment=f=>Math.ceil(f.note*f.rate/100)
function rates(c){
  const f=c.f
  return 'House assessment · '+means(c).name+' · personal cash '+num(c.count('coin'))+' · floor '+num(f.cash)+' · free margin '+num(free(f))+
    '\nWithdrawal limit '+num(drawable(f))+' after loan and margin reserve. Transfers take no time.'+
    (f.note?'\nNote '+num(f.note)+' · interest '+num(payment(f))+' every four bells · next charge in '+f.coupon+' · due '+hour(f.next+(f.term-1)*6)+'.':'')
}
export function cashText(c){
  const f=c.f,t=terms(c)
  return rates(c)+'\n\n'+(f.note?'Maturity draws the entire note from the floor in one payment. A shortage triggers compulsory sale.': 'One note at a time. Limit '+num(t.limit)+' · '+t.rate+'% of principal every four bells, rounded up · due in '+t.term+' bells. Interest is taken before repayment at a bell. No interest refund.')+
    '\n\n'+(f.liens.length?'In custody · '+f.liens.map(x=>x.label+' ('+x.value+')').join(', ')+'.':'No property pledged.')+' All cash and pledged value count toward margin. An unsecured advance adds cash and a matching debt.'
}
const button=(add,key,label,n,run,opts={})=>add(key,label,{group:'Cash window',hours:0,input:inputs('Amount',n),...opts},run)
export function cash(c,add){
  const f=c.f,x=means(c),t=terms(c),pocket=c.count('coin')
  const invalid=()=>c.log('“Positive whole coins, within the figure on the slip. Read it back to me.”')
  if(pocket)button(add,'put','Deposit from bag',Math.min(pocket,999999999),answer=>{
    const n=valueInput(answer,pocket); if(!n)return invalid()
    c.take('coin',n);f.cash+=n;f.deposits+=n;say(c,'In '+num(n)+' · cash '+num(f.cash)+'.')
  })
  if(drawable(f))button(add,'draw','Withdraw to bag',Math.min(drawable(f),999999999),answer=>{
    const n=valueInput(answer,drawable(f));if(!n)return invalid()
    f.cash-=n;f.withdrawn+=n;c.give('coin',n);say(c,'Out '+num(n)+' · cash '+num(f.cash)+'.')
  })
  if(!f.note){
    button(add,'loan','Borrow on a demand note',t.limit,answer=>{
      const n=valueInput(answer,t.limit);if(!n)return invalid()
      f.note=n; f.cash+=n; f.rate=t.rate;f.term=t.term;f.coupon=c.job==='bear'?5:4;f.renewed=false
      say(c,'Advance '+num(n)+'. I take '+num(payment(f))+' in '+f.coupon+' bells and every four thereafter. I collect the principal in '+t.term+'.')
    },{group:'Credit',hint:'Liable in full. Proceeds count as margin but cannot be withdrawn. Using the whole advance leaves nothing for interest.'})
  }else{
    if(f.cash>0)button(add,'pay','Reduce the note',Math.min(f.cash,f.note),answer=>{
      const n=valueInput(answer,Math.min(f.cash,f.note));if(!n)return invalid()
      if(free(f)<n&&activePositions(f))return c.log('“Close the positions first. I cannot release the margin.”')
      f.note-=n; f.cash-=n; say(c,'Paid '+num(n)+'. Principal left '+num(f.note)+'.')
    },{group:'Credit'})
    const price=c.job==='clock'?0:Math.ceil(f.note/5)
    if(!f.renewed)add('roll','Buy four more bells · '+price,{hours:0,group:'Credit',disabled:f.cash<price||free(f)<price?'Need free cash':'',hint:'Once per note. The interest dates stay put.'},()=>{
      f.cash-=price; f.renewed=true; f.term+=4
      say(c,'“Four more. I’m not stopping the interest clock.”')
    })
  }
  for(const r of [2,4,6,8,12,16])if(r!==f.ratio&&r<=x.max)add('risk'+r,'Set margin at '+r+'×',{hours:0,group:'Gearing',disabled:exposure(f)?'Close futures first':'',hint:'Post one coin per '+r+' of exposure. Losing marks are paid at full value.'},()=>{
    f.ratio=r;c.log('The clerk puts the '+r+' stamp on the book.')
  })
}
export function liabilities(c,add){
  const f=c.f
  if(c.count('coin'))button(add,'retire','Pay arrears',Math.min(c.count('coin'),f.arrears,999999999),answer=>{
    const n=valueInput(answer,Math.min(c.count('coin'),f.arrears))
    if(!n){c.log('The clerk slides the money back.');return}
    c.take('coin',n); f.arrears-=n; f.paid+=n;say(c,'Collected '+n+' · remaining '+f.arrears+'.')
  })
  // An attachable job is available even without premises or inventory.
  add('night','Unload the meat boats',{hours:6,hint:'6 coin. The lien takes up to 4.'},()=>{
    c.give('coin',6); c.log('“I used to own two of these. Take the back end, will you?”')
  })
  const x=yard(c)
  if(x.balance>0)button(add,'sweep','Pay from company funds',Math.min(f.arrears,x.balance,999999999),answer=>{
    const n=valueInput(answer,Math.min(f.arrears,x.balance))
    if(!n){c.log('The company refuses the transfer.');return}
    x.balance-=n;f.arrears-=n;f.paid+=n;say(c,'Company payment '+n+'. Balance still due '+f.arrears+'.')
  })
}
const activePositions=f=>exposure(f)||f.options.some(w=>w.n<0)
function finishRisk(c){
  const f=c.f
  // Cash marked through the current print, so only the exit allowance on
  // futures is outstanding. Long options get intrinsic value, no time premium.
  const slippage=Math.ceil(f.lines.reduce((n,v)=>n+Math.abs(v.owned)*2,0)/(c.job==='ward'?2:1))
  let premium=0
  for(const w of f.options)premium+=buyout(c,w)
  f.cash+=premium-slippage
  for(const v of f.lines){v.owned=0;v.stop=0;v.take=0;v.basis=0}
  f.options=[]; f.bids=[]
  return {slippage,premium}
}
export function flatten(c){
  const f=c.f
  const {slippage,premium}=finishRisk(c)
  say(c,'Futures closed. Exit cost '+slippage+' · net intrinsic '+sign(premium)+'. All standing orders cancelled.')
  if(f.cash<0)hammer(c,'Closing deficit')
}
export function hammer(c,reason){
  const f=c.f, {slippage,premium}=finishRisk(c)
  const proceeds=shares(f)
  f.cash+=proceeds
  for(const v of f.trusts){
    v.stock=0; v.control=false; v.tender=null; v.policy='dividend'
  }
  let extra=0
  for(const v of f.lines){
    // Real corner stocks and outstanding physical loans are resolved against
    // the last print at half price or double price respectively.
    extra+=Math.floor(v.stack*v.mark/20)-Math.ceil(v.borrow*v.mark/5)
    v.stack=0; v.borrow=0; v.carry=0;v.call=0
  }
  for(const v of f.debts)extra+=Math.floor(v.bid/3)
  f.debts=[]
  for(const v of f.dirt)extra-=v.charge
  f.dirt=[]; f.heat=0
  f.cash+=extra-f.note;f.note=0;f.warning=false;f.renewed=false;f.page='main'
  const sold=[]
  while(f.liens.length&&f.cash<0){
    const x=f.liens.shift()
    f.cash+=recovery(x); sold.push(x.label+' for '+recovery(x)); f.lost++
  }
  for(const x of f.liens.splice(0))restore(c,x)
  let pocket=0
  if(f.cash<0){
    pocket=Math.min(-f.cash,c.count('coin'))
    if(pocket)c.take('coin',pocket)
    f.cash+=pocket
  }
  const gap=Math.max(0,-f.cash)
  if(gap||pocket||sold.length){
    f.failures++; f.arrears+=gap; f.ratio=4; f.cash=Math.max(0,f.cash)
    c.mark('default','Published in the default list')
    if(sold.length)c.mark('seized','Lost pledged property at auction')
  }
  f.calls++
  const text=reason+'. FORCED SALE. Contracts '+sign(premium-slippage)+' · shares '+proceeds+' · other lots and charges '+sign(extra)+'.'+
    (sold.length?' Sold · '+sold.join(', ')+'.':'')+(pocket?' Taken from bag '+pocket+'.':'')+
    (gap?' Outstanding '+num(gap)+'. Attachment on future earnings.':' Cash left '+num(f.cash)+'.')
  f.last=text
  say(c,text)
  c.log(gap?'“You have very little left. That does not mean you have very little left to lose.”':sold.length?'“You can bid for it when the next man goes down.”':'“I closed you at the first price I could get. I didn’t say it would be a good one.”')
}
export function settle(c){
  const f=c.f
  if(f.arrears)return
  if(f.note){
    f.term--; f.coupon--
    if(!f.coupon){
      const amount=payment(f)
      f.cash-=amount;f.interest+=amount;f.coupon=4
      record(f,'Interest −'+num(amount)+'.')
    }
    if(!f.term){
      if(f.cash<f.note){hammer(c,'Note unpaid');return}
      f.cash-=f.note; f.note=0; say(c,'The note has been collected in full.')
    }
  }
  // Grace covers maintenance on live positions, never a bare overdraft.
  if(f.cash<0&&!activePositions(f)){hammer(c,'Cash below zero');return}
  const deficit=maintenance(f)-collateral(f)
  if(deficit>0){
    if(!f.warning&&means(c).tier>=3){
      f.warning=true;say(c,'MARGIN CALL · short '+num(deficit)+'. One bell. Close, post collateral or sell.')
    }else hammer(c,'Margin short '+num(deficit))
  }else f.warning=false
}
