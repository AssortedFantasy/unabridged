import {keys,names,title,laws,figure,broken,object,guest,spell,top,has,unique,letters,count,prompt} from './thread.mjs'
import {incoming} from './held.mjs'

// The last three beats can repeat, rhyme round a different sleeper, or
// leave a hole. Four distinct beats paint the otherwise empty fifth bed.
// Lower case = a broken law. Only the current frame can change its law.
const verbs={
  R:['Tug the string of rain coming through the moon','Put your ear to the tremor in the rigging','Feel the wet end of a nose against your own','Hold a saucer under a weeping lock'],
  G:['Fill your mouth with spray','Let the paper do the climbing','Snap through the string between you and the ground','Take a short cut through the nearest cloud'],
  T:['Pour a spoonful of sea into the soup','Raise the wings of the folded napkins','Find a bit of sharp enamel in the pie','Open the hatch at the back of your throat'],
  D:['Press your face to the leaking keyhole','Unfold a map of the air over the roof','Bite down on a porcelain knob','Enter a smaller copy of the room'],
  X:['Pick a bead of water off the sash','Stand on the sill with the night in your hair','Try the bread with your front teeth','Turn the brass key in your palm']
}
const weather={
  R:[
    'Rain begins in the beads of the abacus. A clerk tries frantically to keep accounts as the figures run together.',
    'Water stands up in the gutters, considers the lie of the land and pours itself into the sky.',
    'Far below you in the depths of the air a grey city changes all its cloth signs for little enamel ones.'
  ],
  G:[
    'A crack of white, like the edge of a bitten apple, travels across the ceiling of the world.',
    'Someone on your left whistles. Every bone in you turns to look.',
    'The gulls come up under you in a wedge. You are as light as the hole you would leave in the water.'
  ],
  T:[
    'There is grit between your teeth. When you work it loose it turns out to be a very small set of teeth.',
    'It is hard to keep the tongue off the loose thing. A single root still holds it to the world.',
    'One good bite. Through the enamel crust of things to the sweet running yolk underneath.'
  ],
  D:[
    'A crack appears where your two hands meet. For a moment you see the backs of a queue of people.',
    'The opposite side of things comes a little closer. Footsteps stop at the other side of your shadow.',
    'The two edges of the night come together with a click. Everything with a handle opens onto everything else.'
  ]
}
const breakText={
  R:'You notice that the wet has never got down as far as the lining of your coat. You turn it inside out. From horizon to horizon the waters draw back.',
  G:'A gull cannot fly with a stone in its beak. The moment you think this every gull has a stone in its beak. You come down hard.',
  T:'You run your tongue along the row. Where the tooth was missing there has always been another tooth. Even the cracks in your heart seal over.',
  D:'You recall that from the other side a door is a wall with the hinges showing. It takes a minute to scrape the last of them off.'
}
const keepText={
  R:'An empty dimple in the pillow. You push up from underneath and catch the drop of rain that should have been there.',
  G:'A sheet takes the wind and goes up, leaving a little white wing feather in your brace of fingers.',
  T:'You bite the gap shut. There is a tooth in your pocket when you take your hand away.',
  D:'Two knuckles on the same finger move in opposite directions. It’s easy then to slip out the pin between them.'
}

function mirror(trace){
  const [a,b,d]=trace.slice(-3)
  return a===d&&a!==b?b:''
}
function missing(trace) {
  const s=trace.slice(-3)
  return unique(s)===3?keys.find(k=>!s.includes(k)):''
}
function run(trace) {
  return trace.endsWith(trace.at(-1)?.repeat(3))?3:trace.endsWith(trace.at(-1)?.repeat(2))?2:1
}
function hint(f,id) {
  const next=(top(f).trace+id).slice(-4)
  if(run(next)===3) return 'Set this layer’s law. '+laws[id]+'.'
  if(f.hand)return run(next)===2?'One more for “'+laws[id]+'”.':'Another beat on the stairs.'
  const open=mirror(next)
  if(open) return guest(f).includes(open)?'Dream down into '+names[open]+'’s night.':'That sleeper is already here.'
  const hole=missing(next)
  if(hole) return (f.carry===hole?'Already keeping '+figure[hole]+'.':f.carry?'Swap '+figure[f.carry]+' for '+figure[hole]+'.':'Bring back '+figure[hole]+'.')+(unique(next)===4&&count(f)>=2&&!f.nights.some(n=>n.id==='X')?' Open the fifth bed.':'')
  return run(next)===2?'One more for “'+laws[id]+'”.':'Another beat in the pattern.'
}
function write(c,id,quick=false){
  const f=c.f,n=top(f)
  n.trace=(n.trace+id.repeat(quick?3:1)).slice(-4)
  const t=n.trace
  if(run(t)===3) {
    n.law=id
    if(!f.learned[id]){
      f.learned[id]=true
      c.xp('lore')
      c.log('You know this pattern now. Use Practise to call it in one breath.')
    }
    c.log(weather[id][2]+'\n\n'+laws[id]+'.')
  } else {
    const open=mirror(t),hole=missing(t)
    c.log(weather[id][run(t)-1])
    if(f.hand)return
    if(open&&guest(f).includes(open)) c.log('Between the two images you catch sight of '+names[open]+' asleep. You can follow them in. Your current law will hold there too.')
    if(hole&&!f.carry)c.log('Something missing can be brought back. You could keep the '+figure[hole]+' for the morning.')
    if(count(f)>=2&&unique(t)===4&&!f.nights.some(n=>n.id==='X'))c.log('Four corners to hold up a bed. A pair of brown eyes opens in the middle.')
  }
}

export function begin(c,id) {
  const f=c.f
  f.nights.push({id,trace:'',law:''})
  incoming(f,top(f))
  delete f.page
  if(!f.visits[id]) {
    f.visits[id]=1
    c.log({
      R:'In the old days, before the Reversal, Lin walked the drowned streets delivering the post. In those days there was a sky below and a sea above and if you lost your footing it was half a year before you came down.',
      G:'You are on a ridge of slate tiles with a kite strapped to your shoulders. You are seventy-one years old. From the eaves of the next roof a bare-legged girl sticks two fingers in her mouth and whistles the old challenge.',
      T:'You knew there would be a dinner and that you had been to it before. You are carrying a large dish in your best gloves. Inside the dish something has sat up.',
      D:'Noon is on hands and knees at your feet. “Stay where you are. We’ve lost the door we came in by. I’ve got the top hinge. Have you a piece of cord?”',
      X:'The high bed rolls out of a field of buttercups under a sky full of rooks. The woman under the covers reaches into the flowers without looking up from her book. She picks a good handful of you.'
    }[id])
  } else {
    f.visits[id]++
    c.log('You take up the thread where '+names[id]+' laid it down. Everything fits except the hands. They are a little too big.')
  }
}
export function overview(c) {
  const f=c.f,n=top(f)
  const law=f.nights.map(m=>names[m.id]+' — '+spell(m.law).toLowerCase()+(m.borrowed?' + '+spell(m.borrowed).toLowerCase():'')+(m.refrain?' + reed: '+spell(m.refrain).toLowerCase():'')).join(' / ')
  const trace=n.trace?letters(n.trace):'no beats yet'
  return 'Layer '+f.nights.length+' · '+law+'\nPattern — '+trace+(f.carry?'\nFor morning — '+figure[f.carry]:'')+
    (f.page?'':'\nThree the same make a law. Sandwich a different beat to visit its sleeper. Practise has the other rules.')
}
export function school(c){
  const f=c.f
  return 'Shape the last few beats of this dream. They cost no time. Three alike set your law until you break it or set a new one. Break a law for its opposite. A broken law holds too.\n\nRain · gull · rain opens Sash’s night. Any two matching ends work. A law here still works below. Come back up and you leave the lower law behind. You can have opposites in different layers. You can’t nest a sleeper twice.\n\nThree different beats leave room to take the missing thing home. Four different beats together '+(count(f)>=2?'open the fifth bed.':'need two sleepers helped and awake before they’ll open the fifth bed.')+' You can start a fresh pattern any time.\n\n'+keys.map(k=>figure[k]+' — '+names[k]+' · '+laws[k]+' / '+broken[k]).join('\n')
}
export function weave(c,add) {
  const {f}=c,n=top(f),t=n.trace
  const sing=prompt(add,'Shape the dream'),dive=prompt(add,'Through the pattern')
  const learn=prompt(add,'Practise')
  if(f.page) {
    learn('done','Return to the dream','Keep your pattern.',()=>{delete f.page;c.log('You let the words go. The pictures stay.')})
    for(const k of keys) if(f.learned[k]) learn('three'+k,'Three beats of '+figure[k],laws[k]+'. Replace this layer’s law.',()=>{
      delete f.page
      write(c,k,true)
    })
    return
  }
  for(const [i,k] of keys.entries()) sing('beat'+k,figure[k]+' · '+names[k],verbs[n.id][i]+'. '+hint(f,k),()=>write(c,k))
  if(laws[n.law])sing('break','Break the '+figure[n.law]+' pattern',broken[n.law]+'. Replace this law with its opposite.',()=>{
    c.log(breakText[n.law])
    n.law=n.law.toLowerCase()
    n.trace=''
  })
  sing('learn','Practise','Read the rules and use a learned law in one breath.',()=>{f.page=true;c.log('One rule for each finger. On the thumb, a knot to remember by.')})
  if(f.hand)return
  const id=mirror(t)
  if(id&&guest(f).includes(id)) dive('under'+id,'Sleep inside '+names[id]+'’s night','Carry the laws above into '+title[id]+'.',()=>begin(c,id))
  if(unique(t)===4&&count(f)>=2&&!f.nights.some(m=>m.id==='X'))dive('fifth','Take the fifth bed','Step out of the four nights.',()=>begin(c,'X'))
  const hole=missing(t)
  if(hole&&f.carry!==hole) dive('keep'+hole,'Keep the missing '+figure[hole],c.item(object[hole]).desc+(f.carry?' Replaces the '+figure[f.carry]+'.':''),()=>{
    f.carry=hole;c.log(keepText[hole])
  })
  if(f.nights.length>1) dive('up','Wake one layer to '+names[f.nights.at(-2).id],'Leave this layer’s pattern and law behind. Keep discoveries and promises.',()=>{
    f.nights.pop()
    c.log('You wake with the sensation of someone still reading over your shoulder. By the smell of the room you are now in '+names[top(f).id]+'’s dream.')
  })
}

export function settle(c) {
  const f=c.f
  c.move('dmHouse')
  c.heal(10)
  c.log('You wake in your own clothes with a crease in your face from the ticking. The old brass key has slipped out of your pocket and made a fine pattern in the salt.')
  if(f.carry) {
    c.give(object[f.carry])
    c.log('Under your tongue you find the '+c.item(object[f.carry]).name.toLowerCase()+'.')
  }
  delete f.page
  delete f.carry
  f.nights=[]
}
