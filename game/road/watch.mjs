import {home,lead,post,compose,travelPlan,notation,edgeName,cap,reset,tab} from './signals.mjs'
import {watches} from './watches.mjs'

export function available(c){
  const f=c.f
  if(!f.belfry.includes('lesson'))return ['lesson']
  return ['lamps',...(f.belfry.includes('lamps')?['census']:[]),...(f.rule?[f.rule]:[]),
    ...(f.bit||f.lover||f.ring?['lake']:[]),
    ...(f.belfry.includes('census')||c.state.bag.caravanseraiRing?['moulting']:[]),
    ...(f.belfry.includes('moulting')&&c.state.bag.caravanseraiBell?['islands']:[])]
}
function bonus(c,id){
  const f=c.f
  if(id==='lake'&&f.lover||id==='wild'&&f.bride||id==='lamps'&&c.done('caravanserai:school')||
    id==='moulting'&&c.state.bag.caravanseraiRing||id==='census'&&f.court==='drivers')return 2
  return 0
}
function start(c,id){
  const f=c.f,w=watches[id]
  reset(c)
  f.loft='watch'
  f.patrol={id,beat:0,pos:home.slice(),pace:home.map(k=>cap(c,k)),paths:w.paths.slice(),limit:w.limit+bonus(c,id),trace:[],failed:''}
  c.log(w.intro)
}
export function desk(c,add){
  const f=c.f
  for(const id of available(c)){
    const w=watches[id],best=f.bellBest[id]
    add('watch'+id,w.name+' · '+(w.limit+bonus(c,id))+' beats',{group:best?'Replay a watch':'New watches',hours:0,
      hint:best?'Best '+best+'. Replay for practice. No second prize.':w.prize},()=>start(c,id))
  }
  tab(c,add,'loftHome','Return to the belfry','home','Put the duty book back on its stand.')
}
function forecast(c,calls){
  const p=c.f.patrol,w=watches[p.id],beat=p.beat+1
  const next=travelPlan(c,p.pos,p.pace,calls,w.shut?.[p.beat])
  if(next.error)return next
  const late=w.hold?.find(([t,h,a])=>t===beat&&next.pos[h]!==a)
  const ban=w.forbidden
  next.fail=late?lead[late[1]]+' missed '+post[late[2]]+' on beat '+beat:
    ban&&beat<ban[2]&&next.pos[ban[0]]===ban[1]?lead[ban[0]]+' reached '+post[ban[1]]+' too soon':''
  next.paths=p.paths.map((v,k)=>v&&String(next.pos[k])===v[0]?v.slice(1):v)
  next.win=next.paths.every(v=>!v)&&(!w.hold||w.hold.every(([t])=>t<=beat))
  if(!next.win&&beat===p.limit&&!next.fail)next.fail='End of watch'
  const changes=next.moved.map(k=>lead[k]+' → '+post[next.pos[k]]+(p.paths[k]!==next.paths[k]?' ✓':''))
  next.hint=[...changes,...(!calls.length?['All rest +1']:[]),next.fail?'Fails · '+next.fail:next.win?'Completes the watch':''].filter(Boolean).join('. ')
  return next
}
const deeds={
  lesson:'Called the backward patrol by mane',lamps:'Lit the yellow ward',census:'Counted the mares in the margins',
  queen:'Won an exemption for veterans’ foals',canal:'Taught a river to count backwards',wild:'Carried a letter without a crown',
  lake:'Finished the drowned race in last place',moulting:'Ran a winter mane to the edge of the desert',islands:'Put old horses on a walking island'
}
function finish(c){
  const f=c.f,p=f.patrol,id=p.id,w=watches[id]
  f.loft='home';f.patrol=null
  f.bellBest[id]=Math.min(f.bellBest[id]||100,p.beat)
  if(f.belfry.includes(id))return c.log('The corporal checks the slate. '+p.beat+' beats. Your best is '+f.bellBest[id]+'.')
  f.belfry.push(id);c.mark(id==='moulting'?'choir':'wire'+id,deeds[id])
  c.log(w.end+'\n\n'+w.prize+' You receive '+(4+p.limit)+' coins for the watch.')
  c.xp('heart',2);c.give('coin',4+p.limit)
  if(id==='lamps'){
    c.give('roadBlueComb')
    if(p.pos[2]!==1&&!p.trace.some(t=>t.pos[2]===1)){
      c.log('Soap comes off duty without a trace of soot on her nose. The doctor gives you an extra measure of herbs.')
      c.give('herb',3)
    }
  }
  if(id==='lake')c.give('roadSash')
  if(id==='moulting')c.give('roadComb')
  if(id==='islands')c.give('roadHalter')
}
const trace=t=>t.calls.length?t.calls.map(edgeName).join(' + '):'Rest'
export function watchText(c){
  const p=c.f.patrol,w=watches[p.id],next=p.beat+1,ban=w.forbidden
  const targets=p.paths.flatMap((v,k)=>v?[lead[k]+' → '+[...v].map(i=>post[i]).join(' → ')]:[])
  const rules=(w.hold||[]).flatMap(([t,h,a])=>t>p.beat?[lead[h]+' at '+post[a]+' after beat '+t]:[])
  if(ban&&next<ban[2])rules.push(lead[ban[0]]+' out of '+post[ban[1]]+' until beat '+ban[2])
  const closed=w.shut?.flatMap((v,i)=>v&&i>=p.beat?[i+1+' '+edgeName(v)]:[])
  return w.name+' · '+(p.failed?'Failed · '+p.failed:'next beat '+next+'/'+p.limit)+
    '\n\n'+notation(p)+'\n\n'+targets.join('\n')+(rules.length?'\n\nRoll call · '+rules.join('. ')+'.':'')+
    (closed?.length?'\nShut on beat · '+closed.join(', ')+'.':'')+
    (p.trace.length?'\nLast · '+trace(p.trace.at(-1))+'.':'')+
    '\n\n'+(c.f.first?'Holding '+edgeName(c.f.first)+'. Pick a second road or ring alone.':c.f.duet?'Choose two roads with no shared town.':'Exchange the horses at two posts. Each spends one wind. The others recover one. Visit each horse’s stops in order. Finished horses can still move.')
}
export function watch(c,add){
  const f=c.f,p=f.patrol,group='The watch'
  if(!p.failed)compose(c,add,calls=>forecast(c,calls),(calls,next)=>{
    p.trace.push({calls,pos:p.pos,pace:p.pace,paths:p.paths})
    p.pos=next.pos;p.pace=next.pace;p.paths=next.paths;p.beat++;p.failed=next.fail
    c.log(next.hint+'.')
    if(next.fail)c.log('The girl at the desk marks the place you lost them. You can go back a beat and try a different pair.')
    else if(next.win)finish(c)
  },p.id!=='lesson'||f.belfry.includes('lesson'))
  if(p.trace.length)add('undoWire','Rehearse the last beat again',{hours:0,group,hint:'Undo a move on the board. Time stays spent.'},()=>{
    reset(c)
    const {pos,pace,paths}=p.trace.pop()
    p.pos=pos;p.pace=pace;p.paths=paths;p.beat--;p.failed=''
    c.log('In the sand on the desk the corporal sets the five horse teeth back in their places. “From there.”')
  })
  add('startWire','Rehearse from the beginning',{hours:0,group},()=>start(c,p.id))
  add('endWire','Put this watch aside',{hours:0,group,hint:'Clear the board and choose a different watch.'},()=>{
    reset(c);f.patrol=null;f.loft='watches';c.log('The girls let the manes go slack.')
  })
}
