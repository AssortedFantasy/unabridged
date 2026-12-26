/* Stage directions are a small public language. Each digit names a cast member
   or corresponding original prop. Positions are 0 Bed, 1 Bath, 2 Bar.
   h40 Dan has mitre; r40 Dan in Bed; m40 Dan with Peal; g43 Dan in a group
   of 3+; b1 Bear alone. Prefix + for ever, - for never, * for twice or more.
   The opening tableaux don't count. Beat numbers in the UI are one-based. */
export const cast = ['Peal','Bear','Fee','Aunt','Dan','King']
export const props = ['mitre','fish','ring','bomb','bill','cloud']
export const rooms = ['Bed','Bath','Bar']
const digits = s => s.split('').map(Number)
export function setup(a){
  const room = digits(a.start)
  const hand = a.hands ? digits(a.hands) : room.map((_,i)=>i)
  return {room,hand,beat:0,used:false,hits:a.aim.map(()=>0)}
}
export function name(code){
  const [k,i,j] = code.replace(/^[+*-]/,'')
  const t = {h:'holds '+props[j],r:'in '+rooms[j],m:'with '+cast[j],g:'in crowd of '+j+'+',b:'alone'}
  return cast[i]+' '+t[k]+({'-':' (never)','+':' (once or more)','*':' (twice)'}[code[0]] || ' at curtain')
}
function test(code,{hand,room}){
  const [k,i,j] = code.replace(/^[+*-]/,'')
  if(k==='h') return hand[i]===+j
  if(k==='r') return room[i]===+j
  if(k==='m') return room[i]===room[j]
  const size = room.filter(x=>x===room[i]).length
  return k==='b'?size===1:size>=+j
}
export function good(a,s,i){
  const code=a.aim[i]
  if(code[0]==='-') return s.hits[i]===0
  if(code[0]==='*') return s.hits[i]>=2
  if(code[0]==='+') return s.hits[i]>0
  return test(code,s)
}
export function clears(a,s){
  return a.aim.every((_,i)=>i>=a.need||good(a,s,i))
}
export function perfect(a,s){return a.aim.every((_,i)=>good(a,s,i))}
export function status(a,s,i){
  const code=a.aim[i], end=s.beat===a.len
  if(!end && code[0]==='*' && !good(a,s,i)) return s.hits[i]+'/2'
  if(!end && code[0]==='-' && good(a,s,i)) return 'safe'
  if(!end && !'+-*'.includes(code[0])) return good(a,s,i)?'now':'…'
  return good(a,s,i)?'✓':end||code[0]==='-'?'×':'…'
}
// A character's gait repeats. In the second half the prop picks the gait.
export function gait(a,s,i){
  const pattern = a.legs[a.live?s.hand[i]:i]
  return pattern[s.beat % pattern.length]==='>'?1:-1
}
export function run(a,s,cue){
  const room=s.room.map((r,i)=>{
    if(cue===i+1||cue===r+7) return r
    if(cue===11) return (r+1)%3
    return (r+3+gait(a,s,i)*(cue===12?-1:1))%3
  })
  const hand=s.hand.slice(), groups=[]
  for(let r=0;r<3;r++){
    const here=[]
    room.forEach((v,i)=>{if(v===r) here.push(i)})
    if(here.length<2||cue===10) continue
    groups.push(here)
    here.forEach((i,n)=>hand[here[(n+1)%here.length]]=s.hand[i])
  }
  const next={hand,room,beat:s.beat+1,used:s.used||cue>=7,groups}
  next.hits=a.aim.map((code,i)=>s.hits[i]+Number(test(code,next)))
  return next
}
export function play(a,order){
  return order.reduce((s,cue)=>run(a,s,cue),setup(a))
}
