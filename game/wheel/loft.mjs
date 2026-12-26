import {crews,nets,shoals,flying,orders} from './flying.mjs'
import {ready} from './net.mjs'
import {parts} from './drive.mjs'
import {design} from './dock.mjs'
const label=k=>flying[k][0]
const menu={
  fish:['Pick a fishing ground','Five to seven sectors. Both helms are yours.'],
  mates:['Choose a running mate','Change the second ship. Refit your own in the Drawing Shed.'],
  line:['Change the net','Trade reach, strength and tank space.'],
  book:['Read the ring register','The species and their habits.'],
  ice:['Open the icehouse','Sell boxed fish, take home food or supply a standing order.']
}
const lock={
  orchard:()=>'',salt:()=>'',smoke:()=>'',
  mirror:f=>f.tagged.length>=3||f.floats.length>=2?'':'Tag three species or qualify twice on different grounds.',
  wake:(f,c)=>c.done('wheelhouse:dawn')||f.delivered.includes('post')||f.floats.length>=3?'':'Manage a shift at the Loose Axle, fill the number office order or qualify on three grounds.',
  dairy:(f,c)=>f.floats.length>=3||c.done('wheel:queen')?'':'Qualify on three grounds or win the Crown on Wheels.'
}
const rigged=(f,c)=>c.done('wheelhouse:save1')||f.floats.length>0
const notes={
  mates:'Both skippers steer on the same bell. A ship one to four lengths behind can ride the wake. Only your own ship gets crew and driving style bonuses.',
  line:'Keep the two ships at least one length apart and within your net span. Outside the span or on a breakdown you lose one strength. Use a splice between sectors to recover one.',
  ice:'Cold tanks hold catches across runs. Sell one fish at a time or put several towards a standing order. Each order pays 5 over market. Two different orders unlock the garden seine.',
  fish:'The numbers are marks measured from the start. A fish at 15 is between you at 13 and your partner at 17. Your first order shows how many replies can catch. A tag and a boxed catch score the same.'
}
function stock(f){
  return Object.entries(f.bins).filter(([,v])=>v>0).map(([k,v])=>label(k)+' ×'+v).join(' · ')||'empty'
}
export function loftView(c){
  const f=c.f,g=nets[f.mesh]
  const setup='With '+(f.mate==='private'?f.moniker:crews[f.mate][0])+' · '+g[0]+' · span '+g[1]+' · strength '+g[2]+' · tank '+g[3]+'.'
  if(f.loft==='book')return 'Species tagged '+f.tagged.length+'/8. Three tags add bait and unlock Bette, five unlock hair lace.\n\n'+Object.entries(flying).map(([id,[name,p,v,z,r,d]])=>(f.tagged.includes(id)?'Ringed · ':'')+name+' · '+p+' points · '+v+' coin · '+z+' space. '+r+(f.tagged.includes(id)?' '+d:'')).join('\n')
  if(f.loft==='ice')return notes.ice+'\n\nIn stock · '+stock(f)+'. Orders served '+f.delivered.length+'/4.'
  if(f.loft)return setup+'\n\n'+notes[f.loft]
  return setup+'\n'+design(f)+'\n\nThe two ships drag a net across the path of a flying school. End a sector with one on either side of the fish. Your order first, then your mate’s. Try the orchard nets to learn.\n\nTags '+f.tagged.length+'/8 · orders '+f.delivered.length+'/4 · qualifying runs '+f.floats.length+' grounds · best open catch '+f.highWater+'.'
}
function market(c,add){
  const f=c.f
  for(const [k,[title,needs,line]] of Object.entries(orders)){
    const enough=needs.every(id=>f.bins[id]>=needs.filter(x=>x===id).length)
    const pay=needs.reduce((s,id)=>s+flying[id][2],5)
    add('order'+k,title+' · '+pay+' coin'+(f.delivered.includes(k)?' (repeat)':''),{group:'Standing orders',hint:needs.map(label).join(' + '),disabled:enough?'':'Missing stock.'},()=>{
      for(const id of needs)f.bins[id]--
      c.give('coin',pay)
      c.log(line)
      if(!f.delivered.includes(k)){
        f.delivered.push(k);c.xp('heart')
        if(k==='post')c.log('The number office sends passes to the parlour race.')
        if(f.delivered.length===2){
          c.give('wheelCreel')
          c.log('Leda has put a bigger net on the pegs for you and a little wicker tank to wear when you go ashore.')
        }
        if(f.delivered.length===4){
          c.mark('market','Kept all four flying fish customers in business')
          c.give('coin',10);c.log('The four buyers chip in another ten coin. They ask for the same again next year.')
        }
      }
    })
  }
  for(const [k,v] of Object.entries(f.bins))if(v){
    add('sell'+k,'Sell '+label(k)+' · '+flying[k][2]+' coin',{hours:0,group:'Market'},()=>{
      f.bins[k]--
      c.give('coin',flying[k][2]);c.log('The auctioneer touches your elbow as the box goes by.')
    })
    add('pack'+k,'Pack '+label(k)+' for the road',{hours:0,group:'Provisions',hint:'Take '+flying[k][3]+' fish.'},()=>{
      f.bins[k]--;c.give('fish',flying[k][3]);c.log('The kitchen takes the bones out for you.')
    })
  }
}
function mates(c,add){
  const f=c.f
  const locked={
    bette:f.tagged.length>=3||c.done('wheel:reed')?'':'Tag three species or win the Reed Plate.',
    ado:f.floats.includes('mirror')||c.done('wheel:queen')?'':'Qualify at Narrow Water or win the Crown on Wheels.',
    cal:c.done('wheelhouse:save9')||f.floats.includes('wake')?'':'Bring Cal home at the Loose Axle or qualify in the parlour race.'
  }
  if(c.done('wheelhouse:sponsor')||c.done('wheel:market')){
    add('private','Fit a second boat to your current plans',{hours:0,input:{label:'Name the second skipper',initial:f.moniker||'Vale',limit:24},hint:'Copy this rig and sign the skipper. You can refit your own ship afterwards. No crew bonuses on the copy.'},answer=>{
      f.mate='private';f.moniker=answer||'Vale';f.sister={...f.build}
      c.log(f.moniker+' takes charge of a curious likeness of your own ship. “Even the dents,” says Leda.')
    })
    if(f.sister&&f.mate!=='private')add('privateRecall','Recall '+f.moniker,{hours:0,hint:'Keep the second ship’s existing rig.'},()=>{
      f.mate='private';c.log('The private skipper signs on again.')
    })
  }
  for(const [k,[name,build,desc]] of Object.entries(crews))if(build&&k!==f.mate){
    const rig=['hull','rig','shoes','tool'].map((part,i)=>parts[part][build[i]][0]).join(', ')
    add('hire'+k,'Sign '+name,{hours:0,hint:desc+' '+rig+'.',disabled:locked[k]||''},()=>{
      f.mate=k
      c.log(name+' begs the use of a pencil. There is a little sketch of your ship on the back of the contract.')
    })
  }
}
function rig(c,add){
  const f=c.f
  const locked={beam:rigged(f,c)?'':'Qualify once or rescue Marra at the Loose Axle.',box:f.delivered.length>=2?'':'Serve two different customers.',lace:f.tagged.length>=5?'':'Tag five species.'}
  for(const [k,[name,span,t,h,desc]] of Object.entries(nets))if(k!==f.mesh)add('weave'+k,'Hang '+name,{hours:0,disabled:locked[k]||'',hint:'Span '+span+' · strength '+t+' · tank '+h+'. '+desc},()=>{
    f.mesh=k;c.log('Two men with ladders raise the new rigging. '+name+'.')
  })
}
function openWater(c){
  // Keep each printed pair of roads together. Mix ordinals so the marks
  // still progress at racing speeds. Reveal the next sector during play.
  const road=[]
  for(let i=0;i<6;i++){
    const row=c.pick(Object.values(shoals).filter(g=>g.road[i])).road[i].slice()
    if(c.rand(2))[row[0],row[1]]=[row[1],row[0]]
    row[2]+=c.rand(3)-1
    if(c.rand(2))row[3]=c.pick(Object.keys(flying).filter(k=>k!=='house'))
    road.push(row)
  }
  ready(c,'roam',{name:'Open water',road,goal:Math.ceil(road.reduce((v,r)=>v+flying[r[3]][1],0)*2/3),start:'No two rolls of the sea ever break in the same place. Leda marks the first two waves.'})
}
export function loft(c,add){
  const f=c.f
  if(!f.loft){
    if(f.ridge)add('ridge','Climb to Mr Loft’s house',{hint:'Take the steps to the roof of the house sturgeon.'},()=>{
      c.move('wheelRoof')
      c.log('The first brass step is level with the landing. The second is several miles away.')
    })
    for(const [k,[t,h]] of Object.entries(menu))add('loft'+k,t,{hours:0,hint:h},()=>{
      f.loft=k;c.log(notes[k]||'Leda tips out a little box of numbered rings.')
    })
    return
  }
  if(f.loft==='fish'){
    for(const [k,g] of Object.entries(shoals)){
      const goal=g.goal+(k==='dairy'&&!f.justice?(f.arrangement?-1:1):0)
      add('cast'+k,g.name+' · '+goal+' points'+(f.floats.includes(k)?' (qualified)':''),{hint:g.road.map(r=>r[2]+' '+label(r[3])).join(' → '),disabled:lock[k](f,c)},()=>ready(c,k))
    }
    add('roam','Fish the open water',{hint:'A new six-sector course. Score two thirds of the points on offer.'},()=>openWater(c))
  }
  if(f.loft==='mates')mates(c,add)
  if(f.loft==='line')rig(c,add)
  if(f.loft==='ice')market(c,add)
  add('netLoft','Step back into the loft',{hours:0,group:'Loft'},()=>{f.loft='';c.log('From the window you can see the new shoals coming in.')})
}
