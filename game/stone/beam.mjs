// Three actual specimens stay in the instrument until the player unclips
// them. A register of ranges is more useful than a catalogue of fixed sets.
// This is a trade model in workshop grades, not a physical density table.
import {raw,items,ground,define} from './ground.mjs'
import {pages} from './workshop.mjs'

define('Beam','Travelling assay beam','Fit three specimens at the Sorting Floor. The bearing gives its colour’s trait while the balanced tool is worn. At a matching outcrop, gain sight and dig.','tool survey',20,{slot:'tool'})
define('Purse','Weight inspector’s case','Calibrated for a sloping deck. The back strap can take the weight of a man.','tool leather',30,{slot:'back',traits:{haul:3,focus:2}})
const names=['Scratch point','Counterweight','Bearing']
const hue={red:'might',orange:'fire',yellow:'luck',green:'rain',blue:'sight',purple:'spirit',pink:'speech',white:'focus',black:'stealth',brown:'dig',gray:'haul'}
const describe=id=>{const r=raw[id];return items[id].name+' · '+r.color+' · hard '+r.hard+' · wash '+r.mass}
const data=f=>f.beam.map(k=>raw[k])
const assembled=f=>f.beam.every(Boolean)
const district=at=>ground[at]?.region||at
const local=(a,b)=>a.site===district(b)
const inDistrict=(f,at)=>f.beam.some(k=>k&&local(raw[k],at))

function read(f){
  const [l,r,p]=data(f)
  const [x,y]=f.levers
  const left=x*l.mass,right=y*r.mass
  const load=Math.ceil((x+y+l.mass+r.mass)/3)
  const spare=p.hard-load
  const error=left!==right?'Move the riders to equal products.':spare<0?'Bearing too soft. Shorten both arms or change the bearing.':''
  const power=1+Number(x+y>=5)+Number(spare>=2&&l.site!==r.site)
  return {left,right,load,spare,error,power,trait:hue[p.color],l,r,p,x,y}
}
export function beamBonus(c){
  const f=c.f
  if(!c.state.bag.stoneBeam||c.state.gear.tool!=='stoneBeam'||!assembled(f))return
  const b=read(f)
  if(b.error)return
  const out={[b.trait]:b.power}
  if(inDistrict(f,c.at)){
    out.sight=(out.sight||0)+1;out.dig=(out.dig||0)+1
  }
  return out
}
function originText(c,id){
  const r=raw[id]
  return c.place(r.site).name+' '+String.fromCharCode(65+r.slot%4)+'1 '+(r.slot<4?'core':'raking')
}
const brief=(c,id)=>describe(id)+' · '+originText(c,id)
function target(c,id){
  const f=c.f,t=raw[id],[l,r,p]=data(f)
  const anchor=f.sections.some(at=>local(t,at))
  return {demand:'Point hardness '+t.hard+', counterweight wash '+t.mass+', bearing '+t.color+' or from '+c.place(t.site).name+'.',
    reason:!anchor?'File a complete section at '+c.place(t.site).name:!l||l.hard!==t.hard?'Need a point of hardness '+t.hard:!r||r.mass!==t.mass?'Need wash '+t.mass+' on the right':!p||p.color!==t.color&&p.site!==t.site?'Match the colour or district with the bearing':read(f).error}
}
// Points compare the scratch made by a fixed pressure. Weights compare the
// settled fraction left in a cup. A local specimen gives the reader context
// for colour variation, otherwise a colour sample must be sent along.
function beamLine(c){
  const f=c.f
  const seat=f.beam.map((k,i)=>names[i]+': '+(k?describe(k):'empty')).join('\n')
  if(!assembled(f))return seat+'\nFit three specimens. The scratch point supplies hardness, the counterweight supplies wash and the bearing supplies colour. No materials lost.'
  const b=read(f)
  return seat+'\nLeft '+b.l.mass+' × '+b.x+' = '+b.left+'. Right '+b.r.mass+' × '+b.y+' = '+b.right+'. Bearing needs hardness '+b.load+' ('+b.p.hard+' fitted).\n'+(b.error||'Level. '+b.trait+' +'+b.power+' when worn. Gain another point of sight and dig in each stone’s home district.')
}
export function balanceText(c){
  const f=c.f
  if(f.bmode==='orders')return 'Request a mineral from a district where you have completed a section. The crew recognise your standards by the marks on a strip of wax. No need to own the exact stone.'
  if(f.bmode==='places')return 'File a complete section in the district first. Work contracts and ownership are independent of the collection service.'
  if(f.bmode==='jobs')return 'Pick a practical test for the beam. You can keep the same instrument and refit it as often as necessary.\n'+tests.map(([name,rule],i)=>(f.jobs.includes(i)?'✓ ':'')+name+' · '+rule).join('\n')
  return beamLine(c)+(f.test!==-1?'\n'+tests[f.test][0]+' · '+tests[f.test][1]:'')+(f.ask?'\nFor '+items[f.ask].name+': '+target(c,f.ask).demand:'')+(f.bmode==='fit'?'\nSelect the '+names[f.chair].toLowerCase()+'.':'')
}
const tests=[
  ['The hospital chair','One colour on all three stones. Different end weights.',
    b=>b.l.color===b.p.color&&b.r.color===b.p.color&&b.l.mass!==b.r.mass,
    'The woman who sits in it cannot see well enough to distinguish three reds. She can still see her weight move the pointer a little further every week. On the sixth week she can get up by herself.'],
  ['A mill on a barge','A magnetic end, with at least two grades of bearing hardness to spare.',
    b=>(b.l.tags.includes('magnetic')||b.r.tags.includes('magnetic'))&&b.spare>=2,
    'The barge goes round in the eddy. There is a short leap of the needle as it faces north and then the arm comes to rest. The miller can weigh a sack of oats on a bad river again.'],
  ['Night glass','White at one end, black at the other. Bearing from a third district.',
    b=>[b.l.color,b.r.color].includes('white')&&[b.l.color,b.r.color].includes('black')&&new Set([b.l.site,b.r.site,b.p.site]).size===3,
    'At sea a man sets a white stone just where he can see it against the sky and a black one where it crosses the white foam alongside. The first night out he sees the exact moment the swell begins to turn.'],
  ['The tipping dish','Throw of 8 or more (the sum of the arm lengths). End hardness must differ by at least four.',
    b=>b.x+b.y>=8&&Math.abs(b.l.hard-b.r.hard)>=4,
    'Almost no pressure at all on the long arm. A little tongue of water travels over the lip and drives a lever behind the wall. One knock for each bucket that reaches the upper city.'],
  ['The mason’s line','Left end at least a grade harder than the bearing. Right heavier than the left. All three from the same bed district.',
    b=>b.l.hard>b.p.hard&&b.r.mass>b.l.mass&&b.l.site===b.r.site&&b.l.site===b.p.site,
    'The mason will trust a level made only from the hill he stands on. With your beam he proves the floor is true. He then pitches it two inches towards the drain as he had intended all along.'],
  ['A balance in a purse','Two different raw gemstones and a metallic ore bearing. The arm lengths must differ.',
    b=>b.l.tags.includes('gem')&&b.r.tags.includes('gem')&&b.l!==b.r&&b.p.tags.includes('ore')&&b.x!==b.y,
    'The gold buyer takes a file to the underside of the carriage and cuts his usual short measure into it. There is now no way he can make the two stones balance. His face is worth the fee.'],
]
function checkout(c,add){
  const f=c.f
  if(f.test>=0) {
    const [name,,ok,story]=tests[f.test]
    const b=assembled(f)&&read(f)
    add('publish','Demonstrate · '+name,{group:'Instrument trials',hours:2,disabled:!b?'Fit all three stones':b.error||(!ok(b)?'Match the brief':''),
      hint:'Collect 12 coin and keep all the stones.'},()=>{
      f.jobs.push(f.test);f.test=-1;c.xp('lore',2);c.give('coin',12)
      c.log(story)
      if(f.jobs.length===3){c.mark('inspector','Appointed inspector of weights');c.give('stonePurse');c.log('Three working copies. You are given an inspector’s case lined with dark felt. Every district will now send two specimens in a parcel.')}
      if(f.jobs.length===tests.length){c.mark('scales','Six balances for six trades');c.give('gem',3);c.log('On the last day the hospital lends you the chair. You sit in it with three gems on your lap, watching the needle swing with your pulse.')}
    })
  }
  if(f.ask){
    const id=f.ask,r=raw[id],why=target(c,id).reason
    const n=f.jobs.length>=3?2:1
    add('post','Order '+n+' '+items[id].name,{group:'Samples by post',hours:4,
      disabled:why||f.posted[district(r.site)]===c.day&&'One parcel per district per day',
      cost:{coin:Math.max(2,items[id].value)},hint:'Spend coin, keep the instrument. Posted samples can be mounted. Only fieldwork counts for personal discoveries.'},()=>{
      c.give(id,n);f.posted[r.site]=c.day
      c.log('Two little marks in a strip of wax. The runner to '+c.place(r.site).name+' comes back with a packet from the sorting shed. '+items[id].desc)
      if(!f.received.includes(r.site))f.received.push(r.site)
      if(f.received.length===5)c.mark('reader','Read a stone at five removes')
    })
  }
}
function fit(c,add){
  const f=c.f
  if(f.bmode==='fit'){
    const i=f.chair
    const keys=Object.keys(c.state.bag).filter(k=>raw[k])
    const t=f.ask&&raw[f.ask]
    const suits=k=>!t||[raw[k].hard===t.hard,raw[k].mass===t.mass,raw[k].color===t.color||raw[k].site===t.site][i]
    keys.sort((a,b)=>Number(suits(b))-Number(suits(a)))
    pages(c,add,keys,k=>{
      const r=raw[k]
      add('seat'+k,describe(k),{group:names[i],hours:0,cost:{[k]:1},hint:(t&&suits(k)?'Matches the order. ':'')+originText(c,k)+'. '+(i===2?'Gives '+hue[r.color]+'. ':'')+'Existing stone returned.'},()=>{
        if(f.beam[i])c.give(f.beam[i])
        f.beam[i]=k;f.bmode='bench';f.p=0
        c.log(beamLine(c))
      })
    })
    if(!keys.length)add('emptytray','No loose specimens',{group:'Trials',disabled:'Take a core or release the mounted stones.'},()=>c.log('The tray is empty.'))
    return
  }
  for(const [i,k] of names.entries())add('socket'+i,'Fit '+k.toLowerCase(),{group:'Set the beam',hours:0},()=>{
    f.chair=i;f.bmode='fit';f.p=0;c.log('Select a specimen from your bag. The old stone comes back to you intact.')
  })
  for(const [i,k] of ['Left','Right'].entries())for(const n of [-1,1]){
    const to=f.levers[i]+n
    if(to<1||to>5)continue
    add('shift'+i+(n===1?'out':'in'),k+' arm to '+to,{group:'Move the riders',hours:0,hint:'Balance wash × length. Bearing hardness must cover the sum of both lengths and both end weights divided by three, rounded up.'},()=>{
      f.levers[i]=to;c.log(beamLine(c))
    })
  }
  if(f.beam.some(Boolean))add('unmake','Release all three stones',{hours:0,group:'Set the beam',hint:'Returns fitted specimens to your pack. Switches off the beam’s bonuses.'},()=>{
    f.beam.forEach(id=>{if(id)c.give(id)})
    f.beam=['','',''];f.levers=[1,1]
    c.log('You ease out the pins and wrap each piece separately.')
  })
  if(assembled(f)&&!read(f).error&&!c.has('stoneBeam'))add('carrybeam','Make the beam portable',{group:'Set the beam',hours:2,hint:'Receive a wearable tool. You can still change its settings.'},()=>{
    c.give('stoneBeam');c.mark('beam','Balanced a travelling assay beam')
    c.log('You fold the arms in and fit them to a sliding handle. Wear the tool to use the colour of its bearing. A total arm length of five adds a point, as do two different end districts with two spare hardness in the bearing.')
  })
  checkout(c,add)
}
export function assay(c,add){
  const f=c.f,group='Assay beam'
  if(!f.bmode){
    add('beam','Set up the travelling beam',{group,hours:0,hint:'Fit three specimens for a wearable tool, matching distant finds and taking jobs.'},()=>{
      f.bmode='bench';f.p=0;c.log('Bess Cooke has been at this bench for twelve years. She has a hardness point to the left, a settling weight to the right and a coloured bearing just visible between two brass plates.\n\n“Watch what happens when I bring two stones to a balance. The bearing goes solid and you can feel the colour right through the handle.”')
    })
    return
  }
  for(const [k,label] of [['bench','Back to the beam'],['jobs','Read the six briefs'],['places','Order by district'],['','Use the sorting trays']])if(k!==f.bmode){
    add('bench'+k,label,{group,hours:0},()=>{f.bmode=k;f.p=0;c.log(k?balanceText(c):'You return to the trays. The beam holds its settings.')})
  }
  if(f.bmode==='jobs'){
    tests.forEach(([name,rule],i)=>{
      if(!f.jobs.includes(i))add('case'+i,name,{group:'Instrument trials',hours:0,hint:rule},()=>{
        f.test=i;f.bmode='bench';c.log(rule+' Demonstrate the result for twelve coin.')
      })
    })
  }else if(f.bmode==='places'){
    if(!f.sections.length)add('nocounty','No sections on file',{group,disabled:'Take four cores on a single level in any district.'},()=>c.log('Empty.'))
    pages(c,add,[...new Set(f.sections.map(district))],at=>add('post'+at,c.place(at).name,{group:'Field crews',hours:0,hint:ground[at].ids.map(id=>items[id].name).join(', ')},()=>{
      f.orderAt=at;f.bmode='orders';f.p=0;c.log('Select the specimen you want the crew to look for.')
    }))
  }else if(f.bmode==='orders'){
    for(const id of ground[f.orderAt].ids)add('ask'+id,describe(id),{group:'Local specimens',hours:0,hint:target(c,id).demand},()=>{
      f.ask=id;f.bmode='bench';c.log(target(c,id).demand+' The closest matches in your bag will come up first.')
    })
  }else fit(c,add)
}
