// The six houses run clockwise. A witch's bite can cut one of the Old Mother's
// knots. First accepted result changes the family. Wax hunts only teach mastery.
export const names=['Ash','Bell','Cross','Dock','Eel','Flour']
export const letter=i=>'ABCDEF'[i]
export const ring=n=>(n%6+6)%6
export const shift=(p,n)=>ring(p+n)
export const row=(name,at,hp)=>({name,at,hp,max:hp})
export const beast=(kind,at,hp,dir=1,delay=0)=>({kind,at,hp,dir,delay})
export const species={
  dog:{name:'Dog',steps:[1],note:'One house forward.'},
  hare:{name:'Hare',steps:[2,2,-1],note:'Two ahead twice, then back one.'},
  eel:{name:'Eel',steps:null,note:'Strikes where your rook began this beat. Turn it to strike opposite instead.'},
  goat:{name:'Goat',steps:[3,0,1],note:'Opposite, stamp again, then one ahead.'},
  bell:{name:'Bell',steps:[-2,-1,2,1],note:'Back two, back one, forward two, forward one.'},
  rook:{name:'Rook',steps:[1,3,-2],note:'One ahead, opposite, back two.'},
  mother:{name:'Mother',steps:[0,-1,-1,2],note:'Stay, back one twice, then two ahead.'}
}
export const cases={
  dog:{
    name:'The whistling boy',rook:0,turns:6,foes:[beast('dog',0,3)],
    people:[row('Odo',1,2),row('Cress',4,2)],
    opening:'Odo has been whistling since the last burial. Last night his sister caught him on the stairs, sound asleep, a saucer of meat in either hand. There are no dogs in Stillwater. The things that get in at the windows wear collars cut from the hems of shrouds.',
    ask:'Cress wants the whistling stopped. Odo points to the knot his mother tied under his tongue. One bite at B will let him speak. Whoever hears him must listen to the end.',
    rule:'Try B, C, then plant a tooth at D to catch the third strike. To let Odo speak, give the Dog a free bite first.',
    bite:'“I know who took the baby out of the boat.” Odo speaks for nine hours, almost all of it about the fish in the water that day. He makes Cress draw the fins. When the baby finally goes over the side it is in the arms of a woman with your face.',
    safe:'Odo closes his lips around the silence. On paper he makes a story of a fish that saw a crime. Cress folds it into a boat and takes him to the sea. For the first time in years he gets to decide what the two of them talk about.',
    loose:'Odo can speak. Cress has your likeness in charcoal.',
    tight:'Odo kept his secret. The children are learning to sail.'
  },
  hare:{
    name:'A marriage by proxy',rook:0,turns:8,foes:[beast('hare',5,4),beast('dog',4,2,-1)],
    people:[row('Flor',1,2),row('Ket',3,2),row('Basil',5,2)],
    opening:'At the wedding, the groom lifted a hare out of the bride’s veil. He wants to annul the marriage and keep the orchard. The hare wants the same. Ket, a maid of no property, wants the girl she loved back in her bed.',
    ask:'Flor can stay a hare and hold title to the trees. One bite at B breaks the charm, makes her a woman again and hands the land to Basil.',
    rule:'Two curses striking one house tear a tooth from each other. Turning either one can force a fight.',
    bite:'Ket sits the naked woman on her lap and buttons her own coat around them both. Basil makes a little show of eating the first plum. He spits out the stone. In the morning all over his orchard the fruit has turned to hard grey eggs.',
    safe:'The judge comes down to ground level to take the mark of a small muddy foot. Ket sells the house and makes a warren in the plum roots. They will have five good years. She can live with the shortness of them. It is the foxes she minds.',
    loose:'Flor and Ket share a coat. Basil owns the orchard.',
    tight:'A hare owns the orchard. Ket keeps the foxes off.'
  },
  eel:{
    name:'What the net brought up',rook:3,turns:7,foes:[beast('eel',5,4),beast('bell',3,2)],
    people:[row('Wren',3,2),row('Hatch',0,2),row('Tib',5,2)],
    opening:'An eel boat lies two days from shore with all hands bailing. A mile astern, on the crest of every wave, rides a small boy on an upturned bucket. Each time the master looks back the boy has grown a little older than him.',
    ask:'Wren tied her son’s age to a bucket the day he drowned. A bite on Wren at D means he catches up with his years. The master begs you to consider how long the boat has been at sea.',
    rule:'The Eel hits the place you leave. It can be led into another curse. A ward at your feet can catch it too.',
    bite:'A very old man climbs aboard. Wren puts a dry shirt round his shoulders. The master says no one will believe them, but the stranger takes a pipe from his ear and in one puff puts an end to a hundred and fourteen years of fog.',
    safe:'Wren hauls her boy aboard by the hair. Hatch pays him an able hand’s share on the spot. At night he sleeps on a folded sail with a foot in each handle of the bucket, waiting for his mother to try to throw it over.',
    loose:'Wren has an elderly son with the gift of clear weather.',
    tight:'Wren’s ageless son holds fast to the bucket.'
  },
  goat:{
    name:'Poor relief',rook:1,turns:9,foes:[beast('goat',0,4),beast('hare',1,3,-1)],
    people:[row('Enid',3,2),row('Lett',2,2),row('Fleet',4,2)],
    opening:'A nanny goat gives good milk and passes silver in the night. Every beggar on the east bank has kissed her nose. A lady from the mint is here to ask about the little portrait stamped on each penny. Enid shows you the scar under her chin. They match.',
    ask:'A bite at D cuts Enid’s bond to the goat. The coins will go back to what they were. Lett has already bought a house with a winter’s worth of them.',
    rule:'Gutters at B and E wash out planted teeth. The Goat stomps twice at the same house before moving on.',
    wash:[1,4],
    bite:'Lett sits in her own doorway watching carts go by full of manure. Enid has turned herself in. On the day set for the hanging, half the town comes to give evidence that a penny is worth whatever you can get for it. The judge takes an early dinner.',
    safe:'The mint recognizes the issue at half face. Fleet packs straw round the goat for the long cold journey to the treasury. Enid has accepted a post there too. In her official portrait the painter has given her a pair of small gold horns.',
    loose:'Enid is on trial. Lett holds her house by occupation.',
    tight:'Enid’s goat has become legal tender.'
  },
  bell:{
    name:'The two minutes’ war',rook:1,turns:9,foes:[beast('bell',0,3),beast('dog',0,3),beast('rook',4,3)],
    people:[row('Alice',4,2),row('Tor',1,2),row('Nev',3,2)],
    opening:'Every day for two minutes before noon the enemy may fire on the ferry. Alice times it from the belfry. Her brother ferries the wounded and pays her rent. His wife Nev has begun to think the arrangement could stand a little improvement.',
    ask:'One bite when the Bell finds Alice can snap her oath to keep time. Any curse will do, if it hits her. The crew marches one house clockwise after each beat.',
    rule:'Everyone moves after the strikes. Follow their letters. Three curses arriving together each lose a tooth.',
    walk:1,
    bite:'Alice puts both hands in her pockets. We wait. A man on the other side takes off his helmet and calls for a time check. Nev says she sold her watch for eggs. While he is trying to find one somebody rows over to share the eggs.',
    safe:'Tor gets a copper roof put over the ferry. Alice has a second bell cast and hung on the enemy bank. Most days the two minutes hardly overlap. For those few seconds the sky is black with arrows.',
    loose:'Alice will never ring again. There is a truce over breakfast.',
    tight:'The war continues under two clocks.'
  },
  rook:{
    name:'A parliament of orphans',rook:5,turns:10,foes:[beast('rook',0,4),beast('eel',1,3),beast('goat',2,3,-1)],
    people:[row('Jo',1,2),row('Pip',4,2),row('Rose',0,2),row('May',5,2)],
    opening:'Jo took in a nest of rooks and fed them each a drop of milk from her finger. Now in the high court of the ash trees they bring a suit of abandonment against their natural mother, last seen crossing the river disguised as a midwife.',
    ask:'Jo swore never to name the woman. One hit on Jo opens the hearing. To get the birds into court she will have to prove them human.',
    rule:'The whole court walks backwards after each beat. Keep the Eel on a short lead.',
    walk:-1,
    bite:'There was once a house for unwanted children. The first thing a child learned there was to take the shape of the worst thing anybody wished on it. The judge has a feather sticking out of his sleeve. The children get a unanimous verdict.',
    safe:'Jo takes the nest home. Soon the birds are bringing her thimbles, loose buttons, odds and ends of braid. Each year they hang a tiny dress on the door of the woman across the river. Each year a little bigger.',
    loose:'Jo’s rooks are children in law.',
    tight:'Jo keeps her birds. Their dresses grow longer.'
  }
}
export const order=Object.keys(cases)
export const available=(f,k)=>k==='dog'||!!f.results.dog&&(k==='hare'||k==='eel'||Object.keys(f.results).length>=3)

