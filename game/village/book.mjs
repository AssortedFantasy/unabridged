import {age,alive,bond,act,name,jobName,note,trades} from './common.mjs'
import {planner,planScene,timely} from './diary.mjs'
const book=act('Family book')
export function account(c){
  const f=c.f,n=f.bookView==='news'?f.news:f.book
  if(f.grave){
    const g=f.graves.find(x=>x.id===f.grave)
    if(!g)return 'The old stone has been moved to make way for the new.'
    const p=f.people[g.id],child=f.family.includes(g.id)
    return g.name+' · '+g.age+' · '+jobName(g.job)+' · Died on day '+g.day+'.\nHeir · '+g.heir+'.'+
      (child?' You raised '+g.name+' at Long Cottage.'+(p?.fable?' The story you told them went “'+p.fable+'”':''):
        p?.spouse?' You married in Malt End. You can still taste the bog mint.':p?.walking?' You were walking out together.':g.friend?' A friend of yours.':'')+
      (g.coat?'\nAt Long Cottage you wrote “'+g.coat+'”':'')+
      (g.rite?'\n'+g.rite:'\nThe grave has yet to be marked.')+(g.passed?'\n'+g.passed:'')
  }
  if(f.bookView==='dead')return 'Names on the stones · '+f.lost+'. The sexton keeps the last twenty-four here. Personal bequests can be claimed even after a funeral.'
  return (f.bookView==='news'?'News from the row':'Births '+f.born+' · Weddings '+f.weds+' · Deaths '+f.lost)+'\n\n'+n.slice(f.page,f.page+8).join('\n')
}
// Spend the player's parcel only. The legal heir has already inherited at
// death. A second trade survives retraining, and can outlast the first grave.
function handDown(c,add,g){
  const f=c.f,owner=f.people[g.id]
  const choices=[]
  if(owner?.keptTrade)choices.push(owner.keptTrade)
  if(trades[g.job]&&g.job!==owner?.keptTrade?.job)choices.push({job:g.job,origin:g.name})
  for(const p of alive(f)){
    if(p.keptTrade||age(f,p)>=70)continue
    if(p.id!==g.heirId&&!p.parents.includes(g.id)&&!p.line?.includes(g.id)&&!p.parents.some(id=>f.people[id]?.parents.includes(g.id)))continue
    for(const {job,origin} of choices){
      book(add,'parcel'+p.id+job,'Pass '+origin+'’s '+jobName(job)+' tools to '+p.name,
        'Use your whole bequest. +3 trust. An extra '+jobName(job)+' shift each week they work. They keep their own trade.',()=>{
        g.taken=true;p.keptTrade={job,origin};bond(p,3)
        g.passed=p.name+' keeps '+origin+'’s tools.'
        note(c,g.passed+' You take the packet to the tool merchant. He knows what it will buy by the feel of it. “Will you want the name rubbed off?”\n\n'+
          (age(f,p)<18?'The small head shakes very hard.':'“Leave it. Put mine underneath.”'),true)
        c.mark('parcel','Passed on a trade in Malt End')
      },{hours:1,group:'In place of a bequest'})
    }
  }
}
function funeral(c,add,g){
  const f=c.f
  if(g&&!g.rite){
    const kin=alive(f).filter(p=>p.parents.includes(g.id)||f.people[g.id]?.parents.includes(p.id))
    const remember=(key,label,hint,line,inscription,cost,skill,effect)=>book(add,key,label,hint,()=>{
      g.rite=inscription;c.xp(skill,2);effect()
      for(const p of kin)bond(p,2)
      note(c,g.name+' · '+line+' '+inscription,true);c.mark('burial','Marked a grave in Chapel Row')
    },{cost,hours:3})
    remember('raise','Raise a plain stone','A name and trade. Kin gain trust.','The chisel works well in the damp. The last stroke of the last letter makes a sound like breaking a cup.','Here lies '+g.name+', '+jobName(g.job)+'.',{ore:1},'craft',()=>{})
    remember('wake','Keep a wake','Ease mourning across the lane. Kin gain trust.','The first hour everyone talks about the death. The next hour about the life. By the third hour they have remembered how often they laughed in this house.','For as long as we tell the story.',{bread:2},'heart',()=>{for(const p of alive(f))p.grief=Math.max(0,p.grief-5)})
    remember('page','Enter a remembrance','Record a name across generations. Gain one common school lesson for every pupil.','The children have to copy out your sentence. Each copy has a different word underlined.','Remember '+g.name+' among the people who worked here.',{ink:1},'lore',()=>{for(const p of alive(f))if(p.study&&age(f,p)<18)p.lessons=Math.min(8,p.lessons+1)})
  }
  if(g&&!g.taken&&(g.friend||g.share)){
    handDown(c,add,g)
    book(add,'legacy','Accept a bequest',[g.share?g.share+' coin':'',g.friend?c.item(g.gift).name:''].filter(Boolean).join(' and ')+'.',()=>{
      g.taken=true;c.give('coin',g.share);if(g.friend)c.give(g.gift)
      c.log('At the bottom of a drawer lined with old letters there is a packet with your name on it. Somebody went to some trouble over the knot.')
    })
  }
  book(add,'stones','Return to the stones','',()=>{f.grave=0;c.log('The stones run up the hill in six long rows.')})
}
export function pages(c,add){
  const f=c.f
  if(f.grave)return funeral(c,add,f.graves.find(x=>x.id===f.grave))
  for(const [key,label] of [['news','Everyday news'],['history','Family events'],['dead','Visit the stones']])if(f.bookView!==key)book(add,key,label,'',()=>{
    f.bookView=key;f.page=0;c.log('You run a finger down the list.')
  })
  const xs=f.bookView==='dead'?f.graves:f.bookView==='news'?f.news:f.book
  if(xs.length>8)book(add,'turn','Turn the page','Cycle through recent entries.',()=>{f.page=f.page+8<xs.length?f.page+8:0;c.log('Eight entries to a page.')})
  if(f.bookView==='dead')for(const g of xs.slice(f.page,f.page+8))book(add,'grave'+g.id,g.name,'Day '+g.day+' · '+(g.rite?'marked':'unmarked')+'.',()=>{
    f.grave=g.id;c.log('You stop at the place marked off for '+g.name+'.')
  },{group:'Chapel Row'})
}
export function calendar(c){
  const f=c.f
  const next=alive(f).flatMap(p=>[
    ...(p.end-f.day<=28?[p.name+' · last illness, about '+(p.end-f.day)+' days']:[]),
    ...(p.due?[p.name+' · expects a child on day '+p.due]:[]),
    ...(p.suit&&p.id<p.suit?[p.name+' and '+name(f,p.suit)+' · banns day '+p.date]:[])
  ])
  return 'Local day '+f.day+' · Year '+(1+Math.floor((f.day-1)/56))+'. One year is 56 days. This passes real time everywhere, including journeys, debts and any deadlines. People will age and die. The book keeps 40 family events and 24 graves.\n\n'+(planScene(c)||next.join('\n')||'The next fortnight looks quiet.')
}
export function timeActions(c,add){
  const f=c.f
  planner(c,add)
  for(const [label,n] of [['A day',1],['A week',7],['A season',14],['A year',56]]){
    const long=n>=14
    book(add,'pass'+n,(f.skip===n?'Confirm · ':'')+label+' in the lane','Advance '+n+' days everywhere. '+(long?'Review dates first.':'Until day '+(f.day+n)+'.'),()=>{
      f.waitDay=0;f.watchFor=''
      if(long&&f.skip!==n){f.skip=n;c.log('Spending '+n+' days here takes you to village day '+(f.day+n)+'. Choose the same length again to commit. Other adventures will see this time pass too. '+timely(c,n));return}
      f.skip=0;c.log(n===1?'You spend a day doing the work that never makes the book.':n===7?'A week of fires to be laid and accounts to be kept.':n===14?'The face at the window that greets you every morning is becoming familiar.':'Four times the light changes in the lane. You see a child you used to carry running errands all alone.')
    },{hours:long&&f.skip!==n?0:24*n,group:'Spend time'})
  }
}
