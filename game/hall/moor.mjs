// One entry per lane, in birth order. The oldest starts in C4. Directions
// reflect at edges. There is no collision rule. Reversals replay a short
// string from scratch, including free steps supplied by other adventures.
const names=['Wick','Peck','Drum']
const T=['Find their boots','Thirteen doors','The fallen nursery']
const boots=[3,2,5]
const nests=[[4,6],[1,3],[7,9]]
const words=['North','East','South','West']
const addr=n=>'ABCD'[n%4]+(Math.floor(n/4)+1)
const all=Array.from({length:16},(_,i)=>i)
const doors=all.filter(n=>n!==12&&n!==13&&n!==14)
const women=[
 'Old May comes out of a triangular hole in the peat. “Where’s my other shoe?” She has a right foot at the end of each leg.',
 'A mop of red hair. A little squeal of pain. Jan comes free with a bright blue tile in her forehead.',
 'All you can see of Gert is a finger at the end of a bell pull. Noll pecks it very gently. The rest of her shoots up like a blind.',
 'Lulu is sitting upright with a plate on her knees. Steam comes off the boiled greens. It is a hundred years since the last cabbage grew at the top farm.',
 'Two people in there. One of them has brought her mother. They leave through the coal chute with their arms full of coal.',
 'Old Sister Moss removes her apron, folds it into quarters, and pushes it down the throat of a well. The water comes straight back.',
 'Val gets up slowly. You hear the terrible sound of a great joint going back in. She lifts one shoulder and then the other. “That’ll do.”',
 'The woman at the Tump has been in so long that all the little tiles are stamped with her face. She keeps three for the mantelpiece.',
 'There is a sound of marching. Sixteen soldiers of clay go by with an old woman in an eggcup on their shoulders.',
 'The keeper of the hounds is almost out before her pin goes. She has made a hole in the ceiling with her teeth.',
 'Shy Min is very cross about the curtains. She has only just finished them and now she is going to have to get an actual house.',
 'Over at Noon a white bull walks out through the shutters. A hand under its chin guides it round the hole. Then a woman follows in riding boots.',
 '', '', '',
 'Dot brings a whole churchyard up with her. One by one she folds the little white crosses down and puts them safely in her bag.'
]
const lesson=['North, east, east. Keep turning the first house east, turn the second north, then let the last one go north.','Two norths, two easts, north, south, west.','Twice north. Twice east. Then north all the way.']
const title=(f,i)=>names[f.litter[i]]
const max=b=>[6,7,8][b.kind]+b.extra
const done=b=>b.done.length===[3,13,3][b.kind]
const next=b=>b.steps.length%3
function newBoard(kind,extra,help){
 return {kind,extra,help,pos:[14,13,12],dir:[0,0,0],done:[],steps:'',used:false,acting:-1}
}
export function beginDance(c,kind){
 const f=c.f
 const extra=Number(Boolean(f.sleep||f.silent||f.reckoning||f.seat||c.done('royal:whole')))
 const help=f.released?'The neighbours’ turn':f.deedKit?'Kit’s count':f.deedPol?'Polly’s mirror':f.drift?'Jill’s boots':f.deed?'Crook’s hinge':f.sea?'The piper’s turn':f.sleep?'Sleepwalking':'Noll’s ash trail'
 f.march=newBoard(kind,extra,help)
 c.log([
   'Their first three boots got away in the night. Sal shows you the marks on the moor. “The other three are on their feet. That’s the part that bothers me.”',
   'Thirteen roofs in the distance. Thirteen pins hammered through their hinges to hold the hills in place. Sal takes the babies on her knee. “Now if you hear anybody say I DO, put your foot through the door.”',
   'A white cradle full of black eggs has come down on Houndfell. A woman in clogs is running after it, trying to hitch up both sleeves at once. “Royal nursery! The hinges are going! Take both ends or the whole thing will tip!”'
 ][kind])
}
function march(b,d){
 const t={...b,pos:b.pos.slice(),dir:b.dir.slice(),done:b.done.slice()}
 const lead=b.acting<0?next(b):b.acting
 t.dir[lead]=d
 t.steps+=String.fromCharCode(65+lead*4+d);t.acting=-1
 if(lead!==next(b))t.used=true
 for(let j=0;j<3;j++){
   const p=t.pos[j],x=p%4,y=Math.floor(p/4)
   if([!y,x===3,y===3,!x][t.dir[j]])t.dir[j]=(t.dir[j]+2)%4
   const q=p+[-4,1,4,-1][t.dir[j]]
   t.pos[j]=q
   if(!b.kind&&boots[j]===q&&!t.done.includes(j))t.done.push(j)
   if(b.kind===1&&doors.includes(q)&&!t.done.includes(q))t.done.push(q)
 }
 if(b.kind===2&&nests[t.done.length].every(n=>t.pos.includes(n)))t.done.push(t.done.length)
 return t
}
function rewind(b){
 let t=newBoard(b.kind,b.extra,b.help)
 for(const key of b.steps.slice(0,-1)){
   const n=key.charCodeAt(0)-65
   t.acting=Math.floor(n/4);t=march(t,n%4)
 }
 return t
}
function aim(f,b){
 if(done(b))return 'All clear. Finish or undo.'
 if(b.kind===0)return 'Find each boot · '+[0,1,2].filter(i=>!b.done.includes(i)).map(i=>title(f,i)+' at '+addr(boots[i])).join(' · ')+'.'
 if(b.kind===1)return 'Visit every remaining door · '+doors.filter(n=>!b.done.includes(n)).map(addr).join(' ')+'.'
 return 'Cover both ends together, in order · '+nests.slice(b.done.length).map(a=>a.map(addr).join(' and ')).join(' → ')+'.'
}
function line(f,t){
 return t.pos.map((n,i)=>title(f,i)+' '+addr(n)+' '+words[t.dir[i]][0]).join(' · ')
}
export function showDance(c){
 const f=c.f,b=f.march
 const current=b.acting<0?next(b):b.acting
 const moves=Array.from(b.steps).map(k=>'NESW'[(k.charCodeAt(0)-65)%4]).join('')
 return T[b.kind]+' · '+b.steps.length+'/'+max(b)+' '+moves+'\n'+line(f,b)+'\n'+aim(f,b)+'\n\nColumns A–D, rows 1–4 north to south. Each beat all three walk one square. Only the caller turns. Edges bounce them back. They can share a square.\n\n'+(done(b)?'Sal has her arms open.':b.steps.length===max(b)?'Out of beats. Undo or restart.':title(f,current)+' calls, then '+title(f,(next(b)+1)%3)+'.')
}
function finish(c,b){
 const f=c.f
 f.march=null
 if(!b.kind){
   f.walkers=1;c.mark('walkers','Put boots on three little houses');c.xp('wild',2)
   c.log('They come home in a little row. Between them they have brought an iron nail, a bundle of lime and a lock of black hair. Sal puts the hair to her nose. “I went to school with her.”')
 }else if(b.kind===1){
   f.thirteen=1;c.mark('thirteen','Unpinned the thirteen houses of Houndfell');c.xp('heart',3);c.give('hallHinge');c.give('coin',13)
   c.log('A line of women shoulder to shoulder across the fell. Now they know how to take the weight, they do it by turns. Each one hands you a penny. The last gives you the hinge of her own front door.\n\n'+(f.reckoning?'Polly has taken down every name. They go in one after another to the little room where her father is on trial.':f.silent?'Crook puts the names in a fourth book. After every one he writes the same two words, At liberty.':f.deedKit?'Kit counts them in. Above the wedding gate thirteen little puffs of flour come out of a chimney.':f.deedPol?'Polly throws up a sash and calls down the steps in the voice of a tame rook.':f.deed?'At the gate the women turn to salute the man in the wall. He is weeping a little plaster.':f.sleep?'They stand a long time under the lit window at Hare’s End. A curtain flutters. Someone is watching them go.':f.ash?'They go round the burnt place in a big wide arc. There are enough of them to join hands clear round it now.':'Walking houses up on the skyline, dancing as if their feet would never get sore again.'))
   if(f.deed||f.deedKit||f.deedPol||f.sleep)c.log('The last woman catches you up. “That other house of yours. Bring the hinge to the wedding gate. We can take a fourteenth.”')
 }else{
   f.roost=1;c.mark('roost','Caught the royal nursery on Button Hill');c.give('hallShell');c.xp('craft',3)
   c.log('The little black bills start breaking through at once. Edra stands in the middle of the hatch, knee deep in shell, saying the names of winds as fast as she can. She puts the first and largest piece in your hand. “Would you like to see the nests?”')
 }
}
export function dance(c,add){
 const f=c.f,b=f.march
 if(done(b))add('finishSteps','Bring them in',{hint:'Keep this result.'},()=>finish(c,b))
 else if(b.steps.length<max(b)){
   const j=b.acting<0?next(b):b.acting
   words.forEach((word,d)=>{
     const t=march(b,d),hits=t.done.slice(b.done.length)
     add('pip'+word[0],title(f,j)+' calls '+word+(hits.length?' · +'+hits.length:''),{hours:0,group:'Call a beat',hint:line(f,t)+'. '+aim(f,t)},()=>{
       f.march=t
       if(!hits.length){c.log('Thump. Thump. A little hasty thump.');return}
       for(let i of hits)c.log(b.kind===0?title(f,i)+' grabs a boot by the laces.':b.kind===1?women[i]:['The footboard lifts. A clutch of little black eggs rolls towards you.','The cradle tips back on its hinges. For an instant it balances on a single nail.','A final shudder, and the cradle settles gently on the heather.'][i])
     })
   })
   if(!b.used)for(let i=0;i<3;i++)if(i!==j)add('takebeat'+i,'Let '+title(f,i)+' call',{group:b.help,hours:0,hint:'One change of caller per dance. The next beat stays in order.'},()=>{
     b.acting=i;c.log(b.help+' · '+title(f,i)+' toes the line.')
   })
 }
 const group='Stepping out'
 if(b.steps.length){
   add('unpip','Undo one beat',{group,hours:0},()=>{f.march=rewind(b);c.log('They walk backwards in little skips.')})
   add('restartSteps','Start the dance again',{group,hours:0},()=>{f.march=newBoard(b.kind,b.extra,b.help);c.log('Three pairs of boots stamp at the foot of the moor.')})
 }
 add('tipSteps','Ask Noll to sing the whole dance',{group,hours:0,hint:'Solution from the start, with no changes of caller.'},()=>c.log('He takes you through it from the first beat. “'+lesson[b.kind]+'”'))
 add('leaveSteps','End this attempt',{group,hours:0,hint:'Lose this dance. Keep earlier results.'},()=>{f.march=null;c.log('Sal signals for them all to come in.')})
}
