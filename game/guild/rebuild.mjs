// Records stay local. No other adventure loses a settlement, item or NPC.
// For other authors: guild:call<place>, safe<place>, hands<place> then
// house<place> or road<place>. guild:award<skill> and guild:league.
// f.calls[place] separates stranded people reunited later from those safe
// at the deadline; the initial outcome and deaths never change.
import {places,ids} from './calls.mjs'
import {link,goods,grant,list} from './common.mjs'
import {stations} from './kit.mjs'
import {units} from './stores.mjs'
import {branches,houses,roads,echoes} from './watch.mjs'
import {personal} from './lives.mjs'
import {offer} from './neighbours.mjs'

const awards={
  wild:['Lost paths','guildLamp','Finder’s storm lamp','offhand',{sight:3,wild:1,rain:2},['angle:folio','nomad:race','pack:kin','hunt:first'],
    'They’ve hooded the light on three sides. At night you can look straight down and see the long shadow of a bent blade of grass.'],
  guile:['Witnesses','guildHat','Plain grey hat','head',{stealth:3,guile:2,luck:1},['inn:cover','spy:accord','heist:returned1','mask:express'],
    'Of the thirty people who have tried this one on, twenty-seven would fail to recognise it again.'],
  blade:['Rear guard','guildJacket','Rearguard’s jack','body',{guard:2,fire:2,vigor:5},['lists:champion','host:peace','wyrm:slayer','kite:trial'],
    'All the heavier links at the back. Someone has had the thought that the hero of the hour might have to turn and run.'],
  craft:['Bridges','guildRule','Jointed oak rule','tool',{craft:2,focus:2,dig:2},['fire:master','engineer:act','wheel:kiln','logic:works'],
    'It opens to the distance an old woman can comfortably step across. That’s how far apart to put the rungs.'],
  lore:['The missing','guildBook','Book of missing names','charm',{lore:2,spirit:2,focus:2},['history:book','words:graduate','library:editor','press:record'],
    'Every name has been written down twice. There’s a rustle of turning pages when someone comes home.'],
  heart:['Open houses','guildCanvas','Hall in a roll','back',{heart:2,speech:2,warmth:2},['feast:host','gaol:all','kin:families','shrine:council'],
    'Twelve lengths of coloured canvas stitched edge to edge. Under this roof there’s room enough to quarrel and still have somewhere to go.'],
}
export const medals=Object.fromEntries(Object.values(awards).map(([,id,name,slot,traits,,desc])=>[id,{name,slot,traits,desc,tags:'relief award',value:25}]))
const contribution=(c,key)=>Object.values(c.f.calls).filter(o=>o.field.includes(key)).length
const rep=(c,key)=>awards[key][5].find(id=>c.done(id))
function honours(c){
  return Object.keys(awards).map(k=>{
    const credit=rep(c,k)
    return k+' · '+(c.done('guild:award'+k)?'awarded':contribution(c,k)+' visits'+(credit?' · known for '+c.state.marks[credit].title:''))
  }).join('\n')
}
function roll(c){
  const reports=Object.values(c.f.calls)
  const total=key=>reports.reduce((n,r)=>n+r[key],0)
  const later=reports.reduce((n,r)=>n+(r.reunited?r.left:0),0)
  return total('safe')+' groups safe on the day, '+later+' brought home later, '+(total('left')-later)+' still stranded, '+total('lost')+' lost.'
}
export function networkText(c){
  if(c.f.page==='citation')return 'For a citation, work in person with that skill at three different calls. A related deed elsewhere counts for two calls. Skills used on the ground are recorded when a watch ends.\n\n'+honours(c)
  return 'District relief · '+branches(c).length+'/'+ids.length+' rebuilt. '+houses(c).length+' hostels, '+roads(c).length+' travelling crews.\n'+
    stations.map((s,i)=>s+' +'+echoes(c,i)).join(' · ')+'. Each travelling crew adds one work at its post every watch (limit two per post). Hostels have daily provisions.\n\n'+
    (Object.keys(c.f.calls).length?roll(c)+' Choose a report for pay, volunteers and construction.':'Answer a call, then come back here for the report.')
}
export function citation(c,add){
  link(c,add,'network','District reports','network')
  for(const [k,[title,id,name,,values]] of Object.entries(awards)){
    if(c.done('guild:award'+k))continue
    const min=rep(c,k)?1:3
    add('commend'+k,title+' · '+name,{group:'Service awards',disabled:contribution(c,k)<min?'Use '+k+' at '+min+' calls':'',
      hint:Object.entries(values).map(([stat,n])=>'+'+n+' '+stat).join(' · '),hours:1},()=>{
      c.mark('award'+k,'Recognised for '+title.toLowerCase()+' on relief duty')
      c.give(id);c.xp(k,3)
      c.log('They read out your name, then a list of the places you’ve worked. It sounds extraordinary in someone else’s voice.\n\n'+name+'. '+c.item(id).desc)
    })
  }
}
export function partners(c,add){
  const f=c.f
  link(c,add,'aid','Mutual aid','aid')
  link(c,add,'citation','Service awards','citation','Earn wearable gear through relief work and deeds elsewhere.')
  for(const [i,r] of Object.values(f.calls).entries()){
    link(c,add,'report'+r.at,c.place(r.at).name+' · '+(r.unpaid?'payment due':r.scheme==='road'?'travelling crew':r.scheme?'hostel':r.due<=c.hour?'rebuild now':'in recovery'),'aftercare',
      r.summary+'. '+(r.reunited?'Later reunions recorded.':''),i<7?'Relief book':'Second volume',{file:r.at})
  }
}
export function careText(c,at){
  const a=c.f.calls[at],p=places[at]
  return a.account+'\n'+(a.reunited?'All the stranded people have since come home. ':'')+(a.remembered?'The names were read out on site. ':'')+
    'Service · '+list(a.crew)+'.\n'+offer(a)+'\n\n'+(a.scheme?p[a.scheme==='road'?'away':'home']:a.due>c.hour?'Return in '+(a.due-c.hour)+'h for a rebuilding petition.':p.next)
}
function resolve(c,a,scheme){
  const p=places[a.at]
  a.scheme=scheme
  c.mark(scheme+a.at,p[scheme]+' at '+c.place(a.at).name)
  c.log(p[scheme==='house'?'home':'away'])
  c.xp(scheme==='house'?'heart':'craft',3)
  if(a.at==='rim'){
    c.mark('league','Gave the winter fleet a rescue ship')
    c.give('guildColours')
    c.log('Grace’s old crew send you the first colours of the new ship. There’s a patch for every place you’ve served. The flag has room for more.')
  }
  if(branches(c).length===ids.length){
    c.mark('circle','Found a place for every district in the relief league')
    const lost=Object.values(c.f.calls).flatMap(r=>r.last.map(i=>places[r.at].names[i]))
    c.log('They come in walking boots and velvet slippers and barn coats and naval uniform. It takes till midnight for every name to be read. '+(lost.length?'At the first name nobody answers to, '+lost[0]+', Avice shuts the book. For a moment you think she’s finished. Then she goes back to the beginning and reads the whole thing at half the speed.':'It takes the rest of the night to hear which of them folks used to be called at home.')+'\n\n'+roll(c))
    c.give('gem',5)
  }
}
function projects(c,add,a,onSite){
  const p=places[a.at],u=units[p.stores]
  if(a.scheme||a.due>c.hour)return
  for(const k of ['house','road']){
    const hint=k==='house'?'Hostel offers '+goods(p.gift)+' once daily on site.':'Travelling crew gives +1 '+stations[p.support]+' every watch (up to +2).'
    const cost={[u.id]:1}
    if(!onSite)cost.coin=5
    add('build'+k,p[k],{hours:onSite?3:1,group:'Reconstruction',cost,hint:'Permanent. '+hint+(onSite?'':' Save 5 coin by visiting '+c.place(a.at).name+'.')},()=>resolve(c,a,k))
  }
}
export function aftercare(c,add){
  const f=c.f,a=f.calls[f.file],p=places[a.at]
  link(c,add,'network','District reports','network')
  link(c,add,'aid','Other calls','aid')
  if(a.unpaid){
    const net=3+3*a.safe+Number(a.field.length>0)*4
    add('account','Draw '+net+' coin from the fund',{group:'Accounts',hours:0,hint:'Travel expenses and shares due. No charge for missed rescues.'},()=>{
      a.unpaid=false;c.give('coin',net)
      c.log(p.name+'. '+net+' coin received.\n\n'+a.messages.join('\n\n'))
    })
  }
  add('log','Read the last six field messages',{group:'Accounts',hours:0},()=>c.log(a.messages.join('\n\n')||a.account))
  for(const id of a.crew)link(c,add,'follow'+id,id+' · service book','career',personal(c,id),'Company',{focus:id})
  projects(c,add,a,false)
  if(!a.scheme&&a.due>c.hour)add('petition','Wait for the petition',{scheduled:true,hours:a.due-c.hour,group:'Reconstruction',hint:'Ordinary time. Other jobs and emergencies continue.'},()=>c.log('The answer from '+c.place(a.at).name+' is in three hands. '+p.next))
  if(!a.scheme)link(c,add,'stores','Pack reconstruction materials','stores','Needed here — '+units[p.stores].name+'.')
}
function outreach(c,add,a){
  const p=places[a.at]
  if(a.left&&!a.reunited)add('reunite','Find the stranded and bring them home',{group:'After the watch',hours:4,cost:{bread:1},hint:'Reunite '+a.left+' groups. Those counted lost do not return.'},()=>{
    a.reunited=true;c.xp('wild',3)
    c.log('A thin voice from the other side of the work. “Are you still doing lifts?” You pass out the bread and the last party sets off. A few names have to be called twice, just to hear the pleasure in the answer.')
    c.mark('reunite'+a.at,'Brought the stranded home at '+c.place(a.at).name)
  })
  if(a.lost&&!a.remembered)add('remembered','Read the names in public',{group:'After the watch',hours:2,hint:'Hold a vigil for '+a.last.map(i=>p.names[i]).join(', ')+'.'},()=>{
    a.remembered=true;c.xp('heart',2)
    c.log('The people who were there take a turn at the front. They give you the names as they should sound. The first time you read them your voice goes out halfway down the page. A woman at your elbow says quietly, “Again.”\n\n'+a.last.map(i=>p.names[i]+'.').join('\n'))
  })
  if(a.scheme==='house')add('hostel','Collect the hostel provisions',{group:'District office',hours:1,disabled:a.paid===c.day?'Once daily':'',hint:goods(p.gift)+'. Also restores 5 health.'},()=>{
    grant(c,p.gift);a.paid=c.day;c.heal(5)
    c.log('Above the guest bed, in charcoal, the record of a dozen journeys. You add the name of home. Your share — '+goods(p.gift)+'.')
  })
  if(a.scheme==='road'){
    const u=units[['lamp','lines','food'][p.support]]
    add('cache','Meet the travelling crew',{group:'District office',hours:1,disabled:a.paid===c.day?'Once daily':'',hint:'Collect a '+u.name+'.'},()=>{
      a.paid=c.day;c.give(u.id);c.log('They’ve been telling a story about the first time the flag went up here. You remember it a little differently. A '+u.name+' goes in your pack.')
    })
  }
  projects(c,add,a,true)
  if(!a.scheme&&c.hour<a.due)add('pending','Read the day’s news',{group:'District office',hours:0},()=>c.log(a.account+'\nPetition expected in '+(a.due-c.hour)+'h.'))
}
export function local(c,add){
  const f=c.f,at=c.at,a=f.calls[at],open=f.branch===at
  add('branch',open?'Leave the relief office':'Visit the district relief office',{hours:0,group:'Mutual aid',hint:places[at].name+'. '+a.summary+'.'},()=>{
    f.branch=open?'':at;if(!open)c.log(careText(c,at))
  })
  if(open)outreach(c,add,a)
}
