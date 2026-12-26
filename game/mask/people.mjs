import {names,home,citizens,rivals,liking,open,show,free,deny,pay,income,optional,districts} from './town.mjs'

// Notes name a second household that can be approached without a lift pass.
// The first solution of each case buys an annuity for the petitioner. The second
// makes their vote yours, sometimes at somebody else's expense.
const stories=[
 ['The midnight starch',
  '“The white shirts go in at sundown. The black shirts come out at dawn. Nobody will own up to wearing them. One of these days they’ll carry me away for knowing.”',
  'A toast list in the pocket of a black shirt. Twelve names. The thirteenth, added in milk, is yours.',
  6,'Vell sorts the shirts by smell. “Lye for the empty chair. That’s your one. They’ve been looking for a scapegoat all spring.”',
  'Sell a permanent stain','Min sews an ink sac into every collar. The shirts carry the name of their owner for life. A man who paid for six dies famous under two of them.',
  'Hold a public washing','In the glare of three dozen cameras the shirts shrink to the size of handkerchiefs. Min makes you a pocket square out of yours. The thirteenth name goes up the chimney.'],
 ['The lion’s share',
  '“The court will pay handsomely for the old beast. For the skin, you understand. They believe it died of mortification the day I lost the throne.”',
  'A black and white photograph of a lion in a cot. Its hind legs have been fitted with wheels.',
  3,'Iola takes you to the school yard. Children run giggling through a hoop. The old beast holds it patiently between its paws.',
  'Exhibit the royal portrait','Gus poses on the lion’s back by special permission. The picture on the coins is replaced on the spot. A pension follows the old beast wherever it goes.',
  'Change the history lesson','On the new page the lion stands with one foot on a prince. The children take the part of Gus in equal numbers, rolling around the yard squealing with fright.'],
 ['A hole in the bottom',
  '“I’ll pay my brother for the damage. I only meant to ruin the furniture. Now all the water in our end of town goes straight through it, even when you put it in the kettle.”',
  'The neighbour plays a fiddle under the leaks. Each drop joins in, a little sharp.',
  9,'Pim nods thoughtfully. “An ordinary cloud can remember a downpour for a year and a day. This one’s outlived the whole sky it was born in.”',
  'Sell him a travelling shower','Chack puts a handle on the leak. You hear the fiddle going up the street to a wedding in the Mirror. The brother’s new chairs are of wicker.',
  'Wake the river under the Well','You widen the hole with an awl. A river rushes up from the cellar and carries off an empty house, a picture of a house and all the family grievances.'],
 ['The scholarship boy',
  '“I sent a lad up to the Mile to learn double entry. A fine pupil. His father heard from him twice a week. What came home on Friday was a pair of fire dogs.”',
  'Two black bookends on the sill. In the firelight the dogs pant a little, out of time with one another.',
  11,'“A small error,” Osric says. “They entered him under assets and liabilities both. We can enter the dogs under corrections. It will cost you the boy’s degree.”',
  'Keep both boys in school','Iola fits a pair of spectacles on each hound. At the end of term one takes a post at the Exchange and employs the other to sniff out bad paper.',
  'Erase the whole account','One boy steps out of the hearth. He wants a bath and fifty years clear of figures. He takes to the stage, where he can play his own brother to perfection.'],
 ['Wanted, one aunt',
  '“A little old lady left me her estate on Tuesday. Comes with a condition. I have to throw her ninetieth birthday party last Tuesday week.”',
  'The date in the invitation moves forward exactly as fast as you do.',
  7,'Aunt Crow lets you inspect the lining of her hat. There is a little Sunday in there and a whole Easter week curled up on the brim. “Oh, that man. Have him send up a sponge cake.”',
  'Buy the missing Tuesday','A hatbox comes round to the house. Button climbs in, toasts an aunt he never saw alive and steps out five minutes younger with a hundred acres of somewhere under his arm.',
  'Make him pay a visit instead','The departed lady takes tea standing on the wrong side of the door. Button is there every Thursday now. He wears a muffler to protect his ears from the chill.'],
 ['Cold water',
  '“A man comes in every night with the same copper. The bath gets a little colder. Tonight I saw a fish under the grating with a human nose.”',
  'A pay chit drawn on the baths for the sum of one man. The face on it is Teal’s.',
  2,'Chack takes the coin in her teeth. “You can taste the salt. Someone’s been running a pipe down to the sea. They’re paying for the hot water in years of his life.”',
  'Charge by the tide','Teal buys the pipe. Every evening, for an hour either side of high water, you can pick your own oysters in the changing room.',
  'Pull the plug','There is a stupendous gulp. A seal comes down the stairs wearing a ring of keys. Teal gets his first full night’s sleep in nineteen years.'],
 ['The cheapest joke',
  '“I got a letter this morning asking me to make fun of the price of bread. The letter was a loaf. I’ve spent all day picking the weevils out of the words.”',
  'A single clean sheet of paper. It goes off like a pistol when you try to write something unkind.',
  0,'Min reads over your shoulder. “Try it the other way up.” There is the name of the baker, cut into the crust with the blade of a knife.',
  'Set up a talking bakery','A woman pays for a loaf. The loaf remarks on the smallness of her change. Soon bakers all over the city are paying Vell for a word or two.',
  'Throw the loaf at the Exchange','Vell takes a running start. A clerk goes down. The market follows. Even the clerk admits it was good while it lasted.'],
 ['The short lease',
  '“A gentleman has taken a ninety-nine-year lease on the inside of my hat. The birds won’t go near it. I do believe he’s a cat.”',
  'A curl of grey wool in the land book. It turns over when you scratch its tummy.',
  4,'Button knows the name on the deed. “That’s my tutor. Vanished on a field trip to the milliner’s. He owes me three weeks of manners.”',
  'Build him a penthouse','You pin a little birdhouse to the crown. Your first glimpse of the tutor is a large paw lowering an envelope of rent. The second is a tail in a starched collar.',
  'Grant the birds the freehold','Every magpie gets a desk with a button on it. By unanimous vote, the lease becomes a licence to catch mice in the street below.'],
 ['The last course',
  '“At midnight I have to deliver a supper to the girl I was. They’ve sent the wrong address. I was never allowed anywhere near the Mile.”',
  'A photograph of the top lawn. You can just make out a child dangling from the string of a kite.',
  10,'Doctor Eel unfolds the original drawing for the city. “I remember her. They built the lawn underneath her when she refused to come down.”',
  'Sell the landing rights','A little brass plaque is installed at the point of first contact. Every incoming kite pays a penny and a photograph of the town in its youth.',
  'Let the girl fly on','Joss stands with one hand on the string until she is sure the child has eaten. Then she lets go. For a long time she makes the winding motion with her wrist.'],
 ['Summer teeth',
  '“My girls keep swallowing their milk teeth. Now there’s a mouth opening in the clouds above the orchard. It’s got a gap in exactly the right place.”',
  'When the rain comes it smells of hot toast. At eye level, one long drop stops to smile at you.',
  5,'Teal knows a dentist. The dentist is a fish. For a little salt she swims up a downpipe and taps on the roof of the sky.',
  'Buy the rights to the rain','The dentist fits a silver bridge. The clouds pick up the morning sun and flash it down into Pim’s box office. Thousands pay to see the grin.',
  'Make a gap for a new tooth','You hear the tooth come out with a sound like a cork leaving a bottle. Pim’s daughters find three pieces of silver under the orchard in the morning.'],
 ['A family of shades',
  '“My sisters live in the shadow of an apartment block. They have a little garden there and a view of the sea. The owners want another storey. It would put them under a road.”',
  'A diagram of a pear tree, with the shadows of two women sitting under the shadow of a dog.',
  8,'Joss arrives with a tray of hot supper for the sisters. Steam from the soup darkens a patch of air. Two spoonfuls vanish.',
  'Build a second orchard','You plant trees in the air halfway down. The sisters move into the comfort of a double shadow and let the old one to trippers on hot days.',
  'Cut the grand avenue short','Doctor Eel turns the plan a quarter to the right. Half the street becomes a stair. Nobody can prove that it was ever any different.'],
 ['A balanced life',
  '“My predecessor could balance the whole town in the scales. Me on one side. Everybody else on the other. I’m afraid I’ve lost a deal of weight since then.”',
  'A small tin weight engraved with the name of every man and woman that ever took an advance from the city. Your own name has space for another letter.',
  1,'Gus examines the weight. “An heirloom. They used to sew them inside the prince’s coat before a public weighing. My mother was always finding them in the wash.”',
  'Have the coat taken in','Gus does the stitching. At the next public weighing the scales fall level and all the birds in town start singing. Osric looks quite ill.',
  'Let him come down','For once the collector steps off the scales and walks home. A week later he takes a job measuring children’s feet in the market. There is a stool for him behind the counter.']
]

const benefits=[
 'Print a sign without oil.', 'At 3 trust, Gus will withdraw for a favour before he takes the lead.', 'Two spare coils of rope.', 'A private lesson in lore.',
 'An introduction to the top lawn.', 'Use of the hot baths.', 'A free press notice.', 'A discount on property improvements.',
 'An extra beat on every post route.', 'A rain pearl.', 'An unfolded shadow.', 'A note for 15 faces.'
]
export function personScene(c) {
  const f=c.f,i=f.focus,[title,ask]=stories[i]
  return names[i]+' · '+citizens[i][1]+' · '+f.pockets[i]+' faces · '+f.trust[i]+' trust · '+f.tips[i]+' confidences\n'+
    (!f.cases[i]?citizens[i][3]:f.paths[i]?stories[i][f.paths[i]===1?6:8]:title+' — '+ask+'\n'+
     (!f.proof[i]?'Visit '+names[stories[i][3]]+' at '+districts[home(f,stories[i][3])]+' or use a confidence.':'You have the evidence. Choose a settlement at 2 trust.'))
}
function result(c,i,choice) {
  const f=c.f
  f.paths[i]=choice
  liking(c,i,2)
  c.xp(choice===1?'guile':'heart',2)
  c.log(stories[i][choice===1?6:8])
  if(choice===1) {
    if(i===1) liking(c,1,1)
    if(i===2) c.give('rope',2)
    if(i===3) c.xp('lore',4)
    if(i===4) {f.fare++; c.log('A gilt invitation permits one ride to any floor.')}
    if(i===5) c.heal(c.maxHp)
    if(i===6) f.press++
    if(i===9) c.give('gem')
    if(i===10) c.give('maskShade')
    if(i===11) income(c,15)
  } else {
    const other=stories[i][3]
    liking(c,other,1)
    f.proxies[i]=1
    c.log(names[i]+' leaves a standing proxy for any motion you choose to propose.')
  }
  const n=f.paths.filter(Boolean).length
  if(n===4) c.mark('district','Settled four household affairs')
  if(n===12) {
    c.mark('names','Knows what every window looks like from inside')
    c.give('maskRoll')
    c.log('The twelve portraits line up in the roll. Nobody will look straight at the artist. They’re all looking at you.')
  }
  open(f,'')
}
export function person(c,add) {
  const f=c.f,i=f.focus,[name,trade]=citizens[i], s=stories[i],g=name+' · '+trade
  if(!f.cases[i]) add('call'+i,'Hear about '+s[0].toLowerCase(),{group:g,hint:'Open a case and earn 1 trust.'},()=>{
    f.cases[i]=1; liking(c,i,1); c.log(s[1])
  })
  for(let k=0;k<12;k++) if(stories[k][3]===i && f.cases[k] && !f.proof[k]) {
    add('witness'+k,'Ask about '+names[k],{group:g,hint:'Bring the answer back to '+names[k]+'.'},()=>{
      f.proof[k]=1; c.log(stories[k][4]); liking(c,k,1)
    })
  }
  if(f.cases[i] && !f.proof[i]) {
    if(f.tips[i]) add('listen'+i,'Put the overheard words together',{group:g,hint:'Spend 1 confidence to solve the case here.'},()=>{
      f.proof[i]=1; f.tips[i]--; c.log(s[2]+' '+s[4])
    })
    if(c.rank('guile')>=4 || optional(c,'heistPardon') || c.done('library:editor'))
      add('research'+i,'Search the court rolls',{hours:3,cost:{ink:1},group:g,hint:'Find evidence here.'},()=>{
        f.proof[i]=1; c.log(s[2]+' '+s[4])
      })
  }
  if(f.proof[i] && !f.paths[i]) for(const choice of [1,2]) {
    add('resolve'+i+'_'+choice,s[choice===1?5:7],{group:'Settle the case',disabled:f.trust[i]<2?'Needs 2 trust':'',
      hint:choice===1?'Permanent +2 earnings per quarter. '+benefits[i]:'Permanent support in council. +1 trust with '+names[s[3]]+'.'},()=>result(c,i,choice))
  }
  const once=f.asked[i]===f.season+1?'Already settled up this quarter':''
  add('dine'+i,'Pay for supper with '+name,{group:'Terms',disabled:once||deny(f,3),hint:'Give 3 faces for 1 trust. Choose supper, provisions or a share of the purse once per quarter.'},()=>{
    pay(f,3,i); f.asked[i]=f.season+1; liking(c,i,1)
    c.log(name+' puts the money away, then takes you up to the roof to eat out of a tin.')
  })
  add('help'+i,'Bring provisions',{group:'Terms',cost:{bread:1,fish:1},disabled:once,hint:'Earn 2 trust. Give up supper and a share of the purse here this quarter.'},()=>{
    f.asked[i]=f.season+1; liking(c,i,2); c.log('You stay for the washing up. There is a chair for you in the kitchen now.')
  })
  if(f.trust[i]>=2 || f.tips[i]) add('extract'+i,'Ask for a share of the purse',{group:'Terms',disabled:once||(!f.pockets[i]?'Empty purse':''),
    hint:'Take up to 7 faces. Lose 2 trust and a confidence if held. A rival will remember.'},()=>{
    const amount=Math.min(7,f.pockets[i]); income(c,amount); f.pockets[i]-=amount
    f.asked[i]=f.season+1; f.tips[i]=Math.max(0,f.tips[i]-1); liking(c,i,-2)
    if(rivals.includes(i)) f.rifts[rivals.indexOf(i)]++
    c.log(name+' counts out '+amount+' faces. “This is the last time you tell me I owe you something.”')
  })
  if(!f.loans[i] && f.permits[2]) add('lend'+i,'Advance eight faces',{group:'Terms',disabled:deny(f,8),hint:'Collect 11 on rent night after wages and rent. Arrears cost trust.'},()=>{
    pay(f,8,i); f.loans[i]=11; c.log('You fold a little dog out of the paper and set it to follow '+name+' home.')
  })
  if(f.loans[i]) add('forgive'+i,'Call off the paper dog',{group:'Terms',hint:'Cancel '+f.loans[i]+' faces of debt. Gain 2 trust.'},()=>{
    f.loans[i]=0; liking(c,i,2); c.log('For a moment the dog worries your sleeve. Then it goes back to being paper.')
  })
}

// A supper is a ring, including the pair at the ends. Each wants one other
// guest close. Adjacent former business partners do not get along.
const like=[3,5,8,9,1,2,0,4,10,6,11,7]
const avoid=[7,4,9,11,1,8,10,0,5,2,6,3]
function evaluate(f,list,k) {
  const i=list[k], near=[list[(k+list.length-1)%list.length],list[(k+1)%list.length]]
  return Number(near.includes(like[i]))*2-Number(near.includes(avoid[i]))*2+
    Number(near.some(j=>Math.abs(home(f,j)-home(f,i))>=3))
}
export function supperScene(c) {
  const f=c.f,list=f.saloon
  return 'Seat six at a round table. First and last will sit together. A desired neighbour earns 2 trust, a feud loses 2. Sitting next to someone three or more floors away earns 1. A net +7 wins a gilt lift pass.\n'+
    (list.length?list.map((i,k)=>names[i]+(list.length===6?' ('+evaluate(f,list,k)+')':'')).join(' → '):'Empty table.')
}
export function supper(c,add) {
  const f=c.f, list=f.saloon
  if(list.length<6) for(let i=0;i<12;i++) if(!list.includes(i)) {
    add('seat'+i,names[i]+' · floor '+home(f,i),{...free,group:i<6?'One side of town':'The other side',
      hint:'Near '+names[like[i]]+' · avoid '+names[avoid[i]]},()=>list.push(i))
  }
  if(list.length) add('unseat','Take back the last card',{...free,group:'Table'},()=>list.pop())
  if(list.length===6) {
    const bill=f.press || c.done('feast:host')?0:6
    add('toast','Serve the supper · '+bill+'f',{group:'Table',disabled:deny(f,bill),hours:3,hint:'One supper each quarter. Each guest takes a face home.'},()=>{
      pay(f,bill); if(f.press) f.press--
      let tally=0
      list.forEach((i,k)=>{
        const score=evaluate(f,list,k)
        liking(c,i,score); tally+=score; f.pockets[i]++
      })
      f.invited=list; f.saloon=null
      if(tally>=7) {
        c.mark('host','Sent six guests home in good humour')
        c.log('Halfway through the soup the footmen begin to smile. By the end of supper the footmen are sitting down. The company subscribes for a gilt lift pass.')
        f.fare++; c.xp('heart',3)
      } else c.log(tally<0?'A bread roll breaks the clock. Nobody sees it go.':'Some talk too much, others barely at all. The desserts arrive intact.')
      open(f,'')
    })
  }
}
