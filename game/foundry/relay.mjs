// Crossovers are by value. The Volunteer pump copies brigadePattern
// into a response. A governor from Stoke need only be shown once.
import {run,fresh} from './ring.mjs'
import {bill} from './cast.mjs'
export const wire=()=>({brigadePattern:null,governor:false,signals:[],lineOpen:false,source:'',audience:0})
export function copy(c,add){
  const f=c.f,p=f.team[f.pick]
  if(!p)return
  if(c.items.fireGovernor)add('template','Copy '+p.name+' for the Stoke volunteers',{group:'Patterns',input:{label:'N E S W or . to wait · up to 16 steps',initial:f.brigadePattern?.program||'NWSE',limit:16},
    hint:'Take the reins to the Volunteer pump house off Sawyers’ Lane, Nail Row. Copy both extras. Keep the pony. Start in room 5. Repeat this walk.'},answer=>{
    const program=answer.toUpperCase().trim()
    if(!/^[NESW.]{1,16}$/.test(program))return c.log('Use compass initials and dots without spaces. The previous strip is safe.')
    f.brigadePattern={name:p.name,gear:p.gear,program}
    if(!c.has('foundryRein'))c.give('foundryRein')
    c.log('You punch the directions in a narrow leather rein. '+p.name+' · '+program+' · '+(bill(p.gear)||'no extras')+'.\n\nAt the pump, a plate crosses heat 3. A hook carries two. A shoe walks twice on moves 1, 4, 7 and so on. A bell adds a recall, spring a move and float a water. A blocked step still uses a letter.')
  })
  if(f.governor){
    add('strip','Cut a governor strip for '+p.name,{group:'Timing',hours:0,input:{label:'Normal .   Wait -   Turn U   Skip pickups X',limit:16,initial:p.strip||'.'},
      hint:'One command per pulse, repeated. Affects live runs too. A single dot clears. The timing shed reads from the start.'},answer=>{
      const s=answer.toUpperCase()
      if(!/^[.UX-]{1,16}$/.test(s))return c.log('Use dots, dashes, X or U. The strip stays as it was.')
      p.strip=s==='.'?'':s;c.log(p.name+' · '+(p.strip||'ordinary running')+'. Live next command · '+(p.strip?.[f.pulse%p.strip.length]||'.')+'.')
    })
  }
}
// Timing signals count one sound per freight type, regardless of load.
const signals=[
  ['Open the air shutter',8,'8 together','Two clappers hit the wall of the shaft so close together they sound like a crack. The men at the valve take the shutter off its hook. A gust of air full of the smell of washing comes up the pipe.'],
  ['Ask for the count',16,'6 iron · 12 together','An old password from the lamp shop. The answering knock comes back four times, hard enough to shift one of the stones. Four at the other end.'],
  ['Send the stretcher',20,'8 together · 14 iron · 16 post','“Only one stretcher?” The winchman sees the shape coming up the hole and sets his back against the wall. A large yellow cow steps onto the platform. The other three in the party are her calves.'],
  ['Recall the brigade',24,'8 together · 16 post · 20 iron · 24 post','Ise’s whistle answers. The pipe runs all the way to Stoke. She works her way up the ladder with her helmet under one arm and hands you a very wet invitation to dinner.']
]
const signalText=r=>r.wire.map(x=>x.join(' ')).join(' · ')||'silence'
const sample=(f,n)=>run({team:f.team.map((p,i)=>({...p,at:'ABC'[i],out:false,load:'',n:0})),pulse:0,stores:fresh()},n)
const remaining=f=>signals.findIndex((_,i)=>!f.signals.includes(i))
export function shed(c){
  const f=c.f
  if(!f.governor)return 'A pipe runs down through miles of rock. There’s something alive on the other end. It seems to understand the two sounds the wagons make as they come in.\n\nFit a Three-finger governor from the Stoke volunteers, or make one here after passing the three masters’ proofs.'
  const i=remaining(f)
  return (i<0?'The air pipe is open.':signals[i][0]+' · required in '+signals[i][1]+' pulses · '+signals[i][2]+'.')+
    '\n\nTest team · '+f.team.map((p,i)=>p.name+' at '+'ABC'[i]+(p.dir>0?' → ':' ← ')+(p.route||'parked')+' '+(p.strip||'.')+' '+(bill(p.gear)||'bare')).join(' / ')+
    '\n\nTrials start empty on pulse 1. They use your live routes, directions, gear and strips. No changes to the live ring. Iron means returns from H, post means letters from E. Count a pair on one pulse as together. Match every sound, rests included.\n\n'+
    '24-pulse reading · '+signalText(sample(f,24))+'.'
}
export function timing(c,add){
  const f=c.f
  if(!f.governor){
    const valve=c.state.bag.fireGovernor
    add('governor','Fit the regulator',{hours:valve?1:3,hint:valve?'Copy the valve. Keep the original.':'Requires the three masters’ proofs or the Stoke pump governor.',disabled:valve||f.trials.length===3?'':'No regulator pattern.'},()=>{
      f.governor=true;c.log('The governor has three little fingers. A leather strip under each one can stop a pony in mid-step. Cut strips in the brass stable.')
    })
    return
  }
  const i=remaining(f)
  if(i>=0){
    const [name,n,goal,text]=signals[i],r=sample(f,n),right=signalText(r)===goal
    add('send',name,{hint:'Your signal · '+signalText(r)+'.',disabled:right?'':'Tune the pickups, gear and strips in the stable.'},()=>{
      f.signals.push(i);c.xp('lore',2);c.give('coin',5);c.log(text+' Five coin from the signal fund.')
      if(i===2){c.give('foundryCow');c.mark('cow','Brought a whole dairy up the air shaft')}
      if(i===3){
        f.lineOpen=true;c.mark('wire','Opened the air pipe to Stoke')
        if(c.items.fireGovernor)c.log('Travel by pipe is open between the timing shed and the Volunteer pump house.')
      }
    })
    add('hints','Ask the winchman for a starting point',{hours:0,hint:'Shows suggested setup and a clue for this signal.'},()=>{
      c.log('“Try a shoe and hook on each. Clockwise. ADH first, BEFG second, C third. Start with blank strips.”\n\n'+[
        '“The post will reach us on eight. Hold the iron pony for the first two.”',
        '“This time hold the post pony twice at the start of each eight. Leave the rest alone.”',
        '“A seven-hole strip on the iron pony will put it at sixes and sevens. Rest on its fourth.”',
        '“Back up that iron wagon once, then face forward the very next pulse. Every seven.”'
      ][i])
    })
  }
  if(f.lineOpen&&c.items.fireGovernor)add('stoke','Ride the pipe to the Volunteer pump house',{},()=>{c.move('firePump');c.log('Two countries and seventeen degrees of temperature in one ride.')})
}
