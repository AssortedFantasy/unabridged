import {names,tricks,forms} from './hand.mjs'

// Order is also the trick number. Friendships give a cup partner and a
// choice of glove for ordinary play. The six shutters below use both.
export const people = [
  {
    name:'Lolo',full:'Lolo Seven',depth:0,form:0,
    intro:'Lolo snaps a pillowcase out over the far rail. “White side out for a beginner. Red side for blood. Why, which would you like?”',
    win:'Lolo slides a white shirt over your head. At the hem somebody has already stitched in the score.',
    loss:'“Stand where they were,” says Lolo, “and look at all that lovely space you left.”',
    job:'A man is paying Lolo to sleep in his bed. He comes by during the day, when the watch inspect for squatters. She sleeps under the bed at night. “My daughter comes to visit tomorrow. I want a bed I can sit on.”',
    at:'free',road:'Ask for the broken trundle bed',errand:'At the Free City auction you get the bed for the labour of taking it to pieces. One castor still rolls. You put the whole weight on that corner for the trip home.',
    cost:{wood:1},method:'Build Lolo a bed frame',item:'arenaBadge',pass:'Use the Sootwings bunk room',
    solved:'At the first sign of her girl Lolo sits down, knees primly together. Her girl tears across the room and knocks her flat. Tonight you sleep at the foot. “You’ll want a partner for the Founders’ Plate.”'
  },
  {
    name:'Orsa',full:'Orsa of the Rope',depth:1,form:2,
    intro:'Orsa lifts one foot. There is a callus between her toes from the little bell rope at the opera. She marks the beat of your run on her hip.',
    win:'Orsa keeps the beat going after the last point. It takes a moment to realise she is applauding.',
    loss:'“You can tell where a tap will land by the sound of their coat.” Orsa makes you close your eyes and try it.',
    job:'“The soprano sings for forty bars after the knife goes in. Her daughter thinks the knife is real. Can you get me a seat in the wings where she can see the trick?”',
    at:'court',road:'Borrow the king’s folding stool',errand:'A page brings a little gilt stool. The feet have individual boots against the damp. On it, a child can sit close enough to see the blade go back inside the handle.',
    cost:{cloth:1},method:'Sew a sling seat by the rope',item:'knSteel',pass:'Let her try Long Petal on a curtain',
    solved:'“No, Mamma, hold it higher! They can see your thumb!” Orsa steps into the light to take her bow. She pulls you up with her and shows you the little stop wrist they call the Kill.'
  },
  {
    name:'Kemp',full:'Kemp and Lob',depth:1,form:5,
    intro:'Kemp stows his wooden leg in the lintel and straps on a low wheel. Lob, who is a dog of no very great intellect, fetches the leg.',
    win:'Kemp gets his leg back in exchange for the ball. Lob takes off into the crowd with nine children in pursuit.',
    loss:'“Mind where you leave your feet!” Kemp says. Lob comes over and puts a paw on yours.',
    job:'Kemp has a mail round with a hard flight of steps at the end. He has been teaching Lob to carry a letter up it. So far the dog brings it back. “If only I could get him to swap.”',
    at:'quay',road:'Collect the fishmonger’s offcuts',errand:'You get a string of gills in yesterday’s paper. The ferry dog follows you as far as the bend.',returning:'You leave the gills in a dish at the top of the stairs. You can hear Lob moving in his sleep all night.',
    cost:{fish:1},method:'Put a fish at the head of the stairs',item:'knStep',pass:'Show Lob how the Seven-league boots return',
    solved:'In a week Lob is carrying a dozen letters a day. To get him to leave a parcel, you have to put an address on the street. Kemp shows you where to plant a foot to turn on it.'
  },
  {
    name:'Vey',full:'Vey Plover',depth:3,form:4,
    intro:'Vey, the night porter, locks the doors for a living. She has the unnerving habit of smiling just as you lose your last way out.',
    win:'“Very good,” she says, looking not at you but at a closed door beyond your elbow.',
    loss:'Vey brushes a fly from your shoulder. “Remember. I can play through a closed two if I’ve kept the breath for it.”',
    job:'Vey takes the night shift because she is learning her letters in the quiet. The maid leaves her a word a night on the stairs in dust. Tonight’s word ends in a splatter of wet boots.',
    at:'ink',road:'Take a rubbing of the lost alphabet',errand:'You make a copy of an entire alphabet in the wet sand and press your sleeve to it while the tide runs up. At your wrist the letters come out in tiny crabs.',
    cost:{ink:1},method:'Make a permanent primer',item:'atPass',pass:'Use the survey chain’s alphabetical marks',
    solved:'Vey brings you the word in the morning, copied out seven times. It is her own name. She has signed you in on the back of her key card. She teaches you to shoot a bolt backwards.'
  },
  {
    name:'Odo',full:'Odo of the Chutes',depth:2,form:3,
    intro:'All day Odo knocks sacks of barley into one of nine chutes with a flat stick. He has his supper standing up and comes here to relax.',
    win:'Odo moves one finger sideways as if to push your last shot off its course. His little son tries it too.',
    loss:'“You gave me a two. Thank you.” Odo’s boy, at his knee, pushes a little tin man into the river.',
    job:'Odo’s son wants a river to play in. The canal has hooks at his eye level. “I thought if we could turn one of those chutes the other way, we’d have a stream right in the house.”',
    at:'under',road:'Hunt a spring under the quay stones',errand:'A little water eel bites the tip of your finger. You carry it in a jar of river water.',returning:'You pour the eel into a crack in the floor. A spring comes up, with a mouth just large enough for its owner.',
    cost:{iron:1},method:'Bend a chute into a rill',item:'barGlass',pass:'Find a seam with the Measuring glass',
    solved:'The boy launches his tin man and races him all the way to the sink. Odo rigs a sluice. “It’s the second push that gets you,” he says. He puts his hand over yours to show you.'
  },
  {
    name:'Dott',full:'Dott Blacklip',depth:3,form:1,
    intro:'Dott draws a glass bubble from the furnace with her teeth and spits it on the cobbles. A boy dashes in, gloved to the shoulder, to catch it on the first bounce.',
    win:'The crew at the furnace call you forward, one by one, to drink from a cup still warm from the pipe.',
    loss:'Dott makes a small gap with her fingers. “That’s all you missed by. You’ll feel it tonight, going to sleep.”',
    job:'“My sister and me are twins. One of us got all the good teeth.” Dott wants to make the other a set of enamel ones. The test pieces keep melting into a single long tusk.',
    at:'frost',road:'Take a tooth impression in glacier ice',errand:'The ice remembers the bite of every animal that ever gnawed it. It takes a morning to find a human smile. A clever little gap where a pipe would go.',
    cost:{salt:2},method:'Pack the test pieces apart with salt',item:'listsSash',pass:'Space them with the Three-knot sash',
    solved:'The twins stand in a row and grin. “No, no. I’m Dott.” They change places, grinning. “Now who am I?” They take turns showing you the five-step shot.'
  }
]
export function peopleScene(c){
  const f=c.f
  if(f.who<0)return 'Everyone here will teach a stroke or take your off serves in the Plate. Finish a match together first. W–L from your side. Stars are partners.'
  const p=people[f.who]
  return p.full+' · '+forms[p.form][0]+' · '+names[f.who]+' · '+tricks[f.who]+'\n\n'+(f.friends.includes(f.who)?p.solved:p.job)
}
function teach(c,i){
  const f=c.f,p=people[i]
  f.friends.push(i)
  f.addresses=f.addresses.filter(k=>k!==i)
  f.who=-1
  c.log(p.solved+' '+p.name+' can partner you now. '+names[i]+' is in the glove box.')
  c.xp('heart',2)
  if(f.friends.length===6){
    c.give('ballLaces')
    c.mark('house','Every key in the house')
    c.log('A length of stout red cord hangs from your bedpost. All six of them have put a bit of themselves into the plait. You can pick out Lob’s fur.')
  }
}
// A written address survives closing supper. A collected favour comes
// home on entry, even when the player left the bench on a different page.
const leads=f=>f.who>=0&&!f.addresses.includes(f.who)&&!f.friends.includes(f.who)?[...f.addresses,f.who]:f.addresses
export function favourJournal(c){
  const f=c.f,lines=[]
  if(f.parcels.length)lines.push('Bring the favours back to Nine Shutters in Twelve Towers for '+f.parcels.map(i=>people[i].name).join(', ')+'.')
  for(const i of leads(f)){
    const p=people[i]
    lines.push(p.full+' · '+c.place(p.at).name+' · '+p.road+'.')
  }
  return lines.join(' ')
}
export function homecoming(c){
  for(const i of c.f.parcels){
    if(people[i].returning)c.log(people[i].returning)
    teach(c,i)
  }
  c.f.parcels=[]
}
export function errands(c,add){
  const f=c.f
  if(!f.started)return
  for(const i of leads(f)){
    const p=people[i]
    if(c.at===p.at)add('errand',p.road,{group:p.full,hours:2,hint:'Bring it back to Nine Shutters in Twelve Towers.'},()=>{
      c.log(p.errand+' Take it back to '+p.name+' at Nine Shutters.')
      f.addresses=f.addresses.filter(k=>k!==i)
      f.parcels.push(i)
      if(f.who===i)f.who=-1
    })
  }
}
export function peopleActions(c,add){
  const f=c.f,i=f.who
  if(i<0)people.forEach((p,j)=>{
    const w=f.w[j],l=f.l[j]
    add('meet'+j,p.full+(f.friends.includes(j)?' ★':'')+' · '+w+'–'+l,{hours:0,disabled:w+l?'':'Complete a match together.',hint:names[j]+' · '+tricks[j]},()=>{f.who=j;c.log(peopleScene(c))})
  })
  else {
    const p=people[i]
    if(!f.friends.includes(i)){
      add('make',p.method,{cost:p.cost},()=>teach(c,i))
      if(c.state.bag[p.item])add('pass',p.pass,{hours:0,hint:'Keep the item.'},()=>teach(c,i))
      if(!f.addresses.includes(i))add('task','Take the address in '+c.place(p.at).name,{hours:0,hint:p.road+'. Keep the lead in your journal and return to the table.'},()=>{
        f.addresses.push(i);f.who=-1
        c.log('You make a note of the address. '+c.place(p.at).name+'. '+p.road+'.')
      })
    }
    add('leave','Return to the table',{hours:0},()=>{f.who=-1;c.log('Lolo deals you a hot plate from the stack.')})
  }
}
