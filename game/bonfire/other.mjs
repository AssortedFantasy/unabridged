// The blind dance. Turn the partner's compass, not the movement itself.
// The edge holds one dancer while the other slips along it. Some pairs
// become impossible once they synchronise. Reset only the current figure.
import {places,cancel,line} from './body.mjs'
const dirs=['North','East','South','West']
const rounds=[
  ['33',2,'17','You go to the Loft to see who it is. I go to the Gate to keep you in.',
    'A pair of bare feet sticking out from under the bed. Exactly the same white scars on the little toes where your shoes pinch. You have a look to see what has become of your own feet.\n\nThere is nothing at the ends of your legs.\n\nI sit up in the bed and start to dress in your things.'],
  ['68',1,'44','Meet me in the Pyre. I have something to show you.',
    'You see me in the road putting on your boots. The right one has a little lump in the sole. I put it on twice, just as you do.\n\nI try out a few of your words on a man with a bunch of radishes. He knows me. He knows me very well.'],
  ['00',3,'75','You to the Gate. Me to the Oven. Or meet me in the Pyre again.',
    'Here is the thing.\n\nFrom the inside the skull doesn’t look like a skull. It looks like the roof of a room full of people. All of them have your face. Most are asleep. Some of them are sitting up in bed, trying to remember whether there was always a lump in the sole.\n\nEvery time you go home somebody wakes up here. If you like I can make it so you never need come down again.']
]
function step(x,i){
  const v=Number(x)
  return String(v+[v<3?0:-3,v%3===2?0:1,v>5?0:3,v%3===0?0:-1][i])
}
const next=(p,i,d)=>step(p[0],i)+step(p[1],(i+d)%4)
const at=p=>'You · '+places[p[0]]+' / I · '+places[p[1]]
const intro=(f)=>{
  const [start,,,text,story]=rounds[f.turn]
  f.feet=start; f.prints=''
  return story+'\n\n'+text
}
export function begin(c){
  const f=c.f
  if(!f.feet){
    f.turn=0
    c.log(intro(f))
  }else c.log('You turn back the counterpane. I have been waiting for you to go to sleep.')
  c.move('bonfireOther')
}
export function otherScene(c){
  const f=c.f,[,d,,goal]=rounds[f.turn]
  return 'Bell — Loft — Mill\nBed — Pyre — Oven\nWell — Gate — Byre\n\n'+at(f.feet)+'\n'+goal+'\n\nYou choose a direction. I go '+['','a quarter turn clockwise','the opposite way','a quarter turn anticlockwise'][d]+'. A wall stops only the one who hits it. Start the figure again if we get stuck.'+(f.prints?'\nYour steps · '+f.prints:'')
}
function end(c,answer){
  const f=c.f
  f.other=answer
  c.move('bonfireMare')
  c.mark('other','Looked up under your own face')
  c.xp('guile',3)
  if(answer==='stay'){
    c.give('bonfireFace')
    c.log('I take the boots off. You give me what there is in your pockets. A hot little disc of copper. A twist of hair. A tooth that came out the year you were six.\n\nYou come up into the street with a mask under your arm. Before you go to sleep put it on the chair by your bed. I don’t need much light.\n\nWear the mask in the dance to send sleep to your teeth from any tail.')
  }else if(answer==='both'){
    c.log('You open the door. I put the other boot on. We come out into the street with one bare foot each and somebody says, “There you are. We were wondering where the two of you had got to.”\n\nI can turn our whole body over in a mirror now. Even during a race.')
    c.give('bonfireTwin')
  }else{
    c.log('Each of us sticks a hand in the fire. Each of us feels the same hand go in. The sleepers turn over and lie face down. For an instant you see the backs of their heads, the hundreds of soft white necks, and then you are alone.\n\nWhen you wake there is a hole in the bed. Deep at the foot of it something breathes. It is a very small sound to go round so many people.\n\nWe can trade places at the stile. Whoever’s asleep can lend the other one a pair of hands.')
    f.who='you'
    c.give('bonfireCoal')
  }
}
export function shadows(c,add){
  const f=c.f,[start,d,goal]=rounds[f.turn],p=f.feet
  if(p===goal){
    if(f.turn<2)add('seeOther','Look a little closer',{hours:0},()=>{
      f.turn++; c.log(intro(f))
    })
    else{
      add('leaveOther','Give me your pockets',{hint:'Permanent. Leave me here. Wear a mask to send sleep in the dance.'},()=>end(c,'stay'))
      add('inviteOther','Let me come with you',{hint:'Permanent. Walk out together. Reflect the whole horse sideways on the track or in the village.'},()=>end(c,'both'))
    }
  }
  if(f.turn===2&&p==='44')add('shareOther','Put one hand in the fire',{hint:'Permanent. Share one waking life. Focus +2, switch to Guile +2 at the stile.'},()=>end(c,'one'))
  for(let i=0;i<4;i++){
    const q=next(p,i,d)
    if(q===p)continue
    add('foot'+i,dirs[i]+' · I go '+dirs[(i+d)%4].toLowerCase(),{group:'Move both',hours:0,hint:at(q)},()=>{
      f.feet=q;f.prints=(f.prints+'NESW'[i]).slice(-16)
      c.log(q===goal?'I hold up a hand.':q[0]===q[1]?'We have the same little bone projecting from the same place just under the ear.':
        q[0]===p[0]?'You run into the wall. I keep going.':q[1]===p[1]?'You leave me behind with my face to the wall.':at(q))
    })
  }
  add('undoOther','Start this figure again',{hours:0},()=>{f.feet=start;f.prints='';c.log('We go back to our marks. “Do try,” I tell you. “There’s somebody else waiting for these.”')})
  add('endOther','Sit up in bed',{hours:0,hint:'Leave now. Bring fire to Bed to pick up here.'},()=>{
    c.move('bonfireMare');c.log('You sit up in bed. Under the mattress I sit up too.')
  })
}
export function mirror(c,add,after){
  if(c.f.other!=='both')return
  const f=c.f,q=[...f.path].map(i=>'210543876'[i]).join('')
  if(q===f.path)return
  add('reflect','Reflect left and right',{hours:0,hint:line(q)},()=>{
    f.path=q;cancel(f);c.log('You put one foot out. I put the other. All the shutters bang in their frames.');after(c)
  })
}
export function swap(c,add){
  const f=c.f
  if(f.other!=='one')return
  const you=f.who==='you'
  add('wakeOther',you?'Take my place asleep':'Take your own place back',{hours:0,hint:you?'Change Focus +2 to Guile +2.':'Change Guile +2 to Focus +2.'},()=>{
    f.who=you?'me':'you'
    c.log(you?'Go on. Sleep. I’ll remember the things that happen while you’re away.':'I dreamt I was going down a hole head first. It was you, opening your mouth to speak.')
  })
}
