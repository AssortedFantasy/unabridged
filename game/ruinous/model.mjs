// One bell per six game hours. All money, price marks and quantities are
// integers. A mark is one coin on one contract. The engine owns the clock.
import {trades} from '../path/trades.mjs'
import {short,portName,ports,prices,join,sign} from '../exchange/goods.mjs'
import {target,unit,atSea} from '../exchange/world.mjs'
export {short,portName,ports,prices,join,sign}
export const room='ruFloor'
export const yard=c=>c.state.flags.exchange
export const interval=6
export const next=c=>interval-c.hour%interval
export const hour=h=>'day '+(Math.floor(h/24)+1)+' at '+String(h%24).padStart(2,'0')+'h'
export const cap=(n,min,max)=>Math.min(max,Math.max(min,n))
export const num=n=>n.toLocaleString('en-US')
export const pct=n=>Math.round(n*100)+'%'
export function record(f,line){
  f.tape.unshift('№'+f.turn+'  '+line)
  if(f.tape.length>32)f.tape.pop()
}
export function say(c,line){record(c.f,line); c.log(line)}
export function valueInput(answer,high=1000){
  if(!/^[1-9][0-9]{0,8}$/.test(answer))return 0
  const n=Number(answer)
  return n<=high?n:0
}
export const inputs=(label,n=1)=>({label,limit:9,initial:String(n)})
// The district fixes are not wholesale unit prices. They value a whole
// delivery warrant plus its road premium. Prices ultimately follow stocks.
export const contracts=[
  ['Sheaf','vine','exWheat',42,'Grain','A wet harvest ruins the standing crop. A dry one means grain stacks as high as the mill.'],
  ['Black water','coast','exTar',55,'Pitch','Every dry dock between Shingle and Jade has to keep a month of pitch on hand.'],
  ['Green seam','mine','exCopper',62,'Copper','Copper for the borough clocks is sold at the pit head. You can hear the bell if you are down the shaft.'],
  ['Red road','sun','exBrick',39,'Brick','The desert tower is a buyer until it isn’t. A load that goes out unsold can cost more to bring back than it fetched.'],
  ['Fat lamb','steppe','exWool',46,'Wool','They price the year’s shearing by the first cut. The owner of the flock chooses the sheep.'],
  ['Cold smoke','frost','exCoal',50,'Coal','The steam yards pay for heat. A sack of wet coal has the same signature as a sack of dry.'],
  ['Blue room','free','exVelvet',85,'Indigo','There are months when a woman can pay her rent by cutting up a single blue coat.'],
  ['Long minute','brass','exClock',122,'Clocks','A ship with a broken movement misses her sailing. The price of missing a sailing is the ship.']
].map(([title,p,k,base,label,info],i)=>({title,p,k,base,label,info,i}))
export function security(i){
  return {mark:contracts[i].base,last:0,trend:0,ticks:[],owned:0,stop:0,take:0,
    volume:0,watch:null,hit:0,whisper:0,stack:0,carry:0,borrow:0,basis:0,total:0,call:0,top:0,bot:0}
}
export const markName=i=>contracts[i].label
export const seat=(c,i=c.f.which)=>c.f.lines[i]
export const book=(c,i=c.f.which)=>contracts[i]
export const series=x=>x.ticks.length?x.ticks.join(' → '):'No closes'
export function reference(c,i){
  const f=yard(c),{p,k,base}=contracts[i],t=f.towns[p],on=t.stock[k]||0
  const bid=unit(f,p,k,on+1,false)
  const goal=target(f,p,k)
  const inbound=atSea(f,p,k)
  const anchor=Math.max(7,Math.round(base*(0.45+0.55*bid/prices[k]))+Math.min(9,goal-on)-Math.min(10,2*inbound))
  return {on,bid,goal,inbound,anchor}
}
export const groups=[
  ['The Stocking','Passage Grain & Wool',0,4,'vine','exWheat','They rent the fields, the sheep and the men who walk behind them. If I own the wagons as well I can charge them twice.'],
  ['Four Hands','Wear & Furnishings',3,6,'free','exVelvet','She put the four sons on the letterhead. Two of them were dead before I signed the first bill.'],
  ['The Scuttle','Reach Fuel & Metal',5,2,'frost','exCoal','I’ve seen the carts stand idle a week in a snowstorm while our people named a price for fire.'],
  ['Easting','Coastal Instruments',7,1,'brass','exClock','I let my brother put a price on every failure to arrive. It was only after he died that I found his own ship in the book.']
].map(([nick,title,a,b,p,k,remark],i)=>({nick,title,a,b,p,k,remark,i}))
export function issuer(i){
  return {cash:180+i*60,debt:100+i*20,stock:0,insider:26+i*3,price:6+i*2,
    control:false,income:0,last:0,policy:'dividend',losses:0,calls:0,
    spent:0,units:0,raids:0,epoch:1,rights:0,block:0,tender:null}
}
const standing=[
  ['Pavement',0,10,4,18,1,'I pay you in the doorway. I don’t keep a chair for a person with less than the price of dinner.'],
  ['Day money',6,22,6,12,1,'I take cash from people in your line. Come before noon and take it out before dark.'],
  ['Trade paper',50,60,8,8,0,'I know your suppliers. I can collect from them and let them find you. That saves us a little.'],
  ['Names',200,180,12,5,0,'Of course I remember you. My man must have taken you for somebody else. Will you have anything?'],
  ['Families',900,680,16,3,0,'I have taken the liberty of putting you in the private book. I’m sure you know the stairs.']
]
// Calling effects are evaluated when orders are entered. A new career does
// not alter a signed loan or the strike of an existing contract.
export const practices={
  ward:'Blade guarantee · liquidation costs half as much on futures.',
  wolf:'Outriders give an exact count of expected deliveries in the next bell.',
  edge:'Bailiffs · take a pledged business from a defaulter at twice its ordinary recovery.',
  folio:'Certificate clerk · write one extra warrant series and halve early repurchase fees.',
  oracle:'See the direction of the next free price shock before giving orders.',
  glass:'Read the next three auction lots before they reach the floor.',
  waste:'Break a factory up for 50% more cash.',
  join:'Manufacture a shortage with two fewer units in your corner.',
  clock:'Extend a note once without a fee. Interest still runs.',
  palm:'A second seal on the same bill earns 50% more.',
  barter:'Dealers waive one coin of each futures ticket charge, down to zero.',
  salt:'No porter’s fee for lifting or dumping physical stock.',
  field:'Grain and wool carry no storage costs.',
  bear:'One additional bell before interest and maturity on a new loan.',
  ford:'Half price to intercept an inbound cargo.',
  hand:'Get the mortality report on every debt before purchase.',
  house:'Need 46 shares for control instead of 51.',
  oath:'Back a demand for payment without paying the clerk.'
}
export const prior={
  field:['I know that hook. If you had anything to reap with it you wouldn’t be here.','The grain clerk gives you one handling waiver every four bells.'],
  mill:['I saw you mend a bearing with a tin cup. I’ll lend against a workshop you can keep running.','A pledged workplace counts an extra 12.'],
  court:['I paid for the music. I can still hear you above the plates. Let me see what rate I can get.','One percentage point off all new interest.'],
  cell:['You recognise the weight on my desk. Yes, I bought it from the clerk who took your place.','Counterfeit receipts bring 10 more. All audits gain 5 percentage points.'],
  siege:['You have the look of a man who has eaten his belt. I know what a man like that will take from a debtor.','Forced sale of a debtor’s goods pays 8 more.'],
  chart:['We used to leave money under your atlas until the master came back. It never went missing.','Get the next district disturbance before it hits.']
}
export const collar=c=>practices[c.job]||'No calling on the register.'
export const origin=c=>prior[c.past]||['I can leave that space empty. You’ll find it expensive to put your name back in.','No references.']
export const identity=c=>trades[c.job]?.name||'No trade'
export function means(c){
  const x=yard(c),f=c.f
  const real=c.count('coin')+Math.max(0,f.cash-f.note)-f.arrears+x.balance
  const works=ports.reduce((n,p)=>n+x.towns[p].works.length,0)
  const credit=real+works*19+x.trains.length*10+Math.min(40,c.fame*2)
  const raw=credit>=900?4:credit>=200?3:credit>=50?2:real>=6?1:0
  const tier=Math.max(0,raw-Math.min(2,f.failures))
  const [name,,line,max,rate,fee,voice]=standing[tier]
  return {name,tier,real,works,voice,line,max,fee,rate:rate-Number(c.past==='court')+Math.min(f.failures,6)}
}
export const stake=f=>f.liens.reduce((n,v)=>n+v.value,0)
// Earlier loans promised the full custody value on sale. Honour those slips.
export const recovery=lot=>lot.sale??lot.value
export const scandal=f=>f.dirt.reduce((n,v)=>n+v.charge,0)
export const shares=f=>f.trusts.reduce((n,v)=>n+Math.floor(v.price*v.stock*0.5),0)
export const exposure=f=>f.lines.reduce((n,v)=>n+Math.abs(v.owned)*v.mark,0)
export const writer=f=>f.options.reduce((n,w)=>n+(w.n<0?Math.ceil(Math.abs(w.n)*w.strike*0.26):0),0)
export const intrinsic=(w,v)=>Math.max(0,(v.mark-w.strike)*w.direction)
export function buyout(c,w){
  const gain=w.n*intrinsic(w,c.f.lines[w.i])
  if(w.n>=0)return gain
  const remaining=w.expiry-c.f.turn
  const time=Math.ceil(-w.premium*remaining/w.length)
  const fee=Math.ceil(-w.n/(c.job==='folio'?2:1))
  return gain-time-fee
}
export const outstanding=f=>f.options.reduce((n,w)=>n+(w.n<0?-w.n*intrinsic(w,f.lines[w.i]):0),0)
export const maintenance=f=>Math.ceil(exposure(f)*0.6/f.ratio)+writer(f)
export const need=f=>Math.ceil(exposure(f)/f.ratio)+writer(f)
// Cover excludes expected gains, doubtful IOUs and uncalled fraud proceeds.
// Margin lenders credit 50% of shares, 100% of pledged cover
// and the unsecured portion of a signed loan until its exact expiry.
export const collateral=f=>f.cash+stake(f)+shares(f)-outstanding(f)
export const free=f=>collateral(f)-need(f)
export const drawable=f=>Math.max(0,Math.min(f.cash,free(f),f.cash-f.note-need(f)))
export const paperValue=f=>f.cash+f.liens.reduce((n,v)=>n+recovery(v),0)+f.trusts.reduce((n,v)=>n+v.stock*v.price,0)+f.options.reduce((n,w)=>n+w.n*intrinsic(w,f.lines[w.i]),0)-f.note-f.arrears
export const active=f=>!!(f.note||f.liens.length||f.options.length||f.dirt.length||f.bids.length||f.debts.length||f.lines.some(v=>v.owned||v.stack||v.borrow||v.watch)||f.trusts.some(t=>t.stock))
export function balance(c){
  const f=c.f
  return join(['Cash '+num(f.cash),'cover '+num(collateral(f)),'maintenance '+num(maintenance(f)),'loan '+num(f.note),f.arrears?'in collections '+num(f.arrears):null,f.warning?'CALL AT NEXT BELL':null])
}
// A single private stream lets the floor keep moving without changing chance
// rolls in any other campaign. Draws are restricted to effects.
export function draw(f,max){
  f.roll=(Math.imul(f.roll,1664525)+1013904223)>>>0
  return Math.floor(f.roll/4294967296*max)
}
export function choose(f,q){return q[draw(f,q.length)]}
export function sample(f,max){return Math.floor(((Math.imul(f.roll,1664525)+1013904223)>>>0)/4294967296*max)}
export const nameOf=(f,i)=>groups[i].title+' '+f.trusts[i].epoch
export const inventory=(c,i)=>yard(c).towns[contracts[i].p]
export function company(c){
  const f=c.f
  return f.name||c.name
}
export const prefix=(n,s='coin')=>num(n)+' '+s
export function movement(c){
  const f=c.f
  const total=paperValue(f)
  f.best=Math.max(f.best,total)
  if(total>=500&&!c.done('ruinous:seat'))c.mark('seat','Bought a seat in the private room')
  if(total>=10000&&!c.done('ruinous:turn'))c.mark('turn','Made five figures at the fixing')
  if(total>=1000000&&!c.done('ruinous:million'))c.mark('million','A fortune in seven figures')
}
