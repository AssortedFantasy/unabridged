// Persistent work history combines guild contracts, field assignments
// and a member's worst unanswered experience. Never gate normal jobs on
// a conversation. Grief and pride get different scenes and decisions.
import {link,pause,ready,list,bond} from './common.mjs'
import {stations} from './kit.mjs'
import {places} from './calls.mjs'
import {units} from './stores.mjs'

export const voices={
  Noll:[
    'Noll was the first one to see the children imitating the drill out in the road. They had one of them walking on sticks with a foot tucked into his breeches. “Good boy,” says Noll, and the afternoon ends with the two of them sitting on the steps swapping legs.',
    '“I went back to look for my boot. Such a damn silly reason to go back.” Noll’s got his leg in a vice. He’s planing a new piece of wood down the front where the old piece split. “I know what I’d tell my men. Keep the pair. Even without the leg you can stuff a letter in the toe of it.”',
    'He wants to write the letter himself, slowly and in the new alphabet, one finger following the pen across the page.',
  ],
  Moss:[
    'You find Moss at the kitchen table drawing animals in the margins of the relief book. Each one represents a different job. She gives you a pair of very long ears.',
    'Moss has a habit of waking at the least sound. She sits up in bed and you hear a quick thump on the floor. For three nights now she’s been waiting for an answer.',
    'You move a pallet in by the other wall. The trick is to put a bare foot to the boards just as they begin to vibrate. She hears you. After a little while the wood goes still.',
  ],
  Ione:[
    'Ione makes you hold a little trophy of twisted pipe while she draws it from all sides. “This is what I needed when I was starting. A good picture of the thing that’ll give way first.”',
    'She’s drawn the field a hundred times. The place she stood, the distance to the nearest shelter, her own shadow projected across the ground by a light behind her. She holds up the last drawing. “Here. If I’d only gone this way instead.”',
    'You notice in the morning that there are two shadows in the last picture. One of them is yours.',
  ],
  Rueben:[
    'The local players put him in their show. He has four lines. All four consist of the words This way please. He practises in front of the mirror until you begin to suspect he’d like the part for good.',
    '“They asked me to say something. Do you know the first thing that came into my head? The words of a very bad song my mother used to sing me in the bath.” He mouths them at the wall and you read the last two words. Come home.',
    'You sing the tune as far as you can follow it. Rueben comes in behind you so softly you can feel it in the floorboards long before you can hear the words.',
  ],
  Quince:[
    'Quince brings out the bag of spilled stuffing he carried on the march. “Not a drop of blood. You can have the lot.” There’s enough for three new pillows. He’d like to sleep on the flat one if that’s all right.',
    'He brings you a little packet tied with thread. “I keep a bit of something every time. A lock of hair, a horse chestnut. I need to know somebody was there.” This time it’s a corner of the label he wrote when he had the news.',
    'He stands over your shoulder at the book and tells you how the light fell, the exact position of every face. You take it down till your wrist begins to ache.',
  ],
  Braid:[
    'Braid’s been singing in the stairwell since breakfast. The song has a new verse about a certain adventurer who once gave her a job. She imitates your walk perfectly, even down to the little skip on the last step.',
    'She turns her map of the sea over. “I think this is as far as I’ll go.” Her finger rests on a spot that used to mean time to eat, and now means something else altogether.',
    'By the morning the map is covered in tiny prints of her fingers, each the length of one very short journey. They make a line going out to the edge of the paper.',
  ],
  Dace:[
    'Dace holds up a purse. “They keep trying to slip these into my pocket. It’s gruesome. It’s like watching a man dance in a pair of buckets.” He has you lock it up. For a rainy day, he says. For someone who really needs it.',
    'On the road home he kept slipping away. This evening you find him beside the town pillory with his hands in the holes and his head hanging loose. He looks up. “Thought being good at this would settle a thing or two.”',
    'You tell him the only settlement so far has been a small advance on next month’s wages. He lets you walk him back to the house and through the front door.',
  ],
  Purl:[
    'She has made a web of the streets in the kitchen window. A gust pulls the whole thing taut. “See? It holds now. It didn’t before.” Till the end of the month there’s a wonderful clean note every time a wind blows.',
    'A knot so small you can hardly see it on the tip of her forefinger. She says it’s the knot that gave way. She’s spent the whole journey trying to make it again. “That’s the sort of thing you have to get wrong properly the first time.”',
    'She puts the little knot in a dram glass. Round its foot, on a slip of card, you write the date. In the same glass a year from now there will be a tiny ship.',
  ],
  Acre:[
    'The doctor has gone to bed with a plate of hot toast balanced on her knee. She looks drowsily down the list of people who made it home in one piece. “I like this kind. I’ll keep this one.”',
    '“There’s the time you spend deciding whether to go on, and then there’s the time you spend having decided. I’d forgotten about the second part.” She’s cleaning the nails on her left hand with the little silver point of a compass.',
    'You give her what company you can. In the morning you make up the spare room and leave the shutters open in case she’d like a little air.',
  ],
  Lark:[
    'The big squire has taken to wrestling. Once he’s got a man on his shoulders he likes to carry him up the hall and lay him out gently on a cushion. It’s very tender and rather embarrassing for the man.',
    '“I remember how the weight changed. Nobody tells you that part.” He’s been waiting at the foot of the stairs for you to come down. In his arms is a roll of heavy blankets. “It goes everywhere at once.”',
    'You unroll the blankets. He sits with his head on one of them for a long time. At last he asks whether he might have a little time away from carrying people.',
  ],
}

const roles=[
  {name:'Finder',trait:{sight:2,wild:1},supply:'lamp',skill:1},
  {name:'Litter captain',trait:{haul:2,might:1},supply:'lines',skill:0},
  {name:'Host',trait:{warmth:1,heart:1},supply:'food',skill:3},
]

const blank=()=>({turns:[0,0,0],towns:[],saves:0,losses:0,night:0,crew:{},post:-1,letter:null,acts:[],honours:[]})
export const record=(c,k)=>c.f.careers[k]||blank()
function write(c,k){return c.f.careers[k]??=blank()}
export const postSkill=(c,k,s)=>record(c,k).post===s?1:0
export const posted=(c,k)=>roles[record(c,k).post]?.name
export function bondName(c,k){
  const rel=record(c,k).crew
  return Object.keys(rel).sort((a,b)=>rel[b]-rel[a])[0]
}
const pairKey=(a,b)=>[a,b].sort().join('-')
export const together=(c,k,crew)=>crew.some(id=>id!==k&&c.f.pairs.includes(pairKey(id,k)))
function shared(h,k,crew){
  for(const b of crew)if(b!==k)h.crew[b]=(h.crew[b]||0)+1
}
export function veteran(c,j){
  for(const [n,k] of j.ids.entries()){
    const h=write(c,k)
    shared(h,k,j.ids)
    if(j.result==='Success'){
      const i=j.legs[n%3],s=i===1?0:i===0?1:2
      h.turns[s]++
      if(j.cover)h.night++
    }
  }
}
export function responded(c,r,result){
  for(const [i,k] of r.crew.entries()){
    const h=write(c,k)
    shared(h,k,r.crew)
    h.towns.push(r.at)
    h.saves+=result.safe;h.losses+=result.lost
    h.night+=r.weather.filter(w=>w==='storm'||w==='blizzard').length
    r.hours[i].forEach((n,s)=>{h.turns[s]+=n})
    if(!h.letter||result.lost&&!h.letter.name){
      const at=r.at,site=places[at]
      h.letter={at,name:site.names[result.last[0]]||'',peer:bondName(c,k)||'',perfect:result.safe===4}
    }
  }
}
function oldFriends(c,k){
  const h=record(c,k),peer=bondName(c,k)
  return peer?'Longest partnership with '+peer+', '+h.crew[peer]+' outings.':'No regular partner yet.'
}
export function personal(c,k){
  const h=record(c,k)
  return (posted(c,k)||'Volunteer')+'. '+h.towns.length+' calls, '+h.saves+' safe, '+h.losses+' lost.'+
    (h.letter?' A letter waits at the table.':'')+' '+oldFriends(c,k)
}
export function recordText(c){
  const k=c.f.focus,h=record(c,k)
  return k+'. '+personal(c,k)+'\n\n'+stations.map((v,i)=>v+' '+h.turns[i]).join(' · ')+'. Each watch gives a service credit. A contract win gives one in the post closest to your leg. Six credits qualify for a post. One post at a time.\n\n'+
    (h.towns.length?'Served at '+list(h.towns.map(a=>c.place(a).name))+'. ':'')+
    (h.night?h.night+' storm watches or medicine runs. ':'')+(h.letter?
      (h.letter.name?'On losing '+h.letter.name+' at ':'On coming back from ')+c.place(h.letter.at).name+'.':'')
}
export function reply(c,add){
  const f=c.f,k=f.focus,h=record(c,k),letter=h.letter
  link(c,add,'history','Back to service book','career')
  if(!letter)return
  const old=Boolean(letter.name),other=letter.peer,here=other&&ready(c,other)
  function done(id,xp,line){
    const entry=write(c,k)
    entry.letter=null;entry.acts.push(id)
    c.xp(xp,2);bond(c,k)
    c.log(line)
    pause(c,'career')
  }
  add('leave','Give '+k+' a day’s paid leave',{hours:1,cost:{coin:3},group:'At the long table',hint:'Send home for 24h. Add one credit at every post and gain trust.'},()=>{
    if(f.walk.includes(k)){
      f.walk=f.walk.filter(x=>x!==k);if(f.aid===k)f.aid='';if(f.partner===k)f.partner=''
    }
    h.turns=h.turns.map(n=>n+1)
    f.leave[k]=c.hour+24
    done('leave','heart',old?voices[k][2]:'Avice shuts the great front door in the face of a crowd of well-wishers. For a day or so there’s a warm place beside the stove where nobody asks '+k+' to do anything.')
  })
  if(other)add('partners','Ask '+other+' to stay with '+k,{hours:2,group:'At the long table',disabled:here?'':other+' needs to be here',hint:'Both gain trust. Join them as a campfire pair for contracts and relief work.'},()=>{
    const key=pairKey(k,other);if(!f.pairs.includes(key))f.pairs.push(key)
    bond(c,other)
    done('promise','heart',(old?voices[k][2]+' ':'')+other+' stays late. You find the two of them at breakfast with their heads together over a bowl of apples, one of them cutting slices and the other judging when they’re thin enough.')
  })
  add('recount',old?'Record the name together':'Write to the people who got through',{hours:2,cost:{ink:1},group:'At the long table',hint:'+2 credits in '+stations[h.turns.indexOf(Math.max(...h.turns))]+'. Increase trust. Record their story.'},()=>{
    h.turns[h.turns.indexOf(Math.max(...h.turns))]+=2
    done('record','lore',old?voices[k][2]+'\n\nYou write the name large and in full. '+letter.name+'.':'You add a line asking after the families. Someone at the other end keeps the page safe for years, in a box along with a tiny, cracked pair of spectacles.')
  })
  add('listen','Stay and listen',{hours:2,group:'At the long table',hint:'Gain two trust. No leave or expense.'},()=>{
    bond(c,k)
    done('listen','heart',old?voices[k][2]:'The two of you sit at the open window till the town goes quiet, going over every little thing that went right.')
  })
}
export function career(c,add){
  const f=c.f,k=f.focus,h=record(c,k)
  link(c,add,'back','Return to '+k,'member')
  if(!ready(c,k))return
  if(h.letter)add('letter','Read the letter with '+k,{hours:0,hint:'Open a conversation about '+c.place(h.letter.at).name+'.'},()=>{
    pause(c,'reply')
    c.log(voices[k][h.letter.name?1:0])
  })
  for(const [s,d] of roles.entries()){
    const held=h.post===s
    add('appoint'+s,'Appoint '+k+' as '+d.name,{hours:1,group:'Service posts',disabled:held?'Current post':h.turns[s]<6?'Six '+stations[s]+' credits':'',
      hint:'+1 '+stations[s]+'. First appointment pays a '+units[d.supply].name+'. Travel together to request their help with '+Object.keys(d.trait).join(' and ')+'.'},()=>{
      const rec=write(c,k);rec.post=s
      if(!rec.honours.includes(s)){rec.honours.push(s);c.give(units[d.supply].id)}
      if(f.partner===k)f.partner=''
      c.mark('post'+k,'Gave '+k+' a permanent place on the relief staff')
      c.log('There are better-paid jobs. '+k+' tries on the new coat in the light from the window. It’s a little big through the shoulders. “There’s room under here for two.”')
    })
  }
  const peer=bondName(c,k)
  if(peer&&(h.crew[peer]||0)>=3&&ready(c,peer)){
    const key=pairKey(peer,k)
    if(!f.pairs.includes(key))add('meetPeer','Seat '+k+' beside '+peer,{group:'Long service',cost:{bread:1},hours:2,hint:'After three outings, make them a campfire pair.'},()=>{
      f.pairs.push(key);bond(c,k);bond(c,peer)
      c.log('They’ve each been keeping count of the times the other one saved their skin. Once you’ve put the two lists together a certain amount of rewriting is called for.')
    })
  }
}
export function duty(c,add){
  const f=c.f
  if(!f.chat||f.run)return
  for(const k of f.walk){
    const p=roles[f.careers[k]?.post]
    if(!p)continue
    const active=f.partner===k
    add('partner'+k,active?'Release '+k+' from duty':'Travel under '+k+'’s care',{hours:0,group:'Travelling companions',
      hint:active?'Remove companion bonuses.':'One escort at a time. '+Object.entries(p.trait).map(([key,n])=>'+'+n+' '+key).join(', ')+'. Until sent home or released.'},()=>{
      f.partner=active?'':k
      c.log(active?k+' drops back a few paces and relaxes.':k+' holds out an arm. “Stay with me.”')
    })
  }
}
export function bonuses(c){
  const f=c.f
  if(f.partner&&f.walk.includes(f.partner))return roles[f.careers[f.partner]?.post]?.trait
}
