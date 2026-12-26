import {holder,person,sweet} from './people.mjs'
import {story,year} from './saturdays.mjs'

export const ambitions={
 boat:['a ship','You get your command. In a drawer in your cabin are six open letters from people you once promised a berth. You make room for five. You give the sixth your own.','At the end of it all you still can’t pass a tall ship without looking to see who’s got the wheel.','affairsGlass'],
 music:['an opera','The last act goes on so long the sun comes up. An orange rectangle creeps down the back wall until the heroine is standing in it. It is the one effect you can never reproduce.','You leave the music in an unmarked box. For years afterwards you keep running into little tunes of yours all over Lorn.','affairsReed'],
 clinic:['a clinic','The first person through your door can’t afford the consultation. You treat her free. At the end of the day she comes back and washes every window in the place.','You know how to put a shoulder back in, but you’ll never have the right to hang a sign up over your door.','affairsShears']
}
export function start(c,id){
 const r=holder(c),p=person(c)
 r.promise=false
 r.trial={goal:id,sat:0,history:[],cash:r.win?2:1,warm:r.ease>=4?4:3,mine:0,theirs:0,home:0,
  row:'',plan:'',away:false,help:0,arrears:0,notes:[],pairings:0,own:0,attempts:0}
 c.log('Six mornings are hanging on six pegs inside the door. You lift the first one down. The sleeve of your coat is worn through where you lean to put the latch up for '+p.name+'.\n\nA woman is washing the stairs outside. “Dot, from downstairs. Don’t worry. I’ll do whatever you can’t get to.”'+(r.win?' You’ve saved a second wage from the day you met.':''))
}
const actions={W:'wages',C:'care',D:'dream',R:'rest'}
const list=row=>Array.from(row,i=>actions[i]).join(' / ')
const bound=(n,max=6)=>Math.max(0,Math.min(max,n))
const delta=n=>n>0?'+'+n:String(n)
const chapter=c=>story[c.f.focus][holder(c).trial.sat]
function change(obj){
 const labels={bill:'rent',care:'chores',warm:'warmth',theirs:'their dream',mine:'your dream',wing:'extra room',van:'live-in help'}
 return Object.entries(obj).filter(([k])=>labels[k]).map(([k,v])=>labels[k]+' '+delta(v)).join(' · ')
}
function apply(c,i){
 const t=holder(c).trial,[row]=chapter(c)
 const [,text,x]=chapter(c)[3+i]
 t.history.push(i)
 t.row=row;t.plan='';t.cost=2+(x.bill||0);t.chores=2+(x.care||0);t.help=0;t.rotate=0
 for(const [k,v] of Object.entries(x)){
   if(k==='bill'||k==='care')continue
   t[k]=k==='warm'?bound(t[k]+v):((t[k]||0)+v)
 }
 if(t.van&&t.sat>0)t.chores--
 c.log(text)
}
function pair(a,b,t){
 const both=a+b, wages=both==='WW'?3:Number(a==='W')+Number(b==='W')
 const care=Number(a==='C'||b==='C')
 const rest=both==='RR'?1:0
 const dream=(x,y)=>x==='D'?(y==='D'&&!t.wing?0:y==='C'?2:1):0
 return {wages,care,rest,theirs:dream(a,b),mine:dream(b,a)}
}
function summary(z){
 const l=[]
 if(z.wages)l.push(z.wages+' wages')
 if(z.care)l.push('1 chore')
 if(z.rest)l.push('1 warmth')
 if(z.theirs)l.push('their dream +'+z.theirs)
 if(z.mine)l.push('your dream +'+z.mine)
 return l.join(' · ')||'You’re in each other’s way.'
}
export function score(t){
 const z={wages:0,care:0,mine:0,theirs:0,rest:0}
 for(let i=0;i<t.plan.length;i++){
   const part=pair(t.row[i],t.plan[i],t)
   for(const k in z)z[k]+=part[k]
 }
 const spare=t.cash+z.wages-t.cost
 z.cash=bound(spare,8)
 z.unpaid=Math.max(0,-spare)
 z.undone=Math.max(0,t.chores-z.care-t.help)
 z.short=z.unpaid+z.undone
 z.warm=bound(t.warm+z.rest-z.short-Number(!t.plan.includes('R')))
 return z
}
const totals=(t,p)=>'Savings '+t.cash+'/8 · warmth '+t.warm+'/6 · '+ambitions[t.goal][0]+' '+t.mine+'/7 · '+p.dream+' '+t.theirs+'/7.'
const rules='Both at work earn 3. Care clears one chore per evening, even together. A dream gains 1, or 2 opposite care. Two dreams need separate rooms. Rest together for 1 warmth. Skip your own rest or leave a bill or chore to Dot and lose 1 warmth each. Savings pay bills automatically.'
export function trialScene(c){
 const r=holder(c),t=r.trial,p=person(c)
 if(t.sat===6)return p.old+'\n\n'+totals(t,p)+' '+(t.away?'You live apart.':'You share a door.')+' Dot has covered '+t.arrears+' shortfalls. Step outside to remember it all.'
 const [,title,detail]=chapter(c)
 const header='Saturday '+(t.sat+1)+' of 6 · year '+year[t.sat]+' · '+p.name+' at '+(p.age+year[t.sat])+' · '+title+'\n'+totals(t,p)
 if(t.crisis)return header+'\n\n'+p.separate+' A shortage of warmth has brought you to a parting. What will you do?'
 if(!t.row)return header+'\n\n'+(typeof detail==='function'?detail(t):detail)
 const z=score(t)
 return header+'\n\n'+p.name+' · '+list(t.row)+'\nYou · '+(list(t.plan)||'Plan four evenings')+'\n\n'+(t.plan.length===4?'Result':'So far')+' · rent '+(t.cash+z.wages)+'/'+Math.max(0,t.cost)+' · chores '+(t.help+z.care)+'/'+t.chores+' · savings left '+z.cash+' · your dream +'+z.mine+' · their dream +'+z.theirs+' · warmth → '+z.warm+(z.short?' · Dot covers '+z.short:'')+'.\n\n'+(t.plan.length<4?'Evening '+(t.plan.length+1)+' opposite '+actions[t.row[t.plan.length]]+'. ':'')+(t.wing?'Your two rooms can hold both dreams. ':'')+rules
}
const scraps=[
 'There are so few things in the cupboard that you can tell who is up first by the rattle of a particular cup.',
 'The household has acquired a cat. A man on the next street believes he owns it. You exchange little notes in the collar about its digestion.',
 'The wool of your good coat has taken the shape of a banister long since replaced.',
 'One evening somebody in the square calls you by the name of somebody’s parent. You turn to answer.',
 'You are both in the habit of going up the stairs counting. If either of you loses count you have to go back to the bottom.',
 'You wake in the middle of the night and listen. Somewhere far below you, a door is opening for the first time.'
]
const intimacy={
 c:['The salt on his upper lip tastes faintly of violets. That’s the cheap end of the baths.','He washes your hair with rainwater. There is a way he cups his hand over your eyes that makes you want to cry.','On hot afternoons you can lie side by side and keep your feet against the cool wall.'],
 l:['Liv has cold feet even in midwinter under three blankets. You take it in turns to go down for hot bricks.','She makes a model of your ear to take away on a job. “Just in case I’ve anything to tell you.”','Your shadows get together on the wall before you do. She throws the lamp scarf over them.'],
 p:['Pip has an elaborate system for rating your kisses. The judges are all corrupt.','A dark room and a candle behind a sheet. Pip can make ten different kinds of dog with their hands.','In a railway carriage Pip wakes with their hand still in your hair. “How far past our stop are we?”']
}
function settle(c){
 const r=holder(c),t=r.trial,z=score(t),p=person(c)
 let text=scraps[t.sat]
 if(z.rest){
   text+=' '+(sweet(r)?intimacy[c.f.focus][t.pairings%3]:'On your evening off you go to the pictures. Afterwards you argue all the way home about which of the two old men was the ghost.')
   t.pairings++
 }
 if(!t.plan.includes('R'))text+=' You spend another week too tired to finish a sentence.'
 if(z.short)text+=' Dot slips in after you’ve gone to bed. In the morning everything’s done. There’s a long rip in the knee of her stocking.'
 if(!z.theirs&&z.mine)text+=' “What about my turn?” asks '+p.name+'.'
 if(!z.mine&&z.theirs)text+=' You have begun to refer to your own plans in the past tense.'
 if(z.mine&&z.theirs)t.own++
 t.notes.push(t.row+' / '+t.plan)
 t.sat++;t.plan='';t.row='';t.arrears+=z.short;t.cash=z.cash;t.mine+=z.mine;t.theirs+=z.theirs;t.warm=z.warm
 if(t.warm===0&&!t.away){
   if(t.sat===6)t.away=true
   else t.crisis=true
 }
 c.log(text+'\n\n'+totals(t,p))
}
export function trialActions(c,add,wake){
 const t=holder(c).trial,p=person(c)
 if(t.sat===6){
   add('wake','Open the door to the present',{},()=>wake(c))
   return
 }
 if(t.crisis){
   if(!t.attempts)add('repair','Start again on equal terms',{hint:'Each give up 1 progress. Restore 3 warmth. Once per life.'},()=>{
     t.attempts=1;t.crisis=false;t.mine=bound(t.mine-1,99);t.theirs=bound(t.theirs-1,99);t.warm=3
     c.log('You take the futures you have promised each other and cross out the dates. For a month you live from one meal to the next.')
   })
   add('apart','Take separate rooms for good',{hint:'Two dreams can advance together. Continue as neighbours. Closes marriage in the present.'},()=>{
     t.crisis=false;t.away=true;t.wing=1;t.warm=2
     c.log('You find the system of knocking you worked out for emergencies works just as well when somebody has a spare ticket for the theatre.')
   })
   return
 }
 if(!t.row){
   chapter(c).slice(3).forEach(([label,,x],i)=>add('choose'+i,label,{hours:0,hint:change(x)},()=>apply(c,i)))
   return
 }
 const i=t.plan.length
 if(i<4){
   for(const [key,name] of Object.entries(actions)){
     add('do'+key,'Plan '+name,{hours:0,hint:summary(pair(t.row[i],key,t))+(key==='R'?' Counts as your rest.':'')},()=>{
       t.plan+=key;c.log('Evening '+(i+1)+' · '+p.name+' chooses '+actions[t.row[i]]+'. You choose '+name+'.')
     })
   }
 }else{
   const z=score(t)
   add('live','Live these years',{hint:'Commit the week. '+(z.short?'Dot covers '+z.short+'. ':'')+(!z.warm?'No warmth left. You may part.':'')},()=>settle(c))
 }
 if(i)add('undo','Undo last evening',{hours:0},()=>{t.plan=t.plan.slice(0,-1);c.log('You shake out the sheet and start that evening again.')})
 if(!i&&!t.rotate)add('shift','Ask '+p.name+' to exchange shifts',{hours:0,hint:'Move the first evening to the end once this week.'},()=>{
   t.row=t.row.slice(1)+t.row[0];t.rotate=1;c.log('“If you’ll remind me the night before.”')
 })
 if(!t.help){
   if(t.cash)add('pay','Spend one saved wage on laundry',{hours:0,hint:'Cover one chore this week.'},()=>{
     t.cash--;t.help=1;c.log('You collect the clothes still warm from the iron.')
   })
   if(c.state.bag.stageTicket)add('ticket','Give Dot a wagon ticket',{cost:{stageTicket:1},hours:0,hint:'She visits her family. The company covers two chores.'},()=>{
     t.help=2;c.log('Dot goes off with a hat box and a travelling rug. The actors make a tremendous to-do of helping out.')
   })
   if(holder(c).travel&&!t.usedTrip)add('neighbour','Call on a friend from the outing',{hours:0,hint:'Cover two chores once this life.'},()=>{
     t.usedTrip=true;t.help=2;c.log('An old acquaintance turns up with a carpet beater and a good deal of energy.')
   })
 }
}
