// The dog school lives at ranchChalk, reached from ranchYard. Holds spend a
// biscuit. A solo uses a whistle. Replay orders to undo all resources and
// broken planks without copying a field into the save. Settlement and trained
// companion bonuses are captured on entry. On exit look up a helper by id.
import {chosen,traits,ready,breeds,busy} from './base.mjs'
import {trials} from './trials.mjs'
import {directions,species,square,where,closed,initial,sweep,penAll,stateKey} from './sweep.mjs'

export const schoolInit=()=>({best:trials.map(()=>null),drive:null,mapPage:0,bone:false})
export const won=(s,k)=>s.best[k]!=null
export const all=(s,n)=>s.best.slice(n*3,n*3+3).every(Boolean)
export const clearCount=s=>s.best.filter(Boolean).length
const grade=s=>s.best.filter((x,i)=>x&&x<=trials[i].answer.length).length
const manual='N is up. Sweep the whole herd. The front animal moves first. Cow moves 2 but stops in mud. Ewe moves 1. Goat moves 1 or jumps a fence. Rabbit moves last, 1 the opposite way. Enter your own pen to leave. Planks break into fences behind you. Hold one with a biscuit or drive one alone with a whistle.'
function sketch(m,p){
  const row=['　ＡＢＣＤＥ']
  for(let i=0;i<5;i++){
    let line=String.fromCharCode(0xff11+i)
    for(let j=0;j<5;j++){
      const y=5*i+j,k=p.x.indexOf(y)
      const x=k>=0?m.kinds[k]:closed(m,p,y)?'#':species[m.board[y]]?'.':m.board[y]
      line+=x==='.'?'・':String.fromCharCode(x.charCodeAt(0)+0xfee0)
    }
    row.push(line)
  }
  return row.join('\n')
}
const summary=m=>m.kinds.map((k,i)=>k.toUpperCase()+' '+species[k]+' → '+square(m.pens[i])).join(' · ')
function plan(c){
  const f=c.f,s=f.white,a=chosen(f),ok=a&&ready(a)&&!busy(f,a)&&!a.preg
  const [muscle,yielding,nerve,foot]=ok?traits(a):[0,0,0,0]
  const h=Number(f.hound||s.bone)
  return {dog:ok?a.id:0,buddy:ok?a.name+' ('+breeds[a.breed].name+')':'Marn’s dog',
    limit:3+h+Number(f.settlement==='charter')+Number(!!ok&&!!a.blue)+Number(muscle>=4),
    holds:1+Number(nerve>=4)+Number(f.settlement==='common')+Number(c.done('derby:pasture')),
    solos:Number(foot>=4)+Number(f.settlement==='share')+Number(c.done('derby:lane')),
    send:Number(c.done('derby:first')||f.prizes.length>=2),
    hay:1+Number(yielding>=4)+Number(c.done('derby:pasture'))}
}
const describe=q=>q.buddy+' · '+q.holds+' biscuits · '+q.solos+' solo whistles · '+q.send+' pigeon signals · '+q.limit+' calls over par · '+q.hay+' hay per new field.'
const modeText={hold:'Hold',solo:'Drive only',send:'Signal'}
function resources(r){
  const n={hold:r.holds,solo:r.solos,send:r.send}
  for(const x of r.history)if(x.mode)n[x.mode]--
  return n
}
const orderText=(m,x)=>x.mode?modeText[x.mode]+' '+species[m.kinds[x.i]]+(x.d?' '+x.d.toUpperCase():''):x.d.toUpperCase()
const send=(m,p,i)=>({...p,x:p.x.map((v,j)=>j===i?-1:v),broken:p.broken|(m.board[p.x[i]]==='='?1<<p.x[i]:0)})
const run=(m,p,x)=>x.mode==='send'?send(m,p,x.i):sweep(m,p,x.d,x.mode,x.i)
export function boardScene(c){
  const f=c.f,s=f.white,r=s.drive
  if(!f.started)return 'Marn is calling for a hand with the new dog. Choose a free animal in the stock farm yard first.'
  if(!r)return ['White Drove school · '+clearCount(s)+'/15 fields · '+grade(s)+' at par or better.',
    describe(plan(c))+' Change leader in the yard stock book.',
    'A strong leader buys time. High Yield brings hay. Nerve helps hold. Foot helps split the herd. Two show ribbons or a pigeon race win at Twelve Towers grant one air signal.',
    all(s,0)?'Visit the winter table to settle the old promise. Clear Sparrow Cut and Well Head for the winter doors.':'Clear all three school fields for the winter table.'].filter(Boolean).join('\n\n')
  const m=trials[r.k],p=r.p,left=resources(r)
  return [m.name+' · '+r.history.length+'/'+r.cap+' calls · par '+m.answer.length+' · '+left.hold+' biscuits · '+left.solo+' whistles · '+left.send+' signals.',
    sketch(m,p)+'\nLowercase stock · capitals pens · # fence · ~ mud · = plank',
    where(m,p)+'\n'+summary(m),
    r.pending?modeText[r.pending.mode]+' '+species[m.kinds[r.pending.i]]+' on the next sweep.':'',
    r.history.length?'Orders · '+r.history.map(x=>orderText(m,x)).join(', '):'',
    r.history.length>=r.cap?'The daylight is gone. Undo a call or restart.':'',r.help?manual:'',
    r.solution?'Marn’s route from the start · '+r.solution.toUpperCase().split('').join(' '):''].filter(Boolean).join('\n\n')
}
function finish(c){
  const f=c.f,s=f.white,r=s.drive,m=trials[r.k],n=r.history.length,prior=s.best[r.k]
  const best=n<=m.answer.length&&(!prior||prior>m.answer.length)
  s.drive=null;s.best[r.k]=prior?Math.min(prior,n):n
  c.log(m.after+'\n\n'+n+' calls · '+(n<=m.answer.length?'par or better.':'par '+m.answer.length+'.')+(best?' Three coin for the white ribbon.':''))
  if(best)c.give('coin',3)
  if(!prior){
    const a=f.herd.find(a=>a.id===r.dog)
    if(a)a.trust=Math.min(6,a.trust+1)
    c.give('ranchHay',r.hay);c.xp('wild')
    c.log(r.hay+' hay for the yard.'+(a?' '+a.name+' trusts you a little more.':''))
    if(all(s,0)&&c.mark('drove','Took the white dog over the cuttings')){
      c.give('ranchDrove');c.log('Marn cuts you a whistle from a fork of elder. “Over the little bridge now and you’ll come to the winter table.”')
    }
    if(all(s,1)&&c.mark('cut','Heard the cobblers of Sparrow Cut'))c.give('ranchKid',2)
    if(all(s,2)&&c.mark('well','Drove a herd to Well Head'))c.give('ranchSalt',3)
    if(all(s,3)&&c.mark('doors','Opened all the doors on the white drove'))c.give('ranchCloak')
    if(all(s,4)&&c.mark('dog','Took the three dog trials')){
      c.give('ranchCollar');s.bone=true
      c.log('The collar belonged to the old dog. They cut it down for your wrist, keeping the plate. She will walk the line for you now.')
    }
  }
  if(grade(s)===15&&c.mark('white','Made par on all fifteen droves')){
    c.give('gem',2);c.log('The judges set two white stones in the point of a folded handkerchief. There is a clean whistle from a mile away, and an answer from three miles further.')
  }
}
function issue(c,x){
  const s=c.f.white,r=s.drive,m=trials[r.k]
  r.p=run(m,r.p,x);r.history.push(x);r.pending=null
  c.log(orderText(m,x)+' · '+where(m,r.p)+'.')
  if(penAll(r.p))finish(c)
}
function board(c,add){
  const s=c.f.white,r=s.drive,m=trials[r.k],p=r.p,left=resources(r)
  if(r.history.length<r.cap){
    for(const [d,label] of Object.entries(directions)){
      const x={mode:r.pending?.mode||'',i:r.pending?.i??-1,d},q=run(m,p,x)
      add('sweep'+d,label+(penAll(q)?' · all in':''),{group:'Whistle',hours:0,hint:where(m,q),disabled:stateKey(p)===stateKey(q)?'No movement.':''},()=>issue(c,x))
    }
    if(r.pending)add('unhold','Cancel special order',{group:'Whistle',hours:0},()=>{r.pending=null})
    else for(const mode of ['hold','solo','send'])if(left[mode])m.kinds.forEach((k,i)=>{
      if(p.x[i]<0)return
      const dx=Math.abs(p.x[i]%5-m.pens[i]%5),dy=Math.abs(Math.floor(p.x[i]/5)-Math.floor(m.pens[i]/5))
      if(mode==='send'&&dx&&dy)return
      const hint={hold:'Cost 1 biscuit on your next sweep. Leave this animal in place.',solo:'Cost 1 whistle on your next sweep. Only this animal will move.',send:'Use one signal and one call now. Lead this animal straight home, crossing fences. Requires its pen in the same row or column.'}[mode]
      add('dog'+mode+i,modeText[mode]+' '+species[k],{hours:0,group:mode==='send'?'Air signals':'Special orders',hint},()=>{
        if(mode==='send')issue(c,{mode,i,d:''})
        else r.pending={mode,i}
      })
    })
  }
  if(r.history.length){
    add('dogundo','Undo the last call',{group:'Practice',hours:0},()=>{
      r.history.pop();r.pending=null;r.p=r.history.reduce((p,x)=>run(m,p,x),initial(m));c.log('You run back a turn in the chalk.')
    })
    add('dogagain','Start this field over',{group:'Practice',hours:0},()=>{
      r.history=[];r.pending=null;r.p=initial(m);c.log(m.before)
    })
  }
  add('doghelp',r.help?'Fold the instructions':'Read the whistle instructions',{hours:0,group:'Practice'},()=>{r.help=!r.help})
  if(!r.solution)add('doganswer','Ask Marn to show the route',{hours:0,group:'Practice',hint:'Reveal a full solution from the start with ordinary sweeps.'},()=>{r.solution=m.answer})
  add('dogstop','Leave this field',{hours:0,group:'Practice',hint:'Discard this attempt.'},()=>{s.drive=null;c.log('Two fingers to your lips. The dog comes round the outside and sits squarely on your toes.')})
}
const groups=['School','Sparrow Cut','Well Head','Winter doors','Examinations']
export function drive(c,add){
  const f=c.f,s=f.white
  if(!f.started)return
  if(s.drive)return board(c,add)
  const open=[0]
  if(all(s,0))open.push(1,2)
  if(all(s,1)&&all(s,2))open.push(3)
  if(all(s,3))open.push(4)
  for(const n of open)if(s.mapPage!==n)add('grounds'+n,groups[n]+' · '+s.best.slice(n*3,n*3+3).filter(Boolean).length+'/3',{hours:0,group:'Change ground'},()=>{s.mapPage=n})
  for(let k=s.mapPage*3;k<s.mapPage*3+3;k++){
    const m=trials[k]
    add('drove'+k,m.name+(s.best[k]?' · best '+s.best[k]:''),{group:groups[s.mapPage],hint:'Par '+m.answer.length+'. '+summary(m)+'. Free. You can always undo.'},()=>{
      const q=plan(c)
      s.drive={k,...q,cap:m.answer.length+q.limit,p:initial(m),history:[],pending:null,solution:'',help:clearCount(s)===0}
      c.log(m.before+'\n\n'+describe(q))
    })
  }
}
