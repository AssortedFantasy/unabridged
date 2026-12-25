// One local intervention, by reputation, proof of trade or a personal
// visit. Effects that alter later watches live in watch.capacity/conclude
// so the forecast includes their impact. Lost groups are never targeted.
import {places,allies} from './calls.mjs'
import {sky,label,active,labour,endIfClear} from './watch.mjs'

const first=r=>active(r).find(p=>p.id===r.priority)||active(r)[0]
const six=r=>{r.cover=6-r.turn}
function reach(r,p,stage){
  p.place=Math.max(p.place,stage)
  return label(r,p)
}
function press(r,amount){
  // Here deliveries can move a party through two or even three posts.
  return amount.flatMap((n,s)=>labour(r,s,n)).join(' ')
}
const feats={
  green:['knBell','Call the fair to the ropes','Advance everyone already found by one post.',(c,r)=>{
    const names=active(r).filter(p=>p.place>0).map(p=>reach(r,p,p.place+1))
    return 'From every booth someone runs with a length of rope. For a moment the wreckage is perfectly still. Then as one they lift. Through the gap — '+names.join(', ')+'.'
  },r=>active(r).some(p=>p.place>0)?'':'Find someone first'],
  fen:['fenBoat','Open the spill channel','Find all the missing. The search team can be reassigned.',(c,r)=>{
    const found=active(r).filter(p=>!p.place)
    const news=found.map(p=>reach(r,p,1)+' · '+places.fen.find[p.id])
    return 'A flood of white water strips the clay off the islands and shows the people waving on the brick piers.\n\n'+news.join('\n')
  },r=>active(r).some(p=>!p.place)?'':'Everyone located'],
  free:['silkFlag','Drop a bolt of silk','Bring the priority group straight to safety from any post.',(c,r)=>{
    const name=reach(r,first(r),3)
    return 'The bolt unwinds from the roof down into the alley. Every hand in the street takes hold of an edge. Someone shouts, “Jump.” The cloth holds. Safe — '+name+'.'
  }],
  court:['barRibbon','Order a pause at the gate','Cancel the next round of injuries. The last watch still ends the operation.',(c,r)=>{
    r.stay=2*Math.ceil((r.turn+1)/2)
    return 'The crowd is deaf to the judge’s order till a girl at the back puts it to a tune. A thousand people take a step to the right. No exposure at watch '+r.stay+'.'
  }],
  under:['belowBell','Borrow a diving bell','Add 3 Carry every remaining watch.',(c,r)=>{
    r.bell=true
    return 'An empty bell will hold enough air for a short passage. Nobody has to swim any more. On the way down it makes a small clear sound as it passes the lip.'
  }],
  steppe:['nomadMap','Dig into the second spring','Clear all injuries, even among the missing. Add 5 Shelter.',(c,r)=>{
    for(const p of active(r))p.hit=0
    return 'The old spring runs just below the skin of the ground. It takes a dozen feet on the hide to draw the water up. All through the camp it rises in clear little pools. '+labour(r,2,5).join(' ')
  }],
  frost:['winterFlame','Light the field beacons','Prevent weather penalties and fatigue until everyone is in.',(c,r)=>{
    six(r);r.warm=true
    return 'Every fire on the shore has a twin out on the ice. The workers take a cup of something hot each time they pass. Light to light it’s only a short walk.'
  }],
  sky:['kiteHarness','Ride the lift of the cable','Put 3 plus the next wind strength into both Search and Carry.',(c,r)=>{
    const n=sky(c,r).w.wind+3
    return 'When the rope goes tight you pull the line in. You let the wind take it further each time the car swings. +'+n+' to both posts. '+press(r,[n,n])
  }],
  brass:['fireKey','Close all three shifts','End the street danger. Moulders reinforce all three posts immediately by 4.',(c,r)=>{
    r.shored=true
    return 'The whistles stop. For several seconds you can hear the birds on the windowsills. Then hundreds of people come through the gates, roughly in order of how quickly they can run. '+press(r,[4,4,4])
  }],
  jade:['reefScion','Tie the roots together','Advance every group sharing the priority group’s post.',(c,r)=>{
    const s=first(r).place,names=active(r).filter(p=>p.place===s).map(p=>reach(r,p,s+1))
    return 'The threads are alive in your hands, reaching under the water for each other. The new raft moves as one. Together — '+names.join(', ')+'.'
  }],
  ink:['pressCard','Print a notice for yesterday','Move the priority group forward two posts and clear their injury.',(c,r)=>{
    const p=first(r);p.hit=0
    return 'The tide is going the right way. You press the inked block into wet sand. There’s your message on the wall of the missing street, turning a party back just in time. '+reach(r,p,Math.min(3,p.place+2))+'.'
  }],
  orchard:['kinWheel','Work through an extra season','Apply the last watch’s work once again, in forward order with no passage of world time.',(c,r)=>{
    const n=r.previous
    return 'You step into an afternoon between one hour and the next. The men on the ladder don’t even have to turn round. '+n.join('/')+' extra work. '+press(r,n)
  },r=>r.previous?'':'Complete one watch'],
  rim:['wheelPass','Hoist every district flag','All rebuilt districts send help. Each sends 2 work to its regular post, plus 1 if all were saved there.',(c,r)=>{
    const n=[0,0,0]
    for(const a of Object.values(c.f.calls))if(a.scheme)n[places[a.at].support]+=2+Number(a.safe===4)
    return 'The first boat to answer is a little fishing smack, racing across the cobbles with all sail up. As you watch, flag after flag goes up over the roofs of the town. '+n.join('/')+' extra work. '+press(r,n)
  }],
}
export function intervention(c,add,r){
  if(r.special)return
  const [id,title,hint,perform,blocked]=feats[r.at]
  const site=places[r.at],allied=allies(c,r.at).length>0,proof=c.state.bag[id],qualified=c.at===r.at&&c.rank(site.skill)>=5
  const item=c.items[id]?.name
  add('special',title,{hours:0,group:'Local help',
    disabled:allied||proof||qualified?blocked?.(r)||'':'A local ally'+(item?', '+item:'')+' or '+site.skill+' 5 on site',
    hint:hint+' Once. '+(allied?'Your local allies can organise it.':proof?'Show '+item+' and keep it.':'')},()=>{
    r.special=true
    if(c.at===r.at)r.visited=true
    const message=perform(c,r)
    r.messages.push(message);c.log(message)
    c.mark('help'+r.at,title+' at '+c.place(r.at).name)
    endIfClear(c,r)
  })
}
