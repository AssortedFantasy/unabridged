import {folk} from './saltwich.mjs'
import {people} from './private.mjs'

// The return visits can be made with any relationship or alone. The host keeps
// the first answer. The guest at the second sitting can change in the meantime.
const nights=[
  {
    guest:14,who:'M',name:'The little ones’ table',skill:'wild',
    open:'Prune has set a place for everybody who went to her school. Most of the knives are the wrong way round. “There was a girl,” she says. “I made her eat her soup with a knife because she dropped her spoon. I did a lot of things like that. Would it be a good idea to apologise in the paper?”',
    partner:'Moth puts his thumb into the bowl of a small wooden spoon. “I was a boy who dropped things. If she wants to know what it was like, have her ask me.”',
    options:[
      ['Help write a public apology','An answer comes by the last post. A woman from the island has kept a bad drawing of a spoon pinned above her own range for thirty years. She sends it to Prune. Underneath in capital letters, YOU COULD HAVE ASKED.'],
      ['Invite the girl to tea','The grown woman opens the door and looks closely at the two of you. “No,” she says. “But if you like you could come back on Thursday to meet my daughter. She wants to be a cook.”']
    ],
    late:['The drawing is on a little brass plate now. Every cook to come through the kitchens can see it.','You come back on Thursday. The daughter is a great deal older than you expected. Her first question is where the little ones sit.'],
    help:'Take the range for a whole shift',reply:'A little girl brings a stool to the stove and stands on it beside you. As soon as she is tall enough you show her how to break an egg in each hand.',
    reward:'Make soup for the travellers',give:'bread',note:'You feed nine people. Only two of them ask you who taught you to cook. “A small girl,” you say, quite honestly.',
    together:'Moth has washed up all but the plates of two people still eating. “I’ve been thinking. When I do that thing where I clear your place away before you’ve finished. Will you tell me?”'
  },
  {
    guest:9,who:'S',name:'The wrong end of the song',skill:'guile',
    open:'Gil offers to sing for you before the room fills up. It’s a song about a judge whose wig grows the wrong way round. He turns it round for the last verse and shows you a face painted on the back. It’s Fat Bell. “I did her divorce. Funny little woman. I haven’t asked her yet.”',
    partner:'Sella is looking from the face to you. “He has to ask. I know a person who’d have given him exactly the opposite advice a year ago.”',
    options:[
      ['Take the picture round to Fat','Fat asks to be paid. When Gil produces a purse she reaches past it, lifts the wig off his head and stands on a chair. “Ladies and gentlemen, this is what a judge looks like in the bath.”'],
      ['Sit in for the model','Gil paints your face on a damp square of cotton and tacks it on over Fat’s. To see yourself come alive, dangling helplessly from another person’s ears, is an obscure sort of honour.']
    ],
    late:['Fat has acquired a small bald wig. The real judge is the only person in the front row who hasn’t understood the joke.','A letter arrives from somebody who went to school with you. “You’re looking very well. I do wish you’d do something about that wig.”'],
    help:'Stand behind the cloth and turn the faces',reply:'You work a little hook to make the judge wink. For an instant the hook comes out through the cloth and everybody in the room gasps together.',
    reward:'Sell portraits between turns',give:'ink',note:'You sell seven good likenesses and one absolutely unrecognisable picture of a man who tips you handsomely.',
    together:'Sella offers you a clean rag, dabs at your temples. “Would you know which bits of me came off if you did that? I expect I would, now.”'
  },
  {
    guest:8,who:'J',name:'An island on a leg',skill:'lore',
    open:'Badger is making a new map on the back of his leg. “Here,” he says, putting a pin in a patch of unmarked wood. “Ten feet of clear water at the lowest tide, and a ladder down the rock. You could teach a person to float there.” A boatman is waiting to offer him good money for the spot.',
    partner:'Joa has taken off both boots. Under the table they are working their toes. “I’ve a sort of investment in this.”',
    options:[
      ['Tell the boatman about it','The boatman comes back carrying the rolled-up sails. “I can run the boat as far as the point. After that they’re on their own.” Badger asks him to go first.'],
      ['Take the pin out','You ask around. Every single person on the walk has a different name for that little spot. Nobody seems to have thought of writing one down.']
    ],
    late:['There’s a boat laid across the water like a floating fence. People are learning to swim by going the whole length of the side without touching it with a finger.','You go down there together. A child has drawn an arrow on the last step with a lump of chalk. Underneath, THE WAY BACK.'],
    help:'Watch from the ladder until dusk',reply:'A boy arrives, tests the water, goes home again. You stay where you are. When he comes back you’re looking the other way.',
    reward:'Repair the ladder',give:'rope',note:'Three good feet of rope under the water. Another three laid up against the day somebody might need them.',
    together:'Joa sits close enough to keep you both warm. “You might think when you can do it, the dreams stop. Quite the opposite. Only now I like them.”',
    ashore:'Joa sits down beside you. “I don’t know yet if I want to get in. I do know I’ve never in my life had a good time sitting on this side of the water until today.”'
  },
  {
    guest:4,who:'T',name:'One chair too many',skill:'heart',
    open:'March has invited the porter to come home with her. He has said no three times and is trying to teach a small dog to carry a chair. “It wasn’t a proposal,” she tells you. “I only meant that he ought to have somewhere to put his feet up at the end of the day.”',
    partner:'The porter wants to know whether it’s possible for a porter to be a guest.',
    options:[
      ['Offer him a key of his own','He takes the key and goes. At ten that night March hears it turn in the lock. Somebody scratches gently at the door. It is the little dog, with nothing whatsoever in its mouth.'],
      ['Sit in his chair for the afternoon','The seat is still warm when a bear comes in with a surprising amount of luggage. You look round. The porter is at the window making small, helpful gestures.']
    ],
    late:['There’s a bed for the dog at the foot of the stairs. For his master, a little drawer with a clean towel.','The bear has signed the register in honey. The porter has written under her mark, IN GOOD STANDING.'],
    help:'Carry the next three cases inside',reply:'Three cases, one empty. A little old man who arrived in the morning takes the empty case, nods to you, and walks away for good.',
    reward:'Share a late supper at the door',give:'fish',note:'The porter has brought sandwiches. The dog has already been fed. It tells you otherwise.',
    together:'At the last door the two of you have to go through sideways. There’s nobody to see how long you spend trying to go through it at the same time.'
  }
]
function personal(c,v){
  const f=c.f
  if(v.who==='T'){
    if(f.split)return 'The porter asks you if he ought to leave a forwarding address with somebody who used to know him well. He doesn’t need a name for you to know who he means.'
    if(f.solo)return '“You left that breakfast on your own,” says the porter. “Nobody was happier. How did you manage it?”'
    if(f.duet)return 'Sella and Joa have sent a card from their stage. The porter reads it twice and then asks how often a husband and wife have to be in the same room. “No idea,” says March. “Neither of those two is a husband.”'
    return v.partner
  }
  if(f.split&&f.partner===v.who)return people[v.who]+' has been here before you. Two cups, one untouched. Your host leaves it entirely up to you whether to sit in the empty chair.'
  if(f.away!==v.who)return ''
  return v.partner+(f.unpaid?' There is still the matter of sharing the work. Taking a shift here would help.':'')
}
export function returnScene(c){
  const q=c.f.chair,n=q.night,v=nights[n],a=q.answers?.[n]
  if(!v)return 'The invitations come back on torn pieces of the old register. Keep a host’s promise before you visit. Answer in person and come back for a second sitting. Taking a shift with the right companion can settle your share of their work.'
  return [v.name+' · '+folk[v.guest].name,v.open,personal(c,v),a&&v.options[a-1][1],a&&v.late[a-1],q.sittings?.[n]===1?v.reply:q.sittings?.[n]===2?v.note:''].filter(Boolean).join('\n\n')
}
function leave(q){q.page='desk';q.night=-1}
export function returnActions(c,add){
  const f=c.f,q=f.chair,n=q.night,v=nights[n]
  if(q.page==='desk'){
    add('invitations','Read your invitations',{hours:0,hint:'Four households can have you back for a meal. '+Object.keys(q.sittings||{}).length+'/4 visits.'},()=>{q.page='visits';q.night=-1})
    return
  }
  add('visitDesk','Return to the register',{hours:0},()=>leave(q))
  if(!v){
    for(const [i,t] of nights.entries())add('dinner'+i,t.name+' · '+folk[t.guest].name,{group:'Return invitations',hours:0,hint:q.sittings?.[i]?'Read again.':q.answers?.[i]?'Come back for the second sitting.':'Accept the invitation.',disabled:q.done.includes(t.guest)?'':'Keep the promise to '+folk[t.guest].name+' · '+roadsName(t.guest)},()=>{q.night=i})
    return
  }
  add('moreVisits','Read the other invitations',{hours:0},()=>{q.night=-1})
  if(q.sittings?.[n])return
  if(!q.answers?.[n]){
    for(const [i,[label,text]] of v.options.entries())add('dinnerAnswer'+i,label,{hours:2,hint:'Choose how the visit goes. You can return alone or with company.'},()=>{
      ;(q.answers??={})[n]=i+1
      c.log(text)
    })
    return
  }
  const together=f.away&&(v.who===f.away||v.who==='T')
  function finish(duty){
    ;(q.sittings??={})[n]=duty?1:2
    c.xp(v.skill,2)
    c.log(duty?v.reply:v.note)
    if(duty){
      q.goodwill++
      if(together){
        f.jobs=0;f.unpaid=false;f.care=(f.care||0)+1
        c.log('You have taken your share of the work with '+people[f.away]+'.')
      }
    }else c.give(v.give,3)
    if(together){
      const line=v.who==='J'&&!c.done('pair:swim')?v.ashore:v.together
      c.log((f.friend?'Your friend waits till you are quite alone. ':f.home?'On your way home together. ':f.road?'Before the next mile. ':'')+line)
    }
    if(Object.keys(q.sittings).length===4){
      c.give('pairKey');c.mark('returns','Sat down as a guest of Saltwich')
      c.log('The porter gives you the key to the guest cupboard. Once a day at the steps, restock from whatever they’ve left you.')
    }
  }
  add('dinnerDuty',v.help,{hours:4,hint:'One introduction.'+(together?' Count a shared shift with '+people[f.away]+'.':'')},()=>finish(true))
  add('dinnerGoods',v.reward,{hours:2,hint:'Receive three '+c.item(v.give).name+'.'},()=>finish(false))
}
const roadsName=i=>['Strand','Soap Lane','Walk','Lamp Hill'][i>>2]
export function cupboard(c,add){
  const q=c.f.chair
  if(!c.has('pairKey')||q.cupboard===c.day)return
  add('cupboard','Open the guest cupboard',{hours:0,hint:'One gift per household. Once a day.'},()=>{
    q.cupboard=c.day
    for(const v of nights)c.give(v.give)
    c.log('Fresh bread, writing ink, a length of rope and a fish still twitching in the basket. Underneath them, a piece of paper that says PLEASE SHUT THE DOOR.')
  })
}
