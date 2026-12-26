import {partners,meets,cups,start,rules,foe,figures,judge,partnerAt,takeBeat,tally,target} from './program.mjs'
import {getSkill,skills} from './partners.mjs'
import {streets} from './night.mjs'
import {shows,state,effect,curtain} from './company.mjs'

const title=s=>s.charAt(0).toUpperCase()+s.slice(1)
// Optional game/lists/float.mjs history: [human move, partner move, human board].
// me=0 means the player was on the near plank, even after a crossing.
function plankLine(c,far=false){
  const tape=c.state.flags.lists?.reach?.tape
  if(!tape?.length)return ''
  const values={heave:-2,arch:-2,dart:-1,slip:-1,mill:-1,rest:0,turn:1,toll:1,thorn:1,butt:1,cut:2,coil:2,staff:2,back:2}
  let x=5
  return Array.from({length:10},(_,i)=>{
    const t=tape[i%tape.length],d=values[t[far?1-t[2]:t[2]]]||0
    x+=x+d<1||x+d>7?-d:d
    return x
  }).join('')
}
const countCups=f=>cups.filter(k=>f.won[k]).length
const canCall=(r,y)=>y>=1&&y<=7&&Math.abs(y-r.us.y)<=2&&
  (r.i===r.line.length-1||Math.abs(y-Number(r.line[r.i+1]))<=2)
const wish=(f,r,key)=>f.invited[key]?'':partners[key].name+' wants '+partners[key].wish+
  ' ('+(r.wishes[key]||0)+'/'+partners[key].need+').'
const scoreboard=r=>{
  const {us:u,them:v}=r
  switch(r.kind){
    case 'school':return u.score+'/18 marks'
    case 'flags':return 'Flags '+u.flags+'–'+v.flags
    case 'echo':return 'Marks '+u.score+'–'+v.score+(v.last&&v.last!=='glide'?' · Copy '+v.last+' for +5':'')
    case 'bank':return 'Bank '+u.bank+'–'+v.bank+' · Loose '+(u.score-u.bank)+'–'+(v.score-v.bank)+' · Aim for 36'
    case 'crown':return 'Sections '+u.flags+'–'+v.flags+' · Marks this section '+u.section+'–'+v.section
  }
}
function pairLine(r){
  const line=r.line.slice(r.i).split('')
  line[0]=String(+line[0]+r.adjust)
  if(r.kind!=='crown')return partners[partnerAt(r)].name+' → '+line.join(' ')
  return line.map((x,j)=>((!j||[3,6].includes(j+r.i))?partners[partnerAt(r,j+r.i)].name+' → ':'')+x).join(' ')
}
export function clubText(c){
  const f=c.f,r=f.run,key=f.key
  if(!r){
    if(f.book)return 'Copy a partner’s path from a rescue, or turn your last skate left for right and teach that. Short lines run backwards to fill the course. Changes apply to Sunday school and local cups. Relay partners always use their own lines.'+(plankLine(c)?'\n\nFia’s alder board records your last win on the water. Pick a plank. If you traded places, the line trades hands with you.':'')
    if(!key)return 'Seven lanes on the millpond. You take the left boot out of the bin and fish about for a right of nearly the same size. Pick a partner for a free six-beat lesson. You can switch between runs.'
    const p=partners[key],skill=getSkill(f,key)
    return p.name+' · '+(skill?skills[skill]:f.invited[key]?'Meet off the ice.':'Wants '+p.wish+' in a single run, win or lose.')+
      (f.won.school?' · '+countCups(f)+'/3 local cups'+(f.won.crown?' · Club champions':''):' · Take Sunday school to enter the cups.')+
      (f.taught?'\nTaught line · '+f.taught:'')+(f.result?'\n'+f.result:'')
  }
  const m=meets[r.kind],k=partnerAt(r),v=foe(r),u=r.us
  return [
    m.name+' · Beat '+(r.i+1)+'/'+r.line.length+' · '+(r.art?state(r):scoreboard(r)),
    m.rule,
    'You on '+u.x+' · '+partners[k].name+' on '+u.y+' · Push '+u.push+'/3 · Calls '+r.calls,
    pairLine(r)+(r.adjust?' (using a call)':''),
    v?m.them+' skate '+v.fig+' now for '+v.points+'.':'Straight restores 1 push. Two lanes cost 1.'+(f.path[k]==='flight'?' Lifts are free.':' Lifts cost 1 extra.'),
    !r.art&&u.used.length?'Used here · '+u.used.join(', ')+'. Last · '+u.last+'.':'',
    wish(f,r,k),
    r.help?'\n'+rules:''
  ].filter(Boolean).join('\n')
}

function finish(c){
  const f=c.f,r=f.run,kind=r.kind,m=meets[kind]
  f.last={key:r.crew[0],line:r.line,tape:r.tape,lifts:r.lifts,beats:r.beats,kind,score:r.us.score}
  for(const k of r.crew)if(!f.invited[k]&&r.wishes[k]>=partners[k].need){
    f.invited[k]=true
    c.log(partners[k].name+' has a private invitation for you. Talk off the ice.')
  }
  if(r.art)return curtain(c,r)
  const score=tally(r,r.us),against=target(r),win=score>=against,first=win&&!f.won[kind]
  const result=score+'–'+against+(kind==='flags'?' flags':kind==='crown'?' sections':kind==='bank'?' in the bank':' marks')
  f.result=m.name+' · '+(win?'Won':'Short')+' · '+result+' · '+r.beats.join(', ')+'.'
  c.log(f.result)
  f.best[kind]=Math.max(score,f.best[kind]||0)
  if(first){
    f.won[kind]=true
    c.xp('heart',2)
    if(kind==='school'){
      c.mark('school','Joined Cutwater Ice Club')
      c.log('The boy pins your colours through your collar and a little bit of skin. “Member. Keep the boots.”\n\nOn your way off the ice you look down. Under the black glass a woman is pushing a child out through a kitchen window. Her sleeve is on fire. Watch her from the sawing pit.')
      c.give('doublesBoots')
    }else if(kind==='crown'){
      c.mark('crown','Won the Chain of Falls')
      c.give('coin',18);c.give('doublesChain')
      c.log('Sedge runs in from the finish, still in her blades. Jory gives the lamps more wick than the management consider prudent. Tal bows, very slowly, to the younger members of the opposition. The gold chain goes round all four of your necks.\n\nIt comes apart into four bracelets. You get the link with the little boat on it. And 18 coin.')
    }else{
      c.mark(kind,'Won '+m.name)
      c.give('coin',7);c.log(m.end+' Seven coin in the prize envelope.')
      if(countCups(f)===2)c.log('The club enters all four of you in the Chain of Falls. You choose who starts.')
    }
  }else if(win&&kind!=='school'&&f.paid!==c.day){
    f.paid=c.day;c.give('coin',3)
    c.log('Three coin from the spectators. One of them asks you to sign his baby.')
  }else if(!win)c.log(kind==='bank'&&r.us.score>r.us.bank?'The treasurer sweeps '+(r.us.score-r.us.bank)+' loose marks into the drain. Finish together next time.':'The boy dries your blades. “I’ll put you down for another turn if you like.”')
  f.run=null
}
function skate(c,add){
  const f=c.f,r=f.run,u=r.us,k=partnerAt(r),skill=getSkill(f,k)
  const planned=Number(r.line[r.i]),y=planned+r.adjust,v=foe(r)
  function stroke(x,lift=false){
    const move=judge(r,u,x,y,lift,skill)
    if(!move)return
    const {fig,points,next}=move
    const detail=[r.art?state({...r,i:r.i+1,beats:[...r.beats,fig]},effect(r,move)):(move.fresh?'First '+fig:title(fig))+' +'+points,
      move.echo?'includes copy':'',move.join?'includes finish':'',
      r.kind==='flags'?(points>v.points?'your flag':points===v.points?'tie':'their flag'):'',
      r.kind==='bank'&&x===y?'bank '+next.bank:'','push → '+next.push
    ].filter(Boolean).join(' · ')
    add(lift?'lift':'lane'+x,(lift?'Lift '+partners[k].name+' to '+x:(x===u.x?'Straight on ':'Skate to ')+x+' · '+title(fig))+(r.art?'':' +'+points),
      {hours:0,group:'Skate with '+partners[k].name,hint:detail},()=>{
        const note=takeBeat(r,move,lift,skill)
        c.log((lift&&k==='sedge'?'You lift Sedge. For a second the soles of her boots are higher than the roofs of the stands.':figures[fig][1])+' '+title(fig)+(r.art?'':' +'+points)+'.'+note)
        if(r.i===r.line.length)finish(c)
      })
  }
  for(let x=u.x-2;x<=u.x+2;x++)stroke(x)
  stroke(y,true)
  const group='From the ice'
  if(r.calls)for(const d of [-1,0,1]){
    if(r.adjust===d||!canCall(r,planned+d))continue
    add(d===0?'undo':d>0?'right':'left',d===0?'Cancel the call':'Call '+partners[k].name+' to '+(planned+d),
      {group,hours:0,hint:'Preview freely. Spend a call only when you skate.'},()=>{
        r.adjust=d;c.log(d?'A flick of the wrist. Your partner changes edge.':'You lower your hand.')
      })
  }
  add('rules',r.help?'Fold the scorecard':'Read the figure rules',{group,hours:0},()=>{r.help=!r.help;c.log(r.help?'The figures are in order of precedence.':'You tuck the card away.')})
  add('stop','Step off early',{group,hours:0,hint:'Abandon just this run. No entry fee.'},()=>{if(r.art)c.move(shows[r.kind].at);f.run=null;c.log('You wave the boy through. The next pair take the ice.')})
}
export function startShow(c,id,m){
  const skill=getSkill(c.f,m.key)
  c.f.run=start(id,m.key,2+Number(c.rank('heart')>=3)+(skill==='wire'?2:0),m.line)
}
export function clubActions(c,add){
  const f=c.f
  if(f.run)return skate(c,add)
  if(f.book){
    const teach=(id,name,line)=>add('teach'+id,name+(line?' · '+line:''),{hours:0},()=>{
      f.taught=line;f.book=false;c.log(line?'You chalk the new line on the barrier.':'Your partner rubs the chalk out with one mitten.')
    })
    if(f.last)teach('self','Mirror your last skate',[...f.last.tape].map(x=>8-Number(x)).join(''))
    const river=plankLine(c)
    if(river){
      teach('river','Follow the near plank',river)
      const far=plankLine(c,true)
      if(far!==river)teach('far','Follow the far plank',far)
    }
    for(const [id,line] of Object.entries(f.cuts))teach(id,streets[id].name,line)
    teach('clear','Use each partner’s own line','')
    add('closeBook','Close without changes',{hours:0},()=>{f.book=false;c.log('You shut the book.')})
    return
  }
  if(f.key)for(const [id,m] of Object.entries(meets)){
    if(shows[id])continue
    if(id!=='school'&&!f.won.school)continue
    if(id==='crown'&&countCups(f)<2)continue
    const calls=1+Number(c.rank('heart')>=3)+Number(!!f.path[f.key])+(f.path[f.key]==='wire'?2:0)
    add(id,(f.won[id]?'Replay ':'Enter ')+m.name,{group:'Cutwater ice',hint:m.rule+
      (f.won[id]?' Best '+f.best[id]+'.':id==='school'?' Win the boots.':id==='crown'?' 18 coin and a bracelet.':' 7 coin.')},()=>{
      const taught=f.taught&&id!=='crown'?(f.taught+[...f.taught].slice(0,-1).reverse().join('')).slice(0,m.length):''
      f.run=start(id,f.key,calls,taught)
      c.log(m.intro+' '+calls+' '+(calls===1?'call':'calls')+' to change your partner’s line.')
    })
  }
  for(const [k,p] of Object.entries(partners))if(k!==f.key)add(k,'Pair with '+p.name,{hours:0,group:'Boot bench',hint:p.pitch},()=>{
    f.key=k;c.log(p.offer)
  })
  if(f.won.school)add('book','Teach a line',{group:'Boot bench',hours:0,hint:'Change the partner’s steps in school or cup runs.'},()=>{f.book=true;c.log('The boy puts the slate on his knees.')})
}
