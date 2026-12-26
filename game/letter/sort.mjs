import {span,plan,dispatchNote,trials,bills,forecast,mapNote,ports,lanes,spaces,trouble,journey} from './lines.mjs'
import {deliverSecret} from './box.mjs'
import {sendPicture} from './sunday.mjs'
import {answer} from './tides.mjs'
import {addPair,award,list,makeContact} from './pairs.mjs'

function income(f,t) {return t.reduce((n,b)=>n+b.pay,f.home[0]&&t.some(b=>b.trip)?3:0)}
export const duration=f=>(f.home[2]?4:6)-(f.shift==='pace'?2:0)
const trialOK=t=>t.some(b=>b.kind==='test')&&t.filter(b=>b.kind==='test').every(b=>b.trip&&b.trip.time<=b.max)

function finishTrial(c) {
  const f=c.f
  if(f.trial<0)return
  if(trialOK(f.flight)) {
    const i=f.trial
    f.passed.push(i)
    f.cash+=8
    c.give('coin',5)
    c.xp('guile',2)
    c.log(trials[i][0]+' · Every piece on time. The island pays eight stamps and five coin.')
    if(f.passed.length===trials.length) {
      c.mark('clock','Synchronized the post on all three roads')
      c.give('letterDial')
      c.log('All eight commissions completed. Six clocks strike the same hour round the horizon. With the carrier’s dial you can take free express carts to and from the coast.')
    }
    f.trial=-1
  } else c.log('A bag missed its connection. The whole commission is ready for another try.')
}

// Tick only resolves the committed manifest. Partial returns never occur.
// Delivery logs and gains happen at the end of the action that crosses the due hour.
export function arrive(c) {
  const f=c.f
  if(!f.due||c.hour<f.due)return
  const t=f.flight, successful=t.filter(b=>b.trip)
  f.cash+=income(f,t)
  f.last=t.map(dispatchNote).join('\n')
  f.bags=f.bags.filter(b=>!successful.some(x=>x.key===b.key))
  c.log('Lettered Coast · '+successful.length+' of '+t.length+' delivered for '+income(f,t)+' stamps. '+(f.bags.length?f.bags.length+' still in the tray.':'The private tray is clear.'))
  for(const b of successful) {
    if(b.kind==='reply')answer(c,b)
    if(b.kind==='sunday')sendPicture(c,b)
    if(b.kind==='pair')addPair(c,b.pair)
    if(b.kind==='late')makeContact(c,b)
    if(b.kind==='secret')deliverSecret(c,b)
    if(b.kind==='trade'){
      award(c,b.goods)
      c.log(b.title+' · A return parcel of '+list(b.goods)+'.')
    }
  }
  finishTrial(c)
  f.total+=successful.length
  if(f.total>=50)c.mark('fifty','Delivered fifty pieces of post')
  if(f.home[1])c.give('bread')
  if(f.home[3]&&c.at==='letterHall')c.heal(4)
  if(f.home[4])c.give('cloth')
  f.run++
  f.due=0;f.flight=[];f.first='';f.hold=[];f.priority=[];f.sheet=0;f.bill=''
}
const head=(f)=>'Tide '+(f.run+1)+' · '+forecast(f)+' · next '+forecast({...f,run:f.run+1})+' · '+f.cash+' stamps · '+f.crew.length+'/'+f.runners+' runners posted.'
const summary=(f,t)=>t.filter(b=>b.trip).length+'/'+t.length+' can go · '+income(f,t)+' stamps'+(f.home[0]&&t.some(b=>b.trip)?' including 3 from the lending chest':'')+(f.trial<0?'':trialOK(t)?' · Commission ready (+8)':' · Commission misses')+'.'
export function glance(f) {
  const t=plan(f)
  return head(f)+'\n\n'+summary(f,t)+' '+(f.bags.length?'Private bags first unless you put another first.':'Town mail pays for new roads.')
}
const sheetCount=f=>Math.ceil(bills({...f,hold:[]}).length/6)
function thisSheet(f) {
  const index=Math.max(0,Math.min(f.sheet,sheetCount(f)-1))
  return bills({...f,hold:[]}).slice(index*6,index*6+6)
}
export function sortScene(f) {
  if(f.page==='sort') {
    const t=plan(f)
    return head(f)+'\n\n'+summary(f,t)+' Each load takes one space per link, ×2 takes two. Times are in island bells. Ties take the first route on the chart. A blocked private bag waits safely.\n\n'+thisSheet(f).map(b=>{
      const x=t.find(x=>x.key===b.key)
      return x?dispatchNote(x):b.title+' · held'
    }).join('\n')
  }
  if(f.page==='roads'||f.page==='lane') {
    const t=plan(f)
    const staffed=f.crew.map(span).join(', ')||'none',stopped=f.ban.map(span).join(', ')||'none'
    return head(f)+'\n\n'+mapNote+'\n\nRunners · '+staffed+'. Bypassed · '+stopped+'.\n'+summary(f,t)+'\n'+t.filter(b=>b.kind!=='job').slice(0,8).map(dispatchNote).join('\n')
  }
  if(f.page==='bill') {
    const b=bills({...f,hold:[]}).find(b=>b.key===f.bill),t=plan(f),x=t.find(b=>b.key===f.bill)
    const w=spaces(f,b),notes=trouble(f,t,f.bill)
    return [
      b.title+' · '+w+' space'+(w>1?'s':''),
      b.text,
      x?journey(x):ports[b.a]+' → '+ports[b.b]+' · held until next tide.',
      notes.length?'On the quickest road before loading\n'+notes.map(n=>n.text).join('\n'):'',
      b.kind==='job'?'On time pays '+b.pay+' stamps. Late pays one. Undelivered town mail goes by another office.':''
    ].filter(Boolean).join('\n\n')
  }
  if(f.page==='charter')return 'Commissions pay 8 stamps and 5 coin each. All the bags must go on the same tide, arriving within their printed limits. You may try as often as you like. Use the tray to put a difficult bag first.\n\n'+(f.trial>=0?trials[f.trial][0]+' · '+trials[f.trial][1]+'\n\n'+plan(f).filter(b=>b.kind==='test').map(dispatchNote).join('\n'):'Select a job to try it on your roads.')
  if(f.page==='primer')return [
    'The Banks have their own clock. It can take years there to answer a letter. Turn the glass yourself when you want another year. Nothing you do outside the office moves that glass.',
    'For a first run answer one letter on each trunk, for instance Sal, Leva and Han. Choose Sorting tray, inspect the proposed routes, then dispatch and wait. Private letters have no deadline. A blocked one will stay in the tray.',
    'A load takes one space on every link it crosses, in either direction. Two bags travelling the same road need two spaces. We send each bag along the quickest path with enough room. If a letter gets stuck, put it first. Post a runner on a bottleneck for an extra space and one-bell time.',
    'Town mail comes in every tide and pays stamps for roads. Use the counter to buy or cash stamps. Commissions need several special loads in one run. A number like 7/5 means seven bells, two late. Bells measure speed on the islands. Here a whole voyage takes '+duration(f)+' hours, however far the mail goes.',
    'Three roads out to sea · '+mapNote
  ].join('\n\n')
}

function preview(f,t,key) {
  const next=plan({...f,first:key,hold:f.hold.filter(k=>k!==key)})
  const first=next[0]
  if(!first.trip)return 'Still blocked even with the roads clear of other bags.'
  const lost=[],late=[]
  for(const b of t){
    if(!b.trip)continue
    const x=next.find(p=>p.key===b.key)
    if(!x.trip)lost.push(b.title)
    else if(b.max&&b.trip.time<=b.max&&x.trip.time>b.max)late.push(b.title)
  }
  return [first.trip.time+' bells. '+summary(f,next),lost.length?'Newly blocked · '+lost.join(', '):'',late.length?'Newly late · '+late.join(', '):''].filter(Boolean).join(' ')
}

export function sortControls(c,add,show) {
  const f=c.f
  if(f.page==='lane'&&f.bill){
    const b=bills({...f,hold:[]}).find(b=>b.key===f.bill)
    if(b)add('review','Recheck '+b.title,{group:'Dispatch',hours:0},()=>show('bill','Orla tries the new route.'))
  }
  if(f.page==='charter') {
    trials.forEach(([title,,loads],i)=>{
      if(f.passed.includes(i))return
      const on=f.trial===i
      add('trial'+i,(on?'Suspend ':'Try ')+title,{group:'Commissions',hours:0,hint:loads.map(([a,b,w,d])=>ports[a]+'–'+ports[b]+(w===2?' ×2':'')+' in '+d).join(', ')},()=>{
        f.trial=on?-1:i; f.first=''; f.sheet=0;f.bill=''
        c.log(on?'The clerk takes the weights off the tray.':'You set aside the space. Only one commission at a time.')
      })
    })
    return
  }
  if(f.page==='bill') {
    const b=bills({...f,hold:[]}).find(b=>b.key===f.bill),t=plan(f)
    add('first','Put first on this tide',{hours:0,group:'Order',hint:preview(f,t,b.key)},()=>{
      f.first=b.key
      f.hold=f.hold.filter(x=>x!==b.key)
      if(f.bags.includes(b))f.priority=[b.key,...f.priority.filter(k=>k!==b.key)]
      f.sheet=0
      show('sort','A red wafer goes on the flap. First over the water.')
    })
    for(const lane of new Set(trouble(f,t,b.key).map(n=>n.lane))){
      add('inspect'+lane,'Inspect '+lanes[lane],{hours:0,group:'Roads and runners'},()=>{
        f.lane=lane
        show('lane','The runner lays a finger on the road in question.')
      })
    }
    if(b.kind!=='test') {
      const held=f.hold.includes(b.key)
      add('hold',held?'Release this bag':'Hold for one tide',{group:'Order',hours:0},()=>{
        f.hold=held?f.hold.filter(k=>k!==b.key):[...f.hold,b.key]
        show('sort',held?'Back into the tray.':'Set aside under a weight.')
      })
    }
    if(['reply','pair','trade','late','sunday'].includes(b.kind))add('remove','Take it out of the tray',{hours:0,group:'Order',hint:'Cancel the unsent letter or exchange. You can write again.'},()=>{
      f.bags=f.bags.filter(x=>x.key!==b.key)
      f.hold=f.hold.filter(k=>k!==b.key)
      f.priority=f.priority.filter(k=>k!==b.key)
      if(f.first===b.key)f.first=''
      f.sheet=0
      show('sort','Orla gives you the stamp back unused.')
    })
    return
  }
  if(f.page!=='sort')return
  const t=plan(f)
  add('sail','Dispatch the mail',{group:'Departure',hours:0,hint:'Return in '+duration(f)+' hours. '+summary(f,t),
    disabled:t.some(b=>b.trip)?'':'Need at least one clear route. Check bypasses and town mail.'},()=>{
    f.flight=t
    f.due=c.hour+duration(f)
    show('desk','Orla sends the first bag down the chute. The boards move under your feet as if the pier itself were going out.')
  })
  add('ordinary',f.public?'Set town mail aside':'Take town mail',{group:'Departure',hours:0,hint:'Town mail pays stamps and comes last unless given priority.'},()=>{
    f.public=!f.public;f.sheet=0
    c.log(f.public?'The late queue is already forming at the window.':'Orla sends the townspeople to the office next door.')
  })
  for(const b of thisSheet(f))add('bill'+b.key,b.title,{group:'Inspect or reorder',hours:0,hint:ports[b.a]+' → '+ports[b.b]+(b.kind==='test'?' · commission':'')},()=>{
    f.bill=b.key
    show('bill','You turn it over to see the address.')
  })
  if(sheetCount(f)>1)add('page','Turn to the next tray',{group:'Inspect or reorder',hours:0},()=>{
    f.sheet=(f.sheet+1)%sheetCount(f)
    c.log('Tray '+(f.sheet+1)+' of '+sheetCount(f)+'.')
  })
  if(f.hold.length||f.first||f.priority.length)add('clear','Restore dispatch order',{group:'Departure',hours:0},()=>{
    f.hold=[];f.first='';f.priority=[];f.sheet=0
    c.log('Private post, commissions, town mail. All bags released.')
  })
}
