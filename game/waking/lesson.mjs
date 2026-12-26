import {initial,other,twin,slide,script,match,coding,compass,directions} from './field.mjs'
import {pieces,available,opened} from './pieces.mjs'
import {field,word,verb,line,phrase,aimText,poem} from './voices.mjs'

const starts=[initial,other,twin]
const letters=f=>f.side===1?'FNKS':coding
const start=(f,id)=>{
  f.play=id;f.side=pieces[id].side;f.pos=starts[f.side].slice()
  f.past=[];f.steps=0;f.mode='';f.tools=false;f.archive=false
}
const extra=(f,p)=>p.extra&&match(f.pos,p.extra)
export const stageName=['The palm','Hush','Madam Rye','The shared nerve','Two lessons','The big trick']
const pairName=(f,i)=>verb(f,i)+(f.side===2?' / '+verb(f,i+4):'')
const viewScore=(f,p)=>aimText(f,p.goal)+(p.extra?'\n\n'+(f.under[f.play]?'Heard':'Optional undertone')+' · '+aimText(f,p.extra):'')
export function mindScene(f){
  const p=pieces[f.play]
  const entry=f.steps===0?p.call:poem(f)
  return [entry,viewScore(f,p),field(f),f.side===2?field(f,4):'',
    f.steps===0?'Slide to an edge or stop just before another verb. North toward Eye, east toward Stone. Hold all required lines together.':null,
    (f.steps||'No')+' moves'+(f.mode?' · '+modes[f.mode][0]:'')+(f.solved[f.play]?' · Your best '+f.solved[f.play]:'')
  ].filter(Boolean).join('\n\n')
}
function listen(c){
  const f=c.f,id=f.play,p=pieces[id],fresh=!f.solved[id],deep=extra(f,p)
  const phrases=poem(f)
  c.log(phrases+'\n\n'+p.tell+(deep?'\n\n'+p.below:''))
  if(deep&&!f.under[id]){
    c.xp('lore');f.under[id]=true
    if(Object.keys(f.under).length===3){
      c.give('wakingWax');c.mark('ear','Three things the stone kept to itself')
      c.log('A wax ear falls out of the sleeve of your shirt. Warm. You can fit it over your own. In it the games go on. You can stop one square at a time now.')
    }
  }
  f.solved[id]=Math.min(f.solved[id]||Infinity,f.steps)
  f.verses[id]=phrases
  f.past=[];f.pos=[];f.play='';f.tools=false;f.archive=false
  c.move('wakingStall')
  if(!fresh)return
  if(id==='sour'){
    c.mark('taste','Made the thirteenth knight’s mouth water');c.xp('guile',1)
    c.give('wakingPip')
    c.log('The woman, whose name is Linnet, picks a pip out of her teeth and flicks it to you. “You owe me the other half of that trick.”')
  }
  if(opened(f)===2){
    c.mark('hush','Met the hand that stole the purse');c.xp('guile',2)
    c.log('The hand writes a name on its own palm with a thumbnail. RYE. The face of the knight turns to look directly at you.')
  }
  if(opened(f)===3){
    c.mark('rye','Met the mouth that caught the thief');c.xp('heart',2)
    c.log('The mouth and the palm are at last on speaking terms. You can send a single impulse through both now.')
  }
  if(id==='turn'){c.mark('third','Heard a third person speak');c.give('wakingGlove');c.xp('lore',2)}
  if(id==='trick'){c.mark('gone','Made an audience disappear');c.xp('guile',2)}
}

// The hand learns the last 48 voluntary impulses, even the ones you undo.
// No listener runs elsewhere. The pursuit reads the same short string.
function remember(f,i){f.habits=(f.habits+i).slice(-48)}
function stroke(f,v,d,mode){
  const before=f.pos,after=slide(before,v,d,mode)
  const log=[]
  for(let i=v;i<after.length;i+=4)if(after[i]!==before[i])
    log.push(line(f,i,after[i])+' '+word(f,i,after[i])[2])
  if(!log.length)return ''
  f.past.push([before,letters(f)[v]+compass[d],mode])
  if(f.past.length>48)f.past.shift()
  f.steps++;f.pos=after;remember(f,v)
  return log.join('\n\n')
}
function write(c,text){
  const f=c.f,list=script(text)
  if(!list.length||list.length>24){c.log('Give between one and twenty-four moves.');return}
  const logs=[]
  for(const s of list){
    const v=letters(f).indexOf(s[0]),d=compass.indexOf(s[1])
    if(s.length!==2||v<0||d<0){logs.push('Stopped before “'+s+'”. Use '+letters(f)+' then NESW.');break}
    const t=stroke(f,v,d,f.mode)
    if(!t){logs.push('Stopped before '+s+'. No room to move.');break}
    logs.push(t)
  }
  c.log(logs.join('\n\n'))
}
const modes={
  '':['Full slides','Ordinary rules. Both move in a duet.',()=>true],
  step:['One square at a time','Shorten each slide to one square. Three undertones, seven-league boots, a gull feather of sleep or Speed 2.',c=>c.done('waking:ear')||c.state.bag.knStep||c.state.bag.dmWing||c.trait('speed')>=2],
  hand:['Hold the face still','Move only Hush. A pin of an absent door, Long Petal, or Craft 3.',c=>c.state.bag.dmHinge||c.state.bag.knSteel||c.rank('craft')>=3],
  face:['Hold the hand still','Move only Rye, still mirrored. A pin of an absent door, Long Petal, or Craft 3.',c=>c.state.bag.dmHinge||c.state.bag.knSteel||c.rank('craft')>=3]
}
function guide(c,path){
  const f=c.f,seq=script(path)
  let pos=starts[f.side]
  for(const s of seq){
    const v=letters(f).indexOf(s[0]),d=compass.indexOf(s[1])
    if(match(f.pos,pos)){
      c.log('From here try '+pairName(f,v)+' '+directions[d].toLowerCase()+' ('+s+'). Use full slides.');return
    }
    pos=slide(pos,v,d)
  }
  c.log('I don’t recognise this line. Try going back a move or two. From the start, in full slides: '+path+'.')
}
export function mind(c,add){
  const f=c.f,p=pieces[f.play],s=letters(f)
  const free={hours:0}
  if(match(f.pos,p.goal))add('listen','Let the impulse through',{...free,hint:extra(f,p)?'Hear both voices.':'Hear the memory. Revisit for other lines.'},()=>listen(c))
  if(!f.tools)for(let v=0;v<4;v++){
    for(let d=0;d<4;d++){
      const positions=slide(f.pos,v,d,f.mode),log=[],label=[]
      for(let i=v;i<positions.length;i+=4)if(positions[i]!==f.pos[i]){
        label.push(word(f,i,positions[i])[0]);log.push(phrase(f,i,positions[i]))
      }
      if(!label.length)continue
      const code=s[v]+compass[d],yes=match(positions,p.goal)
      add(code,code+' · '+directions[d]+' → '+label.join(' / ')+(yes?' ✓':''),{
        ...free,group:pairName(f,v),hint:log.join(' · ')+(f.side===2?' · The face mirrors east and west.':'')
      },()=>c.log(stroke(f,v,d,f.mode)))
    }
  }
  const group='In the nerves',opt={...free,group}
  if(f.past.length)add('undo','Undo '+f.past.at(-1)[1],{...opt,hint:'Up to 48 slides. The knight still remembers choosing the verb.'},()=>{
    f.pos=f.past.pop()[0];f.steps--;c.log(poem(f))
  })
  if(f.steps)add('reset','Restore the opening lines',opt,()=>{
    start(f,f.play);c.log('The lemon is in the air again. Full slides.')
  })
  add('sequence','Write a series of moves',{...opt,hint:'Separate with spaces. Use a verb initial ('+s+') then N E S W. Stops at a blocked move.',input:{label:'Up to 24 moves, e.g. '+(f.side===1?'FN SW':'TS GW'),initial:'',limit:96}},t=>write(c,t))
  add('tools',f.tools?'Back to the moves':'Change slide rules',{...opt,hint:'Use a knack or an object without spending it.'},()=>{
    f.tools=!f.tools;c.log((modes[f.mode]||modes[''])[0]+'.')
  })
  if(f.tools)for(const [k,[label,hint,can]] of Object.entries(modes)){
    if(f.side!==2&&(k==='face'||k==='hand'))continue
    add('mode'+k,label,{...free,group:'Slide rules',hint,disabled:!can(c)?'Needs the knack or item.':''},()=>{
      f.mode=k;f.tools=false;c.log(label+'. Your positions hold.')
    })
  }
  if(!match(f.pos,p.goal))add('nudge','Ask for the next move',opt,()=>guide(c,p.path))
  if(p.extra&&!extra(f,p))add('deep','Ask about the undertone',opt,()=>guide(c,p.deep))
  add('pause','Return to the lemon stall',{...opt,hint:'Pause the current poem. Starting another replaces the position.'},()=>{
    c.move('wakingStall');c.log('You let go of the knuckle. The pressure of it stays in the palm.')
  })
}

export function lessons(c,add){
  const f=c.f,stage=opened(f)
  if(f.play)add('resume','Resume '+pieces[f.play].title,{hours:0},()=>{
    c.move('wakingMind');c.log('A catch at the back of the mouth. Your line is still there.')
  })
  if(f.solved.sour)add('archive',f.archive?'Back to the square':'Revisit a memory',{hours:0,hint:'Repeat, read, or try for an undertone. '+Object.keys(f.under).length+' of 12 heard.'},()=>{
    f.archive=!f.archive;f.read='';c.log(f.archive?'Each memory leaves a shallow cut in the palm.':'You fold the fingers down.')
  })
  if(f.archive&&f.read){
    const id=f.read,p=pieces[id]
    add('read','Read '+p.title,{hours:0},()=>c.log(f.verses[id]+'\n\n'+p.tell+(f.under[id]?'\n\n'+p.below:'')))
    add('restart','Play again',{hours:0,hint:'Replaces any paused position.'},()=>{
      start(f,id);c.move('wakingMind');c.log(p.call)
    })
    add('browse','Back to memories',{hours:0},()=>{f.read='';c.log('You trace another line.')})
    return
  }
  for(const id of available(f)){
    const p=pieces[id],done=!!f.solved[id]
    if(done!==f.archive||(!done&&id===f.play))continue
    add('try'+id,p.title+(done&&f.under[id]?' ✓':''),{
      hours:0,group:done?['Palm','Mouth','Together'][p.side]:stageName[stage],
      hint:done?'Best '+f.solved[id]+(p.extra&&!f.under[id]?' · Undertone unheard.':''):f.play?'Replaces your paused position.':p.side===2?'Move the hand and the face together.':'Slip into the knight’s unconscious.'
    },()=>{
      if(done){f.read=id;c.log(f.verses[id]);return}
      start(f,id);c.move('wakingMind');c.log(p.call)
    })
  }
}
