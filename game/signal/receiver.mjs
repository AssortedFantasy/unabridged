import {calls,keys} from './calls.mjs'
import {sweepActions,sweepScene} from './echo.mjs'

function wave(plates){
  const samples=[0,0,0,0,0,0]
  for(const code of plates){
    const n=Math.abs(code)-1
    samples[n%6]+=Math.sign(code)
    if(n<12)samples[(n+1)%6]+=Math.sign(code)*(n<6?1:-1)
  }
  return samples
}
const print=w=>w.map(x=>x>0?'+'+x:String(x)).join('  ')
const name=code=>(code>0?'Raise ':'Lower ')+['pair','step','pin'][Math.floor((Math.abs(code)-1)/6)]+' at '+((Math.abs(code)-1)%6+1)
const diff=(d,plates)=>wave(d.plates).map((x,i)=>x-wave(plates)[i])
const perfect=(d,plates)=>diff(d,plates).every(x=>!x)

export function available(f){
  return keys.filter(k=>k==='station'?f.saved.length>=4:k==='box'||k==='crater'||k==='cells'?f.heard.length>=2:true)
}

export function scene(f){
  const d=calls[f.line]
  if(!d)return 'Station '+f.sign+' · '+f.heard.length+(f.heard.length===1?' carrier':' carriers')+' tuned · '+f.saved.length+(f.saved.length===1?' person':' people')+' through · '+f.outtakes.length+(f.outtakes.length===1?' outtake':' outtakes')+'.\n\n'+
    (f.heard.length<2?'Match two addresses to power the return beam. The baths are easiest.':
      f.saved.length<4?'Open a tuned line to sweep for survivors. Four rescues will let Tove triangulate a faint eighth address.':
      !f.saved.includes('station')?'The last address is coming from directly under the floor.':'You can still bring people through and hunt for missed outtakes.')
  if(f.heard.includes(f.line)){
    if(f.heard.length<2)return d.voice+'\n\nReturn to the dial and tune a second carrier to transmit.'
    return sweepScene(f,d)
  }
  return [d.ear+' · '+f.plates.length+'/'+d.plates.length+' plates',
    'Address    '+print(wave(d.plates))+'\nReceiver   '+print(wave(f.plates))+'\nStill need  '+print(diff(d,f.plates)),
    'Fit the address exactly. A pair raises two neighbouring numbers. A step raises one and lowers the next. Invert to do the opposite. Six wraps to one.'+(f.amp?' A pin changes just one number.':''),
    f.plates.map(name).join(' · ')].filter(Boolean).join('\n\n')
}

function tune(c,add,d){
  const f=c.f,p=f.plates,group='Receiver'
  if(perfect(d,p)){
    add('lock','Lock on to the carrier',{group,hint:'Keep this line open permanently.'},()=>{
      f.heard.push(f.line);f.plates=[];c.log(d.voice);c.xp('lore',1)
      if(f.heard.length===2){
        c.mark('duplex','Answered Vanishing Street')
        c.log('One line down and the other up. The needle jumps. “We can talk back,” says Tove. “These are buildings. People must be caught inside.”\n\nShe spreads a street plan on the bench. “We can send a short tape into the rooms. Each echo plays it again from wherever the last one left off. Lend me your hands.”')
      }
    })
  }else if(p.length<d.plates.length){
    for(let i=1;i<=6;i++){
      const code=(f.shape+i)*f.pol,trial=[...p,code]
      add('fit'+i,name(code),{hours:0,group:'Place plate',hint:perfect(d,trial)?'Matches the address.':'Then need '+print(diff(d,trial))},()=>{
        p.push(code);c.log('A blue line lifts out of the noise.')
      })
    }
    for(const [i,shape] of ['pair','step','pin'].entries())if(i*6!==f.shape&&(i!==2||f.amp)){
      add(shape,'Use a '+shape,{group,hours:0},()=>{f.shape=i*6;c.log('You slip a '+shape+' into the shoe.')})
    }
    add('flip',f.pol>0?'Invert · start down':'Invert · start up',{group,hours:0},()=>{f.pol*=-1;c.log('A switch snaps over.')})
  }
  if(p.length)add('lift','Lift last plate',{group,hours:0},()=>{p.pop();c.log('The contact breaks.')})
  if(!perfect(d,p)){
    const i=p.every((x,i)=>d.plates[i]===x)?p.length:0
    add('advice','Ask Tove for a reading',{group,hours:0,hint:'Hear the next step in one solution.'},()=>{
      c.log((p.length&&!i?'“I’d lift those plates and start over. ':'“')+name(d.plates[i])+'. Try that.”')
    })
  }
}

function deliver(c,p){
  const f=c.f,k=f.line,d=calls[k],first=!f.saved.includes(k)
  if(first){
    f.saved.push(k);c.xp('craft',2);c.give('coin',4)
    c.log(d.answer)
    if(f.saved.length===1){
      c.mark('life','Pulled a living voice out of the air')
      c.log('Tove turns her wage packet upside down and counts four coins into your palm. “I can do that for each one. The lighthouse board pays a bounty on wrecks.”')
      if(c.items.orbitSpirit)c.log('One more sound in the headphones. A fist knocking on the underside of a boat. “That’s the ferry on the Orr,” says Tove. “Look underneath it. Somebody else is coming through.”')
    }
    if(k==='station'){
      c.mark('flash','Heard both ends of the flash')
      c.give('signalEye')
    }
    if(f.saved.length===8)c.mark('street','Brought all eight neighbours through the static')
  }else c.log(d.person+' hears a younger self on the line. “Is that how I sound?”')
  if(!f.best[k]||f.best[k].length>f.tape.length)f.best[k]=f.tape
  if(p.extra&&!f.outtakes.includes(k)){
    f.outtakes.push(k);c.log('Outtake · '+d.extra)
    if(c.items.kiteGlass){
      c.give('kiteGlass')
      if(f.outtakes.length===1)c.log('The static cools into a Lightning root. Wire it into the receiver or save it for a kite flight from the Blue Stair.')
    }
    else c.give('gem')
    if(f.outtakes.length===8)c.mark('complete','Recovered every outtake on Vanishing Street')
  }
  f.line='';f.tape=''
}

export function controls(c,add){
  const f=c.f,k=f.line,d=calls[k],group='Dial'
  if(!d){
    for(const id of available(f)){
      const x=calls[id],heard=f.heard.includes(id),done=f.saved.includes(id)
      add('line'+id,heard?x.name+(done?' · '+x.person:' · tuned'):x.ear,{hours:0,group,hint:done?'Shortest tape '+f.best[id]+(f.outtakes.includes(id)?'. Outtake saved.':'. Outtake missing.'):heard?'Rehearse a sweep.':x.plates.length+(x.plates.length===1?' plate':' plates')},()=>{
        f.line=id;f.shape=0;f.pol=1;f.plates=[];f.tape=f.best[id]||'';f.split=0
        c.log(heard?'The line is still there.':x.ear+'. You hold your breath to hear it.')
      })
    }
    return
  }
  if(!f.heard.includes(k))tune(c,add,d)
  else if(f.heard.length>=2){
    sweepActions(c,add,d,p=>deliver(c,p))
    add('coach','Check the service manual',{group,hours:0,hint:'Reveal one more letter of a tape that gets the outtake.'},()=>{
      let i=0
      while(i<f.tape.length&&f.tape[i]===d.trick[i])i++
      c.log('A grease mark on the page. “Try starting with '+d.trick.slice(0,i+1)+'.”')
    })
  }
  add('back','Return to the dial',{hours:0,group,hint:'Keep tuned lines and best tapes. Discard working draft.'},()=>{
    f.line='';f.tape='';f.plates=[];c.log('The names swim by on the glass.')
  })
}
