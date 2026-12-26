import { wards } from './streets.mjs'
import { around, dial, wet, word, mend, exits } from './wash.mjs'
import {dispatch,upgrades} from './locals.mjs'

export const citizens = [
  {
    name:'Copper Cooks', person:'Maud',
    intro:'The Copper Cooks. A broad old rat in a yellow apron is tasting the air with her whiskers. Maud can smell a man who hasn’t eaten from halfway across Lorn.',
    errand:'Carry hot broth to two sickbeds within eight beats. Take the short way through the pipes.',
    ask:'“Careful of the bowls. Don’t take the lid right off. The little one likes to do it for himself.”',
    reward:'Maud sews in two extra heart stitches. +2 maximum wax.',
    thanks:'“There was a time when I had to stand up on a box to kiss my son. Now I can carry him in my apron. When it rains I put my hand over him.”',
    question:'She sits beside you on the copper lip of her pot. “If you look through my shutters tonight you’ll see six young men. Each is the size of my finger. Lorn pays for one portion. I could put five back on their feet with the loan of a human body. They’d only have to take turns.”',
    deals:[
      ['Offer your nights','Every safe return brings another ration.','Maud takes a pattern of you from the nape of the neck. You wake with other people’s dreams and the pleasant ache of a belly full of something expensive.'],
      ['Build six low tables','Make a public kitchen. Every round starts with 1 extra seed cake.','The little men and their mother sit down to the first meal they’ve all eaten together in seven years. At first nobody can think of a thing to say. Then one puts his elbow in the gravy.'],
    ],
  },
  {
    name:'Underpost', person:'Pill',
    intro:'The Underpost. Behind a grill a rat with one ear is absently licking the backs of his own paws. It is hard to break a habit of forty years.',
    errand:'Collect two halves of a letter. One lies under the nearest guard. The other went to the opposite street.',
    ask:'“I’ll be frank with you. It was addressed to my wife. I didn’t open it, I tore it in half. These are different offences.”',
    reward:'Pill lends a pair of courier’s springs. Two extra leaps.',
    thanks:'He smooths the halves of the letter on his knee. “She can read this herself, if she likes. When she gets home.” He takes his glasses off very quickly.',
    question:'Pill holds out a hand. There are seven rings on the little finger. “Those were good years, and I won’t say another word against them. But I want what Sofia wanted. A rat of our own on the city stair. Somebody to collect our letters in person.” The postmaster will have him back on condition he gives up his rings.',
    deals:[
      ['Pay for a city post','Put Pill back on the stairs. His messengers give one free leap each round.','You stand him in the morning queue. A man comes in with a great petition, sees Pill, goes home and comes back with a smaller one. The rings are melted down for stamps.'],
      ['Keep the wedding rings','Pill will carry the first item left in your pocket to the next round, unless you use a cold shelf.','He threads the rings onto a chain, runs it across the stream and hangs a little basket from it. You stay to try out the new service. Along with the receipt comes a photograph of a smiling woman in a high hat.'],
    ],
  },
  {
    name:'Company of Teeth', person:'Rook',
    intro:'The Company of Teeth. A young rat named Rook is filing a cog. If you speak he has to stop the entire works and put a paw to his ear.',
    errand:'Wet this street and one street joined to it before a wash. Rain, whey or suds. The company supplies the rain.',
    ask:'“These two wires have to touch without touching. Have you ever heard of a wedding? Something like that.”',
    reward:'Rook fits an insulating coat and lends a flint.',
    thanks:'He puts his ear to the floor. “There. That’s my father. Hammer still going in the old station.” A pause. “Don’t say anything to Maud.”',
    question:'Rook has stopped the great wheel. In the sudden quiet you hear his father’s hammer quite distinctly. It is coming from the other side of a thin membrane of wax. “If I put a hole in this he may come out. If I leave it be he can keep hammering.” Pink daylight comes through the membrane with each blow.',
    deals:[
      ['Pierce the wax','Free the man inside. Get an engineer’s pin every round.','A young man comes out of the hole, naked to the waist and carrying a hammer. He looks at Rook. “Where’s your mother? Has she had the baby?” Rook, laughing, runs to fetch her.'],
      ['Give him a speaking tube','Let him work on. His hammer winds each round for 3 extra beats.','You look away while the two men have their first private conversation. Afterwards the hammer begins again in three-four time. Rook says that when he was very small they danced to it.'],
    ],
  },
]

const remnants = [
  'An inch of scarlet thread. The stew pots were tied down in the first flood. On the thread is a laundry mark, MAUD K. The K stands for Kitchen and not for any name she was born with.',
  'Sofia’s high hat, pinned to the cloth by an enormous hatpin. In the lining you find an order for seven years of free passage on the Underpost. Signed with a picture of a cat.',
  'Nine exercises in writing a name. The final one reads SOFIA PILL, PUBLIC EXECUTIONER. The paper is still warm.',
  'A tag from a laundry basket, with instructions. “All fallen bodies to be kept warm, scrubbed thoroughly, clothed in the usual linen and put up in the top room. Call for the drum.”',
  'A very old photograph of the gaol yard. Each rope ends in a brass ring. A boy in a white shirt is climbing out of one and into a lean brown rat.',
  'A mould for making real pennies. On the side that faces the fire somebody has scratched a list of the names the drum gave back. It goes all the way round and then it begins again.',
]
export function instructions(r) {
  const j=r.job
  const job = j ? [
    'Sickbeds at '+j.targets.map(dial).join(' and ')+' · '+(j.until-r.turn)+' beats left to serve.',
    'Letter halves at '+j.targets.map(dial).join(' and ')+'.',
    'Have water at '+dial(j.home)+' and one linked street on a wash beat (before the pools move).',
  ][j.id] : ''
  const next=[3,6,9][r.train.length]
  if(r.returning){
    const at=r.rooms.findIndex(p=>p.foe?.key==='cat')
    return [job,r.cat?'Claw aboard. Get out alive.':'Big paw at '+dial(at)+'. Silence it with silk, soap or smoke and ease the claw out with a pin.'].filter(Boolean).join('\n')
  }
  return [job, r.city && (r.brake ? 'Brake set. Surface through a grate or on suds to bring the train home.' : next ? 'City train · Couple the carriage at '+next+'. Finish at Twelve. The cat can be bound or driven off.' :
    'Three carriages coupled. Return to Twelve and pull the city brake before climbing out.')].filter(Boolean).join('\n')
}
function note(c,r,p,free) {
  free('read','Read the scrap','Keep this memory even if you sink.',()=>{
    c.f.stories.push(r.ward)
    p.note=false
    c.xp('lore',2)
    c.log(remnants[r.ward])
    if (c.f.stories.length===6) {
      c.mark('scraps','Read the six pieces of Sofia’s history')
      c.log('The six pieces lie very still. Then the executioner raises her head and looks you in the eye. “When convenient,” she says, “I will trouble you for an interview.” Find her at the Yard.')
    }
  },'Finds')
}
export function errands(c,r,act,free,tuck) {
  const at=r.at, p=r.rooms[at], id=p.guild, j=r.job
  if (p.note) note(c,r,p,free)
  if (p.foe?.key==='cat') {
    const stop=Boolean(c.state.bag.millerPlug)
    act('release','Ease out the split claw',stop?'Wedge the crack with Mott’s stop. Keep the stop.':'Spend a pin. Leave the paw whole and bring the broken claw home.',m=>{
      if(!stop)r.hand.splice(r.hand.indexOf('pin'),1)
      r.cat=r.freed=true;p.foe=null
      m.push('There is a long white splinter in the pad, still attached at the root. You lever it out. The paw closes round you with all five toes and holds you for a moment against a loud and intimate purring.')
    },'The big paw',!stop&&!r.hand.includes('pin')?'Need a pin or Mott’s stop':'')
  }
  if (r.city && !r.returning && [3,6,9][r.train.length]===at) {
    act('hitch','Couple carriage '+(r.train.length+1),'A carriage carries a whole street. Adds one beat. The paw can follow.',m=>{
      r.left++
      r.train.push(at)
      m.push([
        'The kitchen street tips up and rolls behind you. The saucepans ring like little bells.',
        'You lean out and catch the school by the wire on its roof. The pupils give a very good imitation of an approaching storm.',
        'The old men push the baths along on rollers. The whole city is balanced now on a single wheel.',
      ][r.train.length-1])
    },'City train')
  }
  if (r.city && r.train.length===3 && !at && !r.brake) {
    act('brake','Pull the city brake','Stop the train under the grate. Return safely for the city assembly.',m=>{
      r.brake=true
      m.push('A cascade of sparks. For the first time since the Reversal all the houses in the sewer are standing side by side.')
    },'City train')
  }
  if (j && j.targets.includes(at)) {
    const broth=j.id===0
    act('deliver',broth?'Serve hot broth':'Collect the torn page','Complete both stops for goodwill and 6 chips.',m=>{
      j.targets.splice(j.targets.indexOf(at),1)
      p.job=false
      m.push(broth?'The patient’s ears stand straight up at the smell.':'You feel the corner of a letter under an old tile.')
      if (!j.targets.length) fulfilled(r,m)
    },'Errand')
  }
  if (id===null || r.pass.includes(id)) return
  const g=citizens[id]
  if(!j&&!r.local)dispatch(c,r,id,act,tuck)
  if (!j&&!r.local) act('job'+id,'Take '+g.person+'’s errand',g.errand,m=>{
    r.pass.push(id)
    const targets=id===0 ? [around(at+2),around(at-2)] : id===1 ? [at===3?5:7,at===3?11:1] : []
    r.job={id,home:at,targets,until:r.turn+9,deal:c.f.deals[id],post:c.f.sofia==='post'}
    for (const i of targets) r.rooms[i].job=true
    if (id===2) {
      tuck(r,'rain')
      tuck(r,'rain')
      m.push('Two bottles of rain. Anything you can’t carry falls on this street.')
    }
    m.push(id===1&&(c.f.friends[1]||c.f.sofia)?'“Two bits of an address to go on. Wrap the first half in your tail till you find the rest.”':g.ask)
    r.job.repeat=!!c.f.friends[id]
  },g.name)
  act('gift'+id,['Take a packed lunch','Borrow a spring','Borrow a flint'][id],
    ['Gain 3 wax and a seed cake.','Gain two leaps.','Gain a flint and a pin.'][id]+' Forego this house’s errand this time.',m=>{
      r.pass.push(id)
      if (id===0) { mend(r,3); tuck(r,'crumb') }
      if (id===1) r.jumps+=2
      if (id===2) { tuck(r,'spark'); tuck(r,'pin') }
      m.push(['“Bring me back the napkin.”','“Mind the landing. Bend the knees.”','“I can fit two more along that leg, if you like.”'][id])
    },g.name)
}
function fulfilled(r,m) {
  const {id,deal,post,repeat}=r.job
  r.job=null
  r.honours.push(id)
  r.coins+=6
  const news=[
    deal===1?'Maud takes your temperature. “You were out in the rain again last night,” she says. “I’ll have a word with the boys.”':deal===2?'At the low tables the six young men wave their spoons in salute.':'',
    post?'Sofia reads the address aloud. Pill shuts his eyes. “Keep going,” he says, although there is nothing left but the date.':repeat?'Pill stitches up the page with a hair from his whiskers. “There. Even the commas are back where they belong.”':'',
    deal===1?'Father and son put their ears to the floor. “Hear that?” asks Rook. “They’ve given you an apprentice.”':deal===2?'A waltz comes up the speaking tube. Rook taps out the last bar with a spanner.':'',
  ][id]
  m.push(news||citizens[id].thanks,'Six chips. Bring the news to the surface.')
}
export function afterBeat(c,r,m) {
  const j=r.job
  if (!j) return
  if (j.id===0 && r.turn>=j.until) {
    for (const i of j.targets) r.rooms[i].job=false
    r.job=null
    m.push('The butter on the soup sets hard. You leave it for the sparrows.')
  }
  if (j.id===2 && r.linked) fulfilled(r,m)
}
export function current(r) {
  const j=r.job
  if (j?.id!==2) return
  const water=i=>wet(r.rooms[i].pool)
  r.linked = water(j.home) && exits(r,j.home).some(water)
}
export function settle(c,r) {
  const f=c.f
  if(r.opened!==undefined){
    const i=r.opened
    c.mark('local'+i,'Night service for the '+citizens[i].name)
    c.log('The washerwoman punches a hole in a little cardboard ticket. '+upgrades[i])
  }
  if (f.deals[0]===1) { c.give('bread'); c.log('Tomorrow’s ration arrives by brown paper boat.') }
  if (f.deals[1]===2 && !f.spare && r.hand.length) {
    f.spare=r.hand[0]
    c.log('Pill carries your '+word(f.spare).toLowerCase()+' forward to the next round.')
  }
  if (r.parcel && !r.honours.includes(1)) r.honours.push(1)
  for (const i of r.honours) {
    f.friends[i]++
    c.xp('heart',2)
    if (c.mark('friend'+i,'Made friends with the '+citizens[i].name)) {
      c.log(citizens[i].person+' will meet you on the tenants’ stairs. '+citizens[i].reward)
    }
  }
  if (r.brake) {
    f.train=true
    c.mark('train','Drew three streets out of the sewers')
    c.log('The train is in. When you are ready, call the city assembly in the Yard.')
  }
}
export function interview(c,add) {
  const f=c.f
  if (f.stories.length!==6 || f.sofia) return
  add('sofia','Interview the executioner',{hours:0,group:'Sofia Pill'},()=>{
    f.menu='sofia'
    c.log('“It was a cheap way of doing the work,” says the woman in the photograph. “I dropped them through a ring. They went downstairs. When I tell you it was better than hanging, you must remember I used to hang people for stealing a single egg.”\n\nShe looks away. “The last day it was my turn. I meant to say I was sorry, but my husband was in the crowd. I held up my hand instead, to show him I still had my ring.”')
  })
}
export function verdict(c,add) {
  const f=c.f
  if (f.menu==='sofia') {
    add('reunite','Take the picture home',{group:'Sofia Pill',hint:'Pill and Sofia run the Underpost together. Open a direct route to the inn.'},()=>{
      f.menu=''
      f.sofia='post'
      c.mark('post','Reunited the postmaster and the executioner')
      c.log('When Pill takes out his glasses the woman begins to cry. “You used to do all the reading for me,” he says. She climbs down onto his desk and, in a small, quite ordinary voice, begins to read out the names on the undelivered letters.')
    })
    add('court','Take the picture to court',{group:'Sofia Pill',hint:'Demand pardons for the tenants. A public writ pays a bounty for each seal brought home.'},()=>{
      f.menu=''
      f.sofia='writ'
      c.give('ratWrit')
      c.mark('writ','Had the little people pardoned')
      c.log('Sofia gives evidence for nine hours. Towards morning a great many respectable houses acquire relatives they had taken considerable pains to lose. A pardon goes up in every doorway, right down by the ground.')
    })
    return
  }
  for (let i=0;i<3;i++) {
    const g=citizens[i]
    if (f.menu==='deal'+i) {
      for (let j=0;j<2;j++) {
        const [label,hint,text]=g.deals[j]
        add('promise'+i+j,label,{group:g.person,hint:hint+' Permanent.'},()=>{
          f.deals[i]=j+1
          f.menu=''
          c.xp('heart',3)
          c.mark('deal'+i+j,label+' for '+g.person)
          c.log(text)
        })
      }
      return
    }
  }
}
export function archive(f) {
  return f.stories.map(i=>wards[i].name+' · '+remnants[i]).join('\n\n')
}
