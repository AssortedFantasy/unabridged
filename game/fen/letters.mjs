// Each letter records an itinerary, berths and the voice at each handoff.
// A failed voyage never commits a handoff. The letters return with the boats.
import {title,current} from './postroad.mjs'
export const letters={
  onion:{
    name:'The red boot',space:2,way:['ford','fair'],cash:5,
    lead:'Take Pask and her little boy to sell their first seed crop.',
    log:[
      'Pask gets on with her basket. The boy gets on without his boot. “He wants to see if the other one will grow an onion too.”',
      'A man at the fair turns over the seed in his palm. When he sees the tiny black flecks he calls his neighbours over to look. It is the onion that will grow in salt.'
    ],
    home:'On the way back the little boy puts his two boots side by side in the prow. By the time you get home there is a green point of growth in each. Pask would like a word about land.'
  },
  wage:{
    name:'Three widths of mourning',space:2,way:['fair','crane','bell'],cash:7,
    lead:'Tern needs witnesses at the burial of her employer.',
    log:[
      'The cloth merchants give you a letter tied up with a shirt button. Tern takes out the button. “Where we’re going, it’s worth more than the letter.”',
      'Nineteen shirts fly from the drying poles on Crane Bank. Each one bears a little red stitch at the throat. Tern takes them down wet.',
      'The procession stops. Tern cuts the shirt off the dead man and shows the court a row of red stitches on the inside of the collar. Nineteen women have a claim on his estate.'
    ],
    home:'Tern has been awarded a bale of cloth and the dead man’s good drying line. They had been married a year before she discovered the other eighteen seamstresses. “You have to admire his stamina.” She has plans for the line.'
  },
  ferry:{
    name:'A passenger without a coin',space:1,way:['spit','pool'],cash:6,
    lead:'Bring an old boatman back across Blind Pool.',
    log:[
      'In the shelter of the blade a man is paying out a rope hand over hand. He has been here for days. At the other end of the rope somebody is pulling.',
      'You throw the old man a line and he ties on the one he has been holding. On the far shore Bite pulls a little harder. In the boat the old man stands up for the first time in days. “My lad.”'
    ],
    home:'Father and son tie the two ends to the mooring posts. A new ferry to Knife Spit cuts out the long journey round the bank. Bite wants to talk fares.'
  },
  music:{
    name:'The night school',space:1,way:['school','sea'],cash:6,
    lead:'Bring back a drawing from the bottom of the sea. Unlock eel grass.',
    log:[
      'The first lesson is drawing a creature from the world above the surface. The class gets your boots wrong, but the teeth are excellent.',
      'A very young eel stands on its tail on a moon shell and conducts a choir. They sing the sounds you made when you were trying to explain the concept of a boot.'
    ],
    home:'You bring back your picture. In one corner, tucked in under your extended left arm, there is a drawing of a house. A leafy stem has been carefully pasted to the paper. Grow eel grass in the seed beds.'
  },
  rain:{
    name:'An envelope of rain',space:1,way:['rain','bell'],cash:7,
    lead:'Take the cook a sample from the upper water. Unlock house leek.',
    log:[
      'You tip a little of the overhead rain into a flat paper envelope. It is addressed in the angular hand of a person who learned to write with a knife.',
      'The cook leans out of the chimney and puts out a hot metal tongue. “It’s my roof. Tell the sorters the missing house has still got a roof.”'
    ],
    home:'The woman who runs the post, Valla Freight, unfolds a sheet of yellow paper. In the crease is a sprout of house leek. Someone upstairs has been using the kitchen garden.'
  },
  oath:{
    name:'An oath for the water clerk',space:2,way:['bell','school','crane','spit'],cash:10,
    lead:'Light a witness lamp at Underbell. Keep 2 or more hull at Knife Spit.',
    want:['L','','','hull'],
    log:[
      'The clerk who sold the original landing rights still has a lamp burning over the desk. You light your own from it. The flames lean apart.',
      'The pupils show you the underside of the deed. A second sheet has been pasted over the names of those who lived there first.',
      'A white bird lands on each of the six old posts. On the third a strip of paper unrolls from under its foot. Names, all in the same hand.',
      'The oath is taken with one foot on each side of the knife. “This ground may not be divided again.” The tide runs up between your toes.'
    ],
    home:'The old clerk watches you bind the record into a book. For once you know what the land under the houses used to be called. Land of the Wet Feet. New mooring ground is held in common.'
  },
  mirror:{
    name:'A mirror for the ferryman',space:1,way:['pool','sea','bell'],cash:9,
    lead:'Wake a window at Blind Pool and a bed in the White Field.',
    want:['W','B',''],
    log:[
      'The pool lets you go as soon as it sees itself in the window. A fox steps through the glass and sits down in the boat.',
      'The fox makes a little nest in the spare bed. In the light of the moons its fur goes silver. A long scar runs down one side of its face.',
      'It leaves at the turn for the old road. For a moment it stands with its hand on the stone gatepost. Then it takes off its hat to you and goes in.'
    ],
    home:'Bite hangs your mirror in the ferry house. A second boat, empty and dry, appears alongside the first. For anyone who would rather go alone.'
  },
  reply:{
    name:'Seven years without a reply',space:3,way:['rain','fair','ford','bell','rain'],cash:12,
    lead:'Valla’s last post. A matched pair must wake at the final visit to Head of Rain.',
    want:['','','','','pair'],
    log:[
      'There are seven letters in the box. Valla stands looking up at it before she takes them down. The first says, in a round clerk’s hand, “My love, I think they have sent a boat.”',
      'At the fair the postmistress finds a spool of green cotton. “A piece for every day I meant to write.” She measures out seven long loops.',
      'There is a man at the ford with a letter for her. A receipt, dated seven years ago, for a whole house collected at Low Street. Valla is the sender.',
      '“The fen was going under. I put the children in the boat and paid the cook to post the house to dry ground. Nell was in the attic taking down the curtains. I thought she’d got off.”',
      'Two ribs strike the water together. The first sound goes straight up through the ceiling. The second comes back. In the little space between them Valla reaches up and puts a hand through.'
    ],
    home:'In the boat there are two women holding hands through the flat surface of a mirror. There’s a great deal to discuss. After a time you give them the post office and go out onto the bank to wait.'
  },
  sky:{
    name:'The post above the sky',space:2,way:['sky','sea','sky'],cash:12,
    lead:'Carry a basket of letters down and two live eels back through the high door.',
    log:[
      'Tace empties a basket onto your deck. Four hundred letters fall out in order of postage. Last of all a piece of bread, still warm.',
      'The mothers come up through the field of discarded moons carrying their own letters. They have addressed each to the child whose teeth marks they remember.',
      'At the high door a great many young eels are waiting and jumping. Every letter disappears into a small mouth.'
    ],
    home:'Tace folds up the postbag. “You’ll be coming again.” She has room on the cliff for a living main. Grow one in any slip, then choose it on Basket Row.'
  },
  vigil:{
    name:'All the night bells',space:4,way:['spit','crane','fair','school','rain','sea','bell'],cash:18,
    lead:'A long vigil. Reach Underbell by beat ten. Wake an oar at Crane Bank and a lamp at school.',
    want:['','O','','L','','','ten'],
    log:[
      'At Knife Spit they light the first wick. A little line of fire runs down the whole edge of the blade.',
      'The birds take flight in order, first the oldest and last the children with their long raw legs.',
      'One light for each of the stalls at the fair. Every scrap of cloth is hung up for the night. Seen from above it would be a great quilt.',
      'At school each child holds a little cup of light. The teacher turns out the big lamp and lets them find one another.',
      'It rains on the leading house. The drops run down the ribs and off the ends in long lines of fire.',
      'In the field of moons there is a child walking on the surface. Somewhere along the journey you have got ahead of the light.',
      'The bell has yet to strike. You set your light just inside the door and come away before the sound gets into your bones.'
    ],
    home:'The people who had gone to bed get up and go out into the street. There is a wick burning in each of the seven little bowls at the post office. This is how you know that the houses will make it through the winter.'
  }
}
export const list=s=>Object.keys(letters).filter(k=>s.done[k])
export const itinerary=(k,j=0)=>letters[k].way.slice(j).map(title).join(' → ')||'Bring the receipt home'
export function available(c){
  const s=c.f.slip
  return Object.keys(letters).filter(k=>!s.done[k]&&(
    k==='oath'?s.done.wage||s.done.ferry||c.f.banks:
    k==='mirror'?s.done.music||s.done.rain||c.f.runs||c.done('aqueduct:casement'):
    k==='reply'?list(s).length>=3:
    k==='sky'?c.done('aqueduct:casement'):
    k==='vigil'?s.done.reply:true
  ))
}
export function request(t,k,n){
  const j=t.progress[k],l=letters[k],need=l.want?.[j]
  if(!need)return ''
  if(need==='pair')return current(t).some(x=>x.power===2)?'':'Wake one matched pair.'
  if(need==='hull')return n.hull>=2?'':'Keep two hull.'
  if(need==='ten')return n.beat<=10?'':'Past the tenth beat.'
  return current(t).some(x=>x.letter===need)?'':'Wake '+need+'.'
}
export const berth=loads=>loads.reduce((v,k)=>v+letters[k].space,0)
