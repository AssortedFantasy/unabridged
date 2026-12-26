// Tay's diving gallery. One flag reaches the whole crew. Each old hand
// translates it first. Movement, then hooks, bells, currents and hazards.
// State is derived from the short flag line, never from a cached forecast.
import {decide} from './wheel.mjs'
export const flags='RBYPGO'
export const verbs={R:'Right',B:'Left',Y:'Up',P:'Down',G:'Hook',O:'Bell',W:'Hold'}
export const label={R:'→',B:'←',Y:'↑',P:'↓',G:'hook',O:'bell',W:'stay'}
const shift={R:1,B:-1,Y:-7,P:7}
const move=k=>k in shift
const mirror=k=>k==='R'?'B':k==='B'?'R':k
const invert=k=>k==='P'?'Y':k==='Y'?'P':k
// The four initial dry-land observations compare freely chosen gestures.
// Later volunteers bring their actual work habits into the water.
export const hands=[
  ['Dot','Does exactly as asked.',k=>k,
    'Bread carter. The first thing Dot asks for is an apron. He wants somewhere to put his hands when they aren’t doing anything.'],
  ['Dandy','Reverses left and right.',mirror,
    'Dandy used to take dictation through the glass of a booth. A thousand signatures written back to front. His first letter home goes to an address on the wrong side of the river.'],
  ['Crook','Swaps hook and bell.',k=>k==='G'?'O':k==='O'?'G':k,
    'At the bank Crook rang to call the teller, then reached through the bars for his wages. They took the wages away and kept the two movements.'],
  ['Fern','Exchanges up and down.',invert,
    'The little green print of a leaf on Fern’s shoulder is the only copy left of a fern which used to grow all over the Ninth Borough.'],
  ['Barge','Turns every direction a quarter turn right.',k=>({R:'P',P:'B',B:'Y',Y:'R'}[k]||k),
    '“On the turntable,” says Tay. “There was room for a whole house on it.” Barge takes a turn in the room, examining the walls. It would take a house of its own if one were going.'],
  ['Vellum','Ignores horizontal flags on even beats.',(k,b,n)=>!(n%2)&&'RB'.includes(k)?'W':k,
    'Vellum used to turn pages for a public reader. She can tell which chapter you are on from the weight of paper against your thumb.'],
  ['Haft','Reverses left and right only when carrying.',(k,b)=>b.load?mirror(k):k,
    'A hammer hand comes down with the force to split a railway sleeper and touches the back of your wrist. A pulse. “That’s where they used to put it,” says Haft.'],
  ['Goose','Holds still on a bell. Hooks normally.',k=>k==='O'?'W':k,
    'Goose’s work contract has a picture of a big white bird on it. When he signed it he thought he was getting a goose. He has been collecting on the promise for forty years.'],
  ['Moth','Climbs on a bell, never rings.',k=>k==='O'?'Y':k,
    'When Moth woke up in the lamp shop and looked at the other lamps he wondered how they slept through all that light.'],
  ['Cop','Reverses left and right while the gate is open.',(k,b,n,s)=>s.open?mirror(k):k,
    'A stick of white chalk moves by a half-inch all the way round the rim of Cop’s hat. He used to write down the names of men trying to get out before the bell. He still has the chalk.'],
  ['Cricket','Hooks on up while empty, climbs normally with cargo.',(k,b)=>!b.load&&k==='Y'?'G':k,
    'Before the injury Cricket was a bowler. He makes the same great windmill motion with his good arm before he lifts a teacup.'],
  ['Mother Thorn','Holds still on a hook and hooks on a bell.',k=>k==='G'?'W':k==='O'?'G':k,
    'Thorn holds a thumb to Tay’s chin to test for fever. Nobody remembers who taught her. There is a row of half-size boot prints on the underside of her hand.'],
  ['Lime','Swaps up and right while carrying.',(k,b)=>b.load?k==='Y'?'R':k==='R'?'Y':k:k,
    'The lime pit was shut in a hurry. Lime shall never be able to tell you more. He can tell you the dimensions of all thirty-two ladders they left in there.'],
  ['Little General','Answers bells by repeating the previous movement.',(k,b)=>k==='O'?b.last:k,
    'The General likes a joke if it is repeated immediately afterwards. New material leaves him quite cold.'],
  ['Song','Every third beat rings instead of moving.',(k,b,n)=>n%3===0&&move(k)?'O':k,
    'Three in a bar all day. Song tells you she used to know how to do four. She has every intention of learning again.'],
  ['Dinner','Moves up whenever asked to go down with a passenger.',(k,b)=>b.load&&k==='P'?'Y':k,
    'Dinner was built to carry a tureen of soup through a steep and narrow house. Halfway down he always turned back for the salt. It took the household years to tell him why.'],
  ['Extra','Reverses all directions on even beats.',(k,b,n)=>n%2?k:invert(mirror(k)),
    'The seventeenth copy of Dorr points at the photograph of the family above the mantelpiece. “Where am I in that?” Tay makes room for a little square of mirror at one end of the frame.']
]
export const response=(id,k,b,n,s)=>hands[id][2](k,b,n,s)
export const spot=p=>'ABCDEFG'[p%7]+(1+Math.floor(p/7))
const index=p=>p.charCodeAt(0)-65+7*(Number(p[1])-1)
const clear=(s,g,p)=>p>=0&&p<35&&g.map[p]!=='#'&&(g.map[p]!=='|'||s.open)
function next(s,g,p,k){
  if(!move(k)||k==='B'&&p%7===0||k==='R'&&p%7===6)return p
  const t=p+shift[k]
  return clear(s,g,t)?t:p
}
export function wake(g,ids){
  return {boats:ids.map((id,i)=>({id,p:index(g.start[i]),load:false,last:'W',lit:false,error:false})),
    left:g.bells.map(index),open:!!g.open,heard:false,saved:0,lost:false,bells:0,arrived:[],trace:[],tape:'',echo:'',orders:'',pass:false}
}
const now=(s,g,b)=>s.left.includes(b.p)&&!b.load||b.load&&b.p<7
const raw={left:'B',right:'R',take:'G',give:'G',fit:'G',ring:'O',jump:'Y',back:'P',wait:'W'}
export function watch(s,g,strip){
  const b=s.boats[0],n=s.tape.length+1,x=b.p%7
  const bad=k=>next(s,g,b.p,k)===b.p||g.map[next(s,g,b.p,k)]==='!'
  const tests={yes:true,first:n===1,odd:n%2===1,third:n%3===0,heard:s.heard,lit:b.lit,error:b.error,open:s.open,
    load:b.load,give:b.load&&b.p<7,pick:!b.load&&s.left.includes(b.p),fit:now(s,g,b),tool:now(s,g,b),dock:b.p<7,
    source:s.left.includes(b.p),badL:bad('B'),badR:bad('R'),stop:bad('P'),call:bad('Y'),
    west:x<3,middle:x===3,east:x>3,start:!x,end:x===6,smoke:g.map[b.p]==='!',ink:g.map[b.p]==='|',
    ['x'+(x+1)]:true}
  const choice=decide(strip,tests)
  return {...choice,k:raw[choice.op]||'W',tests}
}
const drift={'<':'B','>':'R','^':'Y','v':'P'}
export function beat(s,g,k){
  if(s.pass||s.lost||s.tape.length>=g.n)return
  const n=s.tape.length+1,events=[]
  const helper=g.aid?.[(n-1)%g.aid.length]
  const signals=s.boats.map((b,i)=>response(b.id,i===1&&helper?helper:k,b,n,s))
  s.tape+=k;s.echo+=signals[0]
  s.heard=false
  for(const [i,b] of s.boats.entries()){
    const act=signals[i],p=b.p
    b.error=false
    b.p=next(s,g,p,act)
    if(move(act)){b.last=act;b.error=p===b.p}
  }
  for(const [i,b] of s.boats.entries()){
    const act=signals[i]
    if(act==='G'){
      if(b.load&&b.p<7){
        s.saved++;b.load=false;s.arrived.push(spot(b.p));events.push('ashore '+spot(b.p))
      }else if(!b.load&&s.left.includes(b.p)){
        b.load=true;s.left.splice(s.left.indexOf(b.p),1);events.push('lift '+spot(b.p))
      }else b.error=true
    }
    if(act==='O'){s.heard=true;s.bells++}
  }
  if(s.heard){s.open=!s.open;events.push(s.open?'gate open':'gate shut')}
  for(const b of s.boats){
    const current=drift[g.map[b.p]]
    if(current)b.p=next(s,g,b.p,current)
    if(g.map[b.p]==='!'||g.map[b.p]==='|'&&!s.open||g.tide?.[n-1]===Math.floor(b.p/7)+1){
      s.lost=true;events.push('line snapped '+spot(b.p))
    }
  }
  s.trace.push(n+' '+k+(helper?'/'+helper:'')+' · '+s.boats.map((b,i)=>hands[b.id][0]+' '+label[signals[i]]+' '+spot(b.p)+(b.load?'*':'')+(b.error?' ×':'')).concat(events).join(' · '))
  s.pass=!s.lost&&s.saved===g.bells.length&&(!g.harbour||g.harbour.every(h=>s.arrived.includes(h)))
}
export function run(g,ids,tape,strip=null){
  const s=wake(g,ids)
  if(strip){
    for(let i=0;i<g.n&&!s.pass&&!s.lost;i++){
      const d=watch(s,g,strip),b=s.boats[0]
      beat(s,g,d.k)
      s.trace[i]+=' #'+(d.i||'–')
      if(d.set)b.lit=d.set==='flip'?!b.lit:d.set==='on'
    }
  }else for(const k of tape)beat(s,g,k)
  return s
}

