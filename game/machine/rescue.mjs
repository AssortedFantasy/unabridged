import {flat,fold,diagram,letter,corridors,choices} from './paper.mjs'
import {tickets} from './tickets.mjs'

const portName={'+':'roof','-':'floor','=':'both','.':'sealed'}
const key=k=>k>0?'over'+k:'under'+-k
const arrange=(t,path)=>path.reduce(fold,flat(t.rooms.length))
const channels=lines=>lines.filter(l=>l.length>1).map(l=>l.split('').join('–')).join(' · ')||'none'
const display=g=>g[0]==='^'?g[1]+' on top':g[0]==='_'?g[1]+' at bottom':
  g.includes('!')?g.replace('!',' apart from '):g.includes('=')?g.replace('=',' touching '):g.split('').join(' → ')

function satisfies(g,strip,lines){
  if(g[0]==='^'||g[0]==='_')return strip.some(col=>letter(col.at(g[0]==='^'?-1:0))===g[1])
  if(g[1]==='!')return !lines.some(l=>l.includes(g[0])&&l.includes(g[2]))
  if(g[1]==='=')return lines.some(l=>l.includes(g[0]+g[2])||l.includes(g[2]+g[0]))
  return lines.some(line=>{
    const where=[...g].map(x=>line.indexOf(x))
    return !where.includes(-1)&&[1,-1].some(d=>where.every((x,i)=>!i||(x-where[i-1])*d>0))
  })
}
export function status(t,strip){
  const lines=corridors(strip,t.ports), goal=g=>satisfies(g,strip,lines)
  const missing=t.goals.filter(g=>!goal(g))
  return {lines,missing,ready:!missing.length,extra:goal(t.extra),
    goals:t.goals.map(g=>(goal(g)?'✓ ':'○ ')+display(g)).join(' · ')}
}

export function inspect(c){
  const f=c.f
  if(!f.table)return f.saved.length?
    'The laundress pegs the next few inches of wet tape to the line. “You could pull on it for a lifetime.” Choose a rescue or recover property. '+f.saved.length+' of 8 cabins open.':
    'A strip of four rooms as thin as your breath lies flat on the table. The woman in the first room is very much alive.'
  const {i,path,help}=f.table,t=tickets[i],strip=arrange(t,path),s=status(t,strip)
  return [t.title+'  ·  '+t.story,
    t.rooms.map((r,j)=>letter(j+1)+' '+r+' ('+portName[t.ports[j]]+')').join(' · '),
    'Stacks read bottom to top. Arrows point to roofs. Fold numbers name the gap after that column.\n'+diagram(strip),
    'Open passages: '+channels(s.lines)+'.\n'+s.goals+'\n'+(s.extra?'✓ ':'○ ')+'Property: '+display(t.extra),
    help?'Chalk line: '+t.plan.map(k=>(k>0?'over ':'under ')+Math.abs(k)).join(' then ')+'. Numbers name the crease after that column.':t.tip
  ].join('\n\n')
}

function helpText(c){
  c.log('Fold at a gap between columns. The shorter flap turns over as a unit, including its stacks. On a tie, the left half turns. “Over” lays it on top. “Under” slips it below.\n\nWhen two hatches touch they make a passage. A room with both hatches can join two others. Read each passage either way. A → C → D means in that order, with other rooms allowed in between. Touching needs an open passage with nothing between. Apart means no passage connects them.\n\nOnly the final arrangement matters. Rescue everyone in this strip at once. You can go back for property. For a full solution use the chalk line.')
}
function release(c,i,t,extra){
  const f=c.f
  if(!f.saved.includes(i)){
    f.saved.push(i)
    c.give('coin',4);c.xp('craft',2)
    c.log(t.saved+' The laundress pays four pennies.')
    c.mark('room'+i,'Lifted '+t.person+' out of the wash')
    if(i===0){
      c.log('“Put me back,” says Sen. “I’m the pilot.” She points through the wall to a black line cutting the water. You have to kneel and turn your head sideways to see the ship.')
      c.mark('pilot','Found a pilot in the hospital linen')
    }
    if(f.saved.length===2)c.log('Sen can fly now. Take the stairs to the drying loft. There is a star caught in the drain.')
    if(f.saved.length===8){
      c.give('machineSleeve')
      c.mark('all','Eight empty rooms on the line')
      c.log('The empty tape curls round your arm. Grandmother calls it a sleeve and shows you where to put the elbow. A small universe of warm, flexible emptiness between you and the world.')
    }
  }
  if(extra&&!f.extra.includes(i)){
    f.extra.push(i)
    c.log(t.property)
    c.xp('heart',1)
    if(f.extra.length===3){
      c.give('machinePeg')
      c.log('Sen hangs a heavy peg from your ear. It can grip the horizon. Take it to the drying loft for a second chance at a bad turn.')
    }
    if(f.extra.length===8){
      c.mark('found','Even the last little thing')
      c.log('Everything accounted for. In the drain under the wringer is a flat white disc. You and the laundress drop it into a glass of water. The full moon floats to the top. You have to let most of it out through the roof.')
      c.give('gem',2)
    }
  }
  f.table=null
}

export function wringer(c,add){
  const f=c.f
  if(!f.table){
    tickets.forEach((t,i)=>{
      if(i&&!f.saved.length)return
      const replay=f.extra.includes(i),property=f.saved.includes(i)
      add('ticket'+i,t.title+' · '+t.person,{
        hours:0,group:replay?'Recovered':property?'Lost property':'In the wash',
        hint:t.rooms.length+' rooms. '+(replay?'Practise again.':property?'Reach the property goal as well.':t.story)
      },()=>{
        f.table={i,path:[],help:false}
        c.log('The foot descends. '+t.tip)
      })
    })
    return
  }
  const b=f.table,{i,path}=b,t=tickets[i],strip=arrange(t,path),s=status(t,strip)
  const practice=f.extra.includes(i), needs=f.saved.includes(i)&&!practice
  const disabled=!s.ready?'Need '+s.missing.map(display).join(', '):needs&&!s.extra?'Also recover the property.':''
  const quick={hours:0,group:'Wringer'}
  add('release',practice?'Finish practice':needs?'Retrieve property':'Wind them out'+(s.extra?' with property':''),{
    ...quick,disabled,hours:practice?0:1,hint:practice?'No further pay.':needs?'Recover their missing effects.':'Four coin. Recover missed property on a later attempt.'
  },()=>{
    if(practice){f.table=null;c.log('Smooth as a bedsheet.')}
    else release(c,i,t,s.extra)
  })
  if(path.length){
    add('undo','Undo fold',quick,()=>{path.pop();c.log('One crease lifts.')})
    add('flat','Lay the strip flat',quick,()=>{b.path=[];c.log('The rooms spring apart.')})
  }
  add('put','Roll up this strip',quick,()=>{f.table=null;c.log('The laundress squeezes out the creases. The strip can wait.')})
  add('rules','How to read the strip',quick,()=>helpText(c))
  if(!b.help)add('chalk','Show a solution in chalk',{...quick,hint:'Reveals all steps for this strip including property.'},()=>{
    b.help=true;c.log('Start from flat. Chalk numbers count gaps from the left, afresh after every fold.')
  })
  for(const q of choices(strip)){
    const next=status(t,q.next),hit=next.ready&&(!needs||next.extra)
    const guide=b.help&&path.every((k,j)=>k===t.plan[j])&&key(t.plan[path.length])===q.id
    add(q.id,q.label+(guide?' · chalk':'')+(hit?' · ready':''),{
      hours:0,group:q.group,hint:'Passages: '+channels(next.lines)+'. '+(next.ready?'Rescue ready.':'Need '+next.missing.map(display).join(', ')+'.')+(next.extra?' Property linked.':'')
    },()=>{
      path.push(q.seam)
      c.log('Passages: '+channels(next.lines)+'. '+(hit?'The wringer will take it.':q.next.length===1?'No creases left. Undo or lay it flat.':'The needle waits.'))
    })
  }
}
