// Calls in the Ninth Borough wait for the operator. Open circuits stay
// private unless deliberately bridged. Different routes settle the strike.
const phone={
  wire:['Wire room','Nina','“Three men have come down the flue in the last hour. The fourth is too big to get around the bend. I can hear him trying.”'],
  office:['Head office','Jim','“We are aware that there has been a small stoppage at the wire works. Ask your party to address any complaints to the letter box.”'],
  pie:['Pie shop','Sal','“Oh, I thought it was my sister. I put the pie in the lower oven, it’ll keep. What have they done to the lights?”'],
  lift:['Lift cage','Aubrey','“I can go up or I can go down. I can’t do both. Which way is out?”'],
  bath:['Bath chair','Mother','“They’ve left me in this contraption again. If you’re calling about the strike, I voted for it.”']
}
const names=Object.keys(phone)
const links={
  wireoffice:['Forced the admission','Nina reads the names aloud until Jim stops saying “isolated”. He admits that the flue used to be an exit before they put in the new bend. He knows where the old lever is.','lever'],
  wirepie:['Found the air duct','“Nina, love, shout down it.” Three floors up Sal finds soot settling on the fish pies. “Oh. So I’ve got the other end.”','duct'],
  wirelift:['Counted the floors','“When you see my hands, stop.” Aubrey counts off four levels in the dark. At the fifth somebody raps on the other side of the gate.','floor'],
  wirebath:['Called the vote','Mother has been waiting for this call for forty years. “Out. Everybody out. On full pay.” You hear a great deal of banging in the background and one very small cheer.','vote'],
  officepie:['Found the family','“Jim, get upstairs this instant. I don’t care what your father told you about seeing me. I’ve got your dinner on.” The sound of a bolt being drawn.','stairs'],
  officelift:['Turned the cage','Jim agrees to let Aubrey cross the polished floor of the boardroom with his boots on. “Turn it sideways,” he says. “The cage has a little trolley underneath.”','trolley'],
  officebath:['Served notice','“Read out the terms of my lease,” Mother says. Jim gets to the bit about emergency access. His voice goes very thin.','lease'],
  pielift:['Found a counterweight','Aubrey won’t leave the controls without a relief operator. Sal calculates that sixty pounds of uncooked pastry ought to keep the pedal down nicely.','weight'],
  piebath:['Placed an order','“A steak pie and a jug of this year’s beer, please. Send it down on the chair.” Mother reels off a long account number. Sal starts up the little engine on the rail.','rail'],
  liftbath:['Located the spare key','Aubrey recognises the click of the armrest immediately. He made it. If Mother reaches underneath she will find the key to a very large door.','key']
}
const exits=[
  ['duct','Straighten the flue','lever duct','A sound like a terrible cough. A large man in a white shirt rolls out of the pie oven. Sal has him on his feet and covered in a clean tablecloth before anybody has time to laugh.','Take a set of furnace gloves.'],
  ['cage','Run the cage to the wire room','floor trolley weight','The cage trundles across the boardroom table and tips the directors into the hearth. The workers emerge on the good carpet. Half an hour later the last man follows, carrying the cage.','Open a lift to the Windward Steps.'],
  ['stairs','Open the private staircase','stairs lease','All the way up to the street there are portraits on the walls. Sal takes hers down in passing. “I was nineteen,” she tells Nina. “You should have seen me in that dress.”','Open a private stair to the Lettered Coast.'],
  ['rail','Send down the bath chair','rail key','Mother stands up very carefully on her own two feet. “I want it back,” she says. She waits until everybody is out before she sits down hard on the floor.','Take Mother’s key.']
]
const choose=(a,b)=>names.indexOf(a)<names.indexOf(b)?a+b:b+a
function ready(f,requirements){
  return requirements.split(' ').every(x=>f.lines.includes(x))
}
export function partyScene(c){
  const f=c.f
  if(f.ends.phone)return 'The switchboard is quiet. '+(f.lines.includes('vote')?'The union runs the wire works.':'Jim has kept the works. The new escape plan runs to several pages.')+(f.bell?' Sal has set an extra place for supper.':'')
  return ['All five phones are ringing. Put two people through to each other. Each pair ties up one of '+(f.ears.includes('tank')&&f.ears.includes('box')?'four':'three')+' cords. Pull the cords to try different arrangements. Once you open an exit, the shift is over.',
    f.lines.length?'Connected · '+f.lines.join(', '):'No connections.',
    f.pick?'Holding · '+phone[f.pick][1]:'A red light over each jack.',
    'For full pay include the vote when you open an exit.'].join('\n\n')
}
export function party(c,add){
  const f=c.f,group='Night exchange'
  if(f.ends.phone){
    if(!f.bell&&f.ears.includes('box'))add('supper','Return Sal’s call',{group,hint:'Ask about dinner.'},()=>{
      f.bell=true;c.mark('sisters','Kept a dinner appointment after three centuries')
      c.log('For three minutes they talk about the pie. Then they move on to the neighbours. Sal has aged by an evening, her sister by the life of a small star. Their voices are precisely alike.')
      c.give('bread',4)
    })
    return
  }
  const capacity=f.ears.includes('tank')&&f.ears.includes('box')?4:3
  if(f.lines.length<capacity)for(const k of names){
    const [name,who,words]=phone[k]
    if(!f.pick)add('call'+k,name+' · '+who,{group,hours:0,hint:'Answer and hold.'},()=>{f.pick=k;c.log(words)})
    else if(f.pick!==k){
      const [headline,report,flag]=links[choose(f.pick,k)]
      if(!f.lines.includes(flag))add('join'+k,'Put through to '+who,{group,hours:0,hint:headline+' · '+flag},()=>{
        f.pick='';f.lines.push(flag);c.log(report)
      })
    }
  }
  if(f.pick)add('hang','Hang up',{group,hours:0},()=>{f.pick='';c.log('The red light comes back on.')})
  if(f.lines.length)add('pull','Pull all the cords',{group,hours:0},()=>{f.lines=[];f.pick='';c.log('They all call back. This time you are ready.')})
  for(const [key,title,req,text,gift] of exits)add('open'+key,title,{group:'End the shift',disabled:ready(f,req)?'':'Connect '+req.split(' ').join(' + ')+'.',hint:'Permanent. '+gift+(f.lines.includes('vote')?' Full pay and worker control.':' Jim keeps the works.')},()=>{
    f.ends.phone=key;f.pick='';c.mark('switch','Emptied the wire works by telephone')
    c.log(text)
    if(f.lines.includes('vote')){
      c.give('coin',12);c.mark('union','Won full pay and control of the wire works')
      c.log('Mother signs the transfer papers with an X as big as a cabbage. Everybody gets a share, even the operator.')
    }
    if(key==='duct')c.give('signalGlove')
    if(key==='rail')c.give('signalKey')
    c.xp('heart',3)
  })
}
