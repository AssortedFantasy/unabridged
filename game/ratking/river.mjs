import {names} from './gauntlet.mjs'
import {ports,wordAt,words,captains,vista,tides,cell,crawl,memories,ready,spoken,hasLine,docked,nextPort,dangers,neighbours,
  canChop,launch,current,tide,advance,gate} from './vessels.mjs'
import {speechScene,assembly} from './sentences.mjs'

const location=(d,b)=>ports[b.p]+(b.w<0?'':' carrying '+words[b.w])+(b.done?' (ordered)':'')
const afloat=(d,w)=>d.boats.some(b=>b.w===w)
const wordList=f=>words.filter((w,i)=>f.lex[i]&&(i<3?f.speech[i]<0:!f.speech.includes(i))).join(', ')||'none'
const boon=(f,d)=>captains[d.cap]+(d.used?' Spent.':'')
const works=(f,p)=>docked(f,p)?' · safe quay':''
function forecast(f,p,moor){
  const end=nextPort(f,p,moor),hurt=dangers(f,end)
  return (end===p?'Stay at ':'Drift to ')+ports[end]+(hurt?' · lose '+hurt+' hull':'')
}
function chart(f){
  const d=f.deep
  return ports.map((name,p)=>{
    const w=wordAt[p],mark=w<0?'':f.lex[w]?' · delivered':afloat(d,w)?' · afloat':' · '+words[w]
    return name+works(f,p)+mark+' → '+neighbours(f,p).map(i=>ports[i]).join(', ')
  }).join('\n')+'\n\nRed pushes down, blue pushes up. A move can end one port farther along. Port jobs and paid anchoring hold you still. Acid costs one hull outside quays unless the old alphabet is law. The white cell costs one hull per boat at its destination, even at a quay.\n\nNext pulses · '+Array.from({length:6},(_,i)=>tides[(d.round+i)%6]+' / '+ports[crawl[(d.round+d.offset+i)%crawl.length]]).join(' › ')
}
export function seaScene(c){
  const f=c.f,d=f.deep
  if(!d){
    if(f.page==='speak')return speechScene(f)
    if(f.page!=='well')return
    return [
      'The giant is alive. His name is Wick. Inside his ribs six words have gone astray. Bring a verb and a noun to the Heart to give him one sentence. Each word can only be spoken once.',
      'Verbs · CARRY at the Quarry, OPEN in the Orchard, FORGET at the Ear. Nouns · MYSELF at the Lung, THE KING in the Fist, THE SHORE on the Beach.',
      'The Heart holds · '+wordList(f)+'. Sentences spoken · '+spoken(f)+'/3.',
      'The chair captains your boat. '+captains[f.seat[0]]+' Rearrange the braid upstairs to change captain. Nine rations and 3 hull before bonuses. One order per boat, then pulse and eat. At zero rations or hull loose cargo returns. Quays and deliveries stand.',
      [f.pack?'Spare food packed.':'',f.lumber?'Extra timber packed.':''].filter(Boolean).join(' '),
    ].filter(Boolean).join('\n\n')
  }
  const b=current(d),p=b.p
  const heading=d.food+' rations · '+d.hp+' hull · '+d.wood+' timber. Pulse · '+tide(d)+(d.hush||f.immune?'':' · white cell at '+ports[cell(d)])+'. Next · '+tides[(d.round+1)%6]+'.'
  if(f.page==='chart')return heading+'\n\n'+chart(f)
  return [heading,d.boats.map((h,i)=>(i===d.turn?'Order ':'')+'Boat '+(i+1)+' · '+location(d,h)+(h.done?' → '+forecast(f,h.p,h.moored):'')).join('\n'),
    vista[p]+(docked(f,p)?' A quay protects this port from drift and acid.':''),
    'Working or waiting · '+forecast(f,p,true)+'. '+boon(f,d),
    d.food===1?'Last pulse. Deliver now or lose loose cargo.':'',
    f.page==='row'?(hasLine(f,1,5)?'Free anchoring.':'One timber to cancel drift on arrival.'):'',
  ].filter(Boolean).join('\n\n')
}
function quay(c,add,goto){
  const f=c.f
  if(f.page==='speak'){assembly(c,add,goto);return}
  if(f.page!=='well')return
  for(const count of f.laws[4]?[1,2]:[1])add('sail'+count,'Launch '+(count===1?'one boat':'both boats'),{hint:'Captain '+names[f.seat[0]]+'. One word per boat.'},()=>{
    launch(c,count);f.page='';c.log('Five rats remain in the high hall, paying out the long red tape.')
  })
  if(f.lex.some(Boolean))goto('speak',ready(f)?'Give Wick a sentence':'Review Wick’s words')
  if(!f.pack)add('pack','Pack an extra ration',{cost:{bread:1}},()=>{f.pack=true;c.log('Wax paper and string.')})
  if(!f.lumber)add('lumber','Pack an extra timber',{cost:{wood:1}},()=>{f.lumber=true;c.log('A spare spar lies along the gunwale.')})
}
function jobs(c,add){
  const f=c.f,d=f.deep,b=current(d),p=b.p,w=wordAt[p]
  const act=(id,label,hint,disabled,fn)=>add(id,label,{hint,disabled,group:ports[p]},()=>{fn();advance(c)})
  if(w>=0&&!f.lex[w]&&!afloat(d,w)&&b.w<0){
    const hint=w===0?'Cost 1 timber.':w===4&&d.cap!==5?'Cost 2 silver.':'One word per boat. Deliver at the Heart.'
    act('load','Take '+words[w],hint,gate(c,w),()=>{
      if(w===0)d.wood--
      if(w===4&&d.cap!==5)f.cash-=2
      b.w=w;c.log(memories[w])
    })
  }
  if(b.w>=0&&(p===4||d.cap===3&&!d.used))act('land',p===4?'Deliver '+words[b.w]:'Widow · send '+words[b.w],'Bank this word permanently.','',()=>{
    if(p!==4)d.used=true
    f.lex[b.w]=true;c.mark('word'+b.w,'Taught Wick '+words[b.w]);c.xp('lore',1)
    c.log('The schoolmaster writes '+words[b.w]+' on a long black board. Wick whispers it once.'+(ready(f)?' A sentence is ready at the well upstairs.':''));b.w=-1
  })
  if(p===1){
    if(!d.quarry)act('saw','Saw 3 timber','Once per trip.','',()=>{d.wood+=3;d.quarry=true;c.log('Pale shavings drift away.')})
    if(!canChop(c)&&!f.rift)act('axe','Rent a saw for the Beach','Free. Return at the end of this trip.','',()=>{d.axe=true;c.log('One man holds each end to keep the saw from curling up.')})
  }
  if(p===2&&!d.garden)act('harvest','Gather 3 rations','Once per trip.','',()=>{d.garden=true;d.food+=3;c.log('You fill your pockets with little green beans.')})
  if(!docked(f,p)){
    const price=d.cap===2?1:2
    act('build','Build a quay · '+price+' timber','Permanent protection from drift and acid. Both boats benefit.',d.wood<price?'Saw timber at the Quarry.':'',()=>{
      d.wood-=price;f.docks[p]=true;c.log('Grout’s little crew work like ants. By the end of the pulse a line of pilings stands in the water.');c.xp('craft',1)
    })
  }
  for(const [l,r,k] of [[3,5,'cut'],[6,7,'rift']])if(!f[k]&&(p===l||p===r)){
    const price=canChop(c)?1:3
    act(k,'Cut to '+ports[p===l?r:l]+' · '+price+' timber','Permanent passage. A saw, Jun’s axe or Dig 3 reduces cost to one.',d.wood<price?'Saw timber at the Quarry.':'',()=>{
      d.wood-=price;f[k]=true;c.log('The current curls through and brings you a little present from the other side.');c.give('ore');c.xp('craft',2)
    })
  }
}
export function seaActions(c,add,goto){
  const f=c.f,d=f.deep
  if(!d){quay(c,add,goto);return}
  const b=current(d),p=b.p,zero={hours:0}
  if(f.page==='chart'){goto('','Return to the boats');return}
  if(f.page==='return'){
    add('tow','Winch both lines in',zero,()=>{
      f.deep=null;f.page='well';c.log('A long clatter of little chains. The loose words go back downstream. Everything you built or delivered remains.')
    })
    goto('','Keep sailing')
    return
  }
  const row=f.page==='row'
  if(!row)jobs(c,add)
  for(const k of neighbours(f,p)){
    const w=wordAt[k]
    add('to'+k,(row?'Anchor at ':'Sail to ')+ports[k]+(w>=0&&!f.lex[w]&&!afloat(d,w)?' · '+words[w]:''),{group:'Blood vessels',hint:forecast(f,k,row)},()=>{
      if(row&&!hasLine(f,1,5))d.wood--
      b.p=k;c.log('You row for '+ports[k]+'.');advance(c,row)
    })
  }
  if(row){goto('','Save the timber');return}
  add('hold','Wait at '+ports[p],{group:'Blood vessels',hint:forecast(f,p,true)},()=>{c.log('The rope creaks.');advance(c)})
  if((d.wood||hasLine(f,1,5))&&neighbours(f,p).some(k=>nextPort(f,k,false)!==k))goto('row',hasLine(f,1,5)?'Anchor on arrival · free':'Anchor on arrival · 1 timber')
  if(d.boats.length===2&&!d.boats[1-d.turn].done)add('switch','Order the other boat first',zero,()=>{
    d.turn=1-d.turn;c.log('You hail the other crew.')
  })
  if(!d.used&&d.cap===1)add('forge','Slit · misdirect the cell',{...zero,hint:'Move it three stops ahead to '+ports[crawl[(d.round+d.offset+3)%crawl.length]]+'.'},()=>{
    d.offset+=3;d.used=true;c.log('An order signed in red redirects the cell.')
  })
  if(!d.used&&d.cap===4)add('hush','Moth · silence this pulse',zero,()=>{
    d.hush=true;d.used=true;c.log('Moth holds the drumstick still in midair.')
  })
  goto('chart','Read the chart and tide table')
  goto('return','Return to Parliament…')
}


