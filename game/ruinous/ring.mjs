import {portName,join,short,record,say,free,draw,cap,seat,reference,book,contracts,inputs,valueInput,yard,num,sign,means,scandal,markName} from './model.mjs'
import {inspect,transfer} from '../exchange/local.mjs'
import {space,put} from '../exchange/world.mjs'
import {prices} from '../exchange/goods.mjs'

// Physical operations take real lots out of a public yard or an inbound NPC
// shipment. No routine touches private consignments, the bag or a company
// purse. Supply taken on loan must be replaced four bells later.
const porter=(c,q)=>c.job==='salt'?0:Math.ceil(q/4)
const transit=(c,p,k)=>yard(c).loads.find(l=>l.who>=0&&l.to===p&&l.key===k)
export const audit=f=>cap(f.heat,0,95)
const addHeat=(c,n)=>{
  const extra=c.past==='cell'?5:0
  c.f.heat=cap(c.f.heat+n+extra,0,95)
}
function paper(c,kind,i,amount,charge,time,heat){
  const f=c.f
  f.dirt.push({kind,i,amount,charge,expiry:f.turn+time})
  f.cash+=amount; addHeat(c,heat)
  say(c,kind+' · cash '+sign(amount)+' · assessed '+num(charge)+' for '+time+' bells · scrutiny '+f.heat+'%.')
}
function only(c,cost){
  return c.f.cash<cost?'Need '+num(cost)+' floor cash':free(c.f)<cost?'Need '+num(cost)+' free margin':''
}
export function carrying(c,i){
  const v=c.f.lines[i]
  return c.job==='field'&&[0,4].includes(i)?0:Math.ceil(v.stack/8)
}
const bookable=(f,v)=>v.stack>=96?'Maximum 96 units':''
export function stockText(c){
  const f=c.f,v=seat(c),{i,title,p,k}=book(c),r=reference(c,i)
  const threshold=Math.max(2,r.goal-(c.job==='join'?2:0))
  return title+' · '+portName(p)+' · '+short(k)+'\n'+
    'Public '+r.on+' · inbound '+r.inbound+' · reference '+r.anchor+' · fix '+v.mark+
    '\nLocked stock '+v.stack+' · store charge '+carrying(c,i)+' per bell'+(v.borrow?' · owe '+v.borrow+' lots in '+(v.call-f.turn)+' bells':'')+
    '\n\nIf the yard holds less than 2 and you hold at least '+threshold+', squeeze adds '+Math.min(16,threshold*2)+' to 16 marks each fix. A full yard can refuse a dump. Warehouse prices move unit by unit.'+
    '\n\nBorrowed goods sell immediately into the public market. At expiry you must buy them back at the going asks. Each missing unit costs the larger of 12 or four times its appraisal. No extension.'
}
export function stock(c,add){
  const x=yard(c),f=c.f,v=seat(c),{i,p,k}=book(c),r=reference(c,i),group='Warehouse ring'
  const can=f.turn>=f.pass&&c.past==='field'&&i===0
  const n=Math.min(f.qty,96-v.stack)
  add('batch','Quantity · '+f.qty,{hours:0,group,input:inputs('Contracts or physical units, up to 10,000',f.qty)},answer=>{
    const q=valueInput(answer,10000)
    if(q){f.qty=q;c.log(q+' on the slip.')}else c.log('Invalid quantity.')
  })
  const offers=[...new Set([Math.min(n,r.on),Math.min(96-v.stack,r.on)])]
  for(const m of offers)if(m>0){
    const t=inspect(c.state,p,k,m,'buy')
    const handling=can?0:porter(c,m),cost=t.cost+handling
    add('lift'+m,'Lock away '+m+' · '+cost,{group,disabled:t.error||only(c,cost),hours:0,hint:can?'Your old grain contact waives the handling fee.':'Includes '+handling+' handling. Real goods come off the public floor.'},()=>{
      transfer(c.state,p,k,m,'buy');f.cash-=cost;v.stack+=m;v.carry+=cost
      if(can)f.pass=f.turn+4
      say(c,'“I’ve taken '+m+' out of the yard. Call the buyers in.”')
    })
  }
  const bin=x.towns[p].bin[k]||0
  if(bin&&n>0){
    const m=Math.min(n,bin)
    add('lock','Lock '+m+' from private store',{group,hours:0,hint:'Move your real company goods into the speculative account. Subject to seizure.'},()=>{
      transfer(c.state,p,k,m,'withdraw');v.stack+=m
      say(c,'Transferred '+m+' '+short(k)+' from private store.')
    })
  }
  if(v.stack){
    const size=Math.min(v.stack,f.qty,space(x,p,k))
    if(size>0){
      const t=inspect(c.state,p,k,size,'sell'),price=Math.max(0,-t.cost-porter(c,size))
      add('flood','Dump '+size+' · receive '+price,{hours:0,group,hint:'Sell into the public yard immediately.'},()=>{
        transfer(c.state,p,k,size,'sell');f.cash+=price;v.stack-=size
        say(c,'“I can keep breaking the bid as long as you like.” Net '+price+'.')
      })
    }
    const m=Math.min(f.qty,v.stack)
    add('restore','Move '+m+' to private store',{hours:0,group,hint:'Release inventory to '+portName(p)+'.',disabled:f.note?'Pay the note before transfers out of the floor':''},()=>{
      const t=transfer(c.state,p,k,m,'store')
      if(t.error){c.log(t.error);return}
      v.stack-=m;say(c,'Private storage · '+m+' '+short(k)+'.')
    })
  }
  if(!v.borrow){
    const qty=Math.min(f.qty,space(x,p,k),12)
    if(qty){
      const rev=Math.max(0,-inspect(c.state,p,k,qty,'sell').cost-qty)
      add('locate','Borrow and dump '+qty+' · +'+rev,{hours:0,group:'Forward stock',hint:'Rebuy in four bells. Pay 1 per unit in borrow fees now, already deducted.'},()=>{
        transfer(c.state,p,k,qty,'sell')
        f.cash+=rev; v.call=f.turn+4; v.borrow=qty
        say(c,'“Bring '+qty+' back at bell '+v.call+'. If I have to find the goods you will not like the price.”')
      })
    }
  }else{
    add('return','Give back the borrowed stock',{hours:0,group:'Forward stock',disabled:v.stack<v.borrow?'Lock at least '+v.borrow+' real units first':'',hint:'Cancel the obligation at once.'},()=>{
      v.stack-=v.borrow;v.borrow=0;v.call=0
      c.log('The lender cuts the string and counts the bundles twice.')
    })
  }
  const load=transit(c,p,k)
  if(load&&v.stack+load.n<=96&&f.dirt.length<8){
    const price=Math.ceil(load.n*prices[k]/(c.job==='ford'?2:1))
    add('seize','Divert '+load.n+' inbound · '+price,{group:'Forward stock',hours:0,disabled:only(c,price),hint:'Remove one public shipment. Gain the goods. Three audit bells. Liability '+(3*price+10)+'.'},()=>{
      x.loads.splice(x.loads.indexOf(load),1)
      const m=x.merchants[load.who];m.gain-=load.outlay
      v.stack+=load.n
      paper(c,'Cargo diversion',i,-price,3*price+10,3,19)
      c.log('“I have an empty landing and a dozen men drawing pay. I want the name of the person who gave that order.”')
    })
  }
}
export function badText(c){
  const f=c.f,v=seat(c),{title}=book(c)
  return title+' · '+v.mark+' · pending pressure '+sign(v.whisper)+' · following correction '+sign(v.hit)+
    '\n\nInspection '+audit(f)+'% before each of the next fixings with a live fraud. One hit calls all charges at once. It also cancels all pending reports and reverses existing false pressure. No further inspection after the last paper expires.'+
    '\nExposure '+num(scandal(f))+' · '+f.dirt.length+'/8 slips. Only the first pressure order counts on a given line per fixing.'+
    '\n\n'+(f.dirt.map(d=>d.kind+' · '+markName(d.i)+' · '+d.charge+' due on discovery · '+(d.expiry-f.turn)+' bells').join('\n')||'No live paper.')
}
const slanders=[
  ['Report blight','I have walked the entire field and found nothing fit for human consumption.'],
  ['Report a sinking','I saw the two lights go down myself. There was nobody in the water when I got there.'],
  ['Report a cave-in','I have taken out eleven lamps. I will not name the men until I have seen the families.'],
  ['Announce another tower','I set the north peg yesterday morning. This time it is double width.'],
  ['Invent a winter kill','I put my hand through six inches of snow and felt nothing but cold wool.'],
  ['Close the ice road','I had to lead the last driver back by his belt. Nobody goes out tonight.'],
  ['Announce a royal mourning','I have the measure of every officer. All full length. All the same blue.'],
  ['Condemn the fleet clocks','I have done the sums again. By their figures I have made port in the middle of a field.']
]
const gluts=[
  'I have six barges of seed coming down from upriver.',
  'I put a sounding iron in the bottom of the tank. It went clear through into another one.',
  'I can show you metal all the way along the face.',
  'I have orders to sell off the lower wall.',
  'We are shearing at six doors now.',
  'I will lay coal on your doorstep for the price of the cart.',
  'I have a man who can turn old canvas the exact colour. It takes him a morning.',
  'I can fit a whole crew out with the old stock before the first spring tide.'
]
export function rumour(c,add){
  const f=c.f,v=seat(c),{i,base}=book(c)
  const full=f.dirt.length>=8?'The ring has eight live slips':''
  const trust=means(c).tier
  const effect=10+Math.floor(base/12)+trust+Math.min(4,c.rank('guile'))
  const cost=5+Math.floor(base/30)-Math.min(3,trust)
  const risk=Math.max(6,20-c.rank('guile')-Math.floor(c.trait('speech')))
  for(const dir of [1,-1]){
    const [label,line]=dir>0?slanders[i]:['Announce a glut',gluts[i]]
    add(dir>0?'bull':'bear',label+' · '+cost,{hours:0,group:'Trade on a lie',disabled:full||v.whisper&&'One press run per line'||only(c,cost),
      hint:sign(dir*effect)+' pressure at the next bell. 80% reversal the bell after. Two inspection rolls. On discovery pay '+(effect*3)+'.'},()=>{
      v.whisper=dir*effect
      paper(c,'False return',i,-cost,effect*3,2,risk)
      c.log('“'+line+'”')
    })
  }
  const receipts=v.stack+Math.floor((yard(c).towns[book(c).p].bin[book(c).k]||0)/2)
  const amount=Math.min(500,Math.floor((receipts+1)*base/7))+(c.past==='cell'?10:0)
  const ghost=f.dirt.some(d=>d.kind==='Shadow receipt'&&d.i===i)
  add('false','Sell a shadow receipt · +'+amount,{hours:0,group:'Fraud',disabled:full||ghost&&'A receipt is already out'||receipts<1&&'Lock stock or have two units in private store',
    hint:'Keep the inventory. Four inspection bells. Double proceeds plus 12 if found.'},()=>{
    paper(c,'Shadow receipt',i,amount,amount*2+12,4,16)
    c.log('“I thought I bought the contents.” “You bought the shadow. You should have waited for the sun.”')
  })
  if(ghost&&!f.dirt.some(d=>d.kind==='Second seal'&&d.i===i)){
    const proceeds=Math.floor(amount*(c.job==='palm'?1.5:1))
    add('double','Sell the shadow twice · +'+proceeds,{hours:0,group:'Fraud',disabled:full,hint:'Three inspection bells. Liability '+(proceeds*4+25)+'.'},()=>{
      paper(c,'Second seal',i,proceeds,proceeds*4+25,3,32)
      c.log('“Give me one of the blue ones. My sister has a red one already.”')
    })
  }
  if(!f.dirt.some(d=>d.kind==='Dead guarantor')){
    const amount=10+8*trust+(c.past==='cell'?10:0)
    add('ghost','Produce a dead guarantor · +'+amount,{hours:0,group:'Fraud',disabled:full,hint:'Five inspection bells. Personal liability '+(amount*3+24)+'. Even a trader with nothing can do this.'},()=>{
      paper(c,'Dead guarantor',i,amount,amount*3+24,5,17)
      c.log('“I remember him. He used to eat in here most mornings. Always went through into the back to wash his hands.”')
    })
  }
  if(f.dirt.length){
    const price=Math.max(3,12+f.dirt.length*2-Math.floor(c.rank('heart')/2))
    add('quiet','Pay the bell watcher · '+price,{hours:0,group:'Inspection',disabled:f.hush===f.turn?'Paid for this bell':only(c,price),hint:'Reduce scrutiny by 15 percentage points to a minimum of 3%. Once per bell.'},()=>{
      f.hush=f.turn;f.cash-=price;f.heat=cap(f.heat-15,3,95)
      c.log('“I said I’d make noise. I never said I could make the others deaf.”')
    })
  }
}
export function investigate(c){
  const f=c.f
  if(!f.dirt.length)return
  const roll=draw(f,100)
  if(roll<audit(f)){
    const charge=scandal(f)
    f.cash-=charge;f.caught++;f.heat=0;f.dirt=[]
    for(const v of f.lines){
      if(v.whisper)v.hit=-v.whisper
      v.whisper=0
    }
    say(c,'EXAMINED · '+num(charge)+' called at once. “I have brought both owners of the same lot. Neither of them has brought the goods.”')
    return
  }
  const n=f.dirt.length
  f.dirt=f.dirt.filter(d=>d.expiry>f.turn)
  f.heat=f.dirt.length?Math.max(3,f.heat-3):0
  if(n>f.dirt.length){
    f.passed+=n-f.dirt.length
    c.mark('paper','Sold bad paper past the last inspection')
    record(f,(n-f.dirt.length)+' false entries past inspection.')
  }
}
export function stores(c){
  const f=c.f
  for(const {i,p,k} of contracts){
    const v=f.lines[i]
    if(v.stack)f.cash-=carrying(c,i)
    if(v.borrow&&f.turn>=v.call){
      const count=Math.min(v.borrow,yard(c).towns[p].stock[k]||0)
      const cost=count?transfer(c.state,p,k,count,'buy').cost:0
      const loss=(v.borrow-count)*Math.max(12,prices[k]*4)
      f.cash-=cost+loss
      say(c,'Called stock · '+short(k)+' · '+count+' bought for '+cost+' · shortage penalty '+loss+'.')
      v.borrow=0;v.call=0
    }
  }
}
