import {chain,name,fingers,bodies,title,bad,intent,line,preview,resolve} from './hand.mjs'
import {sceneBoard} from './wards.mjs'

export const slots=f=>3+Number(f.pin)+Number(f.glove)
export function grip(f){
  return 'Fitted '+f.hand.length+'/'+slots(f)+' · '+chain(f.hand)
}
const modes=['First','Second','Third']
const dogs=['Brass','Pepper']
const brief=k=>fingers[k][1]
export function edit(c,add){
  const f=c.f,h=f.hand,cap=slots(f)
  const action=(id,label,group,hint,apply)=>add(id,label,{group,hint,hours:0},()=>{
    apply();c.log(grip(f)+'.')
  })
  const group='Fingers in firing order'
  action('back','Finish fitting',group,'Return to the lane or bench.',()=>{f.menu=''})
  if(h.length){
    for(const [i,k] of h.entries())action('cut'+i,'Remove '+(i+1)+' · '+name(k),group,brief(k),()=>h.splice(i,1))
    action('clear','Remove all fingers',group,'Keep all patterns.',()=>{f.hand=[]})
    if(h.length>1)action('rotate','Move the last finger to the front',group,chain([h.at(-1),...h.slice(0,-1)]),()=>h.unshift(h.pop()))
  }
  if(h.length<cap){
    const repeat=c.done('reliquary:pay')&&!f.run?.box&&new Set(h).size===h.length
    for(const [i,k] of [...new Set(f.known)].filter(k=>repeat||!h.includes(k)||h.filter(x=>x===k).length<f.known.filter(x=>x===k).length).entries()){
      action('fit'+k,'Add '+name(k),'Fit next · tray '+(1+Math.floor(i/7)),brief(k),()=>h.push(k))
    }
  }
  for(const [i,m] of modes.entries()){
    const old=f.molds[i],group='Keep a grip'
    if(old&&chain(h)!==chain(old))action('load'+i,'Use '+chain(old),group,m+' mould.',()=>{f.hand=old.slice()})
    if(h.length&&(!old||chain(h)!==chain(old)))action('save'+i,(old?'Replace ':'Save ')+m.toLowerCase()+' mould',group,old?chain(old):'Keep this grip for later.',()=>{f.molds[i]=h.slice()})
  }
}
export function setGrip(c,add){
  add('edit','Fit relic fingers',{hours:0,hint:grip(c.f)+'. Free, even under fire.',group:'Left hand'},()=>{
    c.f.menu='edit';c.log('The joints click out on little brass springs.')
  })
  for(const [i,h] of c.f.molds.entries())if(h&&chain(h)!==chain(c.f.hand)){
    add('grip'+i,'Wear '+chain(h),{hours:0,hint:modes[i]+' mould.',group:'Left hand'},()=>{
      c.f.hand=h.slice();c.log(grip(c.f)+'.')
    })
  }
}
export function desk(f){
  return ['A shot starts at your space, facing left or right. Each finger works where the last one stopped. Everything in the lane counts as a body. Hot at 3 or more. Fire adds 1 heat plus finger costs. You may leave joints empty.',
    grip(f),...f.hand.map(k=>name(k)+' · '+brief(k))].join('\n\n')
}
export function battleText(f){
  const b=f.b
  const lead=[sceneBoard(b),line(b),'Lane 1–11 · '+grip(f)+' · Heat '+b.heat+(b.heat>=3?' (vent before firing)':'/3')]
  if(b.dogs)lead.push('Shoot from '+(dogs[b.aim]||'your own hand')+' · '+b.dogs.map((p,i)=>dogs[i]+' at '+p.x+(p.cargo?' carrying '+title(p.cargo):'')).join(' · '))
  if(b.seal)lead.push(b.taken?'Statement secured. Break the remaining sentries.':b.a.some(v=>v.witness)?'For a statement, leave the named arm at 1–3 shell within two spaces of you. Stand on the seal at '+b.seal+' to sign at any distance with up to 6 shell.':'Witness broken. You can still win this hearing.')
  if(f.menu==='edit')return [lead[0],lead[1],desk(f)].join('\n\n')
  if(f.menu==='see'){
    lead.push('After your move, bodies act from the list below in order. They choose their targets then. Vents hit for 3 on even turns. Entering a mine inflicts 4, plus 2 on neighbours. Step or run to vent 2. Brace absorbs 2 and vents all heat. The kiln costs 4 per turn after the limit, through shields.')
    if(b.dogs)lead.push('Dogs run 2 along the rafters after each turn, bouncing off end walls. Choose one to fire from its position. Joint always starts again from you. A dog over a bed can lift it to safety. Bolt Street dogs can move powder and tills too. With a living hinge, send a stretcher through a dog door once per lane between spaces 3 and 9.')
    for(const k of new Set(b.a.slice(1).map(a=>a.k)))lead.push(bodies[k][0]+' · '+bodies[k][3])
    for(const k of new Set(b.a.flatMap(a=>a.hand||[])))lead.push(name(k)+' · '+brief(k))
  }else{
    lead.push(b.a.slice(1).filter(a=>bad(a)||a.k==='ally').map(a=>title(a)+' '+a.x+' '+intent(a,b)).join(' · ')+
      (b.vents.length&&b.turn%2?' · Vents burn now!':''))
    if(b.a.some(a=>a.k==='cart'))lead.push('Get the stretcher to 11. Stand clear of the rails. Its shell carries over.')
    else if(!f.first)lead.push('Break the sentries. Try firing right. Numbers are positions, then shell left. Missing spaces are empty. The hints predict the whole turn.')
    else lead.push('Break every sentry. Save beds intact.'+(b.a.some(a=>a.k==='pot')?' Break the till for 2 slip or pick it from next door for 6 coin.':''))
  }
  return lead.filter(Boolean).join('\n\n')
}

// Use short labels even for a large hand. Hints show the actual consequences of
// firing, including a mirror enemy using the same sequence back at the player.
export function battle(c,add,finish){
  const f=c.f,b=f.b,you=b.a[0]
  if(f.menu==='see'){
    add('back','Return to the lane',{hours:0},()=>{f.menu='';c.log('Ready.')})
    return
  }
  const addMove=(id,label,group='In the lane',disabled='')=>{
    let after=disabled?null:resolve(b,id,f.hand)
    if(id==='coast'){
      // An empty track can mean ten identical braces. Stop at the first
      // obstruction (including your own body). Show final costs before departure.
      after=resolve(b,'brace',f.hand)
      while(!after.win&&!after.fail){
        const next=after.a.find(a=>a.k==='cart').x+1
        if(after.a.some(a=>a.x===next))break
        after=resolve(after,'brace',f.hand)
      }
      label+=' · '+(after.turn-b.turn)+' turns'
    }
    add(id,label,{hours:0,group,disabled,hint:after?preview(b,after)+' · '+line(after):''},()=>{
      f.b=after
      c.log([label+'.',...after.events,preview(b,after)+'.'].join(' '))
      if(after.fail||after.win)finish(c)
    })
  }
  const cart=b.a.find(a=>a.k==='cart')
  const witness=b.a.find(a=>a.witness)
  if(witness){
    const ready=you.x===b.seal?witness.h<=6:witness.h<=3&&Math.abs(witness.x-you.x)<=2
    addMove('statement','Take '+witness.witness+'’s statement','In the lane',ready?'':'Within two spaces at 1–3 shell, or stand at '+b.seal+' for 1–6.')
  }
  if(cart&&!b.a.some(bad)&&!b.a.some(a=>a.x===cart.x+1))addMove('coast','Brace until the stretcher stops')
  for(const [d,label,sign] of [['R','right',1],['L','left',-1]]){
    const x=you.x+sign
    addMove('fire'+d,'Fire '+label,'In the lane',you.pinned?'Pinned for one turn.':b.heat>=3?'Too hot. Move or brace.':!f.hand.length?'Fit fingers first.':'')
    if(x<1||x>11)continue
    const other=b.a.find(a=>a.x===x)
    if(other){
      if(other.k==='pot')addMove('pick'+d,'Pick the till on the '+label+' · 6 coin')
      if(!bad(other))addMove('swap'+d,'Trade places with '+title(other)+' on '+label)
      addMove('jab'+d,'Punch '+label+' · hit 2, push 1')
    }
    else{
      addMove('step'+d,'Step '+label)
      if(x>1&&x<11&&!b.a.some(a=>a.x===x+sign))addMove('run'+d,'Run '+label+' up to 3')
    }
  }
  addMove('brace','Brace · block 2 and cool fully')
  if(b.dogs){
    const group='Whistles'
    const aim=(i,label)=>add('aim'+(i+1),label,{hours:0,group,hint:'Change the origin of your shots until you switch again.'},()=>{
      b.aim=i;c.log(label+'.')
    })
    if(b.aim>=0)aim(-1,'Aim from your hand')
    for(const [i,dog] of b.dogs.entries()){
      const target=b.a.find(a=>a.x===dog.x),who=dogs[i]
      if(b.aim!==i)aim(i,'Aim from '+who+' at '+dog.x)
      if(target&&!dog.cargo&&(target.k==='bed'||b.trained&&['jar','pot'].includes(target.k)))addMove('dogLift'+i,who+' · lift '+title(target),group)
      if(!target&&dog.cargo)addMove('dogDrop'+i,who+' · drop '+title(dog.cargo)+' at '+dog.x,group)
      if(!target&&cart&&b.hinge&&dog.x>=3&&dog.x<=9)addMove('dogGate'+i,'Send the stretcher to '+dog.x+' through '+who+'’s door',group)
    }
  }
  setGrip(c,add)
  add('see','Read bodies and floor hazards',{hours:0,group:'Left hand'},()=>{f.menu='see';c.log('Nell puts her cheek to the inspection window.')})
}
