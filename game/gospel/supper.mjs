// A play of seven hands. Nothing written here replaces the dinners already
// eaten. They are rehearsing what happens when the last piece is cut.
const diners=['Bet','Hare','Letty','Ib','You','Sweeting']
const first=[2,1,1,0,0,3]
const list=b=>b.map((k,i)=>diners[i]+' '+k).join(' · ')
const enough=n=>n>=2
export function ending(b){
  if(!b.slice(0,4).every(enough)||b[4]===1||b[5]===1)return ''
  return b[4]?(b[5]?'guest':'last'):(b[5]?'body':'pair')
}
const endings={
  guest:['A place for everybody','Give Sweeting a human life and a seat at the table. Receive the green mug.','gospelCup',
    'When the last piece is cut there will be, where the fish was, a naked man of forty with a little moustache. He will be wet through.\n\nBet holds out the green mug. “Any sugar?”\n\nThere are things even a god can only say once. There are other things that can be said over and over and never wear out. The man will be more than three hundred years old when he dies, and the last person who remembers him will remember this first word.\n\n“Two.”'],
  last:['The last portion','Let Sweeting give the last of itself away. Keep the fish knife.','gospelKnife',
    'No skeleton. No great cry. At the end of the beach, when the last piece is cut, there will be a shallow warm place in the sand where two or three people can lie down together.\n\n“What do I say when he asks what became of it?” Bet nods at her sleeping boy.\n\nYou run your tongue around a tooth. Here is a little bit of it now. You open your mouth to show her.'],
  body:['The second fish','Take Sweeting’s place after the last cut. Receive its skin.','gospelSkin',
    'In a year to come, a year so far ahead the winter here will have a number instead of a name, you will wake up along an entire coast.\n\nFar away, at one end of yourself, a person will be walking up and down trying to find a good way to ask you a question. You will put a little sand over your eyes to make it easier.\n\nYou have always wanted to be enough.'],
  pair:['The fast of two','Walk away with Sweeting after the last cut. Receive a road bell.','gospelBell',
    'There are places where the roads meet no other road for days. There you will go together when the last knife is put away. A very thin fellow, almost as thin as you. He will offer to carry your pack for a little while.\n\nSometimes, when he thinks you are asleep, you will feel him put his ear to your belly. You will hear the old answer come up out of you, half prayer and half complaint. It will be a comfort to both of you.']
}
export const endingName=id=>endings[id][0]
function reset(f){
  f.table={b:[...first],dir:1,history:[],tucked:false,licked:false}
}
export function knock(c,add){
  const f=c.f
  if(!f.saved.includes('hare')||!f.door)return
  if(!f.end)add('knock',f.inside?'Go back to the first winter':'Turn the key in the whitewash',{hint:'Sit down to supper seven winters ago. You can leave or try again freely.'},()=>{
    c.move('gospelWinter')
    if(f.inside){c.log('The lamp is still burning.');return}
    f.inside=true;reset(f)
    c.log('The blue door opens into the kitchen on the last night of the famine. There is frost on the inside of the walls. It looks as though someone has been at the table with a plane, shaving it thinner and thinner for the fire.\n\nThere is Bet, a stone lighter. Letty in her good dress. A man with his feet up to the oven. A little boy ten years old with his head on his arm. And in a saucer of water, a fish no longer than a finger.')
    c.log('From the saucer a small voice says, “I can give you seven years. I can give you more if you eat the face. I would like to know what happens when you finish.”\n\nOn the far side of the door Hare pushes a pencil into your hand. “We were so hungry we never answered. Will you write the last chapter?”')
  })
  if(f.end)add('read','Read the last chapter',{hours:0},()=>c.log('THE GOSPEL ACCORDING TO THE HUNGRY\n\n'+endings[f.end][3]+'\n\n'+f.line))
}
function pass(t,i){
  const b=t.b.slice(),n=b[i]
  b[i]=0
  let k=i
  for(let j=0;j<n;j++){
    k=(k+6+t.dir)%6
    b[k]++
  }
  const plus=b[k]===1?2:b[k]===4?1:0
  b[k]+=plus
  return {b,k,plus}
}
const spoken=[
  '“Eat up now,” Bet says. She has broken the handle off the mug so that the boy will have to use both hands to drink and she can see how much goes in.',
  'Hare takes a bite in his sleep. A line of little dents appears along the edge of the table.',
  'Letty makes the sign for grace under the table. With her other hand she picks a crumb from the front of her dress and puts it in her mouth.',
  'Ib turns one bare foot to toast the instep. You can see the light through it. “Haven’t been warm since they dug the hole.”',
  'Your hand goes through the steam, taking on a little of the heat. For a second you can see all the diners reflected in the pink of your nail.',
  '“There is one thing I can’t promise,” says the little fish. “I can’t promise it won’t hurt.”'
]
const mode=t=>t.dir===1?'right as listed':'left in reverse order'
export function supper(c){
  const f=c.f,t=f.table
  if(f.end||!t)return 'The green mug leaves a circle of wet on the table.'
  const end=ending(t.b)
  return list(t.b)+'\n\n'+(7-t.history.length)+' hands left. Pass '+mode(t)+', wrapping at the ends. Pick up a whole plate. Give one bite to each next seat. A last bite landing alone becomes three. A last bite making four becomes five.'+
    '\n\nBet, Hare, Letty and Ib each need at least two. You and Sweeting must each take at least two or go without.'+
    (end?' You can finish now — '+endingName(end)+'.':'')
}
function remember(t){
  t.history.push({b:t.b,dir:t.dir,tucked:t.tucked,licked:t.licked})
}
export function tableActions(c,add){
  const f=c.f,t=f.table
  add('away','Step back through the door',{hours:0,hint:'The table keeps as you leave it.'},()=>{
    c.move('gospelHouse');c.log('The whitewash closes over the keyhole.')
  })
  if(!t||f.end)return
  const end=ending(t.b)
  if(end){
    const [label,hint,gift,verse]=endings[end]
    add('write','Write “'+label+'”',{hint:hint+' Permanent. You can still sail and work miracles.',input:{label:'Your closing line',initial:'And this is how it will be.',limit:110}},answer=>{
      f.line=answer||'And this is how it will be.'
      f.end=end;c.mark(end,label);c.xp('heart',3);c.give(gift);c.move('gospelHouse')
      c.log(verse+'\n\n'+f.line)
      c.log('Bet closes the book. Out on the beach the long white back of Sweeting rises and falls. There are still years of it to eat. The small fish turns over in its saucer and sleeps.'+(c.items.shBook?'\n\nHare has made you a fair copy. “Take it to the Chapter House in the Division. Maya says you can start a church on the strength of that.”':''))
      f.table=null
    })
  }
  if(t.history.length<7){
    for(const [i,n] of t.b.entries()){
      if(!n)continue
      const {b,k,plus}=pass(t,i),win=ending(b)
      add('pass'+i,'Pass from '+diners[i]+' ('+n+')',{hours:0,group:'The supper',hint:list(b)+(win?' — '+endingName(win):'')},()=>{
        remember(t);t.b=b
        c.log(spoken[k]+(plus?'\n\nUnder the hand that made the gift there '+(plus===2?'are two more bites.':'is another bite.'):''))
      })
    }
    if(f.saved.includes('let'))add('reverse','Pass the other way',{hours:0,group:'Guests',hint:'Letty turns the plates. No hand spent.'},()=>{
      t.dir=-t.dir;c.log('“We do it the other way round in my parish.” The fish rolls a single eye towards the priest.')
    })
    if(f.saved.includes('pin')&&!t.tucked)add('tuck','Let Pin pinch a crumb',{hours:0,group:'Guests',hint:'Spend one hand to give an extra bite to every plate with only one. Once per supper.'},()=>{
      remember(t);t.tucked=true;t.b=t.b.map(n=>n===1?2:n);c.log('“If anybody asks, it was a mouse.” She leaves a pair of holes close together in each piece to make it look convincing.')
    })
    if(f.saved.includes('cat')&&!t.licked)add('lick','Put down the plates',{hours:0,group:'Guests',hint:'The cat clears your plate and Sweeting’s. Spend one hand, once per supper.'},()=>{
      remember(t);t.licked=true;t.b=t.b.slice(0,4).concat([0,0]);c.log('The creature finishes in seconds. Then it sits and washes its face with great attention to form.')
    })
  }
  if(t.history.length){
    add('undo','Take back a hand',{hours:0,group:'The manuscript'},()=>{
      Object.assign(t,t.history.pop());c.log('A pale line of graphite remains on the page.')
    })
    add('again','Set the table again',{hours:0,group:'The manuscript'},()=>{
      reset(f);c.log('The clock strikes its single note. As before, some of them are pretending to have eaten already.')
    })
  }
  add('notes',f.notes?'Read Hare’s notes again':'Ask Hare for a start',{hours:0,group:'The manuscript'},()=>{
    f.notes=true
    if(t.history.length||t.dir===-1)c.log('Hare’s sketch shows the original plates, passing to the right.')
    c.log('“Start by passing from Ma, then Letty, then the fish. I’d try Letty again after that.”'+(f.witness?' He sketches something on a scrap of paper. “Or if you mean everybody to eat, try Letty, me, the fish, Ma, Letty, Ib. I saw it through the fanlight.”':''))
  })
}
