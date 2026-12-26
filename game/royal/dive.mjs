// guest n flies in lane n at launch. Formation maps current lanes to palace ids.
// Keep every move on a fresh copy. The same function drives forecasts and play.
import {houses,names,tally,titles,meetings,powers} from './ring.mjs'
const sky=[
 ['The falling belfry','X+.*X','An abbess slides down the hour hand, black skirts beating like flags. Below the belfry a river comes into view. It is flowing up.'],
 ['River of rain','+XoX.','A salmon goes by like a thrown spear. It has a little bronze band round its tail from the royal fishery, two hundred years closed.'],
 ['Ghost archers','XX.+X','Ranks and ranks of them painted on the air. They loose at a high angle and the shafts come down centuries after the men.'],
 ['The widows’ nets','o!X.X','They spread white hair across the sky. A thousand dead consorts stand by to gather in the flock. One has a likeness of you on a chain.'],
 ['Burning orchard','X*XX+','Red fruit falls in showers. It smells so wonderfully of home that for a moment every throat in the choir catches.'],
 ['The queen’s voice','!X+!o','“Another moment,” says the dead queen. A sound as of heavy furniture being moved in a room overhead. “I beg of you, another moment.”'],
 ['The high antlers','Xo*X.','The old stag of Houndfell lies asleep in the bracken. His tines reach up above the weather. Each tine is a battle won.'],
 ['The open grave','+.XX+','Along the wall a line of shepherds have taken off their hats. You can see lambs now. You can see the small pink buds on a hedge.']
]
const hazards={X:'thorn',o:'grain','!':'bind','+':'free','*':'whistle','.':'clear'}
const fields=[0,1,2,3,4]
export function launch(f){
 const t=tally(f.plan)
 const d={turn:0,drop:-1,lanes:fields.map(i=>t.post.indexOf(i)),wing:fields.map(()=>3),loose:fields.map(()=>false),plate:fields.map(()=>Number(f.ruler===0)),bread:f.ruler===4?3:1,song:(f.ruler===2||f.ruler===5?4:2)+Number(f.lesson),gun:f.ruler===1,chorus:f.ruler===3,root:f.root}
 if(f.ruler===2)d.loose[2]=true
 if(f.harness){d.swing=0;d.swung=false}
 for(let k of f.sent){
   const [,, ,kind,...ids]=meetings[k]
   if(kind==='free')d.loose[ids[0]]=true
   if(kind==='shield')ids.forEach(i=>d.plate[i]++)
   if(kind==='bread')d.bread+=2
   if(kind==='song')d.song+=3
 }
 return d
}
const status=(d,i)=>houses[i]+' '+d.wing[i]+(d.plate[i]?' +'+d.plate[i]+' plate':'')+(d.loose[i]?' free':' bound')
const lost=d=>fields.filter(i=>!d.loose[i]||!d.wing[i])
const namesOf=ids=>ids.map(i=>houses[i]).join(', ')||'none'
function counts(d){
 return d.song+(d.song===1?' whistle · ':' whistles · ')+d.bread+(d.bread===1?' loaf':' loaves')+(d.chorus?' · chorus ready':'')+(d.gun?' · cannon ready':'')+(d.root?(d.drop===3?' · decoys ready':' · lightning ready'):'')+(d.swing!=null?' · cradle pull '+d.swing:'')
}
export function papers(f){
 const d=launch(f)
 return titles[f.ruler]+' · '+powers[f.ruler]+'\nLetters sent '+f.sent.length+'/'+limit(f)+' · '+(f.sent.map(k=>meetings[k][0]).join(', ')||'none')+'\n\nFlight order, left to right\n'+d.lanes.map((i,j)=>names[j]+' · '+status(d,i)).join('\n')+'\n'+counts(d)+'\n\nSend intercepted letters to call in favours. Only pairs who met twice wrote. You can recall letters until the dive. Free all five birds and keep at least one wing point each through eight layers.'
}
const limit=f=>f.ruler===5?3:2
export function letters(c,add){
 const f=c.f,t=tally(f.plan)
 if(c.done('hall:triplets'))add('harness',f.harness?'Take Sal’s cradle down':'Hang Sal’s cradle under the flock',{group:'Rigging',hours:0,hint:'Before each layer you may trade two birds across a third for free. Keep accumulated pull within ±2.'},()=>{
   f.harness=!f.harness
   c.log(f.harness?'Noll holds one end of a line in his beak. You string the flock like a row of white beads. The difference in wing points will put a pull on the line.':'The rook cocks an eye at the distant ground. “Good luck to you, then.”')
 })
 for(let k of t.letters){
   const [name,text,effect,kind,i]=meetings[k],on=f.sent.includes(k)
   add('read'+k,(on?'Recall':'Send')+' · '+name,{group:'Under the rail',hours:0,hint:names[k[0]]+' & '+names[k[1]]+' · '+effect+'.',disabled:!on&&(f.sent.length>=limit(f)?'Recall a letter first.':kind==='free'&&launch(f).loose[i]?'Already free.':'')},()=>{
     if(on)f.sent.splice(f.sent.indexOf(k),1)
     else f.sent.push(k)
     c.log((on?'You call the page back. ':'')+text)
   })
 }
 if(!f.lesson)add('lesson','Practise signals with Dara',{group:'Rigging',hours:c.done('lists:sash')||c.rank('blade')>=3?1:4,hint:'An extra whistle. The Three-knot sash or Blade 3 saves three hours.'},()=>{
   f.lesson=true;c.xp('blade',1);c.log(c.done('lists:sash')?'“Well, if you’ve stood up to Bea this will hardly trouble you.” Dara unpicks a knot in her own sash and takes a tin whistle out.':'Dara counts the rhythm on your knuckles with the end of her scabbard. By the third pass her great bird is following the sound.')
 })
 if(!f.root&&c.items.kiteGlass)add('root','Load a Lightning root',{group:'Rigging',cost:{kiteGlass:1},hint:'Launch from Six o’Clock Pier. Enter a storm above height 6 or fire a bowl at Blush. Skip a layer on each attempt.'},()=>{f.root=true;c.log('You smother the root in a glove and put it by the speaking tube.')})
 add('dive','Tip the cage forward',{hint:'Begin the dive. Rehearse as often as you like before landing.'},()=>{
   f.dive=launch(f);f.stage=3;c.log('It takes a surprising effort to let go. Then your ribs float free of your belly. This is how the birds see the world.')
 })
}
function forecast(n){
 const [name,row]=sky[n]
 return name+' · '+row.split('').map(ch=>hazards[ch]).join(' / ')
}
export function diving(f){
 const d=f.dive
 const last=d.turn===sky.length
 return (last?'At the wall · wrecks if you land now: '+namesOf(lost(d)):('Layer '+(d.turn+1)+'/8 · '+forecast(d.turn)+(sky[d.turn+1]?'\nThen '+forecast(d.turn+1):'')))+'\n\n'+d.lanes.map((i,j)=>status(d,i)+(last?'':' → '+hazards[sky[d.turn][1][j]])).join('\n')+'\n'+counts(d)+(last?'':'\n\nMove, then take the layer. Thorns cost 2 wing if bound or 1 if free. A plate blocks a hit. Grain heals 2 up to 3. Free and bind change the spell. Whistle adds one call. Land free with 1 wing or more. Use supplies before the last move.')
}
export function steer(d,op){
 const a={...d,lanes:d.lanes.slice(),wing:d.wing.slice(),plate:d.plate.slice(),loose:d.loose.slice()}
 const row=sky[d.turn][1],line=a.lanes
 if(op==='left')line.push(line.shift())
 if(op==='right')line.unshift(line.pop())
 if(op.startsWith('pass')){
   const j=Number(op.at(-1))
   ;[line[j],line[j+1]]=[line[j+1],line[j]]
 }
 if(op==='gun')a.gun=false
 if(op==='flash')a.root=false
 else line.forEach((id,j)=>{
   const ch=row[j]
   if(ch==='X'&&op!=='gun'){
     if(a.plate[id])a.plate[id]--
     else a.wing[id]=Math.max(0,a.wing[id]-(a.loose[id]?1:2))
   }
   if(ch==='o')a.wing[id]=Math.min(3,a.wing[id]+2)
   if(ch==='!')a.loose[id]=false
   if(ch==='+')a.loose[id]=true
   if(ch==='*')a.song++
 })
 a.turn++
 if(a.swing!=null)a.swung=false
 return a
}
function summary(a){
 return a.lanes.map(i=>houses[i]+' '+a.wing[i]+(a.plate[i]?'†'.repeat(a.plate[i]):'')+(a.loose[i]?' free':'')).join(' · ')+' († plate)'
}
export function fly(c,add){
 const f=c.f,d=f.dive
 if(d.turn<sky.length){
   const move=(op,name)=>{
     const a=steer(d,op)
     add(op,name,{group:'Take the layer',hint:summary(a)},()=>{
       f.dive=a
       if(op==='flash')c.log(d.drop===3?'Five painted swans go down ahead of you. For a moment even Edra is fooled. By the time she stops shouting, the flock has slipped through.':'Daylight comes out of the root in one piece. When you can see again the layer is already above you. Even the bells missed a beat.')
       else {
         if(op==='gun')c.log('Dara gives the range. All along the broad white wing the gun ports blink. The thorns come down in little pieces.')
         c.log(sky[d.turn][2])
       }
     })
   }
   move('still','Hold course')
   move('left','Wheel left · send '+houses[d.lanes[0]]+' to far right')
   move('right','Wheel right · send '+houses[d.lanes[4]]+' to far left')
   for(let j=0;j<4;j++)move('pass'+j,'Cross '+houses[d.lanes[j]]+' and '+houses[d.lanes[j+1]])
   if(d.gun)move('gun','Hold and shoot out all thorns')
   if(d.root)move('flash',(d.drop===3?'Send the decoys ahead':'Break the root')+' · skip this layer')
 }else{
   const ruins=lost(d)
   add('land','Touch ground · '+(5-ruins.length)+' intact',{hint:'Final. Salvage wrecks on foot afterwards.'},()=>{
     f.wreck=ruins;f.drop=d.drop;f.stage=4;f.dive=null
     c.mark('land','Brought Vair down at Houndfell')
     if(!ruins.length&&d.drop<0){c.give('royalPlume');c.mark('whole','Landed the five palaces intact')}
     c.give('coin',2*(5-ruins.length)+1);c.xp('wild',3)
     c.move('royalPool')
     c.log('The wall goes under you. Your feet discover weight. Mile after mile of white wing settles into heather.'+(ruins.length?' The broken palaces light flares, one by one. The birds will live.':d.drop>=0?' The flock settles safely. Somebody has already put a boat out for the missing cargo.':' There isn’t a drop of blood on the white feathers. Edra gives you the long pinion of the leader.')+'\n\nA woman in a plain grey dress comes hopping over a ditch towards you, carrying her shoes. It is the woman whose funeral bells you rang.')
   })
 }
 if(d.turn===sky.length){
   add('again','Recall the dive',{group:'Signal cage',hours:0,hint:'Return to the letters and recover every supply. Keep the election.'},()=>recall(c))
   return
 }
 if(d.swing!=null&&!d.swung)for(let j=0;j<3;j++){
   const l=d.lanes[j],r=d.lanes[j+2],pull=d.swing+d.wing[l]-d.wing[r]
   add('swing'+j,'Trade '+houses[l]+' with '+houses[r],{group:'Sal’s cradle',hours:0,disabled:Math.abs(pull)>2?'Pull '+pull+' outside ±2.':'',hint:'Once this layer before moving. Add left wing minus right. Pull becomes '+pull+'.'},()=>{
     d.swing=pull;d.swung=true;d.lanes[j]=r;d.lanes[j+2]=l
     c.log('The cradle seesaws. At each end a little wash of tiles tumbles off into the sky.')
   })
 }
 if(d.song)for(let j=0;j<5;j++){
   const near=d.lanes.slice(d.chorus?Math.max(0,j-1):j,d.chorus?j+2:j+1).filter(i=>!d.loose[i])
   if(near.length)add('call'+j,'Whistle at '+houses[d.lanes[j]],{hours:0,group:'Free birds',hint:'Spend one whistle. Free '+namesOf(near)+(d.chorus?' and spend the chorus.':'.')},()=>{
     d.song--;d.chorus=false;near.forEach(i=>d.loose[i]=true);c.log('The rope of black silk falls away from '+namesOf(near)+'.')
   })
 }
 if(d.bread)for(let i of fields){
   if(!d.wing.some(n=>n<3))break
   if(f.ruler!==4&&d.wing[i]===3)continue
   const all=f.ruler===4
   add('feed'+i,all?'Feed the whole flock':'Feed '+houses[i],{hours:0,group:'Mend wings',hint:'One loaf. Restore 2 wing points up to 3.'},()=>{
     d.bread--;d.wing=d.wing.map((n,j)=>j===i||all?Math.min(3,n+2):n);c.log('Five thousand people feel the kick of a great foot on the air.')
   })
   if(all)break
 }
 if(d.drop===-1)for(const [i,[what,hint]] of [
   ['reliquary','Free all birds.'],['armoury','Add a plate to all birds.'],['carriage','Bring every grounded wing back to 2.'],['decoys','Ready a second flock to skip a layer.'],['millstones','Gain three loaves.']
 ].entries()){
   if((i===2&&!d.wing.includes(0))||(i===3&&d.root)||(i===0&&d.loose.every(Boolean)))continue
   add('drop'+i,'Drop the '+what,{group:'One emergency release',hours:0,hint:hint+' Lose the plume. Dredge the cargo later.'},()=>{
     d.drop=i
     if(i===0)d.loose.fill(true)
     if(i===1)d.plate=d.plate.map(n=>n+1)
     if(i===2)d.wing=d.wing.map(n=>n||2)
     if(i===3)d.root=true
     if(i===4)d.bread+=3
     c.log('A white silk flower opens far below. The '+what+' will float down to the water without you.')
   })
 }
 add('again','Recall the dive',{group:'Signal cage',hours:0,hint:'Return to the letters and recover every supply. Keep the election.'},()=>recall(c))
}
function recall(c){
 c.f.dive=null;c.f.stage=2;c.log('A star from behind the swan’s eye bursts between your fingers. You are in the signal cage again. Only the birds know the route you took.')
}
