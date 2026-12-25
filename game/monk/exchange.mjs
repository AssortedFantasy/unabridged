import {begin,styles,verses,vows,tier,awake} from './common.mjs'

// A contest lasts until a guard breaks, one side concedes the argument,
// or the bell. All previews use the actual transition function. A technique
// never advances global time, so a save or long walk cannot cost a turn.
const ground={
  stone:['Flagstone','Root takes one less harm.'],
  iron:['Sheet iron','End here and lose one breath.'],
  grass:['Bent grass','Rain recovers one breath.'],
  mud:['Clay','Moving onto it costs one balance.'],
  glass:['Mirror','Double doubt from a reply.'],
  edge:['Verge','Strikes here break one more guard.'],
  steam:['Steam','Hollow takes one less harm.']
}
const tell={
  P:['Driving palm','Root',0,3,'A rigid shoulder. They mean to put you on the ground.'],
  L:['Long hook','Rain',1,3,'One heel turns out. The hook will go a long way round.'],
  E:['Empty sleeve','Hollow',2,3,'An invitation to spend yourself on nothing.'],
  A:['Accusation','Hollow',2,2,'Their teeth are together. The words come through the gaps.'],
  W:['Wait','Rain',1,1,'They are taking back one guard unless checked.'],
  S:['Stamp','Root',0,4,'The shirt goes slack across the shoulders. A heavy foot.']
}
// Name, new stance, breath spent, force, question, displacement, additional block.
const arts={
  post:['Take root',0,-2,0,1,0,0],
  draw:['Draw the sleeve',1,0,1,0,0,0],
  ask:['Ask why',2,1,0,2,0,0],
  leftward:['Flow left',1,1,0,1,-1,1],
  rightward:['Flow right',1,1,0,1,1,1],
  strike:['Break the staff',0,2,3,0,0,0],
  hill:['Shoulder the hill',0,2,2,1,0,1],
  wall:['Run down the wall',1,2,2,0,2,1],
  word:['Speak the interval',2,2,0,3,0,1],
  breathe:['Give ground',2,-3,0,0,0,0]
}
const techniques=(f,g)=>{
  const a=['post','draw','ask','breathe','leftward','rightward','strike']
  if(f.depth[0]>1)a.push('hill')
  if(f.depth[1]>1)a.push('wall')
  if(f.depth[2]>1)a.push('word')
  return a
}
const once=(k,g)=>!g.used.includes(k)
const shadow=(g,b)=>b.sequence[g.turn%b.sequence.length]
const tone=(g,b)=>tell[shadow(g,b)]
const badFoot=(g,b)=>b.lane==='follow'?g.pos:((b.lane||[1,2,0])[g.turn%(b.lane||[1,2,0]).length])
const breathMax=f=>f.vow==='few'?3:5
const max=(f)=>6+Number(f.eyes.includes('dark'))+(f.vow==='stone'?2:0)
const clamp=(n,m)=>Math.max(0,Math.min(m,n))
const tile=(g,b)=>b.floor[g.pos]
const coordinates=['left','centre','right']
const preview=(g)=>'Balance '+g.body+' • Breath '+g.air+' • Guard '+g.guard+' • Doubt '+g.doubt
function project(f,b,g,k){
  const [,stance,spent,force,meaning,dx,shield]=arts[k],s={...g},foot=badFoot(g,b)
  const cue=shadow(g,b),[, ,answer,pain]=tone(g,b)
  if(dx===2)s.pos=g.pos===0?2:0
  else s.pos+=dx
  if(s.pos<0||s.pos>2)return {reason:'End of the floor.'}
  if((force>0&&k!=='draw')&&f.vow==='open')return {reason:'Open Palm forbids a strike.'}
  if(dx&&f.vow==='stone')return {reason:'Iron Post forbids a sidestep.'}
  if(g.air<spent)return {reason:'Need '+spent+' breath.'}
  const surface=tile(s,b),match=answer===stance,evade=foot!==s.pos,same=k===g.previous
  const soft=(surface==='stone'&&stance===0||surface==='steam'&&stance===2)
  let harm=match||evade?0:Math.max(0,pain+(b.bonus||0)-shield-Number(soft))
  if(dx&&surface==='mud')harm++
  if(g.ward)harm=0
  s.ward=false
  s.body-=harm
  s.air=clamp(s.air-spent+Number(surface==='grass'&&stance===1)-Number(surface==='iron'),breathMax(f))
  // Repeating an identical movement can defend but gives no initiative.
  const carried=g.stance===stance&&g.previous!==k
  const traction=(match||evade||carried)&&!same
  const hit=traction&&force?force+Number(carried)+Number(surface==='edge')+Number(g.aid==='staff'):0
  const reply=traction&&meaning?(meaning+Number(f.vow==='few')+Number(g.aid==='tongue'))*(surface==='glass'?2:1):0
  s.guard=clamp(g.guard-hit+Number(cue==='W'&&!match&&!evade),b.guard)
  s.doubt=Math.max(0,g.doubt+reply-Number(cue==='A'&&!match&&!evade))
  s.stance=stance;s.previous=k;s.turn++
  s.changed=g.changed||s.pos!==g.pos
  let reason=''
  if(b.refuse===k)reason='This adversary knows that technique by heart.'
  const trace=same?'They recognise the repetition.':match?'Your reply fits.':evade?'You are clear of the blow.':carried?'You keep your shape under pressure.':'They get inside your guard.'
  return {s,reason,trace,harm}
}
function passage(f,b,g){
  if(!f.text||!once(f.text,g))return
  const s={...g,used:[...g.used,f.text]},k=f.text
  if(k==='carry'&&g.stance===0&&g.air<breathMax(f))s.air++
  else if(k==='river'&&g.stance===1&&g.body<max(f))s.body++
  else if(k==='guest'&&g.stance===2)s.doubt+=2
  else if(k==='salt'){s.guard=Math.max(0,g.guard-2);s.doubt+=2}
  else if(k==='debt'&&g.body<3){s.body=clamp(g.body+3,max(f));s.ward=true}
  else if(k==='empty'&&g.changed&&g.air<breathMax(f))s.air=breathMax(f)
  else return
  return s
}
export function openFight(c,key,b,aid=''){
  const f=c.f
  begin(c,'fight',{key,air:breathMax(f),body:max(f),guard:b.guard,doubt:f.vow==='open'?2:0,turn:0,stance:-1,
    pos:1,previous:'',used:[],changed:false,ward:false,aid})
  c.log(b.intro+'\n\n'+b.name+' • “'+b.challenge+'”')
}
export function battleScene(f,b,g) {
  const [name,reply,,pain,line]=tone(g,b),target=coordinates[badFoot(g,b)]
  const details=b.floor.map((k,i)=>(g.pos===i?'◆ ':'')+ground[k][0]+' • '+ground[k][1]).join('\n')
  const next=tell[b.sequence[(g.turn+1)%b.sequence.length]][0]
  return b.name+' • '+(g.turn+1)+'/'+b.limit+' • '+(g.stance===-1?'At ease':styles[g.stance])+' • '+vows[f.vow][0]+'\n'+preview(g)+'/'+b.will+'\n\n'+name+' at '+target+' • '+(pain+(b.bonus||0))+' harm • Answer in '+reply+' or finish on another tile. '+line+' Next • '+next+'.\n\n'+details+'\n\nBreak guard or fill doubt before the bell. Match, evade or keep your stance to attack. Repeating an identical technique only defends. If your balance breaks first, yield and retry.'+(f.text&&once(f.text,g)?'\nVerse • '+verses[f.text][1]:'')
}
const line={
  post:'You drive both heels into the cold earth and let the crown of your head rise.',
  draw:'You lead the cloth across the wrist and down into empty space.',
  ask:'“And who taught you that?”',
  leftward:'You slip out under the arm to your left.',
  rightward:'A short, skating step to the right.',
  strike:'The heel of your hand goes out like the butt of a staff.',
  hill:'You let the weight of the hill pass over one shoulder.',
  wall:'Your trailing foot finds purchase for a heartbeat on the slope of the air.',
  word:'You let the question hang until they have to put words in your mouth.',
  breathe:'You leave them room to come closer. There’s time for a long breath.'
}
// Keep the first outcome. A partner can teach its opposite once, even if
// the player took the other three roads without fighting their guardians.
const newKnot=f=>f.vow!=='none'&&!f.kept.includes(f.vow)
function lesson(f,id){
  if(!yard[id]||!f.won[id]||f.answers.includes(id)||f.kept.length===3)return ''
  const other=f.won[id]==='mind'?'break guard':'win by doubt'
  return 'For another knot, '+other+' under '+(newKnot(f)?vows[f.vow][0]:'a vow you have not kept yet')+'.'
}
function resolve(c,b,s,win){
  const f=c.f
  f.game=s
  if(s.body<=0||s.turn>=b.limit&&s.guard>0&&s.doubt<b.will){
    f.game=null
    c.log(s.body<=0?'Your knee touches. The first thing you feel as you go down is a hand behind your head, easing the fall.':'The bell. You are still standing. So are they.')
    c.log('You can try this exchange again. Change your vow or verse at the sitting hall.')
    return
  }
  if(s.guard>0&&s.doubt<b.will)return
  f.game=null
  const route=s.doubt>=b.will?'mind':'body'
  c.log(route==='mind'?b.yield:b.fall)
  const first=f.won[s.key]
  if(!first){
    f.won[s.key]=route;c.xp(route==='mind'?'heart':'blade',2)
  }
  if(newKnot(f)&&(!first||first!==route&&lesson(f,s.key))){
    if(first){
      f.answers.push(s.key)
      c.log({
        twig:'Lilt steps out of the circle. “Now you know both halves. I had to fall off my pony to learn the other one.”',
        boat:'Iram hands you his oar to hold while he gets the landing plank down. For once he is the passenger.',
        skin:'For a little while you have her scar and she has yours. She sits down beside you to tie the cord.'
      }[s.key])
    }
    f.kept.push(f.vow)
    c.log('You kept '+vows[f.vow][0]+' under pressure. The cord has a new knot.')
    if(f.kept.length===3)awake(c,'vowed','Kept the three difficult vows','Three knots, a single cord. Suddenly you can feel which of the doors in a street will open to a hungry stranger. Try Brackenford Green.')
  }
  win(c,s.key,route)
}
export function battle(c,add,b,g,win){
  const f=c.f
  for(const k of techniques(f,g)){
    const [label,stance,spent]=arts[k]
    const {s,reason,trace}=project(f,b,g,k)
    const hint=(spent<0?'Recover '+(-spent):'Spend '+spent)+' breath. '+(s?trace+' '+preview(s):'')
    add(k,label+' • '+styles[stance],{group:['hill','wall','word'].includes(k)?'Inner forms':'Techniques',hours:0,hint,disabled:reason},()=>{
      c.log(line[k]+' '+trace+' '+preview(s)+'.')
      resolve(c,b,s,win)
    })
  }
  const echo=passage(f,b,g)
  if(echo)add('verse','Recite your verse',{group:'Without spending a turn',hours:0,hint:verses[f.text][0]+'. '+preview(echo)},()=>{
    c.log('“'+verses[f.text][0]+'.” You hear your own words come back to you.');resolve(c,b,echo,win)
  })
}
export const yard={
  twig:{name:'Lilt, the stable girl',floor:['grass','stone','edge'],sequence:'PLE',lane:[1,1,1],guard:5,will:5,limit:7,
    intro:'Lilt is twelve years tall and nearly as broad as her pony. She draws a circle with her heel and politely asks you to stand in it.',
    challenge:'If you can hold still, why did you come all this way?',
    yield:'Lilt takes her foot off yours. “I suppose I’d have come too.”',fall:'Lilt rolls across the line, comes up laughing and shows you how to do it without getting your shirt dirty.'},
  boat:{name:'Iram of the broken oar',floor:['mud','edge','grass'],sequence:'LASWE',lane:[1,0,1,2,2],guard:9,will:8,limit:7,
    intro:'The ferryman’s oar is split all the way down to the grip. He trails the loose end in the dust. Where it touches the ground a shoal of small fish scurries for cover.',
    challenge:'Does the passenger carry any part of the boat?',
    yield:'“That would account for all the shoulders I have seen on the far side.” He accepts a hand up.',fall:'The oar springs from his hand. The school’s youngest pupils dive for it.'},
  skin:{name:'A woman in your old skin',floor:['steam','glass','iron'],sequence:'EASLSP',lane:'follow',guard:13,will:12,limit:7,
    intro:'The scar on her wrist is the one you thought you’d almost forgotten. She takes the place you meant to take on the floor.',
    challenge:'Where will you put me when you have learned to live without me?',
    yield:'“Oh,” she says. “A place by the window. I should like that.”',fall:'You catch her before she hits the tiles. Her weight is exactly what you remember.'}
}
export function challenges(c,add){
  const f=c.f
  Object.entries(yard).forEach(([id,b],i)=>{
    if(!f.won[id]&&i&&!f.won[['twig','boat'][i-1]])return
    const second=lesson(f,id)
    add(id,(f.won[id]?'Spar again • ':'Meet • ')+b.name,{group:'The wrestling floor',hours:1,hint:'Break '+b.guard+' guard or raise '+b.will+' doubt in '+b.limit+' turns.'+(second?' '+second:''),disabled:!tier(f)?'Complete a first lesson.':''},()=>{
      openFight(c,id,b)
      if(second)c.log(second)
    })
  })
}

