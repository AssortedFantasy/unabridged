// A circuit earns a route for the carrier. It is a manually dispatched
// harvest from real plots. No work is done unless the manifest is accepted.
import {land,records,turn} from './book.mjs'
import {read,niche,rooted,note,standYield} from './land.mjs'
import {weather} from '../weather/climate.mjs'
import {exists,name} from './keel.mjs'
const lineName=(c,line)=>line.filter(k=>exists(c,k)).map(k=>name(c,k)).join(' → ')
const max=8
function error(c,l,k,id,from=c.at){
  if(from!==l.route.at(-1))return 'Resume from '+name(c,l.route.at(-1))+'.'
  if(l.roots.includes(id))return records[id].name+' already used.'
  if(l.route[0]===k)return l.route.length<3?'Need at least three banks.':''
  if(l.route.includes(k))return 'Bank already visited.'
  if(l.route.length===max)return 'Must go back to the start.'
  return ''
}
export function logbook(c,k,id){
  const b=c.f.barge,l=b.lap
  if(!l)return ''
  if(k){
    const why=error(c,l,k,id)
    if(why)return 'Ends trial! '+why
    return k===l.route[0]?'Closes the circuit.':'Trial safe.'
  }
  return 'Trial from '+name(c,l.route[0])+' · '+l.route.length+'/'+max+' banks · '+(l.roots.map(r=>records[r].name).join(', ')||'no roots yet')
}
export function record(c,from,k,id){
  const b=c.f.barge,l=b.lap
  if(!l)return
  const why=error(c,l,k,id,from)
  if(why){
    c.log('Doll rules a line through the trial. '+why+' You can begin again here.')
    b.lap=null
    return
  }
  l.roots.push(id)
  if(k!==l.route[0]){
    l.route.push(k)
    return
  }
  b.lap=null
  const length=l.route.length
  if(length>(b.best||0)){
    const pay=length*2
    c.give('coin',pay)
    b.best=length
    c.log('A new record for the little barge. The boatmen pass round a cap. '+pay+' coin.')
    if(length>=6&&!b.long){
      b.long=true
      c.give('floraWhistle')
      c.mark('six','Took the root ferry on a six-bank circuit')
      c.log('Doll gives you the old school whistle. Her name is still on the side in ink.')
    }
  }
  c.mark('circuit','Chartered a new route by living roots')
  c.xp('lore',2)
  if(b.line.length)b.offer=l.route
  else b.line=l.route
  c.log('“'+length+' banks, '+length+' plants,” says the school inspector. “All the children can get home.” '+(b.offer?'Keep your old route or exchange it under Run a circuit.':'Now you can send a carrier round the line from any stop.'))
}
function manifest(c){
  const b=c.f.barge,rows=[]
  for(const k of b.line){
    if(!exists(c,k))continue
    const s=read(c,k),order=b.orders?.[k]
    const ready=p=>niche(records[p.id],s).good&&rooted(s,p)
    const p=order?s.plots.find(q=>q.id===order):s.plots.find(ready)
    const label=name(c,k)
    const why=order==='skip'?'skip':!p?order?'stand missing':'nothing ready':!ready(p)?'waiting':s.soil<2?'thin soil':''
    const n=why?0:standYield(s,k,p,weather(c,k))
    rows.push({k,s,p,n,text:label+' · '+(why||records[p.id].name+' ×'+n+(s.work.oven?' + bread':''))})
  }
  return rows
}
export function trialScene(c){
  const b=c.f.barge,l=b.lap
  const trial=l?lineName(c,l.route)+'\n'+logbook(c):'Best · '+(b.best||0)+' banks. Return to the start in three to eight passages. Use different banks and a different guiding plant on every leg. Pin a plant if several point the same way.'
  const line=b.line.length?'School line · '+lineName(c,b.line)+'.\n'+(b.line.includes(c.at)?manifest(c).map(r=>r.text).join('\n'):'Go to a stop to send the carrier.'):'The first circuit opens a school line. Send a carrier from any stop for a harvest from each bank.'
  return trial+'\n\n'+line+(b.offer?'\n\nProposed line · '+lineName(c,b.offer):'')
}
export function trialActions(c,add){
  const b=c.f.barge,group='The ferry register'
  if(b.lap)add('stopTrial','Abandon this circuit',{group,hours:0},()=>{
    b.lap=null
    c.log('The inspector closes the register on your trial. Your existing line is safe.')
  })
  else add('sign','Start a circuit here',{group,hours:0,hint:'Come back by a new plant. The crossing previews warn of a repeated plant or bank.'},()=>{
    c.f.panel='barge';c.f.offset=0
    b.lap={route:[c.at],roots:[]}
    c.log('The inspector puts his bag of sweets under the seat and takes out a large notebook. “Mind if I stand?”')
  })
  if(b.offer)add('adopt','Replace the school line',{group,hint:'Use the latest circuit. Clears previous collection instructions.'},()=>{
    b.line=b.offer;b.offer=null;b.orders={}
    c.log('Doll sets off with a box of timetables under her arm.')
  })
  if(!b.line.includes(c.at))return
  const rows=manifest(c).filter(r=>r.n)
  add('carrier','Send the carrier round the line',{group:'School line',hours:b.line.length,
    disabled:rows.length?'':'Need at least one ready stand on the line.',
    hint:'Harvest the listed stands now. Spend one soil per stop. Plants regrow normally. Empty banks are skipped.'},()=>{
    for(const {k,s,p,n} of rows){
      p.grown=0
      s.soil--
      c.f.sites[k]=s
      note(c,p.id,false,n,k)
      c.give(records[p.id].item,n)
      if(s.work.oven)c.give('bread')
      if(s.plots.length>=3)c.mark('strip','Brought in a crop from a mixed margin')
    }
    c.log('The children on the last boat help unload. '+rows.map(r=>r.text).join('. ')+'.')
    if(rows.length>=3)c.mark('cartage','Gathered from three holdings on one boat')
  })
  for(const k of b.line)if(exists(c,k)){
    const plots=read(c,k).plots
    const options=['','skip',...plots.map(p=>p.id)],id=b.orders?.[k]||''
    const next=options[(options.indexOf(id)+1)%options.length]
    const desc=id=>!id?'first ready':id==='skip'?'skip':records[id].name
    add('order'+k,name(c,k)+' · '+desc(id),{group:'Collection orders',hours:0,hint:'Change to '+desc(next)+'. Cycle through planted stands, first ready or skip.'},()=>{
      b.orders??={}
      b.orders[k]=next
      c.log('At '+name(c,k)+' the order is now '+desc(next)+'.')
    })
  }
}
