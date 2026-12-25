import {tale,allied,price,pay,need,stores} from './marrow.mjs'
// History inside a dragon. Every soul here made a different arrangement.
// Their returns and refusals can coexist. Opening one room can help another.
const memories={
  king:{
    title:'Boots against the door',
    room:'A procession of kings going the wrong way along a road. The man at the head of it has his boots slung round his neck to feel the grass with his feet. “No more steps,” he says pleasantly. “No more counting.”',
    reason:'Settle the succession at Dun Spear or hunt the Louse of the Court.',
    can:f=>f.stories[0]||f.war.amber,
    token:[2,0,0],
  },
  calf:{
    title:'The Inland Sea',
    room:'An enormous green room with the ceiling going up and down. Here is the first of all the whales, a little furred thing with four short legs. She has backed right up to the water. She is frightened to go in.',
    reason:'Speak to the whales, ground the Warden or bring the stags’ fire.',
    can:f=>f.whale||f.war.mill||f.flames,token:[0,0,2]
  },
  girl:{
    title:'A woman of the old roads',
    room:'A woman in an oilskin coat keeps a fire going in a little round iron stove. There is snow in the creases of her clothes. She sets a small brass compass on your tongue. The needle goes round and round, always pointing at you.',
    reason:'Have an archive, or a child, or hunt your own shadow.',
    can:f=>f.build.archive||f.cubs.length||f.war.pair,token:[0,2,0]
  }
}
function deliver(c){
  c.f.delivered=true
  c.log('You remember the letter. At the smell of the wax on the seal he breaks into a run. The two of them are already together when you look round, passing the letter back and forth unopened.')
  c.give('wyrmRing')
}
function done(c,id,outcome,title,text){
  const f=c.f
  c.log(text);f.root[id]=outcome;f.chamber=''
  c.xp('lore',2);tale(c,'vault'+id,title)

  if(id==='king'&&f.witness)deliver(c)
}
const full=f=>Object.keys(memories).every(k=>f.root[k])
export function rootScene(f){
  const r=f.root
  if(!r.gate)return 'It is a door because it has hinges. It has hinges because there are bones in it. In the centre three deep slots, the shapes of the different kinds of treasure.'
  if(!r.peace&&!f.war.crown)return 'The Deathkeeper owns what is supposed to leave. A body goes on the heap of bones. The end of a life goes here. The Bench can make a law allowing her to speak with you, or you can challenge her on the hunting ledge.'
  if(f.chamber)return memories[f.chamber].room
  return 'Every vaulted room here opens onto the last moment of somebody’s life. Where the rooms run out there is one long passage full of tracks. Most come in. A few lead out.\n\n'+Object.keys(memories).map(id=>memories[id].title+' · '+(r[id]||'waiting')).join('\n')+'\n\n'+stores(f)
}
export function vault(c,add){
  const f=c.f,r=f.root,id=f.chamber
  if(!r.gate){
    const cost=[2,2,2]
    add('open','Turn the buried key',{group:'Heart of the mountain',hint:'Give '+price(cost)+' or speak for all five houses. A white dragon sleeps here.',disabled:allied(f).length===5?'':need(f,cost)},()=>{
      if(allied(f).length!==5)pay(f,cost)
      r.gate=true
      c.log('The hinges turn in a slow ripple, one vertebra at a time. You have been living in the ribs of a great white dragon. Below you, in her chest, is a light no bigger than a raindrop. You can see all the way through it to the snow on the Pale Reach.')
      tale(c,'gate','Opened the door made of bones')
    })
    return
  }
  if(!r.peace&&!f.war.crown){
    add('peace','Speak for the dead',{group:'The white dragon',disabled:!f.songs.pardon?'Pass the motion for the dead at the Bench.':'',hint:'Reach a settlement. No hunt for the Deathkeeper.'},()=>{
      r.peace=true;c.give('wyrmPin')
      c.mark('parley','Shared the watch of the Deathkeeper')
      c.log('She tells you the name of every life she has caught in her mouth as it fell out of the world. It takes almost the entire length of a night, for many of them have the same name. She says it as many times as there were lives. You take the rest of her watch. Before she sleeps she leaves you a little white tooth. “Go and ask them, then.”')
    })
    if(!r.heard)add('ask','Ask why she took them',{group:'The white dragon'},()=>{
      r.heard=true
      c.log('“The very first one was an accident. Twenty thousand years ago now, I saw a fawn run right through a tree. The tree was still standing. The fawn behind it was dead.” The mountain swallows. “How was I to know that everything alive had its own little ghost? What was I supposed to do? Close my mouth?”')
    })
    return
  }
  if(!id){
    if(r.king&&f.witness&&!f.delivered)add('letter','Carry the letter to the first king',{group:'The lungs of the world',hint:r.king==='speaker'?'Follow the sound of his voice.':'Look for his bare footprints in the garden.'},()=>{
      c.log(r.king==='speaker'?'His seat is empty. From under the bench comes a small impatient cough. He is down on his hands and knees looking for a lost sixpence.':'The boot prints end at the threshold. You go barefoot yourself, the better to feel for the places where the grass is still warm.')
      deliver(c)
    })
    for(const [k,m] of Object.entries(memories))if(!r[k])add('room'+k,m.title,{group:'The lungs of the world',hint:m.reason+' Alternatively leave '+price(m.token)+' at the threshold.',disabled:m.can(f)||r['paid'+k]?'':need(f,m.token)},()=>{
      if(!m.can(f)&&!r['paid'+k]){pay(f,m.token);r['paid'+k]=true}
      f.chamber=k;c.log(m.room)
    })
    if(full(f)&&!r.egg)add('last','Follow the outward tracks',{group:'The lungs of the world'},()=>{
      r.egg=1
      c.log('At the light in the mountain you have to put down your head. You can see quite clearly the back of a human being kneeling in the snow. The cold is beginning to get to them. It has been no time at all.\n\nBehind them, in a long clean line across the mountains, there are footprints exactly the size of yours. The egg on the Pale Reach is beginning to crack.')
    })
    if(r.egg===1){
      add('shell','Watch the hatching from both sides',{group:'Last light'},()=>{
        r.egg=2;c.give('wyrmStar')
        c.mark('both','Watched a dragon hatch with two pairs of eyes')
        c.log('A little black creature a thumb long runs out into the snow. Somewhere above it an enormous face is trying to smile. You do it again, slowly, with the other face, showing the child how to lift the corners. For a while the whole mountain is smiling.\n\nIn your human pocket a tooth shakes loose. It has a hole exactly the size of the little star over your den.')
      })
    }
    if(r.egg===2&&f.age===4&&!f.shrines.return)add('star','Make a path out of the mountain',{group:'Last light',hint:'Open travel between the Pale Reach and Stillwater.'},()=>{
      f.shrines.return=true;c.mark('path','Taught the little ghosts the way to Stillwater')
      c.log('You go before them once, slowly, each claw laid down with such care on the wet stones. The little ghosts follow in a crowd, some impatient, some only half awake. By morning there is a path between the ice and the river. It will be there for your other feet.')
    })
    return
  }
  add('exit','Go back to the lung',{group:'The lungs of the world',hours:0},()=>{
    f.chamber='';c.log('The room exhales you.')
  })
  if(id==='king'){
    add('boots','Let him retire',{group:'The first king',hint:'Keep his boots for the new ruler. Dun Spear gains two houses.'},()=>{
      f.villages[0].size=Math.min(5,f.villages[0].size+2);c.give('wyrmBoot')
      done(c,id,'barefoot','Found a king a garden','The king unbuckles the laces and hands you the boots. He has seen something off the edge of the road. The last you see of him he is crouching over an astonishingly small green shoot with another man who looks very like him.')
    })
    add('call','Invite him to the Bench',{group:'The first king',disabled:f.songs.pardon?'':'Pass the motion for the dead.',hint:'An additional crown every winter.'},()=>{
      done(c,id,'speaker','Gave a dead man a voice','He puts on the boots. They fit him rather better now. All the way back he practises his first question to the living. “How much are you getting these days for a good reliable horse?”')
    })
  }
  if(id==='calf'){
    add('swim','Go in first',{group:'The first whale',hint:'Uncover three lenses in the old sea.'},()=>{
      f.gold[2]+=3
      done(c,id,'sea','Taught the first whale to swim','The white water closes over you. Small teeth catch at your whiskers. You turn your head to see the little thing tuck her legs under and sail away from you into the green distance. A dozen lifetimes of back and fluke come unrolling after her.')
    })
    add('walk','Find her a way round',{group:'The first whale',hint:'Bring the Walking Wood and the Glacier Fleet into one household. Their fear falls each winter.'},()=>{
      done(c,id,'shore','Walked round the sea','It takes a long while. Here and there an empty shoe on a spit of land. The last steps of the way she is walking on the backs of her great-great-grandchildren, leaping up from the sea. The stags come down to meet them.')
    })
  }
  if(id==='girl'){
    if(!r.compass)add('compass','Turn the compass round',{group:'The old roads'},()=>{
      r.compass=true
      c.log('Seven years ago when the old roads rose a woman went round the top of the world on a survey and fell down a crack. “I have spent seven winters down here living one moment, wondering would I ever hit the bottom. Were you the one I could feel breathing?” The needle swings between you. “Why, I thought I was dreaming you.”')
    })
    else{
      add('release','Show the surveyor the way out',{group:'The old roads',hint:'Gain a surveyor’s compass. She will visit the Pale Reach.'},()=>{
        c.give('wyrmNeedle')
        done(c,id,'visitor','Pulled Maud out of a moment','You turn the needle lengthwise and the little steel point pierces the very thin skin of the world. You feel a hard knock against your human elbow and hear a woman say a word nobody has taught to the dragons yet.')
      })
      add('keep','Give her the stove and the key',{group:'The old roads',hint:'Establish a house of rest. Every winter heals your human body.'},()=>{
        done(c,id,'host','Established an inn at the end of the world','Some arrive in fine clothes and some in just their skins. Would they like somewhere to stop a moment before they go on? Maud has been asking every one of them this for quite some time when it occurs to her to ask if you would.')
      })
    }
  }
}
