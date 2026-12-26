// Only an explicit assignment projects a worker into the old loop. Never spend
// a beat or awaken a recorded actor. Two dispatches at most per Sunday, even
// if the traveller stops in the middle to change the shift.
export const staff={
  ro:{
    name:'Ro at eight',time:9,duty:'Soak Accounts before the fire',cab:'Two more coal',at:'free',
    old:'You hear the sound of unfashionable shoes on the stairs. The little cook empties her slop pail over Accounts.',
    send:'She’s had enough of cooking for people who aren’t born yet. There’s a very good pâtisserie under the arcades in Lorn. It has a step just her height.',
    end:'On her first morning she produces a hundredweight of little round cakes with a spoonful of jam in each hollow. The porter swears he can see the end of the world in one of them. She tells him to eat round it.',
    gift:['bread',5],skill:'craft'
  },
  fig:{
    name:'The runner in the glass',time:11,duty:'Sound the roof bell at 11',cab:'Free fast step every odd beat',at:'sky',
    old:'All the windows in the roof open at once and the tongue of the bell comes flying out. The runner in the glass catches it on the rebound.',
    send:'This Fig has never stood on anything that didn’t have an underside. The Blue Stair, with its view right through the moon, is just the thing.',
    end:'Each time the runner takes a step the swifts leave off building and fly along underneath. The shadow of the child goes up to the top of the moon on their backs.',
    gift:['rope',2],skill:'wild'
  },
  ivo:{
    name:'Ivo in the tank',time:11,duty:'Sound the well bell at 11',cab:'One spare line to pass anywhere',at:'under',
    old:'At the bottom of the well a very large trout takes hold of the bell pull in his mouth and gives it two quick tugs.',
    send:'Ivo would like a bigger tank. Specifically, he wants the Lantern Sea. He has put in a tender for the maintenance of the tides.',
    end:'A lamp goes out under the water. To your surprise the jar tilts forward of its own accord and the trout goes over the rim. A long train of bubbles. The lamp comes on.',
    gift:['oil',3],skill:'craft'
  },
  edie:{
    name:'The night nurse',time:13,duty:'Catch Fig at the parapet',cab:'Open barred stops on even beats',at:'still',
    old:'Six stretcher bearers emerge from the glass lift with a sheet pulled taut between them. The entire length of the roof is covered.',
    send:'One of the women in the ward filled in for the nurse when the fever took her. She wants to deliver the rest of the medicine to the eastern bank of Stillwater.',
    end:'Halfway across she realises that people on both banks are waving to her. She spends a long time in the middle of the river deciding which way she wants to go.',
    gift:['herb',5],skill:'heart'
  },
  venn:{
    name:'The junior auditor',time:12,duty:'Hold the inspector until 13',cab:'A siding anywhere on even beats',at:'brass',
    old:'A small red man appears in the pocket of the inspector’s waistcoat and asks to see the receipts for his buttons. The inspection has to wait.',
    send:'The auditor wants to start a printing works. He has heard a rumour about a company in the Ninth Borough that pays in actual money.',
    end:'He toes the heavy pedal on the new press. The sheets come out hot. Across each in great black letters runs the same article of faith. THE DAY BELONGS TO THE PERSON WHO WORKS IT.',
    gift:['ink',3],skill:'guile'
  },
  vera:{
    name:'Vera',time:16,duty:'Flag white if Fig lives',cab:'Both trains may sprint together',at:'spire',
    old:'The guard stands on the very tip of Fig’s finger with a flag the size of a postage stamp. A whistle answers.',
    send:'Vera wants a room in Twelve Towers. A window on the air the houses share. The rent on her old place was a fraction of the thickness of a penny.',
    end:'The ticket office is a slit in a tobacconist’s counter. You pay by putting a coin down edge on. The part Vera takes is so thin it looks like a little smile.',
    gift:['cloth',3],skill:'lore'
  }
}
const staffIds=Object.keys(staff)
export function intervene(c){
  const f=c.f,m=f.monday,s=f.s
  if(!m||!m.orders.length||(s.visits||0)>=2)return
  for(const k of m.orders){
    const a=staff[k]
    if(a.time!==s.t||(s.visits||0)>=2)continue
    if(k==='vera'&&!s.aliveK){c.log('Vera waits at the foot of the stairs for a runner who won’t come.');continue}
    if(k==='fig')s.chimer=11
    if(k==='ivo')s.chimem=11
    if(k==='ro')s.wet=true
    if(k==='edie')s.net=true
    if(k==='venn')s.delay=Math.max(s.delay,13)
    if(k==='vera')s.flag=true
    s.visits=(s.visits||0)+1;c.log('Big Monday · '+a.old)
  }
}
const links={
  fig:f=>f.s.aliveK?'Fig asks the other child for a race. At the end of the first mile both are laughing too hard to breathe.':f.echoes.K?'The runner remembers the words on Ro’s strip but insists on speaking them in a different voice.':'“Don’t ask me to be that child,” the runner tells Ro. “I’ve had quite enough of falling.”',
  ivo:f=>f.s.aliveI?'Ivo peers into the tank. “I always fancied the life.” The trout looks back with exactly the same expression.':'The boy puts a letter to his father up against the glass. Something very like a signature appears in the condensation.',
  edie:f=>f.s.edie?'Edie sits up with her other self through the first night, administering teaspoons of barley water at strict intervals.':'They keep the door of the lift open long after they know nobody else is coming. The nurse gets up to close it at last.',
  venn:f=>f.s.caught?'Under cross examination the inspector admits that his own office cannot account for a single hour of the auditor’s life.':f.s.filed?'The magistrate puts the little man on the witness stand with the aid of a stamp pad.':'The office has denied all knowledge of his service. He wears the letter of denial as a coat.',
  ro:f=>f.s.lost?'Little Sunday is a heap of bricks. Ro lifts one out of the rubble and shows her younger self how to start an oven.':'At the last minute the older cook comes running in her apron, presses a penny into the girl’s palm and begs her not to spend it all on sweets.',
  vera:f=>f.s.cargo==='home'?'Vera has been spending her share of the winter on a book. “I’m on the very last page. I’m saving it.”':'There is a faint ticking in the guard’s breast pocket. She says she has been carrying it for several winters and expects to deliver it any day.'
}
export function staffScene(c){
  const f=c.f,m=f.monday
  const cab=m.cab?staff[m.cab].name:'none'
  const intro='On the footplate — '+cab+'. Choose one worker for future runs. '
  if(!f.end)return intro+'Loan up to two others to Little Sunday. They keep their assignments across restarts. Two visits per day. Orders in force — '+(m.orders.map(k=>staff[k].time+' '+staff[k].name).join(', ')||'none')+'.'
  if(m.passenger)return intro+'Take '+staff[m.passenger].name+' to '+c.place(staff[m.passenger].at).name+' to open a branch. They can still change their mind here.'
  return intro+'After Sunday you can put a worker on a permanent branch instead. Take them to their new town to open a line back here. '+m.lines.length+' open.'
}
export function personnel(c,add){
  const f=c.f,m=f.monday
  for(const k of staffIds){
    const a=staff[k]
    if(!m.runs[k]||m.lines.includes(k)&&m.changed!==k)continue
    const on=m.cab===k,loan=m.orders.includes(k),riding=m.passenger===k
    if(!loan&&!riding)add('cab'+k,(on?'Stand down ':'Hire ')+a.name,{group:'Footplate',hours:0,hint:a.cab+'. '+(on?'Leave the footplate empty.':'Replace any current worker.')},()=>{
      m.cab=on?'':k
      c.log(a.name+(on?' goes back to the waiting room.':' signs on with a mark like yours.'))
    })
    if(!f.end&&!on)add('loan'+k,(loan?'Recall ':'Lend ')+a.name,{hours:0,group:'Little Sunday',hint:a.duty+'. From this beat onward, including later days.',disabled:!loan&&m.orders.length===2?'Recall someone first.':''},()=>{
      if(loan)m.orders=m.orders.filter(v=>v!==k)
      else m.orders.push(k)
      c.log(a.name+(loan?' puts the ticket back in the rack.':' draws a little ring round '+a.time+':00 on the Sunday timetable.'))
    })
    if(f.end&&!on&&!m.passenger&&m.changed!==k)add('invite'+k,'Escort '+a.name+' to '+c.place(a.at).name,{hours:0,hint:a.send,group:'New branch lines'},()=>{
      m.passenger=k;c.log(links[k](f)+' '+a.send)
    })
    if(riding)add('cancelEscort','Cancel the journey',{hours:0},()=>{
      m.passenger='';c.log('You leave the cases in the cloakroom.')
    })
  }
  for(const k of m.lines)add('railTo'+k,'Train to '+c.place(staff[k].at).name,{group:'Branch lines'},()=>{
    c.move(staff[k].at);c.log('The whole country rushes down a narrow strip of glass.')
  })
}
export function branch(c,add){
  const f=c.f,m=f.monday
  if(!m)return
  const k=m.passenger,a=staff[k]
  if(a&&c.at===a.at)add('settleRail','Open a branch with '+a.name,{hours:2,hint:'Permanent. They leave the crew. Ride between here and Big Monday in an hour.'},()=>{
    m.lines.push(k);m.passenger=''
    c.mark('branch','Opened a railway for the other days')
    c.give(...a.gift);c.xp(a.skill,2)
    c.log(a.end+' The first train for Big Monday leaves in five minutes. Your share of the takings is '+a.gift[1]+' '+c.item(a.gift[0]).name+'.')
  })
  if(m.lines.some(k=>staff[k].at===c.at))add('returnRail','Return to Big Monday',{group:'Travel'},()=>{
    c.move('loopHall');c.log('There is a carriage for each day of the week. Your seat is on the step in between.')
  })
}
