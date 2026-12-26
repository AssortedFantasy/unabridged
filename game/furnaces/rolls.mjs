import {dirs} from './burn.mjs'
import {fire,course,active,plate,actions} from './boiler.mjs'
import {wake,honk} from './street.mjs'
import {relay} from './relay.mjs'
import {delivery,note} from './express.mjs'
import {spray,thaw} from './people.mjs'

function bells(c,pumps){
  const f=c.f
  if(!pumps.includes('D1')&&!pumps.includes('D7'))return
  if(!(pumps.includes('D1')&&pumps.includes('D7'))){
    c.log('A single iron note. Its echo goes on for miles looking for a partner. Both bells need a pump on the same stroke.')
    return
  }
  if(!f.chorus){
    f.chorus=true;f.street=wake();c.xp('lore',3);c.give('furnacesBell')
    c.mark('bells','Woke the street under the Burn')
    c.log('The notes pass through each other. There is a terrible noise of metal beds moving across bare boards. Across the plain something like a spine unrolls. A whole street on its back, washing still on the line.\n\nAbba blows on her hands. “Seven years. That’s how long they’ve been walking down there. Get a horn ready.”')
  }
}
const trace=(f,t)=>{f.trace.push(t);if(f.trace.length>10)f.trace.shift()}
export function beat(c,cmd='',loud=true){
  const f=c.f
  if(!cmd&&!f.crew.some(active))return 'All read heads have stopped.'
  const {plans,stop}=course(f,cmd)
  if(stop)return stop
  const pumps=[],notes=[]
  f.step++
  for(const [i,v] of f.crew.entries()){
    const a=plans[i]
    if(!a.read&&!(cmd&&i===f.helm)&&!a.hold)continue
    if(cmd&&i===f.helm&&v.copy){
      v.record=(v.record+cmd).slice(-96)
    }
    fire(v,a);thaw(c,v)
    if(a.burst){
      v.play=false
      c.log('The needle takes the long way round to zero. The roof of '+v.name+' lifts with all the grace of a lady raising her hat. Then the plain goes white. From the top of the white column, in increasing order of size, fall a shoe, a boy, a brass bed and the entire ground floor. Every one lands on a clean sheet at Red Berth. The shell is open for salvage.')
      notes.push(v.name+' burst at '+v.pos)
    }else{
      if(a.ch==='P'){pumps.push(v.pos);spray(c,v)}
      if(a.ch==='S'&&!f.chorus)c.log('A low two-part bray. Down near your feet, from a very great distance, something brays back.')
      if(a.read||a.hold||i===f.helm)notes.push(v.name+' '+a.ch+(a.hold?'*':'')+' '+v.pos+' '+dirs[v.d]+' · '+v.p+' pressure · '+v.w+' water')
    }
  }
  const line=notes.join(' / ')
  trace(f,line)
  if(loud)c.log(line)
  honk(c,plans)
  delivery(c,plans,!!cmd)
  bells(c,pumps)
  if(plans.some(a=>a.burst))return 'A bath has burst.'
  return ''
}
export function run(c,count,loud=true){
  let stop='',n=0
  for(;n<count;){
    const before=c.f.step
    stop=beat(c,'',false)
    if(c.f.step>before)n++
    if(stop)break
  }
  if(loud)c.log('Read '+n+' stroke'+(n===1?'':'s')+'. '+(stop||'')+' '+c.f.crew.map(plate).join(' / '))
  return {stop,n}
}
// Use exactly the same integrator in the dry run and the live boiler.
function proof(c){
  const f=JSON.parse(JSON.stringify(c.f))
  const ghost={f,log(){},give(){},mark(){},xp(){}}
  const rows=[]
  const shipment=!!f.express
  let stop=''
  for(let k=0;k<32;k++){
    const before=f.step,orders=course(f).plans
    stop=beat(ghost,'',false)
    if(f.step>before)rows.push(f.crew.map((w,i)=>{
      const a=orders[i]
      return a.ch+(a.hold?'*':'')+' '+w.pos+' '+dirs[w.d][0].toUpperCase()+' '+w.p+'/'+w.w+(w.broken?' burst':w.parcel==='cricket'?' cricket':'')
    }).join('   |   '))
    if(stop)break
  }
  c.log('Paper trial · lever (* regulator), square, facing, pressure/water\n'+rows.map((r,i)=>(i+1)+'   '+r).join('\n')+'\n'+(stop||'Trial ends at 32 strokes.')+(shipment?' '+(note(f)||(f.ran.length>c.f.ran.length?'Express delivered.':'Express failed.')):''))
}
export function head(v){
  return !v.tape?'blank':(active(v)?'running':v.pc===v.tape.length?'finished':'parked')+' '+v.pc+'/'+v.tape.length+' · '+(v.loop?'loop':'once')+' · '+(v.auto?(v.trim?'regulated to 6':'regulated'):'raw')
}
export function tapeScene(f,v){
  const a=v.tape.slice(0,v.pc),b=v.tape.slice(v.pc)
  return (f.express?note(f)+'\n':'')+f.crew.map(w=>plate(w)+' · '+head(w)).join('\n')+
    '\n'+v.name+' · '+a+' ▸ '+b+'\n'+(v.copy?'Recording':'Last recording')+' · '+(v.record||'—')+
    '\n\nF forward · B back · J vault · L left · R right · P pump · H heap · V bleed · I idle · S horn. X/Y crab left/right with Road Ward gear. A number repeats the preceding letter. Up to 96 strokes.\nA regulator inserts H or V before a shortfall or burst. The asterisk in the record marks an insertion. Hand steering overrides your roll for one stroke. The other bath keeps reading.'
}
function expand(text){
  let s=''
  const input=text.toUpperCase().replace(/[\s,.-]/g,'')
  for(const match of input.matchAll(/([A-Z])([0-9]*)|./g)){
    const [,letter,n]=match
    if(!letter||!actions[letter]&&!relay(letter))return ''
    const count=n===''?1:Number(n)
    if(count<1||count+s.length>96)return ''
    s+=letter.repeat(count)
  }
  return s
}
function mount(c,v,tape){
  v.tape=tape;v.pc=0;v.play=true
  c.log('Sim closes the clasp. '+v.name+' is ready to read '+tape+'.')
}
export function rolls(c,add,v){
  const f=c.f,group='Punch rolls',on=f.crew.some(active)
  add('shelf','Roll cupboard',{group:'Inspector',hours:0,hint:'Save four named rolls and their relay settings. Share them with the other bath.'},()=>{f.page='shelf';c.log('The cupboard has a little salt in the bottom to keep the rolls dry.')})
  add('relay','Signal box',{group,hours:0,hint:'Teach the rolls conditional orders with six relays.'},()=>{f.page='relay';c.log('The relays open like six pairs of brass scissors.')})
  add('write','Punch a new roll',{hours:0,group,input:{label:'Strokes for '+v.name,initial:v.tape||'F3P',limit:120},hint:'Mount and start it at the first letter. F3P from A4 serves Bread Street.'},answer=>{
    const s=expand(answer)
    if(!s){c.log('The punch sticks. Use levers or A C D G T W and repeats like F3. Keep to 1–96 strokes. Your old roll is unchanged.');return}
    mount(c,v,s)
  })
  add('record',v.copy?'End the recording':'Record hand strokes',{hours:0,group,hint:v.copy?'Keep what you have.':'Clear the old recording. Keep the last 96 strokes.'},()=>{
    v.copy=!v.copy
    if(v.copy){v.record='';f.page='drive'}
    c.log(v.copy?'A sliver of brass rests against the levers. Hand strokes will leave a mark.':'Sim clips off the roll. '+(v.record||'Nothing punched.'))
  })
  if(v.record)add('copy','Mount the recording',{hours:0,group,hint:v.record},()=>{v.copy=false;mount(c,v,v.record)})
  if(v.tape){
    add('park',active(v)?'Park this roll':v.pc===v.tape.length?'Rewind and start':'Start reading',{hours:0,group},()=>{
      if(v.pc===v.tape.length){v.pc=0;v.play=true}else v.play=!v.play
      c.log(v.name+' · '+head(v))
    })
    add('rewind','Rewind and park',{hours:0,group},()=>{v.pc=0;v.play=false;c.log('The read head rests just before the first hole.')})
    add('loop',v.loop?'Read once':'Loop this roll',{group,hours:0},()=>{v.loop=!v.loop;c.log(v.name+' · '+head(v))})
    add('auto',v.auto?'Unhook the regulator':'Fit the regulator',{hours:0,group,hint:v.auto?'Execute literally. Shortfalls stop motion. Excess bursts the boiler.':'Insert extra strokes to balance pressure. Can change your timing.'},()=>{
      v.auto=!v.auto;c.log(v.name+' · '+head(v))
    })
  }
  if(on){
    const group='Run both baths'
    add('proof','Try on paper',{hours:0,group,hint:'Preview up to 32 strokes. Move nothing.'},()=>proof(c))
    for(const n of [1,4,12,32])add('run'+n,'Give the rolls '+n+(n===1?' hour':' hours'),{group,hours:n,hint:'Read one stroke per hour. Unused time counts as a break.'},()=>run(c,n))
    add('wind','Wind for 24 hours away',{hours:0,group,hint:'Both rolls run with the world clock, even outside the Burn. A blockage, an empty pair of rolls or a burst stops them.'},()=>{
      f.wind=24;c.log('The heavy weight goes up. It will come down a notch each hour until the rolls stop or a day passes.')
    })
  }
  if(f.trace.length)add('trace','Read the last ten strokes',{hours:0,group:'Inspector'},()=>c.log(f.trace.join('\n')))
}
