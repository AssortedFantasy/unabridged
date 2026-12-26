// A supplementary contract entered explicitly after the vote. The mate
// walks the four gates in order. Only a real shift at a matching site counts.
import {gates} from './gates.mjs'
import {options,named} from './common.mjs'

const round=[0,1,3,2],goods=['oil','ore','fish','salt']
const stop=i=>gates[i].name
const home=i=>gates[i].at
const free={hours:0}
const active=c=>c.done('necro:joint')||c.done('necro:double')
const rotate=(i,n)=>round[(round.indexOf(i)+4+n)%4]
const names=a=>a.map(stop).join(' → ')||'none'
const unique=a=>new Set(a).size
export function appointment(c,w){
  const s=w.split
  if(!s)return
  if(s.me.length===4)return 'Take the two slips to the bench at High Drovers’ Road.'
  return 'Second signature · you '+names(s.me)+'. Mate '+names(s.them)+'. '+(s.pause?'Paused. Resume at the bench.':'Next mate shift at '+stop(s.next)+'. Work at a different gate.')
}
export function secondShift(c,w,i){
  const s=w.split
  if(!s||s.me.length===4||s.pause)return
  if(i===s.next){
    c.log('The man at the gate starts when you come in. “You’ve had this one.” They can’t stamp both slips in one yard. Neither sheet advances.')
    return
  }
  s.me.push(i);s.them.push(s.next)
  const item=goods[s.next]
  c.give(item)
  c.log((s.me.length===1?'Under the first stamp on the second slip there is a mark where the nib caught in the paper. Exactly the way it does when you write.':
    s.me.length===2?c.done('necro:joint')?'Your mate sends word that they want next Thursday off. This gives you a very peculiar feeling. You cannot remember anybody asking you for a day off.':'You come back with a hand you can hardly shut. It is the one you used at the other job.':
    s.me.length===3?'You find a bit of bread in your pocket, cut short across the heel with a little hole in the centre for your thumb. You were just thinking how you would like some bread.':
    'On the last sheet somebody has put two little figures standing together in their Sunday clothes. For the first time you see the difference in your heights.')+
    '\n\nAt '+stop(s.next)+' the other shift earned one '+c.item(item).name+'.')
  s.next=rotate(s.next,s.step)
}
export function splitOffice(c,add,w,i){
  if(!active(c))return
  const pick=options(add,'Second signature'),s=w.split
  if(!s){
    if(w.settled)return
    pick('pairjob','Put two selves on the books','Pair the next four ordinary gate shifts with another you. They start here. Leave and return freely.',()=>{
      w.split={me:[],them:[],next:i,step:c.done('necro:joint')?1:-1,pause:false}
      c.log('“I asked for two people, '+named(c)+'. I don’t much care how many names.”\n\nThe other shift starts here. Each time you work at a different gate your mate does their own job, sends you the load and walks to the next gate on the circuit. Both of you need all four stamps, once apiece. Read the route at the bench.')
    })
    return
  }
  if(s.me.length===4){
    if(i===0){
      const all=unique(s.me)===4&&unique(s.them)===4
      pick('match','Compare the signatures',all?'Both sheets complete. Secure both places and the double sleeve.':'A stamp is repeated. Take four pennies and try again.',()=>{
        w.split=null;c.give('coin',4)
        if(all){
          w.settled=true;c.give('bareSleeve');c.mark('twoshifts','A complete sheet in both hands')
          c.log('The clerk does the sum under your breath. You have to stop breathing to get him to make a mistake. By the time he catches it there is a foreman standing behind him, watching. He pays you for the two places. You take the old work jacket off the hook on your way out. There is a sleeve sewn into it on the inside.'+
            (c.f.walkWord?'\n\nUnder the cuff you can feel the raised stitches of the word you gave Mave. “'+c.f.walkWord+'.”':''))
        }else c.log('“You’ve got a stamp twice. That proves you weren’t in two places at once.” With a little smile he hands over the money for one.')
      })
    }
    return
  }
  pick('route','Read the other shift','See all the remaining stops in order.',()=>{
    const walk=Array.from({length:4-s.me.length},(_,j)=>rotate(s.next,s.step*j))
    c.log('Your stamps · '+names(s.me)+'\nOther stamps · '+names(s.them)+'\nRemaining visits by your mate · '+walk.map(k=>c.place(home(k)).name).join(' → ')+'. Never work at the same gate. Each of you needs all four stamps.')
  },free)
  pick('suspendpair',s.pause?'Resume the two shifts':'Work alone for a while','Keep both sheets exactly as they stand.',()=>{
    s.pause=!s.pause;c.log(s.pause?'You put a marker in the book.':'Two names on the wall again.')
  })
}
