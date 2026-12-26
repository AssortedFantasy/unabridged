// The pursuer is trained only on moves the player has actually made.
// It bets on follow-ups to recent suffixes, not on the current action.
const verbs=['Take','Hide','Give','Bite']
const caps='THGB'
const moves=[
  ['Take a hat','+2 coin'],
  ['Hide in the crowd','+3 breath'],
  ['Give the hat away','Spend 1 coin. +2 cheers, +1 lead'],
  ['Bite the air','Spend 1 breath. +3 lead'],
]
export const tracks={
  paper:{
    name:'Between two sheets of paper',course:'THGBTH',
    start:'The first hundred live in the lining of the pocket. They have already printed a paper. Special edition. SPECKS OF LIGHT SEEN THROUGH CLOTH.\n\nLinnet takes you aside. “We all saw the ladder. Show us a chase. Give us something to follow out.”',
    end:'The leading article tears down the middle. You come through in a shower of badly spelled news with a hundred people hanging on to the tails of your coat. One woman has a victory edition ready before her feet touch the ground.',
    cheers:2,lead:1,coin:0,
    sites:['Newsprint alley','The great black O','Bank of Corrections','The sports page','Loss of a canary','Old news'],
  },
  roof:{
    name:'The schoolroom in the thumb',course:'HT!BGHTG!BT',
    start:'The children have had time to start a school and dismiss the master. The curriculum is all jumping. A window into the world opens in the thumb of the glove. It is a considerable leap. Leave enough room for a run up.',
    end:'The last child safely out the window looks back to see thirty little copies of himself running across the rooftops. The other children are watching their own copies. What a very long time, they suddenly realise, they have been away.',
    cheers:4,lead:5,coin:0,
    sites:['The grammar rail','Over the clattering slates','The gap','School bell','Past the window','Whitewash','The roof tree','The eaves','The second gap','Springboard','Thumb tip'],
  },
  wake:{
    name:'Down the sleeve to the wrist',course:'TGB!HTGBTHG!',
    start:'Old gamblers have put up a purse for the last show. The seam of the sleeve has given way under the weight of bets. To keep it open you will have to produce three coins at the finish and enough noise to rattle them.',
    end:'A long run of old men and women come out one by one and at high speed. At the end of the file, in a little donkey cart, a fat man in a coat full of holes. You look again and of course there’s no cart. There’s only the sound of the town laughing till it cries.',
    cheers:6,lead:1,coin:3,
    sites:['The watch pocket','Buttonhole','The cuff','Gap in the stitching','A hanging thread','Two buttons','The faded band','Elbow room','Under the badge','Fold of honour','The chalk mark','The last gap'],
  },
}
const details=[
  ['A boy bows deeply. His hat remains where his head was.','The crown of the hat contains a likeness of the king and some of his money.','I run under the washerwoman’s line and come away a bishop.'],
  ['I stand in the middle of eight men carrying a mirror.','Half a blink behind me the gates of a wedding shut.','I become one of a consignment of barrels. The cart goes by.'],
  ['The hat comes down on a great bald head, born for it.','A poodle departs at a canter in a good straw boater.','I find the only man in the whole town without a hat. He thanks me.'],
  ['A leap from one bell rope to the next. Both bells cry out.','I rise on a warm gust of bread from the baker’s.','The gap between one tooth and the next. I go through sideways.']
]
export function predict(h){
  const scores=[0,0,0,0]
  for(let i=0;i<h.length;i++){
    let n=0
    while(n<3&&n<i&&h[i-1-n]===h[h.length-1-n])n++
    scores[+h[i]]+=[1,5,21,80][n]*(i+1)
  }
  return scores.indexOf(Math.max(...scores))
}
const shown=h=>[...h].map(i=>caps[i]).join(' ')
const required=t=>'Finish with '+t.cheers+' cheers, '+t.lead+' lead'+(t.coin?', '+t.coin+' coin':'')+' or more.'
const watch=(f,r)=>r.ghost&&r.ghost.length>r.i?+r.ghost[r.i]:predict(f.habits)
const now=(r,t)=>t.course[r.i]
const award=m=>m==='!'?'gap · costs 2 lead instead of 1':verbs[caps.indexOf(m)]+' earns 1 extra cheer and breath'
const pace=m=>m==='!'?2:1
const stats=r=>r.lead+' lead · '+r.air+' breath · '+r.coin+' coin · '+r.cheers+' cheers'
const total=r=>r.lead+r.coin+r.air+r.cheers
export const rescued=f=>Object.keys(f.saves).length

export function raceScene(f){
  const r=f.race,t=tracks[r.id],guess=watch(f,r),m=now(r,t)
  const plan=r.ghost?'Your previous line: '+shown(r.ghost)+(r.i>=r.ghost.length?' · Live pursuit now.':''):'What the hand remembers: '+shown(f.habits.slice(-12))
  return [t.name+' · '+(r.i+1)+'/'+t.course.length+' · '+t.sites[r.i]+' · '+award(m)+'.',
    stats(r)+' · '+required(t),
    'Ahead: '+t.course.slice(r.i).split('').join(' ')+' · Match a letter for a bonus. Lose 1 lead each beat, 2 at !. The chase ends at zero.',
    plan+'\n\n'+(r.show?'Rye calls '+verbs[guess]+'. ':'')+'If she reads your verb you lose the move and 1 extra lead. '+(r.trap?'Your feint will turn a correct read into a full move and 2 extra cheers.':'')
  ].join('\n\n')
}
function launch(c,id,echo=false){
  const f=c.f,t=tracks[id]
  f.race={id,i:0,lead:5,air:2,coin:1,cheers:0,show:true,trap:false,feints:1,step:'',ghost:echo?f.old[id]:'',skip:false}
  c.move('wakingRun');c.log(t.start+'\n\n'+required(t)+' The purse is for play. You keep your own money.')
}
function finish(c,r){
  const f=c.f,t=tracks[r.id],won=r.lead>=t.lead&&r.coin>=t.coin&&r.cheers>=t.cheers
  c.move('wakingStall');f.old[r.id]=r.step;f.race=null
  if(!won){
    c.log((r.lead<=0?'A familiar glove closes on your ear.':'The crowd breaks like foam against the narrow exit.')+'\n\n'+stats(r)+'. '+required(t)+' Your next pursuit can follow these exact moves. Nobody gets left behind for good.')
    return
  }
  const previous=f.saves[r.id],score=total(r)
  f.saves[r.id]=Math.max(score,previous||0)
  c.log((previous?'This time it’s just a rehearsal.':t.end)+'\n\n'+stats(r)+'. Total '+score+'.')
  if(previous){
    if(score>previous)c.log('A better finish. The mason, well on into his cups, comes out to cut another little notch in the wall.')
    return
  }
  c.xp('guile',2);c.give('coin',4)
  if(rescued(f)===3){
    c.mark('crowd','Ran three hundred people out of a pocket')
    c.give('wakingHat')
    c.log('The knight has his audience again. The audience, a little unsteadily, has its knight. Two old rivals bow in your sleep. The third person in the statue looks down at the point of his sword.\n\n“I have had a thought,” he says. “An original one. I think I dislike heights.”')
  }
}
function run(c,v){
  const f=c.f,r=f.race,t=tracks[r.id],guess=watch(f,r),m=now(r,t)
  const stopped=v===guess&&!r.trap
  r.step+=v;f.habits=(f.habits+v).slice(-48)
  if(!r.skip)r.lead-=pace(m)
  r.skip=false
  let text='Rye called '+verbs[guess]+'. '
  if(stopped){r.lead--;text+='For the next few yards my two arms are conducting a private fight behind my back.'}
  else{
    if(v===0)r.coin+=2
    if(v===1)r.air+=3
    if(v===2){r.coin--;r.cheers+=2;r.lead++}
    if(v===3){r.air--;r.lead+=3}
    text+=details[v][r.i%3]
    if(m===caps[v]){r.cheers++;r.air++;text+=' The crowd gives me a shove.'}
    if(guess===v){text+=' She thought she’d got me. So did I.';r.cheers+=2}
  }
  if(r.trap)r.feints--
  r.trap=false
  r.i++
  c.log(text)
  if(r.lead<=0||r.i===t.course.length)finish(c,r)
}
export function chase(c,add){
  const f=c.f,r=f.race,free={hours:0}
  if(c.at==='wakingRun'){
    const m=now(r,tracks[r.id])
    moves.forEach(([label,hint],v)=>add('run'+caps[v],label,{...free,group:'Run',hint:hint+(m===caps[v]?' · Bonus +1 breath, +1 cheer':''),disabled:v===2&&!r.coin?'No hat money':v===3&&!r.air?'Out of breath':''},()=>run(c,v)))
    if(r.feints)add('trap',r.trap?'Cancel the feint':'Feint on the next move',{...free,hint:'Once per run. If she calls your verb correctly, get the full move and 2 cheers.'},()=>{
      r.trap=!r.trap;c.log(r.trap?'I make a slight show of not looking where I’m going.':'Both hands back where they belong.')
    })
    if(!r.borrowed&&c.state.bag.dreamReed)add('borrow','Play the reed of a borrowed minute',{...free,hint:'Cancel the next lead cost, even over a gap. Once per run.'},()=>{
      r.borrowed=true;r.skip=true;c.log('My pursuer must take one breath now or fall out of the sky. No lead cost next move.')
    })
    add('blind',r.show?'Hide Rye’s call':'Show Rye’s call',{...free,hint:'She predicts from your last 48 verbs, especially repeated runs of two, three or four. A ghost follows your last race until it ends.'},()=>{
      r.show=!r.show;c.log(r.show?'You can hear her shouting your moves to the crowd.':'You close the shutters on that side of your head.')
    })
    add('break','Pause the chase',free,()=>{c.move('wakingStall');c.log('The hound pauses in mid leap.')})
    add('stop','Start over',free,()=>{f.old[r.id]=r.step;launch(c,r.id)})
    return
  }
  if(c.at!=='wakingStall'||f.archive||!f.solved.trick)return
  if(r)add('continue','Resume '+tracks[r.id].name,free,()=>{c.move('wakingRun');c.log('The pocket opens.')})
  for(const [id,t] of Object.entries(tracks)){
    if(id!=='paper'&&!f.saves.paper)continue
    if(f.saves[id]&&!f.rehearse)continue
    const group=f.saves[id]?'Rehearse · best '+f.saves[id]:'Rescue the audience'
    const hint=(r?'Replaces the paused run. ':'')+required(t)+' '+t.course.length+' beats. No risk to your money.'
    add('race'+id,t.name,{group,hint,hours:1},()=>launch(c,id))
    if(f.old[id])add('echo'+id,'Follow the ghost · '+t.name,{group,hours:1,hint:hint+' Rye calls '+shown(f.old[id])+' then pursues normally.'},()=>launch(c,id,true))
  }
  if(rescued(f))add('repeat',f.rehearse?'Close the playbill':'Rehearse old pursuits',free,()=>{
    f.rehearse=!f.rehearse;c.log(f.rehearse?'The crowd will come back to watch. No second purse.':'You fold the playbill along the line of a running figure.')
  })
}
