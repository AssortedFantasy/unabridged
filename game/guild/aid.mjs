// UI and on-the-ground work. Only "answer" starts the clock. A draft
// doesn't reserve members, so availability is checked again at dispatch.
import {hall,link,status,pause,named,list} from './common.mjs'
import {places,ids,allies} from './calls.mjs'
import {stores,storesText,stock,units} from './stores.mjs'
import {stations,trait,manuals,grade} from './kit.mjs'
import {
  scale,base,auto,plan,sky,capacity,describe,active,effort,count,forecast,
  echoes,houses,roads,branches,
} from './watch.mjs'
import {careText,aftercare,local,partners,networkText,citation} from './rebuild.mjs'
import {personal} from './lives.mjs'
import {intervention} from './intervention.mjs'
import {neighbours} from './neighbours.mjs'

const names=s=>s.map((n,i)=>stations[i]+' '+n).join(' · ')

const danger='After watch 2, anyone still missing takes an injury. After 4, so does anyone not carried out. After 6, anyone outside shelter. A second injury kills. The last party on the list starts injured. Losses are permanent.'
const rules='Six 4h watches, even while you travel. Each group must pass Search, Carry, Shelter. Work runs from Shelter back to Search, at most one transition per group per watch. Up to 4 spare points per post carry over. A worker gets tired (−1) after two consecutive watches on a post.\n\n'+danger+'\n\nA pair who shared a fire work at +1 each. Trust 4 adds one. Each station uses two skills. Search uses trail and tongue, Carry steel and tools, Shelter tools and tongue. A field manual or a service post adds more.\n\nVisit the named place to contribute yourself. From the road use the dispatches to send supplies, change orders and forecast the outcome.'
export const aidPages=['aid','pledge','stores','material','watch','aftercare','network','citation']
const showPlace=(c,at)=>c.place(at).name
const liveNames=(c,at)=>allies(c,at).map(([,s,n])=>n+' +1 '+stations[s]+'.').join(' ')
const describeWeather=(c,r,n)=>{
  const {w,n:hit,at}=sky(c,r,n)
  return w.kind+' '+w.temp+'°C'+(hit?' (−'+hit+' per '+stations[at]+' worker before kit)':'')
}
export function notice(c){
  const f=c.f,r=f.watch
  if(r)return places[r.at].name+' at '+showPlace(c,r.at)+' · watch '+(r.turn+1)+' in '+(r.next-c.hour)+'h. '+count(r,3)+' safe. '+count(r,4)+' lost.'
  const calls=Object.values(f.calls),n=calls.filter(v=>v.unpaid).length
  if(n)return n+' relief reports waiting under Mutual aid at the guild.'
  const ready=calls.find(x=>!x.scheme&&x.due<=c.hour)
  if(ready)return 'Ready to rebuild at '+showPlace(c,ready.at)+'. Bring a '+units[places[ready.at].stores].name+'.'
  return ''
}
const cross=(c,r)=>r.crew.filter(k=>status(c,k))
function powerLine(c,r){
  const {power,local,efforts,jam}=capacity(c,r)
  return r.crew.map((k,i)=>k+' · '+stations[r.post[i]]+' '+efforts[i]).join(', ')+'\nWork next watch — '+names(power)+'. Includes outside help '+local.join('/')+'.'+(jam?' '+places[r.at].danger+' −2 '+stations[places[r.at].jam]+'.':'')
}
function brief(c){
  const f=c.f,p=places[f.file],r=plan(c,f.file,f.draft),unready=cross(c,r)
  return p.name+' at '+showPlace(c,r.at)+'. '+p.news+'\n\n'+
    'Base work per group — '+names(p.work)+'. First three groups need 2 extra in their respective post. '+p.danger+' −2 '+stations[p.jam]+' on watches 2 and 4 unless shored. '+liveNames(c,r.at)+'\n\n'+
    (unready.length?'Unavailable — '+list(unready)+'. Revise your crew.':powerLine(c,r))+'\nWeather in 4h — '+describeWeather(c,r,0)+'.\n\n'+
    p.names.map((name,i)=>name+' · '+(i===3?'injured, first in line':'+2 '+stations[i])).join('\n')+'\n'+danger
}
export function watchText(c){
  const f=c.f,r=f.watch
  if(!r)return
  const wave=2*Math.ceil((r.turn+1)/2)
  return notice(c)+' '+describeWeather(c,r,r.turn)+'.\n'+
    (r.stay===wave?'No exposure at watch '+wave+'.':'After watch '+wave+', injury to anyone still '+['missing','not carried out','outside shelter'][wave/2-1]+'. Two injuries kill.')+'\n\n'+
    r.cases.map(p=>(p.id===r.priority&&p.place<3?'First · ':'')+describe(r,p)).join('\n')+
    '\n\n'+powerLine(c,r)+'\nPreparation '+r.bank.join('/')+'.'+(r.cover?' Covered for '+r.cover+' watches.':'')+(r.shored?' Shored.':'')+
    (c.at!==r.at?'\nVisit '+showPlace(c,r.at)+' for hands-on work.':'\nYou can contribute in person under Field work.')
}
export function aidText(c){
  const f=c.f
  switch(f.page){
    case 'aid':return (notice(c)||'The calls stay open until you answer one. No clock runs before you commit.')+
      '\n\nOne company on call at a time. '+Object.keys(f.calls).length+'/'+ids.length+' answered. '+houses(c).length+' hostels, '+roads(c).length+' travelling crews. Reinforcements each watch — '+names([0,1,2].map(s=>echoes(c,s)))+'.'
    case 'watch':return watchText(c)
    case 'pledge':return brief(c)
    case 'stores':case 'material':return storesText(c)
    case 'aftercare':return careText(c,f.file)
    case 'network':case 'citation':return networkText(c)
  }
}
function aid(c,add){
  const f=c.f
  if(f.watch)link(c,add,'rejoin','Read current dispatches','watch',notice(c),'Mutual aid',{band:''})
  link(c,add,'stores','Pack relief supplies','stores','Use materials from your travels. Parcel support is optional.')
  link(c,add,'network','House reports and service awards','network','See all outcomes, collect pay and visit the districts.')
  add('instructions','How does a watch work?',{hours:0,group:'Mutual aid'},()=>c.log(rules))
  if(f.watch)return
  for(const [i,at] of ids.entries()){
    const site=places[at],old=f.calls[at]
    if(old)continue
    const contacts=allies(c,at).length
    add('call'+at,site.name+' · '+showPlace(c,at),{hours:0,group:i<6?'Town and country':'Over the horizon',
      disabled:at==='rim'&&branches(c).length<6?'Rebuild six districts first':'',
      hint:'Review only. '+names(site.work)+'. '+contacts+' local allies. '+site.skill+' helps on site.'},()=>{
      f.file=at;f.draft=auto(c);pause(c,'pledge')
      c.log(site.news)
    })
  }
  const oldest=Object.values(f.calls).find(x=>x.unpaid)
  if(oldest)link(c,add,'due','Read report · '+places[oldest.at].name,'aftercare','','Mutual aid',{file:oldest.at})
}
function predict(c,add,r){
  add('predict','Forecast all remaining watches',{group:'Dispatches',hours:0,hint:'Assumes no orders, deliveries, new deeds or change to the forecast.'},()=>{
    c.log(forecast(c,r))
  })
  add('guide','Read the field instructions',{group:'Dispatches',hours:0},()=>c.log(rules))
}
function pledge(c,add){
  const f=c.f,crew=f.draft,at=f.file,r=plan(c,at,crew),max=scale(c)
  link(c,add,'aid','Other calls','aid')
  link(c,add,'stores','Visit relief stores','stores','Come back through Mutual aid to choose the crew again.')
  add('answer','Answer the call · start 24h watch',{group:'Dispatches',hours:0,
    disabled:!crew.length?'Pick a worker':cross(c,r).length?'Remove unavailable members':crew.length>max?'Limit '+max:f.watch?'Already on duty':'',
    hint:'Starts now. Anyone injured twice dies permanently. Forecast first. You can travel and send supplies throughout.'},()=>{
    f.watch=r;f.band='';f.wire=false;f.draft=[];pause(c,'watch')
    c.log('Avice hands the flag to '+crew[0]+'. “For every person in our care, someone must have a name to take home.”\n\n'+danger)
  })
  predict(c,add,r)
  add('fresh','Start the roster over',{group:'Orders',hours:0,hint:'Select in order, Search then Carry then Shelter. Additional crew repeat from Search.'},()=>{f.draft=[]})
  add('choose','Choose three automatically',{group:'Orders',hours:0,hint:'Best available for each post in order. Add one with stables, one more as Warden.'},()=>{f.draft=auto(c)})
  if(crew.length>1)add('cycle','Rotate the crew',{group:'Orders',hours:0},()=>{crew.push(crew.shift())})
  for(const [i,k] of named(c).entries()){
    const picked=crew.includes(k)
    add('crew'+k,picked?'Stand down '+k:'Post '+k+' to '+stations[crew.length%3],{group:i<5?'Old hands':'New faces',hours:0,
      hint:names([0,1,2].map(s=>base(c,k,s)))+'. '+personal(c,k),disabled:picked?'':status(c,k)||(crew.length>=max?'Roster full':'')},()=>{
      if(picked)f.draft=crew.filter(x=>x!==k)
      else crew.push(k)
    })
  }
}
function assign(c,add,r){
  for(const [i,k] of r.crew.entries()){
    const s=(r.post[i]+1)%3
    add('post'+k,k+' → '+stations[s],{group:'Change posts',hours:0,
      hint:'Cycle through stations. '+names([0,1,2].map(n=>base(c,k,n)))+' before weather, fatigue and campfire pair.'},()=>{r.post[i]=s})
  }
  for(const p of active(r))add('first'+p.id,'Prioritise '+places[r.at].names[p.id],{group:'Order of rescue',hours:0,disabled:r.priority===p.id?'Already first':'',hint:'First at each post. Injured groups follow.'},()=>{r.priority=p.id})
}
function dispatch(c,add,r){
  for(const [i,[id,u]] of Object.entries(units).entries()){
    const s=i<3?i:-1
    add('use'+id,'Send '+u.name,{group:'From the stores',cost:{[u.id]:1},hours:0,
      hint:u.use+' In stock '+stock(c,id)+'.',disabled:id==='timber'&&(r.shored||r.turn>=4)?'Danger past or prevented':
        id==='cloth'&&r.cover>=2?'Already covered':id==='medicine'&&!active(r).some(p=>p.place&&p.hit)?'No injured people found yet':'',
    },()=>{
      if(s>=0)effort(c,s,6,u.name+' delivered.')
      if(id==='timber'){r.shored=true;c.log('The whole line is braced from end to end. The local danger can’t interrupt the work again.')}
      if(id==='cloth'){r.cover=2;c.log('The flysheets are up. The crews can work through the weather for two watches.')}
      if(id==='medicine'){
        for(const p of active(r))if(p.place)p.hit=0
        c.log('Dressings and a hot drink. Everyone you’ve found is clear of immediate danger.')
      }
    })
  }
}
const techniques=[
  ['track','Follow the smallest signs','wild'],
  ['listen','Get a name from the crowd','guile'],
  ['rear','Lead the stretcher party','blade'],
  ['sling','Build a hand lift','craft'],
  ['ledger','Trace the households','lore'],
  ['refuge','Find beds for strangers','heart'],
]
const professions={
  track:['wolf','oracle','ford'],listen:['palm','salt','oath'],
  rear:['ward','edge','bear'],sling:['join','clock','waste'],
  ledger:['folio','glass','barter'],refuge:['hand','house','field'],
}
function field(c,add,r){
  const site=places[r.at],group='Personal contribution'
  function mark(skill){
    r.visited=true;r.field.push(skill)
  }
  for(const [id,label,key] of techniques){
    const trade=professions[id].includes(c.job)
    const m=manuals[id],n=grade(c,m),value=2+n.tier+Number(n.points>=8)+Number(n.points>=14)+(trade?2:0)
    add('work'+id,label,{group,hours:trade?1:2,hint:'+'+value+' '+stations[m.station]+'. '+key+' and '+m.uses.join(', ')+'. Once per technique.'+(trade?' Your calling adds 2 work and saves 1h.':''),
      disabled:r.field.includes(key)?'Already done':''},()=>{
      mark(key);c.xp(key,2);effort(c,m.station,value,m.line)
    })
  }
  const skill=site.skill
  if(!r.shored&&r.turn<4)add('solve',site.action,{group:'Local danger',hours:1,hint:skill+' 3 to prevent the penalties on watches 2 and 4, and add 4 '+stations[site.jam]+'.',
    disabled:c.rank(skill)<3?'Need '+skill+' 3':''},()=>{
    r.shored=true;mark('danger');c.xp(skill,2)
    effort(c,site.jam,4,'A shout from the other end. The way is clear.')
  })
  if(!r.field.includes('peril')){
    const s=r.cases.find(p=>p.id===r.priority&&p.place<3)?.place??active(r)[0].place
    const hp=Math.max(0,8-Math.min(4,trait(c,'might')+trait(c,'speed'))-Math.min(5,trait(c,'guard')))
    add('peril','Go back alone for the next group',{hours:1,group:'Local danger',
      hint:'Lose '+hp+' health for +10 '+stations[s]+'. May cause defeat. Might, speed and guard reduce the cost.'},()=>{
      mark('peril');c.hurt(8-Math.min(4,trait(c,'might')+trait(c,'speed')))
      effort(c,s,10,'“I can see them,” you call back. There’s some distance to go yet.')
    })
  }
}
const sub=(c,add,id,name,hint)=>add(id,name,{group:'Relief orders',hours:0,hint},()=>{c.f.band=id})
function onCall(c,add){
  const f=c.f,r=f.watch
  if(!r)return
  if(f.band)add('returnWatch','Back to the watch',{hours:0,group:'Relief orders'},()=>{f.band=''})
  if(f.band==='crew')return assign(c,add,r)
  if(f.band==='neighbours')return neighbours(c,add,r,true)
  if(f.band==='post')return dispatch(c,add,r)
  if(f.band==='onsite'&&r.at===c.at)return field(c,add,r)
  if(f.band==='logs'){
    add('recent','Review the last six messages',{hours:0,group:'Dispatches'},()=>c.log(r.messages.slice(-6).join('\n\n')||places[r.at].news))
    predict(c,add,r)
    return
  }
  sub(c,add,'crew','Change posts or priority','Workers and groups can be reordered at no cost.')
  sub(c,add,'post','Send supplies','Use prepared parcels from your inventory.')
  if(c.at===r.at)sub(c,add,'onsite','Field work','Contribute in person using skills and equipment.')
  sub(c,add,'logs','Reports and forecast','Predict the outcome of current orders.')
  neighbours(c,add,r,false)
  intervention(c,add,r)
  add('next','Wait until watch '+(r.turn+1),{group:'Relief orders',scheduled:true,hours:r.next-c.hour,hint:'All ordinary actions advance the clock too.'},()=>{
    c.log('A smudge of grey on the horizon. The runners are coming in.')
  })
}
export function away(c,add){
  const f=c.f,r=f.watch
  if(r&&c.at!==hall){
    add('wire',f.wire?'Put away dispatches':'Read relief dispatches',{group:'Mutual aid',hours:0,hint:notice(c)},()=>{
      f.wire=!f.wire;f.band=''
    })
    if(f.wire)onCall(c,add)
  }
  if(f.calls[c.at])local(c,add)
}
export function office(c,add){
  const f=c.f
  const pages={aid,pledge,watch:onCall,aftercare,stores,material:stores,network:partners,citation}
  if(f.page==='watch')link(c,add,'aid','Mutual aid','aid','The watch continues while you are away.')
  pages[f.page](c,add)
}
