import {inventory,miracleActions} from './signs.mjs'

export const shore={
  gospelHouse:{name:'Chapel of Small Portions',links:['rim'],desc:'Through a hole in the whitewash you can see the pale flank of a fish extending for a mile along the beach. Men with long knives walk up and down it, cutting squares.\n\nOver the door, in a child’s hand, THE GOSPEL ACCORDING TO THE HUNGRY.'},
  gospelSteps:{name:'Kitchen Steps',links:['gospelHouse'],desc:'Tables all the way down. At the top step they are taking the central vein out of a single slice of fish. At the foot a woman with a long arm is putting it through a mangle. It comes out of the rollers as a lovely plaited loaf.'},
  gospelLip:{name:'The Broad Lip',links:['gospelHouse','gospelSteps'],desc:'At this end of the beach the scales are soft and rosy. A little stream runs from the corner of a mouth big enough to admit a wedding party. Two women sit by the water hemming a piece of sailcloth for the altar.'}
}
export const vessels={
  bowl:{name:'butter boat',beats:15,seats:1,hint:'One place, 15 strokes. Can scull two lengths outward on a slack tide.'},
  skin:{name:'black pudding',beats:12,seats:2,hint:'Two places, 12 strokes. Can jump a whole swallow once.'},
  book:{name:'folding coracle',beats:15,seats:2,hint:'Two places, 15 strokes. Fold back to the last landing once.'}
}
export const openings={
  wound:{name:'cut',sequence:[2,1,-1,0,-2,1]},
  kiss:{name:'kiss',sequence:[1,1,0,-1,-1,0]},
  song:{name:'hymn',sequence:[2,-1,2,-2,0,-1]}
}
export const current=n=>n===0?'still':(n<0?'out ':'in ')+Math.abs(n)
export const flow=gate=>openings[gate].sequence.map(current).join(' / ')
export function onShore(c){
  const f=c.f
  if(!f.start)return c.at==='gospelHouse'?'A barefoot woman is trying to fit the handle of a spoon into the mouth of the bell. “Here. You do it. My lad’s in there.” She points out to sea.':'A woman in the chapel is calling for someone with a clean tongue.'
  const goal=c.at==='gospelHouse'?
    !f.prayer?'In the altar ice lies the first loaf cut from the fish. Something’s caught inside it.':
    f.prayer==='whole'?'Every word of Hare’s prayer is safe inside the bell.':'Two halves of a prayer lie side by side on the altar.':
    c.at==='gospelSteps'?(f.boat?'Ready on the beach — '+vessels[f.boat].name+'.':'You’ll need a boat. Bet has a hollowing knife and a good length of gut.') :
    f.gate?'Passage by the '+openings[f.gate].name+'. '+(f.boat?'The '+vessels[f.boat].name+' rides at anchor.':'Build a boat on the Kitchen Steps.'):
    'Sweeting has its mouth shut tight. A net hangs in front of it, held up by the altar cloth.'
  return goal+'\n\nOn your tongue — '+(f.hand||'nothing')+'. '+inventory(f)+(c.at==='gospelLip'&&f.boat&&f.gate?'\n\n'+vessels[f.boat].hint+' Current repeats — '+flow(f.gate)+'.':'')
}
function intro(c,add){
  if(c.at!=='gospelHouse')return
  add('start','Put out your tongue',{hours:0,hint:'Help Bet find her son.'},()=>{
    c.f.start=true
    c.log('I. In the first year of our salvation we ate the fins of God.\n\nII. In the second year we ate the tail, which was better.\n\nIII. In the seventh year my son walked down to the beach in his good clothes and asked God what it wanted to eat.\n\nBet shuts the book. “He took a boat in there three days ago. He’s called Hare. Seventeen, spots, very tall. You’ll know him by the coat.”')
    c.log('“The fish came the winter the roads came back. We call it Sweeting. It lets us move pieces of its power about with a kiss.” She scrapes your tongue clean with the spoon. “Try it. Take the Breath off the cock and give it to the loaf. Or carry it down to the Kitchen Steps. We’ve got to build you a boat, then open the mouth on the beach.”')
  })
}
function chapel(c,add){
  const f=c.f,s=f.sign
  if(!f.origin)add('origin','Who wrote the Gospel?',{hours:0},()=>{
    f.origin=true
    c.log('“Hare, mostly. We have him a little desk for it at the back of the oven.”\n\nOn the flyleaf, under a handsome drawing of a spade, a series of questions.\n\nDid we love him before?\nWill we love him after?\nWhich fork for the brain?')
  })
  if(!f.famine)add('famine','Ask Bet about that winter',{hours:0},()=>{
    f.famine=true
    c.log('“Every morning the sea came in so thick with ice the waves had their frocks on. We’d go up the sand for something to burn and come back with a boot. Next morning somebody would find the other boot.\n\n“I’d lie with my boy on one arm listening to his little belly. Well, when it came down to it, I was quite prepared to eat God.”')
  })
  if(!f.prayer)for(const whole of [true,false]){
    const possible=whole?s.bread==='Heat'&&s.cock==='Breath':s.bread==='Teeth'&&(s.bell==='Speech'||c.state.bag.shConch)
    add(whole?'melt':'bite',whole?'Thaw the first loaf':'Break the first loaf',{group:'A prayer caught in the ice',
      disabled:possible?'':whole?'Heat in the loaf, Breath in the weathercock.':'Teeth in the loaf and Speech in the bell, or Teeth and the captain’s conch.',
      hint:whole?'Learn where to find Hare. Two extra strokes each voyage.':'Learn what to call him. Reach him from one length away.'},()=>{
      f.prayer=whole?'whole':'broken';c.xp('lore',2)
      c.log(whole?
        'The little gust gets under the words as they come clear and lifts them into the bell. A familiar voice at the wrong age.\n\n“Please will you put it all back again when we’re done.”\n\nBet sits down on a sack of lime. “I’d forgotten he had such a little lisp.” Up in the tower the bell counts to six twice, slowly, to make sure you’ve got it.':
        'The loaf bites its prayer in two. One half, graven through with all the little bones of a herring, reads PLEASE WILL YOU PUT IT. The other reads WHEN WE’RE DONE.\n\nIn the gap you hear a woman say “I love you, little shit.” Bet leans forward. “Ah, I’d forgotten we called him that. Try it when you get close.”')
    })
  }
}
function kitchen(c,add){
  const f=c.f,s=f.sign
  for(const [id,condition,reason,label,verse] of [
    ['bowl',s.board==='Teeth'&&(s.oven==='Heat'||c.rank('craft')>=4||c.state.bag.fenWax||c.state.bag.shTile),'Teeth in the block. Seal it with Heat in the oven, Craft 4, the hot brick or candle rush wax (kept).','Hollow the block',
      'The bowls grow larger. At last one comes out you can sit in with your knees up to your ears. Bet smears the seams with a thumbful of fat. The youngest boy takes a knife and writes BUTTER on the side.'],
    ['skin',s.string==='Breath'&&(s.board==='Heat'||c.trait('focus')>=2||c.has('rope')),'Breath in the skin. Cinch it with Heat in the block, Focus 2 or a coil of rope (kept).','Tie off the pudding',
      'The great pudding bucks and contracts. Bet ties it off in two places. There you are astride the middle, holding fast to a knot, a bladder the size of a bed at either end of you. “All the church will be wanting one.”'],
    ['book',c.state.bag.fenBoat,'','Rig your folding coracle',
      'You slide a finger between the leaves of Elsewhere and show them a picture of the sea. Here in this new edition are tiny white boats going in through the margins.']
  ]){
    if(id==='book'&&!condition||f.boat===id)continue
    const built=f.made.includes(id)
    add('build'+id,built?'Launch the '+vessels[id].name:label,{hours:built?0:1,group:'Boatbuilding',disabled:built||condition?'':reason,hint:vessels[id].hint},()=>{
      if(!built){f.made.push(id);c.xp('craft',2)}
      f.boat=id;c.log(built?'The boys go running with the '+vessels[id].name+' down the beach.':verse)
    })
  }
  if(!f.packed&&s.oven==='Heat')add('pack','Bake a private sacrament',{cost:{bread:1},hint:'Eat it once afloat to recover four strokes. Keeps until eaten.'},()=>{
    f.packed=true;c.log('You stamp the bread with the edge of a coin. On this side a face. On that side the life you mean to buy back with it.')
  })
}
function beach(c,add){
  const f=c.f,s=f.sign
  for(const [id,condition,reason,label,verse] of [
    ['wound',s.net==='Teeth'&&(s.sail==='Breath'||c.trait('sail')>=2),'Teeth in the seine. Breath in the cloth or Sail 2.','Open a cut with the net',
      'A hundred knots take hold. The lip parts in a dozen places and a fierce current sets in through the breach. The blood of God is a thin white milk. It stains the boats pulled up at Rimhaven for a mile both ways.'],
    ['kiss',s.surf==='Heat'&&(s.sail==='Speech'||c.rank('heart')>=4),'Heat in the surf. Speech in the cloth or Heart 4.','Ask for a kiss',
      '“Would you mind,” you begin, and it takes you up very neatly between its lips and sets you down again beside your boots. For a long time after, the tide moves in and out through the little O.'],
    ['song',s.surf==='Speech'&&Object.keys(f.words).length>=4,'Speech in the surf. Hear four different objects speak ('+Object.keys(f.words).length+'/4).','Teach the sea a hymn',
      'At first it goes so badly you think you might have to stop. Then from somewhere under the tongue of Sweeting comes a deep and wobbly second part. The women sing without looking up from the hem.']
  ]){
    if(f.gate===id)continue
    const open=f.opened.includes(id)
    add('open'+id,open?'Use the '+openings[id].name:label,{group:'The mouth',hours:open?0:1,disabled:open||condition?'':reason,hint:'Current repeats — '+flow(id)+'.'},()=>{
      if(!open){f.opened.push(id);c.xp('heart',2)}
      f.gate=id;c.log(open?'Bet takes the line round to the '+openings[id].name+'.':verse)
    })
  }
}
export function shoreActions(c,add){
  if(!c.f.start)return intro(c,add)
  miracleActions(c,add)
  if(c.at==='gospelLip')add('pilot','Ask Bet about the current',{hours:0,group:'The mouth'},()=>{
    c.log('“Bring the boy out. Bring anyone out. More than one trip if need be. They tell me you can get a drink at the press, number four.”\n\nShe counts off your choices on the fingers of one hand. “Teeth will keep you clear of his, let you bite your way home. Speech, you can call to the next landing. Heat’ll shoot you forward two and Breath will blow you back two. Those two you’ve got to rest between times.”')
  })
  if(c.at==='gospelHouse')chapel(c,add)
  if(c.at==='gospelSteps')kitchen(c,add)
  if(c.at==='gospelLip')beach(c,add)
}
