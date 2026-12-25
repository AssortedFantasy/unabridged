import {groups,join,record,say,num,sign,cap,free,draw,means,inputs,valueInput,markName,yard,portName,short,choose} from './model.mjs'
import {space,put} from '../exchange/world.mjs'

// Each new trust issues a hundred voting certificates. The market makes a
// progressively worse price for a block. Certificates carry 50% loan value.
// No fractional penny dividends. Missing the debt test wipes out the issue.
const orders={
  dividend:['Pay out','If at least 120 remains after operations, pay 1 per share.'],
  retain:['Keep cash','Retain trading profits for credit and defence.'],
  flood:['Undercut','Pay 12 out of treasury to sell four extra lots into the physical yard.'],
  dry:['Withhold','Spend 10 to take four lots off the yard.'],
  bleed:['Management fee','Divert up to 32 from cash to your account and add 6 debt per bell.']
}
const inside=[
  'I bought this with my wife’s money. I’ve been telling her we were out of it since the first bad spring.',
  'I tell the boys they have the old man’s nose. The old man left his whole holding to the youngest girl.',
  'I need all the doors wide enough for a loaded cart to get through. That’s the only thing I insist on when I buy a pit.',
  'There is a ship at the bottom of the bay. I collect the hire on her every month.'
]
const stakes=t=>100-t.stock-t.insider
const owner=c=>c.job==='house'?46:51
const asset=t=>cap(Math.floor((t.cash-t.debt)/55)+(t.units?3:7)+Math.trunc(t.last/12),1,160)
// The registrar reports a removal of assets immediately. Neither the market
// nor a named bidder will buy the old plant back after it has been stripped.
const revised=(t,changes)=>Math.min(t.price,asset({...t,...changes}))
function reprice(c,t){
  const before=t.price
  t.price=revised(t)
  if(t.tender)t.tender.price=Math.min(t.tender.price,Math.max(1,Math.floor(t.price*0.65)))
  if(t.price<before)say(c,'The broker rules through the old quotation. '+before+' → '+t.price+' coin per share.'+(t.tender?' The rival now offers '+t.tender.price+'.':''))
}
export function grantSite(c,p,k){
  const x=yard(c),a=x.towns[p].works
  const old=a.find(w=>w.k===k)
  if(old)return false
  a.push({k,level:0,mode:'closed',limit:12,output:0,net:0,days:0,last:'Transfer at auction',master:false})
  return true
}
export function tableText(c){
  const f=c.f
  return 'A hundred shares per issue. Open market or private block. Hold '+owner(c)+' for control. Use treasury cash, load the firm with debt or take its plant. If it fails, the old shares are cancelled. The name stays with the next issue.\n\n'+
    groups.map(({i,nick})=>{
      const t=f.trusts[i]
      return nick+' #'+t.epoch+' · '+t.price+' coin · hold '+t.stock+' · insiders '+t.insider+' · float '+stakes(t)+(t.tender?' · CONTEST':'')
    }).join('\n')
}
export function table(c,add){
  const f=c.f
  for(const {title,i,a,b,remark} of groups)add('trust'+i,title,{hours:0,group:'Quoted undertakings',hint:'Earns on '+markName(a)+', pays for '+markName(b)+'.'},()=>{
    f.trust=i;f.page='trust';c.log('“'+remark+'”')
  })
}
const threshold=t=>Math.floor(t.price*10+t.cash/15)
function control(c,i){
  const f=c.f,t=f.trusts[i],has=t.stock>=owner(c)
  if(has&&!t.control){
    t.control=true;f.acquired++
    c.mark('raid','Took a quoted company against the owners')
    say(c,'“I count the papers. I do not count the family.” You control '+groups[i].title+'.')
  }
  if(!has&&t.control){
    t.control=false;t.policy='dividend'
    say(c,'You lose control of '+groups[i].title+'. The old men are back on the payroll.')
  }
  return has
}
function marginal(t,n,buy){
  // Inventory slope is continuous across successive tickets. Crossing the
  // spread twice cannot produce a profit at a stationary mark.
  let value=0
  for(let i=0;i<n;i++){
    const impact=Math.floor((t.stock+(buy?i:-i-1))/12)
    value+=Math.max(1,t.price+impact+(buy?1:-1))
  }
  return value
}
export function trustText(c){
  const f=c.f,g=groups[f.trust],t=f.trusts[f.trust]
  return g.title+' · issue '+t.epoch+' · '+t.price+' coin\n'+
    'Hold '+t.stock+' · insiders '+t.insider+' · free '+stakes(t)+' · control at '+owner(c)+
    '\nTreasury '+num(t.cash)+' · debt '+num(t.debt)+' · last operating result '+sign(t.last)+' · orders '+orders[t.policy][0]+
    '\nLong '+markName(g.a)+' / short '+markName(g.b)+' at two coins per point. Base trade depends on '+portName(g.p)+'. Debt service 4% every bell. A deficit borrows at twice the amount uncovered. Collapse above '+num(420+Math.floor(Math.max(0,t.cash)/2))+' debt.'+
    (t.tender?'\n\nHostile bid. They buy out your '+t.stock+' shares at '+t.tender.price+' each in '+(t.tender.until-f.turn)+' bells unless beaten. Defence '+t.tender.fee+' cash.':'')+
    (t.control?'\n\nYou hold the seal. You can lose it on a sale or a change of calling.':'')+
    '\nYour cash flow on this name '+sign(t.income)+' net of '+num(t.spent)+' spent. Seized plant and debts excluded.'
}
export function trust(c,add){
  const f=c.f,i=f.trust,g=groups[i],t=f.trusts[i],group='Shares'
  const real=t.stock>=owner(c)
  for(const n of new Set([1,10,Math.max(0,owner(c)-t.stock),stakes(t)])){
    if(!n||n>stakes(t))continue
    const fee=marginal(t,n,true)
    add('buy'+n,'Buy '+n+' for '+num(fee),{hours:0,group,disabled:f.cash<fee||free(f)+Math.floor(n*t.price/2)<fee?'Insufficient free capital':'',hint:'Block prices increase with your holding. Quoted shares count for half their face in margin.'},()=>{
      f.cash-=fee;t.stock+=n;t.income-=fee;t.spent+=fee;control(c,i)
      record(f,'Bought '+n+' '+g.nick+' for '+fee+'.')
      c.log('The man with the knife cuts off the old dividend coupons.')
    })
  }
  for(const n of new Set([1,10,t.stock])){
    if(!n||n>t.stock)continue
    const bid=marginal(t,n,false)
    add('sell'+n,'Sell '+n+' for '+num(bid),{hours:0,group,hint:real&&t.stock-n<owner(c)?'Lose control.':''},()=>{
      t.stock-=n; f.cash+=bid;t.income+=bid
      if(!t.stock)t.tender=null
      control(c,i)
      say(c,'Sold '+n+' '+g.nick+' · '+bid+' coin.')
    })
  }
  const dealings='Block trades'
  if(t.insider>0&&t.stock<owner(c)){
    const q=Math.min(t.insider,owner(c)-t.stock)
    const fee=Math.ceil(marginal(t,q,true)*(1.5-Math.min(0.25,c.rank('heart')*0.03)))
    add('private','Buy '+q+' inside votes · '+num(fee),{hours:0,group:dealings,disabled:f.cash<fee||free(f)+Math.floor(q*t.price/2)<fee?'Insufficient free capital':'',hint:'Private premium. Heart cuts the family price.'},()=>{
      t.insider-=q;t.stock+=q;t.income-=fee;t.spent+=fee;f.cash-=fee
      c.log('“'+inside[i]+'”');control(c,i)
    })
  }
  if(!real&&t.insider&&t.block!==f.turn&&t.stock>0){
    const cost=12+Math.max(0,t.insider-30)
    add('solicit','Threaten a contested sale · '+cost,{group:dealings,hours:0,disabled:free(f)<cost||f.cash<cost?'Insufficient cash':'',hint:'Once per bell. '+Math.min(90,35+c.rank('guile')*6+means(c).tier*5)+'% to drive up to 10 inside votes onto the market. Otherwise insiders buy 6 more from the float.'},()=>{
      t.block=f.turn;f.cash-=cost
      if(draw(f,100)<Math.min(90,35+c.rank('guile')*6+means(c).tier*5)){
        t.insider=Math.max(0,t.insider-10)
        say(c,'“I’m out. My half of the family is out.”')
      }else{
        t.insider+=Math.min(6,stakes(t))
        say(c,'“You came to the wrong door. I’ve been waiting to buy.”')
      }
    })
  }
  if(t.tender){
    const price=t.tender.price*t.stock
    add('give','Take hostile bid · '+price,{hours:0,group:dealings,hint:'Sell every share now.'},()=>tender(c,i))
    const fee=t.tender.fee
    add('white','Defend control · '+fee,{hours:0,group:dealings,disabled:f.cash<fee||free(f)<fee?'Need free cash':'',hint:'Withdraw the bid. Buy one day before another approach.'},()=>{
      f.cash-=fee;t.tender=null;t.income-=fee;t.spent+=fee;t.rights=f.turn+4
      say(c,'You buy a bundle of very expensive promises. Good for a day.')
    })
  }
  if(real){
    add('control','Use the company seal',{hours:0,group:dealings},()=>{
      control(c,i);f.page='control'
      c.log('“Tell me what you want. I kept the list of everybody who said you wouldn’t do it.”')
    })
  }
  add('table','All undertakings',{hours:0},()=>{f.page='table';c.log('The quotation sheet comes round again.')})
}
export function ordersText(c){
  const f=c.f,i=f.trust,g=groups[i],t=f.trusts[i]
  return trustText(c)+'\n\n'+portName(g.p)+' · '+short(g.k)+' · production floor '+(t.units?'already stripped':'intact')+
    '\n'+(t.stock>=owner(c)?orders[t.policy][1]:'Your block no longer controls this issue.')
}
export function directors(c,add){
  const f=c.f,i=f.trust,g=groups[i],t=f.trusts[i]
  add('backtrust','Back to shares',{hours:0},()=>{ f.page='trust';c.log('The clerk opens the register.') })
  if(t.stock<owner(c))return
  for(const [key,[label,hint]] of Object.entries(orders))if(key!==t.policy)add('policy'+key,label,{hours:0,group:'Standing order',hint},()=>{
    t.policy=key; say(c,g.nick+' · '+label+'. “Sign at the bottom. I’ll put the date in.”')
  })
  const group='Extraction'
  if(t.cash>0){
    const q=t.cash
    add('raid','Special dividend · '+num(q),{hours:0,group,hint:'Take the entire treasury for yourself. Add 30 debt. Shares reprice immediately to '+revised(t,{cash:0,debt:t.debt+30})+'. Rivals can bid at the next bell.'},()=>{
      f.cash+=q;t.income+=q;t.cash=0;t.debt+=30;t.raids++;t.rights=f.turn
      reprice(c,t)
      say(c,'“I’ve taken my fee. The company will have to make other arrangements on pay day.” '+num(q)+' in cash.')
    })
  }
  if(!t.units){
    const right=yard(c).towns[g.p].works.some(w=>w.k===g.k)
    add('strip','Transfer the plant',{group,hours:0,hint:'Move the '+short(g.k)+' operation to your Exchange holdings. Add 120 company debt. Halve its base earnings. Shares reprice immediately to '+revised(t,{units:1,debt:t.debt+120})+'.',disabled:right?'You already have the operation':''},()=>{
      if(!grantSite(c,g.p,g.k)){c.log('The registrar finds a prior claim.');return}
      t.units=1;t.debt+=120
      reprice(c,t)
      c.mark('strip','Moved the assets out from under a quoted concern')
      say(c,'The yard goes into your own name. Its obligations remain on the old paper. You can run it at '+portName(g.p)+'.')
    })
    const scrap=c.job==='waste'?180:120
    add('scrap','Sell the machinery · '+scrap,{hours:0,group,hint:'Take cash instead of the plant. Halve base earnings and add 90 debt. Shares reprice immediately to '+revised(t,{units:1,debt:t.debt+90})+'.'},()=>{
      f.cash+=scrap;t.income+=scrap;t.debt+=90;t.units=1
      reprice(c,t)
      say(c,'The men who take it down are the men who put it up. They finish in half the time and charge the whole rate.')
    })
  }
  if(t.debt){
    const n=Math.min(100,t.debt)
    add('capital','Retire '+n+' company debt',{hours:0,group,disabled:f.cash<n||free(f)<n?'Need free cash':'',hint:'Pay from the floor to reduce interest and the risk of losing your whole holding.'},()=>{
      f.cash-=n;t.debt-=n;t.spent+=n;t.income-=n
      say(c,'I replace the debt certificate with a receipt for '+n+'.')
    })
  }
}
function tender(c,i){
  const f=c.f,t=f.trusts[i],g=groups[i]
  const paid=t.tender.price*t.stock
  t.income+=paid;f.cash+=paid;t.insider=Math.min(90,t.insider+t.stock)
  t.stock=0;t.control=false;t.policy='dividend';t.tender=null
  say(c,'TAKEN OUT · '+g.nick+' paid '+paid+' for your block. “You used to have a room in this building. We let it.”')
}
function failure(c,g,t){
  const f=c.f
  const line=g.nick+' #'+t.epoch+' fails · '+t.stock+' of your shares become worthless.'
  if(t.stock)say(c,line)
  else record(f,line)
  t.losses+=t.stock*t.price
  t.epoch++;t.stock=0;t.tender=null;t.units=0;t.control=false;t.price=4;t.cash=180
  t.debt=50;t.raids=0;t.insider=30+draw(f,29);t.policy='dividend'
}
export function earnings(c){
  const f=c.f
  for(const g of groups){
    const i=g.i,t=f.trusts[i],x=yard(c),p=x.towns[g.p]
    const held=control(c,i)
    const base=8+p.health*3
    const pay=f.lines[g.a].last*2-f.lines[g.b].last*2
    t.last=Math.floor(base/(1+t.units))+pay-Math.ceil(t.debt*0.04)
    t.cash+=t.last
    if(t.cash<0){ t.debt-=t.cash*2;t.cash=0 }
    if(t.debt>420+Math.floor(t.cash/2)){failure(c,g,t);continue}
    if(t.tender&&t.tender.until<=f.turn){ tender(c,i) }
    if(t.policy==='dividend'&&t.cash>=120){
      t.cash-=100;t.income+=t.stock;f.cash+=t.stock
      if(t.stock)record(f,g.nick+' · dividend '+t.stock+'.')
    }
    if(held&&t.control){
      if(t.policy==='flood'&&t.cash>=12){
        const q=Math.min(space(x,g.p,g.k),4);t.cash-=12;put(x,g.p,g.k,q)
      }
      if(t.policy==='dry'&&t.cash>=10){
        const q=Math.min(4,p.stock[g.k]||0);t.cash-=10;put(x,g.p,g.k,-q)
      }
      if(t.policy==='bleed'){
        const n=Math.min(32,t.cash);t.cash-=n;f.cash+=n;t.income+=n;t.debt+=6
        if(n)record(f,g.nick+' · fee '+n+'.')
      }
    }
    t.price=cap(Math.round((t.price+asset(t))/2)+draw(f,3)-1,1,160)
    if(t.stock>0&&!t.tender&&t.rights<=f.turn&&draw(f,100)<Math.min(55,3+3*t.raids+(t.control?6:0))){
      t.tender={price:Math.max(1,Math.floor(t.price*0.65)),until:f.turn+2,fee:threshold(t)}
      say(c,'Hostile bid on '+g.nick+'. Two bells to answer. “I’ve already got the signatures. I came to put a price on your time.”')
    }else if(!t.control&&!t.tender&&draw(f,3)===0){
      t.insider=cap(t.insider+draw(f,9)-4,0,100-t.stock)
    }
  }
}
