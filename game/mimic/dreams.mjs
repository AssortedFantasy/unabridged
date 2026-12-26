import {commands,board,advance,tile,compass} from './floor.mjs'
import {positions,lots} from './cargo.mjs'

export const nights=[
  {name:'The wedding night',time:6,walk:[['May',8,'N','W',[5]]],
    story:'In the night the bed goes out to sea and you grow four walls around it. The first thing to come up through the mattress is a wet hand with a wedding ring. Then a woman fighting for breath. May must touch the lamp at 5 and go west to wake.\n\nTry keeping still until she reaches the lamp. The house turns her left at 5. You can put her on the west edge before she steps.',
    end:'She sits up in the early sun, her hair white as flour on the pillow. “In my dream there were seven hundred of us under the sea, all waiting for an empty bed.” She shows you her wedding ring. A groove inside it with space for another, very thin ring. “If you find the town clerk, ask him for my husband.”\n\nMay takes the late watch. One extra knock on every boarding.',
    prize(c){c.f.sleeper=true;c.give('bread',2)}},
  {name:'The married man',time:7,walk:[['Rex',1,'E','S',[6,8]]],
    story:'The clerk is a boy of thirteen in his father’s stiff collar. He has a perfect memory of the day of the sale. Take him past the inkstand at 6 and the blotter at 8, in order, then out south. He has ink on both elbows.',
    end:'“Do you take this town to be your lawful husband? I asked, and she said yes. The price was one brass ring and I gave it to the sea.”\n\nMay crouches beside him. “Why?”\n\n“It said on the ticket, all old iron to be thrown overboard. It hadn’t been a ring before that. They took it off the nose of an ox.”\n\nThe boy knots you a belly net. One more weight unless your gear already adds it.',
    prize(c){c.f.net=true;c.give('rope')}},
  {name:'At the bottom of the well',time:6,walk:[['Fennel',7,'N','W'],['Anise',3,'S','E']],meet:true,
    story:'Two sisters used to take turns at the village well. One up in the air, one down in the cold, passing between in the dark. There is a ring down there somewhere. Have them meet inside the house to pass it over. Fennel wants the western shore. Anise wants the eastern.',
    end:'The sisters fall back into the shapes of wooden buckets. Between them a chain, still wet, through which a ring of brass runs freely. May holds the ring to her ear. She looks at you. “He says it hurts when they hammer in the signposts.”',
    prize(c){c.give('mimicChain')}},
  {name:'Release the hound',time:7,walk:[['Writ',6,'S','N',[1]],['Dog',4,'W','S']],avoid:true,
    story:'A scrap of paper is chasing a little white dog round and round in your belly. A writ of possession. The dog is carrying the smell of Pomfret in its mouth. Let the writ take the dead seal from 1 to the north. Send the dog south. Keep them apart.',
    end:'The writ comes out cold and very still. The dog drops the smell. Hot tar, red cabbage, wet brick. And under all three the sudden, horrible, familiar salt of your own mouth.\n\nThe town is a mimic. Someone tied it down by the nose and sold the houses off its back.',
    prize(c){c.give('mimicWrit')}},
  {name:'The edge of the world',time:8,walk:[['Hill',2,'S','E',[7]],['Road',9,'N','N',[3]]],water:[5],
    story:'A green slope and a chalk road rise up the stairs. They leave their boots in a neat row outside the nursery. The hill must pick up its tree at 7, the road its milestone at 3. The lamp at 5 is out and the floor underneath it has gone to sea. Neither should end a step there.',
    end:'For a little while you have a long road with an ash tree at the top, inside you. The feeling is magnificent. The hill and road argue as they go about which of them should carry the snow.\n\nA letter arrives that afternoon addressed to the Largest Living Thing in Rimhaven. The postman has tried two whales already. “I am coming in the night,” it says. “Don’t be frightened.”',
    prize(c){c.give('wood',3);c.give('herb',3)}},
  {name:'Consummation',time:8,walk:[['Town',5,'W','WE',[3]],['May',8,'N','S']],meet:true,
    story:'A man made of ploughed earth is standing in the middle of the house. Seven hundred people on his shoulders, fast asleep. “I’m told I have a wife.”\n\nHave the two meet. Town needs the ring at 3. Where you let him out decides where they settle for good. West, the wedding bed goes inland and he becomes a village again (a kitchen and an orchard). East, the couple put to sea and take work as a ferry (a passage to distant coasts).',
    end:'May undoes the buckle of his collar. It takes her both hands. “I can take it from here,” she says. The seven hundred begin to wake. You recognise every one of them. You have had their butter dishes and dolls and gateposts in your mouth.',
    prize(c,b){
      const land=b.people[0].d===3
      c.f.home=land?'land':'sea'
      c.mark(c.f.home,land?'Put Pomfret back on the map':'Married a moving country to the sea')
      c.log(land?'They go ashore in their nightclothes carrying the orchard tree by tree. The door of their kitchen will be open to you on Furniture Beach.':'Pomfret turns into a raft of houses, each with a little garden and a locked front door. The ferry will take you from Furniture Beach.')
    }}
]
const tricks={
  1:['horse','Turn the first walker about','Reverse the first walker’s next step after turning.'],
  2:['veil','Draw curtains over the signs','Everyone goes straight for this step.'],
  5:['bell','Call the second walker to supper','The second rides but skips the step.'],
  6:['cart','Roll on castors','Slide once without a step or a tick. No stops collected.']
}
const symbols=x=>x.p?x.p+compass[x.d]:'out '+compass[x.d]
const task=x=>x.name+' '+symbols(x)+(x.p?' → '+[...x.marks,x.goal.split('').join(' or ')].join(' → '):'')
const preview=(b,n)=>n.people.map((x,i)=>x.name+' '+symbols(x)+(x.marks.length<b.people[i].marks.length?' ✓':'')).join(' · ')+(n.together&&!b.together?' · met':'')+(n.loss?' · '+n.loss:n.won?' · awake':'')
const scenario=f=>f.night.extra||nights[f.day]
export function sleep(c,extra=null){
  const s=extra||nights[c.f.day]
  c.f.night={extra,history:[board(s,c.f.saved[4])]}
  c.move('mimicHouse')
  c.log(s.story)
}
export function bedroom(c){
  const f=c.f,s=scenario(f),b=f.night.history.at(-1)
  return s.name+' · '+b.ticks+' steps till dawn'+(b.power?' · '+b.power+' ready':'')+'\n'+b.people.map(task).join('\n')+
    (s.meet?(b.together?'\nMet.':'\nMeet on one square before either leaves.'):s.avoid?'\nNever end a step together.':'')+
    (s.water?'\nHoles at '+s.water.join(', ')+'.':'')+
    '\n\n'+positions.map(i=>i+' '+tile(b.grid[i])+(i%3?'   /   ':'\n')).join('')+
    'Roll a line around the house. Sleepers ride with it, turn, then step one square. F forward · L left · R right · U about. Land on numbered stops in order. Step out through any door on the named side.'
}
function awaken(c,b,s){
  const f=c.f
  c.log(s.end)
  if(f.night.extra){
    f.crossings++;c.give('coin',6+b.ticks)
    if(f.crossings===1)c.mark('pilot','Carried a stranger home in a dream')
    f.charter=null
  }else{
    c.mark('dream'+f.day,s.name)
    f.day++
    s.prize(c,b)
  }
  c.xp('lore',2);f.night=null;c.move('mimicBeach')
}
export function house(c,add){
  const f=c.f,s=scenario(f),h=f.night.history,b=h.at(-1)
  for(const a of commands){
    if(!a.dir&&(b.power==='cart'||b.power==='feet'))continue
    const n=advance(s,b,a)
    const ending=n.won&&s===nights[5]?(n.people[0].d===3?' · Settle inland permanently':' · Take to sea permanently'):''
    add(a.id,a.name,{group:a.group,hours:n.won?1:0,hint:preview(b,n)+ending,disabled:n.loss||''},()=>{
      c.log(a.name+'. '+preview(b,n))
      if(n.won)awaken(c,n,s)
      else h.push(n)
    })
  }
  if(!b.spent){
    for(const [i,[id,name,hint]] of Object.entries(tricks)){
      if(!f.saved[i]||i==='5'&&!b.people[1]?.p||i==='1'&&!b.people[0].p)continue
      add('trick'+i,b.power===id?'Set the '+id+' aside':name,{hours:0,hint:hint+' One trick per dream. Tap again to cancel.',group:'Living furniture'},()=>{
        b.power=b.power===id?'':id;c.log(b.power?hint:'Back to the usual rules.')
      })
    }
  }
  const edit=(id,name,call,hint='')=>add(id,name,{hours:0,hint,group:'Dream'},call)
  if(!b.feet&&c.done('treasure:voyage1'))edit('brass',b.power==='feet'?'Tuck away the brass feet':'Walk on brass feet',()=>{
    b.power=b.power==='feet'?'':'feet';c.log(b.power?'The whole house gets up on tiptoe.':'The boards settle.')
  },'One free roll from the museum. Keep your furniture trick. No step or stop.')
  if(h.length>1){
    edit('undo','Undo last roll',()=>{h.pop();c.log('You pull yesterday’s floor out from under today’s.')})
    edit('again','Start the night over',()=>{f.night.history=[board(s,f.saved[4])];c.log('The same splash on the same stair.')})
  }
  edit('remind','Recall the sleepers',()=>c.log(s.story))
  edit('floor','Inspect the floorboards',()=>c.log('Each board carries a piece of furniture or a chalk outline where it belongs. The sign stays with the board as it moves. The room number stays put.\n'+positions.map(i=>{
    const n=b.grid[i]
    return i+' · '+tile(n)+' '+(lots[n]?lots[n].name+(f.saved[n]?'':' (outline)'):'Gangway')
  }).join('\n')))
  edit('wake','Go ashore for now',()=>{c.move('mimicBeach');c.log('You fold the sleepers away between the pages of a book.')},'Resume from this step. You can still board the Bank.')
}
