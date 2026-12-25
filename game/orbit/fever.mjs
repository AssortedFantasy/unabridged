import {begin,count,earned,known,leave,o,opt,place} from './common.mjs'

// Nine memories, three owners. A statement belongs to the person saying
// "I", not necessarily the person it is about. No clock or survival roll.
// Change the order of testimony, contradict witnesses, or use an anchor.
const names=['Ada Pike','Elsin','The bell']
const episodes=[
  ['The river','I was twelve when I came off the boat. My uncle kept telling me not to throw my ticket away, as if I could have got on the wrong side of March and had to go all the way back for it. He was a ferryman all his life.','An old fare folded into a triangle. The only things the girl brought were her ticket and her boots.'],
  ['The spoon','I made myself a spoon so I could taste the broth from both sides at once. When the men saw me eating with it they swore I was a witch. A perfectly ordinary precaution on the part of a woman with two mouths.','The metal is worn at both ends. Look for someone with two mouths.'],
  ['The tongue','He hit my tongue with a stick until it bled or so I thought at the time. It was only raining. For many years afterwards I couldn’t tell the difference between pain and weather.','The tongue is iron. It still tastes of rain.'],
  ['The haircut','By the end of our first winter I’d lost the last of my scales. I kept a few in the bottom of the hairbrush. If I don’t tell a barber where I come from he shaves right across the place where I breathe.','Under the hair, gills. The woman who came with the rain.'],
  ['The dance','I remember you that night. How your feet hurt. I gave you a song, the only one I knew. If I could have come down and held your hands I would have done.','Somebody tied a ribbon on the rope to make the dance go round. The speaker cannot leave the tower.'],
  ['The gate','I let him in because he knew the name I’d been called on the river. He put his foot against the sill. I’ve never been so angry in my life as when he started turning out the pockets of my uncle’s good coat.','The uncle and the ferry are on the same bank. Under the anger a little girl with a ticket.'],
  ['The warning','My last word was NO. I was beginning the next word when the tower fell. All the way down I kept waiting for the first word to be over.','A note goes on sounding after a tower falls.'],
  ['The discharge','I came to pay the fare to go home. He told me it had been paid a long time ago. Then he lifted the brow of his hat and I was as little as when I first came ashore.','The man in the hat is the ferryman. Look for the fare he accepted once before.'],
  ['The release','I held him under. I knew how it looked. The crowd had to go on looking like that until his little gills came unstuck and he began to breathe.','A child with gills will know the shape of a parent’s face by touch.']
]
const owner=[0,1,2,1,2,0,2,0,1]
const histories=[
  ['Ada Pike','Two strong hands that won’t let go of the bedstead. Her uncle still wears the hat she bought him out of her first pay at the ropewalk.','“I was born in the next village. When I said I’d come across March, I meant the month. The men who came to take my uncle said it wasn’t a distinction the magistrate could be expected to make.”'],
  ['Elsin','She came over with Ven. In the bucket at the foot of her bed a little boy with two mouths is eating a piece of wet toast from the inside out.','“My son remembered burning. There was so much water. I couldn’t understand how. That was before I heard the bell explain it.”'],
  ['The bell','A handbell on a little pile of pillows. The pit in its side was left by a piece of masonry. The rope at the top ends in a knot very like a fist.','The bell takes a very deep breath. “BO—”\n\nA minute later, “—DY.”\n\nNOBODY. There was nobody left in the tower when the battery fired. Somebody must have carried the bell all that way out of sheer kindness.']
]
const talents=[
  ['Ada’s sentence','As long as you carry the fare, gain +1 Craft and +1 Speech.',{craft:1,speech:1}],
  ['Elsin’s second mouth','Gain +1 Heart and +2 Spirit. In March, learn to hear both sides of a call.',{heart:1,spirit:2}],
  ['The last note','Gain +1 Lore and +2 Focus. The ringing makes quiet work easier.',{lore:1,focus:2}]
]
function current(f){return f.lineup.find(i=>f.voices[i]<0)}
function row(f,i){
  return names[i]+' · '+episodes.map(([title],j)=>f.voices[j]===i?title:'').filter(Boolean).join(' / ')
}
function complete(f){return f.voices.every(i=>i>=0)}
function hear(c,i){
  const f=c.f
  const [,body,after]=histories[i]
  c.log(f.recovered?after:body)
  if(f.recovered&&!f.bedside.includes(i)){
    f.bedside.push(i)
    if(f.bedside.length===3){
      c.mark('witness','Recorded the last witnesses from the Tower Battery')
      c.log('The testimony goes into three small books. On the last page of each you leave a space for the signature of the captain who ordered the battery to fire.')
    }
  }
}
function solve(c){
  const f=c.f
  const misses=owner.map((who,i)=>who===f.voices[i]?-1:i).filter(i=>i>=0)
  if(!misses.length){
    f.recovered=true;c.mark('fever','Put nine nights of memory back in their beds');c.xp('heart',3)
    c.log('For the first time in a week the beds are quiet. You have to go outside. You are sitting on the low wall with your back to the window when somebody reaches out and puts a blanket round you. It is a long time before either of you moves.\n\nIn your hand a triangular piece of paper, warm as the back of a bird. A fare to carry one of their stories with you. They each have something to tell you in person.')
    c.give('orbitFare')
  } else {
    for(const i of misses)f.voices[i]=-1
    f.frays.push(...misses.filter(i=>!f.frays.includes(i)))
    c.log('A scrape of bedsprings. '+misses.map(i=>episodes[i][0]).join(', ')+'. Those statements come loose in the night. The others hold. You sit beside the sleepers until first light.')
  }
}
function ledger(c,add){
  const f=c.f,i=current(f)
  if(complete(f)){
    add('night','Sit through the night',{hours:6,hint:'Keep matching testimony. Revisit only what came loose.'},()=>solve(c))
    return
  }
  opt(c,add,'repeat','Hear the statement again',()=>{
    c.log(episodes[i][1])
  })
  for(const [n,name] of names.entries()){
    const full=f.voices.filter(w=>w===n).length===3
    opt(c,add,'bed'+n,'Set with '+name,()=>{
      f.voices[i]=n;f.lines.push(i)
      c.log(episodes[i][0]+' · '+name+'. You tuck the paper into the gap between the blanket and the bed.')
    },{group:'Beds',disabled:full?'Three statements already':''})
  }
  if(f.lines.some(j=>f.voices[j]>=0))opt(c,add,'undo','Take back the last slip',()=>{
    let n=f.lines.pop()
    while(f.voices[n]<0)n=f.lines.pop()
    f.voices[n]=-1;c.log('The slip is unmarked again.')
  })
  opt(c,add,'later','Put this slip underneath',()=>{
    f.lineup=f.lineup.filter(j=>j!==i).concat(i)
    c.log('An uneasy rustling. You turn the next slip over.')
  })
  const ability=Math.max(earned(c,'heart','speech'),earned(c,'lore','focus'))
  add('thread','Follow the thought back',{hours:ability>=4?0:f.frays.includes(i)?1:3,hint:'Get a clue. Heart + Speech or Lore + Focus 4 gives it without delay.'},()=>{
    c.log(episodes[i][2])
  })
  if(known(c,'voidPearl')||c.wears('orbitChorus')||c.wears('tideWatch'))add('anchor','Pin this memory to its hour',{hours:0,cost:c.wears('orbitChorus')||c.wears('tideWatch')?{}:{voidPearl:1},hint:'Place correctly. Free with the sailors’ watch or Ven’s shell equipped.'},()=>{
    f.lines.push(i)
    const j=owner[i]
    if(f.voices.filter(v=>v===j).length===3){
      const wrong=f.voices.findIndex((v,k)=>v===j&&owner[k]!==j)
      f.voices[wrong]=-1
    }
    f.voices[i]=j;c.log(episodes[i][2]+' It belongs to '+names[j]+'.')
  })
}
export default {
  init:()=>({lineup:episodes.map((_,i)=>i),voices:Array(9).fill(-1),frays:[],lines:[],bedside:[],fare:-1}),
  items:{orbitFare:{name:'A return fare',desc:'A little slip left by the fever beds. Choose whose memory to carry at the Fox and Firkin. It stays with you until you lay it down.'}},
  places:{orbitFever:place('The beds above the Fox','The landlord has given them the two front rooms. Through the partition you can hear the occupants talking softly all night. They have the same dream, only shuffled about between them.')},
  bonuses(c){
    return c.f.fare>=0&&c.state.bag.orbitFare?talents[c.f.fare][2]:undefined
  },
  scene(c){
    if(c.at!=='orbitFever')return
    const f=c.f,i=current(f)
    if(f.recovered)return 'No fever tonight. '+(f.fare<0?'One of the three can travel with you in an empty corner of your head.':talents[f.fare][0]+' · '+talents[f.fare][1])
    return (complete(f)?'Each has three statements. Sit the night and see what holds.':episodes[i][0]+'\n“'+episodes[i][1]+'”')+'\n\n'+names.map((_,n)=>row(f,n)).join('\n')+'\n\nSet three memories with each speaker. Hear the three witnesses first if you need their stories.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='inn'&&f.landed&&count(f)){
      opt(c,add,'fever',f.recovered?'Visit the fever beds':'Follow the voices upstairs',()=>{
        c.move('orbitFever')
        c.log(f.awake?'A sleepy little chorus of greetings from the top of the stairs.':'“There’s a fever on the boats.” The landlord speaks very quietly. “Not the kind you get from bad water. There’s a world up there that remembers two different Thursdays and the people who came across have brought them both along.”')
        f.awake=true
      })
    }
    if(c.at!=='orbitFever')return
    leave(c,add,'inn','Go downstairs','They have kept a place for you by the fire.')
    for(const [i,name] of names.entries())opt(c,add,'see'+i,'Sit with '+name,()=>hear(c,i),{group:'Witnesses'})
    if(!f.recovered)return ledger(c,add)
    for(const [i,[label,hint]] of talents.entries())if(i!==f.fare)opt(c,add,'mind'+i,label,()=>{
      f.fare=i;c.log('You put the ticket between your fingers. '+['For a moment you can smell the tar on the ropewalk.','It feels a little like being kissed by the sea.','One note, held so low in the throat it seems to come from the floorboards.'][i])
    },{group:'Carry one memory',hint})
    if(f.fare>=0)opt(c,add,'lay','Lay the ticket down',()=>{f.fare=-1;c.log('It’s quiet inside your head again.')})
  },
  tests:[
    {name:'nine Thursdays',steps:[begin,o('out ward0 pay0 out go:market go:green go:inn fever see0 see1 see2 repeat thread bed0 bed1 bed2 bed1 bed2 bed0 bed2 bed0 bed1 night see0 see1 see2 mind1 out')],check:c=>c.trait('spirit')===2&&c.done('orbit:witness')},
    {name:'wrong witness',steps:[begin,o('out ward0 pay0 hear00 hear01 settle00 wear:orbitChorus out go:market go:green go:inn fever bed1 undo bed1 bed0 bed2 bed1 bed2 bed0 bed2 bed0 bed1 night anchor anchor night mind2 lay')],check:c=>c.f.recovered&&c.f.fare===-1}
  ]
}
