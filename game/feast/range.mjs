// The revolving range. feast:debut unlocks custom shows, feast:chairs
// or feast:counter settles the levy. feast:premiere publishes f.premiere
// to supper with the three plated dishes (name, score, strongest taste).
import {words,pans,change,at,won,solve,stations} from './wheel.mjs'
import {patron,show} from './repertory.mjs'
export const stage='feastRange'
export const rangePlace={name:'The Revolving Range',links:['feastHearth'],desc:'Three pans ride on a wheel. A flame flicks at one, a plume of steam bathes another. The third sticks out into the cool air of a little theatre.'}
export const rangeItems={
 feastHandle:{name:'Brass crank',slot:'tool',tags:'brass metal tool',traits:{craft:1,focus:2},value:25,desc:'A patent coupling for reversing the wheel at the Revolving Range. Fit to turn a coach round.'},
 feastSeat:{name:'Round loaf',tags:'food grain bread ration',value:5,desc:'Enough spring in the crust to sit on. Eat to heal 6 or set it out at supper.'},
 feastStick:{name:'Boxwood counting sticks',slot:'offhand',tags:'wood tool',traits:{focus:3,lore:1},value:21,desc:'Edges worn to a shine by the chair collector’s thumb.'},
 feastTicket:{name:'Painted handbill',slot:'charm',tags:'paper art',traits:{speech:2,heart:1},value:13,desc:'All eight patrons helped cover the costs of the printing. All eight appear in the front row.'}
}
const verse=s=>[...s].map(x=>words[x]).join(' → ')
const tastes=['sweet','sharp','deep']
const hand={pot:'s',fire:'f',press:'c',foam:'c',ice:'c',smoke:'f'}
function card(p){
 const lead=p.v.indexOf(Math.max(...p.v))
 let score=hand[p.method]
 // A longer cook needs more beats. Interleave tied flavours in menu order.
 const values=p.v.slice()
 while(score.length<6&&values.some(Boolean)){
  const i=values.indexOf(Math.max(...values))
  score+='csf'[i];values[i]--
 }
 return {name:p.name,score,lead,named:!!p.key}
}
const cast=f=>f.bills.filter(i=>i>=1&&i<=8).length
function plan(f,i){
 if(i!==-1)return show(i)
 return {index:i,guest:-1,title:f.showTitle||'House special',score:f.cards.map(v=>v.score),names:f.cards.map(v=>v.name),open:'Tol paints your name on the playbill. The audience shuffles in, wondering what sort of show they have paid to see.',close:'For a few seconds every single person in the room is busy eating. Then a spoon taps on a plate. The noise grows and grows.'}
}
function couplings(c){
 if(c.done('supper:room')||c.has('feastHandle'))return 99
 return Number(c.done('supper:first'))+Number(c.done('supper:five'))+Number(c.done('supper:family'))
}
function parts(c,i){
 const f=c.f,s=plan(f,i),solution=solve(s.score)
 const extra=Number(i<=0)+Number(s.guest>=0&&f.calls[s.guest]>=2)+Number(f.end==='bridge')
 return {beats:(solution?.length||18)+extra,reverse:couplings(c),solos:Number(f.end==='haven')+Number(c.done('feast:counter'))}
}
function price(f,i){
 if(i!==-1)return i===0?5:i<9?11:18
 return 12+new Set(f.cards.map(x=>x.lead)).size*3+f.cards.filter(x=>x.named).length*4+new Set(f.cards.map(x=>x.name)).size*2
}
const menu=f=>f.cards.map((v,j)=>pans[j]+' · '+v.name+' ('+tastes[v.lead]+') · '+verse(v.score)).join('\n')
function get(c){
 const f=c.f,p=f.play,s=plan(f,p.i),v=at(s.score,p.seq)
 const rev=p.reverse-p.seq.filter(m=>m>=3&&m<6).length,solo=p.solos-p.seq.filter(m=>m>=6).length
 return {s,p,v,rev,solo}
}
const basics='Give one pan fire. The next gets steam and the third cools. Match each line from left to right. A wrong step waits, except fire when cooling is due costs one step of progress. Finished pans come off automatically.'
export function rangeScene(c){
 const f=c.f
 if(!f.open||!f.meals)return 'Wick wants to see you serve one traveller at the inn before she lets you take a turn with the range.'
 if(!f.play){
  if(f.compose)return 'Bring three finished dishes from the Long Kitchen to write your own show. Each step uses one of the three stations. The method sets the first step. Sweet adds cooling, sharp steam and deep fire, up to six steps per dish.\n\n'+menu(f)+(f.plate?'\nReady · '+f.plate.name:'')
  return f.bills.length?'Tol has sold tickets to '+cast(f)+'/8 patrons. '+(cast(f)<3?'Play for three to learn why he wears a painter’s cap.':'')+(f.premiere?' Last original show · '+f.premiere.title+'.':''):'In the front row a boy with white hair sits waiting for the bell. The first show is on the house.'
 }
 const {s,p,v,rev,solo}=get(c)
 return s.title+' · '+(p.beats-p.seq.length)+' beats left'+(p.reverse?' · '+(rev>80?'unlimited':rev)+' reversals':'')+(solo?' · '+solo+' solos':'')+'\n'+s.names.map((n,j)=>pans[j]+' · '+n+' · '+(verse(s.score[j].slice(v[j]))||'covered')).join('\n')+'\n\n'+(won(s.score,v)?'Ring for service.':p.seq.length===p.beats?'Out of time. Undo a beat or start again.':basics)
}
function start(c,add,i){
 const f=c.f,s=plan(f,i),opts=parts(c,i)
 const text=(s.guest>=0?patron[s.guest]+' · ':'')+s.title
 const hint=opts.beats+' beats · '+price(f,i)+' coin'+(i>9?' · Final choice.':'')+(s.guest>=0&&f.calls[s.guest]>=2?' Regular gives an extra beat.':'')
 add(i<0?'premiere':'play'+i,text,{group:i===-1?'Original show':i>9?'Settle the chair tax':'Bills',hint,hours:0},()=>{
  f.play={i,seq:[],...opts,paid:false};f.compose=false;c.log(s.open)
 })
}
function stageManager(c,add){
 const f=c.f
 if(c.state.bag.supperBill)add('tourFee','Collect a touring fee',{cost:{supperBill:1},hint:'20 coin and a basket of Canton ingredients.'},()=>{
  c.give('coin',20);for(const id of ['feastFig','feastCurd','feastCap','feastGrape'])c.give(id,2)
  c.log('Tol tacks the playbill from the Orange Kitchen above the one from your first performance. “We’re going to need a bigger board.”')
 })
 if(!f.bills.length)return start(c,add,0)
 for(let i=1;i<=8;i++)if(!f.bills.includes(i))start(c,add,i)
 if(cast(f)>=3&&!f.bills.includes(9))start(c,add,9)
 if(f.bills.includes(9)&&!f.bills.some(i=>i>=10)){
  start(c,add,10);start(c,add,11)
  add('terms','Read the collector’s terms',{hours:0,hint:'See the lasting rewards before choosing.'},()=>c.log('Empty chairs supplies three edible seats once a day. A feast for the counter gets you his counting sticks and a free solo at every future performance. Either way Tol gives you the brass crank, for unlimited reversals.'))
 }
 add('compose','Write your own kitchen play'+(f.cards.length?' · '+f.cards.length+'/3':''),{hours:0,hint:'Bring finished dishes here from the Long Kitchen.'},()=>{f.compose=true;c.log('Tol unrolls a clean length of paper for the bill.')})
 if(f.bills.includes(10)&&c.day!==f.bakeDay)add('seats','Bake three round loaves',{hours:1,hint:'Once each day.'},()=>{f.bakeDay=c.day;c.give('feastSeat',3);c.log('The carpenters line up for fresh seats. You put three aside.')})
}
function compose(c,add){
 const f=c.f,p=f.plate
 if(f.cards.length<3&&p){
  const v=card(p)
  add('copy','Use '+v.name,{hours:0,hint:verse(v.score)+'. Commit this plate. Withdraw as an apron lunch.'},()=>{
   f.cards.push(v);f.plate=null;c.log(pans[f.cards.length-1]+' · '+verse(v.score)+'.')
  })
 }
 if(f.cards.length)add('tear','Take the last dish as a lunch',{hours:0},()=>{f.cards.pop();c.give('feastLunch');c.log('You leave a space on the bill.')})
 if(f.cards.length===3){
  add('title','Name this performance',{hours:0,input:{label:'Title of the play',limit:36,initial:f.showTitle||'House special'}},answer=>{f.showTitle=answer||'House special';c.log('Tol mixes a bright vermilion for the lettering.')})
  start(c,add,-1)
 }
 add('postpone','Save the bill and go back',{hours:0},()=>{f.compose=false;c.log('You leave the bill on the wall.')})
}
function finish(c,s){
 const f=c.f,i=s.index,pay=price(f,i)
 c.give('coin',pay);c.xp('craft',2);c.log(s.close+'\n\nYour share is '+pay+' coin.')
 f.play=null
 if(i===-1){
  f.premiere={title:s.title,plates:f.cards}
  f.cards=[];f.showTitle='';c.mark('premiere','Wrote and staged an original kitchen play')
  c.log('Tol sets aside three little pans to take on tour. If you keep a table in the Orange Kitchen at Twelve Towers you can put the show on there.')
  return
 }
 f.bills.push(i)
 if(i===0){
  c.mark('debut','Made the sun rise on the Revolving Range')
  c.log('A little theatre at Twelve Towers is asking for advice. Teach the trick to the neighbours at the Orange Kitchen to have them lend a hand here.')
 }else if(i===9){
  c.mark('paint','Showed the sky painter his work')
  if(c.done('supper:room'))c.log('You tell him about Lis and her daughter. He puts down the counting sticks. “You mean someone’s actually eating in it? I thought I’d ruined it for good.”')
 }else if(i>=10){
  c.mark(i===10?'chairs':'counter',i===10?'Put the city on seats of bread':'Got the collector a job at the inn')
  c.give('feastHandle');if(i===11)c.give('feastStick')
  c.log('Tol brings you a brass crank that will reverse the wheel any number of times.'+(i===11?' The collector throws in his counting sticks.':' Bake three seats here each day.'))
 }else if(cast(f)===8){
  c.give('feastTicket');c.mark('patrons','Played for all eight patrons')
  c.log('All eight patrons have signed a handbill for you.')
 }
}
function rehearsal(c,add){
 const f=c.f,{s,p,v,rev,solo}=get(c)
 if(won(s.score,v)){
  add('curtain','Ring for service',{hours:2,hint:'Collect '+price(f,p.i)+' coin.'+(s.index>9?' Settle the chair tax permanently.':'')},()=>finish(c,s))
 }else if(p.seq.length<p.beats){
  if(c.done('supper:rise')&&!p.seq.includes(9))add('chorus','Call the neighbourhood chorus',{group:'Rehearsal',hours:0,hint:'Advance all three pans one step. Once a show.'},()=>{
   p.seq.push(9);c.log('Three cooks from the Orange Kitchen take a handle each. A little shadow sun runs up the wall.')
  })
  for(let m=0;m<9;m++){
   if(m>=6?!solo:m>=3&&!rev)continue
   const nv=change(s.score,v,m),g=m<3?'Turn the wheel':m<6?'Reverse the wheel':'Cook alone'
   const label=m>=6?'Advance '+pans[m-6]+' alone':stations(m).map((x,i)=>pans[i]+' '+words[x]).join(' · ')
   const preview=nv.map((n,i)=>n!==v[i]?pans[i]+(n===s.score[i].length?' done':n>v[i]?' advances':' slips'):'').filter(Boolean).join(', ')
   if(m>=6&&!preview)continue
   add('beat'+m,label,{hours:0,group:g,hint:preview||'No change.'},()=>{
    p.seq.push(m);c.log('Beat '+p.seq.length+'. '+(preview||'The pans turn without advancing.'))
   })
  }
  if(!p.paid)for(const id of ['feastLunch','supperPicnic'])if(c.state.bag[id])add('cast'+id,'Feed the cast · '+c.item(id).name,{group:'Rehearsal',cost:{[id]:1},hours:0,hint:'One solo for an apron lunch or two for a picnic. Spent even if you leave the show.'},()=>{
   p.paid=true;p.solos+=id==='feastLunch'?1:2;c.log('The players agree to watch one pan at a time while you work.')
  })
  add('cue','Ask Tol for the next cue',{group:'Rehearsal',hours:0,hint:'One move towards a solution without helpers.'},()=>{
   const q=solve(s.score,v)
   c.log(!q||q.length>p.beats-p.seq.length?'“We’re behind. Undo a beat, try a special turn or start again.”':'“Give '+pans[q[0]]+' the fire. Steam for '+pans[(q[0]+1)%3]+'. We can do it in '+q.length+' beats.”')
  })
 }
 if(p.seq.length){
  add('rewind','Undo the last beat',{group:'Rehearsal',hours:0},()=>{p.seq.pop();c.log('Tol draws the score back a line.')})
  add('again','Rehearse from the beginning',{group:'Rehearsal',hours:0},()=>{p.seq=[];c.log('Three fresh pans. The same three cues.')})
 }
 add('cancelShow','Take the bill down',{group:'Rehearsal',hours:0,hint:'Keep any original dishes on your bill. Clear this rehearsal.'},()=>{f.play=null;c.log('The audience gets a song instead.')})
}
export function rangeActions(c,add){
 if(!c.f.meals)return
 if(c.f.play)return rehearsal(c,add)
 if(c.f.compose)return compose(c,add)
 stageManager(c,add)
}
