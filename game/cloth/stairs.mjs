// The White Stairs. A real pinned cutting can go to another hand. The
// components are spent once, at dispatch. The finished piece stays here
// until collected. Its label travels with it, including any false mark.
import {book,brief,own,row,wardrobe,id,hand,taste,study,consume} from './book.mjs'

const millOwner=c=>c.done('silk:boss')||c.done('cloth:lease')||c.done('reef:levy')
const master=c=>millOwner(c)||c.job==='barter'||c.wears('silkKey')||c.wears('clothSuit')||c.count('coin')>=50
const plain=c=>c.past==='field'||c.job==='field'||c.job==='waste'||c.done('cloth:common')
const wellKnown=c=>c.fame>=16||c.done('silk:burnt')
function condition(c){
  if(master(c))return 'capital'
  if(c.past==='cell'||c.job==='palm'||c.job==='salt')return 'credit'
  if(c.past==='mill'||c.job==='join'||c.job==='clock')return 'bench'
  if(plain(c)||c.count('coin')<=2)return 'lodger'
  if(c.past==='court'||c.job==='house'||c.job==='oath')return 'voice'
  if(c.past==='siege'||c.job==='edge'||c.job==='wolf'||c.job==='ward')return 'bailiff'
  return 'guest'
}
const entrances={
  capital:['“You don’t want to be standing about here. If there’s a place on a board you want, say so.” A man with an ivory rule offers you his chair. There is a warm patch in the middle of it.','Controls the front shop. Can buy the whole route with fewer deliveries.'],
  credit:['A woman calls out a sum of money as you pass. You stop. She looks pleased with herself. “Only a clerk thinks a number is his name.” She lets you see how the figures have been carried over from the other side.','Can borrow against a false credit and change a mark without buying a stamp.'],
  bench:['A woman puts an unfinished collar into your hand without getting up. You have to finish the point before she’ll believe you’re here on your own account.','Shared tools finish an order two hours earlier. Shared terms are fixed on signing.'],
  lodger:['You recognise the line of baskets by the door. When there was no crop the children in your parish waited like that with the lids held open. When you bend to look inside you are handed a ticket yourself.','First call on an advance. Can join a refusal without having delivered any work.'],
  voice:['The widow Presk remembers the name of a man whose wedding you attended and expects you to remember who paid for the candles. If you say his mother you will be wrong in a way nobody at this table will forget.','Can charge admission to a showing without a packet licence.'],
  bailiff:['Three women get up from their benches before you are two steps inside. For a moment the old reflex comes back. You look at their hands. Then you remember you are the one being inspected.','Can erase arrears with a damage charge at no cost.'],
  guest:['On the landing a sick man sits in a chair with his feet in a square of sunlight. He takes a penny from the woman coming down. He wants to know if he should be taking one from you.','Work at the posted rates or buy a better place.']
}
const hands=[
  ['Lis','finishes collars','head coat','Lis eats the left half of a pie at noon. She puts the right half inside a tin box with a picture of a boy on the lid. There is no catch on the box. No one touches it.'],
  ['Sabin','sets sleeves','body feet','Sabin’s mother still comes halfway into town to meet him. Both pretend that they happen to be going in the same direction.'],
  ['Tess and Jenny','share one chair','bed room back kit','It is the same chair, the same needle and the same rent. The sisters have different hands. A buyer will pay a halfpenny more if he thinks he has spotted the join.']
]
const titles=['Lis','Sabin','Tess and Jenny']
const used=(b,i)=>b.queue.some(q=>q.i===i)
const count=b=>b.counts.reduce((n,x)=>n+x,0)
const blocked=(b,i)=>b.out.includes(i)
const sum=b=>b.arrears.reduce((n,x)=>n+x,0)
const proprietor=b=>b.lease==='cartel'
const shortName=r=>book[r.k].name.toLowerCase()
const intake=(c,b)=>c.wears('clothPin')||c.job==='barter'||c.done('silk:closed')||b.stand==='capital'
function term(c,b,i,x) {
  const skilled=hands[i][2].split(' ').includes(book[x.k].group)
  const cheap=b.rate==='short'
  const training=b.stand==='bench'||c.job==='join'
  const fee=cheap||b.lease==='walk'?0:skilled?4:2
  const time=Math.max(1,(skilled?5:8)-(training?2:0)-(c.wears('clothShears')?1:0))
  const grade=Number(skilled)-Number(cheap)-Number(!skilled&&b.arrears[i]>=4)
  return {skilled,cheap,fee,time,grade}
}
export function pitScene(c) {
  if(c.at!=='clothStairs')return
  const b=c.f.shop
  if(!b)return 'OUTWORK. Persons entering must give an address. The last line of the notice, dealing with deductions, is under the bottom bar of the window.'
  const slots=b.queue.map(q=>titles[q.i]+' · '+shortName(q.item)+' · '+(q.until<=c.hour?'ready':(q.until-c.hour)+'h')).join(' / ')
  return b.mark+' · '+b.stand+' · '+entrances[b.stand][1]+'\n\n'+
    (b.lease==='walk'?'The stair is closed to outside buyers. Each finished piece funds the stoppage.':b.lease==='cartel'?'You own the key to the street. The same door opens on both sides.':'The counter is open. Use the Cutting Room to send out marked work.')+
    ' Rate '+b.rate+' · '+count(b)+' deliveries · your debt '+b.loan+' · paid claims '+b.paid+'.\n\n'+
    b.arrears.map((v,i)=>titles[i]+' owed '+v+(blocked(b,i)?' · refusing':'')).join(' / ')+
    (slots?'\n\n'+slots:'')+(b.focus>=0?'\n\n'+hands[b.focus][3]:'')
}
function agreement(c,s) {
  const f=c.f,role=condition(c)
  f.shop={mark:s||c.name,stand:role,queue:[],counts:[0,0,0],arrears:[0,0,0],out:[],rate:'posted',paid:0,loan:0,
    sold:0,lease:'',focus:-1,borrowed:false,dues:0,stamps:0,barred:[],show:0,route:[],lastCall:-1}
  c.log(entrances[role][0]+'\n\nAt the top of the book the widow writes '+f.shop.mark+'. She can take a whole order off your hands if you supply the cloth marked and ready. You get neither the piece nor the credit until you come back for it.')
}
export function subcontract(c,add,x,estimate,materials,dispatch) {
  const b=c.f.shop
  if(!b)return
  const offer=row(add,'Send up the stairs')
  for(const [i,[person,speciality]] of hands.entries()) {
    const t=term(c,b,i,x)
    const info=person+' '+speciality+'. '+t.time+'h · grade '+Math.max(1,Math.min(4,estimate+t.grade))+
      (t.cheap&&!proprietor(b)?' · withhold three coins.':'')+' Collect on the White Stairs.'
    const cost={...materials}
    if(t.fee)cost.coin=t.fee
    offer('hand'+i,'Send to '+person,info,()=>{
      const r=dispatch()
      r.grade=Math.max(1,Math.min(4,r.grade+t.grade))
      r.maker=i
      r.mark=person
      r.piecework=true
      b.queue.push({i,item:r,until:c.hour+t.time})
      if(t.cheap&&!proprietor(b))b.arrears[i]+=3
      else if(b.lease!=='walk')b.paid+=t.fee
      c.log(person+' takes the bundle. The chalk marks will last until tomorrow. Collect the '+shortName(r)+' on the White Stairs after '+t.time+' hours.'+(t.cheap&&!proprietor(b)?' A short payment appears in the wage book.':''))
    },used(b,i)?'Collect the last order first.':blocked(b,i)?'Refusing work on the White Stairs.':'',1,cost)
  }
}
function collect(c,q) {
  const f=c.f,b=f.shop,{i,item:r}=q
  own(c,r)
  b.queue.splice(b.queue.indexOf(q),1);b.counts[i]++
  if(b.arrears[i]>=6&&!proprietor(b))b.out.push(i)
  if(b.lease==='walk')b.dues++
  if(!f.sewn.includes(r.k))f.sewn.push(r.k)
  if(!f.collections.includes(book[r.k].style))f.collections.push(book[r.k].style)
  c.xp('heart')
  c.log(brief(r)+'. '+(
    blocked(b,i)?['Lis holds on to one sleeve after you have taken the other. “No. The money first.”','Sabin has gone home. His mother has come into town with the bundle and will not go back without the money.','For the first time you see both sisters together. The chair is empty.'][i]:
      ['Lis wraps it round the same piece of paper you sent up with it. All the pencilled sums in the margin are gone.','Sabin asks you to take the long way out. The bailiff is at the door and he thinks he can reason with him.','The little uneven place is inside the seam. You have to hold it up to your eye to find it.'][i]))
}
function mark(c,b,r) {
  const trueName=r.mark
  r.mark=b.mark;r.forged=true
  b.stamps++
  c.mark('cutter','Put a private mark on someone else’s work')
  c.log('You cut through a single line of thread and out comes '+trueName+'. You cover the gap with a little folded scrap of the same cloth. '+r.mark+'. It comes off the tongue so much more easily than the truth.')
}
function claim(c,add,b) {
  const act=row(add,'Private label')
  const ownWork=wardrobe(c).filter(r=>r.piecework&&!r.forged)
  if(!ownWork.length)return
  const r=ownWork[0]
  const seal=b.stand==='credit'||c.job==='folio'||c.has('clothStamp')||proprietor(b)
  act('false','Replace the mark on '+shortName(r),'Sell as your own for +6. Relatives in the home market can recognise work. A complaint closes that counter to hand work.',()=>mark(c,b,r),'',1,seal?{}:{ink:1})
}
const homes=[['market','vine','quay'],['free','spire','court'],['fell','fenRafts','jade']]
export function quoted(c,r) {
  const b=c.f.shop,t=c.at
  if(!b||!r.hand)return {plus:0,warning:'',stop:''}
  const loan=b.loan?2:0
  const bad=r.forged&&homes[r.maker]?.includes(t)&&!proprietor(b)
  return {plus:(r.forged?6:0)+Number(!!r.piecework&&proprietor(b))*3-loan,
    stop:b.barred.includes(t)?'The outworkers have this counter closed to you.':'',
    warning:(bad?'A relative will recognise this. You keep the money but lose the counter. ':'')+(loan?'Two coins against your debt.':'')}
}
export function sold(c,r) {
  const b=c.f.shop
  if(!b||!r.hand)return
  b.sold++
  if(b.loan)b.loan=Math.max(0,b.loan-2)
  if(!r.forged||!homes[r.maker]?.includes(c.at)||proprietor(b))return
  b.barred.push(c.at)
  c.f.friends[c.at]=0
  c.log(titles[r.maker]+' left a second mark. The piece is already sold when someone at the next stall turns up the little tab inside the seam. A copy of your signature goes up beside the list of bad payers. You cannot sell your own pieces here again without buying the whole route.')
}
export function customFee(c) {
  const b=c.f.shop
  return b?.loan?2:0
}
export function paidOrder(c) {
  const b=c.f.shop
  if(b?.loan)b.loan-=2
}
function trouble(c,add,b) {
  const i=b.focus,act=row(add,'Pay book · '+titles[i]),owed=b.arrears[i]
  act('shut','Close the pay book','',()=>{b.focus=-1;c.log('The widow draws an ink line across every blank space.')},'',0)
  if(owed) {
    act('settle','Make good the short pay','Clear all arrears for this hand. They will work again.',()=>{
      b.paid+=owed
      b.arrears[i]=0;b.out=b.out.filter(j=>j!==i)
      c.log('You ask for a receipt. The widow says the blank line is your receipt.')
    },'',1,{coin:owed})
    if(!used(b,i))act('dock','Charge for damaged cloth','Erase the debt. They return under compulsion. Lose two acquaintance in each of their home markets.',()=>{
      b.arrears[i]=0;b.out=b.out.filter(j=>j!==i)
      homes[i].forEach(k=>{c.f.friends[k]=Math.max(0,(c.f.friends[k]||0)-2)})
      c.mark('dock','Charged a hand for a fictitious fault')
      c.log('A small standard flaw in a sample of cloth. There is no way to tell whose cloth it came from. The widow pricks the place with her pen. A fall of three coins per piece enters the book as a charge for waste.')
    },'',1,b.stand==='bailiff'||master(c)?{}:{coin:2})
  } else act('meet','Hear the household’s price','A claim on the next order, worth one grade of needlework.',()=>{
    b.arrears[i]=1
    b.trained=i
    c.log(hands[i][3]+' They show you a way to make the thread lie flat on both sides. One coin will stand against your name.')
  },b.trained!=null?'Use the previous lesson at the cutting table first.':'')
}
function terms(c,add,b) {
  const act=row(add,'White Stairs')
  for(const [i,[name,text]] of hands.entries()) {
    const q=b.queue.find(x=>x.i===i)
    if(q)act('collect'+i,'Collect from '+name,brief(q.item),()=>collect(c,q),q.until>c.hour?'Ready in '+(q.until-c.hour)+'h.':'')
    act('paybook'+i,'Open '+name+'’s book',text+' · '+b.counts[i]+' deliveries.',()=>{
      b.focus=i;c.log(hands[i][3])
    },'',0)
  }
  if(!b.lease)act('rate',b.rate==='posted'?'Short the next rates':'Restore posted rates',b.rate==='posted'?'No coin on dispatch. Lose one grade, owe three per piece. At six owed a household refuses.':'Pay on dispatch. Earlier debts stand.',()=>{
    b.rate=b.rate==='posted'?'short':'posted'
    c.log('The old rates are still visible under the chalk. The widow makes no effort to rub them out.')
  },'',0)
  const bookact=row(add,'Capital')
  if(!b.borrowed) {
    const cheap=b.stand==='credit'
    bookact('advance','Borrow on your mark','Receive 12 coins. Two withheld on each sale or fitting until '+(cheap?12:18)+' repaid.',()=>{
      b.borrowed=true;b.loan=cheap?12:18
      c.give('coin',12)
      c.log('The widow reaches into a cloth pocket tied round her waist. “I can lend you the price of what I’m wearing.” '+(cheap?'You turn the line over and fill in the capital twice. She signs the wrong one. No interest.':'She lends it at half as much again.'))
    })
  }
  if(b.loan)bookact('repay','Pay off the advance','Settle immediately.',()=>{
    b.loan=0;c.log('The widow cuts your signature in half and returns the smaller part.')
  },'',1,{coin:b.loan})
  if(!b.lease) {
    const n=b.stand==='capital'?1:3
    bookact('corner','Buy the stairs and the route','Twelve coins. Permanently bar refusals. Clear debts to the hands and reopen barred markets. +3 on sales of piecework.',()=>{
      b.lease='cartel';b.rate='short';b.barred=[];b.arrears=[0,0,0];b.out=[]
      c.mark('corner','Bought the stairs and the route')
      c.log('You take the back room. You move the table in front of the door so people can get only part of the way in before they have to say what they want. Lis comes first. She is here about the boy on the tin box. Is there a place for him? You take a fresh sheet of paper.')
    },b.loan?'Pay off your personal advance.':count(b)<n?'Collect '+n+' orders first.':'',2,{coin:12})
    bookact('picket','Stop the buying carts','Permanent. Forgo outside rate cuts, get work without payment inside the ring and collect dues. Add two strike pressure at Lorn. Close sales to Lorn’s factor.',()=>{
      b.lease='walk';b.rate='posted';b.barred.push('free');b.out=[];b.arrears=[0,0,0]
      c.mark('picket','Closed the stair to outside hands')
      c.log('It starts with a cut rein. The carts stand nose to tail down the street. You count the bundles and hand out the tickets that let a family work here at all. There are twelve too few. The last twelve families stay in the rain until well after dark. One woman has brought a stool.')
    },count(b)<2&&b.stand!=='lodger'?'Two deliveries or a hungry start.':'',3)
  }
  if(b.dues)bookact('skim','Collect stair dues','Three coins per delivery since the last collection.',()=>{
    c.give('coin',3*b.dues)
    c.log('The steward slides '+3*b.dues+' coins along the window ledge to your end. Who is to keep them is a question for another day.')
    b.dues=0
  })
  if((b.stand==='voice'||c.f.licence)&&c.f.introduced.length>b.show)bookact('admission','Charge for the pattern window','Five coins per new fashion capital reached.',()=>{
    c.give('coin',5*(c.f.introduced.length-b.show));b.show=c.f.introduced.length
    c.log('There is no room inside for another spectator. You make a little money letting people stand on the sill.')
  })
}
export function stairs(c,add) {
  if(c.at!=='clothStairs')return
  const b=c.f.shop
  if(!b) {
    add('sign','Give your trading name',{input:{label:'Mark to put on work',initial:c.name.slice(0,32),limit:32},hint:'Your means and clothes determine the place you get on the stair. '+entrances[condition(c)][1]},v=>agreement(c,v))
    return
  }
  if(b.focus>=0){trouble(c,add,b);return}
  terms(c,add,b)
  claim(c,add,b)
}
