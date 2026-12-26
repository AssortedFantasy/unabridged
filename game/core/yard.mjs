// The Piece Yard. Cargo is held as individual lots in the save while
// loaded. Unload freely until dispatch. All amounts are quoted up front,
// including the weather, freight, wages and any share of the local works.
import {builds,goods,job,keys,places,shop,skill,title,tool,trades} from './goods.mjs'
import {bonusText,give,known,licensed,pack,takeCalling,working} from './bench.mjs'
import {news,units} from './lives.mjs'
import {weather} from '../weather/climate.mjs'
const goodsAt=Object.fromEntries(keys.flatMap(id=>Object.keys(trades[id][7]).map(k=>[k,id])))
const routes=[
  ['quay','The night ferries',5,2,['bake','fish','wood'],'The crew divide the load on the stage and carry it aboard in their arms. You receive a tally stick with a bit of blue paint on the end.'],
  ['pass','The drove camps',9,4,['salt','oil','ore'],'The last driver counts the packages off on his fingers, holding the reins in his teeth. The horses are already halfway up the road.'],
  ['vine','The great kitchens',8,4,['bake','fish','salt'],'The parcels go over the wall hand to hand. There is a terrible clatter from the kitchen as the pans come off their hooks.'],
  ['green','The weavers’ quarter',4,1,['spin','herb','oil'],'A woman at the long window calls the order down to the street. The children come running to count the change.'],
  ['orchard','The visiting service',10,5,['herb','spin','wood'],'At the door of the surgery they weigh everything twice. The second weight is for the account of the households that will share it.'],
  ['mine','The stamping floor',7,3,['ore','wood','spin'],'The carrier has left a mark in the margin of the bill for every stair between the gate and the floor.'],
]
const basicPrice=k=>trades[goodsAt[k]][7][k]
const avail=c=>Object.keys(goodsAt).filter(k=>c.has(k)&&known(c,goodsAt[k]))
const joined=c=>keys.filter(k=>known(c,k))
const capacity=c=>3+Math.min(3,c.trait('haul'))+Number(c.f.truck)
const held=f=>f.freight.length
const saleable=c=>[...new Set(c.f.freight)]
const shares=c=>c.f.freight.reduce((n,k)=>n+units(c,goodsAt[k]),0)
const mastery=c=>keys.filter(k=>licensed(c,k))
function quote(c,j) {
  const [id,,hours,fee,favourites]=routes[j],w=weather(c,id)
  const trade=c.f.freight.map(k=>goodsAt[k])
  const tarped=c.f.hood||c.trait('rain')>=2
  const rough=w.wet||w.frost||w.heat
  const loss=rough&&!tarped?2:0
  const time=Math.max(2,hours+(w.storm?5:w.fog?3:w.wet?2:0)-Math.min(3,c.trait('speed')))
  const ask=trade.filter(k=>favourites.includes(k)).length
  const special=Number((j===2&&c.done('feast:first'))||(j===4&&c.done('kin:rounds')))
  const gross=c.f.freight.reduce((n,k)=>n+basicPrice(k)+2,0)+ask*(3+special)+2*shares(c)
  const labour=c.f.partner?Math.min(4,gross):0
  const rent=Math.max(0,fee-Math.floor(c.rank('guile')/3)-Number(c.f.truck))
  const premium=Number(c.f.freight.length>=3&&ask===c.f.freight.length)
  const proceeds=Math.max(0,gross+premium*4-rent-loss-labour)
  return {time,proceeds,ask,loss,rent,labour,premium,w}
}
function via(c,add) {
  const f=c.f,group='Delivery book'
  if (f.out) {
    const j=f.out.route,start=f.out.due-c.hour
    add('cart:bill','Collect '+f.out.pay+' coin',{group,disabled:start>0?'Due in '+start+' h.':'',
      hint:routes[j][1]+'. Returns are held until you come back.'},()=>{
      const {pay,premium,stock,labour}=f.out
      f.out=null
      f.receipts++
      f.bookings[j]++
      f.profit+=pay
      c.xp('guile',premium?3:1)
      give(c,{coin:pay,...stock})
      c.log(routes[j][5]+' Your share comes to '+pay+' coin.'+(labour?' Your partner returns with '+pack(c,stock)+'.':''))
      if (premium) c.mark('priority','Filled a whole cart with goods in demand')
      if (f.bookings.every(Boolean)) c.mark('routes','Supplied six markets out of the Piece Yard')
      if (f.receipts===1) c.log('The carriers will now let you fit out a cart and take a partner on the road.')
    })
    if (start>0) add('cart:wait','Wait for the carrier',{group,scheduled:true,hours:start},()=>c.log('You wait under the pent roof. The carrier gets back just as the first lamps go up.'))
    return
  }
  if (f.panel==='send') {
    for (const [i,[,name,,,wants]] of routes.entries()) {
      const r=quote(c,i)
      add('cart:go'+i,name+' · '+r.proceeds+' coin',{group:'Freight quotes',hours:1,
        disabled:held(f)>capacity(c)?'Unload excess stock or equip hauling gear.':'',
        hint:r.time+' h · '+r.w.kind+'. Wants '+wants.map(job).join(', ')+'. '+r.ask+' matching. After '+r.rent+' freight, '+r.loss+' weather loss and '+r.labour+' wages.'},()=>{
        const stock={}
        if (f.partner) stock[routes[i][4].map(k=>Object.keys(trades[k][7])[0])[f.receipts%3]]=1
        f.out={route:i,pay:r.proceeds,due:c.hour+r.time,premium:r.premium,stock,labour:r.labour}
        f.panel=''
        f.freight=[]
        c.log('You wait until each line is signed. '+name+' · '+r.proceeds+' coin due in '+r.time+' hours. The weather risk passes to the carrier from here.')
      })
    }
  } else if (f.panel==='cart') {
    const load=avail(c)
    for (const [j,k] of load.entries()) add('cart:load'+k,'Load '+c.item(k).name,{group:'Stock · '+(Math.floor(j/7)+1),hours:0,
      cost:{[k]:1},disabled:held(f)>=capacity(c)?'Cart full.':'',hint:job(goodsAt[k])+' · '+c.count(k)+' held. Unload before dispatch at no charge.'},()=>{
      f.freight.push(k)
      c.log('One more lot on the cart. '+c.item(k).name+'.')
    })
    for (const k of saleable(c)) add('cart:back'+k,'Unload '+c.item(k).name,{group:'On the cart',hours:0},()=>{
      f.freight.splice(f.freight.indexOf(k),1)
      c.give(k)
      c.log('You cross out a line on the bill.')
    })
    if (held(f)) add('cart:dispatch','Compare freight quotes',{group,hours:0},()=>{
      f.panel='send'
      c.log('Three or more lots all in demand earn a further four coin. Everything listed is net of wages and charges.')
    })
  }
}
function section(c,add,id,labelText,hint) {
  add('yard:'+id,labelText,{group:'Piece Yard',hours:0,hint},()=>{
    c.f.panel=id
    c.log(hint)
  })
}
export function yardScene(c) {
  const f=c.f
  const queue=f.out?'Away · '+routes[f.out.route][1]+' · '+f.out.pay+' coin '+(f.out.due>c.hour?'in '+(f.out.due-c.hour)+' h.':'ready.'):
    'Cart '+held(f)+'/'+capacity(c)+' · '+(f.freight.map(k=>c.item(k).name).join(', ')||'empty')+'.'
  switch(f.panel) {
    case 'cart':return queue+'\nLoad the products of shops where you’ve made an agreement. '+(avail(c).length?'':'No other eligible stock in your bag.')
    case 'send':return queue+'\nSend a load now or return to packing. Three matching lots with nothing else earn 4 extra coin. Gear for rain, speed and haul affects the quote.'
    case 'call':return 'Declared trade · '+(f.calling?job(f.calling):'none')+'. Sign an agreement and finish one first quality batch or three ordinary ones to declare. Only one trade at once.'
    case 'make':return 'The bench is common property. Club pieces from different workshops into equipment here.'
    case 'guide':return keys.map(k=>title(k)+' off '+c.place(trades[k][0]).name+' · '+job(k)+' · '+skill(k)+' '+c.rank(skill(k))+' · '+working(c,k).runs+' batches.').join('\n')
    case 'firm':return 'Returns collected · '+f.receipts+' · '+f.profit+' coin in receipts. '+f.bookings.filter(Boolean).length+'/6 markets served.\n'+[f.hood?'Canvas tilt':'',f.truck?'Own cart':'',f.partner?'Equal partner':''].filter(Boolean).join(' · ')
    default:return joined(c).length?queue+' '+joined(c).length+'/8 workshop agreements. '+(f.calling?'Working as '+job(f.calling)+'.':''):'Each day job has a workshop off the same road. To work for yourself, finish a batch there and negotiate a share. Start at Beck’s Back Oven off the green with a loaf of bread.'
  }
}
export function yardActions(c,add) {
  const f=c.f,group='The carriers'
  if (!f.panel) {
    section(c,add,'guide','Read the work board','Look up the eight shops, who works there and what you can make.')
    if (joined(c).length) {
      section(c,add,'call','Trade papers','Choose one occupation. It adds a skill, a trait and an extra share to that day job.')
      if (!f.out) section(c,add,'cart','Pack a delivery','Load, compare the offers from six markets, then dispatch. Only the stock of participating shops can travel.')
      else via(c,add)
    }
    section(c,add,'make','Use the common bench','Make equipment by bringing together the work of different trades.')
    if (f.receipts) section(c,add,'firm','The carrying business','Progress on your own cart and your arrangement with the carriers.')
    if (news(c).length) add('yard:news','Trace news of your agreements',{group:'Piece Yard',hours:0},()=>c.log(news(c).join('\n')))
    return
  }
  const back=f.panel==='send'?'cart':''
  add('yard:back',back?'Back to packing':'Back to the yard',{group:'Piece Yard',hours:0},()=>{
    f.panel=back
    c.log(back?'You take the sheet back to the scale.':'You step away from the counter.')
  })
  if (f.panel==='cart'||f.panel==='send') via(c,add)
  if (f.panel==='call') {
    for (const id of mastery(c)) if (f.calling!==id) add('yard:declare'+id,'Declare '+job(id),{group:'Trade papers',hours:0,hint:bonusText(id)},()=>takeCalling(c,id))
    if (f.calling) add('yard:leave','Put your papers away',{group:'Trade papers',hours:0,hint:'Remove all occupation bonuses. Keep your qualifications.'},()=>{
      f.calling=''
      c.log('You close the packet and run a length of ribbon around it. There is no charge for signing again.')
    })
  }
  if (f.panel==='make') for (const [id,cost] of builds) add('yard:make'+id,'Make '+c.item(id).name.toLowerCase(),{
    group:'Common bench',hours:c.rank('craft')>=4?1:2,cost,hint:Object.entries(goods[id].traits).map(([k,n])=>'+'+n+' '+k).join(', ')+'. Equip from Character.'},()=>{
    c.give(id)
    c.xp('craft',2)
    c.log('You scratch a mark under the joint where it will stay bright. '+c.item(id).name+' · '+c.item(id).desc)
  })
  if (f.panel==='guide') for (const id of keys) {
    add('yard:read'+id,job(id),{group:'Where to work',hours:0,
      hint:c.place(trades[id][0]).name+' · '+title(id)+'. '+bonusText(id)},()=>{
      c.log(title(id)+' · '+trades[id][6]+'\n'+Object.entries(trades[id][7]).map(([k,n])=>c.item(k).name+' · '+n+' coin').join('\n')+'\nTool · '+c.item(tool(id)).name+'. '+c.item(tool(id)).desc)
    })
  }
  if (f.panel==='firm') {
    if (!f.hood) add('yard:hood','Fit a cart tilt',{group,cost:{coreCanvas:1,coreWax:1},hint:'Eliminate losses to weather.'},()=>{
      f.hood=true
      c.log('The new cover sits a little high above the tailboard. Someone going your way could sleep there.')
    })
    if (!f.truck) add('yard:truck','Buy out the old cart',{group,cost:{coin:18,coreBoard:1,coreNail:1},
      hint:'One more lot and 1 coin less freight on future loads.'},()=>{
      f.truck=true
      c.log('The old owner watches while you replace the broken plank in the bed. Then he hooks the drag chain back into its place and walks away very quickly.')
    })
    if (!f.partner) add('yard:partner','Offer Eb a place',{group,disabled:f.receipts<2?'Collect two deliveries first.':'',
      hint:'4 coin from each future load. Eb brings one local product home with him instead of running empty.'},()=>{
      f.partner=true
      c.log('Eb has worked the length of the pass for twenty years. He takes your offer to his daughter at the loom before he puts his name to it. “It was her money that kept the mule, last winter.”')
    })
    else add('yard:split','Settle accounts with Eb',{group,hours:0,hint:'No more wages or return goods on future runs. You can hire him again.'},()=>{
      f.partner=false
      c.log('You divide up the harness and give Eb the good reins. He will still be running the road when you need him again.')
    })
  }
}
