import {groups,contracts,prices,portName,short,join,draw,choose,free,num,sign,record,say,cap,means,yard,inputs,valueInput} from './model.mjs'
import {grantSite} from './trusts.mjs'
import {transfer} from '../exchange/local.mjs'

// Each paper has an independent household book, exposure to the fixing,
// a tradable claim and a real lot behind it. No collection on a dead firm
// unless a guarantor was found. Only the player initiates a transfer of title.
const names=[
  ['Rusk & Sons','I’ve still got my eldest on the books. Every morning I pay his money into the account.'],
  ['The Red Bed','I have seven rooms to let. Two of them take water in winter. I sleep in one.'],
  ['Tessa Vine','I took the cart when we split up. He got the horse. I know what a horse costs now.'],
  ['Berl Stone','I promised her I’d sell it before the second baby. I didn’t count on two at the same time.'],
  ['Mora & Lamb','I’m Lamb. If you find Mora I have a few things of my own I want back.'],
  ['Eda the Younger','I have the same name as my mother. I have her house and her bad leg and all the rest of it.'],
  ['Reed Brothers','I took him in because we look so much alike that he could work the other shift for me.'],
  ['The Midsummer Shop','I only open seven days a year. You’re taking the whole seven.'],
  ['Jory Bell','I can pay you in tallow. The last man took tallow.'],
  ['Salne School','I can clear it in spring. I get three coins for every pupil winter doesn’t take.'],
  ['Hilltop Laundry','I have enough work here for twelve hands. I’ve got six, and two of them are my own.'],
  ['Pearl Post','I have two rooms behind the office. If you must put me out, give me the night to find my boy.'],
  ['Ada May','I had that door for fourteen years. It’s got the height of all four of them on the back.'],
  ['Hare Mill','I bought the plot up against the wall. If I’d known the wall was included I wouldn’t have signed.'],
  ['Tarn & Heriot','I’ve still got all your letters in order. I read them again last night.'],
  ['The Queen’s Shoes','I have a contract in my pocket signed by a dead man. Which particular part of that don’t you understand?']
]
// A household released before collection can volunteer one shift against
// the player's own attachment. The copy retained by the clerk is worthless.
const atBoats=[
  'The eldest Rusk boy is here. His father has left a space beside his name for yours.',
  'The woman from the Red Bed sleeps the whole way across in the bottom of a punt. “Dry,” she says, waking up. “Lovely.”',
  'Tessa brings the cart. There are two broad straps where the horse ought to be. She hands you one.',
  'Berl works with the ends of two tiny white socks sticking out of a breast pocket.',
  'Lamb brings another man. “Mora?” you ask. “If it was Mora I’d be doing this on my own.”',
  'Both Edas turn up. They sit either side of the hatch with their good legs hanging into it and pass the little sacks between them.',
  'One Reed brother signs in. At noon he goes behind the shed and comes back in a clean shirt.',
  'They have brought the shop scales. By the second load the foreman has given back three pennies he was keeping for himself.',
  'Jory greases the runners. The first carcass slips into the river. The next six go up the plank like dancers.',
  'The schoolmistress makes you read the weight aloud. “Again. Include the fraction. Thank you.”',
  'Six hands, just as advertised. One of them has a wedding ring sewn to the cuff for safekeeping.',
  'Pearl works the winch. Between loads she points out a boy on a little tug. He waves both arms like a man flagging down a train.',
  'Ada draws a line on the doorpost of the meat shed. “The littlest one is up to here.”',
  'Hare has brought a mill hook with a wooden grip worn right through to the iron. At the end of the shift your fingers fit it.',
  'Tarn and Heriot bring your letter. You need it. The clerk has already charged their work to the wrong account.',
  'The shoemaker is wearing a pair of boots that come well over the knee. Tiny gold crowns show on the soles when he kneels.'
]
export function hands(c,add){
  const f=c.f
  for(const [i,h] of (f.hands||[]).entries()){
    const credit=Math.min(h.share,f.arrears)
    add('shift'+i,'Work alongside '+names[h.who][0]+' · '+credit+' off the debt',{group:'Meat boats',hours:6,hint:'One shift together. All wages go to arrears. Any unused offer lapses. The default stays on file.'},()=>{
      f.hands.splice(i,1)
      f.paid+=credit;f.arrears-=credit
      c.log(atBoats[h.who])
      say(c,'The foreman puts a thumbprint beside yours. '+credit+' paid in work. '+f.arrears+' still due.')
      c.mark('hands','Worked off a debt with someone you let off theirs')
    })
  }
}
const lots=[
  ['Kitchen chairs',9],['Seasonal lease',21],['Half a marriage portion',13],['A wagonload of tools',16],
  ['Night shop',30],['Old cutting room',22],['Shop and two rooms',26],['Family stock',17]
]
export function newClaim(f,serial){
  const i=draw(f,8),who=draw(f,names.length),kind=draw(f,lots.length)
  const work=kind===1||kind===4||kind===5||kind===6
  const principal=14+draw(f,26)+(work?15:0)
  const rate=6+draw(f,13)
  const due=3+draw(f,5)
  const q=2+draw(f,4)
  const debt={
    serial,i,who,kind,principal,rate,due,work,q,
    cash:2+draw(f,Math.floor(principal*0.7)),income:draw(f,6)+2,
    risk:2+draw(f,14),bid:0,paid:0,mark:draw(f,2)?1:-1,call:false,fled:false,
    surety:0,charge:0,carried:0,stopped:false,hearing:0,prior:draw(f,3)?draw(f,lots[kind][1]+14):0,search:false,appraisal:0
  }
  debt.bid=Math.max(5,Math.floor(0.54*principal)+draw(f,9))
  return debt
}
export function inventory(f){
  if(f.ask.length)return
  for(let i=0;i<6;i++)f.ask.push(newClaim(f,++f.serial))
}
const name=d=>names[d.who][0]+' · '+d.serial
function lotValue(c,d){
  const {p}=contracts[d.i]
  const knock=Math.min(16,c.f.glut[p]||0)
  const base=lots[d.kind][1]+yard(c).towns[p].health*2
  return Math.max(1,base+(c.past==='siege'?8:0)+(c.job==='edge'&&d.work?lots[d.kind][1]:0)-knock)
}
const position=d=>d.mark>0?'seller':'user'
function info(c,d){
  const {p,label,k}=contracts[d.i]
  const visible=d.search||d.appraisal||c.rank('lore')>=5||c.past==='cell'
  return name(d)+' · '+portName(p)+' · '+label+' '+position(d)+
    '\n'+num(d.principal)+' owed · '+d.rate+'% each bell · '+Math.max(0,d.due)+' bells · '+(d.fled?'absent':d.stopped?'in default':'cash '+d.cash+', income '+d.income)+
    '\n'+lots[d.kind][0]+' · estimated '+lotValue(c,d)+' · prior claim '+(visible?d.prior:'unsearched')+(d.work?' or a '+short(k)+' works':' or '+d.q+' '+short(k))+
    (c.job==='hand'||d.surety?' · flight risk '+d.risk+'%':'')+
    (d.surety?' · cover limited to '+d.surety:'')+'\n“'+names[d.who][1]+'”'
}
function riskDiscount(c){
  return cap(Math.floor(c.rank('heart')/3)+means(c).tier-1,0,5)
}
const listing=(c,d)=>Math.max(1,d.bid-riskDiscount(c))
export function bankText(c){
  const f=c.f
  const open=3-f.bought
  const n=c.job==='glass'?open+3:open
  return 'Buy the claim, collect at maturity or call it early. The seller gains half a rise in the quoted good, a user gains on a fall. Households spend 4 each bell. Every debtor can disappear if short.\n\n'+
    (f.hands?.length?'Promised work if your wages are attached · '+f.hands.map(h=>names[h.who][0]+' ('+h.share+')').join(', ')+'.\n\n':'')+
    f.ask.slice(0,n).map((d,i)=>join([i<open?'Ask '+listing(c,d):'Coming up',info(c,d)])).join('\n\n')+
    '\n\nThe next three lots come up at the bell. Earlier creditors get paid first. Repeated seizures depress auction prices in the same district. Heart and standing cut the dealer’s spread.'
}
export function bank(c,add){
  const f=c.f
  for(const [index,d] of f.ask.slice(0,3-f.bought).entries()){
    const fee=listing(c,d)
    if(!d.search&&c.rank('lore')<5&&c.past!=='cell')add('search'+index,'Search title '+d.serial+' · 2',{hours:0,group:'Registry',disabled:free(f)<2||f.cash<2?'Need 2 free cash':'',hint:'Reveal charges that outrank you. A disgraced clerk or lore 5 can read the file at sight.'},()=>{
      d.search=true;f.cash-=2
      c.log('Charges registered before yours · '+d.prior+'. “I keep a copy of the old ledger. They pay me to forget it.”')
    })
    add('purchase'+index,'Buy '+name(d)+' for '+fee,{hours:0,group:'Bad debts',disabled:f.debts.length>=6?'Six loans outstanding':f.cash<fee||free(f)<fee?'Need free capital':''},()=>{
      f.cash-=fee; d.bid=fee;f.ask.splice(index,1); f.bought++
      f.debts.push(d);f.chosen=d.serial;f.page='claim'
      say(c,'Assigned to you for '+fee+'. I keep the old address. There’s nobody there.')
    })
  }
  if(f.debts.length)for(const d of f.debts){
    add('note'+d.serial,name(d)+' · '+(d.stopped?'default':d.due+' bells'),{hours:0,group:'Your paper',hint:num(d.principal)+' due. '+(d.fled?'No one at home.':lots[d.kind][0])},()=>{
      f.chosen=d.serial; f.page='claim';c.log('You turn up the receipt on this paper.')
    })
  }
}
const active=c=>c.f.debts.find(d=>d.serial===c.f.chosen)
export function claimText(c){
  const d=active(c)
  return d?info(c,d)+'\n\nPaid for paper '+d.bid+' · collected '+d.paid+' · advanced '+d.carried+
    '\nA call takes all available cash up to the balance. A short debtor loses title at the next bell if still present. Earlier claims come out of the auction or your own cash. Take the goods, auction them or charge rent.':
    'This account is closed. Look in your statement for the settlement.'
}
function forget(c,d){
  const f=c.f
  f.debts=f.debts.filter(q=>q!==d)
  if(f.page==='claim'&&f.chosen===d.serial)f.page='bank'
}
function collect(c,d){
  const f=c.f
  const m=Math.min(d.cash,d.principal)
  d.cash-=m;d.paid+=m;f.cash+=m;d.principal-=m
  if(d.principal===0||d.surety){
    const guarantee=Math.min(d.principal,d.surety||0)
    f.cash+=guarantee;d.paid+=guarantee
    say(c,name(d)+' settled '+(m+guarantee)+' · net '+sign(d.paid-d.bid-d.carried)+'.')
    forget(c,d)
  }else{
    d.stopped=true;d.due=0;d.hearing=f.turn+1
    say(c,name(d)+' · paid '+m+' of '+(d.principal+m)+'. Hearing next bell for '+lots[d.kind][0]+'.')
  }
}
function seizure(c,d){
  c.f.taken++
  const p=contracts[d.i].p
  c.f.glut[p]=(c.f.glut[p]||0)+6
  c.mark('take','Seized property on an unpaid note')
  if(c.f.taken>=8)c.mark('book','Collected eight titles by default')
  forget(c,d)
}
export function claim(c,add){
  const f=c.f,d=active(c),group='Collections'
  add('bank','All paper',{hours:0},()=>{f.page='bank';c.log('The seller is already calling the next lot.')})
  if(!d)return
  const {k,p}=contracts[d.i],charge=c.job==='oath'?0:2
  if(!d.stopped){
    if(!d.paid&&!d.surety&&!d.carried){
      const share=Math.min(d.principal,6+d.income*2)
      const promised=f.hands||[]
      add('forgive','Tear up both copies',{group,hours:0,disabled:promised.some(h=>h.who===d.who)?'Already promised a shift':promised.length>=3?'Three households already signed on':'',
        hint:'Forgive all '+d.principal+'. No payment or title. If your own wages come under attachment, this household can work one shift with you for up to '+share+' off your debt.'},()=>{
        f.hands=[...promised,{who:d.who,share}]
        forget(c,d)
        say(c,name(d)+' · released. “Can I have the bits?” They put the pieces in an envelope. On the flap they write the name of a foreman down at the meat boats.')
      })
    }
    add('demand','Demand payment now · '+charge,{hours:0,group,disabled:f.cash<charge?'Need a clerk’s fee':'',hint:'Seize if short. A guarantor settles the shortfall instead.'},()=>{
      f.cash-=charge; d.carried+=charge
      c.log('“I know what I said about the date. I have the paper here and I’m reading you the other side.”')
      collect(c,d)
    })
    if(!d.surety){
      const cover=Math.ceil(d.principal*0.75),cost=Math.ceil(d.principal*0.4)
      add('surety','Buy a guarantor for '+cost,{hours:0,group,disabled:free(f)<cost||f.cash<cost?'Need free capital':'',hint:'Collect up to '+cover+' if the debtor falls short. Cover never grows with interest. Surrender the title, even on a partial settlement.'},()=>{
        f.cash-=cost; d.carried+=cost;d.surety=cover
        c.log('“Her brother is good for it. If he isn’t, I have his boat.”')
      })
    }
    if(!d.surety&&d.due<10&&d.carried<20){
      const price=4
      add('delay','Lend them the extension fee',{group,hours:0,disabled:f.cash<price||free(f)<price?'Need 4 free cash':'',hint:'Advance 4 coin. Capitalise 12 more principal. Raise interest 3 points, flight risk 4 points, time to pay 2 bells.'},()=>{
        f.cash-=price;d.carried+=price;d.due+=2;d.principal+=12;d.rate+=3;d.risk+=4
        say(c,'“There. Enough time for you to find somebody else.”')
      })
    }
    const yieldNow=Math.min(d.cash,Math.floor(d.principal/4))
    add('garnish','Take the till · '+yieldNow,{group,hours:0,disabled:yieldNow<1?'Till empty':'',hint:'Apply a quarter of face value, or all their cash, against principal. Adds 5 flight risk.'},()=>{
      f.cash+=yieldNow;d.cash-=yieldNow;d.principal-=yieldNow;d.paid+=yieldNow;d.risk+=5
      say(c,'“Take the tray out. There’s a well underneath it.” '+yieldNow+' paid.')
    })
  }else if(!d.fled&&d.appraisal){
    const amount=Math.max(0,d.appraisal-d.prior)
    const fee=d.prior>f.cash||d.prior>free(f)?'Clear the prior claim of '+d.prior:''
    add('selltitle','Auction '+lots[d.kind][0]+' · '+amount,{group,hours:0,hint:'High bid '+d.appraisal+' less prior charges '+d.prior+'. Keep any excess over your debt.'},()=>{
      f.cash+=amount; seizure(c,d);say(c,'Sold without reserve · '+amount+'. “You can have the photographs on your way out.”')
    })
    if(d.work)add('mill','Take the '+short(k)+' operation',{group,disabled:yard(c).towns[p].works.some(w=>w.k===k)?'Already yours':fee,hint:'Pay '+d.prior+'. Get a closed workplace at '+portName(p)+' free of all prior claims.'},()=>{
      if(grantSite(c,p,k)){
        f.cash-=d.prior; seizure(c,d)
        say(c,'Transfer registered at '+portName(p)+'. The cost of starting the new shift is yours.')
      }else c.log('You have already bought this piece.')
    })
    else add('effects','Take '+d.q+' '+short(k),{group,disabled:fee,hint:'Pay '+d.prior+'. Remove the goods into your private bay at '+portName(p)+'.'},()=>{
      const result=transfer(c.state,p,k,d.q,'store')
      if(result.error){c.log(result.error);return}
      f.cash-=d.prior;seizure(c,d);say(c,'I have marked every piece. They can’t take the labels off without damaging the surface.')
    })
    if(!d.charge)add('lease','Let them rent it back',{hours:0,group,hint:'Earn up to 5 each bell until they run. Keeps the option to sell but adds 9 points of flight risk.'},()=>{
      d.charge=5; d.risk+=9
      c.log('“It’s your own chair. You’ll be right at home.”')
    })
  }
  add('writeoff','Sell this account for scrap',{group,hours:0,hint:'Get '+Math.floor(d.bid/4)+' coin and end exposure.'},()=>{
    const q=Math.floor(d.bid/4)
    f.cash+=q; forget(c,d); say(c,'Paper cleared for '+q+'.')
  })
}
export function collectNotes(c){
  const f=c.f
  for(const p of Object.keys(f.glut))f.glut[p]=Math.max(0,f.glut[p]-1)
  f.ask.splice(0,3-f.bought)
  f.bought=0
  while(f.ask.length<6)f.ask.push(newClaim(f,++f.serial))
  for(const d of f.debts.slice()){
    if(d.fled)continue
    const g=contracts[d.i],t=yard(c).towns[g.p],income=Math.max(0,d.income+Math.floor(t.health/3)-4+Math.trunc(f.lines[d.i].last/2)*d.mark)
    if(!d.stopped){
      d.principal=Math.min(1000000,d.principal+Math.ceil(d.principal*d.rate/100));d.due--
      d.cash+=income
    }
    if((d.cash<d.principal||d.stopped)&&draw(f,100)<d.risk){
      if(d.surety){d.cash=0;collect(c,d);continue}
      d.fled=true;d.stopped=true
      record(f,'Gone · '+name(d)+'. Nothing on the premises.')
      continue
    }
    if(d.stopped&&d.hearing===f.turn){
      d.appraisal=Math.max(1,Math.round(lotValue(c,d)*(50+draw(f,86))/100))
      record(f,name(d)+' · high bid '+d.appraisal+' · ahead of you '+d.prior+'.')
    }
    if(!d.stopped&&!d.due)collect(c,d)
    else if(d.stopped&&d.charge){
      const rent=Math.min(d.charge,income)
      d.paid+=rent;f.cash+=rent
      if(rent)record(f,'Rent · '+name(d)+' paid '+rent+'.')
    }
  }
}
