import {tripItems,dispatchTick,dispatchNote,tripMenu,tripScene} from './words/trips.mjs'
import {campaigns} from './words/replays.mjs'
import {hosts,reach,moveIn,settlement,lift,forecast} from './words/settlement.mjs'
// trips.mjs runs field work from the current party. if.mjs recites opt-in
// standing orders and reads the optional 343-row djinn imprint. The original
// delta() remains authoritative for examination, field and battle spells.
// The third echo, summer ring, embassy and conditional desk live under words/.
// words:matchbell sends a charter to Qes. See under.mjs for the other crossings.
import {pitPlaces,pitItems,pitScene,pitActions,pitNote} from './words/under.mjs'
import {automate,note,writing,pierce} from './words/if.mjs'
// Exports wdSchool (off ruin), wdFlake, wdExam, wdQuill.
// Marks words:student, words:graduate, words:disperse, words:freehold, words:flight.
// words:letter resolves Mole’s errand. f.letter changes his flights permanently.
// A spell is [quality index, donor, recipient], followed by an inflection.
// Numbers belong to the named objects, even when the speaker goes elsewhere.
const qualities = ['heat', 'weight', 'voice']
const roots = ['Ash', 'Dun', 'I']
const name = {
  quill:'quill', snow:'snow', bell:'bell', stove:'stove',
  inn:'pie tin', green:'maypole', market:'scales', quay:'fog horn',
  coast:'conch', woods:'acorn', fen:'rushlight', mine:'truck', pass:'kite', ruin:'flag',
  beet:'sugar beet', hen:'hen', egg:'egg', fox:'fox'
}
const first = {
  quill:[1,1,1], snow:[0,4,0], bell:[2,6,3], stove:[6,0,2],
  inn:[4,2,0], green:[2,4,2], market:[1,3,0], quay:[0,4,4],
  coast:[0,1,2], woods:[1,1,0], fen:[3,0,1], mine:[2,5,1], pass:[1,2,1], ruin:[1,3,0]
}
const grades = [
  {start:['444','111','111'], limit:2, tip:'A choir needs all three parts. Even the silent part has to be there.'},
  {start:['420','024','222'], limit:2, tip:'Cut a quantity of four in half. Do it twice.'},
  {start:['312','213','222'], limit:3, tip:'Count the columns. A surplus of heat can become weight. So can a surplus of voice, but it takes longer.'}
]
const paper = ['hen','egg','fox']
const hall = ['wdSchool','wdFlake']
const school = c => hall.includes(c.at)
const onPaper = c => c.at==='wdExam'
const remote = c => Object.hasOwn(first,c.at)
const pinned = c => c.f.pin && c.wears('wdQuill')
const subjects = c => onPaper(c) ? paper : [...new Set(['quill','snow','bell','stove', ...remote(c)?[c.at]:[], ...reach(c,field), ...pinned(c)?[c.f.pin]:[]])]
const board = c => onPaper(c) ? c.f.sheet : c.f.bank
const line = (id,row) => name[id]+' '+row.join('/')
const register = c => 'Heat / weight / voice (0–6) · '+subjects(c).map(id=>line(id,board(c)[id])).join(' · ')
const phrase = ([i,a,b]) => [roots[i], a && 'from '+name[a], b && 'to '+name[b]].filter(Boolean).join(' ')
const delta = (i,a,b,v) => {
  const x=a.slice(), y=b.slice(), j=(i+1)%3
  let n=1
  switch(v){
    case 'pour': n=Math.min(a[i],6-b[i]); break
    case 'half': n=Math.floor(a[i]/2); break
    case 'trade': n=a[i]-b[i]; break
    case 'turn': x[i]--; y[j]++; break
    case 'unwind': x[i]--; y[(i+2)%3]++; break
    case 'choir': for(let k=0;k<3;k++){ x[k]--; y[k]++ } break
  }
  if(!['turn','choir','unwind'].includes(v)){ x[i]-=n; y[i]+=n }
  if(!n || [...x,...y].some(q=>q<0||q>6)) return null
  return [x,y]
}
const inflect=c=>(i,a,b,v)=>v==='pierce'?pierce(c,i,a,b):delta(i,a,b,v)
function enact(grid,[i,a,b],v,rule=delta){
  const change=rule(i,grid[a],grid[b],v)
  if(!change) return false
  grid[a]=change[0]
  grid[b]=change[1]
  return line(a,grid[a])+' · '+line(b,grid[b])
}
function freshPaper(f){
  f.sheet=Object.fromEntries(paper.map((id,k)=>[id,[...grades[f.grade].start[k]].map(Number)]))
  f.moves=0
  f.draft=null
}
const balanced = f => paper.every(id=>f.sheet[id].every(q=>q===2))
const canName = (c,p) => p.slice(1).every(id=>subjects(c).includes(id))
const canWrite = c => school(c)||onPaper(c)||remote(c)||pinned(c)
const current = c => c.f.draft?.at===c.at&&canWrite(c)&&canName(c,c.f.draft.parts)?c.f.draft:null
function write(c,add){
  const f=c.f, exam=onPaper(c), grid=board(c), d=current(c)
  const menu=(id,label,hint,run)=>add(id,label,{hours:0,group:'Spelling',hint},run)
  if(!d){
    if(exam && (balanced(f)||f.moves>=grades[f.grade].limit)) return
    menu('start','Compose a spell',register(c),()=>{
      f.draft={at:c.at,parts:[]}
      c.log('Name a quality first. '+register(c))
    })
    if(!exam&&f.last&&canName(c,f.last.p)) endings(c,add,f.last.p,f.last.v)
    return
  }
  menu('cancel','Strike out the line','Leave all quantities unchanged.',()=>{ f.draft=null; c.log('You eat the scrap. It tastes of cloves.') })
  const p=d.parts, [i,a,b]=p
  if(p.length) menu('back','Erase the last word','',()=>{p.pop(); c.log(phrase(p)||'A clean page.')})
  if(!p.length){
    qualities.forEach((q,k)=>menu('root'+k,roots[k]+' · '+q,'Twisting this word makes '+qualities[(k+1)%3]+'.',()=>{
      p.push(k); c.log(roots[k]+'. Where shall the '+q+' come from?')
    }))
  } else if(!b){
    for(const id of subjects(c)) if(a!==id) menu('noun'+id,(a?'To ':'From ')+name[id]+' · '+grid[id][i]+' '+qualities[i],line(id,grid[id]),()=>{
      p.push(id); c.log(phrase(p)+(a?'. Give it an ending.':' … to what?'))
    })
  } else endings(c,add,p)
}
// Re-read both nouns and the caster's qualifications on each recitation.
// Only the words are remembered. An echo, a field job or a change of gear
// may have altered the result since this line was written.
function endings(c,add,p,repeat=''){
  const f=c.f, exam=onPaper(c), grid=board(c), [i,a,b]=p
  const spell=(v,label,hint)=>{
    if(repeat&&v!==repeat)return
    const preview=inflect(c)(i,grid[a],grid[b],v)
    const fail=!preview ? 'No change, or a number would fall outside 0–6.' :
      v==='echo' && f.echo ? 'Finish or silence the current echo first.' : ''
    if(repeat&&fail)return
    add(repeat?'repeat':v,repeat?'Repeat '+phrase(p)+' · '+label:label,{
      group:repeat?'Spelling':'Endings',hint:hint+(preview?' → '+line(a,preview[0])+' · '+line(b,preview[1]):''),disabled:fail
    },()=>{
      const result=enact(grid,p,v,inflect(c))
      f.draft=null
      c.log(phrase(p)+' — '+label+'. '+result+'.')
      if(exam){ f.moves++; return }
      f.last={p,v}
      if(!f.used[v]){ f.used[v]=true; c.xp('lore') }
      if(v==='echo'){
        f.echo={p,next:c.hour+3,left:3}
        c.log('Three aftersounds, two hours apart. They stop early if a word runs dry or overflows.')
      }
      if(!f.whisper && grid.snow[2]>=3){
        f.whisper=true
        c.log('In the schoolyard snow, several hundred small throats clear themselves. “If it’s rent you want, bring a smaller purse.”')
      }
    })
  }
  spell('one','Et · move one','Transfer one '+qualities[i]+'.')
  spell('pour','Um · pour','Move as much as fits.')
  spell('trade','Or · exchange','Swap the two quantities, even uphill.')
  if(f.half) spell('half','Is · halve','Send half the source, rounded down.')
  if(f.turn) spell('turn','Ek · twist','Change one '+qualities[i]+' into one '+qualities[(i+1)%3]+'.')
  if(f.choir) spell('choir','La · chorus','Move one of each quality together.')

  if(!exam&&f.pierce&&c.state.flags.djinn?.table) spell('pierce','Pin · wind the sparrow','Run your sealed lines on '+name[a]+' '+qualities[i]+', '+name[b]+' '+qualities[i]+' and '+name[b]+' '+qualities[(i+1)%3]+'.')
  if(f.lark&&!exam) spell('echo','En · echo','Move one now and try again three times, every two hours.')
  if(!exam&&f.turn&&(c.wears('wordsCup')||c.done('study:star')||c.rank('lore')>=5&&c.trait('spirit')>0))
    spell('unwind','Ur · reverse the twist','Change one '+qualities[i]+' into one '+qualities[(i+2)%3]+'.')
}
const field = {
  // threshold, charge to spend, reward, copy, work hours
  inn:[0,5,2,{bread:3},'Bake a pie without a hearth','Gammer Pern slices it for the taproom. She wraps your share in a flour sack. Only the gravy remembers being a bird.',2],
  green:[1,0,0,{coin:5},'Dance under the floating maypole','For a penny a head, the old folk join hands and walk underneath the ring of children. You untie the ribbons before the wood gets heavy again.',3],
  market:[2,3,2,{coin:6},'Let the scales call short measure','“Two ounces to the wind,” says the left pan. A line of angry grandfathers takes shape at the wool booth. The guild pays you in small change.',2],
  quay:[0,3,3,{fish:3},'Steam the ice off a returning boat','An otter and six deckhands scramble onto the dock. All seven shake themselves dry. You are paid in herring.',2],
  coast:[2,5,4,{gem:1},'Sing a pearl out of the breakers','The surf goes hoarse. A pearl skitters up the wet sand and stops in the fence of your fingers.',3],
  woods:[1,4,3,{wood:4},'Plant a very heavy acorn','Its gravity brings down the dead branches of three elms. It leaves the live ones alone.',2],
  fen:[2,3,2,{herb:3},'Ask the rushlight for directions','You follow its yellow muttering from hummock to hummock. Behind you a student of medicine is taking excellent notes.',2],
  mine:[1,0,0,{ore:3},'Lift the truck to the surface','You lead a train of children, pit ponies and one improbable load of rock on a string. The car settles back into its ruts.',2],
  pass:[0,4,3,{cloth:2,rope:1},'Send up a hot kite for salvage','A thermal carries the hook to the old wreck high on the scree. What looked like a ship is mostly wedding dresses.',3],
  ruin:[2,4,3,{ink:2},'Question the flag about the siege','It recites the names of the deserters. Families, pets, ranks. When it finishes, the list bleeds through the cloth into your pots.',2]
}
// The lead shoe is a wearable reservoir. Pinning changes what may be named,
// never a transfer already cast. A field object remains at its real address.
function quill(c,add){
  const f=c.f,q=f.bank.quill, group='Lead shoe'
  if(onPaper(c)||!c.wears('wdQuill'))return
  if(remote(c)&&c.at!==f.pin&&(c.done('study:survey')||c.rank('lore')>=4)){
    const clay=!!c.state.bag.stClay
    add('pin','Take an impression of the '+name[c.at],{group,cost:clay?{stClay:1}:{ink:1},
      hint:'Name this object from anywhere while you wear the quill. Replaces the previous impression.'},()=>{
      f.pin=c.at;f.draft=null
      c.log('You press the shoe against the '+name[c.at]+'. A second set of figures appears under the first. The pressure comes through from as far away as you care to walk.')
    })
  }
  if(f.pin)add('release','Wipe the impression of the '+name[f.pin],{group,hours:0,hint:'Restores the ordinary list of local nouns. Existing echoes continue.'},()=>{
    f.pin='';f.draft=null;c.log('The second figures rub away, leaving a faint grey dust.')
  })
  const powders=['stScale','stMud','stPounce']
  for(const [i,k] of powders.entries())if(c.state.bag[k]&&q[i]<6)
    add('charge'+i,'Prime the quill with '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1},hint:'Refill '+qualities[i]+' to 6.'},()=>{
      q[i]=6;c.log('The lead absorbs the last grains. '+line('quill',q)+'.')
    })
}
function fieldJob(c,add,id,aloft=false){
  const f=c.f, row=f.bank[id]
  const [i,need,spend,reward,label,story,hours]=field[id]
  const ok=need?row[i]>=need:!row[i]
  const req=name[id]+' needs '+(need?'at least '+need:'zero')+' '+qualities[i]+'.'
  add('work'+id,label,{
    group:aloft?'Above '+c.place(id).name:'Applied magic',hours,disabled:!ok?req:aloft&&!f.bank.snow[2]?'Give the snow 1 voice to call the geese.':'',
    hint:(aloft?'Spend 1 snow voice for a return flight. ':'')+(need?'Uses '+spend+' '+qualities[i]:'Restores 4 weight')+'. Earn '+Object.entries(reward).map(([key,n])=>n+' × '+c.item(key).name).join(', ')+'.'
  },()=>{
    if(aloft){f.bank.snow[2]--;c.log('Three geese lower you into '+c.place(id).name+' on a length of washing line. One stays on the roof to haul you up after.')}
    row[i]+=need?-spend:4
    for(const [key,n] of Object.entries(reward)) c.give(key,n)
    c.xp(['craft','wild','heart'][i])
    c.log(story)
  })
}
function outdoors(c,add){
  const f=c.f, id=c.at, row=f.bank[id]
  fieldJob(c,add,id)
  if(f.vote&&!f.end&&hosts[id]&&!f.hosts.includes(id)){
    add('host'+id,'Arrange lodgings in '+hosts[id],{group:'Quartering',disabled:row[2]<2?'Give the '+name[id]+' at least 2 voice to interpret.':'',hint:'Consumes 2 voice. Opens the option to resettle the village.'},()=>{
      row[2]-=2; f.hosts.push(id)
      c.log(({inn:'Pern puts a bolster between every pair of sleepers. “Tell them they can snore. It’s a public house.”',market:'The dyers start piecing together the offcuts. Someone sews a window into each tent at exactly the right height.',quay:'Old tugmen walk out with their cots strapped to their backs. “We like the water anyway.”'})[id])
    })
  }
  if(id==='pass' && f.mole===1) add('launch','Test Mole’s lifting body',{group:'Applied magic',disabled:row[1]!==0||row[2]<2?'The kite needs 0 weight and 2 or more voice to hear steering orders.':''},()=>{
    f.mole=2; f.choir=true; c.xp('craft',3)
    c.log('Halfway up, Mole loses his nerve. You bawl “DOWN.” The kite can hear you better than he can. After landing, he shows you the ending La. Every strand takes an equal share of the strain. One heat, one weight, one voice.\n\nHe feels for the envelope inside his shirt. “They’ll be taking on water at Shingle Bay. Will you come with me?”')
  })
  if(f.mole===2 && ['pass','ruin','coast'].includes(id)){
    if(id==='coast'&&!f.letter){
      add('hail','Read Mole’s letter through the conch',{group:'Kite',disabled:row[2]<5?'Give the conch at least 5 voice.':'',
        hint:'Spend 5 voice. The entire anchorage will hear. Learn to launch on a shout when the quill runs cold.'},()=>{
        row[2]-=5;f.letter='hail';c.mark('letter','Read Mole’s letter to the fleet')
        c.log('“Father, I have grown too big for the bed you made me.” Mole goes redder at each word. “Please do not bring a saw. You can have the bed. I can sleep at the school.”\n\nA man in a blue shirt cups his hands. “There’s room for two if we take the end off.” The shout lifts you clear off the beach. For the rest of the night men in little boats carry messages between the ships and the shore.')
      })
      add('post','Fly the sealed letter out to the ship',{group:'Kite',disabled:row[1]||row[2]||row[0]<3?'Give the conch 0 weight, 0 voice and at least 3 heat.':'',
        hint:'Spend 3 heat. Only his father will read it. Learn the free updraft out of Shingle Bay.'},()=>{
        row[0]-=3;f.letter='post';c.mark('letter','Flew a sealed letter to Mole’s father')
        c.log('Warm air leaks through the spiral. You tie the shell to a spar and watch it climb. It comes home with a few curls of wood inside and a pencilled line along the seam. Mole reads it with his fingers.\n\nOn the way back he shows you the line. It is a chart of the standing wave of air above the cliff. “He used to take me up here to dry my hair.”')
      })
    }
    const q=f.bank.quill, free=id==='coast'&&f.letter==='post', shout=!q[0]&&f.letter==='hail'
    for(const dest of ['pass','ruin','coast']) if(dest!==id) add('sail'+dest,'Fly with Mole to '+c.place(dest).name,{group:'Kite',
      disabled:free||q[0]||shout&&q[2]?'':shout?'Store heat or voice in your quill.':'Store heat in your quill for lift.',
      hint:free?'Ride the updraft for free.':shout?'Uses 1 quill voice.':'Uses 1 quill heat.'},()=>{
      if(!free)q[shout?2:0]--
      c.move(dest); c.log('The ground drops out. You see all the little roads and the places where people have made their own.')
    })
  }
}
function lessons(c,add){
  const f=c.f, {snow,bell,stove}=f.bank
  const lesson=(id,label,disabled,hint,run)=>add(id,label,{group:'Lessons',disabled,hint},run)
  if(!f.student){
    add('enter','Take the empty stool',{hint:'Accept a free course in the transfer of qualities.'},()=>{
      f.student=true; c.give('wdQuill'); c.mark('student','Took the empty stool at the School of Cases')
      c.log('“Name a quality. Say where you want it from, where you want it to go, and how much.” Mistress Sallow hands you a quill with a little lead shoe on. “Try I from bell to snow, Um. All the voice that fits. Then listen.”')
    })
    return
  }
  if(!f.half) lesson('halfLesson','Divide the stove with Sallow','','Learn Is. Sallow restores 6 heat to the stove.',()=>{
    f.half=true; stove[0]=6
    c.log('“When my husband died, the stove was too hot for one. I went to the college and asked how to cut the heat in half. Three years later they wrote back. Is, they said. Round the gift down. By then I had started a school.”')
  })
  if(!f.lark) lesson('lark','Help Lark tune the bell',bell[2]||bell[1]>3?'Silence the bell and reduce its weight to 3 or less.':'','Learn En, the repeating ending.',()=>{
    f.lark=true; c.xp('heart',2)
    c.log('Lark puts her head in the light, silent bell. She croons to the bronze. Twice in the night you hear her croon again, long after she has gone to her second job, and once more at dawn. “You can sing a child to sleep from quite a distance. Just add En.”')
  })
  if(!f.mole) lesson('mole','Help Mole with his wings',stove[1]<3?'Give the stove at least 3 weight for a press.':'','Meet him on the High Drovers’ Road to learn La.',()=>{
    f.mole=1
    c.log('Mole puts the folds between the stove and the floor. He tells you his given name, which is also Mole. He has a letter for his father on a ship and does not intend to go by water. “Meet me on the high road.”')
  })
  if(!f.turn) lesson('twist','Decode Sallow’s early notebooks',!f.vote&&c.rank('lore')<3?'Hear the snow people out or reach Lore 3.':'','Learn Ek, which changes the quality in transit.',()=>{
    f.turn=true; c.xp('lore',2)
    c.log('“Burn a thing and it weighs on the air. A heavy thing strikes the ground and makes a noise. A noise in the ear makes the face hot.” In the margin, next to a little circle of arrows, a drawing of a man with scarlet ears. Ek.')
  })
  if(f.grade<3) lesson('exam','Sit paper '+(f.grade+1)+' of 3',!f.choir?'Learn La with Mole.':!f.half?'Learn Is with Sallow.':!f.turn?'Learn Ek from the notebooks.':'','Puzzle with a spell limit. Practice objects only. Free retries.',()=>{
    freshPaper(f); c.move('wdExam')
    c.log('Sallow lifts a tea towel from the three models. “By the time you leave, I want to be quite unable to tell which one is going to eat which.”')
  })
  if(!f.end) add('listen','Climb into the snow',{group:'Schoolyard',disabled:snow[2]<3?'Give the snow 3 or more voice. Try I from bell to snow, Um.':''},()=>{
    c.move('wdFlake'); c.log('Your ears go first. You follow the sound of your own boots down a long white lane.')
  })
  else add('visit','Visit the former snow people',{group:'Schoolyard',hint:'Follow the thread of their voices.'},()=>{
    c.move('wdFlake'); c.log('Lark left a loop of thread under the sill. It comes taut against your ear and pulls you through.')
  })
  add('fuel','Feed the school stove',{cost:{wood:1},group:'Schoolyard',hint:'Restore heat to 6.',disabled:stove[0]===6?'Already hot.':''},()=>{
    stove[0]=6; c.log('The iron cheeks begin to blush.')
  })
  add('ring','Pull the bell rope',{group:'Schoolyard',hint:'Restore voice to 6.',disabled:bell[2]===6?'At full voice.':''},()=>{
    bell[2]=6; c.log('At the other end of the rope, eighty feet above you, a pigeon resigns its tenancy.')
  })
  if(f.grade===3) add('teach','Teach a night class',{group:'Schoolyard',hours:4,disabled:bell[2]<3?'Needs 3 bell voice.':'',hint:'Spend 3 bell voice to earn 7 coin and 1 ink.'},()=>{
    bell[2]-=3; c.give('coin',7); c.give('ink'); c.xp('heart')
    c.log(c.pick(['In the front row a mason teaches his trowel to say “enough.”','A widow wants to know if she can have the sound of her man’s feet on the stairs. The class stays late.','After the lecture a rat introduces itself. It has been attending since the first term.']))
  })
}
const titles={freehold:'Put the village of Stint back on the map',flight:'Gave the village of Stint the sky',disperse:'Found beds for all of Stint'}
const aftermath={
  freehold:'A square mile of sugar beet now grips the side of the Keep. A tiny hand paints the name STINT on a milestone.',
  flight:'The wind brings a faint smell of fried onions from above the cloud line. Geese have been appointed to the watch.',
  disperse:'Up and down the Orr, people keep a spool of white thread on the mantel. On feast days they pull until the old square gathers round them.'
}
function village(c,add){
  const f=c.f, {snow,bell,stove}=f.bank
  add('out','Follow your footprints to school',{},()=>{
    c.move('wdSchool'); c.log('A scoop of cold air and you are back in the yard.')
  })
  if(f.end){
    const [label,i,item,n,log]={
      flight:['Collect the sky catch',2,'fish',4,'Geese shepherd a school of flying fish into your apron.'],
      freehold:['Work the beet sugar pans',0,'coin',8,'A copper lakeful of syrup sets in your pan. You are paid the same as the woman who owns it.'],
      disperse:['Follow the dyers’ thread',1,'cloth',3,'In each house someone adds a few inches to the loom. By supper you have enough for a good suit.']
    }[f.end]
    add('harvest',label,{hours:3,hint:'Spend 3 snow '+qualities[i]+' for '+n+' × '+c.item(item).name+'.',disabled:snow[i]<3?'Charge the snow with 3 '+qualities[i]+'.':''},()=>{
      snow[i]-=3; c.give(item,n); c.xp('wild',2); c.log(log)
    })
    return
  }
  if(!f.vote){
    add('council','Attend the council of Stint',{hours:2},()=>{
      f.vote=true; c.xp('heart',2)
      c.log('During the Reversal a mile of free farmland came up through the foundations of the Keep. Sallow had a breath to save it. She said Ek and put the crash into the snow as heat. Then she moved the heat to her stove. Stint has had seven years of winter.\n\nThey have voted all winter. Three plans remain. They give the casting vote to the person who will do the work. A girl tugs at your sleeve. “If we go back, do we have to go back to school?”')
    })
    return
  }
  if(!f.map) add('survey','Find the old field boundaries',{hint:'Earn a survey for the freehold plan.',disabled:bell[2]<4?'Give the bell 4 or more voice to sound the ground.':''},()=>{
    f.map=true; c.xp('wild',2); c.give('ink')
    c.log('The first echo draws the village. The second draws what lies under it. A school, a well, a sharp turn by a stand of elms. The third echo is still too far down to hear.')
  })
  function settle(key,label,reason,text){
    add(key,label,{group:'Casting vote',disabled:reason,hours:4,hint:'Permanent choice. '+aftermath[key]},()=>{
      f.end=key; c.mark(key,titles[key]); c.xp('heart',3); c.log(text+' '+aftermath[key]);moveIn(c)
    })
  }
  settle('freehold','Raise Stint beside the Keep',!f.map?'Survey the fields first.':snow[1]!==6||snow[0]<3?'Snow needs 6 weight and at least 3 heat.':'',
    'It is the sound of a very large dog shaking itself. Three towers of the Keep tip over into a newly ploughed field. The farmer, up to her knees in rubble, begins to laugh.')
  settle('flight','Put Stint in orbit around the mountain',!f.choir?'Help Mole fly first.':snow[1]||snow[2]<5?'Snow needs 0 weight and at least 5 voice.':'',
    'Mole teaches the three hundred to sing La. In the little pause between verses Stint dips close enough to the earth for the children to pick blackberries.')
  settle('disperse','Thaw Stint into three new homes',f.hosts.length<3?'Find beds at '+Object.keys(hosts).filter(k=>!f.hosts.includes(k)).map(k=>c.place(k).name).join(', ')+'.':stove[0]||snow[0]!==6?'Empty the stove of heat. Give the snow 6 heat.':'',
    'Three hundred people move into the valley with nothing but the clothes on their backs and an extraordinary knowledge of the keeping of ice. By spring they have cornered the trade.')
}
function examination(c,add){
  const f=c.f
  add('leave','Hand back the models',{hours:0},()=>{c.move('wdSchool'); c.log('The little hen lays an egg just before the towel drops.')})
  if(balanced(f)) add('pass','Submit the three models',{},()=>{
    f.grade++; c.xp('lore',2)
    if(f.grade===3){
      c.mark('graduate','Earned the lead shoe of the School of Cases')
      c.give('coin',12)
      c.log('“Very good. You can take the night classes now.” Sallow slides a week’s pay across the table and falls asleep with her eyes open.')
      c.move('wdSchool')
    } else { freshPaper(f); c.log('Three new figures. The fox is licking its chops.') }
  })
  else if(f.moves) add('retry','Reset the models',{hours:0},()=>{freshPaper(f); c.log('You wind the fox backwards.')})
}

const wd=id=>'words:'+id
const cast=(i,a,b,v='pour')=>['start','root'+i,'noun'+a,'noun'+b,v].map(wd)
const start=['go:green','go:market','go:pass','go:ruin','go:wdSchool',wd('enter')]
const council=[start,cast(2,'bell','snow'),wd('listen'),wd('council'),wd('out')]
const wings=[council,cast(1,'bell','stove'),wd('mole'),wd('lark'),'go:ruin','go:pass',
  cast(1,'pass','quill'),cast(2,'quill','pass','one'),wd('launch')]
const fly=[wings,wd('sailruin'),'go:wdSchool']
const tests=[
  ...campaigns(council,cast),
  {name:'A private reply',steps:[wings,wd('sailcoast'),cast(1,'coast','quill'),cast(2,'coast','quill'),cast(0,'stove','coast'),wd('post'),wd('sailpass')],check:c=>c.done('words:letter')&&c.at==='pass'&&!c.f.bank.quill[0]&&c.f.bank.coast[0]===3},
  {name:'A shout without heat',steps:[wings,wd('sailcoast'),cast(2,'snow','coast'),wd('hail'),cast(2,'stove','quill'),wd('sailruin')],check:c=>c.done('words:letter')&&c.at==='ruin'&&c.f.bank.quill[2]===1},
  {name:'Recite a working line until the bell goes quiet',steps:[start,cast(2,'bell','snow','one'),wd('repeat'),wd('repeat'),wd('listen')],check:c=>c.f.bank.snow[2]===3&&c.f.bank.bell[2]===0},
  {name:'All ten field stations',steps:[start,wd('ring'),
    'go:ruin',cast(2,'bell','ruin'),wd('workruin'),'go:wdSchool',wd('ring'),'go:ruin',
    'go:pass',cast(0,'stove','pass'),wd('workpass'),
    'go:mine',cast(1,'mine','stove'),wd('workmine'),
    'go:pass','go:market',cast(2,'bell','market','one'),cast(2,'bell','market','one'),cast(2,'quill','market','one'),wd('workmarket'),
    'go:quay',cast(0,'bell','quay'),cast(0,'quill','quay'),wd('workquay'),
    'go:coast',cast(2,'bell','coast'),wd('workcoast'),
    'go:quay','go:market','go:green',cast(1,'green','quill'),wd('workgreen'),
    'go:woods',cast(1,'quill','woods'),wd('workwoods'),
    'go:fen',cast(2,'stove','fen'),wd('workfen'),
    'go:woods','go:green','go:inn',cast(0,'stove','inn'),wd('workinn')],
    check:c=>['ink','cloth','ore','gem','herb','wood','fish'].every(id=>c.has(id))&&c.has('bread',5)},
  {name:'Flight of Stint',steps:[fly,cast(1,'snow','bell'),cast(2,'stove','snow'),wd('listen'),wd('flight'),
    cast(0,'stove','inn','one'),wd('workinn'),cast(0,'stove','snow'),cast(1,'stove','woods'),wd('workwoods'),wd('harvest')],
    check:c=>c.done('words:flight')&&c.has('fish',4)&&c.has('wood',4)&&c.f.bank.woods[1]===3&&c.f.bank.snow[2]===0},
  {name:'A mile of farmland',steps:[council,wd('ring'),wd('halfLesson'),cast(0,'stove','snow','half'),cast(1,'bell','snow'),wd('listen'),wd('survey'),wd('freehold'),wd('harvest'),
    wd('earth'),cast(0,'bell','beet'),cast(1,'bell','beet','one'),'rest',wd('roots'),wd('out'),'go:ruin','go:pass',cast(0,'stove','beet')],
    check:c=>c.done('words:freehold')&&c.count('coin')>=20&&c.done('words:roots')&&c.f.bank.beet[0]===3},
  {name:'Three homes',steps:[council,wd('ring'),'go:ruin','go:pass','go:market',cast(2,'stove','market'),wd('hostmarket'),'go:quay',wd('hostquay'),'go:market','go:green','go:inn',cast(2,'bell','inn'),wd('hostinn'),
    'go:green','go:market','go:pass','go:ruin','go:wdSchool',cast(0,'stove','snow'),wd('listen'),wd('disperse'),wd('harvest'),
    wd('threadinn'),cast(2,'inn','market'),wd('thread'),wd('threadmarket'),cast(2,'quay','market','one'),wd('workmarket')],
    check:c=>c.done('words:disperse')&&c.has('cloth',3)&&c.at==='market'&&c.f.bank.market[2]===1},
  {name:'Three papers',steps:[fly,wd('halfLesson'),wd('twist'),wd('exam'),
    cast(0,'hen','egg','choir'),cast(1,'hen','fox','choir'),wd('pass'),
    cast(0,'hen','egg','half'),cast(2,'egg','hen','half'),wd('pass'),
    cast(0,'hen','egg','turn'),cast(2,'egg','fox','turn'),cast(0,'fox','hen','turn'),wd('pass'),wd('ring'),wd('teach')],
    check:c=>c.done('words:graduate')&&c.at==='wdSchool'&&c.has('ink')},
  {name:'An independent voice',steps:[start,cast(1,'bell','stove'),cast(2,'bell','snow','trade'),wd('lark'),wd('ring'),'go:ruin',cast(2,'bell','ruin','echo'),'go:pass','rest','go:ruin',wd('workruin')],
    check:c=>!c.f.echo&&c.f.bank.bell[2]===2&&c.f.bank.ruin[2]===1&&c.has('ink',2)}
]
export default {
  id:'words',title:'The School of Cases',
  guide:{at:'ruin',text:'Take the empty stool at the School of Cases to move heat, weight and voice between things.'},
  places:{
    ...pitPlaces,
    wdSchool:{name:'The School of Cases',links:['ruin'],desc:'Under the broken keep wall, a class of two. A boy makes paper wings. A girl with a tuning fork watches the teacher doze. In the schoolyard a patch of snow keeps its shape in all weathers.'},
    wdFlake:{name:'Stint, on the Wrong Side of Winter',links:[],desc:c=>aftermath[c.f.end]||'A plough stands up on its end. Along the share, in the crooked script of a child with a great deal of time, someone has cut the names of all the days of the week.'},
    wdExam:{name:'The Oral Examination',links:[],desc:'A hen, an egg, a fox. Give each 2 heat, 2 weight and 2 voice. The models reset between papers. Leaving forfeits the current paper only.'}
  },
  items:{...tripItems,...pitItems,wdQuill:{name:'Lead-shod quill',slot:'tool',tags:'metal lead ink tool',traits:{focus:1},value:16,desc:'Wear for 1 fire, guard or speech per 3 heat, weight or voice stored. Zero weight gives 1 speed. At Lore 4 or with a survey licence, take a field impression.'}},
  bonuses(c){
    if(!c.f.student||!c.wears('wdQuill'))return
    const [h,w,v]=c.f.bank.quill
    return {fire:Math.floor(h/3),guard:Math.floor(w/3),speech:Math.floor(v/3),speed:Number(!w)}
  },
  init:()=>({student:false,bank:Object.fromEntries(Object.entries(first).map(([id,row])=>[id,[...row]])),used:{},trips:null,pit:null,upper:null,lower:null,desk:'',hosts:[],grade:0,draft:null,echo:null}),
  tests,
  scene(c){
    const f=c.f
    if(!f.student) return
    if(c.at==='wordsUnder'||c.at==='wordsField')return pitScene(c)
    if(tripScene(c))return tripScene(c)
    const d=current(c)
    const details=[]
    if(onPaper(c)){
      const g=grades[f.grade]
      details.push('Paper '+(f.grade+1)+' · '+f.moves+' of '+g.limit+' spells used. '+(balanced(f)?'All three balanced.':g.tip))
    }
    if(school(c)||onPaper(c)||d) details.push(register(c))
    if(school(c)&&c.f.ripens)details.push(forecast(c))
    if(d) details.push((phrase(d.parts)||'Choose a root')+' …')
    if(details.length) return details.join('\n\n')
  },
  actions(c,add){
    const f=c.f
    if(!f.student){ if(c.at==='wdSchool') lessons(c,add); return }
    if(f.echo) add('stop','Silence the echo',{group:'Spelling',hours:0,hint:phrase(f.echo.p)+' · '+f.echo.left+' remaining.'},()=>{
      f.echo=null; c.log('You press your tongue to the nib. Silence.')
    })
    if(c.at==='wordsUnder'||c.at==='wordsField'){pitActions(c,add,inflect(c));return}
    if(!canWrite(c)) return
    if(!current(c)&&tripMenu(c,add,field))return
    write(c,add)
    if(current(c)) return
    pitActions(c,add,delta)
    writing(c,add,phrase,inflect(c))
    quill(c,add)
    if(c.at==='wdSchool') lessons(c,add)
    else if(c.at==='wdFlake') village(c,add)
    else if(onPaper(c)) examination(c,add)
    else if(remote(c))outdoors(c,add)
    if(f.end)settlement(c,add,field,fieldJob)
  },
  after(c,a,prev){
    if(c.f.trips?.mode&&c.at!=='wdSchool')c.f.trips.mode=''
    if(c.f.desk&&c.at!=='wdSchool')c.f.desk=''
    if(c.f.upper||c.f.lower)automate(c,a,prev,(grid,p,v)=>enact(grid,p,v,inflect(c)),phrase)
  },
  tick(c,from,to){
    const f=c.f
    while(f.echo&&f.echo.next<=to){
      // At the same hour a spoken echo just beats the delivery.
      dispatchTick(c,f.echo.next-1,field)
      lift(c,f.echo.next-1)
      const e=f.echo, result=enact(f.bank,e.p,'one')
      c.log('Echo of '+phrase(e.p)+'. '+(result||'The line breaks.'))
      e.next+=2
      if(!result||!--e.left) f.echo=null
    }
    lift(c,to)
    dispatchTick(c,to,field)
  },
  journal(c){
    const f=c.f
    if(!f.student) return
    const notes=[titles[f.end]|| (f.vote?'Stint awaits your vote in the schoolyard snow. Lodgings secured '+f.hosts.length+'/3.':'Give the school snow at least 3 voice and step inside. Try I from bell to snow, Um.')]
    if(f.mole===1) notes.push('Mole needs a weightless kite with at least 2 voice on the High Drovers’ Road.')
    if(f.mole===2&&!f.letter) notes.push('Help Mole deliver his letter at Shingle Bay.')
    if(f.echo) notes.push('Echo · '+phrase(f.echo.p)+' · '+f.echo.left+' left, next in '+(f.echo.next-c.hour)+'h.')
    if(f.ripens)notes.push(forecast(c))
    if(dispatchNote(c))notes.push(dispatchNote(c))
    if(pitNote(c))notes.push(pitNote(c))
    if(f.upper||f.lower)notes.push(note(f,phrase))
    return notes.join(' ')
  }
}
