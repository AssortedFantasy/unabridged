import {who} from './kin.mjs'

// Three pairs of opposite houses. Fog makes the two rows look like a single street.
const step=[
  ['A','The wall with the green stain','Wet ink on the plaster. “The school is immediately above the dairy.”','Under the paint, the outline of a milk churn.'],
  ['B','The open window','A small hand drops a paper dart. “The gull-house is opposite the school.”','A slate rests on the sill.'],
  ['C','The innermost window','A child has drawn the cellar and counted the bricks. “The beds are two floors higher than the milk.”','There are pillows drying on a line.'],
  ['D','The yellow staircase','A locksmith backs out with a tool between her teeth. “The lock shop is under the gulls. Directly under. Look at my hair.”','Little new keys catch the light.'],
  ['E','The string of flags','A line of red flags announces the death of a bird. “There are no gulls on the west side of the court.”','There is a broken egg under the gutter.'],
  ['F','The balcony','A young nurse whistles through her teeth. “The babies can’t have anybody overhead. It starts them off.”','A very small sock flies from a pole.']
]
const signs=['Dairy','School','Beds','Lock shop','Gulls','Babies']
const location=i=>(i<3?'West':'East')+' '+['ground','middle','top'][i%3]
const map=w=>[2,1,0].map(i=>location(i)+' · '+(w.map[i]<0?'?':signs[w.map[i]])+'   /   '+location(i+3)+' · '+(w.map[i+3]<0?'?':signs[w.map[i+3]])).join('\n')
const init=(c,p)=>({map:[-1,-1,-1,-1,-1,-1],slot:-1,notes:[],seen:[],looks:1+Number(p.eyes)+Number(p.close)+p.devotion+Number(c.trait('sight')>0),found:false,proof:false})
const solved=w=>w.map.every((room,i)=>room===i)
function scene(c){
  const w=c.f.work
  if(w.found)return 'You look in through the school window. Jo at a desk. Slender and fortyish, wearing a smock and bent over a slate.\n\n“I thought if I dressed up as a girl I could learn my letters. I didn’t know they’d keep me till I had a family to sign me out. The babies will be in trousers before I can spell PLOUGH.”\n\nAt the teacher’s elbow there’s a dark book. She covers it with her hand.'+(w.proof?' You have her accounts. Some pupils are paying for the same lessons for the twenty-third time.':'')
  return 'Two wings face each other across a narrow court, west and east, each three floors high. The porter won’t let you visit your daughter until you can prove you know the building. Each room occurs once.\n\n'+map(w)+'\n\n'+
    (w.slot<0?'Listen to the windows and mark a floor. You can overwrite or move an answer. '+w.looks+' peeks left.':location(w.slot)+' · choose the room.')+
    (w.notes.length?'\n\n'+w.notes.map(i=>step[i][2]).join('\n'):'')+
    (w.seen.length?'\n\n'+w.seen.map(i=>location(i)+' · '+step[i][3]).join('\n'):'')
}
function actions(c,add,p,finish){
  const w=c.f.work
  if(w.found){
    if(!w.proof)add('proof','Get the teacher’s book',{hint:'Hands or guile makes this discreet. Otherwise transcribe it through the glass in 3 hours.',hours:p.hands||c.rank('guile')>=3?0:3},()=>{
      c.log((p.hands?who(p.a)+' contrives to get the book into the sleeve of a coat.':'You read the ink backwards through the glass.')+' Every debt is renewed on the last day of term.')
      w.proof=true
    })
    add('parents','Sign Jo out as her parents',{hint:'Permanent · 15 coin and a favour. Keep the school out of it.'},()=>finish('escape'))
    if(w.proof)add('hearing','Ask for a public examination',{hint:'Permanent · 9 coin and tuition for the deckhands.'},()=>finish('lesson'))
    return
  }
  if(w.slot>=0){
    for(const [i,label] of signs.entries())add('room'+i,label,{hours:0,hint:w.map.includes(i)?'Move from '+location(w.map.indexOf(i)):''},()=>{
      const prev=w.map.indexOf(i)
      if(prev>=0)w.map[prev]=w.map[w.slot]
      w.map[w.slot]=i;w.slot=-1
    })
    if(!w.seen.includes(w.slot)&&w.looks>0)add('peek','Peek inside',{hours:0,hint:w.looks+' peeks left.'},()=>{
      w.looks--;w.seen.push(w.slot);c.log(step[w.slot][3])
    })
    add('cancel','Leave it blank',{hours:0},()=>{w.map[w.slot]=-1;w.slot=-1})
    return
  }
  add('prove','Show the porter your plan',{disabled:w.map.includes(-1)?'Label all six floors':'',hint:'No penalty for a wrong plan.'},()=>{
    if(solved(w)){w.found=true;c.log('The porter looks at your players. “Which one of you is the mother?” He holds the gate for both of them.');return}
    const i=w.map.findIndex((room,j)=>room!==j)
    c.log('“'+location(i)+'? For the love of mercy. Look again.” '+step[i][3])
    if(!w.seen.includes(i))w.seen.push(i)
  })
  if(w.notes.length<6)add('listen','Listen to the windows',{hours:p.voice||p.nerve?1:2,hint:p.voice||p.nerve?'Two clues.':'One clue.'},()=>{
    for(let n=0;n<(p.voice||p.nerve?2:1)&&w.notes.length<6;n++){
      const i=[3,2,1,5,0,4][w.notes.length]
      w.notes.push(i);c.log(step[i][2])
    }
  })
  for(const [i,x] of w.map.entries())add('floor'+i,location(i)+' · '+(x<0?'?':signs[x]),{group:'Label a floor',hours:0},()=>{w.slot=i})
}
export const window={
  name:'Two parents for Jo',sender:'Jo’s first letter',
  letter:'“Please come to the charity school with a mother and a father and ask for me. I was left on their step at the age of thirty-eight and nobody told me that was for enrolment.” A cross, a smear of jam and an extremely careful J.',
  tip:'You’ll need to reconstruct the floor plan. Eyes and close ties buy peeks. Voice and nerve get people talking.',
  forecast(c,p){return init(c,p).looks+' peeks. '+(p.voice||p.nerve?'Two clues at a time.':'One clue at a time.')},
  start:'From every window in the court a little white scarf is waving. Everybody here has got wind of the visit.',
  init,scene,actions,
  outcomes:{
    escape:{skill:'guile',pay:15,mark:'Went to school as Jo’s family',
      text:'The porter unlocks the gate. Jo has to be carried across the threshold according to custom. She puts her arms round two unfamiliar necks. “I’ll be good.”',
      letter:'“DERE COUSIN. I NO MY LETTERS KNOW. WOULD YOU BRING A COAT FOR MY FRIEND? MY SISE OR LARGER.”',
      reply:'Send a coat from the wardrobe',effect:'Jo sends a pair of locks and two iron.',
      give(c){c.give('iron',2);c.log('The locks were once on the school gates. Jo and her friend know how to open them both with a bit of fishbone.')}},
    lesson:{skill:'lore',pay:9,mark:'Put Jo’s teacher to the test',
      text:'Forty pupils ask in a loud clear voice what happens when you subtract twenty-three terms from twenty-three. The teacher insists on seeing their working. The porter opens the gate.',
      letter:'“Dear Cousin. My new class meets by the boats when the late shift comes off. Come and hear a man of seventy read the whole of the shipping news without looking up.”',
      reply:'Read the last column with him',effect:'Practise Lore and bring back three ink.',
      give(c){c.give('ink',3);c.xp('lore',3);c.log('Halfway down the column he stops for breath. “I was on that one,” he says, and reads the name again.')}}
  }
}
