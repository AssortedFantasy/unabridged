// Neighbours share everything they currently know on a three-party line.
// Only after the exchange can Lock, Bess and the house make new evidence.
// The bell turns even on a silent call. The bank cannot unlearn an address.
const names=['Hale','the Bank','Thirty-eight','Bess','Lock','Marguerite']
const originals=[
  'The man in his socks gives you his name at last. Hale. “She was always a great one for falling out of windows. I told her, if you’re that keen on seeing the world, go on then. Off you go. Never dreamt she’d take the whole house.” He has kept every bill since the day she was born.',
  'The voice at the Bank is a young man attempting to sound considerably older. “There is no irregularity in our accounts. There is an irregularity in the world outside our accounts. A building cannot, strictly speaking, abscond.”',
  'Thirty-eight turns the crank very slowly. You hear an oak tree groan in a high wind. Then a door opens and someone walks across a bare room. There is a long pause before you realise the house is trying to speak.',
  '“Tell Dad I’m fine,” says Bess. “Just a little seasick. The land goes up and down a lot out here. Oh, and tell him the pantry door was off its hinges when I got here.”',
  '“A law for a house?” Lock turns the pages of his book with a wet thumb. “Well, we did have a case of a stile coming up for election. You give me an oath of its own free will and I can put it on the rolls.”',
  'Kitto puts a spoon in a teacup and lets the saucer rest on the sill. The gentle rattle resolves into a quite distinct alto voice. Marguerite would like it on the record that Thirty-eight is a widow and well past the age of consent.'
]
const facts=['bill','ledger','address','news','law','voice','release','oath','invitation']
const bill=1,book=2,address=4,news=8,law=16,voice=32,release=64,oath=128,invite=256
const bell=[0,4,1,3,2,5]
const stamp=n=>facts.filter((_,i)=>n&(1<<i)).join(', ')||'nothing'
const has=(v,mask)=>(v&mask)===mask
export const startTube=()=>({ear:[bill,book,address,news,law,voice],turn:0,cover:false,heard:[],charter:'',raid:false,bond:false})
const ring=(t,a,b)=>{
  const line=[a,b]
  if(!t.cover)for(let k=0;k<6;k++){
    const j=bell[(t.turn+k)%6]
    if(!line.includes(j)){line.push(j);break}
  }
  const pool=line.reduce((v,j)=>v|t.ear[j],0)
  const gains=line.map(j=>pool&~t.ear[j])
  return {line,pool,gains,leak:line.includes(1)&&!(t.ear[1]&address)&&!!(pool&address),danger:!(pool&release)}
}
function heard(t){
  const e=t.ear
  return [!!(e[1]&release),!!(e[4]&oath),!!(e[0]&invite)]
}
const done=t=>heard(t).every(Boolean)
export function exchangeScene(c){
  const t=c.f.tube
  if(!t)return 'There is a gap where Number Thirty-eight ought to be. Hale’s daughter went with it. Six speaking tubes have come down in the night. One still runs all the way into the missing house.'
  if(t.supper)return 'Six empty chairs. The saucer on the sill vibrates a little. Marguerite is humming to herself.'
  const e=t.ear,[paid,citizen,dinner]=heard(t)
  const needed=[paid?'The Bank has a release.':e[4]&release?'Get the release from Lock to the Bank.':'Give Lock both bill and ledger to make a release.',
    citizen?'Thirty-eight is on the rolls.':e[2]&oath?'Share the oath with Lock.':has(e[2],law|voice)?'Take the house’s oath.':'Get law and voice to Thirty-eight.',
    dinner?'Hale is invited.':e[3]&invite?'Get the invitation to Hale.':'Bess needs the release and oath to invite her father.']
  return [needed.join(' '),e.map((v,i)=>names[i]+' · '+stamp(v)).join('\n'),
    t.raid?t.bond?'Bailiffs called off on bond.':'Bailiffs have the address. A release will stop the sale, but the doors have come off.':
      e[1]&address?'The address is on the public roll.':'Keep the address from the Bank. If it arrives before the release, the bailiffs go out.',
    done(t)?'Everyone is ready for supper.':t.cover?'Third tube covered for the next call.':'Third listener: '+bell.map((_,j)=>names[bell[(t.turn+j)%6]]).join(' → ')+'. First one not on the call listens too.'
  ].join('\n\n')
}
function call(c,t,a,b,r){
  const e=t.ear,before=heard(t)
  const told=!!(e[0]&news),knows=!!(e[4]&release),asked=!!(e[3]&invite),learned=has(e[2],law|voice)
  for(const i of r.line)e[i]=r.pool
  t.turn=(t.turn+1)%6
  if(t.cover){t.cover=false;t.coverUsed=true}
  c.log(names[a]+' calls '+names[b]+'. '+(r.line.length===2?'Only two voices.':names[r.line[2]]+' picks up on the other wire.')+' '+stamp(r.pool)+'.')
  if(r.leak){
    t.raid=r.danger
    if(t.raid)c.log('A pen scratches on paper. Somewhere very far away two men in bowler hats are ringing a front door bell. When nobody opens, they take the front door off. And then the back door, for good measure.')
    else c.log('The clerk dots the new address carefully on the parish map. The letter carriers gather round. They will need good boots.')
  }
  if(!told&&e[0]&news)c.log('Hale sits on the floor. He sits there with the tube at his ear until you tap him on the shoulder and ask him to let someone else have a go.')
  if(!knows&&has(e[4],bill|book)){
    e[4]|=release
    c.log('“Here it is,” says Lock. “Paid in full, twenty years ago. See how the last digit of the house number looks like two little noughts? They’ve credited Number Three Hundred.” You hear the sharp snap of the seal. Lock has a release.')
  }
  if(!learned&&has(e[2],law|voice))c.log('“I,” says the house. It goes on trying out the word at intervals until it is time to swear.')
  if(!asked&&has(e[3],release|oath)){
    e[3]|=invite
    c.log('“We would be awfully pleased if he’d come to supper,” says Bess. “Even if it’s only to look at the pantry door.” Give Hale the invitation.')
  }
  const after=heard(t)
  if(!before[0]&&after[0]){
    c.mark('clear','Cleared the debt of Number Thirty-eight')
    if(t.bond)c.give('coin',4)
    c.log('The clerk at the Bank takes out his ruler. The sound of the nib going through the last column of figures is like a piece of cloth tearing.'+(t.bond?' Four coin returned on the bond.':''))
  }
  if(!before[1]&&after[1]){
    c.mark('register','Put a house on the electoral roll')
    c.log('Lock reads out the oath twice. He enters the name in his book under T. “Next year,” he says, “they will want to stand for office.”')
  }
  if(!before[2]&&after[2])c.log('Hale gets up to find his shoes.')
}
function supper(c,t){
  t.supper=true
  c.mark('supper','Sat down to supper with two houses')
  c.xp('heart',3)
  c.log('The new address is half a mile east of a pine tree in a field of oats. You arrive a little late and have to chase it the last few furlongs.\n\nHale goes straight to the pantry door. He takes out his penknife, trims a splinter off the top corner, and there, you can close it with a touch. Bess takes his face between her hands.')
  if(t.raid){
    c.give('wood',3)
    c.log(t.bond?'The men in the hats have brought the doors back. They help you hang them and stay awkwardly for pudding. You keep three good spare planks.':'They’ve put up two curtains in place of the doors. “We like it,” says Bess. “Now we can feel the wind in our hair.” You take the spare planks home.')
  }else if(t.ear[1]&address){
    c.give('coin',12)
    c.log('The first parcel to the registered address is twelve coin in back rates paid in error. The clerk insists that they go to you.')
  }else{
    c.give('engineerCup');c.mark('private','Kept the address off the books')
    c.log('There is one tea cup left after the party. Marguerite says you can keep it. You can whisper into it from a long way off and get an answer without anyone knowing where you are.')
  }
  c.log(t.charter==='roots'?'Thirty-eight has taken the deed to the ground beneath her feet. When she comes home it will be waiting. She donates a strip of the garden to the railway. Two more bonds at the Junction.'+(c.f.act?'':' You can also call on her vote when the assembly meets.'):
    'Thirty-eight has taken her rights with her on the road. Kitto has put up another house on her pattern. It has learned the trick of growing heavy or light, whichever is wanted. Fit the Traveller at Number Forty.')
}
export function exchange(c,add){
  const f=c.f,t=f.tube,g={group:'Party line',hours:0}
  add('leaveTubes','Go back to Number Forty',g,()=>{c.move('engineerStreet');c.log('You leave the receivers on their hooks.')})
  if(!t){
    add('hook','Pick up the six receivers',g,()=>{
      f.tube=startTube()
      c.log('Hale has lost a daughter, the Bank has lost a house and Marguerite has lost a friend. The three losses took place at the same time on the same wet Thursday. You may be able to help.\n\nEach call lets three neighbours exchange everything they know. Two you choose. The third has a party line. Watch for the address. The Bank could send the bailiffs if they get it before the release.')
    })
    return
  }
  if(t.supper)return
  if(done(t))add('tea','Catch up with the house for supper',{...g,hours:2,hint:'Close the case. No more calls.'},()=>supper(c,t))
  if(t.raid&&!t.bond&&!(t.ear[1]&release))add('surety','Post bail for the doors',{cost:{coin:4},hint:'The Bank returns four coin when it gets a release.'},()=>{
    t.bond=true;c.log('The men in bowler hats turn round. The doors turn round with them.')
  })
  if(!t.charter&&has(t.ear[2],voice|law))for(const [k,label,hint] of [
    ['roots','Swear the house in as a landowner','Two railway bonds. One extra aye on unpassed orders.'],
    ['road','Swear the house in as a traveller','A house of variable weight for the street.']
  ])add('swear'+k,label,{...g,hint:'Permanent choice. Takes effect after supper. '+hint},()=>{
    t.charter=k;t.ear[2]|=oath
    c.log(k==='roots'?'“The soil under me is mine. Even when I am away.” Lock needs to hear the oath.':'“The step and lintel are mine. The road is for all of us.” Lock needs to hear the oath.')
  })
  if(!t.coverUsed&&(c.rank('guile')>=3||c.done('machine:sea2')))add('cover',t.cover?'Uncover the tube':'Cover the listening tube',{...g,hint:'One call with only two people. Guile 3 or the photograph of the orrery.'},()=>{
    t.cover=!t.cover;c.log(t.cover?'You stuff a little lint under the bell.':'The mouth is clear again.')
  })
  add('rotate','Advance the listener bell',g,()=>{t.turn=(t.turn+1)%6;c.log('One notch. '+names[bell[t.turn]]+' has first claim on the third tube.')})
  for(let i=0;i<6;i++)if(!t.heard.includes(i))add('hearTube'+i,'Hear '+names[i],{group:'Neighbours',hours:0},()=>{
    t.heard.push(i);c.log(originals[i])
  })
  for(let a=0;a<3;a++)for(let b=3;b<6;b++){
    const r=ring(t,a,b)
    const hint=r.line.map((j,n)=>r.gains[n]?names[j]+' learns '+stamp(r.gains[n])+'.':'').filter(Boolean).join(' ')
    add('lineTube'+a+b,names[a]+' + '+names[b]+(r.line.length===3?' + '+names[r.line[2]]:'')+(r.leak?r.danger?' · raid':' · public':''),
      {hours:0,group:'Call from '+names[a],hint,disabled:hint?'':'No new information.'},()=>call(c,t,a,b,r))
  }
}
