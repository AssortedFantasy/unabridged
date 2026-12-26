// Rehearsals use the same map constructor, movement, civilian choices,
// fire and pack as the night. Local layout dice, copied consumables, no
// estate receipt. Limit retained state to a six-slot script and one undo.
import {make,building,breeds,spawn,compass,label,zero,step,arena} from './site.mjs'
import {enlist} from './partner.mjs'
import {beat} from './hunt.mjs'
import {weatherStep} from './air.mjs'
import {go} from './turn.mjs'

const exams={
  out:['The last boat','Get everybody out including yourself. No more than ten beats to get outside yourself.',
    [[0,9,3],[1,12,6],[4,10,8]],(g,r)=>r.saved===r.folk.length&&r.escaped&&g.drill.leftAt<=10&&g.life>0],
  bells:['The goat bell','Stop at least two. Nobody dead. Stay on your feet.',
    [[2,11,1],[0,11,5],[3,10,10]],(g,r)=>r.stopped>=2&&!r.dead.length&&g.life>0],
  lamp:['The lamp upset','Get everyone through alive. No burnt room. Finish with every fire out.',
    [[4,10,1],[0,9,6],[4,12,10]],(g,r)=>!r.dead.length&&g.life>0&&!g.map.some(m=>m?.fire||m?.damage>=3)],
  sky:['The flying chair','Get someone out by heron flight. Save everyone.',
    [[1,11,1],[1,9,4],[2,12,8],[3,10,14]],(g,r)=>g.bird.flown&&r.saved===r.folk.length&&g.life>0],
  glass:['A house in mourning','One person starts down. Get every adult to shelter. Keep the walls standing.',
    [[3,10,2],[5,12,7]],(g,r)=>r.saved===r.folk.length&&g.life>0&&!r.broken],
  own:['Your own attack','Try any approach. No examination mark.',[],()=>false],
}
const title=k=>exams[k][0]
const script=v=>v.map(([type,side,t])=>breeds[type].name+' '+label(side)+' at '+t).join(' · ')
export const model='siegeModel'
const fresh=()=>({dice:1,line:[],side:9,delay:1,edit:false})
export function offer(c,add){
  if(!c.done('siege:leads'))return
  add('model','Open the model house',{...zero,hint:'Safe trials on this floor plan. Design a pack attack or sit a watch examination.'},()=>{
    c.f.stage??=fresh()
    c.move(model)
    c.log('Mari lays a mirror on the kitchen table. Under the silver you can just see yourself bending over a kitchen table.')
  })
}
function dummy(c,s){
  let v=s.dice
  const rand=n=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return Math.floor(v/4294967296*n)}
  const local=Object.create(c,{rand:{value:rand},pick:{value:a=>a[rand(a.length)]}})
  return make(local,building(c))
}
export function table(c){
  const s=c.f.stage,g=dummy(c,s)
  const scheme=g.map.slice(0,9).flatMap((m,i)=>m?[label(i)+' '+m.name+' ['+step(g,i).map(label).join(' ')+']']:[])
  return 'Safe rehearsal. The household, gear and weather are real. The supplies and wounds are copies. No effect on your one real attack. Outside actions that take time end practice.\n\n'+
    'Plan '+s.dice+' • start '+label(g.at)+' • shelter '+label(g.escape)+' • broken path '+g.cut.map(label).join('–')+'\n'+scheme.join(' · ')+'\n'+
    g.folk.map(p=>p.name+' '+label(p.at)).join(' · ')+
    (s.edit?'\n\n'+(script(s.line)||'No attackers yet.')+'\nNext • '+label(s.side)+' at beat '+((s.line.at(-1)?.[2]||0)+s.delay)+'. Six places.':
      '\n\nTwo distinct passes earn the coach’s slate. Passed • '+(Object.keys(c.f.passes).map(title).join(', ')||'none')+'.')
}
const prompts={
  out:'You can hear a man on the bank shouting he won’t wait. He means it.',
  bells:'On the table, the goat bell rings without a hand to touch it.',
  lamp:'“Don’t look at me,” says Mari, laying a hand over her mouth. Smoke issues between her fingers.',
  sky:'The Queen of Birds has lent you a very small feather. It puts an extraordinary shadow over the table.',
  glass:'In the glass the light goes out. It comes back faintly, one room at a time.',
  own:'A rat in the thatch moves very carefully away from the table.'
}
function open(c,k){
  const f=c.f,s=f.stage,g=dummy(c,s)
  g.pack=[]
  const list=k==='own'?s.line:exams[k][2]
  for(const [type,from,due] of list)spawn(g,type,from,due)
  for(const b of g.pack)b.seen=true
  g.limit=Math.max(22,g.pack.at(-1).due+9)
  if(k==='glass'){const p=g.folk[0];p.hp=0;p.down=7;p.order='hold'}
  if(k==='lamp'){g.map[7].fire=1;g.map[7].water+=2}
  enlist(c,g)
  g.drill={k,spent:{},leftAt:99}
  f.game=g;f.undo=null
  go(g);c.move(arena)
  c.log('Rehearsal • '+prompts[k]+' '+exams[k][1]+'\n'+script(list))
}
export function bench(c,add){
  const f=c.f,s=f.stage
  add('fold','Close the model',{...zero},()=>{c.move('deedsYard');c.log('The surface clouds over and you are left looking at the ceiling.')})
  add('edit',s.edit?'Back to exams':'Arrange your own attack',zero,()=>{s.edit=!s.edit;c.log(s.edit?'Set a side, choose a gap from the previous arrival, then add a beast.':'Put the paper beasts back into their box.')})
  if(!s.edit){
    add('angle','Turn the mirror',{...zero,hint:'Cycle four fixed layouts for outside paths, shelter and openings. The real attack has its own layout.'},()=>{
      s.dice=s.dice%4+1;c.log('Plan '+s.dice+'. A slightly different view from the same window.')
    })
    for(const k of Object.keys(exams)){
      if(k==='own'||k==='sky'&&!c.done('bastion:crown')||k==='glass'&&!c.done('siege:names'))continue
      add('try'+k,title(k)+(f.passes[k]?' • passed':''),{...zero,group:'Watch exams',hint:exams[k][1]+' '+(k==='lamp'?'Fire and two pails in B3. ':'')+script(exams[k][2])},()=>open(c,k))
    }
    return
  }
  if(s.line.length){
    add('tryown','Start rehearsal',zero,()=>open(c,'own'))
    add('pop','Take the last beast off',zero,()=>{s.line.pop();if(!s.line.length&&!s.delay)s.delay=1;c.log('One wooden beast back in the box.')})
  }
  if(s.line.length===6)return
  for(const [i,n] of compass.entries())if(i+9!==s.side)add('approach'+i,'From '+n,{...zero,group:'Approach'},()=>{s.side=i+9;c.log(n+' • '+dummy(c,s).map[s.side].name)})
  for(const n of [0,1,3,6])if(n!==s.delay&&(s.line.length||n))add('gap'+n,n?'After '+n+' beat'+(n===1?'':'s'):'Together',{...zero,group:'Approach'},()=>{s.delay=n;c.log(n?'Gap of '+n+'.':'Side by side.')})
  for(const [id,b] of breeds.entries())add('cast'+id,'Add '+b.name,{...zero,group:'Pack',hint:b.desc},()=>{
    s.line.push([id,s.side,(s.line.at(-1)?.[2]||0)+s.delay])
    c.log(script(s.line))
  })
}
export function caption(g){
  return g.drill?'Rehearsal • '+title(g.drill.k)+' • '+exams[g.drill.k][1]+' Copied supplies.\n':''
}
export function endPractice(c){
  c.f.game=null;c.f.undo=null
  if(c.at===arena)c.move(model)
}
export function grade(c,g,r){
  const k=g.drill.k,pass=exams[k][3](g,r)
  c.log('Rehearsal • '+title(k)+(k==='own'?'':pass?' passed':' missed')+'. '+r.saved+'/'+r.folk.length+' outside, '+r.dead.length+' lost, '+r.stopped+' pack stopped, '+r.broken+' doors broken. '+(r.escaped?'You left on beat '+g.drill.leftAt+'. ':'')+'Everything in the mirror stays there.')
  if(pass&&!c.f.passes[k]){
    c.f.passes[k]=true;c.xp('heart',1)
    if(Object.keys(c.f.passes).length===2){
      c.mark('coach','Taught the night watch on a model house')
      c.give('siegeCoach')
      c.log('Mari gives you the slate. You can now read three beats ahead in the real attack.')
    }
  }
  endPractice(c)
}
export function coaching(c,add){
  const f=c.f,g=f.game
  if(g.drill){
    if(f.undo)add('undo','Retrace the last beat',{...zero,group:'Practice',hint:'Once per new beat. Restore the position just before it.'},()=>{
      f.game=f.undo;f.undo=null;go(f.game);c.log('Mari draws a wet finger across the glass. The hand of the clock slips back.')
    })
    add('drop','End rehearsal',{...zero,group:'Practice',hint:'Return to the table. No result.'},()=>{endPractice(c);c.log('The silver settles flat again.')})
  }
  if(g.drill||c.done('siege:coach'))add('ahead','Read three beats ahead',{...zero,group:'Read',hint:'Predict the next three beats if you stay as you are, without acting. No time passes.'},()=>{
    const view=JSON.parse(JSON.stringify(g)),lines=[]
    for(let i=0;i<3&&!view.done;i++){
      view.events=[]
      beat(view,weatherStep)
      const live=view.pack.filter(b=>b.at>=0).map(b=>b.name+' '+label(b.at))
      lines.push('Beat '+view.turn+' • '+(live.join(', ')||'quiet')+'. '+view.events.join(' '))
    }
    c.log(lines.join('\n')+'\nAn order will change what you see.')
  })
}
