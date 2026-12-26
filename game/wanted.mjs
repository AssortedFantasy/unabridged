// Opt in at wantedRoom off market. Public reads: active && cases.length for
// unresolved allegations (not necessarily posted), selected for remand.
// Hooks wanted:runner (cross-border sale), :outlaw (three districts), :haven
// (refuge), :guild (riders), :deputy (bounty), :acquitted, :fire, :common,
// :coach and one of :owner/:steward/:auditor. No cross-module state writes.
// To recognise a past act, add an entry in wanted/law.mjs and trigger ingest
// there on relevant new actions. The watch checks only mapped public arrivals.
import {initial,here,hub,ward,place,wards,oldCases,ingest,external,receipt,selected,beat,reward,risk,weight,cargo,tab,open,offer,stayedUntil} from './wanted/law.mjs'
import {forecast,explain,modify,cross,cover,checkScene} from './wanted/watch.mjs'
import {writs,caseScene,times} from './wanted/bench.mjs'
import {freight,freightScene,arrive} from './wanted/freight.mjs'
import {hunt,huntScene,lead,lose,signal,badWord,petitions} from './wanted/hunt.mjs'
import {ring,ringScene,payroll} from './wanted/ring.mjs'
import {police,patrolScene} from './wanted/patrol.mjs'
import {redirect,redirectScene,leadDouble,timeDouble,doubleAfter,freed} from './wanted/double.mjs'
import {items} from './wanted/items.mjs'
import tests from './wanted/tests.mjs'
const title='The Hue and Cry'
const danger='Opt in to checks on public roads. Risk the first pledged parcel and up to two coin per stop. Old allegations can follow you. Pause at any time.'
const home='wantedRoom'
function intro(c){
  const f=c.f,old=oldCases(c)
  return [danger,'The six courts share a roll. Names from the Left Glove, the Hundredweight and the Window Baths go on it too. No other possessions are searched. An active hour is an hour spent with the roll open.',
    old.length?'Earlier business · '+old.map(r=>r[2]).join(', ')+'.':'No fresh complaints from the other courts.',
    f.started?'Paused. Cases and freight preserved. Resume here or at any public station. If you moved, the next inspection takes place on resuming.':''].filter(Boolean).join('\n\n')
}
const start=(c,add)=>{
  const f=c.f
  const hint=f.started?explain(forecast(c,hub(c)))||'Resume the clock and the watch.':danger
  add('sign',f.started?'Reopen the common roll':'Sign the common roll',{hours:0,hint},()=>{
    const returning=f.started
    f.active=true;f.started=true;open(f)
    c.log(returning?'The clerk finds the piece of string in the book and opens it to your name.':'The women at the door are passing a hat. They are buying up one warrant on a son of the street. “About fourpence a day,” says the eldest, “unless he’s been very busy.”')
    ingest(c)
    freed(c)
    if(returning)cross(c,hub(c))
  })
}
function pause(c,add){
  add('pause','Suspend the common roll',{hours:0,group:title,hint:'Pause checks and the clock. Freight and open cases stay. Moving will prompt a check when you return.'},()=>{
    const f=c.f
    if(f.chase)lose(c)
    f.page='';f.active=false
    c.log('The post rider wraps your file in a cloth. The courts stop exchanging papers about you. Resume at any public station.')
  })
}
function status(c){
  const f=c.f,i=here(c)
  return [wards[i].name+' · heat '+f.heat[i]+'/9 · trust '+f.trust[i],
    f.cases.length?f.cases.length+' open · posted here '+reward(f,i)+' coin':'No writs',f.pursuit?'pursuit '+f.pursuit:'',
    f.cover?f.cover+' passes':'',f.shade>f.now?'disguise '+(f.shade-f.now)+'h':'',f.loads.length?'freight '+weight(f)+'/'+cargo(c):''].filter(Boolean).join(' · ')
}
function scene(c){
  const f=c.f
  if(!f.active){if(c.at===home)return intro(c);return}
  if(here(c)<0)return
  if(!f.page){
    const watch=lead(c)
    if(f.hunt>=0&&watch.includes(' is here'))return watch
    if(f.job&&payroll(f)===hub(c))return 'The pay coach is here. Check the Tallow House under street work.'
    if(f.cases.length||f.loads.length||f.escort)return status(c)
    return
  }
  const more=redirectScene(c)||caseScene(c)||freightScene(c)||ringScene(c)||huntScene(c)||patrolScene(c)||
    (f.page==='cover'?checkScene(c):f.page==='map'?wards.map((w,i)=>{
      const posts=beat(i,f.now)
      return w.name+' · seat '+place(c,w.seat)+' · heat '+f.heat[i]+' · trust '+f.trust[i]+' · posted '+reward(f,i)+' coin. '+w.posts.map(k=>place(c,k)+(posts.includes(k)?' *':'')).join(', ')+'.'
    }).join('\n\n')+'\n\n* Watch posts. Next change in '+(4-f.now%4)+'h.':
    f.page==='home'?'Roll day '+(Math.floor(f.now/24)+1)+', '+f.now%24+'h · watch at '+beat(here(c),f.now).map(k=>place(c,k)).join(' and ')+'. '+lead(c):'')
  return [status(c),leadDouble(c),more].filter(Boolean).join('\n\n')
}
function actions(c,add){
  const f=c.f
  if(!f.active){
    if(c.at===home||f.started&&here(c)>=0)start(c,add)
    return
  }
  if(here(c)<0){petitions(c,add);pause(c,add);return}
  if(!f.page){
    tab(c,add,'home','Open the local roll','Writs, cover, smuggling, crime and bounties')
    return
  }
  if(f.page==='home'){
    tab(c,add,'cases','Writs and witnesses','Answer an allegation, find its witness or choose a writ to serve.')
    tab(c,add,'cover','Arrange cover','Bribes, disguises, passes and pursuit')
    tab(c,add,'trade','Freight and seizures','Pledge goods for sale across a border. A search can seize the top parcel.')
    tab(c,add,'houses','Open a refuge or dispatch riders','One safe house in each district')
    tab(c,add,'hunt','Bounty notices and passengers','Track a fugitive, take a witness to court or offer shelter.')
    tab(c,add,'street','Street work and the Tallow House','Theft, protection, tools of the trade and the payroll coach')
    tab(c,add,'map','Check all six districts','Watch posts, heat and published bounties')
    if(c.done('wanted:deputy'))tab(c,add,'badge','Take a shift as deputy')
    if(f.job||f.ends.box)tab(c,add,'crew','Return to the payroll','Advance the Tallow House contract','Contracts')
    pause(c,add)
  }else{
    if(f.page==='cases'||f.page==='writ')writs(c,add)
    if(f.page==='cover')cover(c,add)
    if(f.page==='hunt')hunt(c,add)
    if(f.page==='badge')police(c,add)
    redirect(c,add);freight(c,add);ring(c,add)
    tab(c,add,'home','Back to the roll','','Close')
  }
  add('close','Close the book',{group:'Close',hours:0},()=>{
    if(f.chase)lose(c)
    f.page='';c.log('The keeper licks a thumb and shuts the book.')
  })
}
function journal(c){
  const f=c.f
  if(!f.active)return
  const x=selected(c)
  const line=[x?'Selected · '+x.title+' · '+wards[x.ward].name+' · '+times(f,x)+'. Witness at '+place(c,x.site)+'. Hearings at '+place(c,wards[x.ward].seat)+(x.ward===2?'':' or the Last Court')+'.':'',
    lead(c),leadDouble(c),badWord(c),f.job?'Payroll coach at '+place(c,payroll(f))+'.':'',f.ends.box&&!f.ends.fate?'Divide the payroll in the Tallow House.':'',
    f.patrol?'Report at '+place(c,f.patrol.site)+'.':'',f.loads.length?'Deliver to '+[...new Set(f.loads.map(x=>wards[x.dest].name))].join(', ')+'.':'']
  return line.filter(Boolean).join(' ')||'Common roll active. Open the local roll at public stations to work or suspend it.'
}
function tick(c,from,to){
  const f=c.f
  if(!f.active)return
  const prev=f.now
  f.now+=to-from
  const decay=Math.floor(f.now/8)-Math.floor(prev/8)
  if(decay)for(const [i] of wards.entries())risk(f,i,-decay)
  const posted=[],held=[]
  for(const x of f.cases){
    const until=stayedUntil(f,x)
    if(x.due>prev&&x.due<=f.now&&until>f.now)held.push(x.title)
    const live=Math.max(until,x.due)
    if(live>prev&&live<=f.now)posted.push(x.title)
  }
  if(held.length)c.log('Filed under a stay · '+held.join(', ')+'. The watch cannot collect yet.')
  if(posted.length)c.log('Active on the common roll · '+posted.join(', ')+'.')
  timeDouble(c,prev);arrive(c);signal(c,prev)
}
function after(c,a,before){
  const f=c.f
  // A sentence already being served still earns its receipt during suspension.
  if(a.id==='gaol:release'&&before.flags.gaol?.writ){receipt(c,before);freed(c)}
  if(!f.active||!before.flags.wanted.active)return
  if(f.chase&&(before.at!==c.at||a.hours||f.page!=='hunt'))lose(c)
  external(c,a,before);doubleAfter(c,a,before)
  if(c.at===before.at)return
  f.page=''
  if(here(c)>=0)cross(c,hub(c))
}
export default {
  id:'wanted',title,needs:['gaol','heist','spy','disgrace'],
  guide:{at:'market',text:'At the Six Courts Office, opt into a shared warrant roll. Pursue fugitives, carry contraband and buy your way into the fire clubs.'},
  places:{wantedRoom:{name:'Six Courts Office',links:['market'],desc:'An old curtain warehouse three steps down from the cloth stalls. Six small windows in a row and behind each a man on horseback, seen from the waist up. Anyone can come in to see what the neighbours have been doing.'}},
  items,init:initial,actions,scene,journal,tick,after,modify,
  defeat(c){if(c.f.active){c.f.page='';if(c.f.chase)lose(c)}},
  tests
}
