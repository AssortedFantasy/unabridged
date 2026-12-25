// Species are a 6×6 grid, keyed by 6 * frame + heart. Each also names the
// signature lesson available to that species' offspring and students.
export const frames=['Hound','Kite','Tortoise','Mouse','Newt','Moth']
export const hearts=['Sun','Rain','Moss','Coal','Glass','Night']
export const letters='SRMCGN'
export const call=i=>hearts[i]
export const blushes=[
  'Bold · starts a bout with 1 extra focus',
  'Tender · mends 2 on re-entry',
  'Sturdy · 4 extra life',
  'Fierce · 2 extra direct damage at half life or less',
  'Bright · 1 extra speed',
  'Shy · starts with 4 ward'
]
export const names=[
  'Clover Pip Beam Tilly Finch Honey Flit Day Mooncake Tommy Kite',
  'Minnow Linnet Bobbin Dew Daisy Brine Teasel Moss Jack Periwinkle Reef',
  'Rose Briar Pudding Weevil Dogwood Olive Almond Hopper Thyme Pepper Pipkin',
  'Ginger Brandy Crust Pasty Cinder Holly Jem Tack Tackles Dandelion Biscuit',
  'Blue Bead Ash Button Gem Floss Pearl Spoon Wink Pocket Snow',
  'Mouse Wick Ember Kite Nib Bunting Fleet Midnight Imp Storm Penny'
].map(x=>x.split(' '))

// Damage and other effects are applied from left to right. See bout.mjs.
// A frame stroke costs no focus, a heart art costs 1, a signature costs 2.
export const moves={}
function move(id,name,cost,emit,eat,speed,base,bonus) {
  moves[id]={id,name,cost,emit,eat,speed,base,bonus}
}
export const stats=[
  [22,4,'Fetch',1,'h4q1','h3d1'],
  [18,6,'Gale stoop',2,'h4q1','a3'],
  [27,1,'Hide under',1,'w5q2','r3'],
  [18,5,'Pick a pocket',3,'p3q1','q2d2'],
  [23,3,'Shed skin',4,'h2q1c','m5'],
  [20,4,'Dusting',5,'a2q1','b3']
]
const arts=[
  ['Noon bell',3,'h6','r3'],
  ['Raincoat',1,'w6m3','q2c'],
  ['Briar hook',2,'h3b2','f1'],
  ['Hot coals',4,'h8','h4'],
  ['Duplication',5,'t5w2','p5'],
  ['Lights out',2,'p5d1','z1']
]
for(let i=0;i<6;i++){
  const [, ,name,eat,base,bonus]=stats[i]
  move('f'+i,name,0,i,eat,1,base,bonus)
  const [art,pay,m,more]=arts[i]
  move('a'+i,art,1,i,pay,2,m,more)
}

export const species=[]
function kind(name,place,study,skill,emit,eat,speed,base,bonus) {
  const id=species.length,frame=Math.floor(id/6),heart=id%6
  species.push({id,frame,heart,name,place,study})
  move('s'+id,skill,2,emit,eat,speed,base,bonus)
}
// Hounds
kind('Morning errand','A boot rack full of letters',
  'The road under its pads travels with it. A morning errand asleep in a house adds half a mile of hallway between the kitchen and the door. Train it to sleep pointing out.',
  'Six before breakfast',0,0,3,'h5h4','h4q2')
kind('Ford terrier','Two wet paws on the bank',
  'When a person drowns in a dream a ford terrier takes over the work of breathing. The dog stays on the bank while its rib cage goes down like a little diving bell.',
  'Borrowed lungs',1,0,2,'h6r4','m5c')
kind('Orchard cur','A kennel of living wicker',
  'In its third spring the tail puts down roots. For a month you must carry the dog complete with flowerpot. In summer it shakes itself loose and the pot grows pears.',
  'Heel and hold',0,2,3,'h7x2','b4')
kind('Shovel jaw','Red eyes at the bakehouse door',
  'It takes the shape of the first thing to bite it, usually the baker’s shovel. A litter once raised among geese is still the terror of the flour district.',
  'Rake the oven',3,5,1,'h9','a5')
kind('Looking dog','A reflection waiting for its owner',
  'One lives in every polished bowl in the west street. If you wash two bowls together the dogs may start a fight that lasts a lifetime. The winner gets both bowls.',
  'Double take',4,1,4,'t8h4','w6')
kind('Lost-and-found','A collar on a nail',
  'A brown dog carrying a glove rescued from a dream you had at seven. Never accepts a reward. Will look pointedly from your bare hand to the glove until you put it on.',
  'Bring it back',0,5,2,'p6q1','r5')
// Kites
kind('Marigold kite','A nest in a straw hat',
  'The petals on the outstretched wings close at sundown. Keep a landing light burning or you will spend the evening picking your bird out of window boxes.',
  'Gilded dive',0,1,4,'h8','w5q1')
kind('Blue mile','Feathers in the cistern',
  'The blue mile roosts high in moving water, where the banks are two thin threads of green and the drowned swim up and down like shuttles. Its call makes a dry house smell of rain.',
  'Fall upstream',1,1,1,'a5m2','a3c')
kind('Thistlemail','A green parcel suspended on silk',
  'Several dozen thistlemails make a good hedge if you can persuade them to hold still. Each seed head in the hedge belongs to a different bird and hatches in its own time.',
  'Acre of burrs',2,3,2,'a3b3','x2h5')
kind('Cinder rook','A sooty thumbprint on the moon',
  'This kite has a second voice in its chest to warn the others of fire. In smoke it calls out the names of everyone who has ever fed it, in order of kindness.',
  'Call the roll',1,3,3,'h5r3','d2q2')
kind('Cutpurse gull','A flock of empty purses',
  'A silver bird with a hinge halfway down each feather. It can fold itself into a coin. Tap any unexpected change against your front teeth and listen for a cry.',
  'Heads I win',4,0,4,'p7d1','f1')
kind('Letter bat','A sentence missing a word',
  'The wings unfold into two pages of your last unsent letter. Adults learn enough to carry a message in either direction. They seldom repeat the unkind parts.',
  'Never mind',5,4,3,'h6z1','p4')
// Tortoises
kind('Cathedral back','A shaft of light moving very slowly',
  'As a child it lives in a single round window. A good diet of hymns and egg yolk adds a nave and side aisles. Some have reached the age of scaffolding.',
  'Sun through lead',4,0,0,'w8h6','r4')
kind('Soup island','A raft of peppercorns',
  'Lives exclusively in dreams of the meal you missed. The green islands on the shell are herbs, the white towers are leeks. A careful cook returns the bones to the broth.',
  'Second helping',1,2,2,'m8w4','r6')
kind('Old nursery','A village under one leaf',
  'The town under its dome has its own small weather and merchant navy. At first frost the inhabitants send out a letter asking you to place their world on the mantel.',
  'City gates',2,2,2,'w10r3','t7')
kind('Teakettle','A whistling stone on the hearth',
  'After a long winter at the bottom of a well the creature boils itself awake. The two spouts under the shell point straight back. Do not stand in line with the spouts.',
  'Off the boil',3,1,1,'h10w2','p4')
kind('Dish of stars','A constellation in a saucer',
  'The silver spots on its carapace agree exactly with the night sky on the date of your next birthday. Elderly astronomers are apt to put the saucer back very gently.',
  'Orbit',2,4,0,'h5t8','w7')
kind('Basement moon','A low light under the stairs',
  'Hold your breath as it passes overhead. There is a child on the flat dark shell who has been trying to get to sleep since well before you were born.',
  'Lower the tide',5,2,1,'a4d2','z1')
// Mice
kind('Saffron mouse','A little sun in a thimble',
  'The spice merchants count them before they leave port and again at landfall. A fat mouse means a good price. A ship with no mice should go home immediately.',
  'Pinch of saffron',0,3,4,'h6q2','r4')
kind('Wick rat','A staircase of damp matches',
  'Runs along wet clotheslines holding a flame between its teeth. Feeds it with bits of lint. The flame goes looking for a new rat once a year.',
  'Thin blue fuse',3,1,3,'b4p4','h5')
kind('Button thief','A jacket going out of shape',
  'There is an index in the nest, made of small bits of wool of the correct shade. If you ask politely you can get a button for almost anything, including a new coat.',
  'Unpick',2,4,5,'p6c','d3h4')
kind('Match king','A scorch mark shaped like a crown',
  'A long red train of little mice with their tails linked in a royal knot. Feed them one each. They have democratic principles in private life.',
  'Royal procession',3,3,3,'h6a3','h5')
kind('Sugar glass','A clear drop on the sugar tongs',
  'Only its breakfast is visible as it runs about the house. If you lose one, put out a beetroot and look for a small red heart running along the skirting board.',
  'Sweet tooth',4,2,3,'p5m6','q2')
kind('Pocket horror','A pair of scissors in a walnut',
  'Lives in the pocket of the coat you wore in the dream where you had forgotten to dress. Terribly fierce on behalf of anyone caught in a state of undress.',
  'Cut the thread',5,0,4,'h7f1','d3')
// Newts
kind('Butter newt','A greasy stair rail',
  'Hides at the point where a shaft of morning sun strikes the breakfast table. A flat yellow animal, excellent at keeping bread warm, easily mistaken for a pat of butter.',
  'Golden slide',0,4,2,'h5m5','b3')
kind('River knot','A current tied in a bow',
  'Boys in the ferry town tie their boats to these. When it is time to leave the knot lets go and swims behind, wriggling its fine pink gills in the eddies.',
  'Slip knot',1,5,4,'w5h5','f1x2')
kind('Tin gardener','A watering can with legs',
  'In dry weather the watering can follows you around the garden asking what to do. In wet weather it plants its head among the onions and rings like a drum.',
  'Sprinkler',2,1,2,'a4r3','b4')
kind('Hearth tongue','A flicker of orange under the grate',
  'The blacksmith leaves a special log out for it. In the morning there is a perfect copy of the log in iron, complete with the little wandering galleries of the beetles.',
  'Hot iron',3,2,2,'h10','p4c')
kind('Prince of panes','A hand on the other side of the window',
  'Grows a separate kingdom on each pane of a window. Come spring he abdicates in all but one. If there are two princes they take opposite sides of the same pane.',
  'Abdication',4,4,1,'p9','t6q1')
kind('Long goodbye','A tail vanishing under the gate',
  'A train of small blue lamps proceeds solemnly along the spine. Always the last to leave a party, often still saying its goodbyes after the next one has begun.',
  'One last thing',5,3,1,'h7z1','h5')
// Moths
kind('Silk trumpet','A white horn full of light',
  'Emerges at sunrise, plays a note of astonishing sweetness, then spends the rest of the day collecting dew in the little curl at the end of the horn.',
  'First call',0,5,4,'a3q2','h6')
kind('Linen rain','A curtain over a puddle',
  'You can tell a linen rain at rest from an ordinary handkerchief by the tiny gold initials of somebody you have yet to meet.',
  'Washday',1,4,2,'r5c','w8')
kind('Tassel grub','A green fringe on the blanket',
  'Wears a different coat each night and hangs the old ones up in the wardrobe. Birds carry them away in spring to line the nests of other birds.',
  'Green hunger',2,5,2,'b4h4','m7')
kind('Smoke widow','Grey lace at the chimney mouth',
  'It knows the air routes over every city from the shape of the smoke. When its children are due it weaves a map into the eggs, complete with landing fields.',
  'Blackout',3,0,3,'h6d2','z1')
kind('Pinwheel','A spiral in the mirror',
  'Each scale holds a different face of the same person. Find the one that smiles and you will have a friend for life. The others are entitled to their own opinions.',
  'Turnabout',4,3,5,'t7p4','w6m3')
kind('Pillow moth','A little hollow next to your head',
  'The scales on the wings of a pillow moth are the ticks of a clock. Fold them together and a second can be made to last a year. Children do this quite easily.',
  'Borrow an hour',5,5,4,'p5z1','a4')

