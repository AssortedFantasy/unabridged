import {ready,canCall,reroute,eta,atHome,title,bagTitle,staff,onDay,give,summary,all} from './roads.mjs'
import {fast} from './bench.mjs'
import {clipping} from './wire.mjs'
import {receive} from './letters.mjs'

const key=f=>f.mail.find(b=>b.n===f.pick)
const leg=(c,b)=>b.due?title(c,b.at)+' → '+title(c,b.way[0])+' · '+onDay(b.due):'Ready at '+title(c,b.at)
const contents=(c,b)=>b.goods&&Object.keys(b.goods).length?summary(c,b.goods):''
const order=(c,f)=>[...f.mail].sort((a,b)=>Number(ready(c,b))-Number(ready(c,a))||a.due-b.due)
const movable=(c,b)=>canCall(b)&&b.dst!==c.at
const landing=(c,b)=>b.returnTo&&!canCall(b)?' · reply to '+title(c,b.returnTo):''
function take(c,b,show) {
  const f=c.f
  f.mail=f.mail.filter(p=>p.n!==b.n)
  f.collected++
  if(b.goods)give(c,b.goods)
  if(b.kind==='letter'||b.kind==='answer')receive(c,b)
  else if(b.kind==='bulletin')clipping(c,b)
  else show('bags',b.name+' · '+(contents(c,b)||'Received.')+(b.text?'\n\n'+b.text:''))
}
const stats=(c,f)=>f.mail.length+' pieces · '+atHome(c).length+' ready here. Return address · '+title(c,f.home)+'.'
export function windowScene(c) {
  const f=c.f
  if(f.page==='bags')return stats(c,f)+'\n\nA request, report or reply in transit has an outward destination and a return address. Change the latter before the carrier turns round, or forward returned mail to this stop.'
  if(f.page==='bag') {
    const b=key(f),[name,desc]=staff[b.rider]
    return b.name+' · '+name+'\n\n'+desc+'\n\n'+leg(c,b)+(b.due?'\nRemaining · '+b.way.map(k=>title(c,k)).join(' → ')+' · about '+eta(c,b)+'h':'')+landing(c,b)+(contents(c,b)?'\nManifest · '+contents(c,b):'')
  }
  if(f.page==='routing')return stats(c,f)+'\n\nOnly new post goes to a new address. Old mail keeps its instructions until forwarded. A moving bag turns at the next stop. Runners follow public roads and check the weather at the start of each leg.'
}

export function windows(c,add,show) {
  const f=c.f
  if(f.page==='bags') {
    const pages=Math.max(1,Math.ceil(f.mail.length/6))
    const start=f.sheet%pages*6
    const orders=atHome(c).filter(b=>b.kind==='goods')
    if(orders.length>1){
      const stock={}
      for(const b of orders)for(const [k,n] of Object.entries(b.goods))stock[k]=(stock[k]||0)+n
      add('unpack','Collect '+orders.length+' shop parcels',{hours:0,group:'Track or collect',hint:summary(c,stock)+'. Keep personal mail sealed.'},()=>{
        give(c,stock)
        f.mail=f.mail.filter(b=>!orders.includes(b))
        f.collected+=orders.length;f.sheet=0
        c.log('The clerk checks the shop labels against your counterfoils. '+summary(c,stock)+'.')
      })
    }
    for(const b of order(c,f).slice(start,start+6))add('bag'+b.n,bagTitle(c,b),{hours:0,group:'Track or collect',hint:leg(c,b)+landing(c,b)},()=>{
      f.pick=b.n
      show('bag','A red number on the label. '+b.n+'.')
    })
    if(pages>1)add('more','Next page · '+(f.sheet%pages+1)+'/'+pages,{hours:0,group:'Track or collect'},()=>{
      f.sheet=(f.sheet+1)%pages;c.log('The ready bags are always at the front.')
    })
    add('routing','Forwarding and express',{hours:0,group:'Address',hint:'Set the return address, call in the mail or spend a voucher to travel.'},()=>show('routing','The postmaster checks the road book.'))
    const next=f.mail.filter(x=>x.due).sort((a,b)=>a.due-b.due)[0]
    if(next)add('wait','Wait for the next change of horses',{scheduled:true,hours:next.due-c.hour,group:'Track or collect',hint:leg(c,next)},()=>c.log('The first rider is due shortly.'))
  }
  if(f.page==='routing'){
    if(f.home!==c.at)add('set','Use '+title(c,c.at)+' for new mail',{group:'Address',hours:0},()=>{
      f.home=c.at;c.log('Orla’s clerk takes your name off one page and writes it at the top of the next.')
    })
    const reroutable=f.mail.filter(b=>movable(c,b)||!canCall(b)&&b.returnTo!==c.at)
    if(reroutable.length)add('all','Call all mail here',{group:'Address',hours:0,hint:'Update '+reroutable.length+' addresses. A runner on the road turns after the next leg.'},()=>{
      for(const b of reroutable)if(canCall(b))reroute(c,b,c.at,b.swift||fast(c));else b.returnTo=c.at
      c.log('The bags will regroup here. New mail still goes to '+title(c,f.home)+'.')
    })
    if(c.has('msgSeat')||c.state.bag.fleetPass)for(const k of c.place(c.at).links.filter(j=>all.includes(j))) {
      add('ride'+k,'Ride to '+title(c,k),{group:'Post seat',hours:0,cost:c.has('msgSeat')?{msgSeat:1}:{fleetPass:1}},()=>{
        c.move(k)
        c.log('You ride on the mail between the driver’s boots. The noise of the horn reaches the next turn a little after you do.')
      })
    }
    add('bags','See all bags',{hours:0,group:'Address'},()=>show('bags','The runner checks the foot of each sack.'))
  }
  if(f.page==='bag') {
    const b=key(f),group='Routing'
    if(ready(c,b))add('take','Collect '+b.name,{hours:0,group:'Here'},()=>take(c,b,show))
    if(b.due&&b.at===c.at&&canCall(b))add('catch','Catch the carrier before the next stop',{hours:0,group:'Here',hint:'Collect here.'},()=>take(c,b,show))
    if(movable(c,b))add('call','Forward to '+title(c,c.at),{hours:0,group},()=>{
      reroute(c,b,c.at,b.swift||fast(c));c.log('The postmaster sends a wire to the next stop.')
    })
    if(!canCall(b)&&b.returnTo!==c.at)add('back','Send the answer here',{hours:0,group},()=>{
      b.returnTo=c.at;c.log('You have left word for the return journey.')
    })
    if(b.due) {
      const h=eta(c,b)
      add('wait','Wait for this leg of the journey',{group,scheduled:true,hours:h,hint:'Up to the destination shown. A return journey starts there for replies and orders.'},()=>c.log('You pull a chair to the window.'))
      if(!b.swift&&(b.way.length>1||!canCall(b)))add('express','Send express from the next stop',{group,hours:0,cost:fast(c)?{}:c.has('msgWafer')?{msgWafer:1}:{msgWaybill:1},
        hint:'One hour per remaining road, including the reply.'},()=>{
        b.swift=true;c.log('The relay stables have the description of your bag.')
      })
    }
    add('bags','Back to all bags',{hours:0,group:'Routing'},()=>show('bags','The clerk moves down to the next line.'))
  }
}
