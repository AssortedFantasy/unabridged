// Optional wheel crossover. A slip attaches only to the next single-heat
// or fishing start. The result never writes back to the sporting module.
import {page,back} from './floor.mjs'
const props={
  race:[
    ['Win by 0–2 lengths',2,r=>r.gap<=2],
    ['Win after trailing',2,r=>r.behind],
    ['Finish at speed 7',2,r=>r.v===7],
    ['Use at least four different orders',1,r=>new Set(r.calls).size>=4],
    ['Never haul hard',1,r=>!r.calls.includes('press')],
    ['Keep at least 3 spring at the line',1,r=>r.spring>=3],
    ['Finish on 50 lengths or more',1,r=>r.x>=50]
  ],
  net:[
    ['Catch every sector',2,r=>r.count===r.sectors],
    ['Exchange the lead at least twice',2,r=>r.changes>=2],
    ['Finish two lengths apart',2,r=>r.gap===2],
    ['Box at least three spaces of fish',1,r=>r.stock>=3],
    ['Keep the net unstrained',1,r=>r.clean],
    ['Use no bait',1,r=>!r.bait],
    ['Score 16 points or more',1,r=>r.score>=16]
  ]
}
const game=t=>t==='race'?'Win your next single heat':'Qualify on the next fishing run'
const names=d=>d.picks.map(i=>props[d.type][i][0]).join(' · ')
const stamp=(d,i)=>d.type+i
const max=c=>c.state.bag.wheelEnvelope?3:2
const price=d=>d.picks.reduce((a,k)=>a+props[d.type][k][1],d.cross?5:2)
const desc=d=>game(d.type)+(d.picks.length?' · '+names(d):'')+(d.cross?' · last crossing':'')+' · '+price(d)+'× including stake.'
// The clerk's crossing is called with two sectors left. The sporting
// module publishes the change of leader on its last sector at settlement.
function live(c){
  const w=c.state.flags.wheel
  if(c.f.slip.type==='race')return c.at==='wheelLine'&&w.race?.mode==='pick'?w.race:null
  return c.at==='wheelFlying'?w.net:null
}
const challenge=r=>r.legs?'Enter the final sector behind, then win.':'Change the lead in the final sector. Ties keep the old leader.'
export function trackTicket(c){
  const d=c.f.slip,r=live(c)
  if(!r){
    if(c.at==='wheelYard'||c.at==='wheelNets')return 'Loose Axle · '+desc(d)
    return
  }
  const count=r.legs?new Set(r.calls).size:0
  const notes=r.legs?[
    'margin 0–2',r.trailed?'trailed ✓':'must trail','finish speed 7',
    count+'/4 orders',r.calls.includes('press')?'haul hard ✗':'no haul hard','finish spring ≥3','finish ≥50'
  ]:[
    r.hits<(r.i+Number(r.choice))?'missed catch ✗':'catch every sector',
    r.changes+'/2 lead changes','finish gap 2','box ≥3 spaces',r.clean?'no strain':'strain ✗',
    r.baits?'bait used ✗':'no bait','score ≥16'
  ]
  const lines=[r.legs?'Win heat':'Qualify',...d.picks.map(i=>notes[i])]
  if(!r.legs&&(d.cross||d.picks.includes(1)))lines.push(r.lead===1?'you lead':r.lead===-1?'mate leads':'level start')
  if(d.cross)lines.push(r.choice&&r.i===r.road.length-1?(r.crossed?'crossed ✓':'no crossing ✗'):challenge(r))
  return 'Loose Axle · '+price(d)*d.stake+' coin · '+lines.join(' · ')
}
export function crossing(c,add){
  const d=c.f.slip,r=live(c)
  if(!r||d.cross||!c.done('wheelhouse:shade')||r.choice||r.order||r.i!==(r.legs||r.road).length-2)return
  add('cross','Call the last crossing · '+(price(d)+3)*d.stake+' coin',{group:'Loose Axle',hours:0,
    hint:challenge(r)+' Add this risk to the whole ticket for three more stakes. Binding.'},()=>{
    d.cross=true
    c.log('The bookmaker stands up in his little cart. Two black flags rise and cross. '+challenge(r))
  })
}
export function oddsView(c){
  const f=c.f
  if(f.slip)return desc(f.slip)+'\n\n'+f.slip.stake+' coin already down. Other kinds of events leave the ticket open. Retiring from the named kind of event forfeits the stake.'
  if(f.draft)return desc(f.draft)+'\n\nPick up to '+max(c)+' extra requirements. You must meet them all. A tick means you’ve already won on that condition.'
  return 'Under the main book an entirely separate set of odds, run by a long, thin man in a very good suit. The paper under his hand is breathing through a row of little holes.\n\nBet on your own next single heat or fishing run at the Wheel Yard. Add conditions to raise the return. Three different successful conditions win the clerk’s green eyeshade. Six win the right to name a partner in the Net Loft.\n\nConditions won '+f.rulings.length+'/14 · net '+f.bookNet+'. '+(max(c)===3?'Your betting envelope can carry three conditions.':'A betting envelope from the parlour race can carry a third condition.')
}
export function odds(c,add){
  const f=c.f,d=f.draft
  if(f.slip){
    add('tear','Tear up the ticket',{hours:0,hint:'Forfeit the stake.'},()=>{
      f.slip=null;c.log('The bookmaker wets one end of the slip and releases it into the shallow water under his desk.')
    })
    back(c,add)
    return
  }
  if(!d){
    for(const type of ['race','net'])add('book'+type,game(type),{hours:0,hint:'Base return 2×. Add conditions before staking.'},()=>{
      f.draft={type,picks:[]};c.log('The man rules a line across a page.')
    })
    back(c,add)
    return
  }
  for(const [i,[name,value]] of props[d.type].entries()){
    const selected=d.picks.includes(i)
    add('term'+i,(selected?'Remove · ':'Add · ')+name+(f.rulings.includes(stamp(d,i))?' ✓':''),{group:'Conditions',hours:0,hint:'Adds '+value+'× your stake to the return.',disabled:!selected&&d.picks.length>=max(c)?'Remove a condition first.':''},()=>{
      if(selected)d.picks=d.picks.filter(k=>k!==i)
      else d.picks.push(i)
      c.log(desc(d))
    })
  }
  for(const stake of [1,3,5])add('write'+stake,'Stake '+stake+' for '+(price(d)*stake)+' coin',{group:'Ticket',hours:0,cost:{coin:stake},hint:'Withdrawal is a loss. No deadline.'},()=>{
    f.slip={...d,stake};f.draft=null;f.bookNet-=stake
    page(c,'floor','The ticket wriggles into your sleeve. '+desc(d))
  })
  add('scratch','Clear the proposed ticket',{hours:0,group:'Ticket'},()=>{f.draft=null;c.log('He draws a second line.')})
}
export const ticketHint=d=>desc(d)
export function result(c,a,old){
  const f=c.f,d=f.slip
  if(!d||a.module!=='wheel')return
  const p=old.flags.wheel,w=c.state.flags.wheel
  let r,summary,passed
  if(d.type==='race'){
    if(p?.race?.mode!=='pick'||w.race)return
    r=w.finishes>p.finishes?w.lastHeat:null
    passed=r&&r.gap>=0
    if(r)summary=r.name+' · margin '+r.gap+' · speed '+r.v+' · spring '+r.spring+' · '+r.x+' lengths.'
  }else{
    if(!p?.net||w.net)return
    r=w.hauls>p.hauls?w.lastCatch:null
    passed=r&&r.score>=r.goal
    if(r)summary=r.name+' · '+r.score+'/'+r.goal+' points · changes '+r.changes+' · gap '+r.gap+'.'
  }
  f.slip=null
  if(!r)return c.log('The Loose Axle strikes out the wager. Withdrawal or a broken net costs the stake.')
  const failed=d.picks.filter(k=>!props[d.type][k][2](r)).map(k=>props[d.type][k][0])
  if(!passed)failed.unshift(game(d.type))
  if(d.cross&&!r.crossed)failed.push('Last crossing')
  if(failed.length){
    c.log('Ticket lost. '+summary+' Missed · '+failed.join(' · ')+'.')
    return
  }
  const cash=price(d)*d.stake
  c.give('coin',cash);f.bookNet+=cash
  c.log('Ticket paid · '+cash+' coin. '+summary+(d.cross?' The flags snap apart. The man in the cart doffs his hat.':''))
  for(const i of d.picks)if(!f.rulings.includes(stamp(d,i)))f.rulings.push(stamp(d,i))
  if(f.rulings.length>=3&&c.mark('shade','Won three different conditions at the Loose Axle')){
    c.give('wheelhouseShade')
    c.log('The clerk pays his respects with the green eyeshade from his own face. “When you see me standing up in my cart, give me a wave.” With two sectors left you can now bet the whole ticket on a change of lead in the last sector.')
  }
  if(f.rulings.length>=6&&c.mark('sponsor','Won a seat in the flying fleet')){
    c.log('The bookmaker will sponsor a second ship of your own design. Visit the Net Loft and ask for the bookmaker’s berth.')
  }
}
