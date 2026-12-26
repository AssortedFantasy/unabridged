import {begin,shots,analyse,forms,names,tricks} from './hand.mjs'
import {people} from './people.mjs'
import {standLine,shouts} from './stand.mjs'
import {students,pupilShot} from './school.mjs'

export function rules(s){
  return 'Start at 5. Hit an open number. It shuts and your rival must catch there. A tap moves one and gains 1 breath (max 4), a drive two, a cut three for 1 breath. Catching costs 1 per step beyond two from the catcher’s last position. Leave them short of breath or with no shot to win a point. One trick each per rally. '+forms[s.form][1]
}
export function board(s){
  const open = Array.from({length:9},(_,i)=>i+1).filter(i=>!s.closed.includes(i)&&!s.seq.slice(s.form===6?-3:0).includes(i))
  const bolts=[...new Set(s.closed)].sort().join(' ')
  return 'Open '+(open.join(' ')||'none')+(bolts?'   ·   Bolted '+bolts:'')+'   ·   Path '+s.seq.split('').join('–')+(s.form===2?'   ·   Call '+s.call+' fills breath':'')
}
export function preview(m){
  const s=m.next, n=m.win?0:shots(s).length
  return !n?'Win · '+(m.win||'no reply'): 'Breath '+s.b+' vs '+s.a+' · '+n+' '+(n===1?'reply':'replies')
}
const score = g=>g.us+'–'+g.them
export function matchScene(f){
  const g=f.match,s=g.s,p=people[g.id]
  const tag=(x,t,b,k)=>x+' at '+t+' · '+b+' breath'+(k>=0?' · '+names[k]:'')
  return [forms[s.form][0]+' · '+score(g)+' to '+g.goal+'   |   '+tag('You',s.x,s.a,s.f)+'   |   '+tag(g.name||p.name,s.y,s.b,s.g),
    board(s),g.line, g.learn?rules(s):forms[s.form][1],
    g.learn?[...new Set([s.f,s.g])].map(k=>k<0?'':names[k]+' · '+tricks[k]).filter(Boolean).join('   '):'',
    standLine(g),g.help].filter(Boolean).join('\n\n')
}
function choose(c,g,s){
  if(g.kind==='exam')return pupilShot(c.f.classroom[c.f.pupil],s)
  const list=analyse(s,g.depth,g.id)
  const e=[15,7,3,1,0][g.depth]
  const good=list.filter(m=>m.value>=list[0].value-e)
  return c.pick(good)
}
function send(c,g,m,us){
  const s=m.next
  g.s=s
  const end=m.win || (!shots(s).length?'no reply':'')
  g.line+=(us?'You':g.name||people[g.id].name)+' · '+m.label+(end?' ('+end+').':' → ')
  if(!us&&!end)g.line=g.line.slice(0,-3)+'.'
  if(us&&m.t>=0) g.flourish++
  if(end){
    g[us?'us':'them']++
    if(us&&s.seq.length>g.longest)g.longest=s.seq.length
    if(us&&!m.win)g.traps++
    if(us&&g.fans){
      if(!g.endings.includes(m.z))g.endings.push(m.z)
      if(m.win==='out of reach')g.wide++
    }
    if(us&&s.seq.length<=3)g.aces++
    c.log(g.line+' '+score(g)+'.')
  }
  return !!end
}
function serve(c,g,reverse=false){
  g.help=''
  g.threats=null
  g.line=''
  const theirTurn=(g.us+g.them+g.first+(reverse?1:0))%2===1
  g.baseTricks=g.flourish
  g.reverse=reverse
  const closed=c.pick(['1','4','2','3','6','7','8','9','18','29','36','47','19','28','37','46'])
  const form=g.form
  const call=c.pick([1,2,3,4,6,7,8,9].filter(n=>!closed.includes(n)))
  const skill=g.partner>=0&&theirTurn?g.partner:c.f.skill
  const breath=g.wind?4:3
  g.s=theirTurn?begin(form,closed,g.id,skill,call,3,breath):begin(form,closed,skill,g.id,call,breath,3)
  if(theirTurn){
    // From 5, a fresh receiver can reach even the end shutters.
    const hit=choose(c,g,g.s)
    send(c,g,hit,false)
    c.log(g.line)
  } else c.log('Your serve. '+board(g.s)+'.')
}

export function start(c,id,kind,form,goal=2,partner=-1){
  const f=c.f,p=people[id]
  const g=f.match={id,kind,us:0,them:0,first:c.rand(2),form,goal,partner,
    wind:kind!=='cup'&&(f.wind||c.trait('speed')>0||c.state.bag.knStep>0),depth:kind==='cup'?Math.min(4,p.depth+1):p.depth,
    longest:0,aces:0,traps:0,flourish:0,learn:!f.played}
  if(kind!=='cup')f.wind=false
  if(kind==='exam')g.name=students[f.pupil].name
  c.log((g.name?g.name+' takes the other end.':p.intro)+' '+forms[g.form][0]+'. First to '+goal+'.'+(g.wind?' You start each point with 4 breath.':''))
  serve(c,g)
}

// A requested line also marks the opponent's immediate winners against
// other strokes. No random picks, and no hints survive a changed position.
function study(g){
  const list=analyse(g.s,3)
  g.threats={}
  for(const m of list){
    if(m.win)continue
    const reply=shots(m.next).find(r=>r.win||!shots(r.next).length)
    if(reply)g.threats[m.label]=reply.label+' wins for them'
  }
  let m=list[0]
  const line=[],outcome=m.value>=100?'You can force the point.':m.value<=-100?'They can force the point.':'Still in play after four strokes.'
  for(let i=0;i<4;i++){
    const end=m.win||(!shots(m.next).length?'no reply':'')
    line.push((i%2?(g.name||people[g.id].name):'You')+' · '+m.label+(end?' ('+end+')':''))
    if(end||i===3)break
    m=analyse(m.next,2-i)[0]
  }
  return outcome+' '+line.join(' → ')+'.'
}
export function matchActions(c,add,finish){
  const f=c.f,g=f.match,s=g.s
  for(const m of shots(s)){
    const opts={hours:0,group:m.t<0?'Return':names[m.t]+' · once this point',hint:[preview(m),g.threats?.[m.label],m.t>=0?tricks[m.t]:''].filter(Boolean).join(' · ')}
    add('hit'+m.z+(m.t>=0?'t':''),m.label,opts,()=>{
      g.help='';g.line='';g.threats=null
      if(send(c,g,m,true)||send(c,g,choose(c,g,g.s),false)){
        if(g.us>=g.goal||g.them>=g.goal) finish(c,false)
        else serve(c,g)
      }else c.log(g.line)
    })
  }
  const group='Bench'
  shouts(c,add,g)
  if(!g.let||g.extraLet)add('let','Change the serve',{group,hours:0,hint:'Replay this point with the opposite server and fresh shutters. '+((g.let?0:1)+(g.extraLet?1:0))+' left. Spent shouts stay spent.'},()=>{
    if(g.let)g.extraLet=false
    g.let=true
    g.flourish=g.baseTricks??g.flourish
    c.log('A white handkerchief drops. They change ends and move the stalls.')
    serve(c,g,!g.reverse)
  })
  add('study','Ask for a line',{group,hours:0,hint:'See a four-stroke forecast and mark any shots that let them win immediately. Free.'},()=>{
    g.help=study(g)
    c.log(g.help)
  })
  add('rules',g.learn?'Fold the rules':'Read the rules and tricks',{group,hours:0},()=>{g.learn=!g.learn;c.log(g.learn?rules(s):'You tuck the sheet under your cap.')})
  add('fold','Concede the match',{group,hours:0,hint:'No pay or supper table result. Conceding a defence costs you the title. Conceding in the Plate knocks your pair out. Walk away to pause.'},()=>finish(c,true))
}
