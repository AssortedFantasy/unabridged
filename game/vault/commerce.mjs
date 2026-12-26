import { towns,branches,trained,chose,account,trust,unrest,modes } from './offices.mjs'
import { imports,components,within,traditions } from './patterns.mjs'
import { climateAt,climateText } from './road.mjs'
import { total } from './plant.mjs'
import { plus,buy,need } from './rules.mjs'

export const head=(L,i)=>towns[i].head+' · '+towns[i].nation
export const namePart=(c,k)=>c.item('vault'+k).name
export function price(c,i,key) {
  const L=c.f.line,r=L.stations[i],w=climateAt(c,i),t=towns[i]
  const seasonBonus=({spring:'Tile',summer:'Dial',autumn:'Box',winter:'Wick'})[w.season]===key?4:0
  const office=(r.mode==='branch'?2:0)+(chose(L,'weight')?2:0)
  const scarcity=t.needs.includes(key)?5:0
  return Math.max(2,c.item('vault'+key).value+seasonBonus+scarcity+office+Math.floor(total(c,'guile','speech')/3)-Math.min(8,2*(r.sold?.[key]||0)))
}
export const cost=(c,i)=>Math.max(2,c.item(imports[i-1]).value+2-Math.floor(c.rank('guile')/3)-Number(c.f.line.stations[i].trust>=5))
export const related=(L,i)=>L.stations[i].mode==='compact'||L.rule==='league'
const openMark=(c,i,key)=>{
  const L=c.f.line,r=L.stations[i],t=towns[i]
  r.mode=key;r.opened=true
  trust(r,key==='compact'?3:key==='branch'?1:-2)
  if(key==='grant'){unrest(r,3);L.money+=9;L.taxes++}
  if(key==='branch')L.money-=6
  c.log(key==='compact'?
    t.head+' brings a stone the size of a hand. Each party strikes the edge with a hammer and keeps a chip. The prices of food and lodgings go into the agreement in both languages.':
    key==='branch'?'The company pays the first three months of wages in advance. For the next few weeks the new staff keep returning to look at the coins laid out on their bunks.':
    'The proclamation is read from the cart in a language few here know. An officer in a white jacket counts out nine silver. The counter is set up inside the toll gate with a clear view of the road.')
  account(L,modes[key]+' at '+t.name+'.')
  c.mark('open'+i,'Opened the road office at '+t.name)
  if(branches(L).length===7)c.mark('seven','Connected the seven surface offices')
}
export function concession(c,add) {
  const L=c.f.line,i=L.at,t=towns[i],r=L.stations[i]
  const compact=Math.max(1,4-Math.floor(total(c,'heart','speech')/3))
  buy(c,add,'compact','Sign a local compact','Charter',{meals:3},'Trust +3. Shared tolls keep the peace. Town has a vote.',()=>{
    openMark(c,i,'compact');c.xp('heart',2)
  },{disabled:r.trust>=compact?'':'Need '+compact+' trust. Petition or supply the town.'})
  add('branchseal','Rent a company office',{group:'Charter',hint:'Six treasury. Better export prices and regular wages. Town has a vote at five trust.',disabled:L.money<6?'Need six treasury':''},()=>{
    openMark(c,i,'branch');c.xp('guile')
  })
  if(L.rule!=='league')add('grant','Present the Crown grant',{group:'Charter',hint:'Gain nine treasury. High tolls and compulsory levies. Anger +3, trust −2. No local vote.'},()=>{
    openMark(c,i,'grant')
  })
  if(r.trust<6)add('petition','Make the rounds',{group:'Charter',hours:4,hint:'Hear petitions for one trust. Two with Heart and speech ≥4.'},()=>{
    trust(r,total(c,'heart','speech')>=4?2:1)
    c.log([
      'Nine porters sit on a plank and give you the names of every man they have carried out of the cut since last winter.',
      'A child puts a drawing of a small bridge on your desk. The river is coloured in with blue thread. You put it with the important papers.',
      'A baker has a claim on a cart for eighty loaves furnished on a verbal promise. It takes half a day to find a surviving witness.',
      'A neighbour wants her patch of sunlight back. You go up on the roof with a saw and take down the upper half of the company sign.'
    ][r.trust%4])
    c.xp('heart')
  })
}
export function marketText(c) {
  const L=c.f.line,i=L.at,r=L.stations[i],t=towns[i],w=climateAt(c,i)
  return climateText(w)+'. Local demand · '+t.needs.map(k=>namePart(c,k)+' '+price(c,i,k)).join(', ')+
    ' coin. Seasonal premium · '+namePart(c,({spring:'Tile',summer:'Dial',autumn:'Box',winter:'Wick'})[w.season])+'. '+
    'Repeat sales depress prices until the next watch. The town seeks '+t.want+'. Exports delivered · '+r.exports+'.'
}
export function market(c,add) {
  const L=c.f.line,i=L.at,t=towns[i],r=L.stations[i],id=imports[i-1]
  const good=t.want,options=within(c,good)
  add('purchase','Buy '+c.item(id).name,{group:'Exchange',cost:{coin:cost(c,i)},hint:c.item(id).desc},()=>{
    c.give(id);c.log('The wholesaler sells you one at the price normally reserved for a crate.')
  })
  for(const key of components) {
    if(!c.has(key))continue
    const k=key.slice(5),sum=price(c,i,k)
    add('sell'+k,'Sell '+c.item(key).name+' · '+sum+' coin',{group:t.needs.includes(k)?'In demand':'Other exports',cost:{[key]:1}},()=>{
      c.give('coin',sum);r.exports++;r.sold??={};plus(r.sold,k)
      if(t.needs.includes(k)&&r.sold[k]===1){trust(r,1);r.supply++}
      c.log('The buyer tries the fit with a folding rule. Your mark is entered on the ledger beside the price.')
      if(r.exports===3)c.xp('guile',2)
    })
  }
  if(r.relief!==L.round) {
    if(!options.length)add('request','Supply '+good,{group:'District order',hours:0,disabled:'Bring any unworn '+good+' item'},()=>{})
    const page=L.focus||0
    for(const id of options.slice(page*6,page*6+6))
      add('relief'+id,'Deliver '+c.item(id).name,{group:'District order',cost:{[id]:1},hint:'Seven coin, two local reserves, trust and lower anger. Once per watch.'},()=>{
        r.relief=L.round;trust(r,2+Number(chose(L,'bread')));unrest(r,-2);r.supply+=2
        c.give('coin',7);L.focus=0
        c.log('The order goes on the board with two neat lines through it. You are paid out of a long blue purse heavy enough to need a supporting hand.')
      })
    if(page>0)add('lastlot','Previous supplies',{hours:0,group:'District order'},()=>{L.focus--})
    if((page+1)*6<options.length)add('nextlot','More supplies',{hours:0,group:'District order'},()=>{L.focus++})
  }
  const pattern=traditions[i-1]
  if(!r.trained) {
    const ability=total(c,t.favour,t.favour==='guile'||t.favour==='heart'?'speech':t.favour==='blade'?'might':t.favour==='wild'?'sight':'focus')
    const require=ability>=4?2:4
    const why=r.trust<require?'Need '+require+' trust':r.exports<1&&ability<4?'Sell a part or reach '+t.favour+' 4':''
    add('learn','Study · '+pattern,{group:'Apprenticeship',hours:ability>=4?2:5,cost:{[id]:1},hint:'Favoured skill · '+t.favour+'. Learn a workwear pattern for the Pattern room.',disabled:why},()=>{
      c.log(t.lesson+' Learned · '+pattern+'.')
      r.trained=true;c.xp(t.favour,3);account(L,'Apprenticed with '+t.head+'.')
      if(trained(L).length===7){c.mark('schools','Studied every surface tradition');c.give('vaultSeal');c.log('Seven marks on one seal, arranged to leave the centre blank for your own.')}
    })
  }
  for(const [id,item] of Object.entries(c.state.bag))if(id.startsWith('vault')&&c.item(id).slot&&!c.wears(id)&&c.item(id).tags.includes('gear')) {
    const sum=(c.item(id).name===pattern?38:22)+Math.floor(total(c,'guile','speech')/2)
    add('auction'+id,'Auction '+c.item(id).name+' · '+sum+' coin',{group:'Finished goods',cost:{[id]:1}},()=>{
      c.give('coin',sum);r.exports++;trust(r,c.item(id).name===pattern?2:1)
      c.log('The guild takes a sample of the stitching to compare with the next consignment. The finished piece goes to a private buyer.')
    })
  }
}
export function localCase(c,add) {
  const f=c.f,L=f.line,i=L.at,r=L.stations[i],t=towns[i]
  if(r.case)return
  for(const [title,bill,key,text,hint] of t.choices) {
    const why=!r.opened?'Open the office first':r.trust<3&&!r.trips?'Reach three trust or complete a convoy':''
    const harsh=['tariff','pasture','rent'].includes(key)
    const reaction=harsh?'Trust −2, anger +2.':key==='bills'?'Trust +2.':'Trust +2, anger −1.'
    buy(c,add,'case'+key,title,'Settlement',bill,hint+' '+reaction+' Permanent.',()=>{
      r.case=key
      L.page='branch'
      trust(r,harsh?-2:2);unrest(r,harsh?2:-1)
      if(key==='team'){c.give('coin',12);c.give('vaultYoke',2)}
      if(key==='audit')c.give('coin',20)
      if(key==='pasture')c.give('coin',25)
      if(key==='bills')r.anger=0
      if(key==='names')for(const q of branches(L))if(q!==r)trust(q,1)
      c.log(text+' '+hint)
      account(L,t.name+' · '+title+'.')
      c.xp(harsh?'guile':'heart',2)
      if(branches(L).filter(q=>q.case).length===7)c.mark('acts','Heard seven cases on the long road')
    },{hours:3,disabled:why})
  }
}
const roadworks=[
  ['Crown the road','Tile',{blocks:3,wood:1},'Weather risk −1.'],
  ['Lay a passing loop','Pin',{iron:2,gears:1},'Weather risk −1. Each leg one watch faster.'],
  ['Cut a relief tunnel','Leaf',{blocks:5,pitch:2},'Weather risk −1. One more convoy slot.']
]
const buildings={
  stable:['Team yard','Box','−2 risk here.'],
  exchange:['Exchange','Dial','Four extra silver on each freight contract.'],
  works:['Machine shed','Leaf','One extra gear brought back.'],
  clinic:['Public kitchen','Wick','Every third watch reduce anger and raise trust by one.']
}
export function civil(c,add) {
  const f=c.f,L=f.line,i=L.at,r=L.stations[i],t=towns[i]
  if(r.road<3) {
    const [title,part,base,hint]=roadworks[r.road]
    const bill={...base}
    if(t.grade==='river'&&chose(L,'landing')&&bill.blocks)bill.blocks--
    if(total(c,'craft','dig')>=6&&bill.blocks)bill.blocks--
    buy(c,add,'roadwork',title,'Engineering',bill,hint,()=>{
      r.road++;trust(r,1);c.xp('craft',2)
      c.log([
        'The middle of the new road is a thumb’s length higher than the edges. It rains on the last day of the work. The water runs off cleanly into the gutters.',
        'Two teams meet head on at the loop. There is a little confusion about which side to pass on. A black arrow on the upright settles it.',
        'The cut ends just below a laundry. The opening shot brings down a whole winter’s worth of clean sheets. Steam pours out of the hill.'
      ][r.road-1])
      if(branches(L).filter(s=>s.road===3).length===7)c.mark('works','Engineered seven all-season crossings')
    },{hours:total(c,'craft','dig')>=6?2:4,cost:{['vault'+part]:1}})
  }
  if(!r.shop)for(const [key,[name,part,hint]] of Object.entries(buildings))
    buy(c,add,'site'+key,name,'Station building',{wood:3,blocks:2},hint,()=>{
      r.shop=key;c.log('The roof goes up in the morning. First deliveries accepted by candlelight. '+name+' at '+t.name+'.')
    },{cost:{['vault'+part]:1},hours:2})
  else {
    const [name,,hint]=buildings[r.shop]
    add('closehouse','Close '+name,{hours:1,group:'Station building',hint:hint+' Clears slot, no refund.'},()=>{
      r.shop='';c.log('You return the key to the district office. Workmen arrive to take the fittings away.')
    })
  }
  if(r.anger||r.trust<5) {
    buy(c,add,'deal','Meet the pickets','Labour',{meals:3},'Anger −3, trust +1. Heart and speech ≥5 clear all anger.',()=>{
      unrest(r,total(c,'heart','speech')>=5?-9:-3);trust(r,1)
      c.log('By evening the site wages are on the board in chalk. At the door of the kitchen a new figure has been added for the wash woman.')
      c.xp('heart',2)
    },{hours:2})
    if(r.supply)add('handout','Open the local reserve',{group:'Labour',hint:'Spend one reserve here. Anger −2.'},()=>{
      r.supply--;unrest(r,-2);c.log('Numbered tickets are handed out at the door. Each family takes a turn at the scoop.')
    })
  }
  for(const [key,title] of Object.entries(modes))if(key!==r.mode) {
    const grant=key==='grant'
    const price=grant?0:key==='compact'?8:5
    add('reform'+key,'Convert · '+title,{group:'Constitution',hours:3,hint:grant?'Impose tolls. Add four anger.':'Pay '+price+' treasury, restore two trust and remove three anger.',
      disabled:L.money<price?'Treasury short':grant&&L.rule==='league'?'A league rejects new grants':''},()=>{
      L.money-=price;trust(r,grant?-2:2);unrest(r,grant?4:-3);r.mode=key
      c.log('Under the new regulations the office will be a '+title+'. '+(grant?'Two women leave before the end of the reading.':'The door is taken off the hinges for the crowd.'))
    })
  }
}
