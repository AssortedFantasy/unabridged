import {sites,current,count,staffed,sum,headcount,residents,leaseAt,active,tile,credit,need,owned,mark,
  relate,clamp,reputation,nav,link,free,letter,households} from './base.mjs'
import {release,living} from './leases.mjs'
import {first,staff} from './people.mjs'
import {comfort} from './design.mjs'
import {gone} from './aftermath.mjs'

// A ward comprises the current tenants, paid workers and three standing votes.
// Each bill must win a majority of the people actually living and working here.
const motions={
 garden:['Lay out allotments',5,'Every bedroom gains one comfort.',
   'They find half a brass bedstead in the first trench. Someone takes it home. Next day it comes back with pea string tied to the rails.'],
 drain:['Repair the street drain',7,'Two extra protection against wear.',
   'It takes all morning to clear the rags out of the old drain. There is a good deal of mud behind them, then a rush of water clear enough for the horses.'],
 road:['Petition for a paved road',9,'All tenants earn one more. Shops can sell an extra good.',
   'By dawn there is a queue of carts. The driver of the first comes to ask why the road stops at the gate.'],
 clinic:['Start a visiting clinic',6,'Illness eases anger as help arrives. Start with six remedies.',
   'The nurse comes round after supper with a basket of clean instruments. A man at the gate says he has no need of her. She finds him later waiting on the stair.'],
 ceiling:['Adopt a rent ceiling',2,'Cap rents at three permanently. No further evictions.',
   'The limit is posted in the hall. The children add it to a rhyme about their parents and chant it at the top of their voices.']
}
function seats(c,h,bill) {
  const f=c.f,pop=[]
  const good=f.rep+Math.min(4,c.rank('heart'))+Math.min(3,c.trait('speech'))
  const fixed=[
    ['The clerk',bill==='road'||bill==='drain'||c.done('bar:admitted')||good>=6],
    ['The ratepayers',bill==='road'||bill==='garden'||good>=8],
    ['The relief fund',bill==='clinic'||bill==='ceiling'||f.relief>=3||good>=5]
  ]
  for(const [name,yes] of fixed) pop.push([name,yes])
  if(h.deputies) pop.push(['Children of the rope walk',bill!=='road'])
  for(const k of h.staff) pop.push([staff[k][0],staffed(h,k)])
  const members=[]
  for(const p of residents(h)) {
    const l=h.plan[leaseAt(h,p)].lease
    const yes=bill==='ceiling'||bill==='clinic'&&l.hurt||f.opinion[p]>=2||l.rate<=2&&!l.anger
    pop.push([first(p),!!yes])
    if(h.tenure==='trust'&&l.shares)members.push([first(p),!!yes])
  }
  // The co-op speaks only on a tie. Its members can themselves be split.
  if(members.length&&pop.filter(([,yes])=>yes).length*2===pop.length) {
    const balance=members.filter(([,yes])=>yes).length*2-members.length
    if(balance)pop.push(['Casting vote of the trust ('+members.map(([name])=>name).join(', ')+')',balance>0])
  }
  return pop
}
function vote(c,h,key) {
  const all=seats(c,h,key),yes=all.filter(x=>x[1]).length,total=all.length
  return {all,yes,total,needed:Math.floor(total/2)+1}
}
const price=(c,k)=>k==='drain'&&owned(c,'deedsPlan')?0:motions[k][1]
const meeting=(c,h)=>h.weeks<h.road?'One successful motion each rent week':''
export function wardScene(c) {
  const f=c.f,h=current(c)
  if(f.menu==='proposal') {
    const k=f.bill,v=vote(c,h,k)
    return motions[k][0]+' · '+price(c,k)+' from the estate. '+motions[k][2]+'\n'+v.needed+' votes needed.\n'+
      v.all.map(([name,yes])=>name+(yes?' · for':' · against')).join('\n')
  }
  if(f.menu==='hearing') {
    const p=f.who,i=leaseAt(h,p),l=h.plan[i].lease
    return first(p)+' · '+tile(i)+' · arrears '+l.arrears+' · anger '+l.anger+'/4. '+(active(h.plan[i])?'The premises are fit for occupation.':'The room is closed. You must repair it before seeking possession.')+
      '\nA notice does not remove a tenant. You can settle by consent or press the case. A displaced household can take an emergency lease at any address.'
  }
  return 'Ward table · reputation '+f.rep+' · discontent '+h.strife+'/9 · '+h.notices.length+' hearings\n'+
    (h.projects.map(k=>motions[k][0]).join(' · ')||'No local improvements yet.')+
    '\nPaid workers vote with you. Tenants favour good terms. A good reputation, heart and speech help with the three standing votes. Hear one motion each rent week.'+
    (h.tenure==='trust'?' On a tie the majority of tenants with shares cast one more vote.':'')
}
export function ward(c,add) {
  const f=c.f,h=current(c)
  if(f.menu==='proposal') {
    const k=f.bill,cost=price(c,k),v=vote(c,h,k)
    add('ballot','Call the vote',{hours:2,group:'Ward meeting',disabled:meeting(c,h)||need(f,cost)||(v.yes<v.needed?'Not enough support':''),
      hint:'Commit '+cost+' estate coin to the works. Permanent.'},()=>{
      credit(f,-cost);h.road=h.weeks+1;h.projects.push(k)
      if(h.deputies) {
        h.deputies=false
        c.log(k==='road'?'The girl folds up the map. “Then tell us where we’re to go.”':'The clerk lends the girl his chair so she can reach the book. She signs for the whole class.')
      }
      if(k==='clinic') h.medicine=Math.min(12,h.medicine+6)
      if(k==='ceiling') {
        for(const p of h.notices) h.plan[leaseAt(h,p)].lease.hearing=false
        h.notices=[]
      }
      reputation(f,1); f.placards++;c.xp('heart',2); c.log(motions[k][3])
      if(h.projects.length===5) mark(c,'wardworks','Brought every public service to one street')
      nav(f,'ward')
    })
    return
  }
  if(f.menu==='hearing') return hearing(c,add)
  for(const p of h.notices)
    link(c,add,'hearing'+p,'Hear the case of '+first(p),'hearing','Resolve a pending notice.','Possession hearings',{who:p,room:leaseAt(h,p)})
  if(h.strife>=2 || residents(h).some(p=>h.plan[leaseAt(h,p)].lease.anger>=3)) {
    const cost=Math.max(2,headcount(h)*2)
    add('truce','Settle with the tenants',{hours:3,group:'Industrial action',hint:'Spend '+cost+' from the estate. Ease anger and end strikes for two weeks.',disabled:need(f,cost)},()=>{
      credit(f,-cost);h.grace=2;h.strife=0
      for(const p of residents(h)) {
        const l=h.plan[leaseAt(h,p)].lease
        l.anger=Math.max(0,l.anger-2);relate(c,p,1)
      }
      mark(c,'truce','Put terms to a street meeting')
      c.log('You go through the accounts by candlelight. At two in the morning someone brings a cold pie. The key to the rent box is handed back.')
    })
  }
  for(const [k,[label,,hint]] of Object.entries(motions)) {
    if(h.projects.includes(k)) continue
    const v=vote(c,h,k)
    link(c,add,'bill'+k,label+' · '+v.yes+'/'+v.total,'proposal',price(c,k)+' estate coin. '+hint,'Street works',{bill:k})
  }
  if(h.tenure==='freehold' && residents(h).some(p=>h.plan[leaseAt(h,p)].lease.shares))
    add('mutual','Transfer the freehold to the tenants',{group:'Tenure',hours:4,hint:'Permanent. Forgive arrears, cap rents, end eviction and share half of receipts. Keep managing.'},()=>{
      h.tenure='trust';h.notices=[]
      for(const p of residents(h)) {
        const l=h.plan[leaseAt(h,p)].lease
        l.hearing=false;l.arrears=0;l.anger=0
        relate(c,p,3)
      }
      reputation(f,3); mark(c,'mutual','Put the freehold in the tenants’ hands')
      c.log('They pass the pen around the table. A man who signs with a cross puts one arm of it right through the foundation line on the plan. The tenants put their share in a box for repairs. Review your title to agree a different use.')
    })
}
function hearing(c,add) {
  const f=c.f,h=current(c),p=f.who,i=leaseAt(h,p),l=h.plan[i].lease
  function clear() {
    h.notices=h.notices.filter(k=>k!==p)
    l.hearing=false;nav(f,'ward')
  }
  add('drop','Withdraw the notice',{group:'Possession',hint:'Protect the lease for one week.'},()=>{
    clear();l.protected=1
    c.log('The clerk tears off the bottom half of the paper. The tenant keeps the part with the date.')
  })
  add('terms','Agree to a repayment plan',{group:'Possession',hint:'Forgive half the arrears. Set rent to two or less for three weeks. End the strike.'},()=>{
    clear();l.protected=3;l.rate=Math.min(2,l.rate);l.arrears=Math.floor(l.arrears/2)
    l.anger=0;relate(c,p,1);h.strife=Math.max(0,h.strife-1)
    mark(c,'terms','Reached a settlement before the hearing')
    c.log('They ask to have it read out a second time. You can see them counting their way from one pay day to the next.')
  })
  const cause=l.arrears>=3 || l.anger>=4
  add('possession','Take possession under warrant',{group:'Possession',hours:3,
    disabled:!active(h.plan[i])?'Repair the room first':!cause?'Need 3 arrears or a strike':need(f,2),
    hint:'Pay 2 estate coin. The household loses the room. Damage to reputation and local trust.'},()=>{
    credit(f,-2);clear();release(c,h,i,true)
  })
  if(staffed(h,7)) add('lock','Pay the bailiff to change the lock',{group:'Possession',disabled:need(f,5),
    hint:'Pay 5 estate coin. Skip the hearing, displace the household and lose 4 reputation.'},()=>{
    credit(f,-5);clear();release(c,h,i,true);reputation(f,-2)
    c.log('The clerk writes your address down in the book they keep for appeals.')
  })
}

const clueNames=['The sawmill account','A hand-drawn survey','The school register','A witness from the ferry','A table of flood marks','The county copy']
const clues=[
  'The last page is folded round an iron staple. Number five was taken down for access. The mill owners put up a bond for its rebuilding. No one appears to have collected it.',
  'Under a thumb of hard clay the flagstones change direction. The old lane turned through the kitchen of number five. The mark for the drain runs under the hearth.',
  'Three children came from number five. Two pages later the clerk has put them down as “absent, living at the shed”. A grease spot covers the last name.',
  'Lor remembers the shed. In winter they had to put a lamp in the window so the horses could find it. “It was us,” he says. “They didn’t put that bit in the ledger.”',
  'Every winter the water climbed a little higher. The last red mark coincides with the closing of the culvert. The dates are cut into the beam, deep and sure.',
  'The county copy has a strip of paper pasted over the clause about the bond. Against the light you can see the amount, and the name of the man who claimed it.'
]
const have=(f,k)=>f.bond.includes(k)
function evidence(c,k) {
  const f=c.f;f.bond.push(k);c.log(k===3&&gone(c,1)?'A signed account by Lor. '+clues[k]:clues[k]);c.xp('lore',1)
  if(f.bond.length>=3&&mark(c,'channel','Found the old course of the mill drain')) {
    c.give('deedsPlan');c.log('With three accounts to compare, you can make a plan of the lost channel. The water board pays for your drains from now on.')
  }
  if(f.bond.length===6) mark(c,'bundle','Recovered all the papers for number five')
}
export function investigation(c,add) {
  const f=c.f
  if(!have(f,0)||f.finished) return
  if(c.at==='ruin'&&!have(f,2)) add('roll','Look up the children of number five',{hours:2,hint:'Search the school records for the mill enquiry.'},()=>evidence(c,2))
  if(c.at==='quay'&&!have(f,3)) add('witness',gone(c,1)?'Find Lor’s old account':'Ask Lor about the missing house',{hours:2,hint:'Bring bread to the boatmen’s shelter.',cost:{bread:1}},()=>evidence(c,3))
  if(c.at==='fen'&&!have(f,4)) add('marks','Read the old water marks',{hours:2,hint:'Copy the tallies from the beam by the sluice.',cost:{ink:1}},()=>evidence(c,4))
  if(c.at==='court'&&!have(f,5)) add('copy','Examine the bond for number five',{hours:3,cost:c.done('bar:admitted')?{}:{coin:3},hint:'Ask for the county copy.'},()=>evidence(c,5))
}
const charters={
  relief:['Create a sickness fund','Care for one more resident household at every property. This does not staff a public surgery.'],
  guild:['Open a labour exchange','New working households enter with five extra savings.'],
  import:['Set a common stall fee','Shops in all districts sell goods for one extra coin.']
}
export function recordScene(c) {
  const f=c.f
  if(!f.bond.length) return 'The clerk who serves Carpenter’s Cut arrives at your table with a very large box. “I meant to clear out the shed. I can send it for kindling if you like. Only there’s a number here keeps coming up. Number five.”'
  if(f.finished) return 'Number five · '+['','Compensation paid to the former tenants.','The house rebuilt with a shared kitchen.','A commercial settlement. The yard holds the bond.'][f.finished]+
    '\n'+(f.chair?'You hold a seat on the rate board.'+(f.law?' County charter · '+charters[f.law][1]:' Choose one permanent charter for all your properties.'):
      'The rate board is filling a vacancy. Reputation '+f.rep+' · street improvements '+f.placards+' · addresses '+households(c).length+' · estate coin '+f.reserve+' · requests settled '+f.cases.filter(Boolean).length+' · relief '+f.relief+'.')
  return 'Number five · '+f.bond.length+' papers. A claim needs the mill book, the survey and any two outside sources. Bring the full set to recover court costs.\n'+
    clueNames.map((k,i)=>(have(f,i)?'✓ ':'')+k+' · '+['here','here','Saint Orra’s Keep','Orr Ferry','Candle Fen','The Last Court'][i]).join('\n')
}
export function record(c,add) {
  const f=c.f
  if(!f.bond.length) {
    add('papers','Sort the sawmill accounts',{hours:3,group:'Number five'},()=>evidence(c,0))
    return
  }
  if(!have(f,1)) add('survey','Trace the old lane',{hours:c.rank('lore')>=3?2:6,group:'Number five',hint:'Use the surveyor’s table and a long length of string.'},()=>evidence(c,1))
  if(!f.finished) {
    for(const i of f.bond)
      add('read'+i,'Read '+clueNames[i].toLowerCase(),{...free,group:'Archive'},()=>c.log(clues[i]))
    const valid=have(f,1)&&f.bond.length>=4
    const awards=[
      ['Find the former tenants','Pay the bond to the family. +5 reputation. Gain goodwill with all tenants.',
        'The clerk counts the money into a tin. The ferryman takes it to his sister in the infirmary. There is enough for a year’s board, or for six months each if the two of them take a place together.'],
      ['Rebuild the missing house','Spend 8 estate coin to fit a shelter. Add one meal to each estate every rent day.',
        'You pin the old photograph to the scaffold. The windows go back where they were, a little too close together. The men leave off work to watch a woman come up the lane. She asks if she can see her mother’s room.'],
      ['Take the improvement money','Keep 24 coin in the estate account. Lose 3 reputation and 1 goodwill with every tenant.',
        'The county officer goes away on the noon coach. For the first time in years an order comes through for new timber. The ferrymen leave it on the other side of the river.']
    ]
    awards.forEach(([label,hint,story],i)=>add('claim'+i,label,{group:'Settle once',hours:5,hint,
      disabled:!valid?'Need the survey and two outside sources':i===1?need(f,8):''},()=>{
      f.finished=i+1
      if(f.bond.length===6) {credit(f,10);c.log('The county awards ten coin in costs.')}
      reputation(f,[5,2,-3][i]);credit(f,[0,-8,24][i])
      for(const h of households(c)) for(const p of residents(h)) relate(c,p,[2,1,-1][i])
      c.give('deedsCharter');mark(c,['payment','shelter','award'][i],label)
      c.log(story)
      c.log('The clerk brings a copy of the yards’ charter to the house. You have been invited to put your name forward for the rate board.')
    }))
    return
  }
  if(!f.chair) {
    const routes=[
      ['By election',f.rep>=6 && f.placards>=2,'Need reputation 6 and two street improvements.'],
      ['On the commercial list',households(c).length>=3&&f.reserve>=40,'Manage three properties with 40 coin in the estate account.'],
      ['By petition',f.cases.filter(Boolean).length>=4&&f.relief>=8,'Settle four household requests and provide eight relief.']
    ]
    routes.forEach(([label,ok,condition],i)=>add('seat'+i,label,{group:'Take a seat',disabled:ok?'':condition,
      hint:'Serve for life. Consider a charter for all your properties.',hours:4},()=>{
      f.chair=i+1;c.give('deedsBadge');mark(c,'board','Took a seat on the rate board')
      c.log('The other members stand up. For half a minute the room is quiet enough to hear the glazier in the lane below. Your first question is about the price of glass.')
    }))
  } else if(!f.law) for(const [id,[label,hint]] of Object.entries(charters)) add('adopt'+id,label,{group:'Choose a charter',hint,hours:3},()=>{
    f.law=id;mark(c,id+'Charter',label);c.log('A clerk walks the length of the county stamping the paper. On each street he waits until somebody has read it aloud.')
  })
}
