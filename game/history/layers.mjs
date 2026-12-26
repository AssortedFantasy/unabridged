// Clockwise from the north. The four sectors always occupy the same ground.
export const banks=['North','East','South','West']
export const compass='NESW'
export const layers=[
  {
    name:'The parcel office', age:'Seven years ago', soil:'Cinder and lime',
    ask:'Put the events of the Reversal in order, earliest first. A cut is younger than the material it cuts.',
    choices:['Fire','Arrival of rails','First aid','Snowfall'], answer:'3102',
    notes:[
      'A rail bed cuts sharply through white drifts preserved in wedges of winter. Its ballast is still frozen to the sole of a boot.',
      'The brass wheels of a hand stretcher ran through ash soft enough to take the print of a trapped moth. The tracks stop beside a row of bandages.',
      'Two rails bowed in the heat. Melted window glass runs down the inside of the curve.',
      'A fire bucket upside down in the snow. Old soot INSIDE the bucket. A handle branded with a child’s name, TAN.'
    ],
    key:'Drifts were cut by the rails, which were scorched by the fire. The first stretcher crossed the ashes.',
    secret:'The name on Tan’s bucket lets you call him out from under the bridge in Winter park.',
    reveal:'A silk ticket flutters out of the layers of the rail like a tongue. On it, your destination in violet ink. HERE. The station clock has stopped at six minutes past four.',
    rooms:[
      ['Parcel office','A glass roof with three panes missing. A woman at a standing desk makes a rapid succession of crosses in a ruled ledger. The noise under it all is a great slow beating of wings.'],
      ['Infirmary','The surgery windows are wide open to the burning cold. Elsel has put the surgical instruments out on a table in order of size, right down to the needle for fixing the eyes of dolls.'],
      ['Broken platform','A nest of rails, pulled out of the ground like hair. An enormous red engine stands panting, its heart showing between the louvres.'],
      ['Winter park','Snow white as bone broth. Along a chain fence the head porter has hung all the things she found on the ground, including a purse full of warm cat’s teeth.']
    ],
    works:['Dispatch hall','Dolls’ hospital','Locomotive works','Lost property garden'],
  },
  {
    name:'The city in a pot', age:'214 years ago', soil:'Green silt',
    ask:'Find where the flood broke in, then where it drained out. In fast water flat shards overlap like roof tiles, their upper faces tipping DOWN towards the source.',
    choices:['North','East','South','West'], answer:'20',
    notes:[
      'In the harbour channel coarse rubble gives way to flour-fine mud as you walk north out of town. A child’s clay boat from the eastern ward turns up far out to sea.',
      'A run of pot lids. Their upper faces lean down towards the south. Each has a thumb hole for lifting it off the stew.',
      'A single stripe of salt crosses the wall on the inland side. At the foot of the wall great slabs of stone stand on end, pressing against the houses to the north.',
      'The fourth millstone conceals a bypass pipe bored straight through to the harbour. The collar carries a warning. DRAW ONLY WHEN THE MILL IS EMPTY.'
    ],
    key:'A wave broke the south wall and ran north into the sea. The lids dip towards its source. The clay boat went out at the harbour.',
    secret:'You can use the fourth millstone to bypass the mills.',
    reveal:'In the green of the trench wall a city appears, lacquered, enormous, upside down. Its reflection in a single drop of water is the right way up.',
    rooms:[
      ['The Low Harbour','Thousands of broad steps go down to the sea. Each has a ring for a boat and a different painted prayer against drowning. Every boat is gone.'],
      ['The ovens','Open fires line the street. Most of the houses are made of a single pot, fired round a family in one night when the wind is good. Ot the potter sits up to her elbows in the Queen.'],
      ['South sluice','Mist lifts off a high lake of hot brine. You can see across it to the little huts of the salt cutters and beyond them to an army of white peaks.'],
      ['Western mills','On a dozen hide belts potters’ wheels turn under nobody’s hands. A jar writhes itself thinner and thinner until it falls to pieces.']
    ],
    works:['Stepped harbour','Clay maternity','Hot baths','Grain mills'],
  },
  {
    name:'The dogs of Gann', age:'781 years ago', soil:'Red rampart',
    ask:'Which two trench deposits belong together? Select the delivery of the treaty first, then its burial. Beware of older objects dug up and put back in later holes.',
    choices:['North','East','South','West'], answer:'13',
    notes:[
      'Horse bones in a shaft cut through red earth and green silt alike. Under the skeleton a wax letter addressed to Gann. The king’s teeth have left their mark on the seal.',
      'A brass tube at the very bottom of the red. Half a stamp in the form of a running hare. A sliver of ivory in the hinge bears the letters SAFE COND–',
      'A pup’s grave in the rampart, a sealed brass tube between her paws. Inside are forty rolled up drawings of her asleep in various places.',
      'A pit sealed by the oldest green mud. Half a hare stamped on a piece of ivory. The broken end reads –UCT FOR ALL. An oily smudge of fish on the back.'
    ],
    key:'The northern burial cuts even the later flood. The safe conduct was brought east in the hare tube, then hidden west under the silt.',
    secret:'The lead dog knows the smell on the ivory. Fish will carry a safe conduct all by itself.',
    reveal:'At the bottom of a brick lies a deep print of a paw. You slip your fingers into four little hollows. Someone licks your wrist.',
    rooms:[
      ['The sniffing gate','Dogs in painted linen coats inspect the line of people trying to get out of Gann. The smallest dog is standing on a box. Beyond the gate the conqueror has ordered the erection of a temporary gallows.'],
      ['The couriers’ lodge','The walls are maps in relief. Their hills smell intensely of fennel. By a narrow window a boy with paper ears watches riders move on the plain.'],
      ['The sleeping yard','A crumbling yard of baked mud. The soldiers sleep in the shade among their dogs. The soldiers wear collars too.'],
      ['The field of terms','Beside a shallow pit a man in a mask of fur is feeding scraps to the last of a line of ancient hounds. The old dog is so thin you can see her heart beating.']
    ],
    works:['Court of scent','Relief school','Kennel commons','Parley field'],
  },
  {
    name:'Both banks of the sky', age:'3,080 years ago', soil:'Blue shells',
    ask:'Read this shell inscription in the order written. “ke ru | ke li | mo ru”. Assign each phrase to its place. The makers write substance before shape.',
    choices:['Stone pool','Stone tower','Reed tower','Reed pool'], answer:'013',
    notes:[
      'The lip of a stone pool. On the underside a chipped shell still reads KE. In the margin someone has made three attempts at a tadpole.',
      'A reed tower folded flat like an empty purse. The owner’s tag reads MO LI.',
      'A row of tiny pools for the children of dignitaries. Each ring of reeds is inscribed MO RU.',
      'Shells inside an old flute. Each makes a different note. On a short shard tied to its throat, a marginal gloss. NA means both banks together.'
    ],
    key:'MO marks reed and KE stone. RU is pool and LI tower. The route is stone pool, stone tower, reed pool.',
    secret:'The hollow flute still sounds NA. It opens a third legal possibility in the negotiations.',
    reveal:'When you blow across the lip of a blue shell a thin stream of music runs up your sleeve. Your feet get wet. Two peoples are about to meet for the first time.',
    rooms:[
      ['Ke Ru · stone pool','Two children are conducting a little war with floating lamps. The Stone People have set out places for a whole other nation on the bank beyond them.'],
      ['Mo Li · reed tower','Tall reeds whip back and forth in the wind. Each has a silver eye through which you can see another piece of the plain. The queen of the Reed People is thirteen this morning.'],
      ['Mo Ru · reed pool','A round enclosure floats above cold blue water. A man on a ladder is pulling fish out of the sky. They fall hard enough to crack the little pools.'],
      ['Ke Li · stone tower','The tower is a great screw cut in one piece. Walking up it, you look down on two complete camps that would be completely invisible to one another without this tower.']
    ],
    works:['Lamp school','Wind orchard','Rain fishery','Interpreter’s stair'],
  },
  {
    name:'The way to summer', age:'Before years had names', soil:'Black loess',
    ask:'An animal made the first surviving road. Trace her journey between the four trenches. In a print the toes point forward and the deepest sink is at the heel.',
    choices:['North','East','South','West'], answer:'3021',
    notes:[
      'Wet loess dried hard with blades of grass pressed deep into it. Three toes pointing south. The grass grows only west of here.',
      'Here the last fossil footprints turn to islands rising from what was once a great salt sea. A very small set of toes emerges beside the large.',
      'A heel pit the size of a bath. In its eastern lip three round hollows, the inner one worn deeper than its fellows. An old limp.',
      'A bed of crushed grass. In the dent left by a sleeping belly is a polished black stone. Laid on your own belly it reproduces the faint shudder of a second heartbeat.'
    ],
    key:'She slept on the grass in the west, turned south in the north, limped east from the south, and vanished into the sea.',
    secret:'The stone lets you hear the calf before birth and calm its mother.',
    reveal:'Touching the bottom of the world is a little like reaching into a sack of meal and finding a hand. It turns over. You are lying in the hot palm of a foot that has yet to fall.',
    rooms:[
      ['The flint fan','Darkness at noon under a thousand bellies. Where the earth has peeled open, knives of clear stone stand in ranks like teeth.'],
      ['The evaporating sea','A sea so shallow the wind lifts great panels of it off the salt. Over the far rim you can see the tops of green trees.'],
      ['The hungry gorge','A white dry cut in the plain. Long cats that are mostly muscle lie folded in the shade of a single tree on the other side.'],
      ['Warm bed','Down in the grass a pale woman with webbed hands is squatting under the tail of an immense black animal. She has a short sharp stone ready.']
    ],
    works:['Flint gardens','Summer islands','Dry arch','Nursery grass'],
  },
]

export const cut='hsCut', town='hsTown'
export const room=(d,q)=>'hs'+d+compass[q]
export const title=(d,q)=>layers[d].rooms[q][0]
export const bit=q=>1<<q
export const complete=(f,d)=>f.samples[d]===15
export const built=(f,d,q)=>!!(f.works[d]&bit(q))
export const has=(c,item)=>Object.hasOwn(c.state.bag,item)&&c.has(item)
export function legacy(c,d,q) {
  const f=c.f
  if(built(f,d,q))return
  f.works[d]|=bit(q)
  if(f.roots[q]===-1) f.roots[q]=d
  c.log('A new foundation in the '+banks[q].toLowerCase()+' of the Cutting · '+layers[d].works[q]+'.')
}
export function end(c,d,id,deed) {
  const f=c.f
  if(f.finished&bit(d))return
  f.finished|=bit(d)
  c.mark(id,deed)
  c.xp('heart',3)
  if(f.finished===31) {
    c.give('hsTrowel')
    c.mark('five','Kept five cities alive')
    c.log('Your old trowel goes black. There are five reflections on the blade, one of them older than the stars you know. Take it to the town on the Cutting.')
  }
}
