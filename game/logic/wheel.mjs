// Reed strips are ordered strings "test&!test:verb:write". First match wins.
// All domains share rule selection, memory and drum timing. Use one sense()
// call per actor BEFORE anyone acts. False omits undefined sensors.
export const groups={
  hand:['Hand and machine',{
    pick:['can collect','Empty hand over a stocked hopper.'],
    give:['can deliver','The dock here accepts this finished piece now.'],
    fit:['can fit','The tool here can do the next job on the piece.'],
    load:['carrying','Anything in the hand, finished or unfinished.'],
    red:['red parcel','Carrying a red parcel.'], white:['white parcel','Carrying a white parcel.'],
    done:['piece finished','No more tool work required.'], hot:['hot iron','The forging clock is running.']
  }],
  foot:['Rail and stops',{
    start:['at first stop','On stop 1. In a bout, your own end.'],
    end:['at last stop','On the highest numbered stop.'],
    west:['before middle','On the low-number side of centre.'],
    middle:['on middle','Exactly halfway.'],
    east:['past middle','On the high-number side.'],
    source:['at hopper','Here even when empty.'],
    dock:['at dock','Here even if closed or cargo is wrong.'],
    tool:['at tool','Any machine head, including a bell.']
  }],
  town:['Calls and hazards',{
    call:['call here','A caller is waiting for a bell or the shutter is asking for a ring.'],
    open:['shutter open','Any crew member may have opened it.'],
    stop:['stop requested','A resident raises a hand. Putting down a parcel now would be unwelcome.'],
    ink:['blue mark here','An ink mark or lit departure board, visible only on this stop.'],
    jam:['tool jammed here','Free it with a ring.'],
    badR:['unsafe toward +','A step to the next higher stop would land in steam, a barrier or off the line.'],
    badL:['unsafe toward −','Likewise toward the next lower stop.'],
    smoke:['steam due here','This stop is about to vent.']
  }],
  mind:['Memory and beat',{
    lit:['lamp on','Private memory. Off at the start, changed by rule endings.'],
    error:['last action failed','Includes a bump, wrong tool, empty dock or exhausted spring.'],
    heard:['heard a bell','Someone rang last beat, including you.'],
    ready:['spring wound','Can leap or use the spring punch. Rewinds after two other beats, or one with the short-return spring.'],
    first:['first beat','Only at the start of the run.'],
    odd:['odd beat','Beats 1, 3, 5 …'],
    third:['third beat','Beats 3, 6, 9 …'],
    two:['second body','The other member of a rail crew.']
  }],
  arena:['Rival and score',{
    ahead:['rival toward +','Your opponent is nearer the far end.'],
    near:['adjacent','Exactly one step apart.'],
    reach:['within two','One or two steps apart.'],
    guarded:['rival just braced','Read the opponent’s previous action.'],
    spent:['rival spring spent','They cannot leap or punch this beat.'],
    losing:['less grit','Your grit is below your opponent’s.'],
    edge:['rival at edge','One push can take them out, if directed off the line.'],
    hit:['hit last beat','Took at least one point of damage.']
  }],
  stop1:['Stops 1 to 5',{}],stop2:['Stops 6 to 9',{}]
}
for(let i=1;i<=9;i++) groups[i<6?'stop1':'stop2'][1]['x'+i]=['at '+i,'Exactly on stop '+i+'.']
export const tests={yes:['always','Unconditional. Useful as the last rule.'],...Object.assign({},...Object.values(groups).map(x=>x[1]))}
export const verbs={
 take:['Collect','Lift one parcel at a hopper.'],
 give:['Deliver','Offer a parcel at a dock.'],
 fit:['Fit','Perform one operation at the tool underfoot.'],
 right:['Step +','One stop higher. In a bout, advance away from home.'],
 left:['Step −','One stop lower. In a bout, step toward home.'],
 ring:['Ring','Answer a call, release a jam or signal a crewmate.'],
 wait:['Wait','Stay still. Rewind the spring by one beat.'],
 jump:['Leap +','Two stops higher. Cross one hazard. Needs spring.'],
 back:['Leap −','Two stops lower. Needs spring.'],
 jab:['Jab','Adjacent. Deal 2 and push one. A brace turns it back.'],
 brace:['Brace','Counter jabs and punches. Vulnerable to a hook.'],
 hook:['Hook','Adjacent. Swap places and deal 3 through a brace, 1 otherwise. Loses to strikes.'],
 punch:['Punch','Range two. Deal 3 and push one. A brace turns it back. Needs spring.']
}
export const ends={on:'light lamp',off:'darken lamp',flip:'toggle lamp'}
export const textTest=k=>k.startsWith('!')?'no '+tests[k.slice(1)][0]:tests[k][0]
export function describe(rule){
  const [when,op,set]=rule.split(':')
  return when.split('&').map(textTest).join(' and ')+' → '+verbs[op][0]+(set?' · '+ends[set]:'')
}
export const listing=strip=>strip.map((r,i)=>(i+1)+'. '+describe(r)).join('\n')||'No rules. The body will wait.'
export function decide(strip,bits){
  for(const [i,rule] of strip.entries()){
    const [when,op,set]=rule.split(':')
    if(when.split('&').every(k=>k.startsWith('!')?!bits[k.slice(1)]:bits[k])) return {i:i+1,op,set:set||''}
  }
  return {i:0,op:'wait',set:''}
}
export function body(x,n=0){
  return {x,n,cd:0,lit:false,error:false,last:'',cargo:null,grit:10,flags:0,hit:false}
}
export function common(b,t,len,heard){
  const x=b.x
  return {yes:true,lit:b.lit,error:b.error,heard,ready:!b.cd,first:t===1,odd:!!(t%2),third:!(t%3),two:b.n===1,
    start:x===1,end:x===len,west:x<(len+1)/2,east:x>(len+1)/2,middle:x===(len+1)/2,['x'+x]:true}
}
export function wind(b,{op,set}){
  b.error=false
  if(set) b.lit=set==='on'||(set==='flip'&&!b.lit)
  b.last=op
  if(['jump','back','punch'].includes(op)){
    if(!b.cd){b.cd=2;return true}
    b.error=true
  }
  b.cd=Math.max(0,b.cd-1)
  return !b.error
}
export const stride={left:-1,right:1,back:-2,jump:2}
export const row=(b,d)=>'AB'[b.n]+' '+b.x+' #'+(d.i||'–')+' '+verbs[d.op][0]
export function remember(s,index,bits,d){
  if(!s.school||!d.i) return
  // Only store the active senses. Keep examples from each body separately.
  const key=Object.keys(bits).filter(k=>k!=='yes'&&bits[k]).sort().join(' ')
  s.school[index][key]=[d.op,d.set].filter(Boolean).join(':')
}
export function record(s,notes){
  s.trace.push(s.t+' · '+notes.join('  /  '))
  s.t++
  if(s.t>s.limit) s.finished=true
}
// A learner that writes ordinary rules, inspectable in the strip editor.
// Solve a decision list by covering examples. Greedily prefer pure tests
// covering many unclaimed rows, then fall back to the most common action.
export function imitate(memory){
  let data=Object.entries(memory).map(([k,v])=>[new Set(k.split(' ')),v])
  const pr=[]
  const words=[...new Set(data.flatMap(([bits])=>[...bits]))].filter(Boolean)
  const options=words.flatMap(k=>[k,'!'+k])
  const holds=(s,k)=>k[0]==='!'?!s.has(k.slice(1)):s.has(k)
  while(pr.length<11 && new Set(data.map(x=>x[1])).size>1){
    let best=null
    function score(xs,id){
      if(!xs.length||xs.length===data.length)return
      const act=xs[0][1]
      if(xs.every(p=>p[1]===act)&&(!best||xs.length>best.xs.length)) best={xs,id,act}
    }
    for(const k of options) score(data.filter(([s])=>holds(s,k)),k)
    if(!best){
      for(const [i,k] of options.entries()){
        const rows=data.filter(([s])=>holds(s,k))
        for(const k2 of options.slice(i+1)) score(rows.filter(([s])=>holds(s,k2)),k+'&'+k2)
      }
    }
    if(!best) break
    pr.push(best.id+':'+best.act)
    data=data.filter(p=>!best.xs.includes(p))
  }
  if(data.length){
    const freq={}
    for(const [,act] of data) freq[act]=(freq[act]||0)+1
    pr.push('yes:'+Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0])
  }
  return pr
}
export function matchScore(memory,strip){
  return Object.entries(memory).filter(([raw,act])=>{
    const bits=Object.fromEntries(raw.split(' ').map(k=>[k,true]))
    const d=decide(strip,{...bits,yes:true})
    return [d.op,d.set].filter(Boolean).join(':')===act
  }).length
}
