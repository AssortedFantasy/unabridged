// Initial access is evaluated at the interview, not held from character creation.
// An offered escort is deposited into the existing protection list immediately.
// Once an interview has happened, its manner is part of the permanent notebook.
const contacts={
  bath:[
    'field','house','library:nursery',
    'Nell pulls a wad of clean card from under the cistern. Addresses of houses that have agreed to take her in. “I know your kind. When the ground goes rotten under your feet the man at the big house comes by and offers you a penny for a week in his own bloody fields. I’ll take my chances with the other women.”',
    'Nell orders the boys to get out. She snatches the door back off its peg. On the wood someone has cut a crude version of your face with little needles for teeth. She gives you one name you need to hear. “If it goes bad for me, you can tell her where I am.”'
  ],
  bell:[
    'mill','join','fen:compact',
    'Gin knows the way a person with a long part of the body missing sets a tool against the good side. He gets you to hold the far end of a broken crank while he tells you where the men from the pipe have agreed to hide him. “The bastards will be wanting a head on a pole. I’d like to think I could find them a better specimen than my own.”',
    'Gin won’t come up from the pipes for you. The advantage to a man with his mouth against the metal is that he can give you a blinding pain in one ear, so intense that you have to put your head on your knees, just by striking the other end. He does it twice before he speaks.'
  ],
  eye:[
    'chart','glass','archive:pit',
    '“Which one of us do you suppose they’ll have up for this?” Moss has a flat parcel tied to the small of her back under her skirt. In it the testimonials that will get her out through the survey stations even with the bank’s hounds on her. There’s an empty flap for one of yours if the work should come back on you.',
    'Moss puts a steel tip on her stick and tells you how close you may come without having it driven through the instep of your boot. She is willing to give her account in exchange for the pleasure of naming you as an example to the first year of the school. “On what can happen to the thinking part of a person who has had a taste of power.”'
  ],
  clerk:[
    'cell','palm','gaol:reform',
    'Pavo puts his hands up on the other side of the hole and pulls himself through it feet first. “We had it figured out on the night they took the first of us up and put that big grey horse in front of the gate to push the women back. I could be clean away in an hour. Would you touch them for me? The bloody directors. I’d like one good blow, right in the purse.”',
    '“Let me through. I’ve got nothing for you.” The wife of a man from the loans office has been offered money for a name to run in a newspaper. Pavo says he has been told it was you. A week’s worth of deliveries to different doors finally brings him round.'
  ],
  visitor:[
    'court','oath','archive:bank',
    'Three of the women along the curtain have given the signal for looking out the other way. “I thought you would know,” Dill says. “When I got married I was a long time between the words and the hand coming down on mine. You’d think I could have got out in that interval. I can now.”',
    'Dill has brought another one of the visitors to carry a second copy of her statement. “You would have had me for nothing,” she says. “I used to buy the paper when I was in town. I want the public to know who had the use of my words.”'
  ],
  kin:[
    'field','ford','sail:accord',
    'Lu has spent her last year off the water putting a couple of ropes up from the mud to a trap in the floor of the Exchange. As she explains the arrangement it becomes clear that she expects to escape with as much of the property of the Exchange as she can comfortably get into her boat.',
    'In the game of bones going on in a quiet corner you can see the piece that bears your name. Half the boat people still on the steps have a small bet on what will happen to the first fool to get within striking distance of you. Lu stays fully five feet away.'
  ],
  aide:[
    'siege','ward','host:peace',
    'The old coxswain has never had to go into a new place by himself. There’s a man in each of the seven stairways of Lorn who will give him a bed and a set of clothes. He offers you a pull at the flask under the chair. “If you believe I would leave the Captain to a gang of profiteers you had better have a long drink.”',
    '“My people have had their fair share of photographs in your sort of publication.” He stands you out in the rain until a guard goes by, shows considerable interest in you and starts to get down off his horse. Then and only then he pulls you inside by the ear.'
  ],
  partner:[
    'mill','folio','archive:visitreporter',
    'Elver puts her hand flat on the worn surface of the plate. “One day in my first year I put this on the wrong way round and took a beating in front of all the lads. I’ve kept the proof I ran off that day. We could put it up in the gallery at a good price and I’d have my fare and a bit to live on.”',
    '“I suppose you’d like a photograph of me with my hand on the thing.” You can’t remember having been so afraid of anybody. Elver holds out a plate of pitted metal. “Learn your trade. You could have the name of every man you want under your hand and still have to come begging to an old bitch like me to find out whose they are.”'
  ]
}
const poisoned=c=>c.done('archive:blood')||c.done('archive:dealer')||c.done('press:butcher')||c.done('library:private')||c.done('spy:reward')
export function approach(c,k){
  if(!contacts[k])return ''
  const [past,job,deed,good,bad]=contacts[k],cause=poisoned(c)
  const committee=c.state.flags.speech
  const witness=c.f.burn.some(id=>!c.f.mended.includes(id))||committee?.exposed.some((v,i)=>v&&!committee.fixed[i])
  if((cause||witness)&&!c.done(deed))return {mode:'against',hours:3,words:bad,hint:(witness?'A witness you named still needs help.':'They know your work.')+' Three hours to win a hearing.'}
  if(c.past===past||c.job===job||c.done(deed))return {mode:'ally',hours:0,words:good,hint:'A tie of experience. Immediate access and free protection.'}
  return ''
}
const origin={
  siege:['Elver notices the easy motion with which you fling a heavy shutter up on its hook. “If you’re expecting a good word out of me about the men who come back from a war and train the others to use their weapons against a picket line, you’ll have a long wait. If you’re expecting a wage, get yourself a better set of boots and a horse.”','The old rescue officers give you an introduction to the ordnance office. Ord’s papers are available in no time.'],
  chart:['“You know what a mile is.” Elver sets a piece of lead of the appropriate length under the map on the wall. “Every morning we go a mile further. If we had somebody knew how to plan a run, we could go right through the night to Lorn.”','A second handcart at the boundary. Door-to-door deliveries cost one coin.'],
  mill:['The dirty ends of a long piece of canvas have to pass one another at the root of the drive. You put a hand down to tighten the part the fitter missed. “For the love of Christ will you take this over?” Elver calls above the crash. “You’re the first one that’s given that a thought in all the time I’ve stood here.”','Take two horns of ink left by the last owner.'],
  cell:['The print shop has a scorch high up on the lintel where a line was fixed during a public punishment. Elver gives the spot a quick look before she offers you the lease. “I have a photograph of the men who did the job. I’d rather put out a picture of you standing here, with the sign up over your head.”','Workers who have felt a lash give you an extra point of trust.'],
  field:['One of the hawkers coming in with an unsold bundle smells of the muddy ditch that runs down the side of a field laid waste by rain. “Fifteen of us here,” he tells you. “We used to work on one bloody farm. You will find we have an objection to losing the roof over our heads, if that was at all in your plans.”','A place in the hawkers’ boarding house lets you shelter a source for three coin.'],
  court:['A girl learning to sell the paper has got herself to the point where she can barely produce a coarse shout without coughing. You take her through the long breathing exercise you used to get the high note in the last part of a marriage. Elver beckons you in. “Care to see what they’ve got her shouting?”','Trained calls bring another two coin on each run with a dispatch.']
}
export function greet(c){
  if(c.done('archive:blood'))return 'A row of backs hunched at work. You’re known here. Someone has set a price on the name of the person who put the names of the Nine into circulation. Your name is still on the sign over the doorway, perfectly spelled.'
  if(c.done('library:private'))return 'The forewoman has made a study of your work for Tib. She has all six public letters by the short edge. “Which one of these people came to you asking to be sold?”'
  return origin[c.past]?.[0]||''
}
export function arrival(c){
  if(c.done('archive:blood')||c.done('library:private')){
    c.f.trust=0
    c.log('You start with no trust. The proprietor has thrown in a small consideration for taking the business off her hands. Twelve coin in exchange for the permanent pleasure of never seeing you again.')
    c.give('coin',12)
  }else if(origin[c.past]){
    c.log(origin[c.past][1])
    if(c.past==='cell')c.f.trust++
    if(c.past==='mill')c.give('ink',2)
  }
}
// A ruler’s private thanks. The same political outcome has a different
// beneficiary if you own the means of reporting it.
export function spoils(c,commune){
  const f=c.f
  if(f.hatred>=3||c.done('archive:blood')){
    const bonus=f.warEnd==='empire'?70:35
    c.give('coin',bonus)
    c.mark('client','Took a secret payment as the new government came in')
    c.log((commune?'The chair is in bits on the floor when they hand it over. Five shares of hush money in five different bags. They had to agree on something before they got to the carpentry.':
      f.vote>0?'A long, dirty thumb slides under the rim of the bag and pulls it up to show you the full weight of the money. Ord bites the side of his lip. “I have meant to buy this much silence since the night of the wreck. For what you have done already, I despise you from the bottom of the sea.”':
      'Vetch leans against you for a photograph. “I once brought a man his front teeth in the palm of my hand to get a picture he had of my mother off the board outside the theatre. I suppose you know the price of a full set of teeth. I think you’ll find the purse adequate.”')+
      '\n\n'+bonus+' coin in an account you need never print.')
  }else if(c.done('press:record')){
    c.give('pressGlass')
    c.log('A man with a brutal crease across the side of his face is waiting outside. “You’ve made some expensive enemies. There’s good eating for a time in that story of yours. I’d keep an eye on what’s coming up the street tonight.” He presses a little mirror into your hand. It shows the back of the head of the last person to have touched you in anger.')
  }else if(c.past==='siege'&&f.vote>0&&!commune){
    c.give('iron',3)
    c.log('The company you wrote about has received the order to disperse. You get to the old armourer before the rest of them do and take a last share of the scrap. The iron is cold and heavy. You know what the next month will be like for the people outside.')
  }else if(c.past==='field'&&f.vote<0&&!commune){
    c.give('coin',9)
    c.log('“I know the price of a bad year.” Vetch presses nine coin into your hands under the flag. The new government have made a rough calculation of the price of having been driven off the land. This is the down payment.')
  }
}
