import {opening,tick,scene,hint,plays} from './thirteen.mjs'
import {alphabet} from './duets.mjs'
export const readyShow=f=>f.rescued.length>=2
const prize=f=>f.finalShift===1?'The return spring waits on the bench.':f.finalShift===2?'Posy has left a bed by the fire.':''
const end='Posy puts a washed red dress on the line. “It’s easy, if you know where everything was,” she says. “The hard part was always afterwards.”\n\nThe washerwoman has a proposal. She can fit a spring to the old clock, so that if you let go in the middle of a run you will come back to Twelve. There is just enough wire. To get it out she will have to take apart the last of the little beds.'
const secret=c=>c.f.rescued.length===6||c.done('ratking:voice')
const eligible=(c,i)=>i<3||i===3&&c.f.parts.length>=2||i===4&&[0,1,2,3].every(j=>c.f.parts.includes(j))||i===5&&c.f.parts.includes(4)&&secret(c)
export function theatreScene(c){
  const f=c.f
  if(f.menu==='show')return scene(f.show)+(f.rewind?'\n\nOne rewind available.':'')
  if(f.menu==='choice')return end
  if(f.menu==='debrief')return plays[f.review].end+'\n\n'+plays[f.review].prize
  if(f.menu==='call')return plays[f.review].story+'\n\n'+plays[f.review].aim+'\n\n'+plays[f.review].prize
  if(f.menu!=='thirteen')return
  return [
    !f.parts.length?'Under the dial lies a second city, still dry. The washerwoman takes a long look at it. “This was the last morning,” she says. “The very last morning before the water came in.”':'',
    'You lead two rats, following reels A and B. All start at Twelve. P crosses the dial. M mirrors your stride, D copies it. Brake one reel to make it skip a beat without advancing. Rewind a single beat once per performance. You can retry for free.',
    'A · '+f.tapes[0]+'   B · '+f.tapes[1]+'\n'+alphabet,
    f.parts.length+' of six memories. '+prize(f),
    f.parts.includes(4)&&!secret(c)?'Find all six wax people or hear the three sentences in the Parliament of Teeth to open the clock thief’s door.':'',
  ].filter(Boolean).join('\n\n')
}
function finish(c,s){
  const f=c.f,i=s.id,play=plays[i],fresh=!f.parts.includes(i)
  if(fresh){
    f.parts.push(i)
    f.bank+=5
    c.xp(i===2?'craft':'heart',2)
    c.mark('hour'+i,play.name+' · a lost hour of Lorn')
    if(i===1)c.give('coin',12)
    if(i===3)c.give('ratFork')
    if(i===5){c.give('ratHands');c.mark('thirteen','Brought both hands of the clock home')}
  }
  if(!f.best[i]||s.beat<f.best[i]){
    if(!fresh){f.bank+=2;c.log('Two chips for a new best time.')}
    f.best[i]=s.beat
  }
  f.menu='debrief';f.review=i
  c.log(play.end+'\n\n'+play.prize+(fresh?' Five chips for the Yard.':''))
}
const order=[['right',1,'Walk right'],['left',-1,'Walk left'],['stay',0,'Stand still'],['long',2,'Leap right'],['short',-2,'Leap left']]
export function theatre(c,add,menu){
  const f=c.f,zero={hours:0}
  if(f.menu==='duet'&&readyShow(f))menu('thirteen','Look under the bench','Play the last morning of Lorn with two programmable helpers.')
  if(f.menu==='thirteen'){
    if(f.parts.includes(4)&&!f.finalShift)menu('choice','Put the last bed away','Decide what happens to the old clock.')
    plays.forEach((p,i)=>{
      if(!eligible(c,i))return
      add('hour'+i,p.name+(f.best[i]?' · best '+f.best[i]:''),{...zero,hint:p.aim,group:'The last morning'},()=>{
        f.review=i;f.menu='call';c.log(p.story)
      })
    })
    menu('strip','Change the reels')
    menu('duet','Back to the winding bench')
  }
  if(f.menu==='choice'){
    for(const [id,label,benefit,text] of [
      [1,'Make the return spring','Once per paired outing, spend a beat to go to Twelve from anywhere.','She dismantles the bed while Posy watches, very stiffly. Afterwards the girl takes the old blanket and sews you a little triangular flag for the top of the spring.'],
      [2,'Leave the bed in the Yard','Every paired outing starts with a second wax patch. Restores 4 wax on demand.','The first person to use it is the old washerwoman. She lies down at the end of the day and wakes up to find that her feet are dry for the first time in twelve years.'],
    ])add('bed'+id,label,{hint:benefit+' Permanent.'},()=>{
      f.finalShift=id;f.menu='thirteen';c.mark('bed'+id,label);c.log(text+' '+benefit)
    })
  }
  if(f.menu==='call'||f.menu==='debrief'){
    add('stage',f.menu==='call'?'Start the clock':'Play it again',zero,()=>{
      f.show=opening(f,f.review);f.menu='show';f.rewind=true;f.past=null
      c.log('Posy puts the little hand back at Twelve.')
    })
    menu('thirteen','Return to the second city')
  }
  if(f.menu!=='show')return
  const s=f.show
  for(const [id,n,label] of order){
    if(Math.abs(n)===2&&!s.leaps)continue
    const after=tick(s,n)
    add(id,label,{group:'Thirteenth hour',hours:(s.beat+1)%4===0?1:0,hint:hint(after)},()=>{
      if(f.rewind)f.past=s
      f.show=after;c.log(hint(after))
      if(after.done)finish(c,after)
      else if(after.beat>=after.limit){f.menu='call';c.log('The water comes in. Put the hands back and try again.')}
      if(f.menu!=='show')f.show=f.past=null
    })
  }
  if(!s.stop&&s.brakes>0)for(const j of [1,2])add('brake'+j,'Brake reel '+(j===1?'A':'B'),{...zero,hint:'Holds the rat and its reel for one beat.'},()=>{
    s.stop=j;s.brakes--;c.log('A foot braces against the wheel.')
  })
  if(s.stop)add('unbrake','Release brake',zero,()=>{s.stop=0;s.brakes++;c.log('The paper runs free.')})
  if(f.rewind&&f.past)add('rewind','Rewind one beat',zero,()=>{f.show=f.past;f.past=null;f.rewind=false;c.log('The last beat plays backwards.')})
  add('curtain','Stop this performance',zero,()=>{f.show=f.past=null;f.menu='thirteen';c.log('Two small actors take their bows.')})
}
