import {all,ports,regions,portName,short,groups,uses,useOf,prices,join,show,has,change,roads,sign} from './goods.mjs'
import {money,logbook,firms,unit,quote,target,space,put,atSea,due,paths,disturbance} from './world.mjs'
import {held,status,visit} from './dealing.mjs'
import {owned} from './works.mjs'

export function accountsText(c){
  const f=c.f
  return 'Company funds '+f.balance+' · lifetime receipts '+f.revenue+' · expenses '+f.expense+' · balance on operations '+sign(f.revenue-f.expense)+
    '\nCompany shifts and freight use deposited coin. Withdrawals move money back into your bag. Transfers do not count as earnings.'+
    '\n\n'+f.logs.slice(0,f.full?24:6).join('\n')
}
export function accounts(c,add){
  const f=c.f
  const savings=[...new Set([5,20,100,c.count('coin')])]
  const draws=[...new Set([5,20,100,f.balance])]
  for(const n of savings)if(n>0&&n<=c.count('coin'))add('in'+n,'Deposit '+n,{group:'Company purse',hours:0,cost:{coin:n}},()=>{
    f.balance+=n; c.log('You put '+n+' in the safe.')
  })
  for(const n of draws)if(n>0&&n<=f.balance)add('out'+n,'Withdraw '+n,{group:'Company purse',hours:0},()=>{
    f.balance-=n;c.give('coin',n);c.log('You take '+n+' from the safe.')
  })
  if(f.logs.length>6)add('long',f.full?'Only recent entries':'Show 24 entries',{hours:0},()=>{
    f.full=!f.full; c.log('You turn the ledger round.')
  })
  add('porter','Carry loads for 4 coins',{hours:4,hint:'Earn money in your bag without touching stock.'},()=>{
    c.give('coin',4); c.log('When you put the last of them down it seems several inches farther to the floor than it did this morning.')
  })
}
const priceOf=(f,i)=>[40,52,60][i]+f.merchants[i].paid
const contacts=[
  ['Agna Pell','On the second tide','Agna took in her sister’s children two years ago. They sleep behind the scale house where she can hear them from the boat. There is flour on their shoes and under their fingernails. “When they wake,” she says, “everybody has gone. I’d pay a man to stay.”'],
  ['Cor Tal','The list at the bathhouse','Somebody has pinned a list of injuries over the hooks at the bathhouse. There is a number against every name. Cor wears his shirt into the bath. You see how much effort it costs him to get the right sleeve off. “I don’t know who put that up,” he says.'],
  ['Lev','The dyer’s daughter','The river runs blue where the rinsing kettles empty. Lev’s eldest daughter has a dye works upstream. The younger one keeps a laundry below it. Both are paying him rent and neither will sit at his table.']
]
const pathsFor=[
  [
    ['market','Bring breakfast to the children',{bread:3,exMilk:2},'Agna’s nephew sits down very straight. You ask him for a piece of bread and he watches while you eat it. “Can you do that again tomorrow?”'],
    ['coast','Hire a minder at the quay',{coin:12},'The woman you find has raised five boatmen and buried one. She has a key to the scale house from when it was a laundry.'],
    ['jade','Help Agna find the missing freight',{exSeal:1},'A double notch on the boat list. The cargo written off in the spring flood was taken ashore three days before it. There is a signature you have seen on the children’s school papers.']
  ],[
    ['mine','Fit the new hooks',{exNail:2,exPlank:2},'As you put up the last hook Cor takes the list down and fits it to the new board, a little higher than before. The missing name is his.'],
    ['high','Take the numbers to the surveyor',{exPaper:1,ink:1},'The surveyor was there the night the brake failed. Those are the rates the company paid for injuries. He writes a second column beside them. It is how much each man owes.'],
    ['brass','Make a working model of the brake',{exBronze:1,iron:1},'It catches beautifully each time you drop the weight. Then the oldest driver takes the model from the bench, holds it on the slope of a cart going down the ramp, and drops it. The weight hits the floor.']
  ],[
    ['free','Buy samples from both daughters',{cloth:2,exBlue:1},'The uncoloured cloth comes back with a faint mark in it like a cloud shadow. Lev presses his thumb against it. When he takes it off you can see the swirls.'],
    ['vine','Trace the stream to the vats',{exJar:2},'The dyer opens both yards to you. The water runs clear out of her last pond. You start walking downstream with a jar in each hand.'],
    ['woods','Find the third yard',{oil:1,rope:1},'At the last turn of the water wheel a trap opens in the silt. It lets out a pulse of blue water. The hidden room contains bales of cheap cloth stamped with Lev’s own mark. There is a bed in the corner.']
  ]
]
const endings=[
  [
    ['Show her the paper','Agna holds the page up to the light. “It’s his hand. He wrote like that even when we were little.” She calls for the children to be brought in and sends a boatman to fetch their father from the room he rents by the bridge.','Clear the loss. Gain the Ivory cargo rule and teach Agna to route food first.'],
    ['Arrange the return of the cargo','The grain reaches the steps in plain bags through half a dozen small landings. Agna lets you tell the story all the way through. Then she asks what you have promised her brother.','Gain 30 coins. Three yards receive grain.']
  ],[
    ['Put the brake on public trial','They do it on the shortest incline with the lightest tub. The catch fails. Cor pulls up his sleeve and turns slowly on the platform so even the people behind can see.','Receive the Carters’ union pin. A permanent emergency tool supply at the Delve.'],
    ['Refit the carts before the thaw','The old yard has never seen so much bright metal. In the bathhouse Cor strips to his waist for the first time in years. His daughter carries a clean shirt over one arm.','Get the Riveter’s apron. Upgrade the ore road for free.']
  ],[
    ['Sign as a witness','Lev closes the warehouse. There is no need to tell either daughter. Their two names appear together for the first time on the new lease.','Get the Jade reading glass and five bolts of real cloth.'],
    ['Move the tenant into the open','The little bed belonged to a boy for whom none of them had paid board. The settlement takes three evenings. On the fourth he reports to the daughters of the house for work, carrying a brush and a broad yellow dinner pail.','Gain two rolls of broadcloth and a supply of clothes at Lorn.']
  ]
]
function storyOptions(c,add){
  const f=c.f,i=f.partner,m=f.merchants[i],stage=f.arc[i],group=contacts[i][1]
  if(stage<3){
    const [p,label,cost,text]=pathsFor[i][stage]
    const skip=(stage===1&&[c.rank('heart')>=4,c.rank('lore')>=4,c.rank('craft')>=4][i])
    const location=portName(p)
    add('help',label+' · '+location,{group,disabled:p===f.port?'':'Visit '+location,cost:skip?{}:cost,
      hint:skip?'Use your training to arrange it without supplies.':'Help this merchant. Their larger loads can alter prices.'},()=>{
      f.arc[i]++;m.friend++; c.xp(['heart','lore','craft'][i],2); c.log(text)
    })
  }
  if(stage===3){
    for(const [j,[label,text,hint]] of endings[i].entries()){
      add('end'+j,label,{group,hours:3,hint:'Permanent. '+hint},()=>{
        f.arc[i]=4+j; c.log(text); c.mark('merchant'+i,label)
        if(i===0&&!j){c.give('exRule'); f.flags.grain=true}
        if(i===0&&j){
          c.give('coin',30)
          for(const p of ['market','coast','jade'])put(f,p,'exWheat',Math.min(9,space(f,p,'exWheat')))
        }
        if(i===1&&!j){c.give('exPin');f.towns.mine.toolAid=true}
        if(i===1&&j){
          c.give('exApron');f.links[1]??={level:1,total:0,traffic:0}; f.links[1].level=2
        }
        if(i===2&&!j){c.give('exGlass');c.give('cloth',5)}
        if(i===2&&j){c.give('exVelvet',2);f.towns.free.laundry=true}
      })
    }
  }
}
export function merchantText(c){
  const f=c.f,i=f.partner,m=f.merchants[i],stage=f.arc[i]
  return firms[i][0]+' · '+firms[i][1]+' · '+m.cash+' working cash · '+sign(m.gain)+' on completed runs · '+m.units+' loaded\n'+
    'Last · '+m.last+'\n'+(m.share?'Dividends paid '+m.paid:'You own no shares.')+
    '\n\n'+firms[i][3]+'\n\n'+(stage<3?contacts[i][2]+'\n'+(stage>0?pathsFor[i][stage-1][3]:''):stage===3?pathsFor[i][2][3]:endings[i][stage-4][1])
}
export function merchant(c,add){
  const f=c.f,i=f.partner,m=f.merchants[i],group='Partnership'
  storyOptions(c,add)
  if(!m.share){
    const n=priceOf(f,i)
    add('invest','Buy a quarter share',{group,cost:{coin:n},hint:'Collect a quarter of each positive daily result, rounded down, from tomorrow. Illiquid. You cannot sell the share.'},()=>{
      m.share=true; m.cash+=n;m.daily=m.gain;c.mark('partner','Joined a trading house')
      c.log('The company clerk taps a finger against the line about losses. Your liability stops here. The next pot of tea is brought out on a tray.')
    })
  }
  if(i===2&&c.done('wanted:guild')&&!f.flags.smuggle)add('runner','Buy Lev’s unmarked bales',{group,cost:{coin:9},hint:'The distribution guild can get three bolts of indigo broadcloth off the docks.'},()=>{
    c.give('exVelvet',3);f.flags.smuggle=true
    c.log('You give the name of a warehouse upriver. Three bolts without a stamp come down in a laundry barrow.')
  })
  add('houses','Other merchants',{group,hours:0},()=>{f.page='orders';c.log('You find the company registers in the clerk’s room.')})
}
// Personal contracts are separate from the automatic houses. Orders are fixed
// when taken. There is no collection or injury on a miss, just the lost bond.
function tenders(f){
  const d=f.day
  return firms.map(([owner,,cats],i)=>{
    const p=ports[(d*5+i*3+1)%ports.length]
    const t=f.towns[p], list=cats.flatMap(n=>groups[n][1])
    const picks=list.filter(k=>prices[k]<14)
    const priority=k=>(target(f,p,k)-(t.stock[k]||0)-atSea(f,p,k))*2+(t.need.includes(useOf[k])?5:0)
    const k=picks.reduce((a,b)=>priority(b)>priority(a)?b:a)
    const n=prices[k]<4?5:3
    const prize=prices[k]*n+10+f.merchants[i].friend*2+(f.charter==='fleet'?6:0)
    return {p,owner,i,goods:{[k]:n},prize,until:24*(d+4)}
  })
}
const summary=e=>show(e.goods)+' to '+portName(e.p)+' · '+e.prize+' coin'
export function ordersText(c){
  const f=c.f
  const e=f.ticket
  return (e?e.owner+' · '+summary(e)+' by '+due(e.until):'Daily shipping orders. Post 2 coin. The advertised payment includes your bond. Deliver from your bag or from the destination store by the stated hour.')+
    '\n\n'+firms.map(([who,label],i)=>who+' · '+label+' · '+f.merchants[i].units+' units loaded · '+sign(f.merchants[i].gain)+' on arrivals').join('\n')
}
export function orders(c,add){
  const f=c.f,e=f.ticket,group='Personal contract'
  if(e){
    const bin=f.towns[e.p].bin
    for(const store of [false,true]){
      const ok=store?has(bin,e.goods):Object.keys(e.goods).every(k=>held(c,k)>=e.goods[k])
      add(store?'deliverStore':'deliver','Deliver from '+(store?'store':'bag'),{group,hours:0,cost:store?{}:e.goods,
        disabled:e.p!==f.port?'Visit '+portName(e.p):ok?'':'Need '+show(e.goods),hint:summary(e)},()=>{
        if(store)change(bin,e.goods,-1)
        for(const [k,n] of Object.entries(e.goods))put(f,f.port,k,Math.min(n,space(f,f.port,k)))
        c.give('coin',e.prize); c.xp('heart',2); f.ticket=null;f.filled++; f.lastOrder=f.day
        c.mark('order','Made delivery on a house order')
        c.log('The factor strikes your name off the late list with evident relief. '+e.prize+' coins to you.')
      })
    }
    add('resign','Forfeit bond',{group,hours:0,hint:'End this contract immediately.'},()=>{
      f.ticket=null; c.log('Your slot goes to the next shipper. The clerk keeps your bond.')
    })
  }else if(f.lastOrder!==f.day){
    for(const job of tenders(f)){
      add('post'+job.i,summary(job),{group,hours:0,cost:{coin:2},hint:job.owner+' · deliver by '+due(job.until)+'. One completion per day.'},()=>{
        f.ticket=job; c.log('You sign for '+show(job.goods)+'. Destination · '+portName(job.p)+'.')
      })
    }
  }
  firms.forEach(([owner,label],i)=>add('house'+i,owner+' · '+label,{group:'Merchants',hours:0,hint:contacts[i][1]},()=>{
    f.partner=i; f.page='merchant';c.log(firms[i][3])
  }))
}
export function roadsText(c){
  const f=c.f
  const owned=Object.entries(f.links)
  return 'Carriers choose the quickest route when they leave. Disturbances add 6h at either end. Six units in one day add 3h to a road. A concession cuts 2h and collects 1 coin per 3 public freight units at midnight. Upgrade for twice the toll, 4h saved and weather protection.'+
    '\n\n'+(owned.length?owned.map(([i,x])=>roads[i].label+' · level '+x.level+' · today '+x.traffic+' · paid '+x.total).join('\n'):'Buy a concession here or at the other end of a road.')
}
export function concessions(c,add){
  const f=c.f,group='Concessions'
  for(const e of roads)if(e.a===f.port||e.b===f.port){
    const q=e.a===f.port?e.b:e.a
    const link=f.links[e.i]
    if(link?.level===2)continue
    const cost=link?{coin:22,exBrick:3,iron:1}:{coin:24,exPlank:2}
    add('build'+e.i,(link?'Pave ':'Lease ')+e.label,{group,cost,hours:4,hint:'Leads to '+portName(q)+' · '+(f.lanes[e.i]||0)+' units today.'},()=>{
      if(link)link.level=2
      else f.links[e.i]={level:1,traffic:0,total:0}
      c.xp('craft',2); c.mark('toll','Took up a road concession')
      c.log('The road crew set a little board at either end with a notch for every wagon to pass. You carry home the key to the toll chest.')
    })
  }
}
const titles={food:'Communal oven',fuel:'Fuel bank',clothing:'Mending room',tools:'Tool library'}
const schemes={food:{exBrick:3,exWheat:3},fuel:{wood:4,exCoal:2},clothing:{cloth:3,exWool:2},tools:{iron:2,exPlank:2}}
const charters={
  mutual:['Benefit society','Add 1 wage per crew. Every private shift restores 1 local health. Public carriers favour urgent loads.'],
  fleet:['Carrier company','Pay 1 less for each personal consignment. Freight contracts delivered on time pay 6 extra.'],
  freehold:['Free workshops','A trained master produces two extra units per shift instead of one.']
}
export function reliefText(c){
  const f=c.f,p=f.port,t=f.towns[p]
  return status(f,p)+'\n'+(t.ward?titles[t.ward]+' covers the last unit of its class every day.':'A permanent institution can meet one unit of local need each night. Choose one for this district.')+
    '\n\nFood, fuel, clothing and tools are household needs. Give from your bag to fill a gap directly. Relief gets through even when the public yard is full.'+
    '\n\n'+(f.charter?charters[f.charter].join(' · '):'For a company charter, deliver two contracts, open two works or take a trading share. Choose once.')
}
export function relief(c,add){
  const f=c.f,t=f.towns[f.port]
  if(!t.ward)for(const [k,cost] of Object.entries(schemes)){
    add('ward'+k,titles[k],{group:'Civic works',cost:{...cost,coin:Math.max(4,16-c.rank('heart')*2)},hours:4,hint:'Permanently cover one '+k+' per day here. Heart reduces construction cost.'},()=>{
      t.ward=k;c.xp('heart',3)
      c.log('You give the neighbours the keys. Before you leave they have made a duty list and crossed off two dead men.')
      if(ports.filter(p=>f.towns[p].ward).length===3){c.give('exPatch');c.mark('aid','Endowed three public institutions')}
    })
  }
  for(const group of t.need)for(const k of uses[group])if(held(c,k)>=1){
    add('aid'+k,'Give '+short(k),{group:'Emergency aid',cost:{[k]:1},hint:'Repair 2 health immediately and clear the '+group+' shortage.'},()=>{
      t.health=Math.min(8,t.health+2); t.need=t.need.filter(tag=>tag!==group)
      if(t.need.length===0)t.short=0
      f.relief++; c.xp('heart');c.log('You hand over the goods at the side gate. A chalk figure disappears from the board.')
    })
  }
  if(!f.charter)for(const [k,[label,hint]] of Object.entries(charters)){
    add('choose'+k,label,{group:'Company charter',cost:{coin:24},disabled:f.filled>=2||owned(f).length>=2||f.merchants.some(m=>m.share)?'':'Two orders, two workplaces or a share',hint:'Permanent. '+hint},()=>{
      f.charter=k;c.mark('charter','Chartered the '+label.toLowerCase())
      c.log('The clerk brings out the red ribbon. Your managers will now trade under the seal of the '+label.toLowerCase()+'.')
    })
  }
}
