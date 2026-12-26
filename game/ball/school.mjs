import {analyse,begin,forms,names,shots} from './hand.mjs'
import {people} from './people.mjs'

// A lesson is three reproducible starting positions. Every match is
// deterministic from those positions and the weights on the pupil's board.
export const students=[
  {name:'Bram',skill:0,rivals:[0,4],habit:[0,1,0,0,0,0],
    bio:'Bram, a man of sixty, opens every match by asking permission to sit between points. The laundresses say they have been washing his white shirt for a season. He only owns the one. He likes the long run.',
    first:'Bram takes charge of the chair for the next match. “I must be doing quite well. Nobody has asked me how my legs are.”',
    last:'On his way down Bram stops at each landing to tell someone the score. At the bottom he turns round and goes back up. “One more time,” he says. “While I’m still the youngest player in my family.”',
    after:'His father comes on the away coach. You can see Bram pointing you out across the yard.'},
  {name:'Cress',skill:4,rivals:[2,5],habit:[0,0,0,1,0,0],
    bio:'Cress used to hold the dummy on the punch floor. Under her tongue is a silver penny. If she picks the right shot she turns it over. You can hear her thinking a street away. She likes a good trap.',
    first:'Cress spits the penny into her hand. “I thought I’d need it to get home. I think I’ll stay.”',
    last:'Cress gives the penny to a little girl from the works. It is worn thin enough to bend between your fingers. “For the tram, mind you. You don’t need anything else.”',
    after:'Cress opens a free practice hour at the works. They take the dummy down and lay it on a little bier.'},
  {name:'Bess Salt',skill:1,rivals:[1,3],habit:[0,0,0,0,1,0],
    bio:'Bess played one game in her first year at music school. The registrar put her name in the withdrawal book before she’d taken the gloves off. She takes special pleasure in a trick played at precisely the wrong time.',
    first:'Bess whistles the first three notes of something. “I don’t miss the school,” she says. “Only the excellent acoustics in the privy.”',
    last:'The registrar has come with a message offering reinstatement. Bess hands back the little silver stick with its velvet ends. “I’ll be earning as much as you by the spring.”',
    after:'On Saturday evenings the music school hire her to teach the weight of a beat. The students have to supply their own gloves.'}
]
const beads=[
  ['Keep wind','Favour breath in hand and an exhausted opponent.'],
  ['Run them','Leave a gap between the players.'],
  ['Find centre','Leave your own feet closer to 5.'],
  ['Box in','Reduce the number of legal replies.'],
  ['Surprise','Use a trick when possible.'],
  ['Guard','Avoid giving up a winning reply.']
]
const sum=a=>a.reduce((x,y)=>x+y,0)
const target=p=>students[p.id]
const show=p=>beads.map(([n],i)=>n+' '+(p.w[i]+target(p).habit[i])).join(' · ')
export const schoolState=()=>({pupil:-1,classroom:students.map((a,id)=>({id,w:[1,0,0,1,0,2],skill:a.skill,passed:0,honours:false})),lesson:null,chalk:'',drawing:false})

// Only immediate results are certain. Guard sees one more stroke.
export function pupilShot(p,s){
  const h=target(p).habit
  const value=m=>{
    const t=m.next,replies=shots(t)
    if(m.win||!replies.length)return 10000
    const metrics=[t.b-t.a,Math.abs(t.x-t.y),-Math.abs(t.y-5),-replies.length,m.t>=0?4:0,
      replies.some(r=>r.win||!shots(r.next).length)?-7:0]
    return metrics.reduce((v,x,i)=>v+x*(p.w[i]+h[i]),0)
  }
  let pool=shots(s)
  if(p.hold&&s.seq.length<3&&pool.some(m=>m.t<0))pool=pool.filter(m=>m.t<0)
  return pool.map(m=>({...m,value:value(m)})).sort((a,b)=>b.value-a.value||a.z-b.z)[0]
}
function position(p,lesson,i){
  const [closed,call,lead]=lesson.hands[i]
  const id=lesson.id,form=people[id].form
  const s=begin(form,closed,lead?id:p.skill,lead?p.skill:id,call)
  if(!lead)return {s,path:[]}
  const hit=analyse(s,p.passed?1:0,id)[0]
  return {s:hit.next,path:[people[id].name+' '+hit.z+(hit.t>=0?'*':'')]}
}
function simulate(p,lesson){
  const {id,hands}=lesson,rival=people[id]
  let wins=0
  const trace=hands.map((_,i)=>{
    let {s,path}=position(p,lesson,i)
    let foe=false,reason='',call=lesson.cues?.[i]
    for(;;){
      const m=foe?analyse(s,p.passed?1:0,id)[0]:shots(s).find(m=>m.label===call)||pupilShot(p,s)
      call=''
      path.push((foe?rival.name:target(p).name)+' '+m.z+(m.t>=0?'*':''))
      s=m.next
      reason=m.win||(!shots(s).length?'trapped':'')
      if(reason)break
      foe=!foe
    }
    if(!foe)wins++
    return (foe?'Lost':'Won')+' · '+path.join(' → ')+' · '+reason
  })
  return {wins,trace}
}
function draw(c,p){
  const id=target(p).rivals[p.passed]
  const hands=Array.from({length:3},(_,i)=>{
    const closed=c.pick(['1','2','3','4','6','7','8','9','28','19','36','47','18','29'])
    return [closed,c.pick([2,3,4,6,7,8].filter(x=>!closed.includes(x))),i===1]
  })
  c.f.lesson={id,hands,result:'',focus:-1,cues:['','','']};c.f.chalk=''
  c.log(people[id].intro+' You have three points to play. Two takes the match. You set the strategy. Your pupil calls every shot.')
}
export function schoolScene(f){
  if(f.pupil<0)return 'Three adults waiting for the children to go home. Coach a pupil through two trials, then play against the very style you taught. Your board keeps a separate lesson for each player.'
  const p=f.classroom[f.pupil],a=target(p),l=f.lesson
  const table=l?l.hands.map(([closed,call,lead],i)=>(i+1)+' · '+(lead?people[l.id].name:a.name)+' serves, closed '+closed.split('').join(' & ')+(l.id===1?', call '+call:'')).join('\n'):''
  return [a.name+' · '+p.passed+'/2 · '+names[p.skill]+' · '+(p.honours?a.after:p.passed===2?a.last:p.passed?a.first:a.bio),
    show(p)+' · '+(4-sum(p.w))+' loose.'+(p.hold?' Save tricks through stroke two.':''),
    f.drawing?'Repeated beads add weight. One personal preference stays fixed. The pupil takes any immediate win allowed by the trick rule.':
      l?people[l.id].name+' · '+forms[people[l.id].form].join(' · '):'Arrange four beads to weight the shots your pupil will choose.',
    table,l?.result||f.chalk,l?.cues?.map((k,i)=>k?'Point '+(i+1)+' · '+k:'').filter(Boolean).join(' · ')].filter(Boolean).join('\n\n')
}
export function schoolActions(c,add,start){
  const f=c.f
  if(f.pupil<0){
    students.forEach((a,i)=>add('pupil'+i,'Coach '+a.name+' · '+f.classroom[i].passed+'/2',{hours:0,hint:a.bio},()=>{
      f.pupil=i;f.chalk='';c.log(a.bio)
    }))
    return
  }
  const p=f.classroom[f.pupil],a=target(p),l=f.lesson
  const zero={hours:0,group:'Chalk school'}
  if(l?.focus>=0){
    const i=l.focus,{s}=position(p,l,i)
    for(const m of shots(s))add('cue'+m.z+(m.t>=0?'t':''),'Point '+(i+1)+' · '+m.label,{group:'Opening call',hours:0,hint:'Hit from '+s.x+'. '+(m.win||shots(m.next).length+' replies.')},()=>{
      l.cues[i]=m.label;l.focus=-1;c.log(a.name+' repeats your instruction. '+m.label+'.')
    })
    add('cancelcue','Let the pupil open',zero,()=>{l.cues[i]='';l.focus=-1;c.log('You erase the opening call.')})
    return
  }
  add('board',f.drawing?'Finish the board':'Arrange the beads',zero,()=>{
    f.drawing=!f.drawing;c.log(show(p)+'.')
  })
  if(f.drawing){
    beads.forEach(([title,hint],i)=>{
      if(sum(p.w)<4)add('plus'+i,'Add · '+title,{hours:0,group:'Loose beads',hint},()=>{p.w[i]++;c.log(show(p))})
      if(p.w[i])add('minus'+i,'Take · '+title,{hours:0,group:'Board',hint},()=>{p.w[i]--;c.log(show(p))})
    })
    add('clear','Clear the four beads',zero,()=>{p.w.fill(0);c.log('Only the personal preference remains.')})
    add('holdback',p.hold?'Allow opening tricks':'Save the trick until stroke three',zero,()=>{p.hold=!p.hold;c.log(p.hold?'Only use the trick in the first two strokes if no ordinary shot is legal.':'They can use the trick from the start.')})
    for(const i of new Set([a.skill,0,...f.friends]))if(i!==p.skill)add('teach'+i,'Lend '+names[i],{group:'Glove',hours:0,hint:'Clears opening calls.'},()=>{p.skill=i;if(l)l.cues=['','',''];c.log(a.name+' tries the seams with a thumbnail.')})
    return
  }
  if(p.passed<2){
    const rival=people[a.rivals[p.passed]]
    if(l?.result)l.hands.forEach((_,i)=>add('open'+i,'Call opening for point '+(i+1),{group:'Retake',hours:0,hint:'Choose their first stroke. The board takes over after that.'},()=>{l.focus=i;c.log('You draw the first stroke in chalk.') }))
    if(!l||l.result)add('draw',l?'Draw a new court':'Arrange the match with '+rival.name,{hours:1,hint:'Three points on the '+forms[rival.form][0]+'. Lost points can be replayed together for free.'},()=>draw(c,p))
    if(l)add('watch',l.result?'Replay the same three points':'Watch all three points',{hours:0,hint:'Change beads before replaying. The same plan gives the same result. A star marks a trick.'},()=>{
      const {wins,trace}=simulate(p,l)
      const line=trace.join('\n')
      c.log(line)
      if(wins>=2){
        p.passed++;f.lesson=null;f.chalk=line
        c.give('coin',4);c.xp('heart',1)
        c.log((p.passed===1?a.first:a.last)+' Four coins from the evening class.')
        if(p.passed===2)c.mark('graduate'+p.id,a.name+' can play alone')
      }else{
        l.result=line
        c.log('You can change the board and run these points again, or pay an hour for a different draw.')
      }
    })
  }else{
    add('exam','Play against '+a.name,{hint:'Their shots follow this board. First to three. A first victory earns a seat on the Firkin coach.'},()=>{
      start(c,p.skill,'exam',people[a.rivals[1]].form,3)
    })
  }
  add('class','Change pupil',{...zero,hint:'Keep bead settings and wins. Discard the current draw.'},()=>{f.pupil=-1;f.lesson=null;c.log('You pass the board along the bench.')})
}
export function graduate(c,won){
  const f=c.f,p=f.classroom[f.pupil],a=target(p)
  if(!won){c.log(a.name+' puts the glove back on your hand. “You taught me that.”');return}
  if(!p.honours){
    p.honours=true;c.mark('honours'+p.id,'Played the teacher · '+a.name)
    c.log(a.after+' '+a.name+' can join the away coach at the Firkin Taproom.')
    if(f.classroom.every(q=>q.honours)){
      c.mark('school','The late class');c.give('ballBoard')
      c.log('You find all three names scratched on the back of your board and a fourth space left in the middle, exactly the shape of your hand.')
    }
  }
}
