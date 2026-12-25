import {age,meeting,stars} from './outer.mjs'
import {earned,leave,opt,o,place} from './common.mjs'

// Coordinates are west to east and north to south. A backslash exchanges
// dx and dy. A slash exchanges and negates them. The same ray cannot
// enter a loop from outside a grid of two-sided specular mirrors.
const frame=[[1,1],[1,3],[0,3],[2,2],[2,0],[3,0]]
const letter=i=>'ABCDEF'[i]
const tile=(x,y)=>frame.findIndex(([a,b])=>x===a&&y===b)
const mirror=(f,i)=>f.slopes[i]?'\\':'/'
function ray(f,blue){
  let x=blue?3:0,y=blue?2:1,dx=blue?-1:1,dy=0
  const trace=[]
  while(x>=0&&x<4&&y>=0&&y<4){
    const j=tile(x,y)
    if(j>=0){
      trace.push(letter(j))
      const sign=f.slopes[j]?1:-1
      ;[dx,dy]=[dy*sign,dx*sign]
    }
    x+=dx;y+=dy
  }
  const exit=y<0?'N'+(x+1):x>3?'E'+(y+1):y>3?'S'+(x+1):'W'+(y+1)
  return {exit,trace:trace.join(' → ')+' → '+exit,ok:exit===(blue?'S4':'N1')}
}
function board(f){
  const grid=Array.from({length:4},(_,y)=>Array.from({length:4},(_,x)=>{
    const i=tile(x,y);return i<0?'··':letter(i)+mirror(f,i)
  }).join('    '))
  return 'Red enters W2, wants N1. Blue enters E3, wants S4. Count from top and left. '+(f.loose?'Gears disconnected. Wheels turn singly.':'Each wheel turns the next wheel too, F turns A.')+'\n\n'+grid.join('\n')+'\n\nRed · '+ray(f,false).trace+'\nBlue · '+ray(f,true).trace
}
function reflect(c,add){
  const f=c.f
  for(let i=0;i<6;i++){
    const second=(i+1)%6
    const both=!f.loose
    const indices=both?[i,second]:[i]
    const demo={slopes:f.slopes.map((x,j)=>indices.includes(j)?!x:x)}
    const title='Turn '+indices.map(letter).join(' and ')
    opt(c,add,'mirror'+i,title,()=>{
      f.slopes=demo.slopes
      c.log('A soft tick from the pivot. '+ray(f,false).trace+'. '+ray(f,true).trace+'.')
    },{group:'Mirror wheels',hint:c.rank('lore')>=3||c.trait('sight')>=2?'Exits after turn · '+ray(demo,false).exit+' and '+ray(demo,true).exit:'Flips each slope between / and \\.'})
  }
  if(!f.loose)add('loose','Disconnect the wheels',{hint:'Turn each mirror separately. Craft + Focus 4 or a star ratchet.',disabled:earned(c,'craft','focus')>=4||c.wears('voidRatchet')?'':'Need Craft + Focus 4 or a star ratchet'},()=>{
    f.loose=true;c.log('You slip a pin out of the brass arm. All six handles drop a fraction of an inch.')
  })
  add('light','Open the shutters',{disabled:ray(f,true).ok&&ray(f,false).ok?'':'Red to N1, blue to S4'},()=>{
    f.lamps=true;c.xp('lore',3);c.mark('forge','Sent two stars into the same lamp')
    c.log('You open the little shutter first and the big shutter afterwards. At the top of the tower the red star goes in through a hole the size of a plum. At the bottom the blue one goes in through the other end.\n\nThe two beams come out together on the shore of the lake. All its paper boats are lit from below. In the middle of the lake, clear as your own face in a glass, a word in a language you know.\n\nLO.')
    c.move('orbitForge')
  })
  opt(c,add,'reset','Restore the old settings',()=>{
    f.slopes=[false,true,false,false,true,false];f.loose=false
    c.log('The wheels return to their seats. All the wires pull tight.')
  })
  opt(c,add,'align','Ask the lampman to trace a course',()=>{
    c.log('“Red down at A, left at B, up at C. Blue up at D, right at E, down at F. '+(f.loose?'Connect the wheels again. Then turn':'Turn')+' three alternate handles from the old settings. It’s only difficult when the roof’s on fire.”')
  })
  leave(c,add,'orbitForge','Go down to the lake','You take the last three steps together.')
}
const meetings=[
  'At the foot of the steps you find a girl of about sixteen helping a dog out of a little paper boat. It is only when you hold her coat that you notice the name on the collar.',
  'Bem is standing with her feet well apart, operating the furthest lantern with a weighted rope. When you offer to take over she stands aside and lets you have it. You come straight off your feet. She has to sit down to get her breath back.',
  'You find her on the landing with a little girl, showing her how to make a square corner on a bedsheet. When you introduce yourself the child drops her end. “Mum, he’s real. The man who brings the letters is real.”\n\n“Look again,” says Bem. “There’s all sorts of people in a room if you’ll only look properly.”',
  'A voice through a speaking tube tells you to wipe your feet before coming in. The union secretary is in the middle of a very long statement about overtime. She points out a chair to you with an ink-stained finger. At the end of the statement she comes over, sits on the floor beside you and cries into her hands for a bit.',
  'Bem is shelling peas on the landing. By the time you’ve finished telling her about the trip she’s got through two baskets and you’ve done three pods. She takes one of your pods, holds it up to the light to show you the pea you missed and hands it back.',
  'There is no getting her up the steps now. You sit with her on the beach. The two of you read bits of the letters aloud, some of them in a hand neither of you can recognise any more. “Do you know,” she says, “you were a lot older than me for a lot longer than I was older than you.”',
  'Her daughter has laid out all six letters. Beneath the last one is a sheet of nearly transparent paper with the beginnings of a seventh. It says, “We are having such extraordinary weather.” A list of very ordinary temperatures follows.'
]
function forge(c,add){
  const f=c.f,i=meeting(f)
  if(!f.lamps)opt(c,add,'wheels','Climb to the mirror frame',()=>{
    c.move('orbitMirrors')
    c.log('The mirrors are silver on both faces. A hand points down out of the roof. “If you want to get to Lo, the lights have to go right through us.”')
  })
  if(!f.met.includes(i))add('meet',i===6?'Visit the family':'Look for Bem, age '+age(f),{},()=>{
    f.met.push(i);c.log(meetings[i])
    if(i===0)c.log('“That’s my coat,” the girl says. “His name’s Farthing.” He shakes himself on your good side. Later she shows you how to fold a boat out of a letter, with the writing inwards so it stays dry.')
    if(i<6){
      c.xp('heart')
      if(!f.pin){f.pin=true;c.give('orbitPin');c.log('Bem takes a little twist of metal off her collar. “If you’re serious about calling again, wear this. They won’t stop you on the stairs.”')}
    } else {
      c.give('orbitLetters')
      c.log('The daughter has had a second copy bound for you. She asks you to put it in a place where a child can take it down without having to ask permission. Try the Green.')
    }
  })
  if(f.lamps&&!f.banner)add('union','Guarantee a watch for the lampmen',{hint:'Put your ship on the rota. A three-hour journey connects the Forge and the Blue Stair.',disabled:f.met.length||f.treaty==='escort'?'':'Meet the family first'},()=>{
    f.banner=true;c.mark('watch','Took a watch on the twin suns')
    c.log('In the topmost lantern there is a line of names, very old at one end, the paint still wet at the other. You all take turns to sign. “It’s not much to do,” says the last keeper. “The thing is somebody has to be here to do it.”')
  })
  if(f.banner)add('downLight','Go off watch at the Blue Stair',{hours:3},()=>{
    c.move('sky');c.log('You find your way down by the light on the lowest rung. On your way out you hand your key to a woman in carpet slippers going up.')
  })
}
export const lights=o('wheels mirror0 mirror2 mirror4 light')
export default {
  init:()=>({slopes:[false,true,false,false,true,false],met:[]}),
  items:{
    orbitInk:{name:'Ink that goes both ways',desc:'Presented by the village school. A question written today may be answered in the morning of yesterday.',tags:'ink pigment dye',slot:'tool',traits:{lore:1,craft:1,focus:2}},
    orbitPin:{name:'Lamplighter’s pin',desc:'Six inches of starlight bent double. Admission to the visiting gallery.',tags:'metal jewel',slot:'charm',traits:{sight:2,spirit:2}},
    orbitLetters:{name:'The Bem correspondence',desc:'A lifetime of letters to and from Brackenford. Promised to a school on the Green.',slot:'offhand',tags:'paper book',traits:{lore:2,heart:1}}
  },
  places:{orbitMirrors:place('The mirror frame','The lampmen stand well clear. A little practice beam in red and another in blue drop on the four-by-four board. The mirrors have leather-covered handles on the cool side.')},
  scene(c){
    if(c.at==='orbitMirrors')return board(c.f)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='orbitMirrors')reflect(c,add)
    if(c.at==='orbitForge')forge(c,add)
    if(c.at==='sky'&&f.banner)add('watch','Take the lamp watch at the Forge',{hours:3},()=>{
      c.move('orbitForge');c.log('A pair of worn slippers stands where you left them. The tower gives its first little shiver of recognition.')
    })
    if(c.at==='green'&&c.has('orbitLetters')&&!f.school)add('teach','Read Bem’s letters with the children',{hours:2},()=>{
      f.school=true;c.give('orbitInk');c.mark('bem','Gave Brackenford a correspondence school')
      c.log('You finish just in time for tea. The children have got together behind the schoolmistress’s back and begun a reply. You ask how they propose to get it to the right year, given the circumstances.\n\n“That’s the easy bit,” says the little girl at the back. “What I want to know is, what did she call the dog?”'+(f.met.includes(0)?'\n\n“Farthing.” You show her how to fold the reply. When you come down to the river in the morning a flotilla of little boats is making slow headway against the current.':'')+'\n\nThey press a little bottle into your hand. On the label in a dozen versions of the same handwriting. INK THAT GOES BOTH WAYS.')
    })
  },
  tests:[
    {name:'the school boat',steps:[stars,o('out out out go:market exchange order3 shipbread waitPost collect0 out go:quay saucer oar beyond early meet linger meet linger meet relief meet relief meet relief meet linger meet')],check:c=>c.f.met.join()==='0,1,2,3,4,5,6'&&c.has('orbitLetters')&&!c.has('voidPearl')},
    {name:'the substitute keeper',steps:[stars,o('sun2 meet wheels align mirror1 reset mirror0 mirror2 mirror4 light union downLight watch')],check:c=>c.done('orbit:watch')&&c.has('orbitPin')},
    {name:'a life in letters',steps:[stars,o('sun2 meet'),lights,o('union write2 linger linger meet linger linger meet linger linger meet linger linger linger meet linger meet downLight go:fell go:woods go:green teach')],check:c=>c.f.school&&c.has('orbitInk')}
  ]
}
