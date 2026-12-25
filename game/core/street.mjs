// Sight and hearsay in Brackenford. Past is fixed, a trade comes and
// goes, reputation outlives both. A player's local name is never an ID.
export const room='coreBoar'
export const clubNames={mouth:'Great Mouth',kiss:'Master of Kisses',tun:'Keeper of the Tap'}
export const nickname=c=>c.state.flags.core?.supper?.alias||c.name
export const seat=c=>c.state.flags.core?.supper?.seat||''
export const pastLife={
  siege:{
    expectation:'mouth',
    inn:'Fat hissing in a pan, a door on either side of the room, a man asleep with his boots still on. You have had worse billets. From under the floor comes the obscene counting rhyme of the men who held the east wall.',
    work:'Beck brings both fists down in the dough. There it is, the winter drum. You get the rhythm off the table with one hard slap across it. Across the bench a tall woman answers with the heel of her hand. “Where were you when the east wall went?”',
    reply:'Tell her which side held',
    say:'“Both of course,” says the tall woman. “One side each.” Her name is Sib. She was in the other army. She peels the salt paper off a fat strip of herring and makes you a present of it. “You’re the bastard who pinched our dinner.”',
    prize:'coreCure',
    buyer:'Nan takes a look at the way you lay your money in a line and sweeps the lot into a heap. “I don’t have a drum to beat before I give the change.”',
    guest:'Sib gets up off the bench. “Found you a seat with a wall behind it. Same as mine.”',
  },
  field:{
    expectation:'mouth',
    inn:'The fire is laid with good apple. There is a tub of salted butter by the range big enough to put a baby in. Downstairs a crowd is shouting for the pie to be taken away, on the grounds that the man inside it is still hungry.',
    work:'A plump little hen steps through the flour on the floor. The cook sweeps a handful of perfectly good grain into the yard after it. Someone makes a barking sound. It takes a moment to realise that it was you.',
    reply:'Demand the sweepings',
    say:'“Take them,” says the cook, visibly irritated. You take the whole tub. There is enough clean grain under the crust to put a shine on your face. When the cook sees what you have saved he goes red to the roots of his hair.',
    prize:'coreMalt',
    buyer:'Nan has caught you looking into the bin under her counter. “Anything black goes straight to the pigs. Look at the bottom of the sack if you like.” She means it. She cuts the stitching with her thumbnail.',
    guest:'The smell stops you at the bottom of the stair. Butter, burnt black sugar, a hog roasting for twenty people. You want enough that for once you won’t have to work out how many pieces there are.',
  },
  court:{
    expectation:'kiss',
    inn:'Someone downstairs has been singing the part of the wedding service that gets left out when the parents pay for it. On the table by your elbow a woman has set out two cups and a hammer.',
    work:'It starts on the last line of a work song. A voice at the other end of the bench pitches the harmony exactly where you used to come in. You smell the orange peel on the wedding floor. The next word is an oath. Everyone looks to you.',
    reply:'Give the obscene response',
    say:'You give it everything. Tessa Pike, who sang the other part, gets quite helpless with laughter. “God, how that would have gone down in the chapel!” She gives you the sweet end of the comb, still warm under its cloth.',
    prize:'coreHoney',
    buyer:'“I knew that voice before I saw you,” says Nan. “I still have a piece of that wedding cake in the top drawer. Could put a nail in with it now.”',
    guest:'A great bellow from the long table. “We have the singer!” Someone is making vigorous cutting motions across their throat with the edge of a hand. “Don’t do the vows!”',
  },
  chart:{
    expectation:'kiss',
    inn:'From a first-floor window the great river Orr fits perfectly into the neck of an empty bottle. You know the river from the book. The room below you, where a woman is offering a wager on how far she can spit, has never appeared on any map.',
    work:'There are twelve incisions in the crust of the long loaf. You catch the shape of a road in them. A woman waiting for her bread tells you to turn it upside down. “There’s my house, you see? The lane by the big blister.”',
    reply:'Ask her to show you where you are',
    say:'“Just here.” She bites a hole in the loaf. “Every road I ever wanted starts at a mouth.” She is Tessa Pike and she has been drawing on paper all day to get two people to the same place at different times.',
    prize:'coreMap',
    buyer:'Nan leans both elbows on the counter. “You tell me. If the earth is round, why have I got three borders and the man on my left only one?”',
    guest:'A naked shoulder, a quarter of a river, a great fresh scar. The man with his shirt off is showing a road drawn on his back. Everyone wants to know where it goes under his belt.',
  },
  mill:{
    expectation:'tun',
    inn:'The pump handle is going like a piston in a mill race. Between every pair of strokes comes a second jerk up through the floor. Somebody is drawing twice as much drink as the man at the bar is selling.',
    work:'The cradle under the kneading trough is loose. Beck tells you to leave it alone. “When that leg jogs, a rope pulls in the cellar. They’ll be here in a minute.” The door flies open on a woman carrying a keg against her hip.',
    reply:'Follow the rope down',
    say:'The keg woman, Croft, gives you a candle and a good view of a valve you suspect your old master would have pawned his one good hand to see. “The bed upstairs opens it,” she says. “Some nights I can’t get the damned thing to shut.”',
    prize:'coreHead',
    buyer:'“You’re the one who wouldn’t take his money.” Nan’s fingers sort your change without a wasted movement. “Always did wonder what a person like that would spend.”',
    guest:'You can see the horn of the valve bobbing each time the upstairs bed goes over a knot in the floorboards. Croft at the tap sees you seeing it. She gives you a prodigious wink.',
  },
  cell:{
    expectation:'tun',
    inn:'A great many people have had to learn what a beating sounds like. You can tell, by the lack of any interval for breath, that the noise downstairs is the thumping of empty tankards on wood. A voice is calling for a clerk.',
    work:'There is a bill under the breadboard with a red mark across the bottom. You used to make just that mark on a debtor’s goods. Beck hasn’t noticed you reading upside down. The man at the stove has.',
    reply:'Read the fine print out loud',
    say:'“We owe a bath of beer to the Crown,” you say. “No mention of who gets in first.” The man at the stove turns round. You have heard his heart through a coat. “Sit down,” he says. “I’ve wanted to see what you look like for a long time.”',
    prize:'coreWax',
    buyer:'“I was there,” says Nan. “I didn’t throw anything.” She stops counting. For once it is a minute before she can think of anything else to say.',
    guest:'The man who covered your face is standing at the tap. This time you see his own. One eyebrow broken by a scar. A pair of extraordinary eyes, the colour of hot tea. He lifts a hand but leaves the first move to you.',
  },
}
export function appearance(c) {
  const attire=Object.values(c.state.gear||{}).filter(Boolean).map(k=>c.items[k]).filter(Boolean)
  if (c.fame>=30) return 'known'
  if (attire.some(i=>i.tags.includes('luxury')||i.tags.includes('jewel')||i.tags.includes('gold'))) return 'fine'
  if (c.wears('pathHelm')||c.trait('might')>=3) return 'hard'
  if (c.wears('pathCoat')||c.trait('stealth')>=2) return 'quiet'
  if (attire.some(i=>i.tags.includes('tool'))) return 'hand'
  if (c.count('coin')>=70) return 'rich'
  return ''
}
export function welcome(c) {
  const p=appearance(c)
  if (p==='known') return 'You get as far as the first step before a cry of “'+c.name+'!” goes up. People stand on the benches for a better look.'
  return ({
    fine:'A man near the door takes your wrist for a better look at the jewellery. “Upstairs for a private supper?” His friend elbows him aside. “Down here for a public one.”',
    quiet:'There are six people in the room whom the landlord hasn’t counted. Two move up to make room for you.',
    hard:'The first man to lay eyes on you sits down hurriedly. The second wants to wrestle.',
    rich:'The coins knock together as you walk down. Every head in the room comes round. You sound like the end of a long week.',
    hand:'A man with two thumbs on one hand offers you a drink if you can mend his stool. He is still sitting on the pieces.',
  })[p]||pastLife[c.past]?.guest||'Cider running over the rim of a shoe. A hat going round for a woman who has bet she can eat a whole head of garlic. A dog asleep on a perfectly good coat.'
}
const publicFaces={
  mouth:['They have brought out the big plate for you. It has to come sideways through the door.','Beck’s apprentice counts the loaves with one eye on you. A child on the well calls out, “How many can you eat NOW?”','Nan still has a tooth mark in the corner of her butcher’s block. She claims it was yours and charges a penny to inspect it.'],
  kiss:['Someone has written your eating name in red under the arch. There is a second name next to it, badly smudged.','A group of women coming up the road has known you longer than you have known them. Two whistle. A third tells you exactly what she thinks of your conduct.','Nan is selling little red ribbons under your name. She says you can have a share when you learn to make them.'],
  tun:['The man at the bar shows you a particular stretch of wall that has just sprung an excellent leak.','A cart of empty barrels has drawn up at the well. The driver invites you to count them. You know better than to do that in public.','A lad in an excise coat is inspecting everybody’s luggage with an elaborate pretence of having no interest in yours.'],
}
export function streetScene(c) {
  const f=c.f.supper,i=['inn','green','market'].indexOf(c.at)
  if (i<0) return
  if (f.won) return nickname(c)+' · '+clubNames[f.seat]+'. '+publicFaces[f.seat][i]
  if (c.at==='inn'&&c.past&&!f.alias) return pastLife[c.past]?.inn
  if (c.at==='inn'&&f.seat) return 'Under the stairs somebody is shouting for '+nickname(c)+'.'
  if (c.at==='green'&&f.offer) return 'A face from another life is waiting for you at Beck’s oven.'
}

// Each newly practised calling can leave one concrete mark on a familiar
// job. The shift or purchase itself is unchanged, including its time.
const contacts={
  ward:['ore','coreNail','The man on the scale has the habit of a shield wall, turning one shoulder to give you room behind him. He tells you which pile the foreman has already paid for.'],
  wolf:['oil','coreCake','The mule is in harness backwards. When you step up to right it she puts the whole weight of her chin on you. You have a friend on the pass and a little something to feed her with.'],
  edge:['forge','coreSteel','The smith wants to try the edge on a hanging string. You insist on a second string a hand behind the first. He gives you the test piece to take away.'],
  folio:['herb','corePaper','You lay the leaves between wet pages as you once laid out a book for copying. The pressure keeps the stems straight. The paper dries to a green finer than anything on the market.'],
  oracle:['fish','coreEel','The bones were right about the quiet place under the third step. The eel is big enough to go twice round the pot.'],
  glass:['salt','corePearl','A cloud goes over and the whole beach turns the colour of old milk. You find a perfect drop of glass where the light comes back first.'],
  waste:['spin','coreTow','The women want to know what you would take for the sweepings. You name a figure so high they make you collect every last fibre yourself.'],
  join:['wood','coreBoard','What the woodman has called a split you recognise as two perfectly good edges. You take out the long board before anybody can stand on it.'],
  clock:['smelt','coreHead','The chime in a cooling bar is a little clock. The smith asks you to wait for the last of the sound, then hands you the piece he has been keeping under his apron.'],
  palm:['buy:cloth','coreDye','Your fingers reach instinctively for the fold in the cloth. Two fingers are already in it. Nan lets go first. “Go on. I might as well give it to you.”'],
  barter:['buy:oil','coreLamp','You turn the flask upside down in front of Nan and wait until she can see how far the sediment has crept. “Buy the one you came for,” she says. “I’ll put a clear one in.”'],
  salt:['buy:salt','coreFlake','The wrapping comes off at a touch. Underneath is the paper used on the night boats. You and Nan have a short conversation about the difference between declared weight and actual weight.'],
  field:['wood','coreHoney','A drift of torn wings under the lowest branch. Where the storm broke the tree you find a comb so full it runs all the way down your sleeve.'],
  bear:['bake','coreRusk','You recognise the stone jar behind the wall by the sound of the draught. The last winter stock. Beck asks you to try a biscuit to see how it keeps.'],
  ford:['fish','coreMap','You recognise the old channel from the way the foam hangs still above it. The pilot pays for the correction with a copy of his new chart.'],
  hand:['spin','coreSheet','When you hold the length up to the light the woman at the counter sees what you are looking for. She takes out the cloth she sets aside for the visiting bag.'],
  house:['bake','coreHare','At the sight of you Beck sets a second place at the table. “I expect somebody or other will have followed you home.”'],
  oath:['buy:ink','coreWax','Nan breaks a little seal with her nail. “Now you’ve seen me give you a full horn. Remember it when somebody asks.”'],
}
export function contactHint(c,id) {
  const r=contacts[c.job],f=c.f.supper
  const extra=r&&r[0]===id&&!f.jobs.includes(c.job)?' A contact offers '+c.item(r[1]).name+' once.':''
  return extra+(c.past&&!f.oven&&id==='bake'?' Someone at the oven will recognise you.':'')
}
export function recognition(c,a) {
  const f=c.f.supper,p=pastLife[c.past]
  if (p&&a.id==='bake'&&!f.oven) {
    f.oven=true
    f.offer=true
    c.log(p.work)
  }
  if (p&&!f.nan&&(a.id.startsWith('sell:')||a.id.startsWith('buy:'))) {
    f.nan=true
    c.log(p.buyer)
  }
  const r=contacts[c.job]
  if (r&&r[0]===a.id&&!f.jobs.includes(c.job)) {
    f.jobs.push(c.job)
    c.give(r[1])
    c.log(r[2]+' You keep '+c.item(r[1]).name.toLowerCase()+'.')
  }
  if (f.won&&f.extra!==c.day) {
    let item=''
    if (f.seat==='mouth'&&(a.id==='bake'||a.id==='fish')) item=a.id==='fish'?'coreBream':'coreHare'
    if (f.seat==='kiss'&&(a.id==='spin'||a.id==='herb')) item=a.id==='spin'?'coreSheet':'coreDye'
    if (f.seat==='tun'&&(a.id==='oil'||a.id==='salt')) item=a.id==='oil'?'coreLamp':'coreFlake'
    if (item) {
      f.extra=c.day
      c.give(item)
      c.log('“For '+nickname(c)+'!” The call goes the length of the works and back. Your share today is '+c.item(item).name.toLowerCase()+'.')
    }
  }
}
export function contactsAt(c,add) {
  const f=c.f.supper,p=pastLife[c.past]
  if (c.at==='green'&&f.offer&&p) add('boar:past',p.reply,{group:'At Beck’s oven',hint:'Take up the thread of your old life. Earn a place at the supper under the Fox and Firkin.'},()=>{
    f.offer=false
    f.known=true
    c.give(p.prize)
    c.log(p.say+' You keep '+c.item(p.prize).name.toLowerCase()+'. There is a space for you downstairs at the Red Boar.')
  })
}
