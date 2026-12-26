import {name,trades,home,change,prose} from './common.mjs'
import {menu,back} from './growing.mjs'
import {paint,bridge,lock} from './workyard.mjs'
import {stage,court,guide} from './workstage.mjs'
const tasks={hv:paint,hr:bridge,rh:lock,vh:stage,vr:court,rv:guide}
export const front='cradleDoor'
export const flats=()=>({appointment:'',inside:'',trials:{},paid:{},dear:{n:[],p:[]}})
const where=(f,k)=>trades[f.careers[k]].at
const fullName=(f,k)=>f.careers.n===f.careers.p?'Nel and '+f.boy:name(f,k)
const intro=(c,k)=>fullName(c.f,k)+' · '+trades[c.f.careers[k]].job+' · '+c.place(where(c.f,k)).name
export const letterNote=c=>c.f.appointment?'Visit '+intro(c,c.f.appointment)+'.':''
const go=(c,k)=>{
  const f=c.f,job=f.careers[k]
  f.page='';f.inside=k;f.appointment=''
  f.trials[job]??={s:tasks[job].start(),done:false,end:-1}
  c.move(front)
  c.log(prose(f,'“¤?” The hand on the door is a grown person’s hand. You are still not quite used to it.'))
}
const letters={
 hv:'We have a street of good houses, one night and enough paint for a single false front. Could you bring your old apron?',
 hr:'Have you ever had to wait on one end of a bridge while someone you loved walked across it in the dark?',
 vh:'Please come and work a few strings for me. No speaking required. I am hoping you will laugh.',
 vr:'You used to be good at telling a lie from a mistake. I may have both on my hands.',
 rh:'Do you remember the plug in the old bath? I seem to have a job doing that on a much larger scale.',
 rv:'Something has come down out of the heronry. I need a second voice, the sort that doesn’t frighten very small things.'
}
export function lettersScene(c){
  const f=c.f
  if(c.at===home&&f.page==='letters'){
    return ['n','p'].map(k=>intro(c,k)+' · Trust '+f[k]+'/8\n“'+letters[f.careers[k]]+'”').join('\n\n')+'\n\nMake an appointment, then follow the roads to work. If both children have the same trade, they work together. Finish a job for a key to that household.'
  }
  if(c.at!==front)return
  const k=f.inside,job=f.careers[k],q=f.trials[job],d=tasks[job]
  return intro(c,k)+' · '+d.title+'\n\n'+(q.end>=0?d.choices[q.end][1]+'\n\nYou have your own key now.':q.done?d.end:d.issue+'\n\n'+d.view(q.s))
}
const aside=[
  '“I used to think we had to get everything right the first time,” says Nel. “Then I saw you unpick a whole square and put it in again at two in the morning.”',
  '“I didn’t know I could change my mind,” says §. “You’d think I would have known that. The number of times you had to ask me if I wanted something for breakfast.”'
]
function task(c,add,k){
  const f=c.f,job=f.careers[k],q=f.trials[job],d=tasks[job]
  const district=where(f,k)
  if(q.end>=0){
    const [,,id,n]=d.choices[q.end]
    if(f.paid[job]!==c.day)add('help','Work a shift together',{hours:3,hint:'Once daily. Take '+n+' × '+c.item(id).name+'.'},()=>{
      f.paid[job]=c.day;c.give(id,n);c.xp('heart');change(f,{[k]:1})
      c.log('The day goes quickly. On the way back you notice you have fallen into the habit of walking at exactly the same pace.')
    })
    add('row','Take the back stair to Damson Row',{hours:1},()=>{f.inside='';c.move(home);c.log('The rings of the tree are only a step apart here.')})
  }else if(q.done){
    for(const [i,[label,result,id,n]] of d.choices.entries())add('outcome'+i,label,{hint:'Permanent. A daily shift will pay '+n+' × '+c.item(id).name+'.'},()=>{
      q.end=i;c.xp('heart',2)
      c.mark('trade'+job,d.title+' · '+fullName(f,k))
      c.log(result+'\n\nA spare key changes hands. You can visit from Damson Row or take the back stair home.')
    })
  }else{
    const finish=text=>{q.done=true;return text}
    d.play(q.s,(id,label,hint,run,disabled='',group=d.title)=>add(id,label,{hours:0,hint,disabled,group},()=>c.log(run())),finish)
    add('reset','Start the job again',{hours:0,hint:'Reset this attempt only.'},()=>{q.s=d.start();c.log('You lay it all out from the beginning.')})
    if(f[k]<4)add('tea','Have a pot of tea with '+name(f,k),{hint:'A story from home. One trust. At 4 trust ask your child for advice.'},()=>{
      const i=f.dear[k].length
      f.dear[k].push(i);change(f,{[k]:1})
      c.log(f.quilt[i].t+'. '+(f.quilt[i].m?'“'+f.quilt[i].m+'” ':'')+[
        '“You kept that? I thought it went out with the old things.”',
        '“I remember your face that day. I’d never seen anyone look so tired.”',
        '“Do you know I thought about that the whole time I was away?”',
        '“Come a bit closer. I’ve something to tell you.”'
      ][i])
    })
    else add('advice','Ask how '+name(f,k)+' would do it',{hours:0,hint:'Get a route through this job.'},()=>c.log(prose(f,aside[Number(k==='p')])+'\n\n'+d.advice))
  }
  add('street','Step out to '+c.place(district).name,{hours:0,hint:'Keep unfinished work.'},()=>{f.inside='';c.move(district);c.log('You go out by the front door.')})
}
export function lettersActions(c,add){
  const f=c.f
  if(c.at===front)return task(c,add,f.inside)
  if(c.at===home){
    if(!f.page)menu(c,add,'letters','Read the children’s letters','Go to work with your grown children.')
    if(f.page!=='letters')return
    back(c,add)
    for(const k of ['n','p']){
      const job=f.careers[k]
      if(k==='p'&&job===f.careers.n)continue
      if(f.trials[job]?.end>=0)add('key'+k,'Visit '+fullName(f,k)+' by the back stair',{hint:c.place(where(f,k)).name},()=>go(c,k))
      else add('appoint'+k,'Arrange a visit · '+fullName(f,k),{hours:0,hint:tasks[job].title+' · '+c.place(where(f,k)).name},()=>{
        f.appointment=k;f.page='';c.log(letterNote(c))
      })
    }
    if(f.appointment)add('later','Put off the visit',{hours:0},()=>{f.appointment='';f.page='';c.log('Another day will do.')})
  }else for(const k of ['n','p']){
    if(c.at!==where(f,k)||k==='p'&&f.careers.p===f.careers.n)continue
    if(f.appointment===k||f.trials[f.careers[k]])add('door'+k,'Visit '+fullName(f,k),{hours:0,hint:tasks[f.careers[k]].title},()=>go(c,k))
  }
}
