// A rail plan uses S (hopper), D (either dock), R/W (coloured docks),
// G (shutter), B (bell), . (track), H/P/Q/L/C (tools). Stop numbers start at 1.
// level functions see the mutable run read-only. Queues hold 'r' or 'w'.
// Beats sample in parallel. A has first refusal on a contested hopper.
// A ring changes gates after movement, so a partner can pass NEXT beat.
import {common,body,decide,wind,stride,record,row,remember,verbs,tests} from './wheel.mjs'
export const fixtures={
 '.':'track',S:'hopper',D:'dock',R:'red dock',W:'white dock',G:'shutter',B:'bell',
 H:'heat',P:'press',Q:'quench',L:'lathe',C:'carder'
}
export const series=raw=>[...raw].map(k=>fixtures[k]).join(' → ')
export const colour={r:'red',w:'white'}
export const cell=(plan,x)=>plan.line[x-1]
const open=s=>s.until>=s.t
const vents=(s,p,x)=>p.vents?.(s.t,x)||false
const block=(s,p,x)=>x<1||x>p.line.length||(cell(p,x)==='G'&&!open(s))
const live=(s,p,b)=>p.ask?.(s,b)??(cell(p,b.x)==='B'&&!open(s))
const shy=(s,p,b)=>p.refuse?.(s,b)||false
const stamped=(s,p,b)=>p.ink?.(s,b)??(!!p.blind&&cell(p,b.x)==='S'&&!b.cargo&&p.blind[s.picks]==='r')
const pattern=(p,c)=>p.recipe?.[c.col]||''
const next=(p,c)=>pattern(p,c)[c.i]
const accepts=(s,p,b,k)=>k==='D'||(k==='R'&&b.cargo.col==='r')||(k==='W'&&b.cargo.col==='w')
export function rail(plan){
  const queue={}
  for(const [i,k] of [...plan.line].entries()) if(k==='S') queue[i+1]=plan.queues?.[i+1]??plan.queue??'r'
  return {queue,t:1,limit:plan.limit,bots:(plan.starts||[1]).map((x,i)=>body(x,i)),
    give:0,red:0,white:0,units:{},miss:0,picks:0,refused:0,notes:[],clear:0,scald:0,loss:0,jams:{},uses:{},calls:{},rings:0,
    heard:false,until:0,together:0,trace:[],school:[{},{}],finished:false}
}
export function railSense(s,p,b){
  const x=b.x,k=cell(p,x), c=b.cargo
  const dock='DRW'.includes(k)
  return {...common(b,s.t,p.line.length,s.heard),
    source:k==='S',dock,tool:'BHPQLC'.includes(k),
    pick:!c&&!!s.queue[x]?.length&&(!p.supply||p.supply(s,b)),
    give:!!c&&!next(p,c)&&accepts(s,p,b,k)&&!shy(s,p,b)&&(!p.window||p.window(s,b)),
    fit:!!c&&next(p,c)===k&&!s.jams[x],
    load:!!c,red:c?.col==='r',white:c?.col==='w',done:!!c&&!next(p,c),hot:!!c?.ttl,
    open:open(s),call:live(s,p,b),jam:!!s.jams[x],stop:shy(s,p,b),ink:stamped(s,p,b),
    badL:block(s,p,x-1)||vents(s,p,x-1),badR:block(s,p,x+1)||vents(s,p,x+1),smoke:vents(s,p,x)
  }
}
function operate(s,p,b,d,signal){
  const x=b.x,k=cell(p,x), c=b.cargo, seen=railSense(s,p,b)
  const fail=why=>{ b.error=true; s.miss++; return why }
  if(p.rig==='hand'&&b.cargo&&seen.stop){
    wind(b,{op:'wait'})
    return 'stop cord held'
  }
  if(!wind(b,d)) return fail('spring spent')
  if(p.rig==='quick'&&b.cd===2)b.cd=1
  if(d.op in stride){
    const dest=x+stride[d.op]
    if(block(s,p,dest)) return fail('blocked')
    if(cell(p,x+Math.sign(stride[d.op]))==='G'&&!open(s)) return fail('shutter')
    b.x=dest
    return '→'+b.x
  }
  switch(d.op){
    case 'take':{
      if(!seen.pick) return fail(c?'hand full':'nothing to lift')
      const stock=s.queue[x]
      b.cargo={col:stock[0],i:0,ttl:0,mark:p.blind?.[s.picks]||''}
      s.queue[x]=stock.slice(1)
      s.picks++
      return colour[b.cargo.col]
    }
    case 'give':{
      if(!seen.give){
        if(seen.stop&&c){s.refused++;return fail('refused')}
        return fail(c?next(p,c)?'needs '+fixtures[next(p,c)]:'no receiver':'empty hand')
      }
      b.cargo=null
      if(c.mark&&c.mark!==(x===1?'r':'w')){
        s.loss++; return fail('wrong address')
      }
      if(!b.lit) s.clear++
      s.give++; s[colour[c.col]]++
      s.units[x]=(s.units[x]||0)+1
      if(!s.first) s.first=s.t
      s.last=s.t
      return 'accepted #'+s.give
    }
    case 'fit':{
      if(!seen.fit) return fail(s.jams[x]?'jam':'wrong tool')
      c.i++
      if(k==='H') c.ttl=(p.hot||4)+1
      if(k==='P') c.ttl=0
      s.uses[x]=(s.uses[x]||0)+1
      const jam=p.wear&&!(s.uses[x]%p.wear)
      if(jam) s.jams[x]=true
      return fixtures[k]+(jam?' · jammed':'')
    }
    case 'ring':{
      signal.push(x)
      if(x===3) s.notes.push(s.t)
      s.rings++
      if(s.jams[x]){ s.jams[x]=false; return 'cleared jam' }
      if(seen.call){
        s.calls[x]=(s.calls[x]||0)+1
        return 'answered'
      }
      return 'rang'
    }
    case 'wait':return '·'
    default:return fail('bout only')
  }
}
export function railStep(s,p,strips){
  const signals=[]
  const orders=s.bots.map((b,i)=>{
    const bits=railSense(s,p,b)
    const d=decide(strips[i],bits)
    remember(s,i,bits,d)
    return d
  })
  const notes=s.bots.map((b,i)=>{
    const d=orders[i]
    const lead=row(b,d)
    let result=operate(s,p,b,d,signals)
    if(b.cargo?.ttl&&!--b.cargo.ttl){
      result+=' · cooled, discarded'; s.loss++; b.cargo=null; b.error=true
    }
    if(vents(s,p,b.x)&&p.rig==='shield'&&!b.wet){
      b.wet=true;result+=' · casing spent'
    }else if(vents(s,p,b.x)){
      result+=' · steam burn'; s.scald++; b.error=true
      if(b.cargo){s.loss++;b.cargo=null}
    }
    return lead+' '+result
  })
  const answered=signals.filter(x=>cell(p,x)==='B')
  const both=new Set(answered).size>=2
  if(both) s.together++
  if(p.twin?both:answered.length) s.until=s.t+(p.duration||3)
  s.heard=!!signals.length
  if(!s.give&&s.picks&&!s.bots.some(b=>b.cargo)&&Object.values(s.queue).every(a=>!a)) s.finished=true
  if(p.goal&&s.give>=p.goal&&!p.linger) s.finished=true
  record(s,notes)
}
export const peek=(s,p,idx,strip,arenaSense)=>{
  const b=s.bots[idx],bits=arenaSense?arenaSense(s,p,b):railSense(s,p,b)
  const active=Object.keys(bits).filter(k=>k!=='yes'&&bits[k]).map(k=>tests[k][0]).join(', ')
  const d=decide(strip,bits)
  return (idx?'B':'A')+' · '+active+'\nNext · '+(d.i?'rule '+d.i:'no match')+' → '+verbs[d.op][0]
}
export function railView(s,p){
  const stops=[...p.line].map((k,i)=>{
    const x=i+1
    return x+' '+fixtures[k]+(s.queue[x]!=null?' ('+s.queue[x].length+')':'')+(s.jams[x]?' jam':'')+(!s.finished&&vents(s,p,x)?' steam':'')
  }).join(' · ')
  const bodies=s.bots.map((b,i)=>{
    const c=b.cargo
    const part=c?colour[c.col]+(next(p,c)?' needs '+fixtures[next(p,c)]:' ready')+(c.ttl?' · hot '+c.ttl:''):'empty'
    return 'AB'[i]+' on '+b.x+' · '+part+' · lamp '+(b.lit?'on':'off')+' · spring '+(b.cd||'ready')
  }).join('\n')
  return [
    stops,bodies,
    [s.give+' delivered',s.miss&&s.miss+' misses',s.loss&&s.loss+' lost',s.rings&&s.rings+' rings',s.refused&&s.refused+' protests',s.scald&&s.scald+' burns',p.line.includes('G')&&(open(s)?'shutter open through '+s.until:'shutter closed')].filter(Boolean).join(' · ')
  ].join('\n')
}
