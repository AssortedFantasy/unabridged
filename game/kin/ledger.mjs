// Mere's missing round is recoverable without a single public case file.
// The five dispatches describe one journey. Any three open the archive,
// later witnesses can still be sought until the route is walked.
import {homes,people} from './people.mjs'
import {aided,caseActions,count,houseScene,grant,ease,goodwill,place} from './care.mjs'
import {district} from './round.mjs'

export const office='kinPost',council='kinRound',archive='kinDoor'
export const evidence=[
  {
    id:'green',noun:'The slate',label:'Ask the children about Mere',
    story:'The little knight with the saucepan knows exactly who you mean. “She used to come here early and put a sun on the slate. We had to rub it off when she got home safe. We’re still waiting.” There is a white disc on the slate that the rain has never washed off.',
    echo:'Kit keeps a second slate nowadays, for letters to her mother. In her small fierce hand she has added “COME BACK” to the first.',
    clue:'The slate was her first stop. From the green she went to buy a buckle.',
  },
  {
    id:'market',noun:'The buckle',label:'Ask Nan about a broken clasp',
    story:'Nan Crow has a bag full of little clasps, each made to the same curious design. “The doctor would wear one out in a day. Look at them close. Those are roads, folded into the metal. I sold her the last one just as the bell struck six.”',
    clue:'The baker delivered the buckle to the surgery after Mere left the green and before she picked up the proof.',
  },
  {
    id:'kinPress',noun:'The proof',label:'Compare the last edition',
    story:'In the bottom drawer of the type case is a proof of the old register. At the head it says HOUSEHOLD. Halfway down the column someone has crossed that out and written PERSON. The names below are set in type too small for any human hand.',
    clue:'The proof went inside the new buckle. Mere carried it to the vineyard to ask what the foreign type meant.',
  },
  {
    id:'vine',noun:'The vineyard',label:'Find the last translator',
    story:'At the seventh wall a woman is picking grapes into her apron. She reads the little letters to you in the language of the dead. “When one day is insufficient, borrow the difference from the doctor. Yes, I translated that for her. She asked me to say it twice.”',
    echo:'Wick has drawn a route past the wall on the back of an old menu. You notice a tiny account in the margin. Doctor, one supper, to be paid for next year.',
    clue:'She left the translator for the last tree in the orchard. Her instructions were already in print.',
  },
  {
    id:'orchard',noun:'The tree',label:'Look inside the hollow oak',
    story:'In a hollow by the sleeping buck a dozen travelling coats are hanging from a peg. Each has the same careful mend on one elbow. Only the size changes. The last is small enough for a child.',
    clue:'The oak was the end of the journey. Mere came straight from the vineyard.',
  },
]
const order=[0,1,2,3,4]
const named=f=>f.houses.flatMap(h=>h.files).filter(t=>t.record==='named').length
const privateCount=f=>f.houses.flatMap(h=>h.files).filter(t=>t.record==='private').length
const book=f=>f.dispatches.map(i=>evidence[i].noun+' · '+evidence[i].clue).join('\n')
const goalText=f=>[
  f.dispatches.length<3?'Find '+(3-f.dispatches.length)+' more accounts of Mere’s last round.':'',
  aided(f)<3?'Finish a call at '+(3-aided(f))+' more households.':'',
  f.turn<2?'Ring the bell '+(2-f.turn)+' more '+(f.turn?'time.':'times.'):'',
].filter(Boolean).join(' ')
export const search=f=>f.dispatches.length<3?
  'Ask about Mere at '+order.filter(i=>!f.dispatches.includes(i)).map(i=>['Brackenford Green','Cloth Market','Waxlight House','the Red Cantons','the Yearwood'][i]).join(', ')+'.':''

export function witness(c,add) {
  const f=c.f
  if (!f.search || f.unlocked) return
  const i=evidence.findIndex(e=>e.id===c.at)
  if (i<0||f.dispatches.includes(i)) return
  const e=evidence[i]
  add('trace'+i,e.label,{group:'The last round',hint:'Collect testimony about the missing doctor.'},()=>{
    f.dispatches.push(i)
    const echo=(i===0&&c.done('core:post'))||(i===3&&c.done('feast:first'))
    if (echo) f.study++
    c.xp('lore')
    c.log(e.story+(echo?' '+e.echo+' Gain a study leaf.':'')+'\n\n'+e.clue)
    if (f.dispatches.length===5) {
      c.mark('witness','Collected every account of Mere’s last journey')
      grant(f,4)
      c.log('The canton has been waiting a long time for a fifth witness. The clerk brings four funds and a letter from the widow of the man who first asked for the enquiry.')
    }
  })
}
export function enquiries(c,add) {
  const f=c.f,group='The last round'
  if (!count(f)) return
  if (!f.search) add('find','Examine the old travelling coat',{group,hint:'Trace the disappearance of Doctor Mere.'},()=>{
    f.search=true
    c.log('A long coat hangs on the nail behind the door. In one pocket are five scraps of a torn page. On the back of each is the same question. “If I fail to return, who will make the last call?”\n\nThere are marks on the scraps. School chalk from Brackenford, a brass buckle from Cloth Market, printer’s ink from Waxlight House, the stain of a red grape and the tooth of an acorn.')
  })
  else if (!f.unlocked) {
    if (f.dispatches.length) add('notes','Compare the witnesses',{group,hours:0},()=>c.log(book(f)))
    add('drawer','Open the bottom drawer',{group,disabled:goalText(f),hint:'Arrange all five stops on the doctor’s last round. You can leave and look for more testimony.'},()=>{
      c.move(archive)
      c.log('You pull the drawer out to its full length. Five little brass stops have been pushed out of order. Under the papers a stair goes down into darkness.')
    })
  } else if (!f.houses[5].files.length) add('drawer','Go to the surgery door',{group,hours:0},()=>{
    c.move(archive)
    c.log('A boot still hangs in the air on the threshold.')
  })
}
export function archiveScene(c) {
  const f=c.f
  if (!f.unlocked) return [
    'Set the five stops in travelling order. A wrong sequence can be changed without cost.',
    book(f),
    'Route · '+(f.route.map(i=>evidence[i].noun).join(' → ')||'empty'),
  ].join('\n\n')
  if (!f.houses[5].files.length) return houseScene(c,5)
  return people[5][0].options[f.retired?0:1][2]
}
export function archiveActions(c,add) {
  const f=c.f,group='The five stops'
  add('return','Climb back to the surgery',{group:'Travel',hours:0},()=>{
    c.move(office)
    c.log('The drawer slides back with a little click.')
  })
  if (f.unlocked) return caseActions(c,add,5)
  for (const i of [2,4,1,0,3]) if (!f.route.includes(i)) add('stop'+i,evidence[i].noun,{group,hours:0},()=>{
    f.route.push(i)
    c.log(evidence[i].noun+' slips into place on the brass runner.')
  })
  if (f.route.length) add('lift','Lift the last stop',{group,hours:0},()=>{
    c.log('You take out '+evidence[f.route.pop()].noun.toLowerCase()+'.')
  })
  if (f.route.length===5) add('walk','Follow the five stops',{group},()=>{
    const i=f.route.findIndex((v,j)=>v!==j)
    if (i>=0) {
      f.route.splice(i)
      c.log('The runner jams at stop '+(i+1)+'. Everything up to that point is sound. You lift out the loose stops.')
    } else {
      f.unlocked=true
      c.xp('lore',3)
      c.mark('door','Retraced Mere’s last round')
      c.log('With each brass stop you pass, a day goes by outside. At the foot of the stair there is one day left and someone has put her foot in the door to hold it for you.')
    }
  })
}

// The charter is negotiated clause by clause. Three houses must ratify
// the same text. A household with at least five trust accepts one concession.
const clauses=[
  [['Canton grant','One extra practice fund each turn.','grant'],
   ['Household circle','Trained visitors also protect the previous house.','circle']],
  [['A public book','Earn 2 study leaves and a bundle of 5 ink. Signatories choose what appears.','open'],
   ['A sealed book','Each household gains 1 trust and receives its own printing blocks.','sealed']],
  [['A fixed surgery','Gain a permanent fund of 8 now.','fixed'],
   ['A walking surgery','Gain a portable road from Brackenford Green to the practice.','walking']],
]
function ballot(f,i) {
  const h=f.houses[i]
  // Families vote on the character of their own care. Houses that have
  // not yet made enough calls follow an established local preference.
  const wish=[
    h.taught?1:i%2,
    h.files.length?Number(!h.files.some(file=>file.record==='named')):Number(i===3||i===0),
    h.files[2]?.path ?? Number(i===4||i===2),
  ]
  const agreed=wish.filter((n,j)=>f.terms[j]===n).length
  return {wish,yes:agreed>=2||h.trust>=5&&agreed===1}
}
const tally=f=>district.filter(i=>ballot(f,i).yes)
const label=(j,n)=>clauses[j][n][0]
const bill=f=>f.terms.map((n,j)=>label(j,n)).join(' · ')
const canSit=f=>!f.houses[5].files.length?'Find Doctor Mere.':f.turn<4?'Ring the bell through all four seasons.':aided(f)<5?'Finish a call at each of the five houses.':''
export function charterScene(f) {
  return [
    'Charter · '+bill(f)+'. '+tally(f).length+'/5 votes. Need three. Each house accepts two matching terms, or one at 5 trust.',
    ...district.map(i=>{
      const b=ballot(f,i)
      return place(i)+(b.yes?' ✓':' ×')+' · '+b.wish.map((n,j)=>label(j,n)).join(', ')
    }),
  ].join('\n')
}
function pass(c) {
  const f=c.f
  const [money,books,seat]=f.terms
  f.pact=clauses[0][money][2]
  f.walking=Boolean(seat)
  f.debate=false
  f.yes=tally(f)
  if (books) district.forEach(i=>goodwill(f.houses[i],1))
  else {
    f.study+=2
    c.give('ink',5)
  }
  if (!seat) grant(f,8)
  c.mark('charter','Established the Yearwood practice')
  if (f.yes.length===5) c.mark('accord','Secured every household’s vote')
  if (books) c.mark('seal','Returned the type to the people of the orchard')
  if (seat) c.mark('walking','Took the surgery on the road')
  c.log('The first vote is cast with a plum stone, the second with a twist of hemp. A brass laundry token, a piece of type and a stage penny follow. '+f.yes.length+' votes in favour.\n\n'+
    (money?'Each household takes a handle of the travelling bag and the five of them go up the road together.':'The canton’s new clerk has brought actual silver to the meeting. He counts it out in small quiet piles.')+' '+
    (books?'Each family goes home with a little box of letters. Set side by side they make an account of the year, but nobody will ever set them all side by side again.':'The first page of the public book is left blank. People who wish to sign it will come forward in their own time.')+' '+
    (seat?'On Brackenford Green, in a space vacant a moment before, there is a brightly painted door.':'In the window of the surgery someone has put a lamp that can be seen from almost every part of the valley.'))
}
export function debate(c,add) {
  const f=c.f,group='Terms of the practice'
  if (f.pact) {
    add('charter','Read the practice charter',{group,hours:0},()=>{
      c.log(bill(f)+'.\nRatified by '+f.yes.map(place).join(', ')+'.\n'+f.terms.map((n,j)=>clauses[j][n][1]).join('\n'))
    })
    return
  }
  if (!f.houses[5].files.length) return
  if (!f.debate) add('sit','Convene the five households',{group,hours:0,disabled:canSit(f),hint:'Negotiate funding, access to records and the future of the practice.'},()=>{
    f.debate=true
    c.log('Five chairs turn to face you. The practice must belong to somebody, and a travelling doctor cannot be everywhere at once. The clerk sets out three sheets of paper and a pencil with a very large rubber on the end.')
  })
  else {
    for (const [j,n] of f.terms.entries()) add('clause'+j,'Change to '+label(j,1-n).toLowerCase(),{group,hours:0,
      hint:clauses[j][1-n][1]},()=>{
      f.terms[j]=1-n
      c.log(label(j,f.terms[j])+'. '+clauses[j][f.terms[j]][1])
    })
    add('details','Read all three clauses',{group,hours:0},()=>{
      c.log(f.terms.map((n,j)=>label(j,n)+'. '+clauses[j][n][1]).join('\n')+'\n\nA trained house prefers the circle. A public signature favours an open book. The last patient in each household has a say in whether the surgery goes on the road.')
    })
    add('vote','Ratify this charter',{group,disabled:tally(f).length<3?'Need three household votes.':'',
      hint:'Binding vote. '+bill(f)+'.'},()=>pass(c))
    add('adjourn','Adjourn and keep the draft',{group,hours:0},()=>{
      f.debate=false
      c.log('The three sheets go back into the case. The five chairs turn back to the fire.')
    })
  }
}
export function longView(c,add) {
  const f=c.f,group='A year later'
  if (!f.pact||count(f)<15||f.lastPage) return
  add('gather','Hold the travelling supper',{group,hours:4,hint:'Look in on the five families after the year of changes. Receive the last gift of the practice.'},()=>{
    f.lastPage=true
    c.mark('kin','Sat down to supper with three generations of the Yearwood')
    c.give('kinTable')
    c.give('coin',30)
    const lines=[
      f.houses[0].files[0].path?'A place is laid on a sheet of paper for each of Els’s sisters. The smallest has spilled a drop of ink on the cloth.':'Els writes her sister’s name on a place card and slips it under the salt. She sits down next to Tala.',
      f.houses[1].files[2].path?'A third woman puts down her bag between the two mothers. All along the coast people have sent them things to try.':'Cas tells a very long story about the sea. Pett has heard it many times and corrects her in three places.',
      f.houses[2].files[2].path?'Every so often another plate comes through a little white door in the cloth. Bo knows where to send the empty ones.':'Bo has stitched the name of every member of the crew into the hem of the cloth. You are surprised to find your own.',
      f.houses[3].files[1].path?'Neri has to run upstairs halfway through the meal. He comes back with his hair parted on the other side.':'At the hour when the presses stop, the room is so quiet you can hear Odo and Neri passing a pencil back and forth.',
      f.houses[4].files[0].path?'From the bright spoons the understudies begin to clap. Crown takes a small step at a time into the centre of the room.':'Sil rises between the candles, puts one hand on Crown’s shoulder and gives the opening speech from The Road Home.',
      f.retired?'There is a feather at your place, black and green, from a starling. It is the first letter you have ever had from Mere.':'At the head of the table Mere and another Mere are in deep discussion. Neither of them has brought a bag.',
    ]
    c.log(lines.join('\n\n')+'\n\nWhen it is time to go they take a board from the table. The shape of every plate is in the wood. Take it out on the roads and there will always be room for you here.')
  })
}
