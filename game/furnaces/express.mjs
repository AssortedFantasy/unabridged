// Express clocks count shared drive strokes only. Winching, rest, changing
// seats and leading the Mare by hand never spend a stroke. Towing cancels.
import {gap} from './burn.mjs'
export const freight={
  dinner:{
    name:'Dinner for one',from:'A4',to:'D4',time:5,pay:5,
    brief:'Sim needs a hot lunch taken to Mal in five strokes. Run it on a roll from first stroke to last.',
    open:'Inside the tin, one potato in its jacket. “You’ve got to eat something,” Sim tells the tin. “You can’t live on bread alone.” She ties a little note round the fork.',
    finish:'Mal reads the note with his lunch in his lap. He tries a bite of potato. “I’ll come,” he says, and turns the note over to write on it. He hands you back the tin, scraped perfectly clean.'
  },
  kiln:{
    name:'The white supper',from:'D4',to:'G6',time:14,pay:9,
    brief:'Fire a wedding plate on the way to Red Berth. Give it three consecutive strokes ending at 5+ pressure before delivery.',
    open:'The cook presses two hands side by side into a dish of wet clay. One of them is his own. The other is the little brown hand of the woman from the laundry who used to be his wife.',
    finish:'Abba opens the firing box and stands back. In the prints of those two hands lies a little bed of rice. She eats every grain of it. “I told him I’d give it another try when he learnt to cook.”'
  },
  swap:{
    name:'Both sides of the family',from:'G6',to:'C7',time:24,pay:14,
    brief:'Carry the dowry to Stick Orchard. Hand it across once on the way. A bath can only carry its own half of a promise.',
    open:'“I have an aunt,” Abba says. “She has a house. Give her this.” The dowry is a polished black dowel. It rolls gently back and forth in the rack.',
    finish:'Jella pushes the dowel into an empty hinge and gives it a little tap. Behind her a door swings open. “Morning, Aunt.” There is a commotion of hens. “It’s me again.”'
  },
  chapel:{
    name:'Here comes the bride',from:'C7',to:'Mare',time:18,pay:20,
    brief:'Take the couple to the moving chapel. Catch the head of the Long Mare and pump there. She moves whenever either horn sounds.',
    open:'Each of them stands in a door and waits politely for the other to come through. In the end the whole house comes along with them.',
    finish:'The Mare wades softly through a field of rice. On the roof of the chapel, for the second time in their lives, Mal and Abba share a towel after a swim. Sim, who was supposed to speak, sits and dangles her feet in the water. It is a very good speech.'
  }
}
export function target(f){
  const x=f.express
  return !x?'':x.to==='Mare'?f.street.track[0]:x.to
}
export function note(f){
  const x=f.express
  if(!x)return ''
  return freight[x.id].name+' aboard '+x.carrier+' → '+target(f)+' · '+x.time+' strokes left'+
    (x.id==='kiln'?' · firing '+x.heat+'/3':x.id==='swap'?(x.passed?' · handed across':' · needs transfer'):x.id==='dinner'?' · rolls only':'')
}
function fail(c,text){
  c.log(text+' The runners take it back. Pick up the express again at '+freight[c.f.express.id].from+'.')
  c.f.express=null
}
export function delivery(c,plans,manual){
  const f=c.f,x=f.express
  if(!x)return
  const i=f.crew.findIndex(v=>v.name===x.carrier),v=f.crew[i],a=plans[i]
  if(v.broken)return fail(c,'The express shoots out of the chimney.')
  if(x.id==='dinner'&&manual)return fail(c,'The fork slips under a hand lever and springs out bent.')
  x.time--
  if(x.id==='kiln'&&x.heat<3)x.heat=v.p>=5?x.heat+1:0
  if(v.pos===target(f)&&a.ch==='P'&&(x.id!=='kiln'||x.heat>=3)&&(x.id!=='swap'||x.passed)){
    const d=freight[x.id]
    c.give('coin',d.pay);c.xp('craft',2);f.express=null;f.ran.push(x.id)
    c.log(d.finish+' '+d.pay+' coins in the fare tube.')
    c.mark('express'+x.id,'Ran the express · '+d.name)
    if(x.id==='chapel'){
      c.give('furnacesCab');c.log('The couple has left you the little two-seater carriage in which they first met.')
    }
    return
  }
  if(!x.time)fail(c,'The minute hand falls off the clock.')
}
export function expressScene(f,v){
  const x=f.express,d=freight[x?.id||Object.keys(freight).find(k=>!f.ran.includes(k))]
  return 'The express office · '+v.name+' at '+v.pos+' · '+f.ran.length+'/4 runs\n'+
    (d?(x?note(f):d.name+' · '+d.from+' to '+d.to+' · '+d.pay+' coin')+'\n'+d.brief+'\n'+
    'Pump on arrival. Both baths share one deadline. Only drive strokes count. A burst under the parcel or towing its carrier cancels the run. You can always start again.':
    'A sign, much rained on. GONE SWIMMING. Mal has left a tin on the desk with a little rice still in the bottom.')
}
export function expressActions(c,add,v){
  const f=c.f,x=f.express,group='Express'
  if(!x){
    const id=Object.keys(freight).find(k=>!f.ran.includes(k))
    if(!id)return
    const d=freight[id]
    add('take','Load '+d.name+' · '+d.time+' strokes',{group,hours:0,
      disabled:id==='swap'&&f.crew.length<2?'Raise the Tin Sister first.':id==='chapel'&&!f.street?'Ring the two bells first.':v.pos!==d.from?'Bring the pilot to '+d.from+'.':'',hint:d.brief},()=>{
      f.express={id,to:d.to,carrier:v.name,time:d.time,passed:false,heat:0}
      c.log(d.open)
    })
    return
  }
  if(f.crew.length===2){
    const b=f.crew.find(w=>w.name!==x.carrier),a=f.crew.find(w=>w!==b)
    add('transfer','Pass the parcel to '+b.name,{group,hours:0,disabled:b.broken?'Repair the receiving bath.':gap(a.pos,b.pos)===1?'':'Bring the baths alongside by an edge.'},()=>{
      x.carrier=b.name;x.passed=true;c.log('A basket crosses the gap on the end of a long spoon. '+note(f))
    })
  }
  add('cancel','Return the express',{hours:0,group,hint:'Try again at the original address.'},()=>fail(c,'You wave the runners over.'))
}
