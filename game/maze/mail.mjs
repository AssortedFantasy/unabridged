import {chart,stepIds,neighbor,begin,advance,berth} from './burrow.mjs'
import {start} from './ferry.mjs'
import {mandate} from './table.mjs'
// Lay down an actual crossing first. Each guaranteed itinerary can be made
// with the plain three segments, no fittings, no reversals and no walking.
// The chart survives abandoning a run. No random calls during a crossing.
const runs=[
  ['The lintel road','an old man in a chair','two bundles of letters','the threshold stone','a key worn through',
   'The last man in an empty town has asked to be taken to his children. “I can give them the address now. It’s the only one left.”',
   'He props the stone at the foot of his new bed. For the first time in her life his daughter steps over his threshold into a room he does not own.'],
  ['The tilting orchards','three sisters','a string of bats','a hive of black bees','a jar of red soil',
   'The three sisters have inherited an orchard each. Their father forgot to put in his will which way up he intended the map to be.',
   'A foot of black soil on a shelf between the houses. They sign three leases with the same pen and take turns watering it.'],
  ['The evening paper','a runner','six pots of ink','a frightened editor','the first edition',
   'There is a word the pit officers will not let into print. In every street this morning there are lines of workmen spelling it out with their bodies.',
   'At tea you can hear the workmen laughing two valleys away. They have got it into the crossword.'],
  ['One good thrashing','a prize fighter','her nursing infant','the referee','a silver tooth',
   'A boxer will lose her purse unless she makes weight this afternoon. She has a small hungry assistant.',
   'She wins in eleven rounds and then falls asleep with both gloves on, so somebody else has to hold the baby.'],
  ['Three bells past noon','a violinist','a wardrobe on wheels','the bridegroom','a blue ribbon',
   'A musician is doing his best to remember the bridal march on an instrument tuned to three funerals already this week.',
   'They dance the length of the street and back. There is black mud on the ceiling from somebody’s high kicks.'],
  ['The mountain of pills','a pharmacist','six sleeping patients','a crate of bitter roots','a pair of scales',
   'A batch of tablets the size and colour of peas has found its way into the soup. A whole shift is still in bed.',
   'A new rule in the dispensary. All tablets to come with a hole through the middle, like a washer.']
]
function trail(c){
  const path=[30,31,32],m={size:36,width:6}
  function grow(){
    if(path.length===18)return true
    const i=path.at(-1),opts=stepIds.map(k=>neighbor(m,i,k)).filter(j=>j>=0&&!path.includes(j))
    while(opts.length){
      path.push(opts.splice(c.rand(opts.length),1)[0])
      if(grow())return true
      path.pop()
    }
    return false
  }
  grow()
  const revX=c.rand(2),revY=c.rand(2),rot=c.rand(2)
  return path.map(i=>{
    const x=revX?5-i%6:i%6,y=revY?5-Math.floor(i/6):Math.floor(i/6)
    return rot?x*6+y:y*6+x
  })
}
export function lay(c,seq){
  const p=trail(c),tiles=Array.from({length:36},()=>c.pick([...'...##~:O%!']))
  const order=['abc','bca','cab'][seq%3]
  for(const [j,i] of p.entries()){
    if(j<3)tiles[i]='321'[j]
    else if(j===17)tiles[i]='X'
    else if(j===13)tiles[i]='|'
    else if(j===10)tiles[i]='P'
    else if(j===15)tiles[i]='*'
    else if([5,8,11].includes(j))tiles[i]=order[(j-5)/3]
    else tiles[i]=c.pick([...'...~%'+((j-2)%3?'!':'')])
  }
  const rows=Array.from({length:6},(_,i)=>tiles.slice(6*i,6*i+6).join(''))
  const [name,a,b,v,star,story,arrival]=runs[seq%runs.length]
  const need=c.f.bill[0]===2?'ab':'a'
  const m=chart({id:'drift',name,a,b,c:v,'*':star,rows,need,story,arrival,order,
    goal:'Take '+need+' to X. Guild prize for '+order+' in that order. Speed prize at 15 beats or less.',
    calls:{a:'You take aboard '+a+'.',b:'Mind the step. Here come '+b+'.',c:'Someone has paid the fare for '+v+'.','*':'At your feet, '+star+'.'}})
  let s=begin(m)
  m.track=[]
  for(const [j,i] of p.entries()){
    if(j<3)continue
    const k=stepIds.find(k=>neighbor(m,p[j-1],k)===i)
    m.track.push(k)
    s=advance(m,s,k)
    if(!s)throw Error('Broken mail chart')
  }
  if(!berth(m,s))throw Error('Missing anchorage')
  return m
}
export function mail(c,add){
  const f=c.f
  if(!f.sealed||f.run)return
  add('mail',f.drift?'Retry '+f.drift.name:'Carry the mail · '+(f.posts+1),{group:'Mail',hint:mandate(f)+' Earn a guild stamp by taking all three loads in order.'},()=>{
    f.drift??=lay(c,f.posts)
    start(c,f.drift)
  })
  if(f.drift)add('retire','Return this mailbag',{group:'Mail',hint:'Skip this chart and take a new job.'},()=>{
    f.drift=null;f.posts++;c.log('You pay the ferryman a visit and leave the bundle on his desk. He takes it downriver under his coat.')
  })
}
export function deliver(c,m,s){
  const f=c.f
  const sequence=s.cargo.replace('*','')
  const full=sequence===m.order,quick=s.t<=15
  const fare=3+(f.bill[0]===2?2:0)+(s.cargo.includes('c')?(f.bill[1]===2?4:2):0)
    +(quick?(f.bill[1]===1?6:3):0)+(full?4:0)
  f.run=null;f.drift=null;f.posts++;f.served++
  c.move('mazeTrain');c.give('coin',fare)
  if(f.bill[2]===1)c.give('bread',2)
  if(s.cargo.includes('*'))c.give('mazeStamp')
  if(f.tales.includes('fruit'))c.give('mazeFruit')
  if(f.tales.includes('pack')&&s.cargo.includes('b'))c.give('ink')
  c.log((full?m.arrival:'The postmaster adds a quick signature to the paper under your hand.')+' '+fare+' coins for the crossing.'+(quick?' Speed prize included.':'')+(full?' Guild order met.':'')+(s.cargo.includes('*')?' One lost property stamp.':''))
  if(full&&!f.guild.includes(m.order)){
    f.guild.push(m.order)
    c.xp('wild',2)
    if(f.guild.length===3){
      c.give('mazeCoat')
      c.mark('post','Carried the mail in all three guild orders')
      c.log('The postmaster gives up his place on the bench at the back of the throat. In the pocket of his old coat are three letters to himself. None have ever been opened.')
    }else c.log('Guild stamps '+f.guild.length+' of 3. Collect abc, bca and cab in three different runs for the postmaster’s coat.')
  }
}
