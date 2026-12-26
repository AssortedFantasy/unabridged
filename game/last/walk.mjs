import {roads,people,gifts,signs,meeting} from './roads.mjs'
import {precedents,voices} from './voices.mjs'
const house='The walking inn'
const idAt=(r,p)=>r.stops.find(s=>s.id===p)
const word=(r,p)=>p===-1?'the far bank':p===0?'the near bank':idAt(r,p).name
const powers=r=>[...r.aboard,r.guide].filter(Boolean).map(x=>people[x][2])
const knows=(r,x)=>powers(r).includes(x)
const used=r=>r.aboard.reduce((n,x)=>n+people[x][1],0)
const waiting=(c,r,s)=>s?.who&&(!c.f.saved[s.who]||r.reunion===s.who)&&!r.aboard.includes(s.who)
const show=(r,p)=>word(r,p)+' ('+p+')'
const proof=c=>Object.keys(c.f.proofs).length
const nameOf=id=>people[id][0]
const amount=(n,noun)=>n+' '+noun+(Math.abs(n)===1?'':'s')
const seatCost=k=>amount(people[k][1],'seat')
const intact=r=>r.axle>0&&r.food>=0
// A neighbour on the long street can hire the whole inn for another
// crossing. Their friend waits at the original stop. Both stay saved.
export function open(c,index,guest=''){
 const f=c.f,road=roads[index],voice=f.voice||'way',precedent=precedents(c)[voice]||precedents(c).way
 f.menu=''
 const r=f.walk={
   index,voice,ink:2+Number(precedent.n>=3),title:precedent.title,
   guide:guest||f.guide||'',reunion:guest?people[guest][3]:'',now:0,cut:[...road.order],left:road.stops.map(s=>s.id),stops:road.stops.map(s=>({...s})),
   gone:[],aboard:[],axle:3,food:3,seats:4,turn:0,proof:false,brake:false,held:false
 }
 if(knows(r,'bread'))r.food+=2
 if(knows(r,'saw'))r.axle+=2
 if(knows(r,'ink'))r.ink++
 if(f.kept==='you')r.ink++
 if(f.kept==='them')r.food++
 c.log(road.prose+'\n\nYou set your feet against the bar under the counter. The Fox and Firkin draws up one enormous leg and waits for you to say where.')
 if(guest)c.log(nameOf(guest)+' climbs up on the roof with half a ticket. Somewhere ahead on this road, '+nameOf(r.reunion)+' is holding the other half.')
}
const giftsLine=r=>[...r.aboard,r.guide].filter(Boolean).map(id=>nameOf(id)+' · '+(r.guide===id?'guide':seatCost(id))+' · '+gifts[people[id][2]]).join('\n')
function waitingLine(r,s){
 const [, ,gift,mate]=people[s.who]
 return ' · '+nameOf(s.who)+(r.detail?' · '+seatCost(s.who)+' · '+gifts[gift]+' · with '+nameOf(mate):'')
}
export function passage(c){
 const r=c.f.walk,spot=idAt(r,r.now),who=waiting(c,r,spot)
 const here=r.gap?'the gap at '+word(r,r.gap):word(r,r.now)
 const lines=[roads[r.index].title+' · '+here+' · '+amount(r.axle,'spoke')+' · '+amount(r.food,'meal')+' · seats '+used(r)+'/'+r.seats+' · '+r.ink+' ink.']
 if(who)lines.push(spot.who===r.reunion?'A familiar face at the stop. '+nameOf(r.reunion)+' holds half a ticket up to the window.':people[spot.who][4])
 if(r.reunion&&!r.aboard.includes(r.reunion)&&!waitingFor(r,r.reunion))lines.push('You missed '+nameOf(r.reunion)+'. Both friends keep their home. You can try again.')
 if(r.aboard.length||r.guide)lines.push(r.detail?giftsLine(r):'Riding · '+r.aboard.map(nameOf).concat(r.guide?[nameOf(r.guide)+' (guide)']:[]).join(', '))
 if(!r.turn&&r.index===0)lines.push('Each stride lands before the King cuts the marked street out of the road. Land on the cut and you break two spokes. A leap skips a street for one meal. Take people aboard before moving on.')
 if(r.left.length)lines.push('Ahead · '+r.left.map(p=>{
  const s=idAt(r,p),w=waiting(c,r,s)
  return p+' '+s.name+(s.sign==='-'?'':' ['+signs[s.sign]+']')+(w?waitingLine(r,s):'')
 }).join(r.detail?'\n':' → '))
 else lines.push('The far bank is one stride away.')
 const soon=r.cut.slice(0,knows(r,'lamp')?5:3).map(p=>show(r,p)+(r.left.includes(p)?'':p===r.now?' here':' behind'))
 if(soon.length)lines.push('Cut next · '+soon.join(' → ')+'.')
 if(r.proof)lines.push('A piece of the true page lies under the till.')
 return lines.join('\n\n')
}
function waitingFor(r,k){
 return idAt(r,r.now)?.who===k||r.left.some(p=>idAt(r,p).who===k)
}
function board(c,add,s,remote=false){
 const r=c.f.walk
 if(!waiting(c,r,s))return
 const [name,n,gift,pair,,line]=people[s.who]
 const seats=r.seats-used(r),mate=people[pair][0]
 add((remote?'reach':'seat')+s.who,(remote?'Reach ahead for ':'Give a seat to ')+name,{group:remote?'What lives will live':'Someone at the door',hours:0,
    disabled:n>seats?'Needs '+amount(n,'free seat'):'',hint:seatCost(s.who)+'. '+gifts[gift]+'. Wants to cross with '+mate+'.'+(remote?' Costs 1 ink.':'')},()=>{
    if(remote)r.ink--
    r.aboard.push(s.who)
    if(gift==='bread')r.food+=2
    if(gift==='saw')r.axle+=2
    if(gift==='ink')r.ink++
    c.log(line)
    if(r.aboard.includes(pair)||r.guide===pair)c.log(meeting(c,s.who,pair))
 })
}
function fail(c,reason){
 const r=c.f.walk
 c.log(reason+' The sign of the fox comes down. Someone starts to cry in the cellar.\n\nBeech smoke in the air. You are back at the beginning of the page. The people you met are still printed on it.')
 c.f.fail=(c.f.fail||0)+1;c.f.walk=null;c.f.menu='roads';c.f.repeat=r.index
}
function finish(c){
 const f=c.f,r=f.walk,i=r.index,newproof=r.proof&&!f.proofs[i],peopleCount=r.aboard.length
 const arrivals=r.aboard.filter(k=>!f.saved[k])
 if(!peopleCount&&!r.proof&&!f.roads[i])return fail(c,'You have crossed with nothing and nobody aboard.')
 const first=!f.roads[i]
 f.roads[i]=1
 if(r.proof)f.proofs[i]=true
 for(const k of arrivals)f.saved[k]=i+1
 const welcome=peopleCount?r.aboard.map(nameOf).join(', ')+(peopleCount===1&&r.aboard[0]!=='tub'?' comes':' come')+' down the steps.':'The inn kneels down, tired and empty.'
 const text=['There','is','room','for','you','too'][i]
 const word=newproof?'One word on the true page reads “'+text+'”.':f.proofs[i]?'The word “'+text+'” is safe on the true page.':'The Court keeps the missing word.'
 c.log(roads[i].arrival+'\n\n'+welcome+' '+word)
 if(newproof)c.give('lastLetter')
 if(arrivals.length)c.give('coin',arrivals.length*3)
 if(r.reunion&&!r.aboard.includes(r.reunion))c.log('The two pieces of the ticket go back in two separate pockets. The old address is still good.')
 if(first){c.mark('road'+i,roads[i].title);c.xp('heart',3)}
 for(const k of r.aboard){
   const paired=people[k][3]
   if(r.aboard.includes(paired)||r.guide===paired){
     if(f.pairs[k])continue
     f.pairs[k]=1;f.pairs[paired]=1;c.give('lastTicket')
     c.log(nameOf(k)+' and '+nameOf(paired)+' keep both halves of the ticket for you.')
   }
 }
 if(proof(c)===6)c.mark('whole','There is room for you too')
 if(Object.keys(f.saved).length===24)c.mark('all','No one left on paper')
 f.walk=null;f.menu='';f.repeat=null
 if(i===5&&first)c.log('An uncut sheet hangs in the doorway of the Court. There is a small figure printed on it, waiting to be addressed.')
}
function effects(c,r,d,mode){
 const land=idAt(r,d),sign=land?.sign,skip=mode==='track'
 const e={axle:0,food:0,ink:0,proof:false}
 if(mode==='hold'){
   if(r.cut[0]===r.now)e.axle=-2
   return e
 }
 if(mode==='jump'&&!knows(r,'sail'))e.food--
 if(mode==='charge')e.food--
 if(!skip){
   if(sign==='*'&&!knows(r,'axe'))e.axle--
   if(sign==='^'&&!knows(r,'ox'))e.food--
   if(sign==='!'&&!knows(r,'cloak'))e.food--
   if(sign==='~'&&!knows(r,'water'))e.axle--
   if(sign==='%'&&!knows(r,'water')){e.axle--;e.food--}
   if(sign==='#'&&!knows(r,'key')&&!knows(r,'lamp'))e.axle-=2
 }
 if(sign==='+')e.axle+=2
 if(sign==='o')e.food+=2
 if(sign==='?'){e.proof=true;e.ink++}
 if(r.cut[0]===d&&mode!=='song')e.axle-=2
 if(!['walk','jump','hold'].includes(mode))e.ink--
 return e
}
function cost(e){
 return ['axle','food','ink'].filter(k=>e[k]).map(k=>(e[k]>0?'+':'')+(k==='ink'?e[k]+' ink':amount(e[k],k==='axle'?'spoke':'meal'))).join(' · ')
}
function step(c,r,d,mode){
 const e=effects(c,r,d,mode)
 r.turn++
 r.axle+=e.axle;r.ink+=e.ink;r.food+=e.food
 if(e.proof)r.proof=true
 if(mode==='hold'){
   if(knows(r,'brake')&&!r.brake)r.brake=true
   else r.food--
 }else{
   if(d===-1)return finish(c)
   r.now=d;r.gap=0
   r.left.splice(0,r.left.indexOf(d)+1)
 }
 if(!intact(r))return fail(c,r.food<0?'Everyone is too hungry to go on.':'The last spoke splits.')
 let line=mode==='hold'?'You jam the bar against the wall.':'You set the taproom down on '+word(r,d)+'.'
 if(mode!=='song'&&r.cut.length){
  const p=r.cut.shift()
  if(p===r.now){
    r.now=0;r.gap=p
    r.gone.push(p)
    line+=' The road is gone under your feet. You break two spokes coming down. Nobody can board at a vanished stop.'
  }else if(r.left.includes(p)){
    r.left=r.left.filter(k=>k!==p);r.gone.push(p)
    line+=' The King takes out '+word(r,p)+'. The two edges of the world snap together.'
  }else line+=' The scissors close on the empty road behind you.'
 }
 c.log(line)
}
function offer(c,r,add,n,mode,label){
 if(n>r.left.length+1||n<1)return
 const d=r.left[n-1]??-1
 const s=idAt(r,d),e=effects(c,r,d,mode)
 const need=r.food+e.food<0?'Out of meals':''
 const loss=e.axle+r.axle<=0
 const vanished=d===r.cut[0]&&mode!=='song'
 const stranded=d===-1&&!r.aboard.length&&!r.proof&&!c.f.roads[r.index]
 const hint=[cost(e),e.proof&&!c.f.proofs[r.index]?'save the word':'',vanished?'Street disappears on arrival.':waiting(c,r,s)?people[s.who][0]+' waiting.':'',loss?'This breaks the last spoke.':'',stranded?'Empty crossing. This attempt will fail.':''].filter(Boolean).join(' · ')
 add(mode,label+' '+word(r,d),{group:mode==='jump'||mode==='walk'?house:voices[r.voice][0],hours:1,disabled:need,hint},()=>step(c,r,d,mode))
}
function legend(c,r,add){
 if(!r.ink)return
 const [title,hint]=voices[r.voice]
 function action(label,fn,disabled=''){
   add('quote',label,{group:title,hours:0,hint:hint+' Costs 1 ink.',disabled},()=>{
     r.ink--;fn()
     c.log('“'+r.title+'.” The ink runs out of the old story into the new one.')
   })
 }
 const s=idAt(r,r.left[0])
 switch(r.voice){
 case 'way':if(r.cut.length>1)action('Exchange cuts',()=>{[r.cut[0],r.cut[1]]=[r.cut[1],r.cut[0]]});break
 case 'blood':offer(c,r,add,3,'charge','Charge to');break
 case 'life':for(const k of r.left.slice(0,2))board(c,add,idAt(r,k),true);break
 case 'beast':offer(c,r,add,2,'track','Lay a track to');break
 case 'glass':if(r.cut.length>1)action('Reverse the cutting order',()=>r.cut.reverse());break
 case 'ink':if(r.cut.length)action('Bind '+word(r,r.cut[0]),()=>r.cut.shift());break
 case 'shore':{
   const target=r.left.findIndex(k=>{const a=idAt(r,k);return a.sign==='~'||a.sign==='o'||people[a.who]?.[2]==='water'})
   if(target>=0)offer(c,r,add,target+1,'track','Slip through to')
   break
 }
 case 'tool':action('Fit a bench',()=>{r.seats++;r.axle++});break
 case 'rogue':if(s&&!['?','o'].includes(s.sign))action('Open supper at '+s.name,()=>{s.sign='o'});break
 case 'edge':if(r.left.length>1)action('Move '+s.name+' to the end',()=>r.left.push(r.left.shift()));break
 case 'star':if(r.gone.length)action('Restore '+word(r,r.gone.at(-1)),()=>r.left.unshift(r.gone.pop()));break
 case 'song':if(s)offer(c,r,add,1,'song','Hold the note to');break
 }
}
export function walk(c,add){
 const f=c.f,r=f.walk
 if(r.concede){
   add('giveup','Let the page go',{hours:0,hint:'Your passengers return to their original places. Previous crossings stand.'},()=>fail(c,'You take your feet off the bar.'))
   add('keep','Carry on',{hours:0},()=>{r.concede=false})
   return
 }
 board(c,add,idAt(r,r.now))
 offer(c,r,add,1,'walk',r.left.length?'Step to':'Cross to')
 if(r.left.length)offer(c,r,add,2,'jump','Leap to')
 if(r.cut.length){
  const free=knows(r,'brake')&&!r.brake
  const helper=free&&[...r.aboard,r.guide].find(k=>people[k]?.[2]==='brake')
  const damage=r.cut[0]===r.now?(r.axle<=2?' This breaks the last spoke.':' Lose two spokes.'):''
  add('hold','Hold still for one cut',{group:house,hours:1,hint:(free?nameOf(helper)+' braces the wheels.':'One meal.')+damage,disabled:!free&&!r.food?'Need one meal':''},()=>step(c,r,r.now,'hold'))
 }
 legend(c,r,add)
 add('list',r.detail?'Fold the list':'Read the passenger list',{group:house,hours:0},()=>{r.detail=!r.detail})
 add('retry','Consider turning back',{group:house,hours:0},()=>{r.concede=true})
}
