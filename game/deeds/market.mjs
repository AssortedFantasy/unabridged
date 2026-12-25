import {sites,current,active,prices,cell,create,credit,need,owned,mark,reputation,letter,headcount,
  residents,free,nav,link,pages,households,loc,hazards,clamp,waitingWeeks} from './base.mjs'
import {housed,startLease} from './leases.mjs'
import {first} from './people.mjs'
import {gone} from './aftermath.mjs'
const owners={
  wind:['Tilda Brace','A widow with a carting business. She needs a pair of hands at the depot.', 'Haul freight','wood',1],
  noise:['The yard company','A committee of foremen with a single book of bad debts. They pay for tools and iron.', 'Sharpen the cutters','ore',2],
  cold:['Ed Hall','An old soldier who spends half the year at his daughter’s house. He needs someone to light the fires.', 'Keep the house warm','wood',2],
  water:['The flood board','Three men in old uniforms, appointed to inspect the banks. They buy sacking and pay for mending.', 'Mend the sandbags','cloth',2],
  dry:['The water sellers','The family sends a different son to take the money every Friday. Each carries the same receipt book.', 'Repair the yokes','rope',3]
}
export const landlord=h=>owners[sites[h.at][3]]
const baseRent=at=>2+Math.floor(sites[at][2]/2)
const rebate=(c,at)=>(at==='spire'&&c.done('mask:baron')?8:0)+(owned(c,'maskSeal')?2:0)+(c.done('bar:charter')?1:0)
export const value=(c,at)=>Math.max(6,sites[at][1]-rebate(c,at))
export const cannotBuild=h=>h.miss>=2?'Pay a full mortgage instalment first':h.landlord?.arrears>=6?'Settle the owner’s arrears first':''
function establish(c,at,tenure,debt=0) {
  const f=c.f,h=create(at,c.hour,tenure,debt)
  f.houses[at]=h
  f.last=at
  nav(f,'main',{room:4})
  mark(c,'keys','Took the keys to a place of your own')
  if(tenure==='freehold') mark(c,'freehold','Bought the ground as well as the house')
  if(households(c).length>=3) mark(c,'three','Held three addresses')
  if(households(c).length>=8) mark(c,'eight','Kept a roof in eight towns')
  c.log('The key is stiff and the door has dropped an inch on its hinges. Someone has left a sound bed in the middle room. There is space for seven additions.')
  return h
}
export function listing(c) {
  const f=c.f,at=f.at,[name,price,trade,risk,exposure,p,desc]=sites[at]
  return name+' · '+loc(c,at)+' · '+desc+'\nMarket '+trade+'/5 · exposure '+exposure+'/5 · '+hazards[risk]+
    '\nPrice '+value(c,at)+(value(c,at)<price?' after allowances':'')+' coin from your purse. A head lease allows subletting. '+landlord({at})[0]+' owns the ground.\n'+
    (f.sold[at]>c.hour?'Unavailable for another '+(f.sold[at]-c.hour)+' hours.':'You can work in the salvage yard before signing.')
}
export function purchase(c,add) {
  const f=c.f,at=f.at,cost=value(c,at),p=sites[at][5]
  const group='Acquire the house'
  if(!(f.sold[at]>c.hour)) {
    add('cash','Buy the freehold',{group,cost:{coin:cost},hint:'Keep all receipts and the right to sell.'},()=>establish(c,at,'freehold'))
    const down=owned(c,'deedsWrit')?0:3,owing=cost+4-down
    add('finance','Take a mortgage',{group,cost:down?{coin:down}:{},hint:'Owe '+owing+' in payments of up to 3 per week. Two missed instalments freeze construction.'},()=>{
      establish(c,at,'credit',owing)
    })
    add('rent','Sign a head lease',{group,cost:{coin:1},hint:'Pay '+baseRent(at)+' weekly. Get a kitchen. Earn a right to buy.'},()=>{
      const h=establish(c,at,'tenancy')
      h.plan[3]=cell('stove','ore',3)
      h.landlord={rate:baseRent(at),credit:0,arrears:0,paid:0,good:0,talk:-1,labour:-1,dispute:false,papers:0}
      c.log(landlord(h)[1]+' In the kitchen the chimney is drawing well.')
    })
    if(!gone(c,p)&&!housed(c,p)) add('trust','Take stewardship with '+first(p),{group,hours:4,hint:'No purchase fee. A protected household stays at 2 rent. Share half of receipts. Cannot sell.'},()=>{
      const h=establish(c,at,'trust');startLease(c,h,4,p,2)
      mark(c,'steward','Put a sitting tenant before a purchase price')
    })
  }
  link(c,add,'salvage','Work in the salvage yard','salvage','Earn money or materials.','Before signing')
  link(c,add,'bank','Open the estate account','money','Withdraw earnings to your purse.','Before signing',{bankBack:'offer'})
}

export function ownerWeek(c,h,entries) {
  const f=c.f,x=h.landlord
  if(!x) return
  const bill=Math.max(0,x.rate-x.credit)
  const paid=Math.min(bill,f.reserve)
  credit(f,-paid)
  x.paid+=paid+Math.min(x.credit,x.rate)
  x.credit=0;x.arrears+=bill-paid
  if(paid===bill) x.good++
  else x.good=Math.max(0,x.good-1)
  entries.push('ground −'+paid+(x.arrears?' ('+x.arrears+' due)':''))
  if(x.arrears>=6) letter(f,sites[h.at][0]+': the owner has stopped building until you deal with the arrears.')
  if((h.weeks+1)%3===0&&!x.dispute) {
    x.dispute=true; x.rate++
    entries.push('weekly rent rises to '+x.rate)
    letter(f,landlord(h)[0]+' asks an extra coin for '+sites[h.at][0]+'. You may challenge the increase.')
  }
}
const buyout=(c,h)=>Math.max(3,value(c,h.at)-Math.floor(h.landlord.paid/2))
const asking=(c,h)=>Math.floor(value(c,h.at)*0.6)+Math.max(0,h.plan.filter(active).length-2)+h.projects.length*2
export function titleScene(c) {
  const h=current(c),x=h.landlord
  if(x) return landlord(h)[0]+' · '+landlord(h)[1]+'\nHead rent '+x.rate+' · labour credit '+x.credit+' · arrears '+x.arrears+' · paid '+x.paid+
    ' · good weeks '+x.good+'\nYou may buy after two good weeks. Half your total payments count towards a purchase. Every third week brings a possible increase.'
  if(h.tenure==='trust') return 'The freehold belongs to the housing trust. You keep half the takings, rounded up. The property stays with the tenants permanently.'
  return prices[h.tenure]+' · remaining charge '+h.debt+' · estimated sale '+asking(c,h)+' coin. The buyer will require a clear title, vacant rooms and no staff. Fixtures you installed come back to you.'
}
export function titleActions(c,add) {
  const f=c.f,h=current(c),x=h.landlord
  if(h.tenure==='trust') return
  if(x) {
    const [owner,,task,item,extra]=landlord(h)
    add('duty',task,{group:'The owner',hours:6,disabled:x.labour===h.weeks?'Already worked this week':'',
      hint:'Two coin of credit against next rent. Or supply materials instead.'},()=>{
      x.credit+=2;x.labour=h.weeks;c.xp('craft',1)
      c.log('You are told when to report and when you can leave. The intervening time belongs to '+owner+'.')
    })
    add('material','Supply the owner',{group:'The owner',cost:{[item]:1},disabled:x.labour===h.weeks?'Already contributed this week':'',
      hint:(2+extra)+' credit in place of labour. Unused credit expires at rent day.'},()=>{
      x.credit+=2+extra;x.labour=h.weeks
      c.log('You insist on a receipt. The supplier objects, then apologises and gives you two.')
    })
    if(x.arrears) {
      const n=Math.min(x.arrears,f.reserve)
      add('redeem','Pay '+n+' in arrears',{group:'The owner',disabled:n?'':'Deposit money in the estate first.'},()=>{
        credit(f,-n);x.arrears-=n;x.paid+=n;c.log('You carry the clean receipt home in your hand.')
      })
      if(x.talk!==h.weeks) add('abatement','Ask for time to pay',{group:'The owner',hours:3,
        hint:'Waive up to 3 in arrears. One chance each week.',disabled:c.rank('heart')>=2||x.good||owned(c,'maskSeal')?'':'Need heart 2, one good week or the Elector’s seal.'},()=>{
        x.arrears=Math.max(0,x.arrears-3);x.talk=h.weeks
        c.log('For the first time the owner asks how much you take home. The amount seems to surprise them.')
      })
    }
    if(x.dispute) {
      add('accept','Accept the new rent',{group:'Challenge',hint:'Earn a good week toward purchase.'},()=>{
        x.good++;x.dispute=false;c.log('The extra coin is entered in red below the old figure.')
      })
      const right=owned(c,'deedsCharter')||c.done('bar:admitted')||c.rank('lore')>=3
      add('object','Appeal the increase',{group:'Challenge',hours:4,cost:right?{}:{ink:1},hint:'Restore the old rate. A charter, admission to court or lore 3 saves ink.'},()=>{
        x.rate--;x.dispute=false;x.papers++
        mark(c,'appeal','Made a successful appeal as a tenant')
        c.log('The bench asks where the extra room is. The owner has not brought a drawing of one. The application falls.')
      })
    }
    const fee=buyout(c,h)
    add('buyout','Buy the ground for '+fee,{group:'Title',hint:'Pay from the estate account. Keep your improvements.',
      disabled:x.arrears?'Clear the arrears first':x.good<2?'Need two good weeks':need(f,fee)},()=>{
      credit(f,-fee);h.tenure='freehold';h.landlord=null
      mark(c,'buyout','Bought the house you used to rent')
      c.log('The former owner reads what you have written very carefully and signs. You are allowed to keep the rent book.')
    })
  }
  if(h.debt) {
    link(c,add,'week','See the mortgage','week','Make payments in the weekly accounts.','Title')
    return
  }
  const disabled=headcount(h)?'Move the tenants by agreement first':h.staff.length?'Settle with your workers first':
    f.errand?.from===h.at?'Settle the delivery first':x?.arrears?'Clear the arrears':''
  const sale=x?0:asking(c,h)
  add('sell',x?'Give back the keys':'Sell to the broker for '+sale,{group:'Title',disabled,
    hint:'Permanent. Recover installed items. Lose all rooms, improvements and stores. Relisted in four weeks.'},()=>{
    for(const r of h.plan) if(r) for(const k of r.things)c.give(k)
    credit(f,sale); f.sold[h.at]=c.hour+672;delete f.houses[h.at]
    nav(f,'offer')
    c.log('You wait in the street to hear the new key turn in the lock. Then you go on.')
  })
}

export function listScene(c) {
  const f=c.f
  if(f.menu==='mail') return f.mail.join('\n')||'There are no messages on the nail.'
  if(f.menu==='book') return 'Properties · '+households(c).length+' · estate '+f.reserve+' coin. Inspect the addresses here. Manage buildings by visiting the actual street.'
  return 'The agent has marked '+Object.keys(sites).length+' addresses on a county map. Travel there with surveying on to inspect the house. The hall and one bedroom are sound at each address.'
}
export function lists(c,add) {
  const f=c.f
  if(f.menu==='mail') {
    if(f.mail.length) add('clear','Clear old messages',{...free},()=>{f.mail=[]})
    return
  }
  if(f.menu==='book') {
    pages(c,add,households(c),h=>{
      const wait=waitingWeeks(c,h)
      add('address'+h.at,sites[h.at][0]+' · '+loc(c,h.at),{...free,group:'Holdings',hint:prices[h.tenure]+' · '+headcount(h)+' households · '+wait+' weeks due.'},()=>{
        c.log(sites[h.at][0]+' · '+(h.ledger||'No rent collected.')+' '+(h.landlord?'Head rent '+h.landlord.rate+'.':'')+
          ' Residents: '+(residents(h).map(first).join(', ')||'none')+'. '+h.staff.length+' employees.')
      })
    })
    return
  }
  pages(c,add,Object.keys(sites),at=>{
    const [name,,trade,risk,exposure,p,text]=sites[at]
    add('read'+at,loc(c,at)+' · '+name,{...free,group:'County survey',hint:trade+' trade · '+risk+' '+exposure+' · '+(f.houses[at]?'held':value(c,at)+' coin')},()=>{
      c.log(name+' · '+text+' '+hazards[risk])
    })
  })
}
