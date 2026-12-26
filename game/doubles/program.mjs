// Travel is always down the strip. A digit is the lane at the end of one beat.
// A raised hand (in lifts) spends one extra push. Both teams use the same judge.
import {shows,setup,effect} from './company.mjs'
export const partners = {
  sedge:{
    name:'Sedge',line:'4454543345',wish:'one lift',figure:'lift',need:1,
    pitch:'Mill porter. Holds the centre for a lift. “I’d like a turn up in the air.”',
    offer:'Sedge puts her palms against yours to compare the size of them. A little white flour comes off on your cuffs. “The music’s in six. If I lose it I’ll count you out sacks.”'
  },
  jory:{
    name:'Jory',line:'6434235654',wish:'two mirrors',figure:'mirror',need:2,
    pitch:'Lamp man. Wide arcs. “Try to make the two of us look like one person in a glass.”',
    offer:'Jory takes the light off the stands, a lamp at a time, until your two shadows fall together on the wall. “About like that.”'
  },
  tal:{
    name:'Tal',line:'4324653234',wish:'one pass',figure:'pass',need:1,
    pitch:'Former cup holder. Cuts hard across you. “At my age I’d like to give them a fright.”',
    offer:'Tal throws a cigarette into the stove and takes the guards off her blades. Half the men at the hurdles take their hats off. Half whistle through their teeth.'
  }
}
export const meets={
  ...shows,
  school:{
    name:'Sunday school',length:6,goal:18,
    rule:'Score 18 in six beats. Meet for a catch, then try a lift. New figures pay 2 extra.',
    intro:'A boy rides the barrier down with you, holding an enormous slate. The congregation can see your marks from church.'
  },
  flags:{
    name:'The Laundry Stakes',length:8,them:'Edie & Edie',a:'34445434',b:'54434554',lifts:[3],
    rule:'Win more beats. Ties fly no flag. A drawn bout goes to you.',
    intro:'Two wives from the wash house, each called Edie. They brought the flags. You have never seen such white washing.',
    end:'The taller Edie presents you with a carefully ironed flag. It is a pair of drawers. “No need to send them back, my dear.”'
  },
  echo:{
    name:'The Looking Glass',length:8,them:'Fin & Willow',a:'23456543',b:'65434554',lifts:[],
    rule:'High total wins. Copy the other pair’s previous figure for 5 extra. Glides never count as copies.',
    intro:'Fin and Willow skate your warm-up backwards. While you take a drink Fin tips an imaginary cup to his lips.',
    end:'“Here,” Willow says. You open your hand. She puts nothing in it. When you reach home you will feel obliged to find a safe place to keep it.'
  },
  bank:{
    name:'Purse of Salt',length:9,them:'Clay & Finch',a:'454334543',b:'434456543',lifts:[8,9],
    rule:'A catch, lift or glide together banks all loose marks. Unbanked marks wash away after beat 9. High bank wins.',
    intro:'Clay and Finch were once in business together. On different days of the week each claims the other’s dog.',
    end:'Clay holds the dog up to see you. Finch takes it home.'
  },
  crown:{
    name:'The Chain of Falls',length:10,them:'The upriver club',a:'4533443354',b:'4346445321',lifts:[6],
    rule:'Match or beat 16, 17 and 21 in any two sections. Hand over after beats 3 and 6. Finish each section together for 4 extra. New figures reset at handover.',
    intro:'Ten falls between the mill and the sea. On the old course you used to reach the end in a boat belonging to the undertaker. Today you only have to change partners twice.'
  }
}
export const cups=['flags','echo','bank']
export const figures={
  glide:[1,'One edge. A little snow comes out from under the heel.'],
  trace:[2,'Two clear strokes as parallel as the rails of a ladder.'],
  mirror:[3,'The outside arms come up like a pair of wings.'],
  catch:[3,'A hand finds yours. For a moment you have four feet.'],
  pass:[4,'The blades cross. One coat brushes the other.'],
  throw:[5,'You brace against each other and shoot away, arms wide.'],
  lift:[5,'A weight rises out of the hands that lift it. The crowd can see the soles of the boots.']
}
export const rules='A straight stroke earns 1 push (max 3). Moving two lanes costs 1. Meet for a catch (3). Stay together with an extra push for a lift (5), or separate by at least three lanes in one stroke for a throw (5). Swap sides for a pass (4). Otherwise finish apart equally far from 4 for a mirror (3), or travel parallel apart for a trace (2). Anything else is a glide (1).\n\nFirst use of each figure except glide adds 2. Repeating the last figure loses 2, down to zero. Finish together for 2 extra. Spend a call to move your partner one lane this beat if they can still reach the next mark. Calls refresh each run.'
export const frame=()=>({x:3,y:5,push:2,last:'',used:[],score:0,bank:0,flags:0,section:0})
export const crew=(key,kind)=>kind==='crown'?[key,...Object.keys(partners).filter(p=>key!==p)]:[key]
export const partnerAt=(r,i=r.i)=>r.crew.length===1?r.crew[0]:r.crew[i<3?0:i<6?1:2]
export function section(r){return r.kind==='crown'&&[3,6,10].includes(r.i+1)}
export function start(kind,key,calls,line){
  const m=meets[kind],r={kind,crew:crew(key,kind),i:0,calls,adjust:0,us:frame(),them:frame(),tape:'',lifts:[],wishes:{},beats:[],help:false}
  r.line=line||Array.from({length:m.length},(_,i)=>partners[partnerAt(r,i)].line[i]).join('')
  if(shows[kind])setup(r)
  return r
}
export function classify(u,x,y,lift){
  const gap=u.x-u.y,next=x-y
  if(lift)return 'lift'
  if(!next&&gap)return 'catch'
  if(!gap&&Math.abs(next)>=3)return 'throw'
  if(gap*next<0)return 'pass'
  if(next&&x+y===8)return 'mirror'
  if(next&&gap===next)return 'trace'
  return 'glide'
}
export function judge(r,u,x,y,lift,skill=''){
  const step=Math.abs(x-u.x)
  const cost=Number(step===2)+Number(lift&&skill!=='flight')
  if(step>2||x<1||x>7||Math.abs(y-u.y)>2||cost>u.push)return null
  if(lift&&(u.x!==u.y||x!==y))return null
  const fig=classify(u,x,y,lift),other=u===r.us?r.them:r.us
  const fresh=fig!=='glide'&&!u.used.includes(fig)
  const echo=r.kind==='echo'&&fig!=='glide'&&fig===other.last
  const flourish=skill==='knife'&&fig==='pass'
  const join=x===y?(section(r)?4:r.i===r.line.length-1?2:0):0
  const points=Math.max(0,figures[fig][0]+(fresh?2:0)-(u.last===fig?2:0))+(echo?5:0)+join+(flourish?2:0)
  const recover=skill==='glass'&&fig==='mirror'||skill==='spring'&&fig==='pass'
  const push=Math.min(3,u.push-cost+Number(!step)+Number(recover))
  const score=u.score+points
  return {points,fig,echo,fresh,join,next:{...u,x,y,last:fig,push,score,
    bank:x===y?score:u.bank,section:u.section+points,
    used:fresh?[...u.used,fig]:u.used}}
}
export function foe(r){
  const m=meets[r.kind]
  if(!m.them)return null
  return judge(r,r.them,+m.a[r.i],+m.b[r.i],m.lifts.includes(r.i+1))
}
export function takeBeat(r,move,lift,skill){
  const other=foe(r),us=move.next
  const key=partnerAt(r)
  if(r.art)r.art=effect(r,move)
  r.wishes[key]=(r.wishes[key]||0)+Number(partners[key].figure===move.fig)
  r.tape+=us.x
  r.line=r.line.slice(0,r.i)+us.y+r.line.slice(r.i+1)
  if(lift)r.lifts.push(r.i+1)
  if(r.adjust)r.calls--
  if(skill==='hook'&&move.fig==='catch')r.calls=Math.min(4,r.calls+1)
  r.adjust=0
  let note=''
  if(other){
    const them=other.next
    if(r.kind==='flags'){
      if(move.points>other.points)us.flags++
      if(other.points>move.points)them.flags++
    }
    if(section(r)){
      const won=us.section>=them.section
      note=' Section '+us.section+'–'+them.section+(won?' to you.':' to them.')
      if(won)us.flags++
      else them.flags++
      for(const side of [us,them]){side.section=0;side.used=[];side.last=''}
    }
    r.them=them
  }
  r.beats.push(move.fig)
  r.us=us
  r.i++
  return note
}
export function tally(r,u){
  return r.kind==='flags'||r.kind==='crown'?u.flags:r.kind==='bank'?u.bank:u.score
}
export const target=r=>meets[r.kind].goal??tally(r,r.them)
