import {law,weave} from './words.mjs'
export const wishes={djinnSluice:'net',djinnGate:'tower',djinnLoom:'tomb'}
export function score(f){return Object.keys(f.wishes).length}
function grant(c,k,ending,title,story){
  const f=c.f
  f.wishes[k]=ending;delete f.seats[k];f.menu=''
  c.log(story);c.xp('heart',3);c.mark(ending,title)
  if(score(f)===2)c.log('Through the broken floor of the square you can see a great pupil contracting against the light. The city is waking. Go down to its eye.')
  if(score(f)===3){
    c.mark('three','Granted three wishes in a single lamp')
    c.log('Somebody among the roof gardens throws you a little silver hook. “For the passenger we’ve been waiting on.” The tower, the lake and the loom are all aboard.')
    c.give('djinnHook')
  }
}
// The rain cistern is a stack of rooms. The dive is paused between strokes, even on leaving.
// An unguarded ascent always succeeds. If stranded, the diving stone brings the player home.
const rooms=[
  ['The horse steps','The cistern has swallowed the old city. You can still make out the towpath on the bottom of the lake. A boy named Mas ducks under a rope, eyes shut tight. His sister Nard reels him back by the shirt.'],
  ['Fish street','Pale carp browse through the fruit sellers’ awnings. There is a white cloth tied around the arm of a drowned statue.'],
  ['The blue forge','A fire that has forgotten it lives underwater. Behind the bars someone has wedged a round blue stone.'],
  ['The lock','The current goes through a hole in a wall of old rope. Every so often it wheels round and comes back at you.'],
  ['The orchard','The lake is clear as glass down here. Birds sleep on the apricots in hard little shells of air.'],
  ['The house on the bottom','There is a crack in the floor of the world. A half-grown mountain, with a tassel of trees on its summit, is trying to squeeze through. It squeaks like a door.']
]
const netHints={
  light:'The mountain weighs nothing on the ascent. Travel up two rooms at a stroke.',
  deep:'Breathe in the net. Each stroke costs just one air, even with the mountain.',
  swift:'Pass two rooms downward. Pass the lock unopposed.',
  many:'Cast a spare net at the surface. Start with four extra air.',
  true:'See straight through the floor in the orchard. Find a way home for the mountain.',
  hush:'Slip through the lock. Birds in the orchard will breathe with you.'
}
const airMax=c=>8+(c.f.seats.net==='many'?4:0)+(c.trait('sail')>0?2:0)+(c.f.wishes.tower==='parley'?2:0)
function diveScene(c){
  const f=c.f,{depth:d,air,carrying}=f,[room,desc]=rooms[d]
  if(f.wishes.net)return f.wishes.net==='island'?'The mountain has settled into the lake. Children are building a low wall of stones around it to keep the tide out.':'Every so often an apricot taps the underside of the pier. Where the mountain used to be, a small light shines through the bed of the lake.'
  return room+' · '+d+'/5 down · '+(d?air+' air':airMax(c)+' air for the next dive')+' · '+law(f.seats.net)+' net'+(carrying?' · towing the mountain':'')+'. '+desc+'\n\n'+
    (d?'The diving stone can bring you straight home, empty-handed.':f.knot?'The line is fast through the lock. Mas counts the turns of the wheel under his breath.':'“I wish the squeaking would stop,” says Mas. “I shall go mad.” Nard points down. “Something’s pinched. You can get through the lock if somebody holds the wheel, or you tie it off from below.”')
}
function dive(c,add){
  const f=c.f,k=f.seats.net,d=f.depth
  if(f.wishes.net){
    if(f.wishes.net==='island')add('pick','Gather a crop of flying apricots',{hours:2,hint:'A fruit basket for the road. Refill the city’s water.'},()=>{
      c.give('djinnApricot',2);f.water=12;c.log('The stones put out wings. Six children run alongside you trying to catch them before they reach the tower.')
    })
    else add('spring','Follow the crack to sweet water',{hint:'Refill water and breaths. Take a pinch of salt.'},()=>{
      f.water=12;f.breath=6;c.give('salt');c.log('A noise like a kiss as you uncork the spring. From below comes a rush of icy air.')
    })
    return
  }
  if(f.menu==='net'){weave(c,add,'net',netHints);return}
  function stroke(key,label,cost,go,story,hint=''){
    if(!d&&key==='down')cost=1
    const pool=d?f.air:airMax(c)
    add(key,label,{hours:1,group:'Diving stone',hint:cost+' air. '+hint,disabled:pool<cost?'Too little air. Take the stone up.':''},()=>{
      f.air=pool-cost
      c.log(story);go()
    })
  }
  if(d)add('rise','Drop everything and ride the stone up',{hint:'End this dive. Keep the cloth, stone, line and anything learned.'},()=>{
    f.depth=0;f.carrying=false;c.log('The lake lets go as abruptly as a torn seam. Nard gets a foot against your ribs and pulls you over the edge.')
  })
  const open=f.knot||f.wishes.tower||['swift','hush'].includes(k)
  if(d<5&&!f.carrying){
    const to=Math.min(d+(k==='swift'?2:1),open?5:3)
    if(d!==to)stroke('down','Dive to '+rooms[to][0].toLowerCase(),1,()=>{f.depth=to},to===3?'The wheel turns under your hand. A great deal of water wants to go that way.':'The net fills with the little silver streaks of your breath.')
  }
  if(d===1&&!f.ribbon)stroke('ribbon','Unwind the white cloth',1,()=>{f.ribbon=true;c.give('cloth')},'The statue wears the same wedding band as the woman at the loom. A long piece of linen comes free.')
  if(d===2&&!f.blue)stroke('blue','Take the blue stone',1,()=>{f.blue=true;c.give('gem')},'Suspended in the stone, as distinct as an egg yolk, is the house on the lake bed.')
  if(d===3&&!open){
    add('knot','Tie off the lock wheel',{cost:c.has('rope')?{rope:1}:{},hours:c.has('rope')?0:1,hint:c.has('rope')?'Leave a rope. Keep your air.':'Splice the old rope. Takes 2 air. Guards from the tower would hold the wheel for free.',disabled:!c.has('rope')&&f.air<2?'Too little air.':''},()=>{
      if(!c.has('rope')&&!hasRope)f.air-=2
      f.knot=true;c.log('The wheel bucks once and the rope sings. The last of the current sweeps the street clean.')
    })
    const hasRope=c.has('rope')
  }
  if(d===4){
    if(f.air<9)stroke('bird','Share a bubble with a sleeping bird',0,()=>{f.air=k==='hush'?13:9},'For a moment you share a dream of ants on a tree trunk. The bird opens one eye. You had better be quick.',k==='hush'?'Set air to 13.':'Set air to 9.')
    if(!f.crack&&(k==='true'||f.blue||c.rank('lore')>=4))stroke('crack','Look through the lake bed',1,()=>{f.crack=true},'More mountains, far underneath. One has lowered its great white head to the floor and is calling to the little one.','Find another home for the mountain.')
    else if(!f.crack)add('how','See what’s under the lake',{disabled:'Need a True net, the blue stone from the forge or Lore 4.'},()=>{})
  }
  if(d===5&&!f.carrying){
    stroke('haul','Slip the net under the mountain',1,()=>{f.carrying=true},'It comes away with a dreadful jerk. The squeaking stops. A little rain falls inside the net.','Tow it up. Ordinary ascent costs 2 per room with it.')
    if(f.crack)stroke('through','Ease the mountain through to its mother',1,()=>{
      f.depth=0;grant(c,'net','spring','Reunited two mountains','The two peaks touch and a spring breaks through. You surface in a burst of sweet water. No one in Qes will have to buy air or water from a cart again. Mas falls asleep in the middle of a sentence.')
    },'A forest of little arms comes up through the floor.','Permanent. A spring in Qes replenishes water and breath. Easier desert crossings.')
  }
  if(d){
    const to=Math.max(0,d-(k==='light'?2:1))
    stroke('up','Swim up to '+rooms[to][0].toLowerCase(),f.carrying&&!['deep','light'].includes(k)?2:1,()=>{
      f.depth=to
      if(!to&&f.carrying){
        f.carrying=false;grant(c,'net','island','Brought up an island in the dark','The mountain turns once on its axis, chooses a spot and drops anchor. The first thing it does is flower. Mas is already swimming out to tie up a boat.')
      }
    },'Roof tiles slip by.',!to&&f.carrying?'Permanent. Grow apricots, refill water and graze on the march.':'')
  }
}
// Three fronts. The next gust reaches its lane before the advance of every sword.
const lanes=['Copper','Bone','Glass'],gusts=[0,2,1,0,1,2]
const formation=()=>[[3,6],[2,4,6],[4,5]]
const towerHints={
  light:'Catch a sword first. The bell drives the others back one step before they advance.',
  deep:'The tower pits hold the first two swords to reach the wall on each beat.',
  many:'Catch every sword within reach in one street.',
  true:'Catch at distance four instead of two.',
  swift:'Move a street of swords backwards by four without advancing the clock of battle.',
  hush:'Stop the gust. All swords advance only one.'
}
function board(c){
  const {rows,seats,pulse,wishes}=c.f
  if(wishes.tower)return wishes.tower==='parley'?'You find a sword playing a game of draughts with a little girl. She insists on moving for both of them.':'The seven long blades hang point down in a rack over the steps. The youngest watchman can get them all moving with one finger.'
  if(!rows)return 'Seven swords took the city last spring. Their owners drowned on the horse steps before they could call them back. “I wish I could go out in my own street,” says a watchman. He lifts a shutter an inch. There is a soft noise like someone filing a nail.'
  if(!rows.flat().length)return 'Seven blades tremble between the bars of the portcullis. In each brass guard, a tiny face turns up to you.'
  return law(seats.tower)+' tower · beat '+(pulse+1)+' · '+(seats.tower==='hush'?'no gust':'gust down '+lanes[gusts[pulse%6]]+', then '+lanes[gusts[(pulse+1)%6]])+'. '+rows.map((r,i)=>lanes[i]+' at '+(r.join(', ')||'clear')).join(' · ')+'.\n\nCatch before they advance. Each blade moves one towards zero, two in the gust. A breach resets the field. '+(seats.tower==='deep'?'The pits will swallow two breaches per beat.':'')
}
function siege(c,add){
  const f=c.f,k=f.seats.tower,rows=f.rows
  if(f.wishes.tower){
    if(f.wishes.tower==='parley')add('fence','Fence against a blade that likes you',{hours:2,hint:'Train Blade. Gain two city guard, to a maximum of six.'},()=>{
      f.guard=Math.min(6,f.guard+2);c.xp('blade',2);c.log('It circles you like a moth, sometimes coming close enough to pick a thread from your coat.')
    })
    else add('hone','Sharpen the gate',{hours:2,hint:'Fill the city guard. Take a spare knife.'},()=>{
      f.guard=6;c.give('knife');c.log('They rain a shower of iron filings down the stair. A boy waits with a pot of glue to make iron mice.')
    })
    return
  }
  if(f.menu==='tower'){weave(c,add,'tower',towerHints);return}
  if(!rows){
    add('shutter','Throw open the shutters',{hint:'Start the defence. Check your reach on each snare. A breach costs only time.'},()=>{
      f.rows=formation();f.pulse=0;c.log('The seven swords hear your thumb slip against the latch. They all begin to run.')
    })
    return
  }
  if(!rows.flat().length){
    add('treat','Ask what the swords want',{hint:'Permanent. Train with the swords, gain 2 air per dive and recover 1 guard after each march. They hold the lock.'},()=>{
      grant(c,'tower','parley','Won seven swords over','“To be held.” There is no shortage of volunteers. An old man with the shakes breaks down when he finds out how steady his hand is now. Two of the swords offer to work the lock.')
      f.guard=4
    })
    add('rack','Forge the seven into a living gate',{hint:'Permanent. Marches cost 1 less guard. The watch holds the lock. Sharpen the gate for a knife and full guard.'},()=>{
      grant(c,'tower','rack','Barred the gate with a dead army','You work the seven at red heat. Their old voices blend into one long note. On the other side of the gate a child turns the lock wheel, singing the same note.')
      f.guard=6
    })
    return
  }

  function beat(text){
    let lost=0,saved=0
    f.rows=rows.map((r,i)=>r.map(n=>n-(k!=='hush'&&gusts[f.pulse%6]===i?2:1)).filter(n=>{
      if(n>0)return true
      if(k==='deep'&&saved<2)saved++;else lost++
      return false
    }))
    f.pulse++
    c.log(text+(saved?' The pits swallow '+saved+'.':''))
    if(lost){f.rows=formation();f.pulse=0;c.log('Steel under the shutter. Everyone slips out by the back. When you return the seven are at their old posts. Try a Deep tower.')}
    else if(!f.rows.flat().length){c.log('Silence. A watchman walks down the centre of Bone Street carrying a basket of pears.');c.xp('blade',3)}
  }
  const reach=k==='true'?4:c.rank('blade')>=3||f.wishes.tomb==='coat'?3:2
  rows.forEach((r,i)=>{
    if(!r.length)return
    const n=k==='many'?r.filter(x=>x<=reach).length:1
    add('catch'+i,'Snare '+(n||1)+' on '+lanes[i],{group:'Portcullis',hint:'Reach '+reach+'. Then all advance.',disabled:r[0]>reach?'Too far away.':''},()=>{
      r.splice(0,n)
      if(k==='light')rows.forEach(t=>t.forEach((x,j)=>t[j]=Math.min(7,x+1)))
      beat('The portcullis slams down. The watchman stands on it with both feet.')
    })
    add('push'+i,'Blow back '+lanes[i],{group:'West bell',hint:k==='swift'?'Push back four, to a maximum of seven. No advance.':'Push this street back three, maximum seven. Then all advance.',disabled:k==='swift'&&r[0]===7?'Already at the end.':''},()=>{
      r.forEach((x,j)=>r[j]=Math.min(7,x+(k==='swift'?4:3)))
      if(k==='swift')c.log('The swords reel back. The clapper has yet to reach the bell.')
      else beat('They skid like skates over the cobbles.')
    })
  })
  add('stoop','Duck under the sill',{hint:'Let the blades advance.'},()=>beat('One after another the shutters jump in their frames.'))
}
// A shroud is a chain with distinct threads. Join matching colours, or use the
// appropriate word to change the grammar. Undo preserves all discoveries.
const threads={
  fig:['red','gold','Figs','A market boy steals three figs and takes them back the next day dried, as proof that he means to be a trader.'],
  comb:['gold','blue','Comb','“Your hair was longer than mine,” says Pera. “I kept finding these bloody little teeth all over the bed.”'],
  seal:['blue','black','Tax seal','Seven swords on a seal. The quartermaster in the tall hat certifies the sluice safe to open.'],
  ring:['black','red','Ring','He marries in black because his first wife is still alive. “We both liked the joke,” says Pera. “Me less, later.”'],
  cherry:['red','blue','Red mouth','He learns to spit cherry stones through a keyhole. There are always boys at the door, waiting their turn.'],
  latch:['blue','red','Brass latch','Pera finds their bed on the roof. All the doors downstairs are nailed shut against the rain.'],
  oath:['red','black','The oath','His thumb bleeds on a ledger. We will hold the lake at the horse steps, he writes. Let the rest be lost.'],
  milk:['black','gold','Ewe’s milk','He buys milk every morning for the widow who lives above his shop. Pera knows her by the sound of her kettle.'],
  witness:['gold','red','The watch','The youngest blade remembers his hands. How he flung the reins aside to pull a watchman from the torrent.'],
  ribbon:['blue','gold','Funeral linen','The bride who bound up the statue’s eyes came down the steps alone. She left the band upon her finger.'],
  name:['gold','black','Name of a country','The map shows them what they live on. The quartermaster smiles a little. “I had been wondering what those two long white roads were for.”']
}
const tombHints={
  light:'Finish with three threads instead of four.',
  deep:'Use even the three hidden threads.',
  many:'You may use each thread twice.',
  swift:'Change colour for free between threads. You still need four.',
  true:'Read the finished life in both directions. Any ending opens.',
  hush:'Pull an early thread out without unpicking the rest.'
}
const ends={blue:'face',black:'account',red:'coat',gold:'child'}
const resolutions={
  face:['Give Pera his face','She holds the cloth up to the window. The man at the table looks round and says he would like an onion with his bread. She goes out to buy him one.','Wove a face at the window','A guide who can see through stone. Trade for ink.'],
  account:['Print his orders on the shroud','By morning the whole city has read who ordered the lower streets drowned. They bring Pera the keys of the granary. She takes them and sends for the first wife.','Put a dead quartermaster on trial','Public granaries supply iron and provisions.'],
  coat:['Cut him into a coat for the watch','The young watchman slips his hands into the sleeves. They find the latch on the sluice gate first try. When he laughs the two women recognise the sound and laugh too.','Gave a dead man’s hands new work','Extend the reach of the watch. Gain a coat and a smith.'],
  child:['Bring him back before he belonged to anyone','The toddler takes an unsteady step down the loom. Pera wipes the drool from his chin and hands him over to his mother, who has been dead these fourteen years and has had all the rest she wants.','Gave a boy back his first morning','A boy who can ask twice for the same gift. Find cloth.']
}
function shroud(c){
  const f=c.f,p=f.pattern,k=f.seats.tomb,last=p.at(-1)
  if(f.wishes.tomb)return {face:'At the window a broad man in a tall hat mimes the correct way to peel a little onion.',account:'Two women sit at the same table. All the money in the city must pass under their eyes.',coat:'A pile of new boots stands guard at the door.',child:'There are sticky prints everywhere, even on the underside of the table.'}[f.wishes.tomb]
  return '“I wish I could remember my husband,” says Pera. “In one piece, I mean.” She lays out the threads of his days. “I know what he did.”\n\n'+
    law(k)+' shroud · '+p.length+'/'+(k==='light'?3:4)+' threads · '+(last?p.map(t=>threads[t][2]).join(' → ')+' · ends in '+threads[last][1]:'start in red')+'. Match ends. Finish blue for his face, black for his crimes, red for his hands or gold for his childhood. The lock, tower and King’s Survey hold more threads.'
}
function loom(c,add){
  const f=c.f,k=f.seats.tomb,p=f.pattern,ending=f.wishes.tomb
  if(ending){
    const [label,good,n,story]={
      face:['Have him point out the old ink shop','ink',1,'The little shop has always been in the very next alley. Until now the door has been flat paint.'],
      account:['Draw a share of the city stock','iron',1,'Pera takes your thumbprint and gives you a receipt. She is fond of this part.'],
      coat:['Set the watch to mending armour','ore',3,'Your share of the sweepings weighs as much as a small pig.'],
      child:['Play under the cutting table','cloth',2,'You come out of the tent in a pair of magnificent turbans.']
    }[ending]
    add('afterloom',label,{hours:2,hint:'Take '+n+' '+c.item(good).name.toLowerCase()+'. '+(ending==='account'?'Fill city stores.':ending==='coat'?'Gain 3 city guard.':'')},()=>{
      if(ending==='account')f.food=12
      if(ending==='coat')f.guard=Math.min(6,f.guard+3)
      c.give(good,n);c.log(story)
    })
    return
  }
  if(f.menu==='tomb'){weave(c,add,'tomb',tombHints);return}
  const last=p.at(-1),tip=last?threads[last][1]:'red'
  if(p.length<7)for(const [id,[a,b,label,story]] of Object.entries(threads)){
    if(a!==tip&&!(last&&k==='swift')||p.filter(v=>v===id).length>=(k==='many'?2:1))continue
    if(k!=='deep'&&((id==='witness'&&!f.wishes.tower)||(id==='ribbon'&&!f.ribbon)||(id==='name'&&!c.done('atlas:finish'))))continue
    add('thread'+id,label+' · '+a+' to '+b,{group:'Memories in '+a,hint:story},()=>{
      p.push(id);c.log(story)
    })
  }
  if(last){
    add('undo','Unpick '+threads[last][2],{hours:0},()=>{p.pop();c.log('The thread comes up with a smell of cloves.')})
    if(k==='hush'&&p.length>=2)add('unfirst','Erase '+threads[p[0]][2],{hours:0},()=>{p.shift();c.log('That day did not happen. There is a hole where it might have been.')})
    if(p.length>=(k==='light'?3:4))for(const [id,[label,text,title,hint]] of Object.entries(resolutions)){
      if(k!=='true'&&id!==ends[tip])continue
      add('finish'+id,label,{group:'Cut the shroud',hint:'Permanent. '+hint},()=>{
        grant(c,'tomb',id,title,text);if(id==='coat')c.give('djinnCoat')
      })
    }
  }
}
const byTarget={tower:siege,tomb:loom,net:dive}
export function wishScene(c){
  const t=wishes[c.at]
  if(t)return ({tower:board,tomb:shroud,net:diveScene})[t](c)
}
export function wishActions(c,add){
  const t=wishes[c.at],f=c.f
  if(!t)return
  if(!f.wishes[t]){
    const open=f.menu===t
    add('lend',open?'Return to the wish':'Lend a word · '+law(f.seats[t]),{hours:0,hint:open?'Keep the current word.':'One place per word. Take it back at any time.'},()=>{
      f.menu=open?'':t;c.log(open?'You close your hand.':'The words hover like dragonflies. The one on your skin will leave you if you lend it.')
    })
  }
  byTarget[t](c,add)
}
