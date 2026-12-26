import {names,forms,begin,shots} from './hand.mjs'
import {board,rules} from './match.mjs'
import {people} from './people.mjs'

// Gate constraints are on the actual rally, including rebounds. The lift
// numbers and their names also appear on tickets in line.mjs.
export const stops=['','Mud','Press','Stalls','Kitchens','Wash','Print','Ward','Stage','Kites']
const gates={
  4:[0,2,'3','','',
    'A hot pie comes up on a string. The first note under it says “For Lolo”. The second says “That one was for the counterweight”. The third asks you to trip the catch at 3 on your way to 4.',
    'A cook with a white moustache made of steam brings the empty pie dish to your eye level. He gives you the dish to keep. You have been eating here on credit for nearly an hour.'],
  6:[0,3,'7','8','',
    'A strip of newsprint flutters out of the sixth shutter, freshly inked. HELP WANTED. Operator must reach 7 without touching the wet proofs at 8.',
    'Bundles of the Tower Bee in great bloody stacks. “We lost the word ‘late’ in the last edition,” the printer says. “Now it’ll be true.”'],
  2:[4,4,'16','','6<1',
    'The screw of a wine press is stuck fast in the latch. Knock it loose at 6 before you open the drain at 1. The floor gives on the first step. Jump wide if you must move at all.',
    'A small purple tide carries you and the pressman the length of the room. He fishes out two chairs and invites you to a tasting.'],
  8:[1,4,'9','3','',
    'The opera company have built an enormous paper Kestrel with room inside for nine men. To clear the way for its debut fold the tail at 9. Miss the nest at 3.',
    'A great yellow foot comes down on the gallery. Eight men and a woman pile out of it. There’s a great deal more room in a Kestrel once the orchestra gets down.'],
  1:[3,5,'37','2','',
    'Two anchor chains drop into the canal at 3 and 7. Lift both. At 2 a man has put his arm in the works to retrieve a very ordinary hat. You would prefer to leave it attached.',
    'Flakes of brick come down like snow. Under the mud a little wooden landing stage comes up, and on it a neat line of morning passengers, each with a penny in hand.'],
  9:[5,6,'248','3','',
    'A boy up on the roof is trying to line up three kites for you. Hit all three tails, 2, 4 and 8, leaving 3 alone. Remember the extra shutter a tap brings down. That won’t count as a hit.',
    'The wind takes the weight and all at once every one of the bedsheets hanging across the court draws taut. For one remarkable minute you can walk the laundry like a floor.'],
  3:[2,6,'178','','8<1',
    'The stalls are stacked to the ceiling with oranges. Start them rolling at 8 before you tip the cart at 1. Knock the awning at 7 too. An old woman whistles whenever you hit 4.',
    'The missing oranges turn up inside the false bottom. Then the rest of the false bottom comes off. There must be a thousand more in the shaft.'],
  7:[6,7,'158','', '1<5<8',
    'The ward wants the two cars moving together. Strike 1, come back through 5 and strike 8, in that order. Finish on the seventh blow. From the other side of the wall comes a long imitation of the lift coming up.',
    'A queue of invalids pour out in borrowed chairs. You were expecting cheers. There’s just a quiet, concerted rush, wheels whirring, down the little ramp into the sun.']
}
const digits=x=>x.split('').join(', ')
const jobs=[4,6,2,8,1,9,3,7]
const spec=n=>{
  const [form,k,on,off,order]=gates[n]
  return forms[form][0]+' · End on '+n+' in exactly '+k+' shots. Hit '+digits(on)+'.'+(off?' Avoid '+digits(off)+'.':'')+(order?' Order '+order.replaceAll('<',' → ')+'.':'')
}
function legal(s,n){
  const [,k,on,off,order]=gates[n],path=s.seq.slice(1)
  if([...off].some(x=>path.includes(x)))return false
  if(order){
    const targets=order.split('<')
    const done=[...path].filter(x=>targets.includes(x)).join('')
    if(!targets.join('').startsWith(done))return false
  }
  if(path.length<k)return true
  return s.x===n&&[...on].every(x=>path.includes(x))
}
function options(s,n){
  return shots(s).filter(m=>m.win!=='out of reach'&&legal(m.next,n))
}
function reset(f,n){
  f.puzzle={n,s:begin(gates[n][0],'',f.skill,f.mate,4),past:[],hint:''}
}
function advice(s,n){
  if(s.seq.length>gates[n][1])return true
  for(const m of options(s,n))if(advice(m.next,n))return m.label
  return ''
}
export function gateScene(f){
  const p=f.puzzle
  if(!p)return 'The lock of each landing is a little model of a handball court. Two players have to keep the ball in play until the gate bell rings. You call both hands. Choose a partner or borrow Lolo’s spare glove.\n\nYour glove · '+names[f.skill]+'   |   Partner · '+people[f.mate].name+' ('+names[f.mate]+')\n\nOpen · '+f.stops.map(n=>stops[n]).join(', ')+'.'
  const {s,n}=p
  return [stops[n]+' · '+spec(n),board(s)+' · '+(s.seq.length-1)+' shots',
    (s.seq.length%2?'You':people[f.mate].name)+' strike at '+s.x+' with '+s.a+' breath'+(s.f>=0?' and '+names[s.f]:'')+'. Catcher at '+s.y+' with '+s.b+' breath. '+forms[s.form][1]+(s.form===2?' Hit 4 to refill.':''),
    !options(s,n).length?'The ball sticks. Undo or reset the lock.':p.hint].filter(Boolean).join('\n\n')
}
export function gateActions(c,add){
  const f=c.f,p=f.puzzle
  if(!p){
    for(const n of jobs)if(!f.stops.includes(n))add('gate'+n,n+' · '+stops[n],{hours:0,hint:spec(n),group:'Release a landing'},()=>{reset(f,n);c.log(gates[n][5])})
    for(const i of [0,...f.friends.filter(i=>i)])if(i!==f.mate)add('mate'+i,'Call '+people[i].name,{hours:0,hint:names[i],group:'Partner'},()=>{f.mate=i;c.log(people[i].intro)})
    return
  }
  const {s,n}=p
  for(const m of options(s,n))add('pass'+m.z+(m.t>=0?'t':''),m.label,{hours:0,group:m.t<0?'Stroke':names[m.t],hint:'After catch · '+m.next.a+' breath to hit, '+m.next.b+' to receive.'},()=>{
    if(m.next.seq.length>gates[n][1]){
      f.stops.push(n);f.stops.sort((a,b)=>a-b);f.puzzle=null;c.xp('craft',1)
      c.log(gates[n][6]+' '+n+' · '+stops[n]+' is open.')
      if(f.stops.length===3)c.log('Three landings. The licence lets you take paying passengers. Return to the lift controls to start your first shift.')
      if(f.stops.length===9){
        c.mark('open','All nine landings')
        c.give('ballKey')
        c.log('The boy on the roof drops a square key into your car. It comes all the way down, catching every other rung like a mechanical woodpecker. Behind it comes a roll of plans for a flood drill.')
      }
    }else{
      p.past.push(s);p.s=m.next;p.hint=''
      c.log(m.label+'. '+board(p.s))
    }
  })
  const opt={hours:0,group:'Lock'}
  if(p.past.length)add('undo','Undo last stroke',opt,()=>{p.s=p.past.pop();p.hint='';c.log('A little spring pulls the ball back into your palm.')})
  add('clue','Feel the lock',opt,()=>{
    const hint=advice(s,n)
    p.hint=hint?'The cylinder yields a little at “'+hint+'”.':'No solution from here. Try undoing a stroke.'
    c.log(p.hint)
  })
  add('explain','Read the court rules',opt,()=>{p.hint=rules(s)+' Here you need both players to reach every shot.';c.log(p.hint)})
  add('reset','Reset this lock',opt,()=>{reset(f,n);c.log(gates[n][5])})
  add('unlock','Put this lock back',opt,()=>{f.puzzle=null;c.log('You put the little court back behind the panel.')})
}
